import os
import time
import cv2
from flask import Flask, request, jsonify, Response
from flask_cors import CORS
from ultralytics import YOLO

app = Flask(__name__)
CORS(app)

# --- Global stats sent to React ---
traffic_stats = {
    "car": 0,
    "bus": 0,
    "truck": 0,
    "motorcycle": 0,
    "total": 0,
    "light_status": "RED",
    "timer": 0
}

# --- Traffic signal variables ---
current_state = "RED"
green_duration = 0
red_duration = 10
state_start_time = time.time()

# --- Load YOLO model ---
model = YOLO("yolov8s.pt")

# --- Global video capture (initially None) ---
cap = None


# ---------------- VIDEO STREAM FUNCTION ----------------
def generate_frames():
    global cap
    global traffic_stats, current_state, green_duration, state_start_time

    while True:
        # If no video uploaded yet
        if cap is None:
            time.sleep(0.1)
            continue

        success, frame = cap.read()

        # If video ends
        if not success:
            cap.release()
            cap = None
            continue

        # --- YOLO Detection ---
        results = model(frame, conf=0.35, verbose=False)[0]

        current_counts = {"car": 0, "bus": 0, "truck": 0, "motorcycle": 0}

        for box in results.boxes:
            cls = int(box.cls[0])
            label = model.names[cls]

            if label in current_counts:
                x1, y1, x2, y2 = map(int, box.xyxy[0])
                center_x = (x1 + x2) / 2

                # ROI SYSTEM - disabled for presentation, enable when needed
                # Uncomment below to activate lane-specific counting:
                if center_x < frame.shape[1] / 2:
                # RIGHT lane only →if center_x > frame.shape[1] / 2:

                    current_counts[label] += 1  # full frame counting (active)
                    cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
                    cv2.putText(frame, label, (x1, y1 - 10),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

        total_vehicles = sum(current_counts.values())

        # --- SMART TRAFFIC LOGIC ---
        current_time = time.time()

        if current_state == "RED":
            elapsed = current_time - state_start_time
            remaining_red = int(red_duration - elapsed)

            if remaining_red > 0:
                traffic_stats["light_status"] = "RED"
                traffic_stats["timer"] = remaining_red

            else:
                if total_vehicles > 0:
                    current_state = "GREEN"
                    green_duration = min(30, max(5, total_vehicles * 2))
                    state_start_time = current_time

        elif current_state == "GREEN":
            elapsed = current_time - state_start_time
            remaining_green = int(green_duration - elapsed)

            if remaining_green <= 0:
                current_state = "RED"
                state_start_time = current_time
                traffic_stats["light_status"] = "RED"
                traffic_stats["timer"] = red_duration

            elif remaining_green <= 2:
                traffic_stats["light_status"] = "YELLOW"
                traffic_stats["timer"] = remaining_green

            else:
                traffic_stats["light_status"] = "GREEN"
                traffic_stats["timer"] = remaining_green

        # --- Update stats ---
        traffic_stats.update(current_counts)
        traffic_stats["total"] = total_vehicles

        # --- Signal color ---
        if traffic_stats["light_status"] == "RED":
            signal_color = (0, 0, 255)
        elif traffic_stats["light_status"] == "GREEN":
            signal_color = (0, 255, 0)
        elif traffic_stats["light_status"] == "YELLOW":
            signal_color = (0, 255, 255)
        else:
            signal_color = (255, 255, 255)

        cv2.putText(frame,
                    f"Signal: {traffic_stats['light_status']}",
                    (20, 80),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    1,
                    signal_color,
                    2)

        # --- Encode frame ---
        ret, buffer = cv2.imencode('.jpg', frame)
        frame_bytes = buffer.tobytes()

        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')


# ---------------- ROUTES ----------------

@app.route('/video')
def video_feed():
    return Response(generate_frames(),
                    mimetype='multipart/x-mixed-replace; boundary=frame')


@app.route('/stats')
def get_stats():
    return jsonify(traffic_stats)


@app.route('/upload', methods=['POST'])
def upload_video():
    global cap

    if 'video' not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files['video']

    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400

    # --- Save uploaded video ---
    upload_folder = "uploads"
    os.makedirs(upload_folder, exist_ok=True)

    file_path = os.path.join(upload_folder, file.filename)
    file.save(file_path)

    # --- Stop old video ---
    if cap is not None:
        cap.release()

    # --- Start new video ---
    cap = cv2.VideoCapture(file_path)

    return jsonify({
        "message": "Video uploaded and started",
        "file_path": file_path
    })


# ---------------- RUN SERVER ----------------
if __name__ == "__main__":
    app.run(debug=True, port=5000, threaded=True)
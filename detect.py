from ultralytics import YOLO
import cv2

model = YOLO("best.pt")

video_path = "videos/traffic.mp4"
cap = cv2.VideoCapture(video_path)

if not cap.isOpened():
    print("ERROR: Cannot open video file")
else:
    print("Video opened successfully")

if not cap.isOpened():
    print("ERROR: Video not opening")
    exit()

while True:
    ret, frame = cap.read()
    if not ret:
        break

    results = model(frame, conf=0.4, device="cpu")

    for r in results:
        frame = r.plot()

    cv2.imshow("Smart Traffic Detection", frame)

    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()

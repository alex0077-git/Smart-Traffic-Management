# 🚦 Smart Traffic Management System

An AI-powered Smart Traffic Management System that uses YOLOv8 for real-time vehicle detection and dynamically adjusts traffic signal timing based on traffic density.

## 📌 Project Overview

Traditional traffic signals operate using fixed timers, which often leads to unnecessary waiting times and congestion. This project introduces a smart traffic control system that analyzes live traffic video, detects vehicles using YOLOv8, and adjusts signal timing dynamically to improve traffic flow.

---

## ✨ Features

* Real-time vehicle detection using YOLOv8
* Detects:

  * Car
  * Bus
  * Truck
  * Motorcycle
* Dynamic traffic signal control
* Live traffic statistics dashboard
* Video upload support
* Real-time video streaming
* Flask backend with React frontend

---

## 🛠️ Tech Stack

### Backend

* Python
* Flask
* OpenCV
* YOLOv8 (Ultralytics)

### Frontend

* React.js
* HTML
* CSS
* JavaScript

### Tools

* Git
* GitHub

---

## 🧠 System Workflow

1. User uploads a traffic video.
2. Flask backend receives the video.
3. OpenCV extracts frames from the video.
4. YOLOv8 detects vehicles in each frame.
5. Vehicle counts are calculated.
6. Traffic density is analyzed.
7. Green signal duration is adjusted dynamically.
8. Live statistics are sent to the frontend.
9. Video stream and traffic data are displayed in real time.

---

## 🚦 Traffic Signal Logic

### Red Signal

* Fixed duration: 10 seconds

### Green Signal

Calculated using:

green_duration = min(30, max(5, total_vehicles * 2))

Where:

* Minimum green time = 5 seconds
* Maximum green time = 30 seconds
* Higher vehicle count = longer green signal

### Yellow Signal

* Displayed during the last 2 seconds before switching back to red.

---

## 📂 Project Structure

Smart-Traffic-Management/
│
├── app.py
├── detect.py
├── requirements.txt
├── package.json
│
├── src/
│ ├── App.js
│ ├── index.js
│ └── components/
│
├── public/
├── static/
├── utils/
└── README.md

---

## ⚙️ Installation

### Clone Repository

git clone https://github.com/alex0077-git/Smart-Traffic-Management.git

cd Smart-Traffic-Management

### Backend Setup

pip install -r requirements.txt

### Run Backend

python app.py

### Frontend Setup

npm install

npm start

---

## 📊 Output

The system displays:

* Detected vehicles with bounding boxes
* Vehicle counts
* Signal status (RED / YELLOW / GREEN)
* Remaining signal timer
* Live video stream

---

## 🚀 Future Enhancements

* Emergency vehicle prioritization
* Multi-lane traffic management
* Multi-camera support
* Vehicle tracking using DeepSORT
* Cloud deployment
* Traffic violation detection

---

## ⚠️ Limitations

* Works with a single video source
* Detection accuracy depends on lighting conditions
* No emergency vehicle handling in current version
* No coordination between multiple intersections

---

## 👨‍💻 Author

Alex Antony

MCA Graduate

GitHub: https://github.com/alex0077-git

---

## 📄 License

This project is developed for academic and educational purposes.

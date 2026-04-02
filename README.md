# Gesturify 🖐️✨

**Gesturify** is a completely interactive, gesture-based doodling web application. It uses real-time AI computer vision right in your browser to let you draw on your screen simply by moving your hand in the air—no mouse, keyboard, or stylus required!

## 🚀 How It Works

Gesturify tracks your hand's position securely without sending any video data off your device. Just stand in front of your webcam and let the Art Engine map your joints.

- ☝️ **Draw:** Extend your index finger and move your hand to paint colorful strokes across the screen.
- 🖐️ **Scrub / Erase:** Fully open your palm to act as a sponge. Move your palm over artwork to scrub and erase specific areas.
- ✊ **Idle:** Close your fist to move your hand around without drawing or interacting. 

## 🛠 Tech Stack

This project was built from scratch leveraging modern web technologies optimized for speed, performance, and aesthetics:

- **Frontend core:** Clean HTML5 and Vanilla CSS to achieve a premium, frosted glass (Glassmorphism) aesthetic. 
- **Application Logic:** Built entirely with strictly-typed **TypeScript** utilizing modern DOM APIs and HTML5 Canvas (`CanvasRenderingContext2D`).
- **AI / Computer Vision:** Powered by **Google's MediaPipe** (`@mediapipe/tasks-vision`). The app runs incredibly fast, pre-trained neural network models locally in your browser through WebAssembly to trace the 21 3D landmarks of your hand.
- **Build Tooling:** Running rapidly on **Vite** to provide Hot Module Replacement and highly optimized production builds.

## 🏃 Getting Started

To run the project on your own machine:

1. Clone this repository.
2. Ensure you have Node.js installed.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the interactive development server:
   ```bash
   npm run dev
   ```
5. Open the local address provided (typically `http://localhost:5173`) and grant webcam permission! 

---

**Made by Aryan-algorithms**

import { HandTracker } from './handTracker';
import { DrawingCanvas } from './drawing';

// DOM Elements
const video = document.getElementById('webcam') as HTMLVideoElement;
const startBtn = document.getElementById('start-webcam-btn') as HTMLButtonElement;
const onboarding = document.getElementById('onboarding') as HTMLDivElement;
const loadingScreen = document.getElementById('loading-screen') as HTMLDivElement;
const clearBtn = document.getElementById('clear-btn') as HTMLButtonElement;
const colorBtns = document.querySelectorAll('.color-btn');
const statusDot = document.getElementById('ai-status') as HTMLSpanElement;
const statusText = document.getElementById('ai-status-text') as HTMLSpanElement;

const guidesCanvas = document.getElementById('guides_canvas') as HTMLCanvasElement;
const guidesCtx = guidesCanvas.getContext('2d')!;

// Handle canvas resize
const resizeGuides = () => {
    guidesCanvas.width = window.innerWidth;
    guidesCanvas.height = window.innerHeight;
};
window.addEventListener('resize', resizeGuides);
resizeGuides();

// Core logic instances
const tracker = new HandTracker();
const canvas = new DrawingCanvas('output_canvas');

// Wait for tracker to initialize
const checkInterval = setInterval(() => {
    if (tracker.isReady) {
        clearInterval(checkInterval);
        statusDot.className = 'status-dot';
        statusText.innerText = 'AI Ready. Waiting for Camera...';
        startBtn.disabled = false;
        startBtn.innerText = "Enable Webcam & Start";
        
        // Hide initial splash loading screen nicely after an additional 1 second
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
        }, 1000);
    }
}, 500);

// Disable start button until AI is ready
startBtn.disabled = true;
startBtn.innerText = "Loading AI models...";

// Start Camera
async function enableCam() {
    startBtn.innerText = "Requesting permissions...";
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: { ideal: 1280 },
                height: { ideal: 720 },
                facingMode: "user"
            }
        });
        
        video.srcObject = stream;
        video.addEventListener('loadeddata', () => {
            // Hide onboarding
            onboarding.classList.add('hidden');
            
            // Update status
            statusDot.className = 'status-dot active';
            statusText.innerText = 'Tracking Active';
            
            // Start render loop
            requestAnimationFrame(predictWebcam);
        });
    } catch (err) {
        console.error("Camera access denied or failed", err);
        startBtn.innerText = "Camera Access Denied";
    }
}

startBtn.addEventListener('click', enableCam);

// Controls
clearBtn.addEventListener('click', () => canvas.clear());

colorBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        // Reset active
        colorBtns.forEach(b => b.classList.remove('active'));
        
        // Set new active
        const target = e.currentTarget as HTMLButtonElement;
        target.classList.add('active');
        
        // Update color
        const color = target.dataset.color;
        if (color) canvas.setColor(color);
    });
});

let lastVideoTime = -1;

const HAND_CONNECTIONS = [
    [0, 1], [1, 2], [2, 3], [3, 4],
    [0, 5], [5, 6], [6, 7], [7, 8],
    [5, 9], [9, 10], [10, 11], [11, 12],
    [9, 13], [13, 14], [14, 15], [15, 16],
    [13, 17], [0, 17], [17, 18], [18, 19], [19, 20]
];

// Draw hand skeleton lines
function drawSkeleton(landmarks: any[]) {
    const w = guidesCanvas.width;
    const h = guidesCanvas.height;
    
    guidesCtx.strokeStyle = "rgba(40, 40, 40, 0.8)";
    guidesCtx.lineWidth = 4;
    guidesCtx.lineCap = "round";
    
    // Draw connections
    HAND_CONNECTIONS.forEach(([startIdx, endIdx]) => {
        const start = landmarks[startIdx];
        const end = landmarks[endIdx];
        
        guidesCtx.beginPath();
        guidesCtx.moveTo(start.x * w, start.y * h);
        guidesCtx.lineTo(end.x * w, end.y * h);
        guidesCtx.stroke();
    });
    
    // Draw joints
    guidesCtx.fillStyle = "rgba(20, 20, 20, 0.9)";
    landmarks.forEach(lm => {
        guidesCtx.beginPath();
        guidesCtx.arc(lm.x * w, lm.y * h, 6, 0, 2 * Math.PI);
        guidesCtx.fill();
    });
}

// Render Loop
function predictWebcam() {
    let startTimeMs = performance.now();
    
    // Process frames only when video updates over time
    if (video.currentTime !== lastVideoTime) {
        lastVideoTime = video.currentTime;
        
        // Clear previous guide drawings
        guidesCtx.clearRect(0, 0, guidesCanvas.width, guidesCanvas.height);
        
        const detection = tracker.detect(video, startTimeMs);
        
        if (detection) {
            const { indexTip, landmarks, gesture } = detection;
            
            // Draw skeleton guides
            drawSkeleton(landmarks);
            
            if (gesture === 'DRAW') {
                // To track accurately on mirrored canvas, x is already directly mapped
                canvas.draw(indexTip.x, indexTip.y);
                document.body.style.cursor = 'crosshair';
            } else if (gesture === 'ERASE') {
                canvas.stopDrawing();
                
                // Scrub erase specific area using middle finger knuckle as center
                const palmCenter = landmarks[9];
                canvas.eraseArea(palmCenter.x, palmCenter.y, 60);

                document.body.style.cursor = 'not-allowed';
            } else {
                // IDLE or NONE
                canvas.stopDrawing();
                document.body.style.cursor = 'default';
            }
        } else {
            // Hand lost
            canvas.stopDrawing();
        }
    }
    
    // Call again on next frame
    requestAnimationFrame(predictWebcam);
}

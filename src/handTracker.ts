import { HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

export type GestureType = 'DRAW' | 'ERASE' | 'IDLE' | 'NONE';

export class HandTracker {
    private handLandmarker: HandLandmarker | null = null;
    public isReady: boolean = false;
    
    constructor() {
        this.initialize();
    }
    
    private async initialize() {
        console.log("Loading MediaPipe vision files...");
        const vision = await FilesetResolver.forVisionTasks(
            "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
        );
        
        console.log("Creating HandLandmarker...");
        this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
            baseOptions: {
                modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
                delegate: "GPU"
            },
            runningMode: "VIDEO",
            numHands: 1, // Focus on primary hand for drawing
            minHandDetectionConfidence: 0.5,
            minHandPresenceConfidence: 0.5,
            minTrackingConfidence: 0.5,
        });
        
        console.log("HandLandmarker loaded.");
        this.isReady = true;
    }
    
    /**
     * Detects hands in the video frame and parses gestures
     */
    public detect(video: HTMLVideoElement, timestamp: number) {
        if (!this.isReady || !this.handLandmarker) return null;
        
        const results = this.handLandmarker.detectForVideo(video, timestamp);
        
        if (results.landmarks && results.landmarks.length > 0) {
            const landmarks = results.landmarks[0]; // Primary hand
            
            // Get index finger tip (landmark 8)
            const indexTip = landmarks[8];
            
            // Determine gesture
            const gesture = this.getGesture(landmarks);
            
            return {
                indexTip,
                landmarks, // Return full landmarks for wireframing and palm coordinates
                gesture
            };
        }
        
        return null;
    }
    
    /**
     * Calculates Euclidean distance between two landmarks
     */
    private distance(p1: {x: number, y: number, z: number}, p2: {x: number, y: number, z: number}) {
        return Math.sqrt(
            Math.pow(p1.x - p2.x, 2) + 
            Math.pow(p1.y - p2.y, 2) + 
            Math.pow(p1.z - p2.z, 2)
        );
    }
    
    /**
     * Parses the hand landmarks into a specific action gesture
     */
    private getGesture(landmarks: any[]): GestureType {
        // Landmarks: 
        // 0: Wrist, 4: Thumb Tip
        // 8: Index Tip, 6: Index PIP, 5: Index MCP
        // 12: Middle Tip, 10: Middle PIP, 9: Middle MCP
        // 16: Ring Tip, 14: Ring PIP, 13: Ring MCP
        // 20: Pinky Tip, 18: Pinky PIP, 17: Pinky MCP
        
        const wrist = landmarks[0];
        
        // Helper to check if a finger is extended (Tip is further from wrist than its PIP joint)
        const isExtended = (tipIdx: number, pipIdx: number) => {
            return this.distance(landmarks[tipIdx], wrist) > this.distance(landmarks[pipIdx], wrist);
        };
        
        const indexExtended = isExtended(8, 6);
        const middleExtended = isExtended(12, 10);
        const ringExtended = isExtended(16, 14);
        const pinkyExtended = isExtended(20, 18);
        
        // Open Palm (Erase)
        if (indexExtended && middleExtended && ringExtended && pinkyExtended) {
            return 'ERASE';
        }
        
        // Pointing (Draw)
        if (indexExtended && !middleExtended && !ringExtended && !pinkyExtended) {
            return 'DRAW';
        }
        
        // Closed Fist (Idle)
        if (!indexExtended && !middleExtended && !ringExtended && !pinkyExtended) {
            return 'IDLE';
        }
        
        return 'NONE';
    }
}

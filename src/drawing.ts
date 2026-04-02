export class DrawingCanvas {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private currentColor: string = '#ff3366';
    private currentLineWidth: number = 8;
    
    // Track previous position for smooth line drawing
    private lastX: number | null = null;
    private lastY: number | null = null;
    
    constructor(canvasId: string) {
        this.canvas = document.getElementById(canvasId) as HTMLCanvasElement;
        this.ctx = this.canvas.getContext('2d')!;
        
        // Handle resizing
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }
    
    private resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        // Settings are reset on resize, so we need to set them again if needed, 
        // but we apply them dynamically in `draw`
    }
    
    public setColor(color: string) {
        this.currentColor = color;
    }
    
    /**
     * Draws a line from the previous point to the new point
     * Coordinates should be normalized [0, 1]
     */
    public draw(x: number, y: number) {
        // Convert normalized coordinates to pixel coordinates
        // Note: Canvas is mirrored via CSS scaleX(-1), so drawing x directly from landmarks 
        // works perfectly because the landmark x is roughly 0 (left of camera) to 1 (right of camera).
        // Actually, if we mirror the canvas visually, a point at x=0.2 (left side of camera image)
        // will be drawn on the left side of the canvas but visually appear on the right side.
        // Let's just map it directly.
        const pixelX = x * this.canvas.width;
        const pixelY = y * this.canvas.height;
        
        if (this.lastX === null || this.lastY === null) {
            // First point in the stroke
            this.lastX = pixelX;
            this.lastY = pixelY;
            return;
        }
        
        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(pixelX, pixelY);
        
        this.ctx.strokeStyle = this.currentColor;
        this.ctx.lineWidth = this.currentLineWidth;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        
        // Add a nice glow effect
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = this.currentColor;
        
        this.ctx.stroke();
        
        this.lastX = pixelX;
        this.lastY = pixelY;
    }
    
    /**
     * Call this when the drawing gesture stops to end the current stroke
     */
    public stopDrawing() {
        this.lastX = null;
        this.lastY = null;
    }
    
    /**
     * Erases a circular area at the given coordinates
     */
    public eraseArea(x: number, y: number, radius: number = 40) {
        const pixelX = x * this.canvas.width;
        const pixelY = y * this.canvas.height;
        
        this.ctx.save();
        this.ctx.globalCompositeOperation = 'destination-out';
        this.ctx.beginPath();
        this.ctx.arc(pixelX, pixelY, radius, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
    }
    
    /**
     * Clears the entire canvas
     */
    public clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.stopDrawing();
    }
}

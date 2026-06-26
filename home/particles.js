const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d', { alpha: true });

let width, height;

function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
}

window.addEventListener('resize', resize);
resize();

// --- Configuration ---
const isMobile = width < 768;
// Higher density for Hero section simulated by base count
const MAX_PARTICLES = isMobile ? 60 : 150; 
const CONNECTION_DISTANCE = isMobile ? 80 : 120;
const MOUSE_RADIUS = 150;

// Tracker for dynamic scroll-triggered faction color
const themeColor = { r: 0, g: 240, b: 255 }; // Default Neon Blue

// Setup GSAP color transitions on window load so ScrollTrigger is accurate
window.addEventListener('load', () => {
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        // Tween to Warning Red exclusively over the Decepticon-oriented elements
        gsap.to(themeColor, {
            r: 255, g: 82, b: 92,
            scrollTrigger: {
                trigger: '.hover-red', // Targets Decepticon cards natively
                start: 'top 60%',
                end: 'bottom top',
                scrub: true
            }
        });

        // Revert back neutrally over Factions/Movies
        gsap.to(themeColor, {
            r: 0, g: 240, b: 255,
            scrollTrigger: {
                trigger: '.movies-section',
                start: 'top bottom',
                end: 'top center',
                scrub: true
            }
        });
    }
});

let mouse = { x: -1000, y: -1000 };
let isClicking = false;
let scrollY = 0;

// Mouse tracking
window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});
window.addEventListener('mousedown', () => isClicking = true);
window.addEventListener('mouseup', () => isClicking = false);
window.addEventListener('mouseleave', () => {
    mouse.x = -1000;
    mouse.y = -1000;
});

// Click Outburst
window.addEventListener('click', (e) => {
    createBurst(e.clientX, e.clientY);
});

// Native scroll listener (Lenis natively drives this too)
window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
});

class Particle {
    constructor(x, y, isBurst = false) {
        this.x = x || Math.random() * width;
        // Map native generation over an oversized logical coordinate plane
        this.logicalY = y || Math.random() * (height * 1.5); 
        this.vx = (Math.random() - 0.5) * 0.6;
        this.vy = (Math.random() - 0.5) * 0.6;
        
        // Size variation for depth
        this.baseRadius = Math.random() * 2 + 0.5;
        this.radius = this.baseRadius;
        this.alpha = Math.random() * 0.5 + 0.2;
        
        this.isBurst = isBurst;
        this.life = isBurst ? 1.0 : Infinity;
        
        if (isBurst) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 4 + 2;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;
            this.alpha = 1.0;
            this.baseRadius = Math.random() * 3 + 1;
        }
    }

    // Helper to calculate infinite looped visual vertical positioning relative to scroll parallax
    getVisualY() {
        if (this.isBurst) return this.logicalY;

        const PARALLAX_OFFSET = scrollY * 0.3; // Slower than foreground
        const range = height * 1.5; 
        
        let visualY = this.logicalY - PARALLAX_OFFSET;
        // Apply modulus wrapping within range mapping allowing off-screen culling seamlessly
        visualY = ((visualY % range) + range) % range - (height * 0.25);
        return visualY;
    }

    update() {
        if (this.isBurst) {
            this.x += this.vx;
            this.logicalY += this.vy;
            this.life -= 0.02; // Fades out
            this.alpha = this.life;
            this.radius *= 0.96; // Shrink
            return;
        }

        // Standard Movement
        this.x += this.vx;
        this.logicalY += this.vy;

        // Wrap horizontal strictly around viewport bounds
        if (this.x < -50) this.x = width + 50;
        if (this.x > width + 50) this.x = -50;

        let visualY = this.getVisualY();

        // Magnetic Mouse Response (Field Field Generation)
        const dx = mouse.x - this.x;
        const dy = mouse.y - visualY; 
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < MOUSE_RADIUS) {
            const force = (MOUSE_RADIUS - dist) / MOUSE_RADIUS;
            if (isClicking) {
                // Violent Attract
                this.x += dx * force * 0.1;
                this.logicalY += dy * force * 0.1;
            } else {
                // Smooth Repel - Cinematic trailing dodge
                this.x -= dx * force * 0.03;
                this.logicalY -= dy * force * 0.03;
            }
            // Grow and intensify when interacting
            this.radius = this.baseRadius + force * 2;
            this.alpha = Math.min(1, this.alpha + force);
        } else {
            // Calm state recovery
            this.radius = Math.max(this.baseRadius, this.radius - 0.1);
            this.alpha = Math.max(0.1, this.alpha - 0.01);
        }
    }

    draw() {
        if (this.alpha <= 0) return;

        let visualY = this.getVisualY();

        // Avoid rendering strictly culled components
        if (visualY < -50 || visualY > height + 50) return;

        ctx.beginPath();
        ctx.arc(this.x, visualY, this.radius, 0, Math.PI * 2);
        
        const r = Math.round(themeColor.r);
        const g = Math.round(themeColor.g);
        const b = Math.round(themeColor.b);

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${this.alpha})`;
        ctx.fill();

        ctx.shadowBlur = 10;
        ctx.shadowColor = `rgba(${r}, ${g}, ${b}, ${this.alpha})`;
    }
}

let particles = [];
let burstParticles = [];

// Initialize Ambient Particles
for (let i = 0; i < MAX_PARTICLES; i++) {
    particles.push(new Particle());
}

function createBurst(x, y) {
    // Generate an outburst relative to the localized screen view
    for (let i = 0; i < 15; i++) {
        burstParticles.push(new Particle(x, y, true));
    }
}

function drawLines() {
    ctx.shadowBlur = 0; // Optimization requirement for line rendering
    
    // Evaluate proximity webs
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const p1 = particles[i];
            const p2 = particles[j];

            let vY1 = p1.getVisualY();
            let vY2 = p2.getVisualY();

            // Cull evaluations completely if severely out of range vertically
            if (vY1 < -50 || vY1 > height + 50 || vY2 < -50 || vY2 > height + 50) continue;

            const dx = p1.x - p2.x;
            const dy = vY1 - vY2;
            const dist = Math.sqrt(dx * dx + dy * dy);

            // Connect lines strictly mapping distances
            if (dist < CONNECTION_DISTANCE) {
                const mapAlpha = 1 - (dist / CONNECTION_DISTANCE);
                const r = Math.round(themeColor.r);
                const g = Math.round(themeColor.g);
                const b = Math.round(themeColor.b);

                // Thicker/brighter logic near top (Hero Section Density Simulation)
                const densityMultiplier = (vY1 < height * 0.8) ? 1.5 : 1;

                ctx.beginPath();
                ctx.moveTo(p1.x, vY1);
                ctx.lineTo(p2.x, vY2);
                ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${mapAlpha * 0.25 * densityMultiplier})`;
                ctx.lineWidth = 0.5 * densityMultiplier;
                ctx.stroke();
            }
        }
    }
}

function animate() {
    // Dimmed clear to add soft trailing artifacts to movement
    ctx.fillStyle = "rgba(19, 19, 21, 0.4)"; 
    ctx.fillRect(0, 0, width, height);

    drawLines();

    particles.forEach(p => {
        p.update();
        p.draw();
    });

    burstParticles = burstParticles.filter(p => p.life > 0);
    burstParticles.forEach(p => {
        p.update();
        p.draw();
    });

    // Flickering Hero lighting pulse
    if (scrollY < height) {
        ctx.fillStyle = `rgba(${themeColor.r}, ${themeColor.g}, ${themeColor.b}, ${Math.random() * 0.01})`;
        ctx.fillRect(0, 0, width, height);
    }

    requestAnimationFrame(animate);
}

// Spark
animate();

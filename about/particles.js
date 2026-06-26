/**
 * CYBERTRON | ABOUT PAGE — PARTICLES.JS
 * Lightweight canvas-based particle system with:
 * - Mouse interaction (attract on click, repel on hover)
 * - Scroll-based parallax
 * - Dynamic faction color shifts tied to page sections
 * - Click burst effect
 */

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

// ---- Configuration ----
const isMobile = width < 768;
const MAX_PARTICLES    = isMobile ? 55 : 140;
const CONNECTION_DIST  = isMobile ? 80 : 120;
const MOUSE_RADIUS     = 140;

// Dynamic faction color (default: neon blue)
const themeColor = { r: 0, g: 240, b: 255 };

// ---- GSAP-Driven Color Transitions (waits for GSAP to be ready) ----
window.addEventListener('load', () => {
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {

        // Shift to red over the factions decepticon side
        gsap.to(themeColor, {
            r: 255, g: 0, b: 60,
            scrollTrigger: {
                trigger: '.decepticon-panel',
                start: 'top 50%',
                end: 'bottom top',
                scrub: true,
            }
        });

        // Return to cyan over the Leaders section
        gsap.to(themeColor, {
            r: 0, g: 240, b: 255,
            scrollTrigger: {
                trigger: '#leaders',
                start: 'top 80%',
                end: 'top 20%',
                scrub: true,
            }
        });

        // Shift to red over the War section
        gsap.to(themeColor, {
            r: 255, g: 0, b: 60,
            scrollTrigger: {
                trigger: '.war-section',
                start: 'top 60%',
                end: 'bottom top',
                scrub: true,
            }
        });

        // Return to cyan over Technology
        gsap.to(themeColor, {
            r: 0, g: 240, b: 255,
            scrollTrigger: {
                trigger: '#technology',
                start: 'top 80%',
                end: 'top 30%',
                scrub: true,
            }
        });
    }
});

// ---- Interaction State ----
let mouse = { x: -2000, y: -2000 };
let isClicking = false;
let scrollY = 0;

window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});
window.addEventListener('mousedown', () => isClicking = true);
window.addEventListener('mouseup',   () => isClicking = false);
window.addEventListener('mouseleave', () => {
    mouse.x = -2000;
    mouse.y = -2000;
});
window.addEventListener('scroll', () => { scrollY = window.scrollY; });

// Click burst
window.addEventListener('click', (e) => {
    createBurst(e.clientX, e.clientY);
});

// ============================================================
// PARTICLE CLASS
// ============================================================
class Particle {
    constructor(x, y, isBurst = false) {
        this.x = (x !== undefined) ? x : Math.random() * width;
        this.logicalY = (y !== undefined) ? y : Math.random() * (height * 1.5);
        this.vx = (Math.random() - 0.5) * 0.55;
        this.vy = (Math.random() - 0.5) * 0.55;
        this.baseRadius = Math.random() * 2 + 0.4;
        this.radius = this.baseRadius;
        this.alpha = Math.random() * 0.5 + 0.15;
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

    /**
     * Returns the visual Y position accounting for scroll parallax.
     * Particles move at 30% of scroll speed, creating a depth effect.
     */
    getVisualY() {
        if (this.isBurst) return this.logicalY;
        const PARALLAX_FACTOR = 0.3;
        const range = height * 1.5;
        let vy = this.logicalY - (scrollY * PARALLAX_FACTOR);
        // Wrap around so particles never disappear permanently
        vy = ((vy % range) + range) % range - (height * 0.25);
        return vy;
    }

    update() {
        if (this.isBurst) {
            this.x += this.vx;
            this.logicalY += this.vy;
            this.life -= 0.022;
            this.alpha = this.life;
            this.radius *= 0.96;
            return;
        }

        // Drift
        this.x += this.vx;
        this.logicalY += this.vy;

        // Horizontal wrap
        if (this.x < -50) this.x = width + 50;
        if (this.x > width + 50) this.x = -50;

        const visualY = this.getVisualY();

        // Mouse Interaction
        const dx = mouse.x - this.x;
        const dy = mouse.y - visualY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < MOUSE_RADIUS) {
            const force = (MOUSE_RADIUS - dist) / MOUSE_RADIUS;
            if (isClicking) {
                // Attract on click
                this.x += dx * force * 0.1;
                this.logicalY += dy * force * 0.1;
            } else {
                // Repel on hover
                this.x -= dx * force * 0.03;
                this.logicalY -= dy * force * 0.03;
            }
            this.radius = this.baseRadius + force * 2.5;
            this.alpha = Math.min(1, this.alpha + force * 0.6);
        } else {
            // Return to base state
            this.radius = Math.max(this.baseRadius, this.radius - 0.08);
            this.alpha = Math.max(0.1, this.alpha - 0.008);
        }
    }

    draw() {
        if (this.alpha <= 0) return;
        const vy = this.getVisualY();
        // Frustum culling — skip off-screen particles
        if (vy < -50 || vy > height + 50) return;

        const r = Math.round(themeColor.r);
        const g = Math.round(themeColor.g);
        const b = Math.round(themeColor.b);

        ctx.beginPath();
        ctx.arc(this.x, vy, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${this.alpha})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = `rgba(${r}, ${g}, ${b}, ${this.alpha * 0.7})`;
        ctx.fill();
    }
}

// ============================================================
// INITIALIZATION
// ============================================================
let particles = [];
let burstParticles = [];

for (let i = 0; i < MAX_PARTICLES; i++) {
    particles.push(new Particle());
}

function createBurst(x, y) {
    for (let i = 0; i < 12; i++) {
        burstParticles.push(new Particle(x, y, true));
    }
}

// ============================================================
// DRAW CONNECTIONS
// ============================================================
function drawConnections() {
    ctx.shadowBlur = 0; // Performance: disable shadow for lines

    const r = Math.round(themeColor.r);
    const g = Math.round(themeColor.g);
    const b = Math.round(themeColor.b);

    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const p1 = particles[i];
            const p2 = particles[j];

            const vy1 = p1.getVisualY();
            const vy2 = p2.getVisualY();

            // Skip out-of-view particles
            if (vy1 < -50 || vy1 > height + 50 || vy2 < -50 || vy2 > height + 50) continue;

            const dx = p1.x - p2.x;
            const dy = vy1 - vy2;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < CONNECTION_DIST) {
                const alpha = (1 - dist / CONNECTION_DIST) * 0.22;
                // Slightly denser near top (hero area)
                const density = vy1 < height * 0.8 ? 1.4 : 1;

                ctx.beginPath();
                ctx.moveTo(p1.x, vy1);
                ctx.lineTo(p2.x, vy2);
                ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha * density})`;
                ctx.lineWidth = 0.5 * density;
                ctx.stroke();
            }
        }
    }
}

// ============================================================
// ANIMATION LOOP
// ============================================================
function animate() {
    // Dim-clear for trailing motion effect
    ctx.fillStyle = 'rgba(10, 10, 12, 0.4)';
    ctx.fillRect(0, 0, width, height);

    drawConnections();

    particles.forEach(p => {
        p.update();
        p.draw();
    });

    // Burst particles
    burstParticles = burstParticles.filter(p => p.life > 0);
    burstParticles.forEach(p => {
        p.update();
        p.draw();
    });

    // Subtle hero flicker pulse (only near the top)
    if (scrollY < height) {
        const r = Math.round(themeColor.r);
        const g = Math.round(themeColor.g);
        const b = Math.round(themeColor.b);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.random() * 0.008})`;
        ctx.fillRect(0, 0, width, height);
    }

    requestAnimationFrame(animate);
}

// Kick off
animate();

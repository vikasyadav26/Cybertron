const canvas = document.getElementById('particle-canvas');
if (canvas) {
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
    const MAX_PARTICLES = isMobile ? 50 : 120; 
    const CONNECTION_DISTANCE = isMobile ? 80 : 110;
    const MOUSE_RADIUS = 150;

    // Faction Color: Cyan Glowing Dots (#00E5FF)
    const particleColor = { r: 0, g: 229, b: 255 };

    let mouse = { x: -1000, y: -1000 };
    let isClicking = false;
    let scrollY = 0;

    // Mouse Tracking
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

    // Click Burst
    window.addEventListener('click', (e) => {
        createBurst(e.clientX, e.clientY);
    });

    // Scroll Tracking for Parallax
    window.addEventListener('scroll', () => {
        scrollY = window.scrollY;
    }, { passive: true });

    class Particle {
        constructor(x, y, isBurst = false) {
            this.x = x || Math.random() * width;
            this.logicalY = y || Math.random() * (height * 1.5); 
            this.vx = (Math.random() - 0.5) * 0.4; // Slower ambient movement
            this.vy = (Math.random() - 0.5) * 0.4;
            
            // Depth sizes
            this.baseRadius = Math.random() * 2 + 0.5;
            this.radius = this.baseRadius;
            this.alpha = Math.random() * 0.45 + 0.15;
            
            this.isBurst = isBurst;
            this.life = isBurst ? 1.0 : Infinity;
            
            if (isBurst) {
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 3 + 1.5;
                this.vx = Math.cos(angle) * speed;
                this.vy = Math.sin(angle) * speed;
                this.alpha = 1.0;
                this.baseRadius = Math.random() * 2.5 + 0.5;
            }
        }

        // Parallax mapping relative to scrolling
        getVisualY() {
            if (this.isBurst) return this.logicalY;

            const PARALLAX_OFFSET = scrollY * 0.25; // Subtle parallax depth
            const range = height * 1.5; 
            
            let visualY = this.logicalY - PARALLAX_OFFSET;
            visualY = ((visualY % range) + range) % range - (height * 0.25);
            return visualY;
        }

        update() {
            if (this.isBurst) {
                this.x += this.vx;
                this.logicalY += this.vy;
                this.life -= 0.025; // Fade out
                this.alpha = this.life;
                this.radius *= 0.95; // Shrink
                return;
            }

            // Normal Motion
            this.x += this.vx;
            this.logicalY += this.vy;

            // wrap edges
            if (this.x < -30) this.x = width + 30;
            if (this.x > width + 30) this.x = -30;

            const visualY = this.getVisualY();

            // Hover & Click Interaction
            const dx = mouse.x - this.x;
            const dy = mouse.y - visualY; 
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < MOUSE_RADIUS) {
                const force = (MOUSE_RADIUS - dist) / MOUSE_RADIUS;
                if (isClicking) {
                    // Click Repulsion (strong push away)
                    this.x -= dx * force * 0.1;
                    this.logicalY -= dy * force * 0.1;
                } else {
                    // Hover Repulsion (smooth dodge)
                    this.x -= dx * force * 0.025;
                    this.logicalY -= dy * force * 0.025;
                }
                
                // Flare up on hover
                this.radius = this.baseRadius + force * 1.5;
                this.alpha = Math.min(0.9, this.alpha + force * 0.4);
            } else {
                // Recover ambient state
                this.radius = Math.max(this.baseRadius, this.radius - 0.05);
                this.alpha = Math.max(0.15, this.alpha - 0.005);
            }
        }

        draw() {
            if (this.alpha <= 0) return;

            const visualY = this.getVisualY();

            // Cull offscreen drawings
            if (visualY < -30 || visualY > height + 30) return;

            ctx.beginPath();
            ctx.arc(this.x, visualY, this.radius, 0, Math.PI * 2);
            
            ctx.fillStyle = `rgba(${particleColor.r}, ${particleColor.g}, ${particleColor.b}, ${this.alpha})`;
            ctx.fill();

            // Soft glowing dots
            ctx.shadowBlur = this.isBurst ? 8 : 4;
            ctx.shadowColor = `rgba(${particleColor.r}, ${particleColor.g}, ${particleColor.b}, ${this.alpha})`;
        }
    }

    let particles = [];
    let burstParticles = [];

    // Initialize particles
    for (let i = 0; i < MAX_PARTICLES; i++) {
        particles.push(new Particle());
    }

    function createBurst(x, y) {
        const count = isMobile ? 8 : 15;
        for (let i = 0; i < count; i++) {
            burstParticles.push(new Particle(x, y, true));
        }
    }

    function drawLines() {
        ctx.shadowBlur = 0; // Optimize performance by disabling shadow for connections
        
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const p1 = particles[i];
                const p2 = particles[j];

                const vY1 = p1.getVisualY();
                const vY2 = p2.getVisualY();

                if (vY1 < -30 || vY1 > height + 30 || vY2 < -30 || vY2 > height + 30) continue;

                const dx = p1.x - p2.x;
                const dy = vY1 - vY2;
                const dist = Math.sqrt(dx * dx + dy * dy);

                // Proximity web connections
                if (dist < CONNECTION_DISTANCE) {
                    const linkAlpha = 1 - (dist / CONNECTION_DISTANCE);
                    
                    ctx.beginPath();
                    ctx.moveTo(p1.x, vY1);
                    ctx.lineTo(p2.x, vY2);
                    ctx.strokeStyle = `rgba(${particleColor.r}, ${particleColor.g}, ${particleColor.b}, ${linkAlpha * 0.16})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        // Soft overlay clear for slight particle tails
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)"; 
        ctx.fillRect(0, 0, width, height);

        drawLines();

        // Update and draw normal particles
        particles.forEach(p => {
            p.update();
            p.draw();
        });

        // Filter and update burst particles
        burstParticles = burstParticles.filter(p => p.life > 0);
        burstParticles.forEach(p => {
            p.update();
            p.draw();
        });

        requestAnimationFrame(animate);
    }

    // Start loop
    animate();
}

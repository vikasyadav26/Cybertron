/**
 * CYBERTRON | ABOUT PAGE — SCRIPT.JS
 * Handles: Lenis smooth scroll, GSAP animations, scroll triggers,
 * hamburger menu, CTA interactions, and navbar effects.
 *
 * Dependencies: Lenis (v1.0.42), GSAP (v3.12.5), ScrollTrigger
 */

// ============================================================
// 1. LENIS — SMOOTH SCROLLING INITIALIZATION
// ============================================================
gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({
    duration: 1.4,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
});

// Sync GSAP ScrollTrigger with Lenis
lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#') {
            e.preventDefault();
            lenis.scrollTo(href);
        }
    });
});

// ============================================================
// 2. SCROLL PROGRESS BAR
// ============================================================
gsap.to('.scroll-progress-bar', {
    width: '100%',
    ease: 'none',
    scrollTrigger: {
        trigger: 'body',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.05,
    }
});

// ============================================================
// 3. NAVBAR — Scroll State Change
// ============================================================
const navbar = document.getElementById('navbar');

ScrollTrigger.create({
    start: 'top -80px',
    end: 99999,
    onUpdate(self) {
        if (self.progress > 0) {
            navbar.style.backgroundColor = 'rgba(6, 6, 8, 0.85)';
            navbar.style.borderBottomColor = 'rgba(0, 240, 255, 0.15)';
        } else {
            navbar.style.backgroundColor = 'rgba(6, 6, 8, 0.5)';
            navbar.style.borderBottomColor = 'rgba(185, 202, 203, 0.12)';
        }
    }
});

// ============================================================
// 4. HERO SECTION — Parallax & Fade Out
// ============================================================
const heroTl = gsap.timeline({
    scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
    }
});

heroTl
    .to('.hero-bg img', { yPercent: 25, scale: 1.15, ease: 'none' }, 0)
    .to('.hero-content', { y: 120, opacity: 0, ease: 'none' }, 0)
    .to('.scroll-indicator', { opacity: 0, ease: 'none' }, 0);

// Hero content entrance animation on page load
gsap.fromTo('.system-status',
    { y: 30, opacity: 0 },
    { y: 0, opacity: 1, duration: 1, ease: 'power3.out', delay: 0.3 }
);
gsap.fromTo('.hero-headline',
    { y: 60, opacity: 0 },
    { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out', delay: 0.5 }
);
gsap.fromTo('.hero-body',
    { y: 40, opacity: 0 },
    { y: 0, opacity: 1, duration: 1, ease: 'power3.out', delay: 0.8 }
);
gsap.fromTo('.hero-actions > *',
    { y: 30, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: 'power3.out', delay: 1 }
);
gsap.fromTo('.scroll-indicator',
    { opacity: 0 },
    { opacity: 1, duration: 1, ease: 'power2.out', delay: 1.5 }
);

// ============================================================
// 5. INTRODUCTION SECTION
// ============================================================
const introTl = gsap.timeline({
    scrollTrigger: {
        trigger: '#intro',
        start: 'top 75%',
    }
});

introTl
    .from('#intro-text .section-label', { y: 30, opacity: 0, duration: 0.7, ease: 'power3.out', immediateRender: false })
    .from('#intro-text .intro-title', { y: 50, opacity: 0, duration: 0.9, ease: 'power3.out', immediateRender: false }, '-=0.4')
    .from('#intro-text .intro-body', { y: 30, opacity: 0, duration: 0.7, stagger: 0.15, ease: 'power3.out', immediateRender: false }, '-=0.4')
    .from('.intro-stats .stat-item', { y: 20, opacity: 0, duration: 0.6, stagger: 0.12, ease: 'power3.out', immediateRender: false }, '-=0.2')
    .from('#intro-image .intro-img-wrapper', { x: 60, opacity: 0, duration: 1, ease: 'power3.out', immediateRender: false }, '-=0.8');

// ============================================================
// 6. TIMELINE SECTION — Scroll Reveal (staggered)
// ============================================================
gsap.from('.timeline-header > *', {
    y: 40, opacity: 0, duration: 0.8, stagger: 0.18, ease: 'power3.out',
    immediateRender: false,
    scrollTrigger: { trigger: '.timeline-header', start: 'top 80%' }
});

// Animate each timeline item when it enters viewport
ScrollTrigger.batch('.timeline-item', {
    start: 'top 85%',
    onEnter: batch => {
        gsap.fromTo(batch,
            { y: 60, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.9, stagger: 0.2, ease: 'power3.out', overwrite: true }
        );
    }
});

// Node pulse animation (continuous)
gsap.to('.timeline-node', {
    boxShadow: '0 0 30px rgba(0, 240, 255, 0.8), inset 0 0 15px rgba(0, 240, 255, 0.2)',
    repeat: -1,
    yoyo: true,
    duration: 1.8,
    ease: 'sine.inOut',
    stagger: { each: 0.4, from: 'start' }
});

// ============================================================
// 7. FACTIONS SECTION — Parallax + Content Reveal
// ============================================================
// Autobot panel bg
gsap.to('.autobot-panel img', {
    yPercent: 18,
    ease: 'none',
    scrollTrigger: {
        trigger: '.factions-section',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
    }
});

// Decepticon panel bg (opposite direction)
gsap.to('.decepticon-panel img', {
    yPercent: -18,
    ease: 'none',
    scrollTrigger: {
        trigger: '.factions-section',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
    }
});

// Content fade-in — immediateRender: false prevents opacity:0 flash on load
const factionsTl = gsap.timeline({
    scrollTrigger: { trigger: '.factions-section', start: 'top 65%' }
});
factionsTl
    .from('.autobot-panel .faction-symbol', { scale: 0.5, opacity: 0, duration: 0.8, ease: 'back.out(1.7)', immediateRender: false }, 0)
    .from('.autobot-panel .faction-title', { y: 30, opacity: 0, duration: 0.7, ease: 'power3.out', immediateRender: false }, 0.2)
    .from('.autobot-panel .faction-motto, .autobot-panel .faction-traits', { y: 20, opacity: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out', immediateRender: false }, 0.35)
    .from('.decepticon-panel .faction-symbol', { scale: 0.5, opacity: 0, duration: 0.8, ease: 'back.out(1.7)', immediateRender: false }, 0.15)
    .from('.decepticon-panel .faction-title', { y: 30, opacity: 0, duration: 0.7, ease: 'power3.out', immediateRender: false }, 0.35)
    .from('.decepticon-panel .faction-motto, .decepticon-panel .faction-traits', { y: 20, opacity: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out', immediateRender: false }, 0.5);

// ============================================================
// 8. LEADERS SECTION
// ============================================================
gsap.from('.leaders-section .section-header > *', {
    y: 40, opacity: 0, duration: 0.8, stagger: 0.18, ease: 'power3.out',
    immediateRender: false,
    scrollTrigger: { trigger: '#leaders', start: 'top 80%' }
});

ScrollTrigger.batch('.leader-card', {
    start: 'top 85%',
    onEnter: batch => {
        gsap.fromTo(batch,
            { y: 80, opacity: 0 },
            { y: 0, opacity: 1, duration: 1, stagger: 0.2, ease: 'power3.out', overwrite: true }
        );
    }
});

// ============================================================
// 9. WAR SECTION — Cinematic Parallax
// ============================================================
gsap.to('.war-bg img', {
    yPercent: 20,
    ease: 'none',
    scrollTrigger: {
        trigger: '.war-section',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
    }
});

const warTl = gsap.timeline({
    scrollTrigger: { trigger: '.war-section', start: 'top 70%' }
});
warTl
    .from('.war-content .section-label', { y: 30, opacity: 0, duration: 0.7, ease: 'power3.out', immediateRender: false })
    .from('.war-title', { y: 50, opacity: 0, duration: 1, ease: 'power3.out', immediateRender: false }, '-=0.3')
    .from('.war-body', { y: 30, opacity: 0, duration: 0.8, ease: 'power3.out', immediateRender: false }, '-=0.4')
    .from('.war-metric', { y: 20, opacity: 0, duration: 0.6, stagger: 0.15, ease: 'power3.out', immediateRender: false }, '-=0.3');

// ============================================================
// 10. TECHNOLOGY SECTION
// ============================================================
gsap.from('.tech-section .section-header > *', {
    y: 40, opacity: 0, duration: 0.8, stagger: 0.2, ease: 'power3.out',
    immediateRender: false,
    scrollTrigger: { trigger: '#technology', start: 'top 80%' }
});

ScrollTrigger.batch('.tech-card', {
    start: 'top 88%',
    onEnter: batch => {
        gsap.fromTo(batch,
            { y: 50, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.7, stagger: 0.12, ease: 'power3.out', overwrite: true }
        );
    }
});

// ============================================================
// 11. CTA SECTION
// ============================================================
const ctaTl = gsap.timeline({
    scrollTrigger: { trigger: '#cta', start: 'top 75%' }
});
ctaTl
    .from('.cta-title', { y: 50, opacity: 0, duration: 1, ease: 'power3.out', immediateRender: false })
    .from('.cta-body', { y: 30, opacity: 0, duration: 0.8, ease: 'power3.out', immediateRender: false }, '-=0.4')
    .from('.cta-buttons > *', { y: 20, opacity: 0, duration: 0.6, stagger: 0.15, ease: 'back.out(1.5)', immediateRender: false }, '-=0.3')
    .from('.decor-tl, .decor-br', { scale: 0, opacity: 0, duration: 0.8, ease: 'power3.out', immediateRender: false }, '-=0.5');


// CTA Button Interaction
const btnAutobot = document.getElementById('btn-autobot');
const btnDecepticon = document.getElementById('btn-decepticon');

if (btnAutobot) {
    btnAutobot.addEventListener('click', () => {
        gsap.fromTo(btnAutobot,
            { scale: 0.95 },
            { scale: 1, duration: 0.4, ease: 'back.out(2)' }
        );
        // Pulse glow burst
        gsap.to(btnAutobot, {
            boxShadow: '0 0 60px rgba(0, 240, 255, 1)',
            duration: 0.2, yoyo: true, repeat: 3, ease: 'power2.inOut',
            onComplete: () => {
                btnAutobot.style.boxShadow = '';
            }
        });
    });
}

if (btnDecepticon) {
    btnDecepticon.addEventListener('click', () => {
        gsap.fromTo(btnDecepticon,
            { scale: 0.95 },
            { scale: 1, duration: 0.4, ease: 'back.out(2)' }
        );
        gsap.to(btnDecepticon, {
            boxShadow: '0 0 60px rgba(255, 0, 60, 1)',
            duration: 0.2, yoyo: true, repeat: 3, ease: 'power2.inOut',
            onComplete: () => {
                btnDecepticon.style.boxShadow = '';
            }
        });
    });
}

// ============================================================
// 12. MOBILE MENU & HAMBURGER
// ============================================================
const hamburger = document.getElementById('hamburger');
const hamburgerIcon = document.getElementById('hamburger-icon');
const mobileMenu = document.getElementById('mobile-menu');
const mobileLinks = document.querySelectorAll('.mobile-nav-link');

let isMenuOpen = false;

function openMenu() {
    isMenuOpen = true;
    // Switch icon to 'close' with active styling
    hamburger.classList.add('active');
    hamburger.setAttribute('aria-expanded', 'true');
    hamburgerIcon.textContent = 'close';
    mobileMenu.classList.add('active');
    lenis.stop();

    // Animate links in
    gsap.fromTo(mobileLinks,
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: 'power3.out', delay: 0.25 }
    );
}

function closeMenu() {
    isMenuOpen = false;
    // Switch icon back to 'menu'
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburgerIcon.textContent = 'menu';

    gsap.to(mobileLinks, {
        opacity: 0, y: -20, duration: 0.3, stagger: 0.05, ease: 'power2.in',
        onComplete: () => {
            mobileMenu.classList.remove('active');
            lenis.start();
        }
    });
}

function toggleMenu() {
    isMenuOpen ? closeMenu() : openMenu();
}

// Semantic <button> is keyboard-accessible natively (Enter/Space)
hamburger.addEventListener('click', toggleMenu);

// Close when a nav link is clicked
mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
        if (isMenuOpen) closeMenu();
    });
});

// Close on backdrop click
mobileMenu.addEventListener('click', (e) => {
    if (e.target === mobileMenu && isMenuOpen) closeMenu();
});

// Swipe-to-close (right swipe)
let touchStartX = 0;
let touchEndX = 0;

mobileMenu.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
}, { passive: true });

mobileMenu.addEventListener('touchend', e => {
    touchEndX = e.changedTouches[0].screenX;
    if (touchEndX > touchStartX + 60 && isMenuOpen) closeMenu();
}, { passive: true });

// ============================================================
// 13. REFRESH ScrollTrigger after all content/images load
// ============================================================
window.addEventListener('load', () => {
    ScrollTrigger.refresh();
});

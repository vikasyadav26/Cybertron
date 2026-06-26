// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// Initialize Lenis
const lenis = new Lenis({
  duration: 1.5,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // https://www.desmos.com/calculator/brs54l4xou
  direction: 'vertical',
  gestureDirection: 'vertical',
  smooth: true,
  smoothTouch: false,
  touchMultiplier: 2,
  infinite: false,
});

// Update ScrollTrigger on Lenis scroll
lenis.on('scroll', ScrollTrigger.update);

// Sync GSAP ticker to Lenis
gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// Anchor Links Smooth Scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        lenis.scrollTo(this.getAttribute('href'));
    });
});

// --- Animations ---

// 1. Scroll Progress Bar
gsap.to('.scroll-progress-bar', {
    width: '100%',
    ease: 'none',
    scrollTrigger: {
        trigger: 'body',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.1
    }
});

// 2. Hero Section Parallax & Fade
const heroTimeline = gsap.timeline({
    scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
    }
});

// Background parallax (moves slower)
heroTimeline.to('.hero-bg img', {
    yPercent: 30, // move down slightly to create depth
    scale: 1.2,
    ease: 'none'
}, 0);

// Hero content fade and translate
heroTimeline.to('.hero-content', {
    y: 100,
    opacity: 0,
    ease: 'none'
}, 0);

// 3. Fade-in and slide-up animations for sections

// Database / Characters Title
gsap.from('.section-header *', {
    y: 50,
    opacity: 0,
    duration: 1,
    stagger: 0.2,
    ease: 'power3.out',
    scrollTrigger: {
        trigger: '.section',
        start: 'top 80%',
    }
});

// Character Cards Stagger - Changed to batch to support responsive multiple rows
ScrollTrigger.batch('.character-card', {
    start: 'top 95%',
    onEnter: batch => gsap.fromTo(batch, 
        { y: 100, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 1, stagger: 0.15, ease: 'power3.out', overwrite: true }
    )
});

// 4. Split Section Animations
const splitTl = gsap.timeline({
    scrollTrigger: {
        trigger: '.split-section',
        start: 'top 70%',
    }
});

splitTl.from('.split-left-content', {
    x: -50,
    opacity: 0,
    duration: 1,
    ease: 'power3.out'
}, 0)
.from('.split-right-max > *', {
    y: 30,
    opacity: 0,
    duration: 1,
    stagger: 0.15,
    ease: 'power3.out'
}, 0.2);

// 5. Factions Parallax
// Autobot panel
gsap.to('.faction-panel:first-child img', {
    yPercent: 20,
    ease: 'none',
    scrollTrigger: {
        trigger: '.factions-section',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
    }
});

// Decepticon panel
gsap.to('.faction-panel:last-child img', {
    yPercent: -20,
    ease: 'none',
    scrollTrigger: {
        trigger: '.factions-section',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
    }
});

gsap.from('.faction-content', {
    scale: 0.8,
    opacity: 0,
    duration: 1.5,
    ease: 'power3.out',
    scrollTrigger: {
        trigger: '.factions-section',
        start: 'top 60%',
    }
});

// 6. Movies Gallery Horizontal Scroll / Fade
const moviesSection = document.querySelector(".movies-section");
const moviesScroll = document.querySelector(".movies-scroll");
let scrollWidth = moviesScroll.scrollWidth - window.innerWidth;

gsap.to(moviesScroll, {
    x: -scrollWidth,
    ease: "none",
    scrollTrigger: {
        trigger: moviesSection,
        start: "top top",
        end: () => "+=" + scrollWidth,
        scrub: 1,
        pin: true, 
        anticipatePin: 1,
        invalidateOnRefresh: true
    }
});

gsap.from('.movies-header *', {
    y: 50,
    opacity: 0,
    duration: 1,
    ease: 'power3.out',
    stagger: 0.2,
    scrollTrigger: {
        trigger: '.movies-section',
        start: 'top 75%'
    }
});

gsap.from('.movie-poster', {
    x: 100,
    opacity: 0,
    duration: 1,
    stagger: 0.2,
    ease: 'power3.out',
    scrollTrigger: {
        trigger: '.movies-scroll',
        start: 'top 80%'
    }
});

// 7. Gallery Grid
gsap.from('.gallery-col', {
    y: 100,
    opacity: 0,
    duration: 1,
    stagger: 0.2,
    ease: 'power3.out',
    scrollTrigger: {
        trigger: '.gallery-grid',
        start: 'top 80%'
    }
});

// 8. CTA Parallax Zoom inside container
gsap.to('.cta-bg', {
    scale: 1.3,
    ease: 'none',
    scrollTrigger: {
        trigger: '.cta-section',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
    }
});

gsap.fromTo('.cta-content', 
    { y: 50, opacity: 0 }, 
    { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out',
      scrollTrigger: {
          trigger: '.cta-container',
          start: 'top 80%'
      }
    }
);

// Force ScrollTrigger to recalculate layouts after images load natively
window.addEventListener('load', () => {
    ScrollTrigger.refresh();
});

// --- Mobile Menu & Hamburger Logic ---
const hamburger = document.getElementById('hamburger');
const hamburgerIcon = document.getElementById('hamburger-icon');
const mobileMenu = document.querySelector('.mobile-menu');
const mobileLinks = document.querySelectorAll('.mobile-nav-link');

let isMenuOpen = false;

function toggleMenu() {
    isMenuOpen = !isMenuOpen;

    if (isMenuOpen) {
        // Switch to 'close' icon with active styles
        hamburger.classList.add('active');
        hamburger.setAttribute('aria-expanded', 'true');
        hamburgerIcon.textContent = 'close';
        mobileMenu.classList.add('active');
        lenis.stop();

        // Cinematic stagger animation for links
        gsap.fromTo(mobileLinks,
            { y: 40, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'power3.out', delay: 0.3 }
        );
    } else {
        // Switch back to 'menu' icon
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
        hamburgerIcon.textContent = 'menu';
        mobileMenu.classList.remove('active');
        lenis.start();

        gsap.to(mobileLinks, { opacity: 0, y: -20, duration: 0.3 });
    }
}

// Click to toggle
hamburger.addEventListener('click', toggleMenu);

// Close when a nav link is clicked
mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
        if (isMenuOpen) toggleMenu();
    });
});

// Close on backdrop click
mobileMenu.addEventListener('click', (e) => {
    if (e.target === mobileMenu && isMenuOpen) toggleMenu();
});

// Swipe-to-close
let touchStartX = 0;
let touchEndX = 0;

mobileMenu.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
}, { passive: true });

mobileMenu.addEventListener('touchend', e => {
    touchEndX = e.changedTouches[0].screenX;
    if (touchEndX > touchStartX + 60 && isMenuOpen) toggleMenu();
}, { passive: true });

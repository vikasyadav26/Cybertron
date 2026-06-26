// Initialize Lenis for smooth scrolling
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smooth: true,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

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

// Navigation background on scroll and scroll progress bar
const navbar = document.querySelector('.navbar');
const progressBar = document.querySelector('.scroll-progress-bar');

window.addEventListener('scroll', () => {
    // Navbar styling
    if (window.scrollY > 50) {
        navbar.style.background = 'rgba(0, 0, 0, 0.8)';
        navbar.style.boxShadow = '0 0 20px rgba(0, 240, 255, 0.2)';
    } else {
        navbar.style.background = 'rgba(0, 0, 0, 0.4)';
        navbar.style.boxShadow = '0 0 20px rgba(0, 240, 255, 0.1)';
    }

    // Scroll progress bar
    const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (window.scrollY / windowHeight) * 100;
    progressBar.style.width = `${scrolled}%`;
});

// GSAP Animations
gsap.registerPlugin(ScrollTrigger);

// Hero Animations
gsap.from(".contact-headline", {
    y: 50,
    opacity: 0,
    duration: 1,
    ease: "power3.out",
    delay: 0.2
});

gsap.from(".contact-subtitle", {
    y: 30,
    opacity: 0,
    duration: 1,
    ease: "power3.out",
    delay: 0.4
});

// Scroll Reveal Animations
const revealElements = document.querySelectorAll('.reveal');
revealElements.forEach((el) => {
    const direction = el.dataset.direction;
    let x = 0, y = 0;
    
    // Adjust horizontal translate on small screens to prevent layout overflow
    const isMobile = window.innerWidth < 768;
    
    if (direction === 'left') {
        if (isMobile) {
            y = 30; // Slide up instead of sliding from offscreen left
        } else {
            x = -50;
        }
    } else if (direction === 'right') {
        if (isMobile) {
            y = 30; // Slide up instead of sliding from offscreen right
        } else {
            x = 50;
        }
    } else if (direction === 'up') {
        y = 50;
    }
    
    gsap.from(el, {
        scrollTrigger: {
            trigger: el,
            start: "top 80%",
            toggleActions: "play none none reverse"
        },
        x: x,
        y: y,
        opacity: 0,
        duration: 1,
        ease: "power3.out"
    });
});

gsap.utils.toArray('.info-item').forEach((item, i) => {
    const isMobile = window.innerWidth < 768;
    gsap.from(item, {
        scrollTrigger: {
            trigger: ".info-list",
            start: "top 80%",
            toggleActions: "play none none reverse"
        },
        x: isMobile ? 0 : 30,
        y: isMobile ? 15 : 0, // Slide up slightly on mobile instead of from right
        opacity: 0,
        duration: 0.6,
        delay: i * 0.15,
        ease: "power2.out"
    });
});

gsap.utils.toArray('.social-btn').forEach((btn, i) => {
    gsap.from(btn, {
        scrollTrigger: {
            trigger: ".social-section",
            start: "top 90%",
            toggleActions: "play none none reverse"
        },
        y: 20,
        opacity: 0,
        duration: 0.5,
        delay: i * 0.1,
        ease: "back.out(1.7)"
    });
});

// Input floating label detection
const modernInputs = document.querySelectorAll('.modern-input');
modernInputs.forEach(input => {
    // Check initial state
    if(input.value.trim() !== '') {
        input.classList.add('has-value');
    }
    
    input.addEventListener('input', () => {
        if(input.value.trim() !== '') {
            input.classList.add('has-value');
        } else {
            input.classList.remove('has-value');
        }
    });

    // Remove error class on input
    input.addEventListener('focus', () => {
        input.parentElement.classList.remove('error');
    });
});

// Form Submission & Validation
const form = document.getElementById('contact-form');
const submitBtn = form.querySelector('.form-submit');
const toast = document.getElementById('toast');
const toastProgress = toast.querySelector('.toast-progress');

function showToast() {
    toast.classList.add('active');
    toastProgress.classList.add('active');

    setTimeout(() => {
        toast.classList.remove('active');
    }, 3000);

    setTimeout(() => {
        toastProgress.classList.remove('active');
    }, 3300);
}

function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
}

form.addEventListener('submit', (e) => {
    e.preventDefault();

    let valid = true;
    const name = document.getElementById('name');
    const email = document.getElementById('email');
    const subject = document.getElementById('subject');
    const message = document.getElementById('message');

    // Basic Validation
    [name, subject, message].forEach(input => {
        if (!input.value.trim()) {
            input.parentElement.classList.add('error');
            valid = false;
        }
    });

    if (!email.value.trim() || !isValidEmail(email.value)) {
        email.parentElement.classList.add('error');
        valid = false;
    }

    if (valid) {
        // Loading simulation
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;

        setTimeout(() => {
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
            
            // Show Success Notification
            showToast();
            
            // Reset Form
            form.reset();
            modernInputs.forEach(input => input.classList.remove('has-value'));
            
        }, 1500);
    }
});

// Button Ripple Effect
const rippleBtns = document.querySelectorAll('.ripple-btn');
rippleBtns.forEach(btn => {
    btn.addEventListener('click', function(e) {
        let x = e.clientX - e.target.getBoundingClientRect().left;
        let y = e.clientY - e.target.getBoundingClientRect().top;
        
        let ripple = document.createElement('span');
        ripple.classList.add('ripple');
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        
        this.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    });
});

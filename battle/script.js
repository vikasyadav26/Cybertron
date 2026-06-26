/**
 * CYBERTRON ARCHIVE - Battle Command Interface Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    // Check if device is mobile or touch-enabled to disable heavy effects
    const isMobile = window.innerWidth < 768 || ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

    // --- Lenis Smooth Scrolling ---
    let lenis;
    if (typeof Lenis !== 'undefined') {
        lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smooth: true,
            smoothTouch: false // Avoid interfering with touch gestures on mobile
        });

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);

        // Sync ScrollTrigger
        if (typeof ScrollTrigger !== 'undefined') {
            lenis.on('scroll', ScrollTrigger.update);
        }
    }

    // --- Scroll Progress Bar ---
    const progressBar = document.querySelector('.scroll-progress-bar');
    if (progressBar) {
        window.addEventListener('scroll', () => {
            const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scrolled = (window.scrollY / docHeight) * 100;
            progressBar.style.width = `${scrolled}%`;
        }, { passive: true });
    }

    // --- GSAP Animations (If loaded) ---
    if (typeof gsap !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // Sync GSAP with Lenis ticker
        if (lenis) {
            gsap.ticker.add((time) => {
                lenis.raf(time * 1000);
            });
            gsap.ticker.lagSmoothing(0);
        }

        // 1. Hero Reveal Animations
        gsap.from(".hero-headline", {
            y: 50,
            opacity: 0,
            duration: 1.2,
            ease: "power3.out",
            delay: 0.2
        });

        gsap.from(".hero-body", {
            y: 30,
            opacity: 0,
            duration: 1.2,
            ease: "power3.out",
            delay: 0.4
        });

        gsap.from(".cybertron-symbol-wrapper", {
            scale: 0.6,
            opacity: 0,
            duration: 1.5,
            ease: "back.out(1.5)",
            delay: 0.6
        });

        // 2. Generic Scroll Reveal (Fade Up, Fade Left, Fade Right, Scale In)
        gsap.utils.toArray('.reveal-up').forEach((el) => {
            gsap.from(el, {
                y: 50,
                opacity: 0,
                duration: 1,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: el,
                    start: "top 85%",
                    once: true
                }
            });
        });

        gsap.utils.toArray('.reveal-left').forEach((el) => {
            gsap.from(el, {
                x: -60,
                opacity: 0,
                duration: 1,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: el,
                    start: "top 85%",
                    once: true
                }
            });
        });

        gsap.utils.toArray('.reveal-right').forEach((el) => {
            gsap.from(el, {
                x: 60,
                opacity: 0,
                duration: 1,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: el,
                    start: "top 85%",
                    once: true
                }
            });
        });

        gsap.utils.toArray('.reveal-scale').forEach((el) => {
            gsap.from(el, {
                scale: 0.8,
                opacity: 0,
                duration: 1.2,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: el,
                    start: "top 85%",
                    once: true
                }
            });
        });

        // 3. Staggered Grid Reveal
        const grids = ['.rank-grid', '.specialization-grid', '.stats-grid', '.leaders-grid'];
        grids.forEach((gridClass) => {
            const grid = document.querySelector(gridClass);
            if (grid) {
                const cards = grid.querySelectorAll('.reveal-stagger, .flip-card, .spec-card');
                if (cards.length > 0) {
                    gsap.from(cards, {
                        y: 50,
                        opacity: 0,
                        duration: 0.8,
                        stagger: 0.12,
                        ease: "power3.out",
                        scrollTrigger: {
                            trigger: grid,
                            start: "top 85%",
                            once: true
                        }
                    });
                }
            }
        });

        // 4. Statistics Counters
        gsap.utils.toArray('.stat-counter').forEach((counter) => {
            const target = parseInt(counter.getAttribute('data-target'), 10);
            const valueObj = { value: 0 };
            
            gsap.to(valueObj, {
                value: target,
                duration: 2,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: counter,
                    start: "top 90%",
                    once: true
                },
                onUpdate: () => {
                    let formattedVal = Math.floor(valueObj.value);
                    if (target >= 1000000) {
                        counter.textContent = formattedVal.toLocaleString() + "+";
                    } else {
                        counter.textContent = formattedVal.toLocaleString();
                    }
                }
            });
        });
    }

    // --- 3D Card Tilt Effect ---
    // Safely skipped on mobile and touch devices for performance
    if (!isMobile) {
        const tiltCards = document.querySelectorAll('.tilt-card');
        
        tiltCards.forEach(card => {
            card.addEventListener('mousemove', handleTilt);
            card.addEventListener('mouseleave', resetTilt);
        });

        function handleTilt(e) {
            const card = e.currentTarget;
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            // Calculate rotational tilt (-10 to 10 degrees max)
            const rotateX = ((y - centerY) / centerY) * -10;
            const rotateY = ((x - centerX) / centerX) * 10;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        }

        function resetTilt(e) {
            const card = e.currentTarget;
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        }
    }

    // --- Button Click Ripple Effect ---
    const rippleBtns = document.querySelectorAll('.ripple-btn');
    rippleBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const ripple = document.createElement('span');
            ripple.classList.add('ripple');
            ripple.style.left = `${x}px`;
            ripple.style.top = `${y}px`;
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });

    // --- Tactical Enlistment Modal ---
    const enlistModal = document.getElementById('enlist-modal');
    const enlistButtons = document.querySelectorAll('.enlist-btn');
    const modalClose = document.getElementById('modal-close');
    const modalConfirm = document.getElementById('modal-confirm');
    const modalBackdrop = enlistModal ? enlistModal.querySelector('.modal-backdrop') : null;

    const modalTitle = document.getElementById('modal-title');
    const modalText = document.getElementById('modal-text');
    const modalIcon = document.getElementById('modal-faction-icon');
    const hudId = document.getElementById('hud-id');

    function openEnlistModal(faction) {
        if (!enlistModal) return;

        // Reset theme classes
        enlistModal.classList.remove('autobot-modal-theme', 'decepticon-modal-theme');

        // Populate content based on Faction selection
        if (faction === 'autobots') {
            enlistModal.classList.add('autobot-modal-theme');
            modalTitle.textContent = "AUTOBOT ENLISTMENT INITIALIZED";
            modalText.textContent = "Establish network node to Supreme Commander Optimus Prime. Tactical shield grid synchronized. Welcome to the Vanguard.";
            modalIcon.textContent = "shield";
            modalIcon.className = "material-symbols-outlined fill";
        } else {
            enlistModal.classList.add('decepticon-modal-theme');
            modalTitle.textContent = "DECEPTICON DIRECTIVE LOADED";
            modalText.textContent = "Direct feed to Megatron online. Tactical heavy artillery divisions calibrated. Planetary siege protocol: Approved.";
            modalIcon.textContent = "bolt";
            modalIcon.className = "material-symbols-outlined fill";
        }

        // Generate random Enlistment ID
        const randomId = "CY-" + Math.floor(1000 + Math.random() * 9000);
        if (hudId) hudId.textContent = randomId;

        // Show Modal
        enlistModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden'; // Stop scrolling
        if (lenis) lenis.stop();
    }

    function closeEnlistModal() {
        if (!enlistModal) return;
        enlistModal.classList.add('hidden');
        document.body.style.overflow = ''; // Restore scrolling
        if (lenis) lenis.start();
    }

    enlistButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const faction = e.currentTarget.getAttribute('data-faction') || 'autobots';
            openEnlistModal(faction);
        });
    });

    if (modalClose) modalClose.addEventListener('click', closeEnlistModal);
    if (modalConfirm) modalConfirm.addEventListener('click', closeEnlistModal);
    if (modalBackdrop) modalBackdrop.addEventListener('click', closeEnlistModal);

    // Escape key listener for Modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && enlistModal && !enlistModal.classList.contains('hidden')) {
            closeEnlistModal();
        }
    });

    // --- Hamburger & Mobile Navigation ---
    const hamburger = document.getElementById('hamburger');
    const hamburgerIcon = document.getElementById('hamburger-icon');
    const mobileMenu = document.querySelector('.mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');

    let isMenuOpen = false;

    function toggleMenu() {
        if (!hamburger || !mobileMenu) return;
        isMenuOpen = !isMenuOpen;

        if (isMenuOpen) {
            hamburger.classList.add('active');
            hamburger.setAttribute('aria-expanded', 'true');
            if (hamburgerIcon) hamburgerIcon.textContent = 'close';
            mobileMenu.classList.add('active');
            if (lenis) lenis.stop();

            // Reveal mobile nav links using GSAP
            if (typeof gsap !== 'undefined') {
                gsap.fromTo(mobileLinks,
                    { y: 30, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.5, stagger: 0.08, ease: "power2.out", delay: 0.25 }
                );
            } else {
                mobileLinks.forEach(link => {
                    link.style.opacity = '1';
                    link.style.transform = 'translateY(0)';
                });
            }
        } else {
            hamburger.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
            if (hamburgerIcon) hamburgerIcon.textContent = 'menu';
            mobileMenu.classList.remove('active');
            if (lenis) lenis.start();

            if (typeof gsap !== 'undefined') {
                gsap.to(mobileLinks, { opacity: 0, y: -20, duration: 0.25 });
            } else {
                mobileLinks.forEach(link => {
                    link.style.opacity = '0';
                    link.style.transform = 'translateY(-20px)';
                });
            }
        }
    }

    if (hamburger) {
        hamburger.addEventListener('click', toggleMenu);
    }

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (isMenuOpen) toggleMenu();
        });
    });

    if (mobileMenu) {
        mobileMenu.addEventListener('click', (e) => {
            if (e.target === mobileMenu && isMenuOpen) toggleMenu();
        });
    }

    // Refresh ScrollTrigger to sync measurements
    if (typeof ScrollTrigger !== 'undefined') {
        window.addEventListener('load', () => {
            ScrollTrigger.refresh();
        });
    }
});

// gallery/script.js

// 1. Lenis Smooth Scrolling Setup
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

// Sync GSAP ticker to Lenis if GSAP is available
if (typeof gsap !== 'undefined') {
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
}

// 2. Mobile Menu Toggle Logic
const hamburgerBtn = document.getElementById('hamburger');
const hamburgerIcon = document.getElementById('hamburger-icon');
const mobileMenu = document.querySelector('.mobile-menu');
const mobileLinks = document.querySelectorAll('.mobile-nav-link');

let isMenuOpen = false;

function toggleMenu() {
    isMenuOpen = !isMenuOpen;

    if (isMenuOpen) {
        hamburgerBtn.classList.add('active');
        hamburgerBtn.setAttribute('aria-expanded', 'true');
        hamburgerIcon.textContent = 'close';
        mobileMenu.classList.add('active');
        lenis.stop();

        if (typeof gsap !== 'undefined') {
            gsap.fromTo(mobileLinks,
                { y: 40, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'power3.out', delay: 0.3 }
            );
        }
    } else {
        hamburgerBtn.classList.remove('active');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
        hamburgerIcon.textContent = 'menu';
        mobileMenu.classList.remove('active');
        lenis.start();

        if (typeof gsap !== 'undefined') {
            gsap.to(mobileLinks, { opacity: 0, y: -20, duration: 0.3 });
        }
    }
}

if (hamburgerBtn && mobileMenu) {
    hamburgerBtn.addEventListener('click', toggleMenu);

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (isMenuOpen) toggleMenu();
        });
    });

    mobileMenu.addEventListener('click', (e) => {
        if (e.target === mobileMenu && isMenuOpen) toggleMenu();
    });

    let touchStartX = 0;
    let touchEndX = 0;

    mobileMenu.addEventListener('touchstart', e => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    mobileMenu.addEventListener('touchend', e => {
        touchEndX = e.changedTouches[0].screenX;
        if (touchEndX > touchStartX + 60 && isMenuOpen) toggleMenu();
    }, { passive: true });
}

// 3. Filtering logic
const filterBtns = document.querySelectorAll('.filter-btn');
const galleryItems = document.querySelectorAll('.filter-item');
const galleryCount = document.getElementById('gallery-count');

if (filterBtns && galleryItems) {
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filterValue = btn.getAttribute('data-filter');
            let count = 0;
            
            galleryItems.forEach(item => {
                const category = item.getAttribute('data-category');
                
                if (filterValue === 'all' || category.includes(filterValue)) {
                    item.classList.remove('hidden');
                    count++;
                } else {
                    item.classList.add('hidden');
                }
            });

            if (galleryCount) galleryCount.textContent = count;
            
            // Refresh ScrollTrigger after layout shift
            setTimeout(() => {
                if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
            }, 500);
        });
    });
}

// 4. Hover Tilt Effect for Image Cards
const tiltCards = document.querySelectorAll('.tilt-card');
tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = ((y - centerY) / centerY) * -5; // max 5 deg
        const rotateY = ((x - centerX) / centerX) * 5;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)`;
        card.style.transition = `transform 0.5s ease, box-shadow 0.4s, border-color 0.4s`;
    });
    
    card.addEventListener('mouseenter', () => {
        card.style.transition = `transform 0.1s ease, box-shadow 0.4s, border-color 0.4s`;
    });
});

// 5. Lightbox Modal Logic
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxClose = document.getElementById('lightbox-close');
const lightboxNext = document.getElementById('lightbox-next');
const lightboxPrev = document.getElementById('lightbox-prev');

let currentImageIndex = 0;
// We store visible elements mapped to their original data to handle next/prev correctly
let visibleItems = Array.from(galleryItems); 

function updateVisibleItems() {
    visibleItems = Array.from(galleryItems).filter(item => !item.classList.contains('hidden'));
}

function openLightbox(index) {
    updateVisibleItems();
    // find index in visible items array
    const targetItem = Array.from(galleryItems)[index];
    currentImageIndex = visibleItems.indexOf(targetItem);
    
    // In case filtering hid the clicked item (shouldn't happen on direct click, but safe to check)
    if (currentImageIndex === -1) {
        currentImageIndex = 0;
        if(visibleItems.length === 0) return;
    }
    
    setLightboxContent(visibleItems[currentImageIndex]);
    lightbox.classList.add('active');
    lenis.stop();
}

function setLightboxContent(element) {
    const imgEl = element.querySelector('img');
    const titleEl = element.querySelector('h3');
    
    lightboxImg.src = imgEl.src;
    lightboxImg.alt = imgEl.alt;
    lightboxCaption.textContent = titleEl.textContent;
}

function closeLightbox() {
    lightbox.classList.remove('active');
    lenis.start();
    setTimeout(() => {
        lightboxImg.src = '';
    }, 400);
}

function nextImage() {
    if(visibleItems.length === 0) return;
    currentImageIndex = (currentImageIndex + 1) % visibleItems.length;
    setLightboxContent(visibleItems[currentImageIndex]);
}

function prevImage() {
    if(visibleItems.length === 0) return;
    currentImageIndex = (currentImageIndex - 1 + visibleItems.length) % visibleItems.length;
    setLightboxContent(visibleItems[currentImageIndex]);
}

if(lightbox) {
    // Add click listeners to items
    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            const index = parseInt(item.getAttribute('data-index'));
            openLightbox(index);
        });
    });

    lightboxClose.addEventListener('click', closeLightbox);
    lightboxNext.addEventListener('click', (e) => { e.stopPropagation(); nextImage(); });
    lightboxPrev.addEventListener('click', (e) => { e.stopPropagation(); prevImage(); });

    // Close on outside click
    lightbox.addEventListener('click', (e) => {
        if(e.target === lightbox || e.target.classList.contains('lightbox-content-wrapper')) {
            closeLightbox();
        }
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowRight') nextImage();
        if (e.key === 'ArrowLeft') prevImage();
    });
}

// 6. GSAP Scroll Animations
if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    // Scroll Progress Bar
    gsap.to('.scroll-progress-bar', {
        width: '100%',
        ease: 'none',
        scrollTrigger: {
            trigger: 'body',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.3
        }
    });

    // Parallax background image in Hero
    gsap.to('.parallax-bg', {
        yPercent: 30,
        ease: 'none',
        scrollTrigger: {
            trigger: '.gallery-hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true
        }
    });

    // Fade-in Gallery Cards (Batch)
    ScrollTrigger.batch('.masonry-item', {
        start: 'top 85%',
        onEnter: batch => gsap.fromTo(batch, 
            { opacity: 0, y: 50 }, 
            { opacity: 1, y: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out', overwrite: true }
        )
    });

    // Featured Banner Parallax
    gsap.to('.parallax-banner img', {
        yPercent: 20,
        ease: 'none',
        scrollTrigger: {
            trigger: '.featured-banner-section',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
        }
    });

    gsap.fromTo('.featured-banner-content', 
        { opacity: 0, y: 50 }, 
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out',
          scrollTrigger: {
              trigger: '.featured-banner-section',
              start: 'top 75%'
          }
        }
    );
}

// Ensure trigger refresh on load
window.addEventListener('load', () => {
    if(typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
});

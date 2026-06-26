// movies/script.js

// 1. Lenis Smooth Scrolling Setup
const lenis = new Lenis()
function raf(time) {
  lenis.raf(time)
  requestAnimationFrame(raf)
}
requestAnimationFrame(raf)

// 2. Mobile Menu Toggle Setup
const hamburgerBtn = document.getElementById('hamburger');
const mobileMenu = document.querySelector('.mobile-menu');
const hamburgerIcon = document.getElementById('hamburger-icon');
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

        // Cinematic stagger animation for links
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

// 3. Filtering Logic
const filterBtns = document.querySelectorAll('.filter-btn');
const movieCards = document.querySelectorAll('.filter-item');

if (filterBtns && movieCards) {
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            btn.classList.add('active');
            
            const filterValue = btn.getAttribute('data-filter');
            
            movieCards.forEach(card => {
                const category = card.getAttribute('data-category');
                
                if (filterValue === 'all' || category.includes(filterValue)) {
                    card.classList.remove('hidden');
                    // Add slight delay for animation
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0) scale(1)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(20px) scale(0.95)';
                    // Wait for transition before hiding
                    setTimeout(() => {
                        card.classList.add('hidden');
                    }, 400); 
                }
            });
            // Update ScrollTrigger instances if GSAP is tracking them
            setTimeout(() => {
               if(typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
            }, 500);
        });
    });
}

// 4. Modal Logic
const movieData = {
    tf1: {
        title: "Transformers",
        year: "2007",
        genre: "Sci-Fi / Action",
        rating: "7.1",
        director: "Michael Bay",
        characters: "Optimus Prime, Megatron, Bumblebee, Starscream, Sam Witwicky",
        desc: "An ancient struggle between two Cybertronian races, the heroic Autobots and the evil Decepticons, comes to Earth, with a clue to the ultimate power held by a teenager.",
        img: "../assets/images/m-transformer07.webp",
        trailer: "https://youtu.be/CbX_SIz_9fk?si=TpCsIux11s6HcBju"
    },
    tf2: {
        title: "Revenge of the Fallen",
        year: "2009",
        genre: "Sci-Fi / Action",
        rating: "6.0",
        director: "Michael Bay",
        characters: "Optimus Prime, The Fallen, Megatron, Bumblebee",
desc: "Sam Witwicky is dragged back into the Transformers' war when the Decepticons target him for the cryptic symbols in his mind.",        img: "../assets/images/m-transformer09.webp",
        trailer: "https://youtu.be/fnXzKwUgDhg?si=rPiXKVGk4Duax_KA"
    },
    tf3: {
        title: "Dark of the Moon",
        year: "2011",
        genre: "Sci-Fi / Action",
        rating: "6.2",
        director: "Michael Bay",
        characters: "Optimus Prime, Sentinel Prime, Megatron, Shockwave",
        desc: "The Autobots learn of a Cybertronian spacecraft hidden on the moon, and race against the Decepticons to reach it and to learn its secrets.",
        img: "../assets/images/m-transformer11.webp",
        trailer: "https://youtu.be/XeUtb5L9iNE?si=YAh_DYvIEOJ0DR-p"
    },
    tf4: {
        title: "Age of Extinction",
        year: "2014",
        genre: "Sci-Fi / Action",
        rating: "5.6",
        director: "Michael Bay",
        characters: "Optimus Prime, Grimlock, Lockdown, Galvatron",
        desc: "When humanity allies with a bounty hunter in pursuit of Optimus Prime, the Autobots turn to a mechanic and his family for help.",
        img: "../assets/images/m-transformer14.webp",
        trailer: "https://youtu.be/T9bQCAWahLk?si=PkIb4onYe7ro3oxF"
    },
    tf5: {
        title: "The Last Knight",
        year: "2017",
        genre: "Sci-Fi / Action",
        rating: "5.2",
        director: "Michael Bay",
        characters: "Optimus Prime, Bumblebee, Megatron, Quintessa",
        desc: "A deadly threat from Earth's history re-emerges and a hunt for a lost artifact takes place between Autobots and Decepticons, while Optimus Prime encounters his creator.",
        img: "../assets/images/m-transformer17.webp",
        trailer: "https://youtu.be/6Vtf0MszgP8?si=9UOCiLn6PVeqmr3Q"
    },
    bb: {
        title: "Bumblebee",
        year: "2018",
        genre: "Sci-Fi / Action",
        rating: "6.7",
        director: "Travis Knight",
        characters: "Bumblebee, Shatter, Dropkick, Optimus Prime (Hologram)",
        desc: "On the run in the year 1987, Bumblebee finds refuge in a junkyard in a small Californian beach town. Charlie, on the cusp of turning 18 and trying to find her place in the world, discovers Bumblebee, battle-scarred and broken.",
        img: "../assets/images/m-transformer18.webp",
        trailer: "https://youtu.be/lcwmDAYt22k?si=jHR1JE1Fv4SybaHo"
    },
    beasts: {
        title: "Rise of the Beasts",
        year: "2023",
        genre: "Sci-Fi / Action",
        rating: "6.0",
        director: "Steven Caple Jr.",
        characters: "Optimus Prime, Optimus Primal, Mirage, Scourge",
        desc: "During the 1990s, a new faction of Transformers - the Maximals - join the Autobots as allies in the battle for Earth against the terror of Unicron and his Terrorcons.",
        img: "../assets/images/m-transformer23.webp",
        trailer: "https://youtu.be/itnqEauWQZM?si=chg3ZnKReQ0_reix"
    },
    tfone: {
        title: "Transformers One",
        year: "2024",
        genre: "Animation / Sci-Fi",
        rating: "7.6",
        director: "Josh Cooley",
        characters: "Orion Pax, D-16, Elita-1, B-127",
        desc: "The untold origin story of Optimus Prime and Megatron, better known as sworn enemies, but once were friends bonded like brothers who changed the fate of Cybertron forever.",
        img: "../assets/images/m-transformer24.webp",
        trailer: "https://youtu.be/pbJ0P5UKNXY?si=44zND5UJn1-twbIu"
    }
};

const modal = document.getElementById('movie-modal');
const modalImg = document.getElementById('modal-img');
const modalTitle = document.getElementById('modal-title');
const modalYear = document.getElementById('modal-year');
const modalGenre = document.getElementById('modal-genre');
const modalRating = document.getElementById('modal-rating-score');
const modalDesc = document.getElementById('modal-desc');
const modalDirector = document.getElementById('modal-director');
const modalCharacters = document.getElementById('modal-characters');
let currentTrailerLink = "";

window.openModal = function(movieId) {
    const data = movieData[movieId];
    if(data && modal) {
        modalImg.src = data.img;
        modalTitle.textContent = data.title;
        modalYear.textContent = data.year;
        modalGenre.textContent = data.genre;
        modalRating.textContent = data.rating;
        modalDesc.textContent = data.desc;
        modalDirector.textContent = data.director;
        modalCharacters.textContent = data.characters;
        currentTrailerLink = data.trailer;
        modal.classList.add('active');
        document.body.style.overflow = 'hidden'; 
    }
};

window.openTrailer = function() {
    if(currentTrailerLink) {
        window.open(currentTrailerLink, '_blank');
    } else {
        alert("Trailer coming soon!");
    }
};

window.closeModal = function() {
    if(modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
        setTimeout(() => {
            modalImg.src = '';
        }, 400); 
    }
};

// Close modal on outside click
if(modal) {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
}


// 5. GSAP Scroll Animations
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

    // Fade in sections
    const sections = gsap.utils.toArray('.section');
    sections.forEach(sec => {
        gsap.fromTo(sec, 
            { opacity: 0, y: 50 },
            { 
                opacity: 1, 
                y: 0, 
                duration: 1, 
                ease: "power3.out",
                scrollTrigger: {
                    trigger: sec,
                    start: "top 80%",
                    toggleActions: "play none none reverse"
                }
            }
        );
    });

    // Movie cards slide up stagger
    gsap.fromTo('.movie-card', 
        { opacity: 0, y: 50 },
        {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: "back.out(1.2)",
            scrollTrigger: {
                trigger: '.movies-grid-section',
                start: "top 70%"
            }
        }
    );

    // Timeline Nodes Reveal
    const timelineNodes = gsap.utils.toArray('.timeline-node');
    timelineNodes.forEach((node, i) => {
        gsap.fromTo(node,
            { opacity: 0, x: i % 2 === 0 ? -50 : 50 },
            {
                opacity: 1,
                x: 0,
                duration: 0.8,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: node,
                    start: "top 85%"
                }
            }
        );
    });
    
    // Timeline line reveal
    gsap.fromTo('.timeline-line',
        { scaleY: 0, transformOrigin: "top" },
        { 
            scaleY: 1, 
            duration: 1.5, 
            ease: "none",
            scrollTrigger: {
                trigger: '.timeline-container',
                start: "top 60%",
                end: "bottom 80%",
                scrub: 1
            }
        }
    );
}

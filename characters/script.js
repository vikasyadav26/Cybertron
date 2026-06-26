/**
 * CYBERTRON ARCHIVE - Characters Page Logic
 */

// --- Lenis Smooth Scrolling ---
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

// Link GSAP ScrollTrigger to Lenis
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0, 0);

// --- Scroll Progress Bar ---
const progressBar = document.querySelector('.scroll-progress-bar');
window.addEventListener('scroll', () => {
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    if(progressBar) {
        progressBar.style.width = scrolled + '%';
    }
});

// --- Hamburger Menu Logic ---
const hamburger = document.getElementById('hamburger');
const hamburgerIcon = document.getElementById('hamburger-icon');
const mobileMenu = document.querySelector('.mobile-menu');
const mobileLinks = document.querySelectorAll('.mobile-nav-link');

let isMenuOpen = false;

function toggleMenu() {
    isMenuOpen = !isMenuOpen;

    if (isMenuOpen) {
        hamburger.classList.add('active');
        hamburger.setAttribute('aria-expanded', 'true');
        hamburgerIcon.textContent = 'close';
        mobileMenu.classList.add('active');
        lenis.stop();

        gsap.fromTo(mobileLinks,
            { y: 40, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'power3.out', delay: 0.3 }
        );
    } else {
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
        hamburgerIcon.textContent = 'menu';
        mobileMenu.classList.remove('active');
        lenis.start();

        gsap.to(mobileLinks, { opacity: 0, y: -20, duration: 0.3 });
    }
}

if(hamburger && mobileMenu) {
    hamburger.addEventListener('click', toggleMenu);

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

// --- Character Database ---
const charactersData = [
    {
        id: "optimus",
        name: "Optimus Prime",
        faction: "autobot",
        role: "Supreme Commander",
        altMode: "Kenworth K100 Truck",
        image: "../assets/images/ch-op.webp", // Abstract metallic
        shortDesc: "The noble leader of the Autobots. Believes freedom is the right of all sentient beings.",
        fullDesc: "Optimus Prime is the awe-inspiring leader of the Autobot forces. Originally a simple dock worker known as Orion Pax, he was chosen by the Matrix of Leadership to command the Autobot resistance against Megatron's tyrannical uprising. He possesses immense physical strength, tactical genius, and an unwavering moral compass.",
        abilities: ["Ion Blaster", "Energon Axe", "Matrix of Leadership", "Master Tactician"]
    },
    {
        id: "bumblebee",
        name: "Bumblebee",
        faction: "autobot",
        role: "Scout / Espionage",
        altMode: "Chevrolet Camaro / VW Beetle",
        image: "../assets/images/ch-bbbee.webp", // Electronics/yellow
        shortDesc: "A brave and loyal scout who makes up for his small size with immense courage.",
        fullDesc: "Bumblebee is one of Optimus Prime's most trusted lieutenants. Though he occasionally lacks the physical stature of other Autobots, his bravery, stealth capabilities, and affinity for human allies make him an invaluable asset. He often communicates through radio broadcasts due to a damaged vocal processor.",
        abilities: ["Plasma Cannon", "Advanced Stealth", "High Agility", "Radio Communication"]
    },
    {
        id: "ironhide",
        name: "Ironhide",
        faction: "autobot",
        role: "Weapons Specialist",
        altMode: "GMC Topkick C4500",
        image: "../assets/images/ch-ih.webp", // Dark heavy metal
        shortDesc: "The Autobots' resident weapons expert and Optimus Prime's oldest friend.",
        fullDesc: "Gruff, hardened, and incredibly durable, Ironhide is the Autobots' chief weapons specialist. He prefers action over words and is fiercely protective of his comrades. His armor is constructed of an incredibly dense trithyllium-steel alloy, making him highly resistant to conventional weaponry.",
        abilities: ["Heavy Plasma Cannons", "Trithyllium Armor", "Missile Launchers", "Melee Combat"]
    },
    {
        id: "ratchet",
        name: "Ratchet",
        faction: "autobot",
        role: "Chief Medical Officer",
        altMode: "Hummer H2 Search and Rescue",
        image: "../assets/images/ch-rc.webp", // Tech lab
        shortDesc: "A brilliant scientist and medic who values life above all else.",
        fullDesc: "Ratchet is the Autobots' primary medic and science officer. While he can hold his own in a fight, he abhors violence and prefers repairing his broken comrades. His vast knowledge of Cybertronian physiology and engineering makes him vital to the Autobot cause.",
        abilities: ["Laser Scalpel", "EMP Generator", "Advanced Diagnostics", "Cybernetic Repair"]
    },
    {
        id: "megatron",
        name: "Megatron",
        faction: "decepticon",
        role: "Supreme Commander",
        altMode: "Cybertronian Jet / Tank",
        image: "../assets/images/ch-mt.webp", // Dark aggressive abstract
        shortDesc: "The ruthless and incredibly powerful leader of the Decepticon uprising.",
        fullDesc: "Megatron is the founder and leader of the Decepticons. Driven by a desire for absolute order through tyranny, he views compassion as a weakness. Once a gladiator in the pits of Kaon, he rose to power through brute strength and cunning intelligence, becoming Optimus Prime's eternal nemesis.",
        abilities: ["Fusion Cannon", "Energon Mace", "Flight (Hover)", "Gladiatorial Combat"]
    },
    {
        id: "starscream",
        name: "Starscream",
        faction: "decepticon",
        role: "Air Commander",
        altMode: "F-22 Raptor",
        image: "../assets/images/ch-sc.webp", // Jet/Aviation
        shortDesc: "Megatron's treacherous second-in-command who constantly plots to seize leadership.",
        fullDesc: "As the commander of the Decepticon Seekers, Starscream is deadly in the air. However, his true defining trait is his cowardice combined with his boundless ambition. He constantly schemes to overthrow Megatron, though his plans usually end in humiliating defeat.",
        abilities: ["Null-Ray Blasters", "Hypersonic Flight", "Cluster Bombs", "Evasive Maneuvers"]
    },
    {
        id: "soundwave",
        name: "Soundwave",
        faction: "decepticon",
        role: "Communications Officer",
        altMode: "Microcassette Recorder / Satellite",
        image: "../assets/images/ch-sw.webp", // Tech circuit/blue
        shortDesc: "Cold, emotionless, and unfailingly loyal. Megatron's most trusted spy.",
        fullDesc: "Soundwave is the Decepticon Communications Officer. He rarely speaks, communicating mostly through recorded playback. He acts as a spy and intelligence gatherer, utilizing his army of minicons (Ravage, Laserbeak, Rumble) to infiltrate Autobot ranks. He is fiercely loyal to Megatron.",
        abilities: ["Sonic Cannons", "Telepathy", "Minicon Deployment", "Surveillance"]
    },
    {
        id: "shockwave",
        name: "Shockwave",
        faction: "decepticon",
        role: "Chief Scientist / Military Operations",
        altMode: "Cybertronian Laser Cannon",
        image: "../assets/images/ch-skw.webp", // Abstract purple/sci-fi
        shortDesc: "A purely logical Decepticon scientist devoid of emotion.",
        fullDesc: "Shockwave operates strictly on logic. Emotion is a flaw that he excised from his own programming long ago. Left in charge of Cybertron by Megatron millions of years ago, Shockwave conducts horrific experiments to advance the Decepticon cause, believing only in the survival of the strongest.",
        abilities: ["Astro-Mag Cannon", "Genius Intellect", "Unfeeling Logic", "Space Bridge Technology"]
    }
];

// --- Rendering Characters ---
const gridContainer = document.getElementById('characters-grid');
const noResultsNode = document.getElementById('no-results');

function renderCharacters(data) {
    gridContainer.innerHTML = '';
    
    if (data.length === 0) {
        noResultsNode.classList.remove('hidden');
        return;
    }
    
    noResultsNode.classList.add('hidden');

    data.forEach((char, index) => {
        // Create card element
        const card = document.createElement('div');
        card.className = 'character-card glass-panel';
        card.setAttribute('data-faction', char.faction);
        card.setAttribute('data-id', char.id);
        
        // Use GSAP stagger initial state (opacity 0, y 50) for newly rendered cards
        card.style.opacity = '0';
        card.style.transform = 'translateY(50px)';

        const factionClass = char.faction === 'autobot' ? 'faction-autobot' : 'faction-decepticon';
        const factionText = char.faction.toUpperCase();

        card.innerHTML = `
            <div class="card-img-wrapper">
                <img src="${char.image}" alt="${char.name} profile" loading="lazy">
                <div class="card-gradient-overlay"></div>
                <div class="card-info">
                    <span class="card-faction-badge ${factionClass}">${factionText}</span>
                    <h3 class="card-name accent-text">${char.name}</h3>
                    <p class="card-desc">${char.shortDesc}</p>
                </div>
            </div>
        `;
        
        // 3D Tilt Effect Setup
        card.addEventListener('mousemove', handleTilt);
        card.addEventListener('mouseleave', resetTilt);
        
        // Modal Hook
        card.addEventListener('click', () => openModal(char));

        gridContainer.appendChild(card);
    });

    // Trigger GSAP animation for newly rendered cards
    animateCardsIn();
}

// 3D Tilt Logic
function handleTilt(e) {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Calculate rotation (-10 to 10 degrees max)
    const rotateX = ((y - centerY) / centerY) * -10;
    const rotateY = ((x - centerX) / centerX) * 10;
    
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
}

function resetTilt(e) {
    const card = e.currentTarget;
    card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
}

// GSAP Cards Animation
function animateCardsIn() {
    const cards = document.querySelectorAll('.character-card');
    gsap.to(cards, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform,opacity", // Reset so hover effects work properly
        scrollTrigger: {
            trigger: ".characters-section",
            start: "top 80%",
        }
    });
}

// --- Filtering and Search ---
const filterBtns = document.querySelectorAll('.filter-btn');
const searchInput = document.getElementById('character-search');

let currentFilter = 'all';
let currentSearch = '';

function filterData() {
    let filtered = charactersData;

    // Apply faction filter
    if (currentFilter !== 'all') {
        filtered = filtered.filter(c => c.faction === currentFilter);
    }

    // Apply search filter
    if (currentSearch.trim() !== '') {
        const query = currentSearch.toLowerCase();
        filtered = filtered.filter(c => 
            c.name.toLowerCase().includes(query) || 
            c.role.toLowerCase().includes(query)
        );
    }

    renderCharacters(filtered);
}

// Event Listeners for Filters
filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        // Toggle Active Class
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');

        currentFilter = e.target.getAttribute('data-filter');
        filterData();
    });
});

// Event Listener for Search
if(searchInput) {
    searchInput.addEventListener('input', (e) => {
        currentSearch = e.target.value;
        filterData();
    });
}


// --- Modal Logic ---
const modal = document.getElementById('character-modal');
const modalClose = document.querySelector('.modal-close');
const modalBackdrop = document.querySelector('.modal-backdrop');

function openModal(char) {
    // Populate Data
    document.getElementById('modal-img').src = char.image;
    document.getElementById('modal-title').textContent = char.name;
    document.getElementById('modal-faction-label').textContent = `${char.faction.toUpperCase()} // ${char.role.toUpperCase()}`;
    document.getElementById('modal-alt-mode').textContent = char.altMode;
    document.getElementById('modal-combat-role').textContent = char.role;
    document.getElementById('modal-desc').textContent = char.fullDesc;
    
    // Populate Abilities
    const weaponsList = document.getElementById('modal-weapons');
    weaponsList.innerHTML = char.abilities.map(ab => `<li>${ab}</li>`).join('');

    // Theme Modal based on faction
    const modalContent = document.querySelector('.modal-content');
    modalContent.classList.remove('autobot-theme', 'decepticon-theme');
    modalContent.classList.add(char.faction === 'autobot' ? 'autobot-theme' : 'decepticon-theme');

    // Show Modal
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden'; // Lock scroll
    
    // Lenis stop
    lenis.stop();
}

function closeModal() {
    modal.classList.add('hidden');
    document.body.style.overflow = ''; // Restore scroll
    lenis.start();
}

if(modalClose) modalClose.addEventListener('click', closeModal);
if(modalBackdrop) modalBackdrop.addEventListener('click', closeModal);

// Escape key to close modal
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
        closeModal();
    }
});


// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    // Initial Render
    renderCharacters(charactersData);

    // Initial Hero Animation
    gsap.from(".hero-headline", {
        y: 50,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        delay: 0.2
    });
    
    gsap.from(".hero-subheadline", {
        y: 30,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        delay: 0.4
    });
});

// Animated text cycling
const phrases = [
    'Connect Authentically',
    'Share Your Truth',
    'Build Real Connections',
    'Your Story Matters',
    'Made for India'
];

let currentPhraseIndex = 0;
const animatedTextElement = document.getElementById('animatedText');

function cycleText() {
    animatedTextElement.style.opacity = '0';
    animatedTextElement.style.transform = 'translateY(-10px)';
    
    setTimeout(() => {
        currentPhraseIndex = (currentPhraseIndex + 1) % phrases.length;
        animatedTextElement.textContent = phrases[currentPhraseIndex];
        animatedTextElement.style.opacity = '1';
        animatedTextElement.style.transform = 'translateY(0)';
    }, 500);
}

// Add transition style to animated text
animatedTextElement.style.transition = 'all 0.5s ease';

// Start cycling text every 3 seconds
setInterval(cycleText, 3000);

// Intersection Observer for scroll animations
const observerOptions = {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            
            // Trigger counter animation for stat cards
            if (entry.target.classList.contains('stat-card')) {
                const numberElement = entry.target.querySelector('.stat-number');
                if (numberElement && numberElement.dataset.target) {
                    animateCounter(numberElement);
                }
            }
        }
    });
}, observerOptions);

// Observe all reveal elements
const revealElements = document.querySelectorAll('.reveal');
revealElements.forEach(element => {
    observer.observe(element);
});

// Counter animation for stats
function animateCounter(element) {
    const target = parseInt(element.dataset.target);
    const duration = 2000; // 2 seconds
    const increment = target / (duration / 16); // 60fps
    let current = 0;
    
    const updateCounter = () => {
        current += increment;
        if (current < target) {
            element.textContent = Math.floor(current);
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = target + (target === 100 ? '%' : '+');
        }
    };
    
    updateCounter();
}

// Smooth scroll for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#') {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                const navHeight = document.querySelector('.nav').offsetHeight;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 20;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        }
    });
});

// Contact Form Handling
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form values
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const subject = document.getElementById('subject').value.trim();
        const message = document.getElementById('message').value.trim();
        
        // Clear previous errors
        document.querySelectorAll('.form-error').forEach(error => {
            error.classList.remove('visible');
        });
        
        let isValid = true;
        
        // Validate name
        if (name.length < 2) {
            document.getElementById('nameError').textContent = 'Please enter a valid name';
            document.getElementById('nameError').classList.add('visible');
            isValid = false;
        }
        
        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            document.getElementById('emailError').textContent = 'Please enter a valid email address';
            document.getElementById('emailError').classList.add('visible');
            isValid = false;
        }
        
        // Validate subject
        if (subject.length < 3) {
            document.getElementById('subjectError').textContent = 'Subject must be at least 3 characters';
            document.getElementById('subjectError').classList.add('visible');
            isValid = false;
        }
        
        // Validate message
        if (message.length < 10) {
            document.getElementById('messageError').textContent = 'Message must be at least 10 characters';
            document.getElementById('messageError').classList.add('visible');
            isValid = false;
        }
        
        if (isValid) {
            // Hide form and show success message
            contactForm.style.display = 'none';
            formSuccess.classList.remove('hidden');
            
            // Scroll to success message
            formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    });
}

// Reset contact form
function resetContactForm() {
    contactForm.reset();
    contactForm.style.display = 'flex';
    formSuccess.classList.add('hidden');
    document.querySelectorAll('.form-error').forEach(error => {
        error.classList.remove('visible');
    });
}

// Make resetContactForm available globally
window.resetContactForm = resetContactForm;

// Add parallax effect to floating cards
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const floatingCards = document.querySelectorAll('.floating-card');
    
    floatingCards.forEach((card, index) => {
        const speed = 0.1 + (index * 0.05);
        const yPos = -(scrolled * speed);
        card.style.transform = `translateY(${yPos}px)`;
    });
});

// Add glow effect on mouse move for hero section
const hero = document.querySelector('.hero');
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;

hero.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

function animateGlow() {
    targetX += (mouseX - targetX) * 0.1;
    targetY += (mouseY - targetY) * 0.1;
    
    const glowX = (targetX / window.innerWidth) * 100;
    const glowY = (targetY / window.innerHeight) * 100;
    
    hero.style.background = `radial-gradient(circle at ${glowX}% ${glowY}%, rgba(0, 245, 255, 0.1) 0%, transparent 50%)`;
    
    requestAnimationFrame(animateGlow);
}

animateGlow();

// Performance optimization: Reduce animations on mobile
if (window.innerWidth < 768) {
    const floatingCards = document.querySelectorAll('.floating-card');
    floatingCards.forEach(card => {
        card.style.display = 'none';
    });
}

// Add loading animation
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = '1';
    }, 100);
});

// Highlight active section in viewport
const sections = document.querySelectorAll('section[id]');
const navHeight = 100;

function highlightActiveSection() {
    const scrollPosition = window.scrollY + navHeight + 50;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            document.querySelectorAll('.footer-links a').forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

window.addEventListener('scroll', highlightActiveSection);
// ===== PARTICLE SYSTEM =====
function initParticles(canvasId, opts) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width, height, particles;
    const mouse = { x: -9999, y: -9999 };

    function resize() {
        if (opts.fixed) {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        } else {
            const parent = canvas.parentElement;
            width = canvas.width = parent.offsetWidth;
            height = canvas.height = parent.offsetHeight;
        }
        createParticles();
    }

    function createParticles() {
        particles = [];
        for (let i = 0; i < opts.count; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * opts.speed,
                vy: (Math.random() - 0.5) * opts.speed,
                r: Math.random() * opts.maxR + opts.minR
            });
        }
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);

        // For fixed canvas, convert mouse from viewport to scroll-adjusted coords
        let mx = mouse.x, my = mouse.y;
        if (opts.fixed) {
            // mouse coords are already viewport-relative, canvas is fixed — no adjustment needed
        }

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];

            const dx = p.x - mx;
            const dy = p.y - my;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < opts.mouseRadius && dist > 0) {
                const force = (opts.mouseRadius - dist) / opts.mouseRadius;
                p.vx += (dx / dist) * force * 0.4;
                p.vy += (dy / dist) * force * 0.4;
            }

            p.vx *= 0.98;
            p.vy *= 0.98;
            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0) p.x = width;
            if (p.x > width) p.x = 0;
            if (p.y < 0) p.y = height;
            if (p.y > height) p.y = 0;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(100, 140, 220, ${opts.dotOpacity})`;
            ctx.fill();

            for (let j = i + 1; j < particles.length; j++) {
                const p2 = particles[j];
                const cdx = p.x - p2.x;
                const cdy = p.y - p2.y;
                const cdist = Math.sqrt(cdx * cdx + cdy * cdy);
                if (cdist < opts.connectDist) {
                    const opacity = (1 - cdist / opts.connectDist) * opts.lineOpacity;
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.strokeStyle = `rgba(100, 140, 220, ${opacity})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(draw);
    }

    // Mouse tracking
    const trackEl = opts.fixed ? document : canvas.parentElement;
    trackEl.addEventListener('mousemove', (e) => {
        if (opts.fixed) {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        } else {
            const rect = canvas.parentElement.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        }
    });

    if (!opts.fixed) {
        canvas.parentElement.addEventListener('mouseleave', () => {
            mouse.x = -9999;
            mouse.y = -9999;
        });
    }

    window.addEventListener('resize', resize);
    resize();
    draw();
}

// Background particles — scroll with page, distributed across full height
(function () {
    const canvas = document.getElementById('bgCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width, height, particles;
    const mouse = { x: -9999, y: -9999 };
    const CLUSTER_COUNT = 13;
    const PARTICLES_PER_CLUSTER = 5;
    const CLUSTER_RADIUS = 100;
    const CONNECT_DIST = 150;
    const MOUSE_RADIUS = 200;
    const DOT_OPACITY = 0.5;
    const LINE_OPACITY = 0.25;

    function resize() {
        width = canvas.width = document.body.scrollWidth;
        height = canvas.height = document.body.scrollHeight;
    }

    function createParticles() {
        particles = [];
        for (let c = 0; c < CLUSTER_COUNT; c++) {
            const cx = Math.random() * width;
            const cy = Math.random() * height;
            for (let i = 0; i < PARTICLES_PER_CLUSTER; i++) {
                const angle = Math.random() * Math.PI * 2;
                const dist = Math.random() * CLUSTER_RADIUS;
                const x = cx + Math.cos(angle) * dist;
                const y = cy + Math.sin(angle) * dist;
                particles.push({
                    x, y,
                    vx: 0,
                    vy: 0,
                    baseX: x,
                    baseY: y,
                    r: Math.random() * 2 + 1
                });
            }
        }
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];

            // Mouse repulsion
            const dx = p.x - mouse.x;
            const dy = p.y - mouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < MOUSE_RADIUS && dist > 0) {
                const force = (MOUSE_RADIUS - dist) / MOUSE_RADIUS;
                p.vx += (dx / dist) * force * 0.5;
                p.vy += (dy / dist) * force * 0.5;
            }

            // Spring back to base position gently
            p.vx += (p.baseX - p.x) * 0.01;
            p.vy += (p.baseY - p.y) * 0.01;

            // Damping
            p.vx *= 0.95;
            p.vy *= 0.95;

            p.x += p.vx;
            p.y += p.vy;

            // Draw dot
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(100, 140, 220, ${DOT_OPACITY})`;
            ctx.fill();

            // Draw connections
            for (let j = i + 1; j < particles.length; j++) {
                const p2 = particles[j];
                const cdx = p.x - p2.x;
                const cdy = p.y - p2.y;
                const cdist = Math.sqrt(cdx * cdx + cdy * cdy);
                if (cdist < CONNECT_DIST) {
                    const opacity = (1 - cdist / CONNECT_DIST) * LINE_OPACITY;
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.strokeStyle = `rgba(100, 140, 220, ${opacity})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(draw);
    }

    // Mouse tracking — convert to page coordinates
    document.addEventListener('mousemove', (e) => {
        mouse.x = e.pageX;
        mouse.y = e.pageY;
    });

    document.addEventListener('mouseleave', () => {
        mouse.x = -9999;
        mouse.y = -9999;
    });

    // Resize when page height changes
    let lastHeight = 0;
    function checkResize() {
        const newHeight = document.body.scrollHeight;
        if (newHeight !== lastHeight || document.body.scrollWidth !== width) {
            resize();
            createParticles();
            lastHeight = newHeight;
        }
    }

    window.addEventListener('resize', checkResize);
    // Initial
    resize();
    createParticles();
    draw();
})();

// Hero particles
initParticles('heroCanvas', {
    fixed: false,
    count: 120,
    speed: 0.3,
    minR: 1,
    maxR: 2,
    connectDist: 150,
    mouseRadius: 200,
    dotOpacity: 0.5,
    lineOpacity: 0.25
});

// Intersection Observer for scroll animations
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
});

document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.fade-in-up, .fade-in');
    animatedElements.forEach(el => observer.observe(el));
});

// FAQ Toggle
document.addEventListener('DOMContentLoaded', () => {
    const faqQuestions = document.querySelectorAll('.faq-question');
    faqQuestions.forEach(question => {
        question.addEventListener('click', function () {
            const faqItem = this.parentElement;
            const allFAQs = document.querySelectorAll('.faq-item');

            allFAQs.forEach(item => {
                if (item !== faqItem && item.classList.contains('active')) {
                    item.classList.remove('active');
                }
            });

            faqItem.classList.toggle('active');
        });
    });
});

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const navHeight = document.querySelector('nav').offsetHeight;
            const targetPosition = target.offsetTop - navHeight;

            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });

            // Close mobile menu if open
            const navLinks = document.querySelector('.nav-links');
            const mobileMenuToggle = document.getElementById('mobileMenuToggle');
            if (navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                mobileMenuToggle.classList.remove('active');
            }
        }
    });
});

// Navbar scroll effect
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
    if (window.pageYOffset > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Mobile menu toggle
document.addEventListener('DOMContentLoaded', () => {
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const navLinks = document.querySelector('.nav-links');

    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', () => {
            mobileMenuToggle.classList.toggle('active');
            navLinks.classList.toggle('active');
        });
    }
});

// Button ripple effect
document.addEventListener('DOMContentLoaded', () => {
    const buttons = document.querySelectorAll('.hero-cta-button, .cta-button');

    buttons.forEach(button => {
        button.addEventListener('click', function (e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;

            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');

            this.appendChild(ripple);
            setTimeout(() => ripple.remove(), 600);
        });
    });
});

// Mobile touch support for solution cards
document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.solution-card');
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

    if (isTouchDevice) {
        cards.forEach(card => {
            card.addEventListener('click', function (e) {
                e.preventDefault();
                cards.forEach(other => {
                    if (other !== card) other.classList.remove('active');
                });
                this.classList.toggle('active');
            });
        });

        document.addEventListener('click', function (e) {
            if (!e.target.closest('.solution-card')) {
                cards.forEach(card => card.classList.remove('active'));
            }
        });
    }
});

// Handle resize — disable animations temporarily
let resizeTimer;
window.addEventListener('resize', () => {
    document.body.classList.add('resize-animation-stopper');
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        document.body.classList.remove('resize-animation-stopper');
    }, 400);
});
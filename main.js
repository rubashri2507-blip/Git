/* ============================================
   RUBA PORTFOLIO — GSAP + Vanilla JS
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ── PARTICLE CANVAS ──────────────────────────────
  const canvas = document.getElementById('particle-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  class Particle {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 1.5 + 0.3;
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.speedY = (Math.random() - 0.5) * 0.3;
      this.alpha = Math.random() * 0.5 + 0.1;
      this.color = Math.random() > 0.5 ? '93,137,231' : '126,249,255';
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.x < 0 || this.x > canvas.width ||
          this.y < 0 || this.y > canvas.height) {
        this.reset();
      }
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.color}, ${this.alpha})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < 100; i++) particles.push(new Particle());

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animateParticles);
  }
  animateParticles();


  // ── NAVBAR SCROLL ─────────────────────────────────
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });


  // ── SMOOTH SCROLL FOR NAV LINKS ───────────────────
  document.querySelectorAll('.nav-link, .btn[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          const offset = 80;
          const top = target.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }
    });
  });


  // ── GSAP HERO ANIMATIONS ──────────────────────────
  gsap.registerPlugin(ScrollTrigger);

  const tl = gsap.timeline({ delay: 0.2 });

  // Image slides from left
  tl.fromTo('#hero-img',
    { x: -80, opacity: 0 },
    { x: 0, opacity: 1, duration: 1.1, ease: 'power3.out' }
  );

  // Text slides from right (staggered children)
  tl.fromTo('#hero-text > *',
    { x: 60, opacity: 0 },
    {
      x: 0, opacity: 1,
      duration: 0.9,
      ease: 'power3.out',
      stagger: 0.12
    },
    '-=0.7'
  );

  // Scroll hint fade in
  tl.fromTo('.scroll-hint',
    { opacity: 0, y: 10 },
    { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
    '-=0.2'
  );


  // ── GSAP SCROLL REVEAL ────────────────────────────
  const reveals = document.querySelectorAll('.reveal');

  reveals.forEach((el, i) => {
    gsap.fromTo(el,
      { y: 40, opacity: 0 },
      {
        y: 0, opacity: 1,
        duration: 0.8,
        ease: 'power3.out',
        delay: el.dataset.index ? parseFloat(el.dataset.index) * 0.15 : 0,
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none',
          onEnter: () => {
            // Trigger progress bars inside this element
            el.querySelectorAll('.skill-fill, .card-bar-fill').forEach(bar => {
              const w = bar.dataset.width || bar.style.width;
              bar.style.width = w.includes('%') ? w : w + '%';
            });
          }
        }
      }
    );
  });

  // Animate project cards with stagger via ScrollTrigger
  gsap.fromTo('.project-card',
    { y: 50, opacity: 0 },
    {
      y: 0, opacity: 1,
      duration: 0.8,
      ease: 'power3.out',
      stagger: 0.18,
      scrollTrigger: {
        trigger: '.projects-grid',
        start: 'top 80%',
      }
    }
  );

  gsap.fromTo('.skill-item',
    { y: 40, opacity: 0, scale: 0.95 },
    {
      y: 0, opacity: 1, scale: 1,
      duration: 0.7,
      ease: 'back.out(1.4)',
      stagger: 0.1,
      scrollTrigger: {
        trigger: '.skills-grid',
        start: 'top 80%',
        onEnter: () => {
          document.querySelectorAll('.skill-fill').forEach(bar => {
            bar.style.width = bar.dataset.width + '%';
          });
        }
      }
    }
  );


  // ── SKILLS BAR FALLBACK (IntersectionObserver) ────
  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.skill-fill').forEach(bar => {
          bar.style.width = (bar.dataset.width || 0) + '%';
        });
        entry.target.querySelectorAll('.card-bar-fill').forEach(bar => {
          // already has inline width from HTML
        });
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('#skills, #projects').forEach(el => skillObserver.observe(el));


  // ── CARD BAR ANIMATION ON SCROLL ─────────────────
  const cardBarObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.card-bar-fill').forEach(bar => {
          const width = bar.style.width;
          bar.style.width = '0';
          setTimeout(() => { bar.style.width = width; }, 100);
        });
      }
    });
  }, { threshold: 0.2 });

  document.querySelectorAll('.project-card').forEach(card => cardBarObserver.observe(card));


  // ── FLOATING IMAGE SUBTLE ANIMATION ──────────────
  gsap.to('.hero-photo', {
    y: -12,
    duration: 3.5,
    ease: 'power1.inOut',
    yoyo: true,
    repeat: -1
  });

  // Glow pulse on image
  gsap.to('.hero-photo', {
    filter: 'drop-shadow(0 0 50px rgba(93,137,231,0.4)) drop-shadow(0 0 100px rgba(126,249,255,0.15))',
    duration: 2.5,
    ease: 'power1.inOut',
    yoyo: true,
    repeat: -1,
    delay: 1
  });


  // ── CONTACT FORM ─────────────────────────────────
  const form = document.getElementById('contact-form');
  const successMsg = document.getElementById('form-success');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const btnText = btn.querySelector('.btn-text');

      btnText.textContent = 'Sending...';
      btn.disabled = true;

      setTimeout(() => {
        btnText.textContent = 'Send Message';
        btn.disabled = false;
        successMsg.classList.add('show');
        form.reset();

        gsap.fromTo(successMsg,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5 }
        );

        setTimeout(() => successMsg.classList.remove('show'), 4000);
      }, 1200);
    });
  }


  // ── CURSOR GLOW EFFECT ────────────────────────────
// 1. Create and style the elements
const cursor = document.createElement('div');
cursor.style.cssText = `
  width: 6px; height: 6px;
  border-radius: 50%;
  background: #7ef9ff;
  position: fixed;
  pointer-events: none;
  z-index: 9999;
  mix-blend-mode: screen;
  box-shadow: 0 0 10px #7ef9ff, 0 0 20px rgba(126,249,255,0.5);
  transform: translate(-50%, -50%);
`;
document.body.appendChild(cursor);

const cursorOuter = document.createElement('div');
cursorOuter.style.cssText = `
  width: 36px; height: 36px;
  border-radius: 50%;
  border: 1px solid rgba(93,137,231,0.4);
  position: fixed;
  pointer-events: none;
  z-index: 9998;
  opacity: .5;
  transform: translate(-50%, -50%);
`;
document.body.appendChild(cursorOuter);

// 2. Variables for position tracking
let mx = 0, my = 0; // Mouse coordinates
let rx = 0, ry = 0; // Ring (interpolated) coordinates

// 3. Update mouse coordinates on move
document.addEventListener('mousemove', (e) => {
  mx = e.clientX;
  my = e.clientY;
});

// 4. The Animation Loop (The "Logic" from your first snippet)
function animCursor() {
  // Move the main dot instantly (or with very high speed)
  cursor.style.left = mx + 'px';
  cursor.style.top = my + 'px';

  // Calculate the "Lag" for the ring
  // Higher number (e.g., .20) is faster/snappier, lower (e.g., .05) is floatier
  rx += (mx - rx) * 0.12;
  ry += (my - ry) * 0.12;

  cursorOuter.style.left = rx + 'px';
  cursorOuter.style.top = ry + 'px';

  requestAnimationFrame(animCursor);
}
animCursor();

// 5. Hover effects for links and buttons
document.querySelectorAll('a, button').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.transform = 'translate(-50%, -50%) scale(2.5)';
    cursorOuter.style.opacity = '0';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.transform = 'translate(-50%, -50%) scale(1)';
    cursorOuter.style.opacity = '.5';
  });
});


  // ── SECTION ENTRANCE VIA IntersectionObserver ─────
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
      }
    });
  }, { threshold: 0.05 });

  document.querySelectorAll('section').forEach(s => sectionObserver.observe(s));

});

/* ═══════════════════════════════════════════════
   PORTFOLIO — MAIN APPLICATION
   ═══════════════════════════════════════════════ */

'use strict';

/* ── Utility Helpers ── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ── DOM Cache ── */
const dom = {
  html: document.documentElement,
  body: document.body,
  nav: $('#navbar'),
  navLinks: $('#navLinks'),
  hamburger: $('#hamburger'),
  overlay: $('#navOverlay'),
  themeBtn: $('#themeToggle'),
  progressBar: $('#progress-bar'),
  backToTop: $('#backToTop'),
  typingEl: $('#typing-text'),
  contactForm: $('#contactForm'),
  locationEl: $('#location'),
  modifiedEl: $('#modified'),
  revealEls: () => $$('.reveal'),
  navLinkEls: () => $$('.nav-link'),
  sections: () => $$('section[id]'),
};

/* ═══════════════════════════════════════════════════
   1. PAGE INFO
   ═══════════════════════════════════════════════════ */
(function setPageInfo() {
  if (dom.locationEl) {
    dom.locationEl.innerHTML = '<strong>Current Page:</strong> ' + window.location.href;
  }
  if (dom.modifiedEl) {
    dom.modifiedEl.innerHTML = '<strong>Last Modified:</strong> ' + document.lastModified;
  }
})();

/* ═══════════════════════════════════════════════════
   2. THEME TOGGLE
   ═══════════════════════════════════════════════════ */
(function themeToggle() {
  const KEY = 'portfolio-theme';

  const saved = localStorage.getItem(KEY);
  if (saved === 'light') {
    dom.body.classList.add('light-mode');
    dom.html.setAttribute('data-theme', 'light');
  }

  dom.themeBtn?.addEventListener('click', () => {
    dom.body.classList.toggle('light-mode');
    const isLight = dom.body.classList.contains('light-mode');
    dom.html.setAttribute('data-theme', isLight ? 'light' : 'dark');
    localStorage.setItem(KEY, isLight ? 'light' : 'dark');
  });
})();

/* ═══════════════════════════════════════════════════
   3. MOBILE MENU
   ═══════════════════════════════════════════════════ */
(function mobileMenu() {
  const { hamburger, navLinks, overlay } = dom;
  if (!hamburger || !navLinks) return;

  function open() {
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    navLinks.classList.add('open');
    overlay?.classList.add('open');
    dom.body.style.overflow = 'hidden';
  }

  function close() {
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    navLinks.classList.remove('open');
    overlay?.classList.remove('open');
    dom.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    navLinks.classList.contains('open') ? close() : open();
  });

  overlay?.addEventListener('click', close);

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', close);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) close();
  });
})();

/* ═══════════════════════════════════════════════════
   4. UNIFIED SCROLL — NAV, SPY, PROGRESS, BACK TO TOP
   ═══════════════════════════════════════════════════ */
(function unifiedScroll() {
  const nav = dom.nav;
  const links = dom.navLinkEls();
  const sections = dom.sections();
  const bar = dom.progressBar;
  const btn = dom.backToTop;

  let lastScroll = 0;
  let ticking = false;
  const SCROLL_THRESHOLD = 60;

  function update() {
    const sy = window.scrollY;

    // Nav
    if (nav) {
      if (sy < SCROLL_THRESHOLD) {
        nav.classList.remove('nav-hidden', 'nav-scrolled');
      } else {
        nav.classList.add('nav-scrolled');
        if (sy > lastScroll && sy > SCROLL_THRESHOLD + 40) {
          nav.classList.add('nav-hidden');
        } else if (sy < lastScroll) {
          nav.classList.remove('nav-hidden');
        }
      }
    }
    lastScroll = sy;

    // Progress bar
    if (bar) {
      const sh = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      bar.style.width = sh > 0 ? (sy / sh) * 100 + '%' : '0%';
    }

    // Back to top
    if (btn) {
      btn.classList.toggle('visible', sy > 500);
    }

    // Scroll spy
    if (links.length && sections.length) {
      let current = '';
      const scrollPos = sy + 120;
      for (const section of sections) {
        if (scrollPos >= section.offsetTop) {
          current = section.getAttribute('id');
        }
      }
      links.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + current);
      });
    }

    ticking = false;
  }

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  // Run once on load
  update();

  // Back to top click
  if (btn) {
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();

/* ═══════════════════════════════════════════════════
   8. TYPING EFFECT
   ═══════════════════════════════════════════════════ */
(function typingEffect() {
  const el = dom.typingEl;
  if (!el) return;

  const words = [
    'Computer Science Student',
    'Flutter Developer',
    'AI Enthusiast',
    'Full Stack Developer',
  ];

  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function type() {
    const current = words[wordIndex];

    if (!isDeleting) {
      el.textContent = current.substring(0, charIndex + 1);
      charIndex++;
      if (charIndex === current.length) {
        isDeleting = true;
        setTimeout(type, 2000);
        return;
      }
    } else {
      el.textContent = current.substring(0, charIndex - 1);
      charIndex--;
      if (charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
      }
    }

    setTimeout(type, isDeleting ? 40 : 70);
  }

  setTimeout(type, 600);
})();

/* ═══════════════════════════════════════════════════
   9. SCROLL REVEAL — IntersectionObserver
   ═══════════════════════════════════════════════════ */
(function scrollReveal() {
  const els = dom.revealEls();
  if (!els.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -60px 0px',
  });

  els.forEach(el => observer.observe(el));
})();

/* ═══════════════════════════════════════════════════
   10. CONTACT FORM
   ═══════════════════════════════════════════════════ */
(function contactForm() {
  const form = dom.contactForm;
  if (!form) return;

  const fields = {
    name: { el: form.querySelector('#name'), error: 'Please enter your name' },
    email: { el: form.querySelector('#email'), error: 'Please enter a valid email' },
    message: { el: form.querySelector('#message'), error: 'Please enter your message' },
  };

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function validateField(key) {
    const field = fields[key];
    const val = field.el.value.trim();
    const group = field.el.closest('.form-group');

    group.classList.remove('error', 'success');

    if (!val) {
      group.classList.add('error');
      return false;
    }

    if (key === 'email' && !emailRegex.test(val)) {
      group.classList.add('error');
      return false;
    }

    group.classList.add('success');
    return true;
  }

  // Real-time validation on blur
  Object.keys(fields).forEach(key => {
    fields[key].el.addEventListener('blur', () => validateField(key));
    fields[key].el.addEventListener('input', () => {
      const group = fields[key].el.closest('.form-group');
      group.classList.remove('error');
    });
  });

  function showFeedback(text, type) {
    const existing = form.querySelector('.form-feedback');
    if (existing) existing.remove();

    const msg = document.createElement('p');
    msg.className = `form-feedback ${type}`;
    msg.textContent = text;
    form.appendChild(msg);

    if (type !== 'error') {
      setTimeout(() => msg.remove(), 6000);
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const valid = Object.keys(fields).every(validateField);
    if (!valid) {
      // Focus first invalid field
      for (const key of Object.keys(fields)) {
        const group = fields[key].el.closest('.form-group');
        if (group.classList.contains('error')) {
          fields[key].el.focus();
          break;
        }
      }
      return;
    }

    const name = fields.name.el.value.trim();
    const email = fields.email.el.value.trim();
    const message = fields.message.el.value.trim();

    const submitBtn = form.querySelector('.form-submit');
    submitBtn.classList.add('loading');

    const body = `From: ${name} (${email})\n\n${message}`;
    const subject = `Contact from ${name}`;
    const url = `https://mail.google.com/mail/?view=cm&fs=1&to=emon62224@gmail.com&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    const win = window.open(url, '_blank');

    setTimeout(() => submitBtn.classList.remove('loading'), 1000);

    if (!win || win.closed || typeof win.closed === 'undefined') {
      showFeedback('Popup blocked. Please email me directly at emon62224@gmail.com', 'error');
    } else {
      showFeedback('Message composed! Check your Gmail.', 'success');
      form.reset();
      Object.keys(fields).forEach(key => {
        fields[key].el.closest('.form-group').classList.remove('success');
      });
    }
  });
})();

/* ═══════════════════════════════════════════════════
   11. PARTICLES — Canvas Background
   ═══════════════════════════════════════════════════ */
(function particles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let particles = [];
  let animId;
  let mouseX = -1000, mouseY = -1000;
  let isLight = document.body.classList.contains('light-mode');
  let frameCount = 0;
  const isMobile = window.innerWidth < 768;

  const PARTICLE_COUNT = isMobile ? 15 : 25;
  const CONNECTION_DIST = isMobile ? 80 : 100;
  const MOUSE_RADIUS = isMobile ? 0 : 150;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = [];
    isLight = document.body.classList.contains('light-mode');
    const opacity = isLight ? 0.1 : 0.2;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        size: Math.random() * 1.5 + 0.5,
        opacity: opacity,
        hue: Math.random() * 60 + 240,
      });
    }
  }

  function draw() {
    frameCount++;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const isLightNow = document.body.classList.contains('light-mode');
    if (isLightNow !== isLight) {
      isLight = isLightNow;
      particles.forEach(p => p.opacity = isLight ? 0.12 : 0.25);
    }

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // Mouse interaction (skip on mobile)
      if (MOUSE_RADIUS > 0) {
        const dx = mouseX - p.x;
        const dy = mouseY - p.y;
        const dist = dx * dx + dy * dy;
        if (dist < MOUSE_RADIUS * MOUSE_RADIUS) {
          const force = (MOUSE_RADIUS - Math.sqrt(dist)) / MOUSE_RADIUS;
          p.vx -= (dx / Math.sqrt(dist)) * force * 0.3;
          p.vy -= (dy / Math.sqrt(dist)) * force * 0.3;
        }
      }

      p.x += p.vx;
      p.y += p.vy;

      if (p.x < -10) p.x = canvas.width + 10;
      if (p.x > canvas.width + 10) p.x = -10;
      if (p.y < -10) p.y = canvas.height + 10;
      if (p.y > canvas.height + 10) p.y = -10;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.hue}, 60%, 60%, ${p.opacity})`;
      ctx.fill();
    }

    // Batch connections every other frame for performance
    if (frameCount % 2 === 0) {
      const connDistSq = CONNECTION_DIST * CONNECTION_DIST;
      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < connDistSq) {
            const dist = Math.sqrt(distSq);
            const alpha = (1 - dist / CONNECTION_DIST) * (isLight ? 0.06 : 0.12);
            if (alpha < 0.01) continue;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `hsla(${(p1.hue + p2.hue) / 2}, 50%, 60%, ${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
    }

    animId = requestAnimationFrame(draw);
  }

  function start() {
    resize();
    createParticles();
    draw();
  }

  function stop() {
    cancelAnimationFrame(animId);
  }

  window.addEventListener('resize', resize);

  if (!isMobile) {
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });
  }

  const themeObserver = new MutationObserver(() => {
    createParticles();
  });
  themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

  if ('requestIdleCallback' in window) {
    requestIdleCallback(start, { timeout: 300 });
  } else {
    setTimeout(start, 200);
  }

  window.addEventListener('beforeunload', stop);
})();

/* ═══════════════════════════════════════════════════
   12. GALLERY SLIDER
   ═══════════════════════════════════════════════════ */
(function gallerySlider() {
  const track = document.getElementById('sliderTrack');
  const prevBtn = document.getElementById('sliderPrev');
  const nextBtn = document.getElementById('sliderNext');
  const dotsContainer = document.getElementById('sliderDots');
  const progress = document.getElementById('sliderProgress');
  if (!track) return;

  const slides = track.querySelectorAll('.slider-slide');
  const total = slides.length;
  if (total < 2) return;

  let current = 0;
  let interval;

  // Create dots
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
    dot.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(dot);
  });

  const dots = dotsContainer.querySelectorAll('.slider-dot');

  function goTo(index) {
    if (index === current) return;
    current = index;
    track.style.transform = 'translateX(-' + (current * 100) + '%)';
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
    if (progress) {
      progress.style.width = ((current + 1) / total * 100) + '%';
    }
    resetAuto();
  }

  function next() {
    goTo(current + 1 >= total ? 0 : current + 1);
  }

  function prev() {
    goTo(current - 1 < 0 ? total - 1 : current - 1);
  }

  function resetAuto() {
    clearInterval(interval);
    interval = setInterval(next, 5000);
  }

  // Event listeners
  if (prevBtn) prevBtn.addEventListener('click', prev);
  if (nextBtn) nextBtn.addEventListener('click', next);

  // Touch / swipe support
  let startX = 0, endX = 0;
  const wrapper = track.parentElement;

  wrapper.addEventListener('touchstart', (e) => {
    startX = e.changedTouches[0].screenX;
  }, { passive: true });

  wrapper.addEventListener('touchend', (e) => {
    endX = e.changedTouches[0].screenX;
    const diff = startX - endX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) next();
      else prev();
    }
  }, { passive: true });

  // Mouse drag
  let dragging = false;
  wrapper.addEventListener('mousedown', (e) => {
    dragging = true;
    startX = e.screenX;
  });

  wrapper.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    endX = e.screenX;
  });

  wrapper.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false;
    const diff = startX - endX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) next();
      else prev();
    }
  });

  wrapper.addEventListener('mouseleave', () => {
    if (dragging) {
      dragging = false;
      const diff = startX - endX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) next();
        else prev();
      }
    }
  });

  // Keyboard
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') prev();
    else if (e.key === 'ArrowRight') next();
  });

  // Init progress
  if (progress) {
    progress.style.width = (1 / total * 100) + '%';
  }

  // Start auto-play
  interval = setInterval(next, 5000);

  // Pause on hover
  wrapper.addEventListener('mouseenter', () => clearInterval(interval));
  wrapper.addEventListener('mouseleave', () => {
    interval = setInterval(next, 5000);
  });
})();

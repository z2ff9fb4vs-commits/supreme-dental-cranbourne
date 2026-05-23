'use strict';

// ══════════════════════════════════════════
// PRELOADER
// ══════════════════════════════════════════
const preloader = document.getElementById('preloader');
const fill = document.getElementById('preloaderFill');

let loadPct = 0;
const loadInterval = setInterval(() => {
  loadPct = Math.min(loadPct + Math.random() * 18 + 5, 95);
  fill.style.width = loadPct + '%';
}, 120);

window.addEventListener('load', () => {
  clearInterval(loadInterval);
  fill.style.width = '100%';
  setTimeout(() => preloader.classList.add('done'), 400);
});

// ══════════════════════════════════════════
// GSAP + SCROLLTRIGGER SETUP
// ══════════════════════════════════════════
function initGSAP() {
  if (typeof gsap === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  // Hero animations
  const tl = gsap.timeline({ delay: 0.6 });
  tl.to('.hero__badge', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' })
    .to('.word', { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out' }, '-=0.3')
    .to('.hero__sub', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.4')
    .to('.hero__ctas', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.4')
    .to('.hero__social-proof', { opacity: 1, duration: 0.6, ease: 'power3.out' }, '-=0.3')
    .to('.hero__scroll-indicator', { opacity: 1, duration: 0.5 }, '-=0.2');

  // Scroll reveal for data-reveal elements
  document.querySelectorAll('[data-reveal], [data-reveal="left"], [data-reveal="right"]').forEach(el => {
    gsap.to(el, {
      scrollTrigger: { trigger: el, start: 'top 85%', toggleClass: 'visible' },
      duration: 0.01
    });
  });

  // Service cards stagger
  gsap.fromTo('.svc-card',
    { opacity: 0, y: 40 },
    {
      opacity: 1, y: 0,
      duration: 0.6,
      stagger: 0.08,
      ease: 'power2.out',
      scrollTrigger: { trigger: '.services__grid', start: 'top 80%' }
    }
  );

  // Stats number animation handled separately with IntersectionObserver
}

// ══════════════════════════════════════════
// CANVAS PARTICLE SYSTEM
// ══════════════════════════════════════════
function initCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles, mouse = { x: -999, y: -999 };
  const COUNT = 90;

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function randomBetween(a, b) { return a + Math.random() * (b - a); }

  function createParticle() {
    return {
      x: randomBetween(0, W),
      y: randomBetween(0, H),
      vx: randomBetween(-0.25, 0.25),
      vy: randomBetween(-0.25, 0.25),
      r: randomBetween(1, 3.5),
      opacity: randomBetween(0.08, 0.35),
      pulse: randomBetween(0, Math.PI * 2),
      pulseSpeed: randomBetween(0.005, 0.02),
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: COUNT }, createParticle);
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 110) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(59,143,209,${0.06 * (1 - dist / 110)})`;
          ctx.lineWidth = 0.8;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    drawConnections();

    particles.forEach(p => {
      p.pulse += p.pulseSpeed;
      const r = p.r + Math.sin(p.pulse) * 0.5;
      const opacity = p.opacity + Math.sin(p.pulse * 1.3) * 0.06;

      // Mouse repulsion
      const mdx = p.x - mouse.x;
      const mdy = p.y - mouse.y;
      const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
      if (mdist < 100) {
        const force = (100 - mdist) / 100;
        p.x += (mdx / mdist) * force * 1.5;
        p.y += (mdy / mdist) * force * 1.5;
      }

      p.x += p.vx;
      p.y += p.vy;
      if (p.x < -10) p.x = W + 10;
      if (p.x > W + 10) p.x = -10;
      if (p.y < -10) p.y = H + 10;
      if (p.y > H + 10) p.y = -10;

      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${opacity})`;
      ctx.fill();
    });

    requestAnimationFrame(animate);
  }

  init();
  animate();

  window.addEventListener('resize', () => { resize(); });
  document.querySelector('.hero').addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  document.querySelector('.hero').addEventListener('mouseleave', () => {
    mouse.x = -999; mouse.y = -999;
  });
}

// ══════════════════════════════════════════
// CUSTOM CURSOR
// ══════════════════════════════════════════
function initCursor() {
  const cursor = document.getElementById('cursor');
  const ring = document.getElementById('cursorRing');
  if (!cursor || !ring) return;
  if (window.matchMedia('(hover: none)').matches) return;

  let rx = 0, ry = 0;
  document.addEventListener('mousemove', e => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
    rx += (e.clientX - rx) * 0.12;
    ry += (e.clientY - ry) * 0.12;
    ring.style.left = rx + 'px';
    ring.style.top = ry + 'px';
  });

  const animateRing = () => {
    ring.style.left = rx + 'px';
    ring.style.top = ry + 'px';
    requestAnimationFrame(animateRing);
  };
  animateRing();

  document.querySelectorAll('a, button, .svc-card, .testi-card, .ba-wrap').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
  });
}

// ══════════════════════════════════════════
// SCROLL PROGRESS BAR
// ══════════════════════════════════════════
function initProgress() {
  const bar = document.getElementById('progressBar');
  window.addEventListener('scroll', () => {
    const pct = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight) * 100;
    bar.style.width = pct + '%';
  }, { passive: true });
}

// ══════════════════════════════════════════
// NAV
// ══════════════════════════════════════════
function initNav() {
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  const burger = document.getElementById('burger');
  const menu = document.getElementById('mobileMenu');
  const backdrop = document.getElementById('menuBackdrop');
  const close = document.getElementById('menuClose');

  function openMenu() {
    menu.classList.add('open');
    menu.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    menu.classList.remove('open');
    menu.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  burger.addEventListener('click', openMenu);
  close.addEventListener('click', closeMenu);
  backdrop.addEventListener('click', closeMenu);
  document.querySelectorAll('.mobile-link').forEach(l => l.addEventListener('click', closeMenu));
}

// ══════════════════════════════════════════
// SMOOTH SCROLL
// ══════════════════════════════════════════
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.pageYOffset - 76;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

// ══════════════════════════════════════════
// COUNTER ANIMATION
// ══════════════════════════════════════════
function initCounters() {
  const stats = document.querySelectorAll('.stat');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = +el.dataset.target;
      const countEl = el.querySelector('.count');
      let current = 0;
      const step = target / 60;
      const timer = setInterval(() => {
        current = Math.min(current + step, target);
        countEl.textContent = Math.floor(current).toLocaleString();
        if (current >= target) clearInterval(timer);
      }, 20);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  stats.forEach(s => observer.observe(s));
}

// ══════════════════════════════════════════
// BEFORE / AFTER SLIDER
// ══════════════════════════════════════════
function initBeforeAfter() {
  const wrap = document.getElementById('baWrap');
  const after = wrap?.querySelector('.ba-after');
  const slider = document.getElementById('baSlider');
  if (!wrap || !after || !slider) return;

  let dragging = false;
  let pct = 50;

  function setPosition(x) {
    const rect = wrap.getBoundingClientRect();
    pct = Math.max(5, Math.min(95, (x - rect.left) / rect.width * 100));
    after.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    slider.style.left = pct + '%';
  }

  slider.addEventListener('mousedown', e => { dragging = true; e.preventDefault(); });
  slider.addEventListener('touchstart', e => { dragging = true; }, { passive: true });

  window.addEventListener('mousemove', e => { if (dragging) setPosition(e.clientX); });
  window.addEventListener('touchmove', e => { if (dragging) setPosition(e.touches[0].clientX); }, { passive: true });
  window.addEventListener('mouseup', () => { dragging = false; });
  window.addEventListener('touchend', () => { dragging = false; });

  // Animate in
  let animDone = false;
  const animObserver = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !animDone) {
      animDone = true;
      let p = 0;
      const anim = setInterval(() => {
        p += 1.5;
        if (p >= 50) { p = 50; clearInterval(anim); }
        setPosition(wrap.getBoundingClientRect().left + (p / 100) * wrap.offsetWidth);
      }, 16);
    }
  }, { threshold: 0.4 });
  animObserver.observe(wrap);
}

// ══════════════════════════════════════════
// TESTIMONIALS SWIPER
// ══════════════════════════════════════════
function initSwiper() {
  if (typeof Swiper === 'undefined') return;
  new Swiper('.testimonials-swiper', {
    slidesPerView: 1,
    spaceBetween: 24,
    loop: true,
    autoplay: { delay: 4500, disableOnInteraction: false, pauseOnMouseEnter: true },
    pagination: { el: '.testimonials-pagination', clickable: true },
    navigation: { prevEl: '.testimonials-prev', nextEl: '.testimonials-next' },
    breakpoints: {
      640: { slidesPerView: 1.5 },
      900: { slidesPerView: 2 },
      1100: { slidesPerView: 3 },
    },
  });
}

// ══════════════════════════════════════════
// FAQ ACCORDION
// ══════════════════════════════════════════
function initFAQ() {
  document.querySelectorAll('.faq-item__q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('active');
      document.querySelectorAll('.faq-item').forEach(i => {
        i.classList.remove('active');
        i.querySelector('.faq-item__q').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('active');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

// ══════════════════════════════════════════
// CARD 3D TILT
// ══════════════════════════════════════════
function initTilt() {
  if (window.matchMedia('(hover: none)').matches) return;
  document.querySelectorAll('.tilt').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      card.style.transform = `perspective(600px) rotateY(${dx * 6}deg) rotateX(${-dy * 6}deg) translateZ(4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// ══════════════════════════════════════════
// DARK MODE
// ══════════════════════════════════════════
function initDarkMode() {
  const btn = document.getElementById('themeToggle');
  const root = document.documentElement;
  const saved = localStorage.getItem('theme') ||
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  root.setAttribute('data-theme', saved);

  btn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    showToast(next === 'dark' ? '🌙 Dark mode on' : '☀️ Light mode on');
  });
}

// ══════════════════════════════════════════
// COOKIE CONSENT
// ══════════════════════════════════════════
function initCookie() {
  if (localStorage.getItem('cookieConsent')) return;
  const banner = document.getElementById('cookie');
  setTimeout(() => banner.classList.add('show'), 1800);
  document.getElementById('cookieAccept').addEventListener('click', () => {
    localStorage.setItem('cookieConsent', 'accepted');
    banner.classList.remove('show');
    showToast('✓ Cookie preferences saved', 'success');
  });
  document.getElementById('cookieDecline').addEventListener('click', () => {
    localStorage.setItem('cookieConsent', 'declined');
    banner.classList.remove('show');
  });
}

// ══════════════════════════════════════════
// TOAST NOTIFICATIONS
// ══════════════════════════════════════════
function showToast(message, type = '') {
  const wrap = document.getElementById('toastWrap');
  const toast = document.createElement('div');
  toast.className = `toast${type ? ' ' + type : ''}`;
  toast.textContent = message;
  wrap.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

// ══════════════════════════════════════════
// VIDEO MODAL
// ══════════════════════════════════════════
function initModal() {
  const modal = document.getElementById('videoModal');
  const backdrop = document.getElementById('modalBackdrop');
  const close = document.getElementById('modalClose');
  const openBtn = document.getElementById('videoBtn');
  if (!modal) return;

  const open = () => { modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; };
  const closeFn = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; };

  openBtn?.addEventListener('click', open);
  backdrop.addEventListener('click', closeFn);
  close.addEventListener('click', closeFn);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeFn(); });
}

// ══════════════════════════════════════════
// MULTI-STEP FORM
// ══════════════════════════════════════════
function initForm() {
  const form = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  if (!form) return;

  const pages = [
    document.getElementById('formPage1'),
    document.getElementById('formPage2'),
    document.getElementById('formPage3'),
  ];
  const steps = document.querySelectorAll('.form-step');
  let current = 0;

  function goTo(n) {
    pages[current].classList.remove('active');
    steps[current].classList.remove('active');
    if (n > current) steps[current].classList.add('done');
    current = n;
    pages[current].classList.add('active');
    steps[current].classList.add('active');
  }

  function validatePage(n) {
    const inputs = pages[n].querySelectorAll('input[required], select[required]');
    let ok = true;
    inputs.forEach(inp => {
      if (!inp.value.trim()) {
        inp.classList.add('error');
        ok = false;
        inp.addEventListener('input', () => inp.classList.remove('error'), { once: true });
      }
    });
    return ok;
  }

  document.getElementById('nextStep1')?.addEventListener('click', () => {
    if (validatePage(0)) goTo(1);
  });
  document.getElementById('prevStep2')?.addEventListener('click', () => goTo(0));
  document.getElementById('nextStep2')?.addEventListener('click', () => goTo(2));
  document.getElementById('prevStep3')?.addEventListener('click', () => goTo(1));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const consent = form.querySelector('[name="consent"]');
    if (!consent.checked) { showToast('Please accept the consent checkbox'); return; }
    form.style.display = 'none';
    document.getElementById('formSteps').style.display = 'none';
    success.hidden = false;
    showToast('✓ Appointment request sent!', 'success');
  });
}

// ══════════════════════════════════════════
// REVEAL ON SCROLL (fallback if GSAP not loaded)
// ══════════════════════════════════════════
function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('[data-reveal], [data-reveal="left"], [data-reveal="right"]').forEach(el => observer.observe(el));
}

// ══════════════════════════════════════════
// PWA SERVICE WORKER
// ══════════════════════════════════════════
function initSW() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

// ══════════════════════════════════════════
// BOOT
// ══════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  initProgress();
  initNav();
  initSmoothScroll();
  initCanvas();
  initCursor();
  initDarkMode();
  initCookie();
  initModal();
  initFAQ();
  initBeforeAfter();
  initForm();
  initReveal();
  initCounters();
  initTilt();

  // Defer Swiper and GSAP until after preloader
  setTimeout(() => {
    initSwiper();
    initGSAP();
  }, 100);
  initSW();
});

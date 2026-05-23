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
// DNA DOUBLE HELIX CANVAS
// ══════════════════════════════════════════
function initCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, time = 0;

  const SPEED       = 0.0028;
  const STRAND_GOLD = [212, 175, 55];
  const STRAND_PURP = [180, 140, 255];

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function rgb(r, g, b, a) { return `rgba(${r},${g},${b},${a})`; }

  function buildStrands() {
    const cx     = W * 0.72;
    const radius = Math.max(36, Math.min(W * 0.09, 80));
    const period = Math.max(160, H * 0.25);
    const N      = 360;
    const s1 = [], s2 = [];
    for (let i = 0; i <= N; i++) {
      const y = (i / N) * H;
      const a = (y / period) * Math.PI * 2 + time;
      s1.push({ x: cx + radius * Math.cos(a), y, z: Math.sin(a) });
      s2.push({ x: cx + radius * Math.cos(a + Math.PI), y, z: Math.sin(a + Math.PI) });
    }
    return { s1, s2, cx, radius, period };
  }

  function drawFrame() {
    ctx.clearRect(0, 0, W, H);
    time += SPEED;

    const { s1, s2, cx, radius, period } = buildStrands();

    // ── Rungs (back → front sorted for depth) ──
    const rungStep = Math.max(6, Math.floor(period / 10));
    const rungs = [];
    for (let y = 0; y < H; y += rungStep) {
      const a  = (y / period) * Math.PI * 2 + time;
      const z  = Math.sin(a);
      rungs.push({ x1: cx + radius * Math.cos(a), x2: cx + radius * Math.cos(a + Math.PI), y, z, a });
    }
    rungs.sort((a, b) => a.z - b.z);

    rungs.forEach(r => {
      const depth   = (r.z + 1) / 2;          // 0 = back, 1 = front
      const opacity = 0.04 + depth * 0.28;
      const lw      = 0.5 + depth * 1.5;
      const dotR    = 1.5 + depth * 3.5;

      ctx.save();
      if (depth > 0.65) { ctx.shadowBlur = 8; ctx.shadowColor = rgb(...STRAND_GOLD, 0.5); }
      ctx.beginPath();
      ctx.moveTo(r.x1, r.y);
      ctx.lineTo(r.x2, r.y);
      ctx.strokeStyle = rgb(...STRAND_GOLD, opacity);
      ctx.lineWidth   = lw;
      ctx.stroke();
      ctx.restore();

      // Nucleotide dots
      ctx.beginPath();
      ctx.arc(r.x1, r.y, dotR, 0, Math.PI * 2);
      ctx.fillStyle = rgb(...STRAND_GOLD, Math.min(opacity + 0.15, 0.9));
      ctx.fill();

      ctx.beginPath();
      ctx.arc(r.x2, r.y, dotR * 0.8, 0, Math.PI * 2);
      ctx.fillStyle = rgb(...STRAND_PURP, Math.min(opacity + 0.1, 0.8));
      ctx.fill();
    });

    // ── Strand 1 (gold) — segment-by-segment for depth ──
    for (let i = 1; i < s1.length; i++) {
      const depth = (s1[i].z + 1) / 2;
      const alpha = 0.07 + depth * 0.55;
      const lw    = 0.5 + depth * 2.5;
      ctx.save();
      if (depth > 0.7) { ctx.shadowBlur = 10; ctx.shadowColor = rgb(...STRAND_GOLD, 0.5); }
      ctx.beginPath();
      ctx.moveTo(s1[i - 1].x, s1[i - 1].y);
      ctx.lineTo(s1[i].x,     s1[i].y);
      ctx.strokeStyle = rgb(...STRAND_GOLD, alpha);
      ctx.lineWidth   = lw;
      ctx.lineJoin    = 'round';
      ctx.stroke();
      ctx.restore();
    }

    // ── Strand 2 (purple) ──
    for (let i = 1; i < s2.length; i++) {
      const depth = (s2[i].z + 1) / 2;
      const alpha = 0.05 + depth * 0.38;
      const lw    = 0.5 + depth * 2;
      ctx.save();
      if (depth > 0.7) { ctx.shadowBlur = 8; ctx.shadowColor = rgb(...STRAND_PURP, 0.4); }
      ctx.beginPath();
      ctx.moveTo(s2[i - 1].x, s2[i - 1].y);
      ctx.lineTo(s2[i].x,     s2[i].y);
      ctx.strokeStyle = rgb(...STRAND_PURP, alpha);
      ctx.lineWidth   = lw;
      ctx.lineJoin    = 'round';
      ctx.stroke();
      ctx.restore();
    }

    // ── Vertical edge fade (top & bottom) ──
    const fade = ctx.createLinearGradient(0, 0, 0, H);
    fade.addColorStop(0,    'rgba(10,0,24,1)');
    fade.addColorStop(0.12, 'rgba(10,0,24,0)');
    fade.addColorStop(0.88, 'rgba(10,0,24,0)');
    fade.addColorStop(1,    'rgba(10,0,24,1)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, W, H);

    // ── Left-side fade (to keep text readable) ──
    const left = ctx.createLinearGradient(0, 0, W, 0);
    left.addColorStop(0,    'rgba(10,0,24,0.95)');
    left.addColorStop(0.45, 'rgba(10,0,24,0.5)');
    left.addColorStop(0.6,  'rgba(10,0,24,0)');
    left.addColorStop(1,    'rgba(10,0,24,0)');
    ctx.fillStyle = left;
    ctx.fillRect(0, 0, W, H);

    requestAnimationFrame(drawFrame);
  }

  resize();
  drawFrame();
  window.addEventListener('resize', resize);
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

// College Events Hub — Shared Motion, Background Components, Vector Icons & Theme Engine
(function () {
  // Premium Crisp SVG Icon Library (1.75px stroke Lucide-inspired vectors)
  const SVG_PATHS = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    menu: '<line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    arrowUp: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
    arrowUpRight: '<path d="M7 17 17 7"/><path d="M7 7h10v10"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    mapPin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    crown: '<path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>',
    alertTriangle: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    sparkles: '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    briefcase: '<rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    barChart: '<line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/>',
    clipboard: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
    tag: '<path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/>'
  };

  function icon(name, sizeClass = 'icon-sm', extraClass = '') {
    const path = SVG_PATHS[name] || SVG_PATHS.sparkles;
    return `<svg class="icon-svg ${sizeClass} ${extraClass}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  }

  function categoryIconName(cat) {
    const c = (cat || '').toLowerCase();
    if (c.includes('hackathon')) return 'rocket';
    if (c.includes('coding')) return 'code';
    if (c.includes('workshop')) return 'wrench';
    if (c.includes('project')) return 'layers';
    if (c.includes('cultural')) return 'music';
    if (c.includes('sport')) return 'trophy';
    if (c.includes('seminar') || c.includes('conference')) return 'briefcase';
    if (c.includes('external')) return 'globe';
    if (c.includes('other')) return 'target';
    return 'zap';
  }

  // 1. Moving Ambient Background Components Layer
  function initAmbientBackground() {
    if (document.querySelector('.ambient-bg-layer')) return;
    const layer = document.createElement('div');
    layer.className = 'ambient-bg-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = `
      <div class="ambient-orb orb-1"></div>
      <div class="ambient-orb orb-2"></div>
      <div class="ambient-orb orb-3"></div>
      <div class="ambient-float-item ambient-ring ambient-ring-1" data-depth="0.03"></div>
      <div class="ambient-float-item ambient-ring ambient-ring-2" data-depth="0.04"></div>
      <div class="ambient-float-item ambient-dot-cluster" data-depth="0.02"></div>
      <div class="ambient-float-item ambient-card-ghost ambient-ghost-1" data-depth="0.05">
        <span style="color:var(--accent);display:inline-flex;">${icon('checkCircle', 'icon-sm')}</span>
        <span>Verified Registration ID</span>
      </div>
      <div class="ambient-float-item ambient-card-ghost ambient-ghost-2" data-depth="0.045">
        <span style="color:var(--warm);display:inline-flex;">${icon('trophy', 'icon-sm')}</span>
        <span>Hackathons · TechFest</span>
      </div>
      <div class="ambient-float-item ambient-card-ghost ambient-ghost-3" data-depth="0.035">
        <span style="color:var(--success);display:inline-flex;">${icon('users', 'icon-sm')}</span>
        <span>Dynamic Team Builder</span>
      </div>
    `;
    document.body.prepend(layer);

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const floatItems = layer.querySelectorAll('.ambient-float-item[data-depth]');
      let rafPending = false;
      let targetX = 0;
      let targetY = 0;

      window.addEventListener('mousemove', (e) => {
        targetX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetY = (e.clientY / window.innerHeight - 0.5) * 2;
        if (!rafPending) {
          rafPending = true;
          requestAnimationFrame(() => {
            floatItems.forEach(item => {
              const depth = parseFloat(item.dataset.depth || '0.03') * 320;
              item.style.marginLeft = `${(targetX * depth).toFixed(1)}px`;
              item.style.marginTop = `${(targetY * depth).toFixed(1)}px`;
            });
            rafPending = false;
          });
        }
      }, { passive: true });
    }
  }

  // 2. Scroll Progress Bar & Sticky Nav Shadow & Back-to-Top
  function initScrollFeatures() {
    let progressBar = document.querySelector('.scroll-progress-bar');
    if (!progressBar) {
      progressBar = document.createElement('div');
      progressBar.className = 'scroll-progress-bar';
      document.body.prepend(progressBar);
    }

    const nav = document.querySelector('.site-nav, nav');
    let backTopBtn = document.querySelector('.back-to-top');
    if (!backTopBtn && !document.body.classList.contains('admin-page')) {
      backTopBtn = document.createElement('button');
      backTopBtn.className = 'back-to-top';
      backTopBtn.setAttribute('aria-label', 'Scroll back to top');
      backTopBtn.innerHTML = icon('arrowUp', 'icon-md');
      backTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      document.body.appendChild(backTopBtn);
    }

    let ticking = false;
    function updateOnScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      progressBar.style.transform = `scaleX(${progress})`;

      if (nav) {
        nav.classList.toggle('scrolled', scrollTop > 16);
      }
      if (backTopBtn) {
        backTopBtn.classList.toggle('visible', scrollTop > 360);
      }
      ticking = false;
    }

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(updateOnScroll);
        ticking = true;
      }
    }, { passive: true });

    updateOnScroll();
  }

  // 3. Intersection Observer for Smooth Scroll Reveals
  let revealObserver = null;
  function initScrollReveals() {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelectorAll('.reveal-on-scroll').forEach(el => el.classList.add('is-visible'));
      return;
    }

    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -30px 0px'
    });

    observeReveals();
  }

  function observeReveals(root = document) {
    const items = root.querySelectorAll('.reveal-on-scroll:not(.is-visible)');
    items.forEach((el, idx) => {
      const delay = Math.min((idx % 6) * 55, 280);
      el.style.transitionDelay = `${delay}ms`;
      if (revealObserver) {
        revealObserver.observe(el);
      } else {
        el.classList.add('is-visible');
      }
    });
  }

  // 4. Interactive Cursor Spotlight on Cards
  function initCardSpotlights() {
    document.addEventListener('mousemove', (e) => {
      const card = e.target.closest('.interactive-card');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    }, { passive: true });
  }

  // 5. Mobile Drawer Toggle
  function initMobileDrawer() {
    const btn = document.getElementById('mobileMenuBtn');
    const drawer = document.getElementById('mobileDrawer');
    if (!btn || !drawer) return;

    btn.innerHTML = icon('menu', 'icon-md');
    btn.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
      btn.innerHTML = isOpen ? icon('x', 'icon-md') : icon('menu', 'icon-md');
    });

    drawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        btn.innerHTML = icon('menu', 'icon-md');
      });
    });
  }

  // 6. White Theme Default + Optional Toggle with Crisp SVG Icons
  function initThemeToggle() {
    const themeBtn = document.getElementById('themeToggle');
    if (!themeBtn) return;

    function syncIcon() {
      const isDark = document.documentElement.classList.contains('dark-mode');
      themeBtn.innerHTML = isDark ? icon('sun', 'icon-sm') : icon('moon', 'icon-sm');
      themeBtn.title = isDark ? 'Switch to White Theme' : 'Switch to Dark Theme';
    }

    themeBtn.addEventListener('click', () => {
      const isDark = document.documentElement.classList.toggle('dark-mode');
      localStorage.setItem('ceh_theme_mode', isDark ? 'dark' : 'light');
      syncIcon();
    });

    syncIcon();
  }

  // 7. Number Count-Up Utility for Hero Metrics
  function animateCounter(el, targetValue, suffix = '') {
    if (!el || isNaN(targetValue)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = `${targetValue}${suffix}`;
      return;
    }
    const duration = 900;
    const startTime = performance.now();
    function frame(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(targetValue * eased);
      el.textContent = `${current}${suffix}`;
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // 8. Shared Security & Sanitization Utilities
  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(value, allowRelativeUploads = false) {
    if (!value || typeof value !== 'string') return '';
    const trimmed = value.trim();
    if (!trimmed) return '';
    if (allowRelativeUploads && trimmed.startsWith('/uploads/') && !trimmed.includes('..')) {
      return trimmed;
    }
    try {
      const parsed = new URL(trimmed);
      return (parsed.protocol === 'http:' || parsed.protocol === 'https:') ? parsed.href : '';
    } catch {
      return '';
    }
  }

  window.CEH_UI = {
    icon,
    categoryIconName,
    observeReveals,
    animateCounter,
    escapeHtml,
    safeUrl
  };

  document.addEventListener('DOMContentLoaded', () => {
    initAmbientBackground();
    initScrollFeatures();
    initScrollReveals();
    initCardSpotlights();
    initMobileDrawer();
    initThemeToggle();

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const openModal = document.querySelector('.modal-bg.open, .modal-overlay.open');
      if (openModal) {
        openModal.classList.remove('open');
        document.body.style.overflow = '';
      }
      const drawer = document.getElementById('mobileDrawer');
      const menuBtn = document.getElementById('mobileMenuBtn');
      if (drawer && drawer.classList.contains('open')) {
        drawer.classList.remove('open');
        if (menuBtn) {
          menuBtn.setAttribute('aria-expanded', 'false');
          menuBtn.innerHTML = icon('menu', 'icon-md');
        }
      }
    });
  });
})();

// College Events Hub — Central API Endpoint & Render Cold-Start Resilience
(function () {
  // Update this origin if your Render service URL uses a different subdomain
  const RENDER_BACKEND_ORIGIN = 'https://mlritm-event-hub-api.onrender.com';

  function resolveApiBase() {
    if (typeof window.CEH_CUSTOM_API_BASE === 'string' && window.CEH_CUSTOM_API_BASE) {
      return window.CEH_CUSTOM_API_BASE.replace(/\/+$/, '');
    }
    if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
      return 'http://localhost:5000/api';
    }
    if (location.hostname.endsWith('.onrender.com')) {
      return `${location.origin}/api`;
    }
    return `${RENDER_BACKEND_ORIGIN}/api`;
  }

  const API_BASE = resolveApiBase();
  const RETRY_DELAYS_MS = [2000, 3500, 5000, 7000, 9000, 11000];
  let hideBannerTimer = null;

  function ensureBanner() {
    let el = document.getElementById('cehConnBanner');
    if (el) return el;
    if (!document.body) return null;
    el = document.createElement('div');
    el.id = 'cehConnBanner';
    el.className = 'ceh-conn-pill';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
    return el;
  }

  function setConnStatus(state, text) {
    const el = ensureBanner();
    if (!el) return;
    if (hideBannerTimer) {
      clearTimeout(hideBannerTimer);
      hideBannerTimer = null;
    }
    el.className = `ceh-conn-pill show ${state}`;
    el.innerHTML = `<span class="ceh-conn-dot"></span><span></span>`;
    el.lastElementChild.textContent = text;

    if (state === 'ready') {
      hideBannerTimer = setTimeout(() => {
        el.classList.remove('show');
      }, 2400);
    } else if (state === 'error') {
      hideBannerTimer = setTimeout(() => {
        el.classList.remove('show');
      }, 6500);
    }
  }

  function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  function isColdStartStatus(status) {
    return status === 502 || status === 503 || status === 504;
  }

  async function fetchWithTimeout(url, options, timeoutMs) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  async function cehFetch(url, options = {}, cfg = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const maxRetries = typeof cfg.retries === 'number'
      ? cfg.retries
      : (method === 'GET' ? RETRY_DELAYS_MS.length : 2);
    const timeoutMs = cfg.timeoutMs || 9500;
    const silent = Boolean(cfg.silent);
    let wokeBannerShown = false;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const res = await fetchWithTimeout(url, options, timeoutMs);
        if (!isColdStartStatus(res.status)) {
          if (wokeBannerShown && !silent) {
            setConnStatus('ready', 'Backend connected');
          }
          return res;
        }
        if (attempt === maxRetries) {
          if (!silent) setConnStatus('error', 'Server is still starting — please retry shortly');
          return res;
        }
      } catch (err) {
        if (attempt === maxRetries) {
          if (!silent) setConnStatus('error', 'Unable to reach backend server');
          throw err;
        }
      }

      if (!silent) {
        wokeBannerShown = true;
        setConnStatus(
          'waking',
          `Waking up backend server (may take ~30s)... Retry ${attempt + 1}/${maxRetries}`
        );
      }
      await delay(RETRY_DELAYS_MS[Math.min(attempt, RETRY_DELAYS_MS.length - 1)]);
    }
  }

  function startKeepWarm() {
    const ping = () => {
      if (document.hidden) return;
      fetchWithTimeout(`${API_BASE}/health`, { method: 'GET' }, 8000)
        .then(r => {
          if (isColdStartStatus(r.status)) {
            setConnStatus('waking', 'Waking up backend server...');
          }
        })
        .catch(() => {});
    };

    ping();
    setInterval(ping, 4 * 60 * 1000);
  }

  window.CEH_CONFIG = {
    API_BASE,
    RENDER_BACKEND_ORIGIN,
    fetch: cehFetch
  };

  document.addEventListener('DOMContentLoaded', startKeepWarm);
})();

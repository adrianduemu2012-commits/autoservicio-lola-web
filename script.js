(() => {
  const root = document.documentElement;
  const toggle = document.getElementById('menuBtn');
  const nav = document.getElementById('navLinks');
  const header = document.querySelector('.site-header');
  const progress = document.getElementById('progressBar');
  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let io = null;

  // Progressive enhancement: without this class (JS blocked/failed) the
  // entire page and mobile nav stay visible and usable.
  root.classList.add('js-ready');

  function setMenu(open) {
    if (!toggle || !nav) return;
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }

  if (toggle && nav) {
    toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      const hash = a.getAttribute('href');
      const target = hash && hash.startsWith('#') ? document.querySelector(hash) : null;
      setMenu(false);
      if (target) {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    }));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  // Reveal on scroll in both directions; reduced-motion users always see content.
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  function syncMotion() {
    if (mqReduce.matches || !('IntersectionObserver' in window)) {
      if (io) { io.disconnect(); io = null; }
      root.classList.remove('reveal-ready');
      reveals.forEach(el => el.classList.add('visible'));
      return;
    }
    if (!io) {
      io = new IntersectionObserver((entries) => {
        entries.forEach(e => e.target.classList.toggle('visible', e.isIntersecting));
      }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
      root.classList.add('reveal-ready');
      reveals.forEach(el => {
        el.classList.remove('visible');
        io.observe(el);
      });
    }
  }
  syncMotion();
  if (mqReduce.addEventListener) mqReduce.addEventListener('change', syncMotion);

  let lastY = window.scrollY;
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      const y = window.scrollY;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (progress) progress.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
      if (header) {
        const down = y > lastY && y > 120;
        header.classList.toggle('hide', down && !(nav && nav.classList.contains('open')));
      }
      lastY = y;
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

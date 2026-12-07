(function (global) {
  const Kinetika = (global.Kinetika = global.Kinetika || {});

  const CARD_SELECTOR = '.surface-card, .surface-card-dark, .calc-regime-card';
  let pointerBound = false;
  let observer = null;

  function canUseHoverFx() {
    return typeof global.matchMedia === 'function' && global.matchMedia('(hover: hover) and (pointer: fine)').matches;
  }

  function handlePointerMove(e) {
    const card = e.target && e.target.closest ? e.target.closest(CARD_SELECTOR) : null;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mx', `${x.toFixed(1)}px`);
    card.style.setProperty('--my', `${y.toFixed(1)}px`);

    if (card.hasAttribute('data-card-tilt') && canUseHoverFx()) {
      const nx = (x / rect.width - 0.5) * 2; // -1..1
      const ny = (y / rect.height - 0.5) * 2; // -1..1
      const maxTilt = Number(card.getAttribute('data-card-tilt')) || 2.4;
      const rx = (-ny * maxTilt).toFixed(2);
      const ry = (nx * maxTilt).toFixed(2);
      card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translate3d(0, -4px, 0)`;
    }
  }

  function handlePointerOut(e) {
    const card = e.target && e.target.closest ? e.target.closest(CARD_SELECTOR) : null;
    if (!card) return;
    if (e.relatedTarget && card.contains(e.relatedTarget)) return;
    if (card.hasAttribute('data-card-tilt')) {
      card.style.transform = '';
    }
  }

  function initScrollRevealFallback() {
    const els = Array.from(document.querySelectorAll('.reveal-card:not(.is-revealed)'));
    if (els.length === 0) return;

    // Если на странице подключён GSAP ScrollTrigger — он сам анимирует .reveal-card
    if (typeof global.gsap !== 'undefined' && typeof global.ScrollTrigger !== 'undefined') {
      return;
    }

    if (typeof global.IntersectionObserver === 'undefined') {
      els.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    if (!observer) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
      );
    }

    els.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min(idx * 55, 240)}ms`;
      observer.observe(el);
    });
  }

  function initCardsFx() {
    if (!pointerBound) {
      document.addEventListener('pointermove', handlePointerMove, { passive: true });
      document.addEventListener('pointerout', handlePointerOut, { passive: true });
      pointerBound = true;
    }
    initScrollRevealFallback();
  }

  function revealVisibleNow(container) {
    const root = container || document;
    root.querySelectorAll('.reveal-card').forEach((el) => {
      el.style.transitionDelay = '0ms';
      el.classList.add('is-revealed');
    });
  }

  Kinetika.cardsFx = {
    initCardsFx,
    revealVisibleNow
  };
})(window);

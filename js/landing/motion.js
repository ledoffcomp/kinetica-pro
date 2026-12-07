(function (global) {
  const Kinetika = (global.Kinetika = global.Kinetika || {});

  function initMotion() {
    // 1. Плавный инерционный скролл Lenis
    let lenis = null;
    if (typeof Lenis !== 'undefined') {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
      });
    }

    // 2. GSAP + ScrollTrigger
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);

      if (lenis) {
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => {
          lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);
      }

      // Проявление заголовков через clip-path
      document.querySelectorAll('.reveal-clip').forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(0 0 100% 0)', opacity: 0, y: 18 },
          {
            clipPath: 'inset(0 0 0% 0)',
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true
            }
          }
        );
      });

      // Каскадное появление премиальных карточек при скролле
      const revealCards = document.querySelectorAll('.reveal-card');
      if (revealCards.length > 0) {
        gsap.set(revealCards, { opacity: 0, y: 26, scale: 0.97 });
        ScrollTrigger.batch(revealCards, {
          start: 'top 90%',
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.72,
              stagger: 0.08,
              ease: 'power3.out',
              onComplete: () => {
                batch.forEach((card) => {
                  card.classList.add('is-revealed');
                  gsap.set(card, { clearProps: 'transform,opacity' });
                });
              }
            });
          }
        });
      }

      // Привязка угла поворота 3D-модели к скроллу Hero
      const heroEl = document.getElementById('platform');
      if (heroEl && Kinetika.anatomy3d) {
        ScrollTrigger.create({
          trigger: heroEl,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
          onUpdate: (self) => {
            Kinetika.anatomy3d.setScrollRotation(self.progress * 0.95);
          }
        });
      }
    } else if (lenis) {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }

    // 3. Магнитные кнопки (радиус 24px)
    document.querySelectorAll('.magnetic-btn').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        const maxShift = 10;
        const tx = Math.max(-maxShift, Math.min(maxShift, (dx / rect.width) * 24));
        const ty = Math.max(-maxShift, Math.min(maxShift, (dy / rect.height) * 24));
        btn.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate3d(0, 0, 0)';
      });
    });

    // Плавный скролл по якорным ссылкам
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;
        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;
        e.preventDefault();
        if (lenis) {
          lenis.scrollTo(targetEl, { offset: -72 });
        } else {
          targetEl.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  Kinetika.motion = {
    initMotion
  };
})(window);

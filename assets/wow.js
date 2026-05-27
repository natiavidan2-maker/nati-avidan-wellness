/*
 * Nati Avidan Wellness — WOW interactive layer.
 * - Custom cursor (red dot + ring)
 * - Scroll reveal for sections
 * - Hero parallax
 * - Reading progress bar (article pages)
 * Respects prefers-reduced-motion.
 */
(function() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none)').matches;

  // === 1. Custom cursor ===
  if (!isTouchDevice && !reduceMotion) {
    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    const ring = document.createElement('div');
    ring.className = 'cursor-ring';
    document.body.appendChild(dot);
    document.body.appendChild(ring);
    document.body.classList.add('cursor-active');

    let mx = 0, my = 0;
    let rx = 0, ry = 0;
    document.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.left = mx + 'px';
      dot.style.top = my + 'px';
    });

    // Ring follows with delay (smoother)
    function animateRing() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.left = rx + 'px';
      ring.style.top = ry + 'px';
      requestAnimationFrame(animateRing);
    }
    animateRing();

    // Hovering state on interactive elements
    const hoverables = 'a, button, input, textarea, select, label, [role="button"], .ig-tile, .offer-card, .journal-card, .step-card, .value-card, details summary';
    document.querySelectorAll(hoverables).forEach((el) => {
      el.addEventListener('mouseenter', () => {
        dot.classList.add('hovering');
        ring.classList.add('hovering');
      });
      el.addEventListener('mouseleave', () => {
        dot.classList.remove('hovering');
        ring.classList.remove('hovering');
      });
    });

    // Hide when leaving window
    document.addEventListener('mouseleave', () => {
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      dot.style.opacity = '1';
      ring.style.opacity = '1';
    });
  }

  // === 2. Scroll reveal ===
  const revealEls = document.querySelectorAll('.section, .subhero, .quote-section, .pull-quote, .trial, .offer-card, .value-card, .step-card, .journal-card, .review-card, .milestone');
  revealEls.forEach((el) => el.classList.add('reveal'));

  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // === 3. Hero parallax (homepage only) ===
  const hero = document.querySelector('.hero');
  if (hero && !reduceMotion) {
    hero.setAttribute('data-parallax', '');
    function onScroll() {
      const rect = hero.getBoundingClientRect();
      const offset = Math.max(0, -rect.top);
      hero.style.setProperty('--parallax-y', `${offset * 0.35}px`);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // === 4. Reading progress bar (articles only) ===
  if (document.querySelector('article, .article-page') || /^\/article-/.test(window.location.pathname.split('/').pop() || '')) {
    const bar = document.createElement('div');
    bar.className = 'read-progress';
    const fill = document.createElement('div');
    fill.className = 'read-progress__fill';
    bar.appendChild(fill);
    document.body.appendChild(bar);

    window.addEventListener('scroll', () => {
      const pct = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
      fill.style.width = Math.min(100, Math.max(0, pct)) + '%';
    }, { passive: true });
  }

  // === 5. H2 inline lh-link conversion (subtle — text links get hover underline) ===
  document.querySelectorAll('p a, .lead a, footer a, .footer-col a').forEach((a) => {
    if (!a.classList.contains('btn') && !a.classList.contains('lh-link') && !a.classList.contains('soc-ico') && !a.classList.contains('ig-tile')) {
      a.classList.add('lh-link');
    }
  });
})();

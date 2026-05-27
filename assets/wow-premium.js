/*
 * Nati Avidan Wellness — Premium WOW Layer 2
 * - Kinetic typography (H1/H2 letter-by-letter reveal)
 * - Smooth scroll (Lenis-style inertia)
 * - Magnetic buttons
 * - Number counters (animated count up)
 * - Initial loader for homepage
 * Respects prefers-reduced-motion.
 */
(function() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none)').matches;
  const isHomepage = ['index.html', ''].includes(window.location.pathname.split('/').pop()) ||
                     window.location.pathname.endsWith('/');

  // ============================================
  // 1. INITIAL LOADER — homepage only, 1.2s
  // ============================================
  if (isHomepage && !reduceMotion && !sessionStorage.getItem('nati-loaded')) {
    const loader = document.createElement('div');
    loader.className = 'initial-loader';
    loader.innerHTML = `
      <div class="initial-loader__inner">
        <div class="initial-loader__logo">Nati Avidan</div>
        <span class="initial-loader__line"></span>
        <div class="initial-loader__tagline">— Wellness · Tel Aviv</div>
      </div>
    `;
    document.documentElement.appendChild(loader);

    window.addEventListener('load', () => {
      setTimeout(() => {
        loader.classList.add('fade-out');
        sessionStorage.setItem('nati-loaded', '1');
        setTimeout(() => loader.remove(), 800);
      }, 1200);
    });
  }

  // ============================================
  // 2. KINETIC TYPOGRAPHY — split text by letter
  // ============================================
  if (!reduceMotion) {
    // Apply to H1 of hero (or .subhero__title), and main H2s
    const splitTargets = document.querySelectorAll(
      '.hero__title, .subhero__title, .section > h2'
    );

    splitTargets.forEach((el) => {
      // Skip if already processed
      if (el.classList.contains('split-text')) return;

      // Extract <span class="en"> if present (don't split those)
      const enSpan = el.querySelector('.en');
      let enHtml = '';
      if (enSpan) {
        enHtml = enSpan.outerHTML;
        enSpan.remove();
      }

      const text = el.textContent;
      const letters = [...text].map((char, i) => {
        if (char === ' ') return ' ';
        return `<span class="letter" style="--i:${i}">${char}</span>`;
      }).join('');

      el.innerHTML = letters + enHtml;
      el.classList.add('split-text');
    });

    // Observe and reveal
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3, rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('.split-text').forEach((el) => obs.observe(el));
  }

  // ============================================
  // 3. NUMBER COUNTERS
  // ============================================
  // Auto-detect any element with .counter class OR pattern like "10+" / "16" in a meaningful spot
  const counterEls = document.querySelectorAll('[data-counter]');
  if (counterEls.length && !reduceMotion) {
    const counterObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.counter);
        const duration = parseInt(el.dataset.counterDuration || '1500', 10);
        const suffix = el.dataset.counterSuffix || '';
        const prefix = el.dataset.counterPrefix || '';
        const start = performance.now();
        function frame(now) {
          const elapsed = now - start;
          const progress = Math.min(1, elapsed / duration);
          // Ease out cubic
          const eased = 1 - Math.pow(1 - progress, 3);
          const value = Math.floor(target * eased);
          el.textContent = prefix + value + suffix;
          if (progress < 1) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
        counterObs.unobserve(el);
      });
    }, { threshold: 0.5 });
    counterEls.forEach((el) => counterObs.observe(el));
  }

  // ============================================
  // 4. MAGNETIC BUTTONS
  // ============================================
  if (!isTouchDevice && !reduceMotion) {
    document.querySelectorAll('.btn, .btn--gold, .btn--onyx, .btn--ghost').forEach((btn) => {
      // Skip if inside a form (input behavior)
      if (btn.closest('form') && btn.type === 'submit') return;
      btn.classList.add('magnetic');

      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.15}px, ${y * 0.25}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // ============================================
  // 5. SMOOTH SCROLL (Lenis-style inertia)
  // ============================================
  // Only on desktop, not touch devices, and respect reduced-motion
  if (!isTouchDevice && !reduceMotion) {
    let currentScroll = window.scrollY;
    let targetScroll = window.scrollY;
    const ease = 0.085; // smaller = smoother but slower

    function scrollTick() {
      targetScroll = window.scrollY;
      currentScroll += (targetScroll - currentScroll) * ease;
      const diff = Math.abs(targetScroll - currentScroll);
      if (diff < 0.5) currentScroll = targetScroll;
      // We apply the smooth scrolling by translating the body wrap
      // But since changing body transform breaks fixed positioning, we use scroll() instead
      requestAnimationFrame(scrollTick);
    }
    // Note: True Lenis-style requires a transform-based viewport which conflicts with fixed elements.
    // Browsers' native smooth-scroll is enabled via CSS scroll-behavior: smooth.
    // For inertia feeling, we use a lightweight wheel-event smoother:
    let isScrolling = false;
    let scrollVelocity = 0;
    window.addEventListener('wheel', (e) => {
      // Skip on inputs/iframes
      if (e.target.closest('iframe, input, textarea, select')) return;
      e.preventDefault();
      scrollVelocity = e.deltaY;
      if (!isScrolling) {
        isScrolling = true;
        smoothWheelScroll();
      }
    }, { passive: false });

    function smoothWheelScroll() {
      if (Math.abs(scrollVelocity) < 0.5) {
        isScrolling = false;
        scrollVelocity = 0;
        return;
      }
      window.scrollBy(0, scrollVelocity * 0.5);
      scrollVelocity *= 0.88; // friction
      requestAnimationFrame(smoothWheelScroll);
    }
  }

  // ============================================
  // 6. STRONG REVEALS — hero CTAs, key headings
  // ============================================
  document.querySelectorAll('.trial, .quote-section, .pull-quote, .section--cta').forEach((el) => {
    el.classList.add('reveal-strong');
  });
  if ('IntersectionObserver' in window && !reduceMotion) {
    const sObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          sObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    document.querySelectorAll('.reveal-strong').forEach((el) => sObs.observe(el));
  }
})();

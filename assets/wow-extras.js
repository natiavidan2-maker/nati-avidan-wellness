/*
 * Awwwards-level extras:
 * - Image mask scroll reveals (.mask-reveal)
 * - Sound design (subtle hover/click) with user toggle
 * Respects prefers-reduced-motion.
 */
(function() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ============================================
  // 1. IMAGE MASK REVEALS
  // ============================================
  // Auto-apply .mask-reveal to gallery tiles, hero, story images
  const candidates = document.querySelectorAll(
    '.ig-tile, .gallery-grid > *, .about-hero-image, .story-image, .review-card'
  );
  candidates.forEach((el) => {
    if (!el.classList.contains('mask-reveal') && !el.classList.contains('reveal')) {
      el.classList.add('mask-reveal');
      // Mix up the styles for visual variety
      const r = Math.random();
      if (r < 0.4) el.classList.add('mask-reveal--diagonal');
      else if (r < 0.6) el.classList.add('mask-reveal--circle');
    }
  });

  if ('IntersectionObserver' in window && !reduceMotion) {
    const maskObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          maskObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('.mask-reveal').forEach((el) => maskObs.observe(el));
  } else {
    document.querySelectorAll('.mask-reveal').forEach((el) => el.classList.add('is-visible'));
  }

  // ============================================
  // 2. SOUND DESIGN (subtle, with toggle)
  // ============================================
  // Synthesize small clicks using Web Audio API — no external files needed.
  // User toggle is persisted in localStorage.

  let soundEnabled = localStorage.getItem('nati-sound-enabled') === '1';
  let audioContext = null;

  function getAudioContext() {
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioContext;
  }

  function playTone(frequency, duration, type = 'sine', gain = 0.04) {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      gainNode.gain.setValueAtTime(gain, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // Silently fail
    }
  }

  // Hover sound — light tap (high pitch, short)
  function playHover() { playTone(880, 0.08, 'sine', 0.025); }
  // Click sound — confirming tone (lower, slightly longer)
  function playClick() { playTone(440, 0.12, 'triangle', 0.05); }

  // Bind to interactive elements
  function bindSounds() {
    document.querySelectorAll('a, button, .offer-card, .journal-card, details summary').forEach((el) => {
      if (el.dataset.soundBound) return;
      el.dataset.soundBound = '1';
      el.addEventListener('mouseenter', playHover);
      el.addEventListener('click', playClick);
    });
  }

  bindSounds();
  // Re-bind on DOM changes (e.g., after popup loads)
  const moBSound = new MutationObserver(() => bindSounds());
  moBSound.observe(document.body, { childList: true, subtree: true });

  // Build the toggle UI
  const btn = document.createElement('button');
  btn.className = 'sound-toggle' + (soundEnabled ? '' : ' muted');
  btn.setAttribute('aria-label', soundEnabled ? 'כיבוי צלילים' : 'הפעלת צלילים');
  btn.innerHTML = `
    <svg class="sound-on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
    </svg>
    <svg class="sound-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
      <line x1="23" y1="9" x2="17" y2="15"/>
      <line x1="17" y1="9" x2="23" y2="15"/>
    </svg>
  `;
  btn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    localStorage.setItem('nati-sound-enabled', soundEnabled ? '1' : '0');
    btn.classList.toggle('muted', !soundEnabled);
    btn.setAttribute('aria-label', soundEnabled ? 'כיבוי צלילים' : 'הפעלת צלילים');
    if (soundEnabled) {
      // Initialize AudioContext on user interaction
      try { getAudioContext().resume(); } catch (e) {}
      playClick();
    }
  });
  document.body.appendChild(btn);
})();

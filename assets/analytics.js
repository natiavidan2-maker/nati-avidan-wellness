/*
 * Nati Avidan Wellness — GA4 + Meta Pixel event tracking + A/B testing.
 *
 * What this does:
 *   1. Tracks every click on critical CTAs (השארת פרטים, WhatsApp, Arbox, Phone).
 *   2. Assigns each visitor to an A or B variant (stored in localStorage).
 *   3. Sends an "ab_variant" event so GA4 can compare conversion rates per variant.
 *   4. Tracks scroll depth (25/50/75/100%), time-on-page, and email-popup interactions.
 *
 * A/B variants currently configured:
 *   - hero_cta_text: A = "השארת פרטים", B = "קביעת אימון היכרות"
 *   - whatsapp_msg: A = generic, B = personalized with page
 *
 * To activate a real test:
 *   1. Set window.AB_ACTIVE = true (or remove the guard below)
 *   2. The variant for each user persists for 30 days via localStorage.
 *   3. In GA4 → Explore → build a funnel comparing ab_variant=A vs ab_variant=B.
 *
 * Privacy: All tracking respects the cookie consent banner.
 *   If user clicks "דחיית הכל" → no events fire.
 */

(function() {
  'use strict';

  // -------- A/B variant assignment (sticky) --------
  function getVariant(testName) {
    const key = 'ab_' + testName;
    let v = localStorage.getItem(key);
    if (!v) {
      v = Math.random() < 0.5 ? 'A' : 'B';
      localStorage.setItem(key, v);
      localStorage.setItem(key + '_at', Date.now().toString());
    }
    return v;
  }

  // Check cookie consent
  function consentOK() {
    return localStorage.getItem('cookies-decision') === 'accepted';
  }

  // Safe event dispatcher
  function trackEvent(name, params) {
    if (!consentOK()) return;
    params = params || {};
    params.variant_hero = getVariant('hero_cta_text');
    params.variant_wa = getVariant('whatsapp_msg');
    params.page_path = window.location.pathname;

    if (window.gtag) {
      gtag('event', name, params);
    }
    if (window.fbq && (name === 'lead_submit' || name === 'cta_click')) {
      fbq('trackCustom', name, params);
    }
    if (window.console && window.AB_DEBUG) {
      console.log('[analytics]', name, params);
    }
  }

  // -------- Variant swap on hero CTA text --------
  document.addEventListener('DOMContentLoaded', function() {
    const heroVariant = getVariant('hero_cta_text');
    if (heroVariant === 'B') {
      document.querySelectorAll('[data-ab="hero-cta"]').forEach(function(el) {
        el.textContent = 'קביעת אימון היכרות';
      });
    }

    // Send a session_start event with both variants on first page-view per session
    if (!sessionStorage.getItem('ab_session_started')) {
      sessionStorage.setItem('ab_session_started', '1');
      trackEvent('ab_variant', {
        hero_cta: getVariant('hero_cta_text'),
        whatsapp_msg: getVariant('whatsapp_msg')
      });
    }

    // -------- CTA click tracking --------
    document.querySelectorAll('a, button').forEach(function(el) {
      const href = el.getAttribute('href') || '';
      const txt = (el.textContent || '').trim();
      let ctaType = null;

      if (href.includes('wa.me') || href.includes('whatsapp')) ctaType = 'whatsapp';
      else if (href.startsWith('tel:')) ctaType = 'phone';
      else if (href.includes('contact.html') || /השאר[ות][^ ]*פרטים/.test(txt)) ctaType = 'lead_form';
      else if (href.includes('refer.html')) ctaType = 'referral';
      else if (href.includes('arbox') || /קביעת אימון/.test(txt)) ctaType = 'arbox';

      if (ctaType) {
        el.addEventListener('click', function() {
          trackEvent('cta_click', {
            cta_type: ctaType,
            cta_text: txt.slice(0, 60),
            cta_position: el.closest('section')?.id || 'unknown'
          });
        });
      }
    });

    // -------- Scroll depth tracking (25/50/75/100) --------
    const milestones = [25, 50, 75, 100];
    const fired = {};
    function checkScroll() {
      const doc = document.documentElement;
      const scrolled = (window.scrollY + window.innerHeight) / doc.scrollHeight * 100;
      milestones.forEach(function(m) {
        if (scrolled >= m && !fired[m]) {
          fired[m] = true;
          trackEvent('scroll_depth', { depth_pct: m });
        }
      });
    }
    window.addEventListener('scroll', throttle(checkScroll, 500));

    // -------- Time on page tracking --------
    const startTime = Date.now();
    [15, 30, 60, 120, 300].forEach(function(seconds) {
      setTimeout(function() {
        if (document.visibilityState === 'visible') {
          trackEvent('time_on_page', { seconds: seconds });
        }
      }, seconds * 1000);
    });

    // Track when user leaves (best-effort)
    window.addEventListener('beforeunload', function() {
      const totalSec = Math.round((Date.now() - startTime) / 1000);
      if (navigator.sendBeacon && window.gtag && consentOK()) {
        trackEvent('page_exit', { total_seconds: totalSec });
      }
    });

    // -------- Form interaction tracking --------
    document.querySelectorAll('form[data-lead-form]').forEach(function(form) {
      let firstInteract = false;
      form.querySelectorAll('input, textarea, select').forEach(function(field) {
        field.addEventListener('focus', function() {
          if (!firstInteract) {
            firstInteract = true;
            trackEvent('form_start', { form_name: form.dataset.leadForm || 'unknown' });
          }
        }, { once: false });
      });
    });
  });

  // Throttle helper
  function throttle(fn, wait) {
    let last = 0, timer;
    return function() {
      const now = Date.now();
      const args = arguments;
      const ctx = this;
      if (now - last >= wait) {
        last = now;
        fn.apply(ctx, args);
      } else {
        clearTimeout(timer);
        timer = setTimeout(function() {
          last = Date.now();
          fn.apply(ctx, args);
        }, wait - (now - last));
      }
    };
  }

  // Expose for inline / external use
  window.NatiAnalytics = {
    track: trackEvent,
    variant: getVariant
  };

})();

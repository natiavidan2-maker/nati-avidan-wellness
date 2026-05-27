/*
 * Nati Avidan — "בוא נכיר" quiz modal.
 * Triggered by window.openQuiz() from the homepage "השאירו פרטים" CTA.
 * Provides skip option to a simpler form for those who don't want the quiz.
 */

(function() {
  // Exact questions from the existing natiavidan.com site quiz
  const QUESTIONS = [
    {
      key: 'goal',
      title: 'מה היעד המרכזי שלך בתחום הכושר והבריאות?',
      options: [
        'ירידה במשקל וחיטוב',
        'עלייה במשקל ובניית מסת שריר'
      ]
    },
    {
      key: 'experience',
      title: 'יש לך ניסיון קודם באימוני כוח?',
      options: ['כן', 'לא']
    },
    {
      key: 'activity_level',
      title: 'מה רמת הפעילות היומית שלך?',
      options: ['יושבני', 'פעיל']
    },
    {
      key: 'preference',
      title: 'מהי ההעדפה שלך לגבי סוגי האימונים?',
      options: ['קבוצתיים', 'אישיים']
    },
    {
      key: 'frequency',
      title: 'כמה זמן אתה יכול להקדיש לאימונים בשבוע?',
      options: ['פחות מ-3', '3 או יותר']
    }
  ];

  let currentStep = 0;
  let answers = {};
  let contactInfo = { name: '', phone: '', email: '' };
  let overlay = null;

  window.openQuiz = function(skipQuiz) {
    currentStep = skipQuiz ? QUESTIONS.length : 0;
    answers = {};
    contactInfo = { name: '', phone: '', email: '' };
    buildOverlay();
    render();
  };

  function buildOverlay() {
    if (overlay) overlay.remove();
    overlay = document.createElement('div');
    overlay.id = 'quizOverlay';
    overlay.style.cssText = `
      position: fixed; inset: 0; background: rgba(11,11,11,0.85);
      backdrop-filter: blur(6px); z-index: 99999;
      display: flex; align-items: center; justify-content: center; padding: 20px;
      opacity: 0; transition: opacity 0.3s ease;
    `;
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close();
    });
    document.body.appendChild(overlay);
    requestAnimationFrame(() => { overlay.style.opacity = '1'; });
  }

  function close() {
    if (!overlay) return;
    overlay.style.opacity = '0';
    setTimeout(() => { overlay.remove(); overlay = null; }, 300);
  }

  function render() {
    if (!overlay) return;
    overlay.innerHTML = '';
    const box = document.createElement('div');
    box.style.cssText = `
      background: var(--paper, #faf6ec); max-width: 540px; width: 100%;
      padding: 56px 44px 40px; position: relative; direction: rtl;
      box-shadow: 0 30px 80px rgba(0,0,0,0.5);
      max-height: 90vh; overflow-y: auto;
    `;

    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '×';
    closeBtn.setAttribute('aria-label', 'סגירה');
    closeBtn.style.cssText = 'position:absolute;top:16px;left:16px;background:none;border:none;font-size:28px;color:rgba(11,11,11,0.5);cursor:pointer;padding:4px 12px;line-height:1;';
    closeBtn.addEventListener('click', close);
    box.appendChild(closeBtn);

    // Progress bar
    if (currentStep < QUESTIONS.length) {
      const prog = document.createElement('div');
      prog.style.cssText = 'display:flex;gap:6px;margin-bottom:32px;';
      QUESTIONS.forEach((_, i) => {
        const dot = document.createElement('div');
        dot.style.cssText = `flex:1;height:2px;background:${i <= currentStep ? 'var(--gold,#b28f49)' : 'rgba(11,11,11,0.15)'};transition:background 0.3s;`;
        prog.appendChild(dot);
      });
      box.appendChild(prog);
    }

    if (currentStep < QUESTIONS.length) {
      renderQuestion(box);
    } else {
      renderContactForm(box);
    }

    overlay.appendChild(box);
  }

  function renderQuestion(box) {
    const q = QUESTIONS[currentStep];

    const eyebrow = document.createElement('p');
    eyebrow.textContent = `— שאלה ${currentStep + 1} מתוך ${QUESTIONS.length}`;
    eyebrow.style.cssText = 'font-family:Inter,sans-serif;font-size:11px;letter-spacing:0.24em;text-transform:uppercase;color:var(--gold,#b28f49);margin-bottom:16px;';
    box.appendChild(eyebrow);

    const title = document.createElement('h2');
    title.textContent = q.title;
    title.style.cssText = 'font-family:Heebo,sans-serif;font-weight:200;font-size:30px;letter-spacing:-0.015em;line-height:1.2;margin-bottom:28px;color:var(--onyx,#0b0b0b);';
    box.appendChild(title);

    q.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.textContent = opt;
      btn.style.cssText = 'display:block;width:100%;padding:16px 20px;margin-bottom:10px;background:var(--ivory,#f4eee1);border:1px solid var(--stone,#d4cdb8);text-align:right;font-family:Heebo,sans-serif;font-weight:300;font-size:16px;color:var(--onyx,#0b0b0b);cursor:pointer;transition:all 0.2s;border-radius:0;';
      btn.addEventListener('mouseenter', () => {
        btn.style.borderColor = 'var(--gold,#b28f49)';
        btn.style.background = 'var(--paper,#faf6ec)';
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.borderColor = 'var(--stone,#d4cdb8)';
        btn.style.background = 'var(--ivory,#f4eee1)';
      });
      btn.addEventListener('click', () => {
        answers[q.key] = opt;
        currentStep++;
        render();
      });
      box.appendChild(btn);
    });

    // Skip option
    const skip = document.createElement('button');
    skip.textContent = '— דלגו על השאלון, מלאו רק פרטים';
    skip.style.cssText = 'display:block;margin:24px auto 0;background:none;border:none;font-family:Cormorant Garamond,serif;font-style:italic;font-size:14px;color:rgba(11,11,11,0.5);cursor:pointer;text-decoration:underline;';
    skip.addEventListener('click', () => {
      currentStep = QUESTIONS.length;
      render();
    });
    box.appendChild(skip);
  }

  function renderContactForm(box) {
    const eyebrow = document.createElement('p');
    eyebrow.textContent = '— כמעט שם';
    eyebrow.style.cssText = 'font-family:Inter,sans-serif;font-size:11px;letter-spacing:0.24em;text-transform:uppercase;color:var(--gold,#b28f49);margin-bottom:16px;';
    box.appendChild(eyebrow);

    const title = document.createElement('h2');
    title.innerHTML = 'נשמח להכיר';
    title.style.cssText = 'font-family:Heebo,sans-serif;font-weight:200;font-size:32px;letter-spacing:-0.015em;line-height:1.15;margin-bottom:8px;color:var(--onyx,#0b0b0b);';
    box.appendChild(title);

    const sub = document.createElement('p');
    sub.textContent = 'השאירו פרטים — נחזור אליכם תוך 24 שעות.';
    sub.style.cssText = 'font-family:Heebo,sans-serif;font-weight:300;font-size:15px;color:rgba(11,11,11,0.7);margin-bottom:28px;';
    box.appendChild(sub);

    const form = document.createElement('form');
    form.style.cssText = 'display:flex;flex-direction:column;gap:12px;';

    const inputs = [
      { name: 'name', type: 'text', placeholder: 'שם מלא', required: true },
      { name: 'phone', type: 'tel', placeholder: 'טלפון', required: true },
      { name: 'email', type: 'email', placeholder: 'אימייל (אופציונלי)', required: false },
    ];

    inputs.forEach((inp) => {
      const el = document.createElement('input');
      el.type = inp.type;
      el.name = inp.name;
      el.placeholder = inp.placeholder;
      if (inp.required) el.required = true;
      el.style.cssText = 'width:100%;padding:14px 16px;background:var(--ivory,#f4eee1);border:1px solid var(--stone,#d4cdb8);font-family:Heebo,sans-serif;font-weight:300;font-size:16px;outline:none;box-sizing:border-box;';
      form.appendChild(el);
    });

    // Consent checkboxes
    const consentMkt = document.createElement('label');
    consentMkt.style.cssText = 'display:flex;gap:8px;align-items:flex-start;cursor:pointer;font-family:Heebo,sans-serif;font-weight:300;font-size:12.5px;color:rgba(11,11,11,0.7);line-height:1.5;margin-top:10px;';
    consentMkt.innerHTML = '<input type="checkbox" name="marketing_consent" style="margin-top:3px;accent-color:var(--gold,#b28f49);flex-shrink:0;" /><span>אני מאשר/ת קבלת תוכן שיווקי. ניתן לבטל בכל עת.</span>';
    form.appendChild(consentMkt);

    const consentPrv = document.createElement('label');
    consentPrv.style.cssText = consentMkt.style.cssText;
    consentPrv.innerHTML = '<input type="checkbox" name="privacy" required style="margin-top:3px;accent-color:var(--gold,#b28f49);flex-shrink:0;" /><span>קראתי ואני מסכים/ה ל<a href="privacy.html" style="color:var(--gold-dark,#8d6f3a);border-bottom:1px solid var(--gold,#b28f49);">מדיניות הפרטיות</a>.</span>';
    form.appendChild(consentPrv);

    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.textContent = 'שליחה';
    submit.style.cssText = 'padding:16px 24px;background:var(--onyx,#0b0b0b);color:var(--ivory,#f4eee1);border:none;cursor:pointer;font-family:Inter,sans-serif;font-size:12px;letter-spacing:0.24em;text-transform:uppercase;margin-top:14px;transition:background 0.3s;';
    submit.addEventListener('mouseenter', () => { submit.style.background = 'var(--gold,#b28f49)'; submit.style.color = 'var(--onyx,#0b0b0b)'; });
    submit.addEventListener('mouseleave', () => { submit.style.background = 'var(--onyx,#0b0b0b)'; submit.style.color = 'var(--ivory,#f4eee1)'; });
    form.appendChild(submit);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const payload = {
        source: 'quiz-homepage',
        page: window.location.pathname,
        name: fd.get('name'),
        phone: fd.get('phone'),
        email: fd.get('email'),
        interest: answers.service_interest || '',
        message: `שאלון: ${Object.entries(answers).map(([k,v]) => `${k}=${v}`).join(' | ')}`,
        quiz_answers: answers,
        marketing_consent: fd.get('marketing_consent') === 'on',
        privacy_accepted: fd.get('privacy') === 'on',
        submitted_at: new Date().toISOString(),
      };

      const WEBHOOK = (window.LEAD_WEBHOOK_URL) || 'https://hook.eu2.make.com/REPLACE_WITH_REAL_HOOK';
      submit.disabled = true;
      submit.textContent = 'שולח…';

      fetch(WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      .then(() => {
        if (window.gtag) gtag('event', 'lead_submit', { source: 'quiz-homepage' });
        if (window.fbq) fbq('track', 'Lead');
        renderSuccess(box);
      })
      .catch(() => renderSuccess(box))
      .finally(() => { submit.disabled = false; });
    });

    box.appendChild(form);
  }

  function renderSuccess(box) {
    box.innerHTML = `
      <div style="text-align:center;padding:20px 0;">
        <p style="font-family:Cormorant Garamond,serif;font-style:italic;font-size:18px;color:var(--gold,#b28f49);margin-bottom:12px;">— תודה</p>
        <h2 style="font-family:Heebo,sans-serif;font-weight:200;font-size:32px;color:var(--onyx,#0b0b0b);margin-bottom:14px;">חזרנו אליכם בקרוב</h2>
        <p style="font-family:Heebo,sans-serif;font-weight:300;color:rgba(11,11,11,0.7);">נחזור אליכם תוך 24 שעות עם הזמנה לפגישת היכרות.</p>
      </div>
    `;
    setTimeout(close, 3500);
  }
})();

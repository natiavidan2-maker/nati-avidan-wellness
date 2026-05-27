/*
 * Nati Avidan Wellness — unified lead submission handler.
 * Replace LEAD_WEBHOOK_URL with the real Make.com endpoint before going live.
 */

const LEAD_WEBHOOK_URL = 'https://hook.eu2.make.com/REPLACE_WITH_REAL_HOOK';

function submitLead(event, source) {
  event.preventDefault();
  const form = event.target;
  const isReferral = (source === 'referral') || form.querySelector('[name="referrer_name"]');
  const data = {
    source: source || 'unknown',
    page: window.location.pathname,
    name: form.querySelector('[name="name"], [name="referrer_name"]')?.value || '',
    phone: form.querySelector('[name="phone"], [name="referrer_phone"]')?.value || '',
    email: form.querySelector('[name="email"], [name="referrer_email"]')?.value || '',
    interest: form.querySelector('[name="interest"], select')?.value || '',
    message: form.querySelector('[name="message"], [name="friend_note"], textarea')?.value || '',
    marketing_consent: form.querySelector('[name="marketing_consent"]')?.checked || false,
    privacy_accepted: form.querySelector('[name="privacy"]')?.checked || true,
    submitted_at: new Date().toISOString(),
    user_agent: navigator.userAgent,
    referrer: document.referrer || ''
  };

  if (isReferral) {
    data.friend_name = form.querySelector('[name="friend_name"]')?.value || '';
    data.friend_phone = form.querySelector('[name="friend_phone"]')?.value || '';
    data.friend_note = form.querySelector('[name="friend_note"]')?.value || '';
    data.friend_consent = form.querySelector('[name="friend_consent"]')?.checked || false;
  }

  if (!data.name || !data.phone) {
    showLeadMessage(form, 'אנא מלאו לפחות שם וטלפון.', 'error');
    return false;
  }
  if (isReferral && (!data.friend_name || !data.friend_phone)) {
    showLeadMessage(form, 'אנא מלאו את פרטי החבר/ה שאת/ה מפנה.', 'error');
    return false;
  }

  const submitBtn = form.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.dataset.originalText = submitBtn.textContent;
    submitBtn.textContent = 'שולח…';
  }

  fetch(LEAD_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  .then(res => {
    if (!res.ok && res.status !== 0) throw new Error('HTTP ' + res.status);
    showLeadMessage(form, 'תודה! חזרנו אליך בהקדם.', 'success');
    form.reset();
    if (window.gtag) gtag('event', 'lead_submit', { source: data.source, page: data.page });
    if (window.fbq) fbq('track', 'Lead');
  })
  .catch(err => {
    const subject = encodeURIComponent('פניה מהאתר — ' + (data.source || 'unknown'));
    const body = encodeURIComponent(
      `שם: ${data.name}\nטלפון: ${data.phone}\nאימייל: ${data.email}\nשירות: ${data.interest}\nהודעה: ${data.message}\n\nמעמוד: ${data.page}`
    );
    showLeadMessage(form,
      'שליחה ישירה לא הצליחה. ניתן לפתוח מייל מוכן: ' +
      `<a href="mailto:hi@natiavidan.com?subject=${subject}&body=${body}" style="color: var(--gold); text-decoration: underline;">שליחת מייל</a>`,
      'error'
    );
    console.error('Lead submit failed:', err);
  })
  .finally(() => {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = submitBtn.dataset.originalText || 'השארת פרטים';
    }
  });

  return false;
}

function showLeadMessage(form, html, type) {
  let box = form.querySelector('.lead-msg');
  if (!box) {
    box = document.createElement('div');
    box.className = 'lead-msg';
    box.style.cssText = 'margin-top: 18px; padding: 14px 18px; font-family: Heebo; font-size: 14px; border-radius: 2px;';
    form.appendChild(box);
  }
  box.innerHTML = html;
  box.style.background = type === 'success' ? 'rgba(178,143,73,0.12)' : 'rgba(178,143,73,0.08)';
  box.style.color = type === 'success' ? 'var(--gold-dark)' : 'var(--onyx)';
  box.style.border = '1px solid var(--gold)';
}

document.addEventListener('DOMContentLoaded', function() {
  document.querySelectorAll('form[data-lead-form]').forEach(function(form) {
    const source = form.dataset.leadForm || form.id || 'general';
    form.addEventListener('submit', function(e) { submitLead(e, source); });
  });
});

window.submitLead = submitLead;

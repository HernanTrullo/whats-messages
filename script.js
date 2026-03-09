/* =========================================================
   WhatsApp Link Generator — script.js
   ========================================================= */

(function () {
  'use strict';

  /* ---- DOM refs ---- */
  const countryCodeSelect  = document.getElementById('country-code');
  const customCodeGroup    = document.getElementById('custom-code-group');
  const customCodeInput    = document.getElementById('custom-code');
  const phoneInput         = document.getElementById('phone-number');
  const messageInput       = document.getElementById('message');
  const charCountEl        = document.getElementById('char-count');
  const btnGenerate        = document.getElementById('btn-generate');
  const btnClear           = document.getElementById('btn-clear');
  const resultSection      = document.getElementById('result-section');
  const resultLink         = document.getElementById('result-link');
  const btnCopy            = document.getElementById('btn-copy');
  const btnOpen            = document.getElementById('btn-open');
  const copyToast          = document.getElementById('copy-toast');
  const validationError    = document.getElementById('validation-error');

  /* ---- State ---- */
  let toastTimer = null;
  let lastGeneratedUrl = '';

  /* =========================================================
     COUNTRY CODE SELECT — toggle custom input
     ========================================================= */
  countryCodeSelect.addEventListener('change', function () {
    if (this.value === '+other') {
      customCodeGroup.classList.remove('hidden');
      customCodeInput.focus();
    } else {
      customCodeGroup.classList.add('hidden');
      customCodeInput.value = '';
    }
  });

  /* =========================================================
     CHARACTER COUNTER
     ========================================================= */
  messageInput.addEventListener('input', function () {
    charCountEl.textContent = this.value.length;
  });

  /* =========================================================
     PHONE INPUT — allow only digits, spaces, dashes, parens
     ========================================================= */
  phoneInput.addEventListener('input', function () {
    this.value = this.value.replace(/[^\d\s\-().]/g, '');
  });

  /* =========================================================
     CUSTOM CODE INPUT — enforce leading + and digits
     ========================================================= */
  customCodeInput.addEventListener('input', function () {
    let v = this.value.replace(/[^\d+]/g, '');
    if (v && !v.startsWith('+')) v = '+' + v;
    this.value = v;
  });

  /* =========================================================
     VALIDATION
     ========================================================= */
  function getCountryCode() {
    if (countryCodeSelect.value === '+other') {
      return customCodeInput.value.trim();
    }
    return countryCodeSelect.value;
  }

  function validate(countryCode, phone) {
    if (countryCodeSelect.value === '+other') {
      if (!countryCode) {
        return 'Please enter a custom country code (e.g. +57).';
      }
      if (!/^\+\d{1,4}$/.test(countryCode)) {
        return 'The country code must start with "+" followed by 1–4 digits (e.g. +57).';
      }
    }
    if (!phone) {
      return 'Please enter a phone number.';
    }
    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 6) {
      return 'The phone number seems too short. Please verify it.';
    }
    if (digitsOnly.length > 15) {
      return 'The phone number seems too long. Please verify it.';
    }
    return null;
  }

  function showError(msg) {
    validationError.textContent = msg;
    validationError.classList.remove('hidden');
  }

  function clearError() {
    validationError.textContent = '';
    validationError.classList.add('hidden');
  }

  /* =========================================================
     LINK GENERATION
     ========================================================= */
  function buildWhatsAppUrl(countryCode, phone, message) {
    const codeDigits  = countryCode.replace(/\D/g, '');
    const phoneDigits = phone.replace(/\D/g, '');
    const fullNumber  = codeDigits + phoneDigits;
    const base        = 'https://wa.me/' + fullNumber;
    if (!message.trim()) return base;
    return base + '?text=' + encodeURIComponent(message.trim());
  }

  btnGenerate.addEventListener('click', function () {
    clearError();
    const countryCode = getCountryCode();
    const phone       = phoneInput.value.trim();
    const message     = messageInput.value;

    const errorMsg = validate(countryCode, phone);
    if (errorMsg) {
      showError(errorMsg);
      resultSection.classList.add('hidden');
      return;
    }

    const url = buildWhatsAppUrl(countryCode, phone, message);
    lastGeneratedUrl = url;

    resultLink.href        = url;
    resultLink.textContent = url;

    resultSection.classList.remove('hidden');
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  /* =========================================================
     COPY TO CLIPBOARD
     ========================================================= */
  btnCopy.addEventListener('click', function () {
    if (!lastGeneratedUrl) return;

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(lastGeneratedUrl)
        .then(showToast)
        .catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  });

  function fallbackCopy() {
    const ta = document.createElement('textarea');
    ta.value = lastGeneratedUrl;
    ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand('copy');
      showToast();
    } catch (_) {
      /* silent fail — user can copy manually from the link box */
    }
    document.body.removeChild(ta);
  }

  function showToast() {
    copyToast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      copyToast.classList.add('hidden');
    }, 2800);
  }

  /* =========================================================
     OPEN IN WHATSAPP
     ========================================================= */
  btnOpen.addEventListener('click', function () {
    if (!lastGeneratedUrl) return;
    window.open(lastGeneratedUrl, '_blank', 'noopener,noreferrer');
  });

  /* =========================================================
     CLEAR FIELDS
     ========================================================= */
  btnClear.addEventListener('click', function () {
    phoneInput.value         = '';
    messageInput.value       = '';
    customCodeInput.value    = '';
    charCountEl.textContent  = '0';
    countryCodeSelect.value  = '+57';
    customCodeGroup.classList.add('hidden');
    clearError();
    resultSection.classList.add('hidden');
    lastGeneratedUrl = '';
    phoneInput.focus();
  });

  /* =========================================================
     KEYBOARD SHORTCUT — Enter on phone/country triggers generate
     ========================================================= */
  [phoneInput, customCodeInput].forEach(function (el) {
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') btnGenerate.click();
    });
  });

})();

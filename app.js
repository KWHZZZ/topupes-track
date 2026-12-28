(function () {
  // Update API_BASE to your deployed Cloudflare Worker domain if different
  const API_BASE = window.TOPUPES_API_BASE || 'https://api.topupes.store';
  // Update SUPPORT_WA_NUMBER to your official TopUpes WhatsApp Business number (digits only)
  const SUPPORT_WA_NUMBER = window.TOPUPES_SUPPORT_WA || '97459976456';

  const CHECKLIST_KEYS = [
    'email_changed',
    'password_changed',
    'two_fa_enabled',
    'sessions_logged_out'
  ];

  const I18N = {
    ar: {
      loading: 'جاري تحميل بيانات الضمان...',
      invalidTitle: 'تعذر فتح رابط الطلب',
      missingToken: 'رابط المتابعة غير مكتمل أو مفقود. يرجى فتح الرابط المرسل لك عبر واتساب.',
      notFound: 'لم نتمكن من العثور على هذا الطلب. تأكد من الرابط أو تواصل مع دعم topupes.store.',
      netErr: 'تعذر الاتصال بالخادم حالياً. يرجى المحاولة مرة أخرى.',
      orderPrefix: 'الطلب #',
      heroTitle: (h) => `مؤقت الضمان وتأمين الحساب (${h} ساعة)`,
      hours: 'ساعة',
      mins: 'دقيقة',
      secs: 'ثانية',
      pillActive: (h) => `الضمان نشط · متبقي ${h} ساعة`,
      pillActiveMins: (m) => `الضمان نشط · متبقي ${m} دقيقة`,
      pillExpired: 'انتهت فترة الضمان — يرجى تأمين حسابك فوراً',
      pillSecured: 'تم تأمين الحساب وتوثيق الضمان',
      heroSubActive: 'أكمل خطوات التأمين الأربع لتثبيت ضمانك وحماية حسابك',
      heroSubExpired: 'انتهى وقت الـ 72 ساعة، يرجى تغيير بياناتك الآن وتأكيد التأمين',
      heroSubSecured: 'تم حفظ إثبات تأمين الحساب بنجاح',
      checklistHeading: 'قائمة تأمين الحساب',
      saving: 'جاري الحفظ...',
      saved: 'تم الحفظ',
      progress: (done) => `تم إكمال ${done} من 4 خطوات (${done * 25}%)`,
      stepDone: 'مكتمل ومؤكد',
      stepPending: 'مطلوب التنفيذ',
      notice: 'مهم: أكمل جميع الخطوات الأربع لتأمين حسابك بشكل دائم وتوثيق الضمان وفتح كود خصم الولاء (إن وجد).',
      confirmBtn: 'تأكيد تأمين الحساب وتثبيت الضمان',
      confirming: 'جاري التأكيد...',
      securedTitle: 'تم توثيق تأمين حسابك بنجاح',
      securedAt: (dt) => `وقت التوثيق: ${dt}`,
      loyaltyLabel: 'هدية الولاء — كود الخصم الخاص بك:',
      copyCode: 'نسخ الكود',
      copied: 'تم نسخ الكود بنجاح',
      supportLink: 'تحتاج مساعدة؟ تواصل مع الدعم عبر واتساب',
      disputedTitle: 'هذا الطلب قيد المراجعة / النزاع',
      disputedText: 'تم إيقاف تعديل قائمة التحقق مؤقتاً. يرجى التواصل مع دعم topupes.store عبر واتساب.',
      serviceTypes: {
        gaming_account: 'حساب ألعاب',
        streaming: 'اشتراك بث',
        username: 'حساب / يوزر',
        smm: 'خدمات تواصل',
        other: 'خدمة رقمية'
      },
      stepsByType: {
        gaming_account: {
          email_changed: 'تغيير البريد الأساسي وربط بياناتك الشخصية بالحساب',
          password_changed: 'تحديث كلمة مرور الحساب إلى كلمة قوية وفريدة',
          two_fa_enabled: 'تفعيل التحقق بخطوتين (2FA) وتأمين رموز الاسترداد',
          sessions_logged_out: 'تسجيل الخروج من جميع الأجهزة والجلسات السابقة'
        },
        streaming: {
          email_changed: 'تحديث البريد الإلكتروني وبيانات الملف الشخصي',
          password_changed: 'تغيير كلمة مرور الاشتراك إلى كلمة جديدة خاصة بك',
          two_fa_enabled: 'تفعيل التحقق بخطوتين / رمز PIN للحماية الإضافية',
          sessions_logged_out: 'إزالة وتسجيل الخروج من جميع الأجهزة المتصلة سابقاً'
        },
        username: {
          email_changed: 'ربط اليوزر ببريدك الإلكتروني ورقم جوالك الشخصي',
          password_changed: 'تعيين كلمة مرور جديدة وقوية للحساب',
          two_fa_enabled: 'تفعيل المصادقة الثنائية (2FA) لحماية اليوزر',
          sessions_logged_out: 'إنهاء جميع الجلسات النشطة على الأجهزة الأخرى'
        },
        default: {
          email_changed: 'تغيير البريد الإلكتروني الأساسي وربط بياناتك الشخصية',
          password_changed: 'تحديث كلمة المرور إلى كلمة مرور قوية',
          two_fa_enabled: 'تفعيل المصادقة الثنائية (2FA)',
          sessions_logged_out: 'تسجيل الخروج من جميع الأجهزة السابقة'
        }
      }
    },
    en: {
      loading: 'Loading your warranty details...',
      invalidTitle: 'Unable to Open Tracking Link',
      missingToken: 'This tracking link is incomplete or missing. Please open the link sent via WhatsApp.',
      notFound: 'We could not find this order. Please double-check your link or contact topupes.store support.',
      netErr: 'Could not reach the server right now. Please try again shortly.',
      orderPrefix: 'Order #',
      heroTitle: (h) => `${h}-Hour Warranty & Security Timer`,
      hours: 'HOURS',
      mins: 'MINS',
      secs: 'SECS',
      pillActive: (h) => `Warranty Active · ${h}h Remaining`,
      pillActiveMins: (m) => `Warranty Active · ${m}m Remaining`,
      pillExpired: 'Warranty Period Elapsed — Secure Account Now',
      pillSecured: 'Account Secured & Verified',
      heroSubActive: 'Verify account changes to lock in your warranty',
      heroSubExpired: 'The 72-hour window has ended. Update your credentials & confirm below',
      heroSubSecured: 'Your security confirmation has been permanently recorded',
      checklistHeading: 'Security Checklist',
      saving: 'Saving...',
      saved: 'Saved',
      progress: (done) => `${done} of 4 Steps Completed (${done * 25}%)`,
      stepDone: 'Completed & Verified',
      stepPending: 'Action Required',
      notice: 'Important: Complete all 4 steps to permanently secure your warranty and unlock your loyalty reward discount (if available).',
      confirmBtn: 'Confirm Account Secured & Lock Warranty',
      confirming: 'Confirming...',
      securedTitle: 'Account Security Verified',
      securedAt: (dt) => `Verified on ${dt}`,
      loyaltyLabel: 'Your Loyalty Discount Code:',
      copyCode: 'Copy Code',
      copied: 'Discount code copied!',
      supportLink: 'Need help? Chat with Support on WhatsApp',
      disputedTitle: 'Order Under Review / Disputed',
      disputedText: 'Checklist updates are locked while this order is under review. Please contact topupes.store support.',
      serviceTypes: {
        gaming_account: 'Gaming Account',
        streaming: 'Streaming Subscription',
        username: 'Username Account',
        smm: 'Social Media Service',
        other: 'Digital Service'
      },
      stepsByType: {
        gaming_account: {
          email_changed: 'Change Primary Email & Bind Personal Details',
          password_changed: 'Update Password to a Strong Passphrase',
          two_fa_enabled: 'Enable 2-Factor Authentication (2FA)',
          sessions_logged_out: 'Log Out of All Previous Devices & Consoles'
        },
        streaming: {
          email_changed: 'Update Primary Email & Personal Account Info',
          password_changed: 'Update Subscription Password to a Strong Passphrase',
          two_fa_enabled: 'Enable 2-Factor Authentication (2FA) / Profile PIN',
          sessions_logged_out: 'Sign Out of All Previously Connected Devices'
        },
        username: {
          email_changed: 'Bind Your Personal Email & Phone to the Account',
          password_changed: 'Update Password to a Strong Passphrase',
          two_fa_enabled: 'Enable 2-Factor Authentication (2FA)',
          sessions_logged_out: 'Log Out of All Previous Sessions & Devices'
        },
        default: {
          email_changed: 'Change Primary Email & Bind Personal Details',
          password_changed: 'Update Password to a Strong Passphrase',
          two_fa_enabled: 'Enable 2-Factor Authentication (2FA)',
          sessions_logged_out: 'Log Out of All Previous Devices'
        }
      }
    }
  };

  const state = {
    token: '',
    lang: 'ar',
    order: null,
    clockOffset: 0,
    busy: false
  };

  const $ = (id) => document.getElementById(id);

  function t() {
    return I18N[state.lang] || I18N.ar;
  }

  function showToast(msg) {
    const el = $('portalToast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  function nowSynced() {
    return Math.floor(Date.now() / 1000) + state.clockOffset;
  }

  function formatDate(sec) {
    if (!sec) return '';
    try {
      return new Date(sec * 1000).toLocaleString(state.lang === 'ar' ? 'ar-QA' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return new Date(sec * 1000).toISOString();
    }
  }

  function applyDirection() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    $('langArBtn').classList.toggle('active', state.lang === 'ar');
    $('langEnBtn').classList.toggle('active', state.lang === 'en');
    $('supportLinkText').textContent = t().supportLink;

    const supportUrl = SUPPORT_WA_NUMBER
      ? 'https://wa.me/' + encodeURIComponent(SUPPORT_WA_NUMBER) + '?text=' +
        encodeURIComponent(
          state.order
            ? (state.lang === 'ar'
                ? 'مرحباً دعم topupes.store، أحتاج مساعدة بخصوص الطلب ' + state.order.order_ref
                : 'Hello topupes.store support, I need help with order ' + state.order.order_ref)
            : 'Hello topupes.store support'
        )
      : 'https://topupes.store';
    $('supportWaLink').setAttribute('href', supportUrl);
  }

  function showError(msg) {
    $('loadingCard').classList.add('hidden');
    $('orderContent').classList.add('hidden');
    $('errorCard').classList.remove('hidden');
    $('errorTitle').textContent = t().invalidTitle;
    $('errorDesc').textContent = msg;
    $('orderRefBadge').textContent = 'topupes.store';
  }

  function updateCountdown() {
    if (!state.order) return;
    const o = state.order;
    const dict = t();
    const isSecured = Boolean(o.secured_at) || o.status === 'secured' || o.status === 'closed';
    const rem = Math.max(0, o.warranty_expires_at - nowSynced());

    const hrs = Math.floor(rem / 3600);
    const mins = Math.floor((rem % 3600) / 60);
    const secs = rem % 60;

    $('tHours').textContent = String(hrs).padStart(2, '0');
    $('tMins').textContent = String(mins).padStart(2, '0');
    $('tSecs').textContent = String(secs).padStart(2, '0');
    $('lblHours').textContent = dict.hours;
    $('lblMins').textContent = dict.mins;
    $('lblSecs').textContent = dict.secs;

    const heroCard = $('heroCard');
    const pill = $('heroPill');
    pill.className = 'hero-pill';
    heroCard.classList.remove('is-expired');

    if (isSecured) {
      pill.classList.add('pill-secured');
      $('heroPillText').textContent = dict.pillSecured;
      $('heroSub').textContent = dict.heroSubSecured;
    } else if (rem > 0) {
      $('heroPillText').textContent = hrs >= 1 ? dict.pillActive(hrs) : dict.pillActiveMins(Math.max(1, mins));
      $('heroSub').textContent = dict.heroSubActive;
    } else {
      heroCard.classList.add('is-expired');
      pill.classList.add('pill-expired');
      $('heroPillText').textContent = dict.pillExpired;
      $('heroSub').textContent = dict.heroSubExpired;
    }
  }

  function renderOrder() {
    const o = state.order;
    if (!o) return;
    const dict = t();
    applyDirection();

    $('loadingCard').classList.add('hidden');
    $('errorCard').classList.add('hidden');
    $('orderContent').classList.remove('hidden');

    $('orderRefBadge').textContent = dict.orderPrefix + o.order_ref;
    $('heroTitle').textContent = dict.heroTitle(o.warranty_hours || 72);
    $('serviceTypeLabel').textContent = dict.serviceTypes[o.service_type] || dict.serviceTypes.other;
    $('serviceTitleText').textContent = o.service_title;
    $('checklistHeading').textContent = dict.checklistHeading;
    $('noticeText').textContent = dict.notice;

    const isSecured = Boolean(o.secured_at) || o.status === 'secured' || o.status === 'closed';
    const isDisputed = o.status === 'disputed';
    const locked = isSecured || isDisputed;

    $('disputedBox').classList.toggle('hidden', !isDisputed);
    if (isDisputed) {
      $('disputedTitle').textContent = dict.disputedTitle;
      $('disputedText').textContent = dict.disputedText;
    }

    const doneCount = CHECKLIST_KEYS.filter((k) => Boolean(o.checklist[k])).length;
    const fill = $('checklistBarFill');
    fill.style.width = doneCount * 25 + '%';
    fill.classList.toggle('complete', doneCount === 4);
    $('checklistSummary').textContent = dict.progress(doneCount);

    const stepLabels = dict.stepsByType[o.service_type] || dict.stepsByType.default;
    const list = $('checklistCard');
    list.textContent = '';

    for (const key of CHECKLIST_KEYS) {
      const checked = Boolean(o.checklist[key]);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'check-item' + (checked ? ' checked' : '');
      btn.setAttribute('role', 'checkbox');
      btn.setAttribute('aria-checked', checked ? 'true' : 'false');
      btn.disabled = locked;

      const circle = document.createElement('span');
      circle.className = 'check-circle';
      circle.setAttribute('aria-hidden', 'true');
      circle.textContent = checked ? '✓' : '';

      const textWrap = document.createElement('span');
      textWrap.className = 'check-text';

      const lbl = document.createElement('span');
      lbl.className = 'check-label';
      lbl.textContent = stepLabels[key];

      const sub = document.createElement('span');
      sub.className = 'check-status';
      sub.textContent = checked ? dict.stepDone : dict.stepPending;

      textWrap.append(lbl, sub);
      btn.append(circle, textWrap);

      if (!locked) {
        btn.addEventListener('click', () => toggleChecklistItem(key, !checked));
      }
      list.appendChild(btn);
    }

    // Confirm vs Secured UI
    $('noticeBox').classList.toggle('hidden', isSecured || isDisputed);
    $('confirmBtn').classList.toggle('hidden', isSecured);
    $('confirmBtn').disabled = locked || doneCount < 4 || state.busy;
    $('confirmBtnText').textContent = state.busy ? dict.confirming : dict.confirmBtn;

    $('securedCard').classList.toggle('hidden', !isSecured);
    if (isSecured) {
      $('securedTitle').textContent = dict.securedTitle;
      $('securedTimestamp').textContent = o.secured_at ? dict.securedAt(formatDate(o.secured_at)) : '';
      const hasLoyalty = Boolean(o.loyalty_code);
      $('loyaltyWrap').classList.toggle('hidden', !hasLoyalty);
      if (hasLoyalty) {
        $('loyaltyLabel').textContent = dict.loyaltyLabel;
        $('loyaltyCodeText').textContent = o.loyalty_code;
        $('copyLoyaltyBtn').textContent = dict.copyCode;
      }
    }

    updateCountdown();
  }

  async function toggleChecklistItem(key, nextValue) {
    if (!state.order || state.busy) return;
    const prev = state.order.checklist[key];
    state.order.checklist[key] = nextValue;
    renderOrder();

    const pill = $('checklistSaving');
    pill.textContent = t().saving;
    pill.classList.remove('hidden');

    try {
      const res = await fetch(
        API_BASE + '/api/public/order/checklist?t=' + encodeURIComponent(state.token),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ [key]: nextValue })
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || t().netErr);
      }
      state.order.checklist = data.checklist || state.order.checklist;
      if (data.server_now) {
        state.clockOffset = data.server_now - Math.floor(Date.now() / 1000);
      }
      pill.textContent = t().saved;
      setTimeout(() => pill.classList.add('hidden'), 1000);
      renderOrder();
    } catch (err) {
      state.order.checklist[key] = prev;
      pill.classList.add('hidden');
      renderOrder();
      showToast(err.message);
    }
  }

  async function confirmSecured() {
    if (!state.order || state.busy) return;
    state.busy = true;
    renderOrder();

    try {
      const res = await fetch(
        API_BASE + '/api/public/order/confirm?t=' + encodeURIComponent(state.token),
        { method: 'POST' }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || t().netErr);
      }
      state.order.status = 'secured';
      state.order.secured_at = data.secured_at;
      if (data.loyalty_code) {
        state.order.loyalty_code = data.loyalty_code;
      }
      showToast(t().securedTitle);
    } catch (err) {
      showToast(err.message);
    } finally {
      state.busy = false;
      renderOrder();
    }
  }

  async function init() {
    const params = new URLSearchParams(window.location.search);
    const token = (params.get('t') || '').trim();
    state.token = token;
    applyDirection();

    if (!token || token.length < 32 || !/^[A-Za-z0-9_-]+$/.test(token)) {
      showError(t().missingToken);
      return;
    }

    $('loadingText').textContent = t().loading;

    try {
      const res = await fetch(API_BASE + '/api/public/order?t=' + encodeURIComponent(token));
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showError(res.status === 404 ? t().notFound : (data.error || t().netErr));
        return;
      }
      state.order = data;
      state.lang = data.lang === 'en' ? 'en' : 'ar';
      if (data.server_now) {
        state.clockOffset = data.server_now - Math.floor(Date.now() / 1000);
      }
      renderOrder();
      setInterval(updateCountdown, 1000);
    } catch {
      showError(t().netErr);
    }
  }

  $('langArBtn').addEventListener('click', () => {
    state.lang = 'ar';
    if (state.order) renderOrder();
    else {
      applyDirection();
      $('errorTitle').textContent = t().invalidTitle;
    }
  });

  $('langEnBtn').addEventListener('click', () => {
    state.lang = 'en';
    if (state.order) renderOrder();
    else {
      applyDirection();
      $('errorTitle').textContent = t().invalidTitle;
    }
  });

  $('confirmBtn').addEventListener('click', confirmSecured);

  $('copyLoyaltyBtn').addEventListener('click', async () => {
    if (!state.order || !state.order.loyalty_code) return;
    try {
      await navigator.clipboard.writeText(state.order.loyalty_code);
      showToast(t().copied);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = state.order.loyalty_code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(t().copied);
    }
  });

  init();
})();

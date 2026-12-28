(function () {
  // Update API_BASE to your deployed Cloudflare Worker domain if different
  const API_BASE = window.TOPUPES_API_BASE || 'https://api.topupes.store';
  // Update SUPPORT_WA_NUMBER to your official TopUpEs WhatsApp Business number (digits only)
  const SUPPORT_WA_NUMBER = window.TOPUPES_SUPPORT_WA || '97459976456';
  const THEME_STORAGE_KEY = 'topup_portal_theme';
  const RING_CIRCUMFERENCE = 289;

  const CHECKLIST_KEYS = [
    'email_changed',
    'password_changed',
    'two_fa_enabled',
    'sessions_logged_out'
  ];

  const I18N = {
    ar: {
      loading: 'جاري تحميل البيانات...',
      invalidTitle: 'تعذر فتح الرابط',
      missingToken: 'الرابط غير مكتمل أو مفقود. يرجى فتح الرابط المرسل لك عبر واتساب.',
      notFound: 'لم نتمكن من العثور على هذا السجل أو تم تجديد الرابط. تواصل مع دعم topupes.store.',
      netErr: 'تعذر الاتصال بالخادم حالياً. يرجى المحاولة مرة أخرى.',
      orderPrefix: 'الطلب #',
      hubHeaderBadge: 'ملف الولاء والضمان',
      themeToDark: 'التبديل إلى الوضع الداكن',
      themeToLight: 'التبديل إلى الوضع الفاتح',
      tabWarranty: 'الضمان وتأمين الحساب',
      tabLoyalty: 'نقاطي والولاء',
      ptsUnit: 'نقطة',
      qarUnit: 'ر.ق',
      heroTitle: (h) => `مؤقت الضمان وتأمين الحساب (${h} ساعة)`,
      ringTotal: (h) => `${h} س`,
      ringSecured: 'مؤمّن',
      ringExpired: 'منتهي',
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
      earlyBirdPrompt: (pts, hLeft) => `مكافأة التأمين السريع: أكمل الخطوات الأربع وأكّد التأمين خلال ${hLeft} ساعة لتربح +${pts} نقطة إضافية فوراً!`,
      earlyBirdWon: (pts) => `⚡ مبروك! حصلت على +${pts} نقطة مكافأة التأمين السريع خلال 24 ساعة`,
      checklistHeading: 'قائمة تأمين الحساب',
      saving: 'جاري الحفظ...',
      saved: 'تم الحفظ',
      progress: (done) => `تم إكمال ${done} من 4 خطوات (${done * 25}%)`,
      stepDone: 'مكتمل ومؤكد',
      stepPending: 'مطلوب التنفيذ',
      notice: 'مهم: أكمل جميع الخطوات الأربع لتأمين حسابك بشكل دائم وتوثيق الضمان.',
      confirmBtn: 'تأكيد تأمين الحساب وتثبيت الضمان',
      confirming: 'جاري التأكيد...',
      securedTitle: 'تم توثيق تأمين حسابك بنجاح',
      securedAt: (dt) => `وقت التوثيق: ${dt}`,
      loyaltyLabel: 'هدية الولاء — كود الخصم الخاص بك:',
      copyCode: 'نسخ الكود',
      copied: 'تم النسخ بنجاح',
      printCertBtn: 'شهادة التوثيق الرسمية (PDF)',
      openHubBtn: 'عرض ملفي الدائم وكل طلباتي ونقاطي ←',
      supportLink: 'تحتاج مساعدة؟ تواصل مع الدعم عبر واتساب',
      disputedTitle: 'هذا الطلب قيد المراجعة / النزاع',
      disputedText: 'تم إيقاف تعديل قائمة التحقق مؤقتاً. يرجى التواصل مع دعم topupes.store عبر واتساب.',
      // Loyalty & Hub
      teaserHeading: 'رصيد نقاط الولاء',
      teaserCta: 'عرض التفاصيل ←',
      teaserEarned: (p) => `+${p} نقطة من هذا الطلب`,
      loyHeroLabel: 'إجمالي رصيد نقاطك',
      loyHeroQar: (q) => `(${q} ر.ق)`,
      loyOrderEarned: (p) => `كسبت +${p} نقطة من هذا الطلب`,
      loyRule: (rate) => `فئتك تمنحك ${rate} نقطة لكل 50 ر.ق · كل 100 نقطة = 2.00 ر.ق خصم`,
      loyRedeemTitle: (q) => `لديك رصيد جاهز للاستبدال بقيمة ${q} ر.ق!`,
      loyRedeemDesc: (p, q) => `يمكنك استبدال ${p} نقطة الآن كخصم فوري بقيمة ${q} ر.ق على طلبك القادم.`,
      loyRedeemWaBtn: 'استبدال نقاطي عبر واتساب',
      loyRedeemWaMsg: (ref, pts, qar) => `مرحباً دعم TopUpEs، أرغب في استبدال ${pts} نقطة (خصم ${qar} ر.ق) في طلبي القادم.${ref ? ' مرجع: ' + ref : ''}`,
      loyMilestoneFirst: 'التقدم نحو أول مكافأة (100 نقطة = 2 ر.ق)',
      loyMilestoneNext: 'التقدم نحو الـ 100 نقطة التالية (+2 ر.ق)',
      loyMilestoneSubLeft: (left) => `باقي ${left} نقطة للوصول إلى المكافأة القادمة (2.00 ر.ق)`,
      loyHistoryTitle: 'سجل حركات النقاط',
      loyHistoryEmpty: 'لا توجد حركات نقاط مسجلة بعد.',
      // Hub specific
      hubGuestName: 'عميل TopUpEs المميز',
      hubTierLabel: (lbl) => `فئة ${lbl}`,
      hubTierNext: (pts, nextLbl) => `باقي ${pts} نقطة للترقية إلى الفئة ${nextLbl}`,
      hubTierMax: 'أنت في أعلى فئة VIP (ذهبي — 40 نقطة لكل 50 ر.ق)',
      hubRefTitle: 'ادعُ صديقك واربح نقاط',
      hubRefCount: (n) => `${n} دعوات ناجحة`,
      hubRefDesc: 'شارك كودك مع أصدقائك: عند أول طلب لصديقك بقيمة 50 ر.ق أو أكثر، تربح أنت +30 نقطة ويربح صديقك +20 نقطة تلقائياً!',
      hubCopyBtn: 'نسخ الكود',
      hubShareWaBtn: 'مشاركة واتساب',
      hubShareWaMsg: (code) => `جرب متجر TopUpEs واستخدم كود الدعوة الخاص بي (${code}) عند طلبك (50 ر.ق أو أكثر) لتحصل على +20 نقطة ولاء مجانية فوراً! https://topupes.store`,
      hubOrdersTitle: 'أرشيف الطلبات والضمانات',
      hubOrdersCount: (n) => `${n} طلبات`,
      hubOrdersEmpty: 'لا توجد طلبات مرتبطة بهذا الملف بعد.',
      hubActivePill: (tStr) => `نشط · متبقي ${tStr}`,
      hubOpenChecklistBtn: 'فتح قائمة التأمين والضمان',
      hubSecuredPill: 'مؤمّن وموثّق',
      hubExpiredPill: 'منتهي الضمان',
      hubBalanceAfter: (b) => `الرصيد بعد الحركة: ${b} نقطة`,
      hubLoadMore: 'عرض المزيد من الحركات',
      // Certificate
      certTitle: 'شهادة توثيق الضمان وتأمين الحساب',
      certVerified: 'موثّق رقمياً ✓',
      certPrintAction: 'طباعة / حفظ كملف PDF',
      certCloseAction: 'إغلاق',
      certHashLabel: 'بصمة التوثيق الرقمية (SHA-256 Verification Hash):',
      certFields: {
        orderRef: 'رقم الطلب',
        product: 'الخدمة / المنتج',
        amount: 'قيمة الطلب',
        delivered: 'تاريخ التسليم',
        confirmed: 'وقت تأكيد التأمين',
        earlyBird: 'مكافأة التأمين السريع'
      },
      ledgerTypes: {
        order: 'نقاط مكتسبة من طلب',
        purchase: 'عملية شراء مباشر',
        early_bird: 'مكافأة التأمين السريع (24س)',
        referral_referrer: 'مكافأة دعوة صديق (+30)',
        referral_referee: 'هدية كود دعوة (+20)',
        earn: 'اكتساب نقاط',
        redeem: 'استبدال نقاط بخصم',
        adjust: 'تعديل رصيد النقاط',
        revoke: 'تعديل/إلغاء طلب'
      },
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
      loading: 'Loading your details...',
      invalidTitle: 'Unable to Open Link',
      missingToken: 'This link is incomplete or missing. Please open the link sent via WhatsApp.',
      notFound: 'Record not found or link was regenerated. Please contact topupes.store support.',
      netErr: 'Could not reach the server right now. Please try again shortly.',
      orderPrefix: 'Order #',
      hubHeaderBadge: 'Customer Loyalty Hub',
      themeToDark: 'Switch to dark mode',
      themeToLight: 'Switch to light mode',
      tabWarranty: 'Warranty & Security',
      tabLoyalty: 'My Loyalty',
      ptsUnit: 'pts',
      qarUnit: 'QAR',
      heroTitle: (h) => `${h}-Hour Warranty & Security Timer`,
      ringTotal: (h) => `${h}h`,
      ringSecured: 'Secured',
      ringExpired: 'Ended',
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
      earlyBirdPrompt: (pts, hLeft) => `Fast-Security Bonus: Complete & confirm all 4 steps within ${hLeft}h to earn +${pts} bonus points!`,
      earlyBirdWon: (pts) => `⚡ Bonus Unlocked! You earned +${pts} Early-Bird fast security points`,
      checklistHeading: 'Security Checklist',
      saving: 'Saving...',
      saved: 'Saved',
      progress: (done) => `${done} of 4 Steps Completed (${done * 25}%)`,
      stepDone: 'Completed & Verified',
      stepPending: 'Action Required',
      notice: 'Important: Complete all 4 steps to permanently secure your warranty.',
      confirmBtn: 'Confirm Account Secured & Lock Warranty',
      confirming: 'Confirming...',
      securedTitle: 'Account Security Verified',
      securedAt: (dt) => `Verified on ${dt}`,
      loyaltyLabel: 'Your Loyalty Discount Code:',
      copyCode: 'Copy Code',
      copied: 'Copied!',
      printCertBtn: 'Verification Certificate (PDF)',
      openHubBtn: 'View My Profile, All Orders & Points →',
      supportLink: 'Need help? Chat with Support on WhatsApp',
      disputedTitle: 'Order Under Review / Disputed',
      disputedText: 'Checklist updates are locked while this order is under review. Please contact topupes.store support.',
      // Loyalty & Hub
      teaserHeading: 'Loyalty Points Balance',
      teaserCta: 'View Details →',
      teaserEarned: (p) => `+${p} pts from this order`,
      loyHeroLabel: 'Total Points Balance',
      loyHeroQar: (q) => `(${q} QAR)`,
      loyOrderEarned: (p) => `Earned +${p} pts from this purchase`,
      loyRule: (rate) => `Your tier earns ${rate} pts per 50 QAR · 100 pts = 2.00 QAR discount`,
      loyRedeemTitle: (q) => `You have ${q} QAR ready to redeem!`,
      loyRedeemDesc: (p, q) => `Redeem ${p} points now for an instant ${q} QAR discount on your next order.`,
      loyRedeemWaBtn: 'Redeem My Points on WhatsApp',
      loyRedeemWaMsg: (ref, pts, qar) => `Hello TopUpEs support, I would like to redeem ${pts} points (${qar} QAR discount) on my next purchase.${ref ? ' Ref: ' + ref : ''}`,
      loyMilestoneFirst: 'Progress to First Reward (100 pts = 2 QAR)',
      loyMilestoneNext: 'Progress to Next 100-pt Reward (+2 QAR)',
      loyMilestoneSubLeft: (left) => `${left} points left to unlock your next 2.00 QAR reward`,
      loyHistoryTitle: 'Points Ledger History',
      loyHistoryEmpty: 'No points activity yet.',
      // Hub specific
      hubGuestName: 'TopUpEs Valued Customer',
      hubTierLabel: (lbl) => `${lbl} Tier`,
      hubTierNext: (pts, nextLbl) => `${pts} lifetime pts left to unlock ${nextLbl} Tier`,
      hubTierMax: 'Top VIP Tier Unlocked (Gold — 40 pts per 50 QAR)',
      hubRefTitle: 'Invite a Friend & Earn Points',
      hubRefCount: (n) => `${n} Referrals`,
      hubRefDesc: 'Share your referral code: on your friend’s first order of 50 QAR or more, you earn +30 pts and your friend gets +20 bonus pts!',
      hubCopyBtn: 'Copy Code',
      hubShareWaBtn: 'Share via WhatsApp',
      hubShareWaMsg: (code) => `Shop at TopUpEs and mention my referral code (${code}) on your first order (50 QAR+) to get +20 bonus loyalty points! https://topupes.store`,
      hubOrdersTitle: 'Orders & Warranties Archive',
      hubOrdersCount: (n) => `${n} orders`,
      hubOrdersEmpty: 'No orders linked to this profile yet.',
      hubActivePill: (tStr) => `Active · ${tStr} left`,
      hubOpenChecklistBtn: 'Open Warranty & Security Checklist',
      hubSecuredPill: 'Secured & Verified',
      hubExpiredPill: 'Warranty Ended',
      hubBalanceAfter: (b) => `Balance after: ${b} pts`,
      hubLoadMore: 'Load More Activity',
      // Certificate
      certTitle: 'Warranty & Account Security Certificate',
      certVerified: 'Digitally Verified ✓',
      certPrintAction: 'Print / Save as PDF',
      certCloseAction: 'Close',
      certHashLabel: 'SHA-256 Digital Verification Fingerprint:',
      certFields: {
        orderRef: 'Order Reference',
        product: 'Product / Service',
        amount: 'Order Amount',
        delivered: 'Delivered At',
        confirmed: 'Confirmed Secured At',
        earlyBird: 'Fast-Security Bonus'
      },
      ledgerTypes: {
        order: 'Order Purchase Points',
        purchase: 'Direct Purchase Points',
        early_bird: 'Early-Bird 24h Security Bonus',
        referral_referrer: 'Friend Referral Bonus (+30)',
        referral_referee: 'Referral Welcome Bonus (+20)',
        earn: 'Points Earned',
        redeem: 'Discount Redemption',
        adjust: 'Balance Adjustment',
        revoke: 'Order Adjustment'
      },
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
    mode: 'order', // 'order' (?t=) or 'hub' (?c=)
    token: '',
    lang: 'ar',
    theme: 'light',
    activeSection: 'warranty',
    order: null,
    hub: null,
    hubLedgerItems: [],
    hubLedgerNextOffset: null,
    loadingMoreLedger: false,
    clockOffset: 0,
    busy: false
  };

  const $ = (id) => document.getElementById(id);

  function t() {
    return I18N[state.lang] || I18N.ar;
  }

  // ================= THEME TOGGLE (LIGHT DEFAULT + DEEP SLATE DARK) =================
  function loadSavedTheme() {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  }

  function applyTheme(nextTheme, persist) {
    state.theme = nextTheme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', state.theme);
    const isDark = state.theme === 'dark';

    const btn = $('themeToggleBtn');
    const moon = $('themeIconMoon');
    const sun = $('themeIconSun');
    if (btn) {
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      const lbl = isDark ? t().themeToLight : t().themeToDark;
      btn.setAttribute('aria-label', lbl);
      btn.setAttribute('title', lbl);
    }
    if (moon) moon.classList.toggle('hidden', isDark);
    if (sun) sun.classList.toggle('hidden', !isDark);

    if (persist) {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, state.theme);
      } catch {
        // Ignore storage restrictions
      }
    }
  }

  function showToast(msg) {
    const el = $('portalToast');
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('is-visible'), 2500);
  }

  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(t().copied);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(t().copied);
    }
  }

  function nowSynced() {
    return Math.floor(Date.now() / 1000) + state.clockOffset;
  }

  function formatDateSec(sec) {
    if (!sec) return '—';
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

  function formatDateIso(iso) {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleString(state.lang === 'ar' ? 'ar-QA' : 'en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return String(iso);
    }
  }

  function formatHms(remSec) {
    const r = Math.max(0, Math.floor(remSec));
    const h = Math.floor(r / 3600);
    const m = Math.floor((r % 3600) / 60);
    const s = r % 60;
    return (
      String(h).padStart(2, '0') +
      ':' +
      String(m).padStart(2, '0') +
      ':' +
      String(s).padStart(2, '0')
    );
  }

  function buildSupportWaUrl(customMessage) {
    if (!SUPPORT_WA_NUMBER) return 'https://topupes.store';
    return 'https://wa.me/' + encodeURIComponent(SUPPORT_WA_NUMBER) + '?text=' + encodeURIComponent(customMessage);
  }

  function applyDirection() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    $('langArBtn').classList.toggle('active', state.lang === 'ar');
    $('langEnBtn').classList.toggle('active', state.lang === 'en');
    $('supportLinkText').textContent = t().supportLink;

    // Refresh localized theme button tooltip
    applyTheme(state.theme, false);

    let msg;
    if (state.mode === 'order' && state.order) {
      msg =
        state.lang === 'ar'
          ? 'مرحباً دعم TopUpEs، أحتاج مساعدة بخصوص الطلب ' + state.order.order_ref
          : 'Hello TopUpEs support, I need help with order ' + state.order.order_ref;
    } else if (state.mode === 'hub' && state.hub && state.hub.customer) {
      msg =
        state.lang === 'ar'
          ? 'مرحباً دعم TopUpEs، أتواصل معكم من ملفي الدائم (' + state.hub.customer.phone_masked + ')'
          : 'Hello TopUpEs support, contacting from my Loyalty Hub (' + state.hub.customer.phone_masked + ')';
    } else {
      msg = 'Hello TopUpEs support';
    }
    $('supportWaLink').setAttribute('href', buildSupportWaUrl(msg));
  }

  function showError(msg) {
    $('loadingCard').classList.add('hidden');
    $('orderContent').classList.add('hidden');
    $('hubContent').classList.add('hidden');
    $('errorCard').classList.remove('hidden');
    $('errorTitle').textContent = t().invalidTitle;
    $('errorDesc').textContent = msg;
    $('orderRefBadge').textContent = 'topupes.store';
  }

  // ================= PRINTABLE CERTIFICATE MODAL =================
  function openPrintableCertificate(orderObj) {
    const dict = t();
    $('certPrintBtn').textContent = dict.certPrintAction;
    $('certCloseBtn').textContent = dict.certCloseAction;
    $('certTitleText').textContent = dict.certTitle;
    $('certVerifiedBadge').textContent = dict.certVerified;
    $('certHashLabel').textContent = dict.certHashLabel;

    const info = $('certInfoGrid');
    info.textContent = '';
    const confirmedTs = orderObj.secured_at || orderObj.confirmed_at;
    const fields = [
      [dict.certFields.orderRef, '#' + orderObj.order_ref],
      [dict.certFields.product, orderObj.product_name || orderObj.service_title],
      [dict.certFields.amount, Number(orderObj.amount_qar || 0).toFixed(2) + ' ' + dict.qarUnit],
      [dict.certFields.delivered, formatDateSec(orderObj.delivered_at)],
      [dict.certFields.confirmed, formatDateSec(confirmedTs)],
      [
        dict.certFields.earlyBird,
        orderObj.early_bird_awarded ? '+15 ' + dict.ptsUnit : '—'
      ]
    ];

    for (const pair of fields) {
      const box = document.createElement('div');
      box.className = 'cert-info-item';
      const lbl = document.createElement('span');
      lbl.textContent = pair[0];
      const val = document.createElement('strong');
      val.textContent = pair[1];
      box.append(lbl, val);
      info.appendChild(box);
    }

    const stepsContainer = $('certChecklistRows');
    stepsContainer.textContent = '';
    const stepLabels = dict.stepsByType[orderObj.service_type] || dict.stepsByType.default;
    const chk = orderObj.checklist || {};
    for (const k of CHECKLIST_KEYS) {
      const row = document.createElement('div');
      row.className = 'cert-check-row';
      const left = document.createElement('span');
      left.textContent = '✓ ' + stepLabels[k];
      const right = document.createElement('span');
      right.className = 'badge badge-emerald';
      right.textContent = chk[k] !== false ? dict.stepDone : dict.stepPending;
      row.append(left, right);
      stepsContainer.appendChild(row);
    }

    $('certHashValue').textContent = orderObj.verification_hash || '—';
    $('certOverlay').classList.remove('hidden');
  }

  // ================= MODE 1: INDIVIDUAL ORDER (?t=) =================
  function switchPortalSection(sec) {
    state.activeSection = sec;
    const isLoy = sec === 'loyalty' && Boolean(state.order && state.order.loyalty);
    $('panelWarranty').classList.toggle('hidden', isLoy);
    $('panelLoyalty').classList.toggle('hidden', !isLoy);
    $('tabBtnWarranty').classList.toggle('active', !isLoy);
    $('tabBtnWarranty').setAttribute('aria-selected', !isLoy ? 'true' : 'false');
    $('tabBtnLoyalty').classList.toggle('active', isLoy);
    $('tabBtnLoyalty').setAttribute('aria-selected', isLoy ? 'true' : 'false');
  }

  function updateOrderCountdown() {
    if (state.mode !== 'order' || !state.order) return;
    const o = state.order;
    const dict = t();
    const now = nowSynced();
    const isSecured = Boolean(o.secured_at) || o.status === 'secured' || o.status === 'closed';
    const warrantyHours = Number(o.warranty_hours || 72);
    const totalSecs = Math.max(1, warrantyHours * 3600);
    const rem = Math.max(0, o.warranty_expires_at - now);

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
    const ring = $('countdownRingProgress');
    const ringPct = $('countdownRingPercent');
    const ringSub = $('countdownRingSub');

    heroCard.classList.remove('is-expired', 'is-secured');
    pill.className = 'badge';
    if (ring) {
      ring.classList.remove('is-warning', 'is-urgent', 'is-secured');
    }

    if (isSecured) {
      heroCard.classList.add('is-secured');
      pill.classList.add('badge-emerald');
      $('heroPillText').textContent = dict.pillSecured;
      $('heroSub').textContent = dict.heroSubSecured;
      if (ring) {
        ring.classList.add('is-secured');
        ring.style.strokeDashoffset = '0';
      }
      if (ringPct) ringPct.textContent = '✓';
      if (ringSub) ringSub.textContent = dict.ringSecured;
    } else if (rem > 0) {
      const ratio = Math.max(0, Math.min(1, rem / totalSecs));
      const pctNum = Math.max(1, Math.round(ratio * 100));
      const offset = RING_CIRCUMFERENCE * (1 - ratio);

      if (rem <= 6 * 3600) {
        pill.classList.add('badge-danger');
        if (ring) ring.classList.add('is-urgent');
      } else if (rem <= 24 * 3600) {
        pill.classList.add('badge-amber');
        if (ring) ring.classList.add('is-warning');
      } else {
        pill.classList.add('badge-emerald');
      }

      if (ring) ring.style.strokeDashoffset = offset.toFixed(1);
      if (ringPct) ringPct.textContent = pctNum + '%';
      if (ringSub) ringSub.textContent = dict.ringTotal(warrantyHours);

      $('heroPillText').textContent = hrs >= 1 ? dict.pillActive(hrs) : dict.pillActiveMins(Math.max(1, mins));
      $('heroSub').textContent = dict.heroSubActive;
    } else {
      heroCard.classList.add('is-expired');
      pill.classList.add('badge-danger');
      $('heroPillText').textContent = dict.pillExpired;
      $('heroSub').textContent = dict.heroSubExpired;
      if (ring) {
        ring.classList.add('is-urgent');
        ring.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
      }
      if (ringPct) ringPct.textContent = '0%';
      if (ringSub) ringSub.textContent = dict.ringExpired;
    }

    // Early-Bird 24h eligibility banner before confirm
    const ebLeft = (o.early_bird_eligible_until || 0) - now;
    const showEbPrompt = !isSecured && o.status !== 'disputed' && ebLeft > 0 && Boolean(o.loyalty);
    $('earlyBirdCallout').classList.toggle('hidden', !showEbPrompt);
    if (showEbPrompt) {
      const hLeft = Math.max(1, Math.ceil(ebLeft / 3600));
      $('earlyBirdCalloutText').textContent = dict.earlyBirdPrompt(o.early_bird_bonus_points || 15, hLeft);
    }
  }

  function applyVipPillStyle(el, tier) {
    const key = (tier && tier.key) || 'bronze';
    const tierClass = key === 'gold' ? 'badge-gold' : key === 'silver' ? 'badge-silver' : 'badge-bronze';
    el.className = 'badge ' + tierClass;
    const lbl = state.lang === 'ar' ? (tier?.label_ar || 'برونزي') : (tier?.label_en || 'Bronze');
    el.textContent = t().hubTierLabel(lbl);
  }

  function renderOrderLoyaltySection() {
    const o = state.order;
    const loy = o && o.loyalty;
    const dict = t();

    const hubUrl = o.hub_url || (loy && loy.hub_url) || null;
    $('openHubBtn').classList.toggle('hidden', !hubUrl);
    $('loyOpenHubBtn').classList.toggle('hidden', !hubUrl);
    if (hubUrl) {
      $('openHubBtn').setAttribute('href', hubUrl);
      $('openHubBtnText').textContent = dict.openHubBtn;
      $('loyOpenHubBtn').setAttribute('href', hubUrl);
      $('loyOpenHubText').textContent = dict.openHubBtn;
    }

    if (!loy) {
      $('portalTabs').classList.add('hidden');
      $('loyaltyTeaserBtn').classList.add('hidden');
      switchPortalSection('warranty');
      return;
    }

    const bal = Number(loy.total_points_balance || 0);
    const balQar = Number(loy.balance_value_qar || 0).toFixed(2);
    const earned = Number(loy.points_earned_this_order || 0) + (o.early_bird_awarded ? (o.early_bird_bonus_points || 15) : 0);
    const redeemPts = Number(loy.redeemable_points || Math.floor(bal / 100) * 100);
    const redeemQar = Number(loy.redeemable_qar || ((redeemPts / 100) * 2)).toFixed(2);
    const leftToNext = bal < 100 ? (100 - bal) : Number(loy.points_to_next_tier || (100 - (bal % 100)));
    const progressPct = bal < 100 ? Math.min(100, bal) : (bal % 100);
    const tier = loy.tier || o.tier || { key: 'bronze', label_ar: 'برونزي', label_en: 'Bronze', points_per_50_qar: 30 };

    $('portalTabs').classList.remove('hidden');
    $('tabBtnWarranty').textContent = dict.tabWarranty;
    $('tabLoyaltyLabel').textContent = dict.tabLoyalty;
    $('tabLoyaltyBadge').textContent = bal + ' ' + dict.ptsUnit;

    $('loyaltyTeaserBtn').classList.remove('hidden');
    $('teaserHeading').textContent = dict.teaserHeading;
    $('teaserEarnedBadge').classList.toggle('hidden', earned <= 0);
    if (earned > 0) $('teaserEarnedBadge').textContent = dict.teaserEarned(earned);
    $('teaserBalance').textContent = bal + ' ' + dict.ptsUnit + ' (' + balQar + ' ' + dict.qarUnit + ')';
    $('teaserArrow').textContent = dict.teaserCta;
    $('teaserBarFill').style.width = Math.max(4, progressPct) + '%';
    $('teaserBarFill').classList.toggle('is-emerald', bal >= 100);
    $('teaserSub').textContent = bal >= 100 ? dict.loyRedeemTitle(redeemQar) : dict.loyMilestoneSubLeft(leftToNext);

    $('loyHeroLabel').textContent = dict.loyHeroLabel;
    applyVipPillStyle($('loyTierPill'), tier);
    $('loyHeroBalance').textContent = bal + ' ' + dict.ptsUnit;
    $('loyHeroQar').textContent = dict.loyHeroQar(balQar);
    $('loyOrderEarnedPill').classList.toggle('hidden', earned <= 0);
    if (earned > 0) $('loyOrderEarnedPill').textContent = dict.loyOrderEarned(earned);
    $('loyRuleText').textContent = dict.loyRule(tier.points_per_50_qar || 30);

    const canRedeem = redeemPts >= 100;
    $('loyRedeemReadyCard').classList.toggle('hidden', !canRedeem);
    if (canRedeem) {
      $('loyRedeemTitle').textContent = dict.loyRedeemTitle(redeemQar);
      $('loyRedeemDesc').textContent = dict.loyRedeemDesc(redeemPts, redeemQar);
      $('loyRedeemWaText').textContent = dict.loyRedeemWaBtn;
      $('loyRedeemWaBtn').setAttribute('href', buildSupportWaUrl(dict.loyRedeemWaMsg('#' + o.order_ref, redeemPts, redeemQar)));
    }

    $('loyMilestoneTitle').textContent = bal < 100 ? dict.loyMilestoneFirst : dict.loyMilestoneNext;
    $('loyMilestonePct').textContent = progressPct + '%';
    $('loyMilestoneFill').style.width = Math.max(2, progressPct) + '%';
    $('loyMilestoneFill').classList.toggle('is-emerald', canRedeem);
    $('loyMilestoneSub').textContent = dict.loyMilestoneSubLeft(leftToNext);

    $('loyHistoryTitle').textContent = dict.loyHistoryTitle;
    renderLedgerRows($('loyHistoryCard'), loy.recent_history || [], false);

    switchPortalSection(state.activeSection);
  }

  function renderLedgerRows(container, items, showBalanceAfter) {
    const dict = t();
    container.textContent = '';
    if (!items.length) {
      const empty = document.createElement('div');
      empty.className = 'history-empty';
      empty.textContent = dict.loyHistoryEmpty;
      container.appendChild(empty);
      return;
    }

    for (const h of items) {
      const row = document.createElement('div');
      row.className = 'ledger-row';

      const left = document.createElement('div');
      left.className = 'ledger-left';
      const title = document.createElement('strong');
      const srcKey = h.source || h.type;
      title.textContent = dict.ledgerTypes[srcKey] || dict.ledgerTypes[h.type] || h.type;
      left.appendChild(title);

      if (h.note) {
        const noteEl = document.createElement('div');
        noteEl.className = 'ledger-note';
        noteEl.textContent = h.note;
        left.appendChild(noteEl);
      }

      const dt = document.createElement('div');
      dt.className = 'ledger-date';
      let dtText = formatDateIso(h.created_at);
      if (showBalanceAfter && h.balance_after !== undefined) {
        dtText += ' · ' + dict.hubBalanceAfter(h.balance_after);
      }
      dt.textContent = dtText;
      left.appendChild(dt);

      const right = document.createElement('div');
      right.className = 'ledger-right tabular-nums ' + (h.points_delta >= 0 ? 'ledger-delta-pos' : 'ledger-delta-neg');
      const deltaSpan = document.createElement('span');
      deltaSpan.textContent = (h.points_delta > 0 ? '+' : '') + h.points_delta + ' ' + dict.ptsUnit;
      const qarSpan = document.createElement('span');
      qarSpan.className = 'ledger-qar';
      qarSpan.textContent =
        (h.points_delta < 0 && state.lang === 'ar' ? 'خصم ' : '') +
        Number(h.qar_value || 0).toFixed(2) +
        ' ' +
        dict.qarUnit;
      right.append(deltaSpan, qarSpan);

      row.append(left, right);
      container.appendChild(row);
    }
  }

  function renderOrder() {
    const o = state.order;
    if (!o) return;
    const dict = t();
    applyDirection();

    $('loadingCard').classList.add('hidden');
    $('errorCard').classList.add('hidden');
    $('hubContent').classList.add('hidden');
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
    fill.classList.toggle('is-emerald', doneCount === 4);
    $('checklistSummary').textContent = dict.progress(doneCount);

    const stepLabels = dict.stepsByType[o.service_type] || dict.stepsByType.default;
    const list = $('checklistCard');
    list.textContent = '';

    for (const key of CHECKLIST_KEYS) {
      const checked = Boolean(o.checklist[key]);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'checklist-item' + (checked ? ' is-checked' : '');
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

    $('noticeBox').classList.toggle('hidden', isSecured || isDisputed);
    $('confirmBtn').classList.toggle('hidden', isSecured);
    $('confirmBtn').disabled = locked || doneCount < 4 || state.busy;
    $('confirmBtnText').textContent = state.busy ? dict.confirming : dict.confirmBtn;

    $('securedCard').classList.toggle('hidden', !isSecured);
    if (isSecured) {
      $('securedTitle').textContent = dict.securedTitle;
      $('securedTimestamp').textContent = o.secured_at ? dict.securedAt(formatDateSec(o.secured_at)) : '';
      $('earlyBirdCelebration').classList.toggle('hidden', !o.early_bird_awarded);
      if (o.early_bird_awarded) {
        $('earlyBirdCelebration').textContent = dict.earlyBirdWon(o.early_bird_bonus_points || 15);
      }
      const hasLoyaltyCode = Boolean(o.loyalty_code);
      $('loyaltyWrap').classList.toggle('hidden', !hasLoyaltyCode);
      if (hasLoyaltyCode) {
        $('loyaltyLabel').textContent = dict.loyaltyLabel;
        $('loyaltyCodeText').textContent = o.loyalty_code;
        $('copyLoyaltyBtn').textContent = dict.copyCode;
      }
      $('orderPrintCertText').textContent = dict.printCertBtn;
    }

    updateOrderCountdown();
    renderOrderLoyaltySection();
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
      if (data.loyalty_code) state.order.loyalty_code = data.loyalty_code;
      if (data.verification_hash) state.order.verification_hash = data.verification_hash;
      if (data.early_bird_bonus_awarded) {
        state.order.early_bird_awarded = true;
        if (state.order.loyalty) {
          const ebPts = Number(data.early_bird_points || 15);
          state.order.loyalty.total_points_balance = Number(state.order.loyalty.total_points_balance || 0) + ebPts;
          state.order.loyalty.balance_value_qar = Number(((state.order.loyalty.total_points_balance / 100) * 2).toFixed(2));
        }
      }
      showToast(data.early_bird_bonus_awarded ? t().earlyBirdWon(data.early_bird_points || 15) : t().securedTitle);
    } catch (err) {
      showToast(err.message);
    } finally {
      state.busy = false;
      renderOrder();
    }
  }

  // ================= MODE 2: PERMANENT CUSTOMER HUB (?c=) =================
  function renderHub() {
    if (!state.hub) return;
    const dict = t();
    const c = state.hub.customer;
    applyDirection();

    $('loadingCard').classList.add('hidden');
    $('errorCard').classList.add('hidden');
    $('orderContent').classList.add('hidden');
    $('hubContent').classList.remove('hidden');

    $('orderRefBadge').textContent = dict.hubHeaderBadge;

    // Card 1: Digital Loyalty Card
    $('hubCustName').textContent = c.name || dict.hubGuestName;
    $('hubCustPhone').textContent = c.phone_masked;
    applyVipPillStyle($('hubVipBadge'), c.tier);

    const bal = Number(c.points_balance || 0);
    const balQar = Number(c.balance_value_qar || 0).toFixed(2);
    const redeemPts = Number(c.redeemable_points || Math.floor(bal / 100) * 100);
    const redeemQar = Number(c.redeemable_qar || ((redeemPts / 100) * 2)).toFixed(2);
    const leftMilestone = bal < 100 ? (100 - bal) : Number(c.points_to_next_milestone || (100 - (bal % 100)));
    const pct = bal < 100 ? Math.min(100, bal) : (bal % 100);

    const hubPtsEl = $('hubBalancePts');
    hubPtsEl.textContent = '';
    hubPtsEl.append(document.createTextNode(bal + ' ' + dict.ptsUnit));
    const qarInline = document.createElement('span');
    qarInline.className = 'points-qar-sub';
    qarInline.textContent = '= ' + balQar + ' ' + dict.qarUnit;
    hubPtsEl.appendChild(qarInline);

    $('hubBalanceQar').textContent = dict.loyRule(c.tier?.points_per_50_qar || 30);

    $('hubRewardFill').style.width = Math.max(4, pct) + '%';
    $('hubRewardSub').textContent =
      redeemPts >= 100
        ? dict.loyRedeemTitle(redeemQar) + ' · ' + dict.loyMilestoneSubLeft(leftMilestone)
        : dict.loyMilestoneSubLeft(leftMilestone);

    if (c.tier && c.tier.next_tier_key) {
      const nextLbl = state.lang === 'ar' ? c.tier.next_tier_label_ar : c.tier.next_tier_label_en;
      $('hubTierProgressWrap').textContent = dict.hubTierNext(c.tier.points_to_next_tier, nextLbl);
    } else {
      $('hubTierProgressWrap').textContent = dict.hubTierMax;
    }

    $('hubRedeemWaBtn').classList.toggle('hidden', redeemPts < 100);
    if (redeemPts >= 100) {
      $('hubRedeemWaText').textContent = dict.loyRedeemWaBtn + ' (' + redeemQar + ' ' + dict.qarUnit + ')';
      $('hubRedeemWaBtn').setAttribute('href', buildSupportWaUrl(dict.loyRedeemWaMsg(c.phone_masked, redeemPts, redeemQar)));
    }

    // Card 2: Referral Card
    $('hubRefTitle').textContent = dict.hubRefTitle;
    $('hubRefCountBadge').textContent = dict.hubRefCount(c.referral_count || 0);
    $('hubRefDesc').textContent = dict.hubRefDesc;
    $('hubRefCodeText').textContent = c.referral_code || '—';
    $('hubCopyRefBtn').textContent = dict.hubCopyBtn;
    $('hubShareRefWaBtn').textContent = dict.hubShareWaBtn;
    $('hubShareRefWaBtn').setAttribute(
      'href',
      'https://wa.me/?text=' + encodeURIComponent(dict.hubShareWaMsg(c.referral_code || ''))
    );

    // Card 3: Active & Past Orders Archive
    const activeOrders = state.hub.active_orders || [];
    const pastOrders = state.hub.past_orders || [];
    const totalOrders = activeOrders.length + pastOrders.length;
    $('hubOrdersTitle').textContent = dict.hubOrdersTitle;
    $('hubOrdersCount').textContent = dict.hubOrdersCount(totalOrders);

    const activeBox = $('hubActiveOrdersList');
    const pastBox = $('hubPastOrdersList');
    activeBox.textContent = '';
    pastBox.textContent = '';
    pastBox.classList.toggle('orders-group-gap', activeOrders.length > 0 && pastOrders.length > 0);

    if (totalOrders === 0) {
      const empty = document.createElement('div');
      empty.className = 'history-empty';
      empty.textContent = dict.hubOrdersEmpty;
      pastBox.appendChild(empty);
    } else {
      const now = nowSynced();
      for (const ao of activeOrders) {
        const card = document.createElement('div');
        card.className = 'order-row is-active-warranty';

        const main = document.createElement('div');
        main.className = 'order-row-main';

        const top = document.createElement('div');
        top.className = 'order-row-top';
        const ref = document.createElement('span');
        ref.className = 'order-ref-mono';
        ref.textContent = '#' + ao.order_ref;
        const timerPill = document.createElement('span');
        timerPill.className = 'badge badge-amber tabular-nums';
        timerPill.setAttribute('data-hub-exp', String(ao.expires_at));
        timerPill.textContent = dict.hubActivePill(formatHms(ao.expires_at - now));
        top.append(ref, timerPill);

        const title = document.createElement('div');
        title.className = 'order-row-title';
        title.textContent = ao.product_name;

        const meta = document.createElement('div');
        meta.className = 'order-row-meta tabular-nums';
        const chkSpan = document.createElement('span');
        chkSpan.textContent = (ao.checklist_completed || 0) + '/4';
        const ptsSpan = document.createElement('span');
        const ebOpen = now < (ao.early_bird_eligible_until || 0);
        ptsSpan.textContent =
          (ao.points_awarded > 0 ? '+' + ao.points_awarded + ' ' + dict.ptsUnit : '') +
          (ebOpen ? ' · ⚡ +15' : '');
        meta.append(chkSpan, ptsSpan);

        main.append(top, title, meta);
        card.appendChild(main);

        if (ao.tracking_url) {
          const act = document.createElement('div');
          act.className = 'order-row-actions';
          const a = document.createElement('a');
          a.href = ao.tracking_url;
          a.className = 'btn btn-primary btn-sm btn-full';
          a.textContent = dict.hubOpenChecklistBtn;
          act.appendChild(a);
          card.appendChild(act);
        }
        activeBox.appendChild(card);
      }

      for (const po of pastOrders) {
        const card = document.createElement('div');
        card.className = 'order-row';

        const main = document.createElement('div');
        main.className = 'order-row-main';

        const top = document.createElement('div');
        top.className = 'order-row-top';
        const ref = document.createElement('span');
        ref.className = 'order-ref-mono';
        ref.textContent = '#' + po.order_ref;
        const stPill = document.createElement('span');
        const isSec = po.status === 'secured';
        stPill.className = 'badge ' + (isSec ? 'badge-emerald' : 'badge-silver');
        stPill.textContent = isSec ? dict.hubSecuredPill : dict.hubExpiredPill;
        top.append(ref, stPill);

        const title = document.createElement('div');
        title.className = 'order-row-title';
        title.textContent = po.product_name;

        const meta = document.createElement('div');
        meta.className = 'order-row-meta tabular-nums';
        const dtSpan = document.createElement('span');
        dtSpan.textContent = formatDateSec(po.confirmed_at || po.delivered_at);
        const ptsSpan = document.createElement('span');
        const totOrderPts = Number(po.points_awarded || 0) + (po.early_bird_awarded ? 15 : 0);
        ptsSpan.textContent = totOrderPts > 0 ? '+' + totOrderPts + ' ' + dict.ptsUnit : Number(po.amount_qar || 0).toFixed(2) + ' ' + dict.qarUnit;
        meta.append(dtSpan, ptsSpan);

        main.append(top, title, meta);
        card.appendChild(main);

        const act = document.createElement('div');
        act.className = 'order-row-actions';
        if (isSec && po.verification_hash) {
          const btnCert = document.createElement('button');
          btnCert.type = 'button';
          btnCert.className = 'btn btn-secondary btn-sm';
          btnCert.textContent = dict.printCertBtn;
          btnCert.addEventListener('click', () => openPrintableCertificate(po));
          act.appendChild(btnCert);
        } else if (!isSec && po.tracking_url) {
          const a = document.createElement('a');
          a.href = po.tracking_url;
          a.className = 'btn btn-primary btn-sm';
          a.textContent = dict.hubOpenChecklistBtn;
          act.appendChild(a);
        }
        if (act.childNodes.length > 0) {
          card.appendChild(act);
        }
        pastBox.appendChild(card);
      }
    }

    // Card 4: Full Points Ledger
    $('hubLedgerTitle').textContent = dict.loyHistoryTitle;
    renderLedgerRows($('hubLedgerList'), state.hubLedgerItems, true);

    const moreBtn = $('hubLoadMoreBtn');
    moreBtn.classList.toggle('hidden', state.hubLedgerNextOffset === null);
    moreBtn.disabled = state.loadingMoreLedger;
    moreBtn.textContent = dict.hubLoadMore;
  }

  function tickHubTimers() {
    if (state.mode !== 'hub' || !state.hub) return;
    const now = nowSynced();
    const dict = t();
    document.querySelectorAll('[data-hub-exp]').forEach((el) => {
      const exp = Number(el.getAttribute('data-hub-exp') || 0);
      el.textContent = dict.hubActivePill(formatHms(exp - now));
    });
  }

  async function loadMoreHubLedger() {
    if (state.hubLedgerNextOffset === null || state.loadingMoreLedger) return;
    state.loadingMoreLedger = true;
    $('hubLoadMoreBtn').disabled = true;
    try {
      const res = await fetch(
        API_BASE +
          '/api/public/hub?c=' +
          encodeURIComponent(state.token) +
          '&ledger_offset=' +
          encodeURIComponent(state.hubLedgerNextOffset)
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || t().netErr);
      const page = data.points_ledger || {};
      state.hubLedgerItems = state.hubLedgerItems.concat(page.items || []);
      state.hubLedgerNextOffset = page.has_more ? page.next_offset : null;
      renderHub();
    } catch (err) {
      showToast(err.message);
    } finally {
      state.loadingMoreLedger = false;
      $('hubLoadMoreBtn').disabled = false;
    }
  }

  // ================= INIT & LISTENERS =================
  async function init() {
    applyTheme(loadSavedTheme(), false);

    const params = new URLSearchParams(window.location.search);
    const hubToken = (params.get('c') || '').trim();
    const orderToken = (params.get('t') || '').trim();

    applyDirection();

    if (hubToken) {
      state.mode = 'hub';
      state.token = hubToken;
      if (hubToken.length < 32 || !/^[A-Za-z0-9_-]+$/.test(hubToken)) {
        showError(t().missingToken);
        return;
      }
      $('loadingText').textContent = t().loading;
      try {
        const res = await fetch(API_BASE + '/api/public/hub?c=' + encodeURIComponent(hubToken));
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          showError(res.status === 404 ? t().notFound : (data.error || t().netErr));
          return;
        }
        state.hub = data;
        state.hubLedgerItems = (data.points_ledger && data.points_ledger.items) || [];
        state.hubLedgerNextOffset =
          data.points_ledger && data.points_ledger.has_more ? data.points_ledger.next_offset : null;
        if (data.server_now) {
          state.clockOffset = data.server_now - Math.floor(Date.now() / 1000);
        }
        renderHub();
        setInterval(tickHubTimers, 1000);
      } catch {
        showError(t().netErr);
      }
      return;
    }

    // Default Mode: Order Tracking (?t=)
    state.mode = 'order';
    state.token = orderToken;

    if (!orderToken || orderToken.length < 32 || !/^[A-Za-z0-9_-]+$/.test(orderToken)) {
      showError(t().missingToken);
      return;
    }

    $('loadingText').textContent = t().loading;

    try {
      const res = await fetch(API_BASE + '/api/public/order?t=' + encodeURIComponent(orderToken));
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
      setInterval(updateOrderCountdown, 1000);
    } catch {
      showError(t().netErr);
    }
  }

  $('themeToggleBtn').addEventListener('click', () => {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark', true);
  });

  $('langArBtn').addEventListener('click', () => {
    state.lang = 'ar';
    if (state.mode === 'hub' && state.hub) renderHub();
    else if (state.order) renderOrder();
    else {
      applyDirection();
      $('errorTitle').textContent = t().invalidTitle;
    }
  });

  $('langEnBtn').addEventListener('click', () => {
    state.lang = 'en';
    if (state.mode === 'hub' && state.hub) renderHub();
    else if (state.order) renderOrder();
    else {
      applyDirection();
      $('errorTitle').textContent = t().invalidTitle;
    }
  });

  $('tabBtnWarranty').addEventListener('click', () => switchPortalSection('warranty'));
  $('tabBtnLoyalty').addEventListener('click', () => switchPortalSection('loyalty'));
  $('loyaltyTeaserBtn').addEventListener('click', () => switchPortalSection('loyalty'));

  $('confirmBtn').addEventListener('click', confirmSecured);

  $('copyLoyaltyBtn').addEventListener('click', () => {
    if (state.order && state.order.loyalty_code) copyToClipboard(state.order.loyalty_code);
  });

  $('orderPrintCertBtn').addEventListener('click', () => {
    if (state.order) openPrintableCertificate(state.order);
  });

  $('hubCopyRefBtn').addEventListener('click', () => {
    if (state.hub && state.hub.customer && state.hub.customer.referral_code) {
      copyToClipboard(state.hub.customer.referral_code);
    }
  });

  $('hubLoadMoreBtn').addEventListener('click', loadMoreHubLedger);

  $('certCloseBtn').addEventListener('click', () => $('certOverlay').classList.add('hidden'));
  $('certOverlay').addEventListener('click', (e) => {
    if (e.target === $('certOverlay')) $('certOverlay').classList.add('hidden');
  });
  $('certPrintBtn').addEventListener('click', () => window.print());

  init();
})();

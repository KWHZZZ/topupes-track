(function () {
  // Update API_BASE to your deployed Cloudflare Worker domain if different
  const API_BASE = window.TOPUPES_API_BASE || 'https://api.topupes.store';
  // Update SUPPORT_WA_NUMBER to your official TopUpEs WhatsApp Business number (digits only)
  const SUPPORT_WA_NUMBER = window.TOPUPES_SUPPORT_WA || '97459976456';
  const THEME_STORAGE_KEY = 'topup_portal_theme';
  const RING_CIRCUMFERENCE = 289;
  const PCT_CLASSES = [
    'p-0', 'p-2', 'p-5', 'p-10', 'p-15', 'p-20', 'p-25', 'p-30', 'p-35', 'p-40',
    'p-45', 'p-50', 'p-55', 'p-60', 'p-65', 'p-70', 'p-75', 'p-80', 'p-85', 'p-90', 'p-95', 'p-100'
  ];

  const CHECKLIST_KEYS = [
    'email_changed',
    'password_changed',
    'two_fa_enabled',
    'sessions_logged_out'
  ];

  function buildPortalContextHeader() {
    try {
      const sw = (window.screen && Number(window.screen.width)) || window.innerWidth || 0;
      const sh = (window.screen && Number(window.screen.height)) || window.innerHeight || 0;
      const bw = Math.round(sw / 100) * 100;
      const bh = Math.round(sh / 100) * 100;
      const tz =
        (typeof Intl !== 'undefined' &&
          Intl.DateTimeFormat &&
          Intl.DateTimeFormat().resolvedOptions().timeZone) ||
        'UTC';
      return 'vp:' + bw + 'x' + bh + '|tz:' + String(tz).slice(0, 60);
    } catch {
      return 'vp:0x0|tz:UTC';
    }
  }

  function portalHeaders(extra) {
    return Object.assign({ 'X-Portal-Context': buildPortalContextHeader() }, extra || {});
  }

  const DEFAULT_FORMULA = {
    min_eligible_qar: 50,
    unit_qar: 50,
    points_per_unit: 30,
    points_per_redeem_unit: 100,
    min_redeem_points: 100,
    qar_per_100_points: 2,
    sar_per_100_points: 2.06,
    point_value_qar: 0.02,
    point_value_sar: 0.0206,
    sar_per_qar: 1.03,
    early_bird_bonus_points: 15,
    early_bird_window_hours: 24,
    referrer_bonus_points: 30,
    referee_bonus_points: 20,
    tiers: [
      { key: 'bronze', label_ar: 'برونزي', label_en: 'Bronze', min_points: 0, next_threshold: 500, points_per_50_qar: 30, cashback_percent: 1.2, perk_ar: '30 نقطة لكل 50 ر.ق (1.2% استرداد)', perk_en: '30 pts per 50 QAR (1.2% cashback)' },
      { key: 'silver', label_ar: 'فضي', label_en: 'Silver', min_points: 500, next_threshold: 1500, points_per_50_qar: 35, cashback_percent: 1.4, perk_ar: '35 نقطة لكل 50 ر.ق + أولوية الدعم', perk_en: '35 pts per 50 QAR + Priority Support' },
      { key: 'gold', label_ar: 'ذهبي', label_en: 'Gold', min_points: 1500, next_threshold: null, points_per_50_qar: 40, cashback_percent: 1.6, perk_ar: '40 نقطة لكل 50 ر.ق + عروض حصرية', perk_en: '40 pts per 50 QAR + Exclusive Offers' }
    ]
  };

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
      // 4 Navigation Tabs
      tabWarranty: 'عداد الضمان',
      tabHistory: 'سجل الطلبات والضمان',
      tabLoyalty: 'نقاط الولاء والمكافآت',
      tabGuide: 'شرح نظام الولاء',
      backToCountdown: '← العودة إلى عداد الضمان الحالي',
      viewHistoryShortcut: 'عرض سجل الطلبات والضمان الكامل ←',
      ptsUnit: 'نقطة',
      qarUnit: 'ر.ق',
      sarUnit: 'ر.س',
      // Warranty Countdown
      heroTitle: (h) => `مؤقت الضمان وتأمين الحساب (${h} ساعة)`,
      ringTotal: (h) => `${h} س`,
      ringTotalDays: (d) => `${d} يوم`,
      ringSecured: 'مؤمّن',
      ringExpired: 'منتهي',
      days: 'يوم',
      hours: 'ساعة',
      mins: 'دقيقة',
      secs: 'ثانية',
      pillActive: (h) => `الضمان نشط · متبقي ${h} ساعة`,
      pillActiveDays: (d) => `الضمان نشط · متبقي ${d} يوم`,
      pillActiveMins: (m) => `الضمان نشط · متبقي ${m} دقيقة`,
      pillExpired: 'انتهت فترة الضمان — يرجى تأمين حسابك فوراً',
      pillExpiredNoSec: 'انتهت فترة الضمان',
      pillSecured: 'تم تأمين الحساب وتوثيق الضمان',
      heroSubActive: 'أكمل خطوات التأمين الأربع لتثبيت ضمانك وحماية حسابك',
      heroSubActiveGaming: 'ضمان حسابات الألعاب سارٍ ومفعل تلقائياً حتى نهاية المدة المحددة',
      heroSubActiveFollowers: 'ضمان تعويض النقص سارٍ ومفعل تلقائياً حتى نهاية المدة المحددة',
      heroSubExpired: 'انتهى وقت الـ 72 ساعة، يرجى تغيير بياناتك الآن وتأكيد التأمين',
      heroSubExpiredNoSec: 'انتهت مدة الضمان المحددة لهذه الشهادة',
      heroSubSecured: 'تم حفظ إثبات تأمين الحساب بنجاح',
      warrantyDurationDays: (d) => `مدة الضمان: ${d} يوم`,
      warrantyDurationHours: (h) => `مدة الضمان: ${h} ساعة`,
      autoSecuredGaming: 'الحساب مُسلّم ومؤمّن مسبقاً — خطوة التأمين مخفية والضمان سارٍ فوراً',
      autoSecuredFollowers: 'تم إخفاء خطوة تأمين الحساب تلقائياً — عداد ضمان التعويض يعمل مباشرة الآن',
      warrantyTypes: {
        account_standard: 'ضمان الحساب الأساسي',
        followers_boost: 'ضمان المتابعين وخدمات الدعم',
        gaming_account: 'ضمان حسابات الألعاب'
      },
      warrantyTermsTitles: {
        account_standard: 'شروط الضمان الأساسي',
        followers_boost: 'شروط ضمان المتابعين وخدمات الدعم',
        gaming_account: 'شروط ضمان حسابات الألعاب'
      },
      warrantyTermsBadge: 'الشروط المعتمدة',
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
      // Complete Warranty & Order History
      histActiveTitle: 'الطلبات ذات الضمان الساري',
      histActiveSub: 'الطلبات التي ما زال ضمانها فعالاً مع عداد مباشر',
      histActiveEmpty: 'لا توجد طلبات بضمان سارٍ حالياً.',
      histExpiredTitle: 'الطلبات السابقة المنتهي ضمانها',
      histExpiredSub: 'أرشيف طلباتك السابقة التي انتهت فترة ضمانها',
      histExpiredEmpty: 'لا توجد طلبات سابقة منتهي ضمانها في سجلك حالياً',
      histCurrentBadge: 'الطلب الحالي',
      histActiveBadge: 'ضمان ساري',
      histSecuredBadge: 'مؤمّن وموثّق',
      histExpiredBadge: 'منتهي الضمان',
      histDisputedBadge: 'قيد المراجعة',
      histPurchaseDate: (dt) => `تاريخ الشراء: ${dt}`,
      histExpiryDate: (dt) => `انتهاء الضمان: ${dt}`,
      histViewCurrentBtn: 'العودة إلى عداد هذا الطلب',
      histSwitchOrderBtn: 'عرض عداد وتفاصيل الطلب',
      // Loyalty Dashboard & Interactive Redemption
      loyNoAccountTitle: 'لم يتم ربط حساب ولاء بهذا الطلب بعد',
      loyNoAccountDesc: 'عند تسجيل رقم جوالك في طلباتك، تُجمع نقاطك تلقائياً وتظهر هنا للاستبدال الفوري.',
      loyNoAccountGuideBtn: 'اقرأ شرح نظام الولاء والمكافآت',
      teaserHeading: 'رصيد نقاط الولاء',
      teaserCta: 'المطالبة بالخصم والتفاصيل ←',
      teaserEarned: (p) => `+${p} نقطة من هذا الطلب`,
      loyHeroLabel: 'ملخص رصيد نقاط الولاء',
      loyKpiAvailLabel: 'النقاط المتاحة للاستبدال',
      loyKpiReservedLabel: 'النقاط المحجوزة (قيد المراجعة)',
      loyReservedNone: 'لا توجد نقاط محجوزة حالياً',
      loyReservedHeld: (qar, sar) => `⏳ قيد المراجعة (${qar} ر.ق / ${sar} ر.س)`,
      loyOrderEarned: (p) => `كسبت +${p} نقطة من هذا الطلب`,
      loyRule: (rate, q100, s100) => `فئتك تمنحك ${rate} نقطة لكل 50 ر.ق · كل 100 نقطة = ${q100} ر.ق / ${s100} ر.س`,
      openRedeemPanelBtn: '🎁 المطالبة بقيمة الخصم',
      loyaltyToGuideBtn: 'شرح نظام الولاء والمكافآت',
      redeemCardTitle: '🎁 المطالبة بقيمة الخصم',
      redeemCardSub: 'اختر عدد النقاط الدقيق الذي ترغب في تحويله إلى كود خصم فوري',
      redeemMinBadge: (min) => `الحد الأدنى: ${min} نقطة`,
      redeemNotEnough: (min, avail) => `الحد الأدنى للاستبدال هو ${min} نقطة. رصيدك المتاح حالياً ${avail} نقطة — باقي ${Math.max(0, min - avail)} نقطة لتتمكن من المطالبة بكود الخصم!`,
      redeemPointsLabel: 'عدد النقاط المطلوب استبدالها:',
      redeemPresetAll: 'الكل',
      redeemPreviewLabel: 'قيمة الخصم المستحقة:',
      redeemHoldNote: 'سيتم حجز النقاط المختارة مؤقتاً لحين مراجعة الطلب من فريق الدعم',
      redeemSubmitBtn: '🎁 تأكيد حجز النقاط والمطالبة بقيمة الخصم',
      redeemSubmitting: 'جاري حجز النقاط...',
      redeemSuccessTitle: '⏳ تم استلام طلبك وحجز النقاط بنجاح!',
      redeemSuccessText: '⏳ تم استلام طلبك وحجز النقاط بنجاح! سيتم إرسال كود الخصم المخصص لك عبر الواتساب من الدعم الفني في أقرب وقت.',
      redeemSuccessMeta: (pts, qar, sar) => `النقاط المحجوزة: ${pts} نقطة · قيمة الخصم: ${qar} ر.ق / ${sar} ر.س`,
      redemptionsHistoryTitle: 'سجل طلبات الاستبدال',
      redemptionsHistoryEmpty: 'لم تقم بتقديم أي طلبات استبدال بعد.',
      redemptionStatusPending: '⏳ قيد المراجعة',
      redemptionStatusApproved: '✅ تم الاعتماد وإرسال الكود',
      redemptionStatusRejected: '↩️ مرفوض — تم إرجاع النقاط',
      redemptionCouponLabel: (code) => `كود الخصم: ${code}`,
      loyMilestoneFirst: 'التقدم نحو أول مكافأة (100 نقطة = 2 ر.ق)',
      loyMilestoneNext: 'التقدم نحو الـ 100 نقطة التالية (+2 ر.ق)',
      loyMilestoneSubLeft: (left) => `باقي ${left} نقطة للوصول إلى المكافأة القادمة (2.00 ر.ق)`,
      loyHistoryTitle: 'سجل حركات النقاط',
      loyHistoryEmpty: 'لا توجد حركات نقاط مسجلة بعد.',
      // Loyalty Guide Page
      guideHeroTitle: 'دليل نظام الولاء والمكافآت',
      guideHeroSub: 'كل ما تحتاج معرفته عن كسب النقاط، قيمتها بالريال القطري والسعودي، وطريقة الاستبدال',
      guideClaimNow: '🎁 المطالبة بنقاطك الآن',
      guideEarnTitle: 'كيف تكسب النقاط؟',
      guideEarnBody: (f) => `تكسب النقاط تلقائياً على كل طلب بقيمة ${f.min_eligible_qar} ر.ق أو أكثر حسب مستوى عضويتك: يبدأ من ${f.points_per_unit} نقطة لكل ${f.unit_qar} ر.ق في الفئة البرونزية، ويصل حتى 40 نقطة لكل ${f.unit_qar} ر.ق في الفئة الذهبية. كما تحصل على +${f.early_bird_bonus_points} نقطة مكافأة إضافية عند تأمين حسابك خلال ${f.early_bird_window_hours} ساعة، و+${f.referrer_bonus_points} نقطة عند دعوة صديق (ويحصل صديقك على +${f.referee_bonus_points} نقطة).`,
      guideValueTitle: 'كم تساوي نقاطك بالريال القطري والسعودي؟',
      guideValueBody: (f) => `كل ${f.points_per_redeem_unit} نقطة = ${Number(f.qar_per_100_points).toFixed(2)} ر.ق (ما يعادل ${Number(f.sar_per_100_points).toFixed(2)} ر.س بسعر الصرف الحالي ${f.sar_per_qar}). أي أن كل نقطة تساوي ${f.point_value_qar} ر.ق / ${f.point_value_sar} ر.س، والحد الأدنى للمطالبة بكود الخصم هو ${f.min_redeem_points} نقطة.`,
      guideTiersTitle: 'مستويات العضوية ومزاياها',
      guideTierRange: (tier) => tier.next_threshold ? `من ${tier.min_points} إلى ${tier.next_threshold - 1} نقطة مكتسبة` : `${tier.min_points}+ نقطة مكتسبة`,
      guideTierCurrentTag: 'مستواك الحالي',
      guideStepsTitle: 'خطوات المطالبة بكود الخصم',
      guideSteps: (f) => [
        `اختر عدد النقاط المطلوب استبدالها من تبويب «نقاط الولاء» (الحد الأدنى ${f.min_redeem_points} نقطة).`,
        'يتم حجز النقاط المختارة مؤقتاً ⏳ في رصيدك المحجوز لحين المراجعة.',
        'يراجع فريق الدعم الفني الطلب ويرسل لك كود الخصم المخصص عبر الواتساب.',
        'عند الاعتماد تُخصم النقاط المحجوزة نهائياً وتستمتع بالخصم في طلبك القادم.'
      ],
      guideRejectTitle: 'ماذا يحدث إذا تم رفض الطلب؟',
      guideRejectBody: 'لا تقلق إطلاقاً! في حال تم رفض طلب الاستبدال لأي سبب، ترجع النقاط المحجوزة كاملة إلى رصيدك المتاح للاستبدال تلقائياً وفوراً دون أي خصم أو خسارة.',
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
      hubActivePill: (tStr) => `نشط · متبقي ${tStr}`,
      hubOpenChecklistBtn: 'فتح عداد الضمان وقائمة التأمين',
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
      },
      // Upgrade Pack 4: Smart Warranty Claims
      claimCtaBtn: 'الإبلاغ عن مشكلة',
      claimModalTitles: {
        followers_boost: 'الإبلاغ عن مشكلة — المتابعين والخدمات',
        gaming_account: 'الإبلاغ عن مشكلة — حسابات الألعاب',
        account_standard: 'الإبلاغ عن مشكلة — ضمان الحساب'
      },
      claimOrderInfo: (title, ref) => `الطلب: ${title} — #${ref}`,
      claimNeedSecureWarn: 'يرجى إكمال خطوات تأمين الحساب الأربع والضغط على «تأكيد تأمين الحساب» أولاً قبل فتح تذكرة ضمان.',
      claimUsernameLabel: 'اسم المستخدم (اليوزر) *',
      claimCurrentCountLabel: 'العدد الحالي (اختياري)',
      claimCategoryLabel: 'نوع المشكلة *',
      claimFollowersCatLabel: 'تصنيف المشكلة *',
      claimPublicConfirmLabel: 'أؤكد أن الحساب عام (Public) ولم يتم تغيير اسم المستخدم خلال فترة الضمان',
      claimDescLabel: 'تفاصيل إضافية *',
      claimDescPlaceholder: 'اشرح المشكلة بوضوح (مثال: عدد النقص، رسالة الخطأ، أو وقت حدوث المشكلة)...',
      claimSubmitBtn: 'إرسال البلاغ',
      claimSubmitBoostBtn: 'إرسال البلاغ',
      claimSubmitting: 'جاري الإرسال...',
      claimCancelBtn: 'إلغاء',
      claimCloseBtn: 'إغلاق',
      claimSuccessToast: 'تم فتح تذكرة الضمان بنجاح! سيتابع فريقنا طلبك فوراً.',
      claimTimelineTitle: 'متابعة حالة التذكرة المباشرة',
      claimResolutionLabel: 'ملاحظة الدعم الفني للعميل:',
      claimPastHistoryTitle: 'التذاكر السابقة على هذا الطلب',
      claimStatusLabels: {
        open: 'قيد المراجعة',
        sent_to_supplier: 'تم الرفع للمورد',
        resolved: 'تم الحل',
        rejected: 'مرفوض'
      },
      claimTimelineSteps: {
        received: '1. تم استلام البلاغ',
        supplier: '2. تم الرفع للمورد وجارٍ المعالجة',
        resolved: '3. تم الحل / إغلاق التذكرة',
        rejected: 'تم إغلاق التذكرة (مرفوض)'
      },
      // Upgrade Pack 6: Verified Buyer Reviews
      reviewTitle: (ref) => `★ قيّم تجربتك مع طلب #${ref}`,
      reviewBonusSub: (pts) => `قيّم تجربتك واحصل على +${pts} نقطة ولاء مجانية فور اعتماد تقييمك!`,
      reviewPlainSub: 'رأيك يهمنا ويساعد العملاء الآخرين على اختيار خدمات TopUpEs بثقة.',
      reviewPlaceholder: 'مثال: تعامل سريع واستلمت طلبي خلال دقائق، يعطيكم العافية!',
      reviewSubmitBtn: 'إرسال التقييم الموثّق',
      reviewSubmitting: 'جاري الإرسال...',
      reviewThanksTitle: '✓ شكراً لتقييمك!',
      reviewThanksSub: 'تم حفظ تقييمك الموثّق بنجاح.',
      reviewStatusPending: 'قيد المراجعة',
      reviewStatusApproved: 'معتمد ومنشور',
      reviewStatusHidden: 'تم الاستلام',
      reviewBonusAwarded: (pts) => `✓ تمت إضافة +${pts} نقطة ولاء إلى رصيدك!`,
      reviewSuccessToast: 'شكراً لتقييمك! سيتم مراجعته وإضافة نقاط المكافأة قريباً.',
      // Upgrade Pack 9: Hub Upsell & Interactive Public Catalog
      hubBrowseCatalogBtn: 'تصفح جميع الخدمات والأسعار',
      hubQuickReorderTitle: 'طلباتك السابقة — تجديد وإعادة طلب سريع',
      hubQuickReorderSub: 'جدّد طلبك السابق أو اطلب مرة أخرى بنقرة واحدة مع رصيد نقاطك تلقائياً',
      hubViewAllOrdersBtn: 'كل الطلبات',
      hubRelatedTitle: 'خدمات مقترحة لك',
      hubRelatedSub: 'مختارة بعناية بناءً على طلباتك السابقة · اطلب من الموقع أو عبر واتساب مع نقاطك',
      hubRelatedBrowseBtn: 'كل الأسعار',
      orderFromSiteBtn: 'اطلب من الموقع',
      orderFromSiteCompact: 'من الموقع',
      orderViaWaBtn: 'طلب عبر واتساب',
      relationBadges: {
        upgrade: 'ترقية موصى بها',
        addon: 'إضافة مكملة',
        related: 'ذات صلة'
      },
      catalogHeaderBadge: 'قائمة الأسعار والطلب السريع',
      catalogBrandPill: 'TopUpEs · قائمة الأسعار',
      catalogHeroTitle: 'قائمة الخدمات والأسعار',
      catalogHeroSub: 'اختر خدماتك المفضلة واطلب مباشرة من الموقع أو أضفها لسلة الطلب السريع عبر واتساب',
      catalogSearchPlaceholder: 'ابحث عن خدمة (سناب بلس، تيك توك، قراند، نتفليكس...)',
      catalogAllCategories: 'الكل',
      catalogFeaturedBadge: 'الأكثر طلباً',
      catalogAddCartBtn: '+ أضف للطلب السريع',
      catalogInCartBtn: (qty) => `✓ في السلة (${qty})`,
      catalogEmptyText: 'لا توجد خدمات مطابقة لبحثك حالياً.',
      catalogCartItemsCount: (n) => `${n} خدمات`,
      catalogCartOpenBtn: 'عرض السلة',
      catalogCartQuickWaBtn: 'تأكيد عبر واتساب',
      catalogCartModalTitle: 'سلة الطلب السريع',
      catalogCartModalSub: 'عدّل الكميات أو أضف حسابك المستهدف ثم أرسل الطلب مباشرة عبر واتساب',
      catalogCartNoteLabel: 'اسم المستخدم أو رابط الحساب المستهدف (اختياري)',
      catalogCartNotePlaceholder: 'مثال: @username أو ملاحظة إضافية...',
      catalogCartTotalLabel: 'الإجمالي',
      catalogCartConfirmWaBtn: 'تأكيد الطلب عبر واتساب',
      catalogCartClearBtn: 'إفراغ السلة',
      catalogCartCloseBtn: 'إغلاق',
      catalogAddedToast: 'تمت الإضافة لسلة الطلب السريع'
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
      // 4 Navigation Tabs
      tabWarranty: 'Warranty Timer',
      tabHistory: 'Order & Warranty History',
      tabLoyalty: 'Loyalty & Rewards',
      tabGuide: 'Loyalty Guide',
      backToCountdown: '← Back to Current Warranty Countdown',
      viewHistoryShortcut: 'View Full Order & Warranty History →',
      ptsUnit: 'pts',
      qarUnit: 'QAR',
      sarUnit: 'SAR',
      // Warranty Countdown
      heroTitle: (h) => `${h}-Hour Warranty & Security Timer`,
      ringTotal: (h) => `${h}h`,
      ringTotalDays: (d) => `${d}d`,
      ringSecured: 'Secured',
      ringExpired: 'Ended',
      days: 'DAYS',
      hours: 'HOURS',
      mins: 'MINS',
      secs: 'SECS',
      pillActive: (h) => `Warranty Active · ${h}h Remaining`,
      pillActiveDays: (d) => `Warranty Active · ${d}d Remaining`,
      pillActiveMins: (m) => `Warranty Active · ${m}m Remaining`,
      pillExpired: 'Warranty Period Elapsed — Secure Account Now',
      pillExpiredNoSec: 'Warranty Period Ended',
      pillSecured: 'Account Secured & Verified',
      heroSubActive: 'Verify account changes to lock in your warranty',
      heroSubActiveGaming: 'Gaming account warranty is live and active until expiration',
      heroSubActiveFollowers: 'Refill & boost warranty countdown is live and active now',
      heroSubExpired: 'The 72-hour window has ended. Update your credentials & confirm below',
      heroSubExpiredNoSec: 'The warranty period for this certificate has ended',
      heroSubSecured: 'Your security confirmation has been permanently recorded',
      warrantyDurationDays: (d) => `Duration: ${d} Days`,
      warrantyDurationHours: (h) => `Duration: ${h} Hours`,
      autoSecuredGaming: 'Account delivered pre-secured — securing step hidden and warranty is active immediately',
      autoSecuredFollowers: 'Account securing step hidden automatically — refill warranty timer is active now',
      warrantyTypes: {
        account_standard: 'Standard Account Warranty',
        followers_boost: 'Followers & Boost Warranty',
        gaming_account: 'Gaming Account Warranty'
      },
      warrantyTermsTitles: {
        account_standard: 'Standard Warranty Terms',
        followers_boost: 'Followers & Boost Warranty Terms',
        gaming_account: 'Gaming Account Warranty Terms'
      },
      warrantyTermsBadge: 'Active Terms',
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
      // History
      histActiveTitle: 'Active Warranty Orders',
      histActiveSub: 'Orders with active warranty countdowns',
      histActiveEmpty: 'No orders with active warranties right now.',
      histExpiredTitle: 'Previous Expired Warranties',
      histExpiredSub: 'Past orders whose warranty window has ended',
      histExpiredEmpty: 'There are currently no expired previous orders in your history.',
      histCurrentBadge: 'Current Order',
      histActiveBadge: 'Active Warranty',
      histSecuredBadge: 'Secured & Verified',
      histExpiredBadge: 'Warranty Expired',
      histDisputedBadge: 'Under Review',
      histPurchaseDate: (dt) => `Purchased: ${dt}`,
      histExpiryDate: (dt) => `Warranty Ends: ${dt}`,
      histViewCurrentBtn: 'Return to This Countdown',
      histSwitchOrderBtn: 'View Order Countdown',
      // Loyalty Dashboard & Interactive Redemption
      loyNoAccountTitle: 'No Loyalty Account Linked Yet',
      loyNoAccountDesc: 'Once your phone is linked to eligible orders, your loyalty balance will appear here.',
      loyNoAccountGuideBtn: 'Read Full Loyalty Program Guide',
      teaserHeading: 'Loyalty Points Balance',
      teaserCta: 'Claim Discount & Details →',
      teaserEarned: (p) => `+${p} pts from this order`,
      loyHeroLabel: 'Loyalty Points Overview',
      loyKpiAvailLabel: 'Available Points',
      loyKpiReservedLabel: 'Reserved Points (Pending Review)',
      loyReservedNone: 'No points currently held',
      loyReservedHeld: (qar, sar) => `⏳ Pending review (${qar} QAR / ${sar} SAR)`,
      loyOrderEarned: (p) => `Earned +${p} pts from this purchase`,
      loyRule: (rate, q100, s100) => `Your tier earns ${rate} pts per 50 QAR · 100 pts = ${q100} QAR / ${s100} SAR`,
      openRedeemPanelBtn: '🎁 Claim Discount Value',
      loyaltyToGuideBtn: 'Read Full Loyalty Guide',
      redeemCardTitle: '🎁 Claim Discount Value',
      redeemCardSub: 'Choose the exact number of points to convert into a discount code',
      redeemMinBadge: (min) => `Min: ${min} pts`,
      redeemNotEnough: (min, avail) => `Minimum redemption is ${min} points. You currently have ${avail} available points — ${Math.max(0, min - avail)} more needed to claim a discount.`,
      redeemPointsLabel: 'Points to redeem:',
      redeemPresetAll: 'All',
      redeemPreviewLabel: 'Estimated discount value:',
      redeemHoldNote: 'Selected points will be temporarily reserved while our support team reviews your request.',
      redeemSubmitBtn: '🎁 Reserve Points & Claim Discount Code',
      redeemSubmitting: 'Reserving points...',
      redeemSuccessTitle: '⏳ Request Received & Points Reserved!',
      redeemSuccessText: '⏳ Your request has been received and your points are reserved! Our support team will send your personal discount code via WhatsApp shortly.',
      redeemSuccessMeta: (pts, qar, sar) => `Reserved: ${pts} pts · Discount: ${qar} QAR / ${sar} SAR`,
      redemptionsHistoryTitle: 'Redemption Requests History',
      redemptionsHistoryEmpty: 'No discount redemption requests yet.',
      redemptionStatusPending: '⏳ Pending Review',
      redemptionStatusApproved: '✅ Approved & Code Sent',
      redemptionStatusRejected: '↩️ Rejected — Points Refunded',
      redemptionCouponLabel: (code) => `Discount Code: ${code}`,
      loyMilestoneFirst: 'Progress to First Reward (100 pts = 2 QAR)',
      loyMilestoneNext: 'Progress to Next 100-pt Reward (+2 QAR)',
      loyMilestoneSubLeft: (left) => `${left} points left to unlock your next 2.00 QAR reward`,
      loyHistoryTitle: 'Points Ledger History',
      loyHistoryEmpty: 'No points activity yet.',
      // Guide
      guideHeroTitle: 'Loyalty & Rewards Program Guide',
      guideHeroSub: 'Everything about earning points, QAR & SAR values, VIP tiers, and claiming discount codes',
      guideClaimNow: '🎁 Claim Your Points Now',
      guideEarnTitle: 'How do you earn points?',
      guideEarnBody: (f) => `You earn points automatically on every order of ${f.min_eligible_qar} QAR or more based on your VIP tier: starting at ${f.points_per_unit} pts per ${f.unit_qar} QAR (Bronze) up to 40 pts per ${f.unit_qar} QAR (Gold). Plus +${f.early_bird_bonus_points} bonus pts for securing your account within ${f.early_bird_window_hours}h, and +${f.referrer_bonus_points} pts when referring a friend (+${f.referee_bonus_points} pts for them).`,
      guideValueTitle: 'What are your points worth in QAR & SAR?',
      guideValueBody: (f) => `Every ${f.points_per_redeem_unit} points = ${Number(f.qar_per_100_points).toFixed(2)} QAR (${Number(f.sar_per_100_points).toFixed(2)} SAR at current rate ${f.sar_per_qar}). Each point equals ${f.point_value_qar} QAR / ${f.point_value_sar} SAR, with a minimum redemption of ${f.min_redeem_points} points.`,
      guideTiersTitle: 'Membership Tiers & Perks',
      guideTierRange: (tier) => tier.next_threshold ? `${tier.min_points} – ${tier.next_threshold - 1} lifetime pts` : `${tier.min_points}+ lifetime pts`,
      guideTierCurrentTag: 'Your Tier',
      guideStepsTitle: 'How to claim your discount code',
      guideSteps: (f) => [
        `Choose the exact number of points to redeem in the Loyalty tab (minimum ${f.min_redeem_points} pts).`,
        'Your chosen points are temporarily reserved ⏳ pending support review.',
        'Our support team reviews the request and sends your discount code via WhatsApp.',
        'Once approved, reserved points are finalized and you enjoy your discount.'
      ],
      guideRejectTitle: 'What happens if a request is rejected?',
      guideRejectBody: 'If a redemption request is rejected for any reason, 100% of your reserved points are automatically and immediately refunded back to your available balance.',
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
      hubActivePill: (tStr) => `Active · ${tStr} left`,
      hubOpenChecklistBtn: 'Open Warranty & Security Checklist',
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
      },
      // Upgrade Pack 4: Smart Warranty Claims
      claimCtaBtn: 'Report an Issue',
      claimModalTitles: {
        followers_boost: 'Report an Issue — Followers & Services',
        gaming_account: 'Report an Issue — Gaming Account',
        account_standard: 'Report an Issue — Account Warranty'
      },
      claimOrderInfo: (title, ref) => `Order: ${title} — #${ref}`,
      claimNeedSecureWarn: 'Please complete all 4 account security steps and confirm securing first before opening a warranty ticket.',
      claimUsernameLabel: 'Target Account Username *',
      claimCurrentCountLabel: 'Current Count (Optional)',
      claimCategoryLabel: 'Issue Category *',
      claimFollowersCatLabel: 'Issue Category *',
      claimPublicConfirmLabel: 'I confirm the account is Public and the username has not been changed during the warranty period',
      claimDescLabel: 'Additional Details *',
      claimDescPlaceholder: 'Describe the issue clearly (drop amount, error message, or timing)...',
      claimSubmitBtn: 'Submit Report',
      claimSubmitBoostBtn: 'Submit Report',
      claimSubmitting: 'Submitting...',
      claimCancelBtn: 'Cancel',
      claimCloseBtn: 'Close',
      claimSuccessToast: 'Your issue report has been submitted! Our support team will follow up shortly.',
      claimTimelineTitle: 'Live Ticket Status',
      claimResolutionLabel: 'Support Team Note:',
      claimPastHistoryTitle: 'Previous Tickets on This Order',
      claimStatusLabels: {
        open: 'Under Review',
        sent_to_supplier: 'Sent to Supplier',
        resolved: 'Resolved',
        rejected: 'Rejected'
      },
      claimTimelineSteps: {
        received: '1. Report Received',
        supplier: '2. Escalated to Supplier — In Progress',
        resolved: '3. Resolved / Ticket Closed',
        rejected: 'Ticket Closed (Rejected)'
      },
      // Upgrade Pack 6: Verified Buyer Reviews
      reviewTitle: (ref) => `★ Rate Your Order #${ref}`,
      reviewBonusSub: (pts) => `Share your experience and earn +${pts} free loyalty points once approved!`,
      reviewPlainSub: 'Your verified feedback helps other customers shop with confidence.',
      reviewPlaceholder: 'Example: Fast delivery and great support!',
      reviewSubmitBtn: 'Submit Verified Review',
      reviewSubmitting: 'Submitting...',
      reviewThanksTitle: '✓ Thank you for your review!',
      reviewThanksSub: 'Your verified review has been saved.',
      reviewStatusPending: 'Under Review',
      reviewStatusApproved: 'Approved & Published',
      reviewStatusHidden: 'Received',
      reviewBonusAwarded: (pts) => `✓ +${pts} bonus loyalty points credited to your balance!`,
      reviewSuccessToast: 'Thank you for your review!',
      // Upgrade Pack 9: Hub Upsell & Interactive Public Catalog
      hubBrowseCatalogBtn: 'Browse All Services & Prices',
      hubQuickReorderTitle: 'Your Recent Orders — Quick Renewal',
      hubQuickReorderSub: 'Renew or reorder in one tap with your live loyalty balance attached',
      hubViewAllOrdersBtn: 'All Orders',
      hubRelatedTitle: 'Recommended For You',
      hubRelatedSub: 'Curated from your past orders · order on our store or via WhatsApp with your points',
      hubRelatedBrowseBtn: 'All Prices',
      orderFromSiteBtn: 'Order on Store',
      orderFromSiteCompact: 'On Store',
      orderViaWaBtn: 'Order via WhatsApp',
      relationBadges: {
        upgrade: 'Recommended Upgrade',
        addon: 'Great Add-on',
        related: 'Related'
      },
      catalogHeaderBadge: 'Services & Price List',
      catalogBrandPill: 'TopUpEs · Price List',
      catalogHeroTitle: 'Services & Price List',
      catalogHeroSub: 'Order directly on topupes.store or build a quick WhatsApp order bundle',
      catalogSearchPlaceholder: 'Search services (Snapchat+, TikTok, GTA, Netflix...)',
      catalogAllCategories: 'All',
      catalogFeaturedBadge: 'Popular',
      catalogAddCartBtn: '+ Add to Quick Order',
      catalogInCartBtn: (qty) => `✓ In Cart (${qty})`,
      catalogEmptyText: 'No matching services found right now.',
      catalogCartItemsCount: (n) => `${n} items`,
      catalogCartOpenBtn: 'View Cart',
      catalogCartQuickWaBtn: 'Confirm via WhatsApp',
      catalogCartModalTitle: 'Quick Order Cart',
      catalogCartModalSub: 'Adjust quantities or add your target username before sending via WhatsApp',
      catalogCartNoteLabel: 'Target Username / Account Link (Optional)',
      catalogCartNotePlaceholder: 'e.g. @username or note...',
      catalogCartTotalLabel: 'Total',
      catalogCartConfirmWaBtn: 'Confirm Order via WhatsApp',
      catalogCartClearBtn: 'Clear Cart',
      catalogCartCloseBtn: 'Close',
      catalogAddedToast: 'Added to quick order cart'
    }
  };

  const CLAIM_CATEGORIES_BY_TYPE = {
    followers_boost: [
      'نقص متابعين / مشكلة في الخدمة',
      'توقف الخدمة / لم تكتمل',
      'أخرى'
    ],
    gaming_account: [
      'بيانات الدخول لا تعمل',
      'خلل فني في الحساب',
      'توقف اللعبة / الاشتراك',
      'أخرى'
    ],
    account_standard: [
      'مشكلة تسجيل دخول',
      'مشكلة إيميل / ربط',
      'خلل فني في الحساب',
      'أخرى'
    ]
  };

  const state = {
    mode: 'order', // 'order' (?t=) or 'hub' (?c=)
    token: '',
    lang: 'ar',
    theme: 'light',
    activeSection: 'warranty', // 'warranty' | 'history' | 'loyalty' | 'guide'
    activeHubSection: 'loyalty', // 'loyalty' | 'history' | 'guide'
    order: null,
    hub: null,
    hubLedgerItems: [],
    hubLedgerNextOffset: null,
    loadingMoreLedger: false,
    clockOffset: 0,
    busy: false,
    checklistInFlight: 0,
    checklistChain: Promise.resolve(),
    redeemBusy: false,
    claimBusy: false,
    reviewBusy: false,
    selectedReviewStars: 5,
    lastRedemption: null,
    selectedPointsOrder: 100,
    selectedPointsHub: 100,
    catalogData: null,
    catalogCurrency: 'QAR',
    catalogCategory: 'all',
    catalogSearch: '',
    catalogCart: {} // { [serviceId]: qty }
  };

  const $ = (id) => document.getElementById(id);

  function t() {
    return I18N[state.lang] || I18N.ar;
  }

  function setBarPercent(el, rawPct) {
    if (!el) return;
    for (const cls of PCT_CLASSES) {
      el.classList.remove(cls);
    }
    const clamped = Math.max(0, Math.min(100, Number(rawPct || 0)));
    if (clamped === 0) {
      el.classList.add('p-0');
    } else if (clamped < 5) {
      el.classList.add('p-2');
    } else {
      const snapped = Math.min(100, Math.round(clamped / 5) * 5);
      el.classList.add('p-' + snapped);
    }
  }

  function getActiveFormula() {
    if (state.mode === 'order' && state.order) {
      return (state.order.loyalty && state.order.loyalty.formula) || state.order.loyalty_formula || DEFAULT_FORMULA;
    }
    if (state.mode === 'hub' && state.hub) {
      return (state.hub.loyalty && state.hub.loyalty.formula) || state.hub.loyalty_formula || DEFAULT_FORMULA;
    }
    return DEFAULT_FORMULA;
  }

  function computeDiscountFromPoints(pts, formula) {
    const f = formula || getActiveFormula();
    const p = Math.max(0, Number(pts || 0));
    const unitPts = Number(f.points_per_redeem_unit || 100);
    const qarPerUnit = Number(f.qar_per_100_points || 2);
    const sarRate = Number(f.sar_per_qar || 1.03);
    const qar = Number(((p / unitPts) * qarPerUnit).toFixed(2));
    const sar = Number((qar * sarRate).toFixed(2));
    return { qar, sar };
  }

  function formatDual(qar, sar) {
    const dict = t();
    return Number(qar || 0).toFixed(2) + ' ' + dict.qarUnit + ' / ' + Number(sar || 0).toFixed(2) + ' ' + dict.sarUnit;
  }

  // ================= THEME TOGGLE =================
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
    el._t = setTimeout(() => el.classList.remove('is-visible'), 2800);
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
        year: 'numeric',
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
    const d = Math.floor(r / 86400);
    const h = Math.floor((r % 86400) / 3600);
    const m = Math.floor((r % 3600) / 60);
    const s = r % 60;
    const hms =
      String(h).padStart(2, '0') +
      ':' +
      String(m).padStart(2, '0') +
      ':' +
      String(s).padStart(2, '0');
    if (d > 0) {
      return d + (state.lang === 'ar' ? 'ي ' : 'd ') + hms;
    }
    const totalH = Math.floor(r / 3600);
    return (
      String(totalH).padStart(2, '0') +
      ':' +
      String(m).padStart(2, '0') +
      ':' +
      String(s).padStart(2, '0')
    );
  }

  function getWarrantyBadgeClass(wType) {
    if (wType === 'gaming_account') return 'badge-emerald';
    if (wType === 'followers_boost') return 'badge-sky';
    return 'badge-brand';
  }

  function buildWarrantyHistoryMetaEl(item) {
    const dict = t();
    const wrap = document.createElement('div');
    wrap.className = 'history-wt-meta';

    const wType = item.warranty_type || 'account_standard';
    const wBadge = document.createElement('span');
    wBadge.className = 'badge ' + getWarrantyBadgeClass(wType);
    const wLabel = dict.warrantyTypes[wType] || dict.warrantyTypes.account_standard;
    const daysTxt =
      wType === 'account_standard'
        ? (item.warranty_hours || 72) + (state.lang === 'ar' ? 'س' : 'h')
        : (item.warranty_days || Math.max(1, Math.round((item.warranty_hours || 72) / 24))) +
          (state.lang === 'ar' ? ' يوم' : 'd');
    wBadge.textContent = wLabel + ' · ' + daysTxt;
    wrap.appendChild(wBadge);

    if (item.warranty_title) {
      const wtTitle = document.createElement('span');
      wtTitle.className = 'history-wt-title';
      wtTitle.textContent = item.warranty_title;
      wrap.appendChild(wtTitle);
    }
    return wrap;
  }

  function renderWarrantyTermsCard(o) {
    const card = $('warrantyTermsCard');
    const list = $('warrantyTermsList');
    const titleEl = $('warrantyTermsTitle');
    const badgeEl = $('warrantyTermsBadge');
    if (!card || !list) return;

    const termsText = String(o.warranty_terms || '').trim();
    if (!termsText) {
      card.classList.add('hidden');
      return;
    }

    const dict = t();
    const wType = o.warranty_type || 'account_standard';
    card.classList.remove('hidden', 'is-warranty-gaming', 'is-warranty-followers');
    if (wType === 'gaming_account') card.classList.add('is-warranty-gaming');
    else if (wType === 'followers_boost') card.classList.add('is-warranty-followers');

    titleEl.textContent = dict.warrantyTermsTitles[wType] || dict.warrantyTermsTitles.account_standard;
    badgeEl.textContent = dict.warrantyTermsBadge;

    list.textContent = '';
    const lines = termsText
      .split(/\r?\n/)
      .map((l) => l.replace(/^[•\-*\u2022]+\s*/, '').trim())
      .filter(Boolean);

    for (const line of lines) {
      const li = document.createElement('li');
      li.className = 'warranty-terms-item';
      const bullet = document.createElement('span');
      bullet.className = 'warranty-terms-bullet';
      bullet.setAttribute('aria-hidden', 'true');
      bullet.textContent = '•';
      const span = document.createElement('span');
      span.textContent = line;
      li.append(bullet, span);
      list.appendChild(li);
    }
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
    if ($('catalogContent')) $('catalogContent').classList.add('hidden');
    if ($('catalogCartBar')) $('catalogCartBar').classList.add('hidden');
    $('errorCard').classList.remove('hidden');
    $('errorTitle').textContent = t().invalidTitle;
    $('errorDesc').textContent = msg;
    $('orderRefBadge').textContent = 'topupes.store';
  }

  function formatCleanMoney(val) {
    const n = Math.round((Number(val || 0) + Number.EPSILON) * 100) / 100;
    return Number.isInteger(n) ? String(n) : n.toFixed(2);
  }

  function buildProductThumbEl(svc, badgeText, badgeClass) {
    const wrap = document.createElement('div');
    wrap.className = 'svc-thumb';

    if (badgeText) {
      const b = document.createElement('span');
      b.className = 'badge svc-thumb-badge ' + (badgeClass || 'badge-brand');
      b.textContent = badgeText;
      wrap.appendChild(b);
    }

    const renderFallback = () => {
      const existingImg = wrap.querySelector('img');
      if (existingImg) existingImg.remove();
      if (wrap.querySelector('.svc-thumb-fallback')) return;
      const fb = document.createElement('div');
      fb.className = 'svc-thumb-fallback';
      const mono = document.createElement('span');
      mono.className = 'svc-thumb-monogram';
      mono.textContent = 'TOPUP';
      const cat = document.createElement('span');
      cat.className = 'svc-thumb-cat';
      cat.textContent = svc.category_label_ar || 'topupes.store';
      fb.append(mono, cat);
      wrap.appendChild(fb);
    };

    const imgUrl = typeof svc.image_url === 'string' && svc.image_url.startsWith('https://') ? svc.image_url : '';
    if (imgUrl) {
      const img = document.createElement('img');
      img.className = 'svc-thumb-img';
      img.src = imgUrl;
      img.alt = svc.name_ar || 'TopUpEs';
      img.loading = 'lazy';
      img.addEventListener('error', renderFallback);
      wrap.appendChild(img);
    } else {
      renderFallback();
    }

    return wrap;
  }

  function appendHubReorderButtons(container, item) {
    if (!item || !item.reorder_wa_url) return;
    const dict = t();
    const row = document.createElement('div');
    row.className = 'order-reorder-actions';

    const waBtn = document.createElement('a');
    waBtn.href = item.reorder_wa_url;
    waBtn.target = '_blank';
    waBtn.rel = 'noopener noreferrer';
    waBtn.className = 'btn btn-emerald btn-sm';
    waBtn.textContent = item.reorder_label_ar || dict.orderViaWaBtn;
    row.appendChild(waBtn);

    if (item.matched_store_url && item.matched_store_url.startsWith('https://')) {
      const siteBtn = document.createElement('a');
      siteBtn.href = item.matched_store_url;
      siteBtn.target = '_blank';
      siteBtn.rel = 'noopener noreferrer';
      siteBtn.className = 'btn btn-secondary btn-sm';
      siteBtn.textContent = dict.orderFromSiteCompact;
      row.appendChild(siteBtn);
    }

    container.appendChild(row);
  }

  // ================= SHARED UI RENDERERS =================
  function applyVipPillStyle(el, tier) {
    const key = (tier && tier.key) || 'bronze';
    const tierClass = key === 'gold' ? 'badge-gold' : key === 'silver' ? 'badge-silver' : 'badge-bronze';
    el.className = 'badge ' + tierClass;
    const lbl = state.lang === 'ar' ? (tier?.label_ar || 'برونزي') : (tier?.label_en || 'Bronze');
    el.textContent = t().hubTierLabel(lbl);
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

  function renderRedemptionsHistory(container, countBadge, items) {
    const dict = t();
    container.textContent = '';
    const list = Array.isArray(items) ? items : [];
    if (countBadge) countBadge.textContent = String(list.length);

    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'history-empty';
      empty.textContent = dict.redemptionsHistoryEmpty;
      container.appendChild(empty);
      return;
    }

    for (const r of list) {
      const card = document.createElement('div');
      card.className = 'redemption-row is-' + (r.status || 'pending');

      const top = document.createElement('div');
      top.className = 'redemption-row-top';

      const ptsEl = document.createElement('strong');
      ptsEl.className = 'redemption-pts-main tabular-nums';
      ptsEl.textContent =
        r.points_requested + ' ' + dict.ptsUnit + ' (' + formatDual(r.discount_value_qar, r.discount_value_sar) + ')';

      const stBadge = document.createElement('span');
      if (r.status === 'approved') {
        stBadge.className = 'badge badge-emerald';
        stBadge.textContent = dict.redemptionStatusApproved;
      } else if (r.status === 'rejected') {
        stBadge.className = 'badge badge-danger';
        stBadge.textContent = dict.redemptionStatusRejected;
      } else {
        stBadge.className = 'badge badge-amber';
        stBadge.textContent = dict.redemptionStatusPending;
      }

      top.append(ptsEl, stBadge);
      card.appendChild(top);

      if (r.status === 'approved' && r.coupon_code) {
        const cpWrap = document.createElement('div');
        cpWrap.className = 'redemption-row-top';
        const pill = document.createElement('span');
        pill.className = 'redemption-coupon-pill';
        pill.textContent = dict.redemptionCouponLabel(r.coupon_code);
        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'btn btn-emerald btn-sm';
        copyBtn.textContent = dict.copyCode;
        copyBtn.addEventListener('click', () => copyToClipboard(r.coupon_code));
        cpWrap.append(pill, copyBtn);
        card.appendChild(cpWrap);
      }

      if (r.staff_notes) {
        const noteEl = document.createElement('div');
        noteEl.className = 'redemption-note';
        noteEl.textContent = r.staff_notes;
        card.appendChild(noteEl);
      }

      const meta = document.createElement('div');
      meta.className = 'redemption-meta tabular-nums';
      const createdSpan = document.createElement('span');
      createdSpan.textContent = formatDateIso(r.created_at);
      meta.appendChild(createdSpan);
      if (r.order_reference) {
        const refSpan = document.createElement('span');
        refSpan.textContent = '#' + r.order_reference;
        meta.appendChild(refSpan);
      }
      card.appendChild(meta);

      container.appendChild(card);
    }
  }

  function renderLoyaltyGuideInto(container, formula, currentTierKey) {
    const dict = t();
    const f = formula || DEFAULT_FORMULA;
    container.textContent = '';

    function makeCard(icon, title, bodyEl) {
      const card = document.createElement('article');
      card.className = 'guide-card';
      const head = document.createElement('div');
      head.className = 'guide-card-head';
      const ico = document.createElement('span');
      ico.className = 'guide-icon-badge';
      ico.setAttribute('aria-hidden', 'true');
      ico.textContent = icon;
      const h3 = document.createElement('h3');
      h3.className = 'guide-card-title';
      h3.textContent = title;
      head.append(ico, h3);
      card.append(head, bodyEl);
      return card;
    }

    // 1. How to earn
    const earnP = document.createElement('p');
    earnP.className = 'guide-card-body';
    earnP.textContent = dict.guideEarnBody(f);
    container.appendChild(makeCard('✦', dict.guideEarnTitle, earnP));

    // 2. Point values in QAR & SAR
    const valP = document.createElement('p');
    valP.className = 'guide-card-body tabular-nums';
    valP.textContent = dict.guideValueBody(f);
    container.appendChild(makeCard('◈', dict.guideValueTitle, valP));

    // 3. Membership Tiers
    const tiersGrid = document.createElement('div');
    tiersGrid.className = 'guide-tiers-list';
    const tiers = Array.isArray(f.tiers) && f.tiers.length ? f.tiers : DEFAULT_FORMULA.tiers;
    for (const tier of tiers) {
      const tCard = document.createElement('div');
      const isCur = currentTierKey && tier.key === currentTierKey;
      tCard.className = 'guide-tier-card' + (isCur ? ' is-current-tier' : '');

      const top = document.createElement('div');
      top.className = 'order-row-top';
      const badge = document.createElement('span');
      badge.className = 'badge ' + (tier.key === 'gold' ? 'badge-gold' : tier.key === 'silver' ? 'badge-silver' : 'badge-bronze');
      badge.textContent = state.lang === 'ar' ? tier.label_ar : tier.label_en;
      top.appendChild(badge);
      if (isCur) {
        const curPill = document.createElement('span');
        curPill.className = 'badge badge-brand';
        curPill.textContent = dict.guideTierCurrentTag;
        top.appendChild(curPill);
      }

      const range = document.createElement('div');
      range.className = 'kpi-mini-sub tabular-nums';
      range.textContent = dict.guideTierRange(tier);

      const perk = document.createElement('div');
      perk.className = 'guide-card-body';
      perk.textContent = state.lang === 'ar' ? tier.perk_ar : tier.perk_en;

      tCard.append(top, range, perk);
      tiersGrid.appendChild(tCard);
    }
    container.appendChild(makeCard('★', dict.guideTiersTitle, tiersGrid));

    // 4. Redemption Steps
    const ol = document.createElement('ol');
    ol.className = 'guide-steps-list';
    for (const stepText of dict.guideSteps(f)) {
      const li = document.createElement('li');
      li.textContent = stepText;
      ol.appendChild(li);
    }
    container.appendChild(makeCard('🎁', dict.guideStepsTitle, ol));

    // 5. Rejected Request Guarantee
    const rejP = document.createElement('p');
    rejP.className = 'guide-card-body';
    rejP.textContent = dict.guideRejectBody;
    container.appendChild(makeCard('↩', dict.guideRejectTitle, rejP));
  }

  function renderWarrantyHistoryLists(activeContainer, expiredContainer, expiredEmptyEl, activeCountEl, expiredCountEl, historyObj, isOrderMode) {
    const dict = t();
    const now = nowSynced();
    const activeList = (historyObj && historyObj.active_warranties) || [];
    const expiredList = (historyObj && historyObj.expired_warranties) || [];

    activeContainer.textContent = '';
    expiredContainer.textContent = '';
    if (activeCountEl) activeCountEl.textContent = String(activeList.length);
    if (expiredCountEl) expiredCountEl.textContent = String(expiredList.length);

    if (!activeList.length) {
      const empty = document.createElement('div');
      empty.className = 'history-empty';
      empty.textContent = dict.histActiveEmpty;
      activeContainer.appendChild(empty);
    } else {
      for (const item of activeList) {
        const card = document.createElement('div');
        card.className = 'order-row is-active-warranty';

        const main = document.createElement('div');
        main.className = 'order-row-main';

        const top = document.createElement('div');
        top.className = 'order-row-top';
        const ref = document.createElement('span');
        ref.className = 'order-ref-mono';
        ref.textContent = '#' + item.order_ref;

        const badgesWrap = document.createElement('div');
        badgesWrap.className = 'referral-btns';
        if (item.is_current) {
          const curB = document.createElement('span');
          curB.className = 'badge badge-brand';
          curB.textContent = dict.histCurrentBadge;
          badgesWrap.appendChild(curB);
        }
        const stPill = document.createElement('span');
        if (item.is_secured) {
          stPill.className = 'badge badge-emerald';
          stPill.textContent = dict.histSecuredBadge;
        } else if (item.status === 'disputed') {
          stPill.className = 'badge badge-danger';
          stPill.textContent = dict.histDisputedBadge;
        } else {
          stPill.className = 'badge badge-amber tabular-nums';
          stPill.setAttribute('data-hist-exp', String(item.warranty_expires_at || item.expires_at || 0));
          stPill.textContent = dict.hubActivePill(formatHms((item.warranty_expires_at || item.expires_at || 0) - now));
        }
        badgesWrap.appendChild(stPill);
        top.append(ref, badgesWrap);

        const title = document.createElement('div');
        title.className = 'order-row-title';
        title.textContent = item.product_name || item.service_title;

        const wtMeta = buildWarrantyHistoryMetaEl(item);

        const dates = document.createElement('div');
        dates.className = 'order-dates-strip tabular-nums';
        const dBuy = document.createElement('span');
        dBuy.textContent = dict.histPurchaseDate(formatDateSec(item.purchase_date || item.delivered_at));
        const dExp = document.createElement('span');
        dExp.textContent = dict.histExpiryDate(formatDateSec(item.warranty_expires_at || item.expires_at));
        dates.append(dBuy, dExp);

        main.append(top, title, wtMeta, dates);
        if (!isOrderMode) {
          appendHubReorderButtons(main, item);
        }
        card.appendChild(main);

        const act = document.createElement('div');
        act.className = 'order-row-actions';
        if (isOrderMode && item.is_current) {
          const btnBack = document.createElement('button');
          btnBack.type = 'button';
          btnBack.className = 'btn btn-primary btn-sm btn-full';
          btnBack.textContent = dict.histViewCurrentBtn;
          btnBack.addEventListener('click', () => switchPortalSection('warranty'));
          act.appendChild(btnBack);
        } else if (item.tracking_url) {
          const a = document.createElement('a');
          a.href = item.tracking_url;
          a.className = 'btn btn-primary btn-sm btn-full';
          a.textContent = dict.histSwitchOrderBtn;
          act.appendChild(a);
        }
        if (act.childNodes.length > 0) card.appendChild(act);
        activeContainer.appendChild(card);
      }
    }

    if (!expiredList.length) {
      if (expiredEmptyEl) {
        expiredEmptyEl.classList.remove('hidden');
        const txt = expiredEmptyEl.querySelector('strong');
        if (txt) txt.textContent = dict.histExpiredEmpty;
      }
    } else {
      if (expiredEmptyEl) expiredEmptyEl.classList.add('hidden');
      for (const item of expiredList) {
        const card = document.createElement('div');
        card.className = 'order-row';

        const main = document.createElement('div');
        main.className = 'order-row-main';

        const top = document.createElement('div');
        top.className = 'order-row-top';
        const ref = document.createElement('span');
        ref.className = 'order-ref-mono';
        ref.textContent = '#' + item.order_ref;

        const badgesWrap = document.createElement('div');
        badgesWrap.className = 'referral-btns';
        const expPill = document.createElement('span');
        expPill.className = 'badge badge-silver';
        expPill.textContent = dict.histExpiredBadge;
        badgesWrap.appendChild(expPill);
        if (item.is_secured) {
          const secPill = document.createElement('span');
          secPill.className = 'badge badge-emerald';
          secPill.textContent = dict.histSecuredBadge;
          badgesWrap.appendChild(secPill);
        }
        top.append(ref, badgesWrap);

        const title = document.createElement('div');
        title.className = 'order-row-title';
        title.textContent = item.product_name || item.service_title;

        const wtMeta = buildWarrantyHistoryMetaEl(item);

        const dates = document.createElement('div');
        dates.className = 'order-dates-strip tabular-nums';
        const dBuy = document.createElement('span');
        dBuy.textContent = dict.histPurchaseDate(formatDateSec(item.purchase_date || item.delivered_at));
        const dExp = document.createElement('span');
        dExp.textContent = dict.histExpiryDate(formatDateSec(item.warranty_expires_at || item.expires_at));
        dates.append(dBuy, dExp);

        main.append(top, title, wtMeta, dates);
        if (!isOrderMode) {
          appendHubReorderButtons(main, item);
        }
        card.appendChild(main);

        const act = document.createElement('div');
        act.className = 'order-row-actions';
        if (item.is_secured && item.verification_hash) {
          const btnCert = document.createElement('button');
          btnCert.type = 'button';
          btnCert.className = 'btn btn-secondary btn-sm';
          btnCert.textContent = dict.printCertBtn;
          btnCert.addEventListener('click', () => openPrintableCertificate(item));
          act.appendChild(btnCert);
        }
        if (item.tracking_url && !item.is_current) {
          const a = document.createElement('a');
          a.href = item.tracking_url;
          a.className = 'btn btn-secondary btn-sm';
          a.textContent = dict.histSwitchOrderBtn;
          act.appendChild(a);
        }
        if (act.childNodes.length > 0) card.appendChild(act);
        expiredContainer.appendChild(card);
      }
    }
  }

  // ================= INTERACTIVE REDEMPTION CONTROLLER =================
  function setupRedeemControls({
    prefix,
    availablePoints,
    formula,
    selectedVal,
    onSelectChange
  }) {
    const dict = t();
    const minPts = Number(formula.min_redeem_points || 100);
    const canRedeem = availablePoints >= minPts;

    const notEnoughBox = $(prefix + 'NotEnoughBox');
    const notEnoughText = $(prefix + 'NotEnoughText');
    const form = $(prefix + 'Form');
    const input = $(prefix + 'PointsInput');
    const slider = $(prefix + 'PointsSlider');
    const minLbl = $(prefix + 'SliderMin');
    const maxLbl = $(prefix + 'SliderMax');
    const previewLbl = $(prefix + 'PreviewLabel');
    const previewVal = $(prefix + 'PreviewValue');
    const holdNote = $(prefix + 'HoldNote');
    const submitBtn = $(prefix + 'SubmitBtn');
    const submitText = $(prefix + 'SubmitBtnText');
    const minBadge = $(prefix + 'MinBadge');
    const cardTitle = $(prefix + 'CardTitle');
    const cardSub = $(prefix + 'CardSub');
    const ptsLabel = $(prefix + 'PointsLabel');

    if (cardTitle) cardTitle.textContent = dict.redeemCardTitle;
    if (cardSub) cardSub.textContent = dict.redeemCardSub;
    if (minBadge) minBadge.textContent = dict.redeemMinBadge(minPts);
    if (ptsLabel) ptsLabel.textContent = dict.redeemPointsLabel;
    if (previewLbl) previewLbl.textContent = dict.redeemPreviewLabel;
    if (holdNote) holdNote.textContent = dict.redeemHoldNote;
    if (submitText) submitText.textContent = state.redeemBusy ? dict.redeemSubmitting : dict.redeemSubmitBtn;

    const p100Btn = prefix === 'redeem' ? $('redeemPreset100') : $('hubPreset100');
    if (p100Btn) p100Btn.textContent = dict.redeemPresetAll;

    if (notEnoughBox) notEnoughBox.classList.toggle('hidden', canRedeem);
    if (!canRedeem && notEnoughText) {
      notEnoughText.textContent = dict.redeemNotEnough(minPts, availablePoints);
    }

    if (form) form.classList.toggle('hidden', !canRedeem);
    if (!canRedeem) return;

    const clamped = Math.max(minPts, Math.min(availablePoints, Math.floor(Number(selectedVal || availablePoints))));
    onSelectChange(clamped);

    input.min = String(minPts);
    input.max = String(availablePoints);
    input.value = String(clamped);

    slider.min = String(minPts);
    slider.max = String(availablePoints);
    slider.value = String(clamped);

    if (minLbl) minLbl.textContent = minPts + ' ' + dict.ptsUnit;
    if (maxLbl) maxLbl.textContent = availablePoints + ' ' + dict.ptsUnit;

    const { qar, sar } = computeDiscountFromPoints(clamped, formula);
    if (previewVal) previewVal.textContent = formatDual(qar, sar);
    if (submitBtn) submitBtn.disabled = state.redeemBusy || clamped < minPts || clamped > availablePoints;
  }

  function updateRedeemPreviewOnly(prefix, rawPoints, availablePoints, formula, onSelectChange) {
    const minPts = Number(formula.min_redeem_points || 100);
    const parsed = Math.floor(Number(rawPoints || 0));
    const clampedForSlider = Math.max(minPts, Math.min(availablePoints, Number.isFinite(parsed) ? parsed : minPts));
    onSelectChange(parsed);

    const slider = $(prefix + 'PointsSlider');
    const previewVal = $(prefix + 'PreviewValue');
    const submitBtn = $(prefix + 'SubmitBtn');
    const errBox = $(prefix + 'FormError');
    if (errBox) errBox.classList.add('hidden');

    if (slider) slider.value = String(clampedForSlider);
    const { qar, sar } = computeDiscountFromPoints(Math.max(0, parsed), formula);
    if (previewVal) previewVal.textContent = formatDual(qar, sar);
    if (submitBtn) {
      submitBtn.disabled = state.redeemBusy || !Number.isInteger(parsed) || parsed < minPts || parsed > availablePoints;
    }
  }

  function renderSuccessBanner(bannerPrefix, redemption) {
    const banner = $(bannerPrefix + 'SuccessBanner');
    if (!banner) return;
    if (!redemption) {
      banner.classList.add('hidden');
      return;
    }
    const dict = t();
    banner.classList.remove('hidden');
    $(bannerPrefix + 'SuccessTitle').textContent = dict.redeemSuccessTitle;
    $(bannerPrefix + 'SuccessText').textContent = dict.redeemSuccessText;
    $(bannerPrefix + 'SuccessMeta').textContent = dict.redeemSuccessMeta(
      redemption.points_requested,
      Number(redemption.discount_value_qar || 0).toFixed(2),
      Number(redemption.discount_value_sar || 0).toFixed(2)
    );
  }

  async function submitRedemptionRequest(isHub) {
    if (state.redeemBusy) return;
    const prefix = isHub ? 'hubRedeem' : 'redeem';
    const errBox = $(prefix + 'FormError');
    if (errBox) errBox.classList.add('hidden');

    const formula = getActiveFormula();
    const minPts = Number(formula.min_redeem_points || 100);
    const input = $(prefix + 'PointsInput');
    const pts = Math.floor(Number(input ? input.value : 0));
    const available = isHub
      ? Number(state.hub?.customer?.available_points ?? state.hub?.customer?.points_balance ?? 0)
      : Number(state.order?.loyalty?.available_points ?? state.order?.loyalty?.total_points_balance ?? 0);

    if (!Number.isInteger(pts) || pts < minPts || pts > available) {
      if (errBox) {
        errBox.textContent = t().redeemNotEnough(minPts, available);
        errBox.classList.remove('hidden');
      }
      return;
    }

    state.redeemBusy = true;
    if (isHub) renderHub();
    else renderOrderLoyaltySection();

    try {
      const qs = isHub ? '?c=' + encodeURIComponent(state.token) : '?t=' + encodeURIComponent(state.token);
      const res = await fetch(API_BASE + '/api/portal/loyalty/redeem' + qs, {
        method: 'POST',
        headers: portalHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ points_requested: pts })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || t().netErr);
      }

      state.lastRedemption = data.redemption || null;

      if (isHub && state.hub) {
        state.hub.customer.points_balance = data.available_points;
        state.hub.customer.available_points = data.available_points;
        state.hub.customer.reserved_points = data.reserved_points;
        state.hub.customer.balance_value_qar = data.available_value_qar;
        state.hub.customer.available_value_qar = data.available_value_qar;
        state.hub.customer.available_value_sar = data.available_value_sar;
        state.hub.customer.reserved_value_qar = data.reserved_value_qar;
        state.hub.customer.reserved_value_sar = data.reserved_value_sar;
        if (state.hub.loyalty) {
          state.hub.loyalty.available_points = data.available_points;
          state.hub.loyalty.reserved_points = data.reserved_points;
          state.hub.loyalty.available_value_qar = data.available_value_qar;
          state.hub.loyalty.available_value_sar = data.available_value_sar;
          state.hub.loyalty.reserved_value_qar = data.reserved_value_qar;
          state.hub.loyalty.reserved_value_sar = data.reserved_value_sar;
          state.hub.loyalty.redemptions = [data.redemption].concat(state.hub.loyalty.redemptions || []);
        }
        state.hub.redemptions = [data.redemption].concat(state.hub.redemptions || []);
        state.selectedPointsHub = Math.min(data.available_points, minPts);
      } else if (state.order && state.order.loyalty) {
        const loy = state.order.loyalty;
        loy.available_points = data.available_points;
        loy.total_points_balance = data.available_points;
        loy.reserved_points = data.reserved_points;
        loy.available_value_qar = data.available_value_qar;
        loy.balance_value_qar = data.available_value_qar;
        loy.available_value_sar = data.available_value_sar;
        loy.reserved_value_qar = data.reserved_value_qar;
        loy.reserved_value_sar = data.reserved_value_sar;
        loy.redemptions = [data.redemption].concat(loy.redemptions || []);
        state.selectedPointsOrder = Math.min(data.available_points, minPts);
      }

      showToast(t().redeemSuccessTitle);
    } catch (err) {
      if (errBox) {
        errBox.textContent = err.message || t().netErr;
        errBox.classList.remove('hidden');
      } else {
        showToast(err.message || t().netErr);
      }
    } finally {
      state.redeemBusy = false;
      if (isHub) {
        renderHub();
        const banner = $('hubRedeemSuccessBanner');
        if (banner && !banner.classList.contains('hidden')) {
          banner.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      } else {
        renderOrderLoyaltySection();
        const banner = $('redeemSuccessBanner');
        if (banner && !banner.classList.contains('hidden')) {
          banner.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }
  }

  // ================= PRINTABLE CERTIFICATE MODAL =================
  function openPrintableCertificate(orderObj) {
    const dict = t();
    const wType = orderObj.warranty_type || 'account_standard';
    const requiresSecuring = orderObj.requires_securing !== false && wType === 'account_standard';
    const wDays = Number(orderObj.warranty_days || Math.max(1, Math.round((orderObj.warranty_hours || 72) / 24)));

    $('certPrintBtn').textContent = dict.certPrintAction;
    $('certCloseBtn').textContent = dict.certCloseAction;
    $('certTitleText').textContent = !requiresSecuring && orderObj.warranty_title ? orderObj.warranty_title : dict.certTitle;
    $('certVerifiedBadge').textContent = dict.certVerified;
    $('certHashLabel').textContent = dict.certHashLabel;

    const info = $('certInfoGrid');
    info.textContent = '';
    const confirmedTs = orderObj.secured_at || orderObj.confirmed_at;
    const fields = requiresSecuring
      ? [
          [dict.certFields.orderRef, '#' + orderObj.order_ref],
          [dict.certFields.product, orderObj.product_name || orderObj.service_title],
          [dict.certFields.amount, Number(orderObj.amount_qar || 0).toFixed(2) + ' ' + dict.qarUnit],
          [dict.certFields.delivered, formatDateSec(orderObj.delivered_at)],
          [dict.certFields.confirmed, formatDateSec(confirmedTs)],
          [dict.certFields.earlyBird, orderObj.early_bird_awarded ? '+15 ' + dict.ptsUnit : '—']
        ]
      : [
          [dict.certFields.orderRef, '#' + orderObj.order_ref],
          [dict.certFields.product, orderObj.product_name || orderObj.service_title],
          [dict.certFields.amount, Number(orderObj.amount_qar || 0).toFixed(2) + ' ' + dict.qarUnit],
          [dict.warrantyTypes[wType] || dict.warrantyTypes.account_standard, dict.warrantyDurationDays(wDays)],
          [dict.certFields.delivered, formatDateSec(orderObj.delivered_at)],
          [
            state.lang === 'ar' ? 'انتهاء الضمان' : 'Warranty Expires',
            formatDateSec(orderObj.warranty_expires_at || orderObj.expires_at)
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
    stepsContainer.classList.toggle('hidden', !requiresSecuring);
    if (requiresSecuring) {
      const stepLabels = dict.stepsByType[orderObj.service_type] || dict.stepsByType.default;
      const chk = orderObj.checklist || {};
      for (const k of CHECKLIST_KEYS) {
        const isDone = Boolean(chk[k]);
        const row = document.createElement('div');
        row.className = 'cert-check-row';
        const left = document.createElement('span');
        left.textContent = (isDone ? '✓ ' : '○ ') + stepLabels[k];
        const right = document.createElement('span');
        right.className = 'badge ' + (isDone ? 'badge-emerald' : 'badge-amber');
        right.textContent = isDone ? dict.stepDone : dict.stepPending;
        row.append(left, right);
        stepsContainer.appendChild(row);
      }
    }

    $('certHashValue').textContent =
      orderObj.verification_hash ||
      (!requiresSecuring
        ? (state.lang === 'ar' ? 'شهادة ضمان مفعلة تلقائياً من وقت التسليم' : 'Auto-active warranty certificate from delivery')
        : '—');
    $('certOverlay').classList.remove('hidden');
  }

  // ================= MODE 1: INDIVIDUAL ORDER (?t=) =================
  function switchPortalSection(sec) {
    const valid = ['warranty', 'history', 'loyalty', 'guide'];
    state.activeSection = valid.includes(sec) ? sec : 'warranty';

    const panels = {
      warranty: $('panelWarranty'),
      history: $('panelHistory'),
      loyalty: $('panelLoyalty'),
      guide: $('panelGuide')
    };
    const buttons = {
      warranty: $('tabBtnWarranty'),
      history: $('tabBtnHistory'),
      loyalty: $('tabBtnLoyalty'),
      guide: $('tabBtnGuide')
    };

    for (const key of valid) {
      const isAct = state.activeSection === key;
      if (panels[key]) panels[key].classList.toggle('hidden', !isAct);
      if (buttons[key]) {
        buttons[key].classList.toggle('active', isAct);
        buttons[key].setAttribute('aria-selected', isAct ? 'true' : 'false');
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateOrderCountdown() {
    if (state.mode !== 'order' || !state.order) return;
    const o = state.order;
    const dict = t();
    const now = nowSynced();
    const requiresSecuring = o.requires_securing !== false && (o.warranty_type || 'account_standard') === 'account_standard';
    const wType = o.warranty_type || 'account_standard';
    const isSecured = requiresSecuring && (Boolean(o.secured_at) || o.status === 'secured' || o.status === 'closed');
    const warrantyHours = Number(o.warranty_hours || 72);
    const warrantyDays = Number(o.warranty_days || Math.max(1, Math.round(warrantyHours / 24)));
    const totalSecs = requiresSecuring ? Math.max(1, warrantyHours * 3600) : Math.max(1, warrantyDays * 86400);
    const rem = Math.max(0, o.warranty_expires_at - now);

    const showDaysUnit = !requiresSecuring;
    $('timerDaysUnit').classList.toggle('hidden', !showDaysUnit);
    $('timerDaysColon').classList.toggle('hidden', !showDaysUnit);

    let days = 0;
    let hrs = 0;
    if (showDaysUnit) {
      days = Math.floor(rem / 86400);
      hrs = Math.floor((rem % 86400) / 3600);
      $('tDays').textContent = String(days).padStart(2, '0');
      $('lblDays').textContent = dict.days;
    } else {
      hrs = Math.floor(rem / 3600);
    }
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
        ring.setAttribute('stroke-dashoffset', '0');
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

      if (ring) ring.setAttribute('stroke-dashoffset', offset.toFixed(1));
      if (ringPct) ringPct.textContent = pctNum + '%';
      if (ringSub) {
        ringSub.textContent = showDaysUnit ? dict.ringTotalDays(warrantyDays) : dict.ringTotal(warrantyHours);
      }

      if (showDaysUnit && days >= 1) {
        $('heroPillText').textContent = dict.pillActiveDays(days);
      } else {
        const totalRemHrs = Math.floor(rem / 3600);
        $('heroPillText').textContent = totalRemHrs >= 1 ? dict.pillActive(totalRemHrs) : dict.pillActiveMins(Math.max(1, mins));
      }

      if (wType === 'gaming_account') {
        $('heroSub').textContent = dict.heroSubActiveGaming;
      } else if (wType === 'followers_boost') {
        $('heroSub').textContent = dict.heroSubActiveFollowers;
      } else {
        $('heroSub').textContent = dict.heroSubActive;
      }
    } else {
      heroCard.classList.add('is-expired');
      pill.classList.add('badge-danger');
      $('heroPillText').textContent = requiresSecuring ? dict.pillExpired : dict.pillExpiredNoSec;
      $('heroSub').textContent = requiresSecuring ? dict.heroSubExpired : dict.heroSubExpiredNoSec;
      if (ring) {
        ring.classList.add('is-urgent');
        ring.setAttribute('stroke-dashoffset', String(RING_CIRCUMFERENCE));
      }
      if (ringPct) ringPct.textContent = '0%';
      if (ringSub) ringSub.textContent = dict.ringExpired;
    }

    // Live tick any active timers inside the History tab too
    document.querySelectorAll('[data-hist-exp]').forEach((el) => {
      const exp = Number(el.getAttribute('data-hist-exp') || 0);
      el.textContent = dict.hubActivePill(formatHms(exp - now));
    });

    const ebLeft = (o.early_bird_eligible_until || 0) - now;
    const showEbPrompt = requiresSecuring && !isSecured && o.status !== 'disputed' && ebLeft > 0 && Boolean(o.loyalty);
    $('earlyBirdCallout').classList.toggle('hidden', !showEbPrompt);
    if (showEbPrompt) {
      const hLeft = Math.max(1, Math.ceil(ebLeft / 3600));
      $('earlyBirdCalloutText').textContent = dict.earlyBirdPrompt(o.early_bird_bonus_points || 15, hLeft);
    }

    // Live-hide the Claim CTA automatically the moment the warranty timer expires
    const canOpenClaim =
      rem > 0 &&
      o.status !== 'expired' &&
      o.status !== 'disputed' &&
      o.status !== 'cancelled' &&
      o.status !== 'closed' &&
      !o.active_claim;
    const ctaWrap = $('claimCtaWrap');
    if (ctaWrap) {
      ctaWrap.classList.toggle('hidden', !canOpenClaim);
    }
  }

  function renderOrderClaimSection() {
    const o = state.order;
    if (!o) return;
    const dict = t();
    const now = nowSynced();
    const rem = Math.max(0, (o.warranty_expires_at || 0) - now);
    const activeClaim = o.active_claim || null;
    const history = Array.isArray(o.claims_history) ? o.claims_history : [];
    const primaryClaim = activeClaim || (history.length > 0 ? history[0] : null);

    $('openClaimModalBtnText').textContent = dict.claimCtaBtn;

    const canOpenClaim =
      rem > 0 &&
      o.status !== 'expired' &&
      o.status !== 'disputed' &&
      o.status !== 'cancelled' &&
      o.status !== 'closed' &&
      !activeClaim;
    $('claimCtaWrap').classList.toggle('hidden', !canOpenClaim);

    const card = $('claimTimelineCard');
    if (!primaryClaim) {
      card.classList.add('hidden');
      return;
    }

    card.classList.remove(
      'hidden',
      'is-status-open',
      'is-status-sent_to_supplier',
      'is-status-resolved',
      'is-status-rejected'
    );
    card.classList.add('is-status-' + (primaryClaim.status || 'open'));

    $('claimTimelineTitle').textContent = dict.claimTimelineTitle;
    $('claimTimelineSub').textContent = primaryClaim.issue_category || '';
    $('claimTicketBadge').textContent = '#CLM-' + primaryClaim.id;

    const stBadge = $('claimStatusBadge');
    stBadge.textContent = dict.claimStatusLabels[primaryClaim.status] || primaryClaim.status;
    stBadge.className =
      'badge ' +
      (primaryClaim.status === 'resolved'
        ? 'badge-emerald'
        : primaryClaim.status === 'rejected'
          ? 'badge-danger'
          : primaryClaim.status === 'sent_to_supplier'
            ? 'badge-sky'
            : 'badge-amber');

    const stepsWrap = $('claimStepsWrap');
    stepsWrap.textContent = '';

    const makeStepRow = (label, stateCls, timeText) => {
      const row = document.createElement('div');
      row.className = 'claim-step-row' + (stateCls ? ' ' + stateCls : '');
      const left = document.createElement('span');
      const prefix =
        stateCls === 'is-done'
          ? '✓ '
          : stateCls === 'is-current'
            ? '● '
            : stateCls === 'is-rejected'
              ? '✕ '
              : '○ ';
      left.textContent = prefix + label;
      row.appendChild(left);
      if (timeText) {
        const right = document.createElement('span');
        right.className = 'claim-step-time tabular-nums';
        right.textContent = timeText;
        row.appendChild(right);
      }
      return row;
    };

    const st = primaryClaim.status;
    const createdFmt = formatDateIso(primaryClaim.created_at);
    const updatedFmt = formatDateIso(primaryClaim.updated_at);

    if (st === 'rejected') {
      stepsWrap.appendChild(makeStepRow(dict.claimTimelineSteps.received, 'is-done', createdFmt));
      stepsWrap.appendChild(makeStepRow(dict.claimTimelineSteps.rejected, 'is-rejected', updatedFmt));
    } else {
      stepsWrap.appendChild(makeStepRow(dict.claimTimelineSteps.received, 'is-done', createdFmt));
      const supState = st === 'sent_to_supplier' ? 'is-current' : st === 'resolved' ? 'is-done' : '';
      stepsWrap.appendChild(
        makeStepRow(
          dict.claimTimelineSteps.supplier,
          supState,
          st === 'sent_to_supplier' || st === 'resolved' ? updatedFmt : ''
        )
      );
      const resState = st === 'resolved' ? 'is-done' : '';
      stepsWrap.appendChild(
        makeStepRow(dict.claimTimelineSteps.resolved, resState, st === 'resolved' ? updatedFmt : '')
      );
    }

    const resBox = $('claimResolutionBox');
    const hasNote = Boolean(primaryClaim.resolution_note && String(primaryClaim.resolution_note).trim());
    resBox.classList.toggle('hidden', !hasNote);
    if (hasNote) {
      $('claimResolutionLabel').textContent = dict.claimResolutionLabel;
      $('claimResolutionText').textContent = primaryClaim.resolution_note;
    }

    const pastClaims = history.filter((c) => c.id !== primaryClaim.id);
    const pastWrap = $('claimPastHistoryWrap');
    pastWrap.classList.toggle('hidden', pastClaims.length === 0);
    if (pastClaims.length > 0) {
      $('claimPastHistoryTitle').textContent = dict.claimPastHistoryTitle;
      const pastList = $('claimPastHistoryList');
      pastList.textContent = '';
      for (const pc of pastClaims) {
        const row = document.createElement('div');
        row.className = 'claim-past-row';
        const info = document.createElement('span');
        info.textContent = '#CLM-' + pc.id + ' · ' + pc.issue_category;
        const badge = document.createElement('span');
        badge.className =
          'badge ' +
          (pc.status === 'resolved' ? 'badge-emerald' : pc.status === 'rejected' ? 'badge-danger' : 'badge-silver');
        badge.textContent = dict.claimStatusLabels[pc.status] || pc.status;
        row.append(info, badge);
        pastList.appendChild(row);
      }
    }
  }

  function openClaimModal() {
    const o = state.order;
    if (!o) return;
    const dict = t();
    const wType = o.warranty_type || 'account_standard';
    const requiresSecuring = o.requires_securing !== false && wType === 'account_standard';
    const isSecured = requiresSecuring && (Boolean(o.secured_at) || o.status === 'secured' || o.status === 'closed');

    const badge = $('claimModalTypeBadge');
    badge.className = 'badge ' + getWarrantyBadgeClass(wType);
    badge.textContent = dict.warrantyTypes[wType] || dict.warrantyTypes.account_standard;

    $('claimModalTitle').textContent = dict.claimModalTitles[wType] || dict.claimCtaBtn;
    $('claimModalOrderInfo').textContent = dict.claimOrderInfo(o.warranty_title || o.service_title, o.order_ref);
    $('claimModalCloseBtn').textContent = dict.claimCloseBtn;
    $('claimCancelBtn').textContent = dict.claimCancelBtn;
    $('claimDescLabel').textContent = dict.claimDescLabel;
    $('claimDescInput').setAttribute('placeholder', dict.claimDescPlaceholder);
    $('claimFormError').classList.add('hidden');
    $('claimFormError').textContent = '';

    const needsSecureNow = requiresSecuring && !isSecured;
    $('claimNeedSecureWarn').classList.toggle('hidden', !needsSecureNow);
    if (needsSecureNow) {
      $('claimNeedSecureWarnText').textContent = dict.claimNeedSecureWarn;
    }

    const isFollowers = wType === 'followers_boost';
    $('claimFollowersFields').classList.toggle('hidden', !isFollowers);
    $('claimCategoryWrap').classList.toggle('hidden', isFollowers);

    const cats = CLAIM_CATEGORIES_BY_TYPE[wType] || CLAIM_CATEGORIES_BY_TYPE.account_standard;
    if (isFollowers) {
      $('claimUsernameLabel').textContent = dict.claimUsernameLabel;
      $('claimCurrentCountLabel').textContent = dict.claimCurrentCountLabel;
      $('claimFollowersCatLabel').textContent = dict.claimFollowersCatLabel;
      $('claimPublicConfirmLabel').textContent = dict.claimPublicConfirmLabel;
      const sel = $('claimFollowersCatSelect');
      sel.textContent = '';
      for (const c of cats) {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c;
        sel.appendChild(opt);
      }
      $('claimSubmitBtnText').textContent = dict.claimSubmitBoostBtn;
    } else {
      $('claimCategoryLabel').textContent = dict.claimCategoryLabel;
      const sel = $('claimCategorySelect');
      sel.textContent = '';
      for (const c of cats) {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c;
        sel.appendChild(opt);
      }
      $('claimSubmitBtnText').textContent = dict.claimSubmitBtn;
    }

    $('claimUsernameInput').value = '';
    $('claimCurrentCountInput').value = '';
    $('claimPublicConfirmCheck').checked = false;
    $('claimDescInput').value = '';
    $('claimSubmitBtn').disabled = state.claimBusy || needsSecureNow;

    $('claimModalOverlay').classList.remove('hidden');
  }

  function closeClaimModal() {
    $('claimModalOverlay').classList.add('hidden');
  }

  async function submitWarrantyClaim(e) {
    e.preventDefault();
    if (!state.order || state.claimBusy) return;
    const o = state.order;
    const dict = t();
    const wType = o.warranty_type || 'account_standard';
    const isFollowers = wType === 'followers_boost';
    const errEl = $('claimFormError');
    errEl.classList.add('hidden');
    errEl.textContent = '';

    const payload = {
      token: state.token,
      description: $('claimDescInput').value.trim()
    };

    if (isFollowers) {
      payload.account_username = $('claimUsernameInput').value.trim();
      payload.public_confirmed = $('claimPublicConfirmCheck').checked;
      payload.issue_category = $('claimFollowersCatSelect').value;
      const rawCnt = $('claimCurrentCountInput').value.trim();
      if (rawCnt !== '') {
        payload.current_count = Number(rawCnt);
      }
    } else {
      payload.issue_category = $('claimCategorySelect').value;
    }

    state.claimBusy = true;
    $('claimSubmitBtn').disabled = true;
    $('claimSubmitBtnText').textContent = dict.claimSubmitting;

    try {
      const res = await fetch(
        API_BASE + '/api/portal/claims?t=' + encodeURIComponent(state.token),
        {
          method: 'POST',
          headers: portalHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify(payload)
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || dict.netErr);
      }
      state.order.active_claim = data.active_claim || data.claim || null;
      if (Array.isArray(data.claims_history)) {
        state.order.claims_history = data.claims_history;
      } else if (data.claim) {
        state.order.claims_history = [data.claim].concat(state.order.claims_history || []);
      }
      closeClaimModal();
      renderOrderClaimSection();
      showToast(dict.claimSuccessToast);
    } catch (err) {
      errEl.textContent = err.message || dict.netErr;
      errEl.classList.remove('hidden');
    } finally {
      state.claimBusy = false;
      $('claimSubmitBtn').disabled = false;
      $('claimSubmitBtnText').textContent = isFollowers ? dict.claimSubmitBoostBtn : dict.claimSubmitBtn;
    }
  }

  function renderOrderHistorySection() {
    const o = state.order;
    const dict = t();
    $('historyBackBtnText').textContent = dict.backToCountdown;
    $('historyBackBottomText').textContent = dict.backToCountdown;
    $('histActiveTitle').textContent = dict.histActiveTitle;
    $('histActiveSub').textContent = dict.histActiveSub;
    $('histExpiredTitle').textContent = dict.histExpiredTitle;
    $('histExpiredSub').textContent = dict.histExpiredSub;
    $('warrantyToHistoryText').textContent = dict.viewHistoryShortcut;

    const hist = o.warranty_history || { active_warranties: [], expired_warranties: [], total_count: 0 };
    const total = Number(hist.total_count || ((hist.active_warranties || []).length + (hist.expired_warranties || []).length));
    $('tabHistoryBadge').classList.toggle('hidden', total <= 0);
    $('tabHistoryBadge').textContent = String(total);

    renderWarrantyHistoryLists(
      $('histActiveList'),
      $('histExpiredList'),
      $('histExpiredEmpty'),
      $('histActiveCount'),
      $('histExpiredCount'),
      hist,
      true
    );
  }

  function renderOrderGuideSection() {
    const dict = t();
    const formula = getActiveFormula();
    const curTierKey = state.order?.loyalty?.tier?.key || state.order?.tier?.key || null;

    $('guideBackBtnText').textContent = dict.backToCountdown;
    $('guideBackBottomText').textContent = dict.backToCountdown;
    $('guideHeroTitle').textContent = dict.guideHeroTitle;
    $('guideHeroSub').textContent = dict.guideHeroSub;
    $('guideClaimNowText').textContent = dict.guideClaimNow;

    renderLoyaltyGuideInto($('guideSectionsWrap'), formula, curTierKey);
  }

  function renderOrderLoyaltySection() {
    const o = state.order;
    const loy = o && o.loyalty;
    const dict = t();
    const formula = getActiveFormula();

    $('loyaltyBackBtnText').textContent = dict.backToCountdown;
    $('tabWarrantyLabel').textContent = dict.tabWarranty;
    $('tabHistoryLabel').textContent = dict.tabHistory;
    $('tabLoyaltyLabel').textContent = dict.tabLoyalty;
    $('tabGuideLabel').textContent = dict.tabGuide;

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
      $('tabLoyaltyBadge').classList.add('hidden');
      $('loyaltyTeaserBtn').classList.add('hidden');
      $('loyDashboardWrap').classList.add('hidden');
      $('loyNoAccountCard').classList.remove('hidden');
      $('loyNoAccountTitle').textContent = dict.loyNoAccountTitle;
      $('loyNoAccountDesc').textContent = dict.loyNoAccountDesc;
      $('loyNoAccountGuideBtn').textContent = dict.loyNoAccountGuideBtn;
      return;
    }

    $('loyNoAccountCard').classList.add('hidden');
    $('loyDashboardWrap').classList.remove('hidden');

    const avail = Number(loy.available_points ?? loy.total_points_balance ?? 0);
    const reserved = Number(loy.reserved_points || 0);
    const availQar = Number(loy.available_value_qar ?? loy.balance_value_qar ?? 0);
    const availSar = Number(loy.available_value_sar ?? (availQar * Number(formula.sar_per_qar || 1.03)));
    const resQar = Number(loy.reserved_value_qar ?? 0);
    const resSar = Number(loy.reserved_value_sar ?? (resQar * Number(formula.sar_per_qar || 1.03)));

    const earned = Number(loy.points_earned_this_order || 0) + (o.early_bird_awarded ? (o.early_bird_bonus_points || 15) : 0);
    const leftToNext = avail < 100 ? (100 - avail) : (100 - (avail % 100));
    const progressPct = avail < 100 ? Math.min(100, avail) : (avail % 100);
    const tier = loy.tier || o.tier || { key: 'bronze', label_ar: 'برونزي', label_en: 'Bronze', points_per_50_qar: 30, tier_progress_percent: 0 };

    $('tabLoyaltyBadge').classList.remove('hidden');
    $('tabLoyaltyBadge').textContent = avail + ' ' + dict.ptsUnit;

    // Teaser on Warranty tab
    $('loyaltyTeaserBtn').classList.remove('hidden');
    $('teaserHeading').textContent = dict.teaserHeading;
    $('teaserEarnedBadge').classList.toggle('hidden', earned <= 0);
    if (earned > 0) $('teaserEarnedBadge').textContent = dict.teaserEarned(earned);
    $('teaserBalance').textContent = avail + ' ' + dict.ptsUnit + ' (' + formatDual(availQar, availSar) + ')';
    $('teaserArrow').textContent = dict.teaserCta;
    setBarPercent($('teaserBarFill'), Math.max(avail > 0 ? 5 : 0, progressPct));
    $('teaserBarFill').classList.toggle('is-emerald', avail >= 100);
    $('teaserSub').textContent = reserved > 0
      ? dict.loyReservedHeld(resQar.toFixed(2), resSar.toFixed(2))
      : dict.loyMilestoneSubLeft(leftToNext);

    // Loyalty Dashboard KPI Hero
    $('loyHeroLabel').textContent = dict.loyHeroLabel;
    applyVipPillStyle($('loyTierPill'), tier);
    $('loyKpiAvailLabel').textContent = dict.loyKpiAvailLabel;
    $('loyHeroBalance').textContent = avail.toLocaleString('en-US') + ' ' + dict.ptsUnit;
    $('loyHeroDualVal').textContent = '= ' + formatDual(availQar, availSar);

    $('loyKpiReservedLabel').textContent = dict.loyKpiReservedLabel;
    $('loyKpiReservedBox').classList.toggle('is-reserved-active', reserved > 0);
    $('loyReservedBalance').textContent = (reserved > 0 ? '⏳ ' : '') + reserved.toLocaleString('en-US') + ' ' + dict.ptsUnit;
    $('loyReservedDualVal').textContent = reserved > 0
      ? dict.loyReservedHeld(resQar.toFixed(2), resSar.toFixed(2))
      : dict.loyReservedNone;

    $('loyOrderEarnedPill').classList.toggle('hidden', earned <= 0);
    if (earned > 0) $('loyOrderEarnedPill').textContent = dict.loyOrderEarned(earned);

    // Tier progress
    const tierLbl = state.lang === 'ar' ? tier.label_ar : tier.label_en;
    const tierPct = Number(tier.tier_progress_percent || 0);
    $('loyTierNameText').textContent = dict.hubTierLabel(tierLbl);
    $('loyTierPctBadge').textContent = tierPct + '%';
    setBarPercent($('loyTierFill'), tierPct);
    if (tier.next_tier_key) {
      const nextLbl = state.lang === 'ar' ? tier.next_tier_label_ar : tier.next_tier_label_en;
      $('loyTierNextSub').textContent = dict.hubTierNext(tier.points_to_next_tier, nextLbl);
    } else {
      $('loyTierNextSub').textContent = dict.hubTierMax;
    }

    $('loyRuleText').textContent = dict.loyRule(
      tier.points_per_50_qar || 30,
      Number(formula.qar_per_100_points || 2).toFixed(2),
      Number(formula.sar_per_100_points || 2.06).toFixed(2)
    );
    $('openRedeemPanelBtnText').textContent = dict.openRedeemPanelBtn;
    $('loyaltyToGuideText').textContent = dict.loyaltyToGuideBtn;

    // Success Banner
    renderSuccessBanner('redeem', state.lastRedemption);

    // Interactive Claim Panel
    setupRedeemControls({
      prefix: 'redeem',
      availablePoints: avail,
      formula,
      selectedVal: state.selectedPointsOrder,
      onSelectChange: (v) => { state.selectedPointsOrder = v; }
    });

    // Redemptions History
    $('redemptionsHistoryTitle').textContent = dict.redemptionsHistoryTitle;
    renderRedemptionsHistory($('redemptionsHistoryList'), $('redemptionsHistoryCount'), loy.redemptions || []);

    // Next 100-pt milestone
    $('loyMilestoneTitle').textContent = avail < 100 ? dict.loyMilestoneFirst : dict.loyMilestoneNext;
    $('loyMilestonePct').textContent = progressPct + '%';
    setBarPercent($('loyMilestoneFill'), progressPct);
    $('loyMilestoneFill').classList.toggle('is-emerald', avail >= 100);
    $('loyMilestoneSub').textContent = dict.loyMilestoneSubLeft(leftToNext);

    $('loyHistoryTitle').textContent = dict.loyHistoryTitle;
    renderLedgerRows($('loyHistoryCard'), loy.recent_history || [], false);
  }

  function renderOrder() {
    const o = state.order;
    if (!o) return;
    const dict = t();
    applyDirection();

    $('loadingCard').classList.add('hidden');
    $('errorCard').classList.add('hidden');
    $('hubContent').classList.add('hidden');
    if ($('catalogContent')) $('catalogContent').classList.add('hidden');
    if ($('catalogCartBar')) $('catalogCartBar').classList.add('hidden');
    $('orderContent').classList.remove('hidden');

    const wType = o.warranty_type || 'account_standard';
    const requiresSecuring = o.requires_securing !== false && wType === 'account_standard';
    const warrantyDays = Number(o.warranty_days || Math.max(1, Math.round((o.warranty_hours || 72) / 24)));

    $('orderRefBadge').textContent = dict.orderPrefix + o.order_ref;

    const heroCard = $('heroCard');
    heroCard.classList.remove('is-warranty-gaming', 'is-warranty-followers');
    if (wType === 'gaming_account') heroCard.classList.add('is-warranty-gaming');
    else if (wType === 'followers_boost') heroCard.classList.add('is-warranty-followers');

    const wtBadge = $('warrantyTypeBadge');
    wtBadge.className = 'badge ' + getWarrantyBadgeClass(wType);
    wtBadge.textContent = dict.warrantyTypes[wType] || dict.warrantyTypes.account_standard;

    const durBadge = $('warrantyDurationBadge');
    durBadge.textContent = requiresSecuring
      ? dict.warrantyDurationHours(o.warranty_hours || 72)
      : dict.warrantyDurationDays(warrantyDays);

    if (!requiresSecuring) {
      $('heroTitle').textContent = o.warranty_title || dict.warrantyTypes[wType] || o.service_title;
    } else {
      $('heroTitle').textContent = dict.heroTitle(o.warranty_hours || 72);
    }

    const autoBanner = $('autoSecuredBanner');
    autoBanner.classList.toggle('hidden', requiresSecuring);
    if (!requiresSecuring) {
      $('autoSecuredBannerText').textContent =
        wType === 'gaming_account' ? dict.autoSecuredGaming : dict.autoSecuredFollowers;
    }

    $('serviceTypeLabel').textContent = dict.serviceTypes[o.service_type] || dict.serviceTypes.other;
    $('serviceTitleText').textContent = o.service_title;
    $('checklistHeading').textContent = dict.checklistHeading;
    $('noticeText').textContent = dict.notice;

    renderWarrantyTermsCard(o);

    const isSecured = requiresSecuring && (Boolean(o.secured_at) || o.status === 'secured' || o.status === 'closed');
    const isDisputed = o.status === 'disputed';
    const locked = isSecured || isDisputed;

    $('disputedBox').classList.toggle('hidden', !isDisputed);
    if (isDisputed) {
      $('disputedTitle').textContent = dict.disputedTitle;
      $('disputedText').textContent = dict.disputedText;
    }

    $('securingChecklistCard').classList.toggle('hidden', !requiresSecuring);
    if (requiresSecuring) {
      const doneCount = CHECKLIST_KEYS.filter((k) => Boolean(o.checklist[k])).length;
      const fill = $('checklistBarFill');
      setBarPercent(fill, doneCount * 25);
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
      $('confirmBtn').disabled = locked || doneCount < 4 || state.busy || state.checklistInFlight > 0;
      $('confirmBtnText').textContent = state.busy ? dict.confirming : dict.confirmBtn;
    }

    $('securedCard').classList.toggle('hidden', !requiresSecuring || !isSecured);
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
    renderOrderClaimSection();
    renderOrderReviewSection();
    renderOrderHistorySection();
    renderOrderLoyaltySection();
    renderOrderGuideSection();
    switchPortalSection(state.activeSection);
  }

  function toggleChecklistItem(key, nextValue) {
    if (!state.order || state.busy) return;
    const prev = Boolean(state.order.checklist[key]);
    state.order.checklist[key] = nextValue;
    state.checklistInFlight += 1;
    renderOrder();

    const pill = $('checklistSaving');
    pill.textContent = t().saving;
    pill.classList.remove('hidden');

    state.checklistChain = state.checklistChain
      .catch(() => {})
      .then(async () => {
        try {
          const res = await fetch(
            API_BASE + '/api/public/order/checklist?t=' + encodeURIComponent(state.token),
            {
              method: 'POST',
              headers: portalHeaders({ 'Content-Type': 'application/json' }),
              body: JSON.stringify({ [key]: nextValue })
            }
          );
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(data.error || t().netErr);
          }
          if (data.server_now) {
            state.clockOffset = data.server_now - Math.floor(Date.now() / 1000);
          }
          state.checklistInFlight = Math.max(0, state.checklistInFlight - 1);
          if (state.checklistInFlight === 0) {
            state.order.checklist = data.checklist || state.order.checklist;
            pill.textContent = t().saved;
            setTimeout(() => {
              if (state.checklistInFlight === 0) pill.classList.add('hidden');
            }, 1000);
          }
          renderOrder();
        } catch (err) {
          state.checklistInFlight = Math.max(0, state.checklistInFlight - 1);
          state.order.checklist[key] = prev;
          if (state.checklistInFlight === 0) {
            pill.classList.add('hidden');
          }
          renderOrder();
          showToast(err.message);
        }
      });
  }

  async function confirmSecured() {
    if (!state.order || state.busy) return;
    state.busy = true;
    renderOrder();

    try {
      const res = await fetch(
        API_BASE + '/api/public/order/confirm?t=' + encodeURIComponent(state.token),
        {
          method: 'POST',
          headers: portalHeaders()
        }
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
          const nextAvail = Number(state.order.loyalty.available_points ?? state.order.loyalty.total_points_balance ?? 0) + ebPts;
          const { qar, sar } = computeDiscountFromPoints(nextAvail, getActiveFormula());
          state.order.loyalty.available_points = nextAvail;
          state.order.loyalty.total_points_balance = nextAvail;
          state.order.loyalty.available_value_qar = qar;
          state.order.loyalty.balance_value_qar = qar;
          state.order.loyalty.available_value_sar = sar;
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
  function switchHubSection(sec) {
    const valid = ['loyalty', 'history', 'guide'];
    state.activeHubSection = valid.includes(sec) ? sec : 'loyalty';

    const panels = {
      loyalty: $('hubPanelLoyalty'),
      history: $('hubPanelHistory'),
      guide: $('hubPanelGuide')
    };
    const buttons = {
      loyalty: $('hubTabLoyaltyBtn'),
      history: $('hubTabHistoryBtn'),
      guide: $('hubTabGuideBtn')
    };

    for (const key of valid) {
      const isAct = state.activeHubSection === key;
      if (panels[key]) panels[key].classList.toggle('hidden', !isAct);
      if (buttons[key]) {
        buttons[key].classList.toggle('active', isAct);
        buttons[key].setAttribute('aria-selected', isAct ? 'true' : 'false');
      }
    }
  }

  function renderHub() {
    if (!state.hub) return;
    const dict = t();
    const c = state.hub.customer;
    const formula = getActiveFormula();
    applyDirection();

    $('loadingCard').classList.add('hidden');
    $('errorCard').classList.add('hidden');
    $('orderContent').classList.add('hidden');
    $('hubContent').classList.remove('hidden');
    if ($('catalogContent')) $('catalogContent').classList.add('hidden');
    if ($('catalogCartBar')) $('catalogCartBar').classList.add('hidden');

    $('orderRefBadge').textContent = dict.hubHeaderBadge;
    $('hubTabLoyaltyLabel').textContent = dict.tabLoyalty;
    $('hubTabHistoryLabel').textContent = dict.tabHistory;
    $('hubTabGuideLabel').textContent = dict.tabGuide;

    // Card 1: Digital Loyalty KPIs
    $('hubCustName').textContent = c.name || dict.hubGuestName;
    $('hubCustPhone').textContent = c.phone_masked;
    applyVipPillStyle($('hubVipBadge'), c.tier);

    const bal = Number(c.available_points ?? c.points_balance ?? 0);
    const reserved = Number(c.reserved_points || 0);
    const balQar = Number(c.available_value_qar ?? c.balance_value_qar ?? 0);
    const balSar = Number(c.available_value_sar ?? (balQar * Number(formula.sar_per_qar || 1.03)));
    const resQar = Number(c.reserved_value_qar ?? 0);
    const resSar = Number(c.reserved_value_sar ?? (resQar * Number(formula.sar_per_qar || 1.03)));
    const leftMilestone = bal < 100 ? (100 - bal) : Number(c.points_to_next_milestone || (100 - (bal % 100)));
    const pct = bal < 100 ? Math.min(100, bal) : (bal % 100);

    $('hubKpiAvailLabel').textContent = dict.loyKpiAvailLabel;
    $('hubBalancePts').textContent = bal.toLocaleString('en-US') + ' ' + dict.ptsUnit;
    $('hubBalanceDualVal').textContent = '= ' + formatDual(balQar, balSar);

    $('hubKpiReservedLabel').textContent = dict.loyKpiReservedLabel;
    $('hubKpiReservedBox').classList.toggle('is-reserved-active', reserved > 0);
    $('hubReservedPts').textContent = (reserved > 0 ? '⏳ ' : '') + reserved.toLocaleString('en-US') + ' ' + dict.ptsUnit;
    $('hubReservedDualVal').textContent = reserved > 0
      ? dict.loyReservedHeld(resQar.toFixed(2), resSar.toFixed(2))
      : dict.loyReservedNone;

    $('hubBalanceQar').textContent = dict.loyRule(
      c.tier?.points_per_50_qar || 30,
      Number(formula.qar_per_100_points || 2).toFixed(2),
      Number(formula.sar_per_100_points || 2.06).toFixed(2)
    );

    setBarPercent($('hubRewardFill'), Math.max(bal > 0 ? 5 : 0, pct));
    $('hubRewardSub').textContent = dict.loyMilestoneSubLeft(leftMilestone);

    if (c.tier && c.tier.next_tier_key) {
      const nextLbl = state.lang === 'ar' ? c.tier.next_tier_label_ar : c.tier.next_tier_label_en;
      $('hubTierProgressWrap').textContent = dict.hubTierNext(c.tier.points_to_next_tier, nextLbl);
    } else {
      $('hubTierProgressWrap').textContent = dict.hubTierMax;
    }

    // Hub Success Banner & Interactive Claim Form
    renderSuccessBanner('hubRedeem', state.lastRedemption);
    setupRedeemControls({
      prefix: 'hubRedeem',
      availablePoints: bal,
      formula,
      selectedVal: state.selectedPointsHub,
      onSelectChange: (v) => { state.selectedPointsHub = v; }
    });

    // Hub Redemptions History
    $('hubRedemptionsTitle').textContent = dict.redemptionsHistoryTitle;
    renderRedemptionsHistory($('hubRedemptionsList'), $('hubRedemptionsCount'), state.hub.redemptions || []);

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

    // Hub Panel 2: Warranty & Order History
    $('hubOrdersActiveTitle').textContent = dict.histActiveTitle;
    $('hubOrdersExpiredTitle').textContent = dict.histExpiredTitle;
    renderWarrantyHistoryLists(
      $('hubActiveOrdersList'),
      $('hubPastOrdersList'),
      $('hubExpiredEmpty'),
      $('hubOrdersActiveCount'),
      $('hubOrdersExpiredCount'),
      state.hub.warranty_history || { active_warranties: [], expired_warranties: [] },
      false
    );

    // Hub Panel 3: Full Loyalty Guide
    $('hubGuideHeroTitle').textContent = dict.guideHeroTitle;
    $('hubGuideHeroSub').textContent = dict.guideHeroSub;
    $('hubGuideClaimNowText').textContent = dict.guideClaimNow;
    renderLoyaltyGuideInto($('hubGuideSectionsWrap'), formula, c.tier ? c.tier.key : null);

    // Full Points Ledger
    $('hubLedgerTitle').textContent = dict.loyHistoryTitle;
    renderLedgerRows($('hubLedgerList'), state.hubLedgerItems, true);

    const moreBtn = $('hubLoadMoreBtn');
    moreBtn.classList.toggle('hidden', state.hubLedgerNextOffset === null);
    moreBtn.disabled = state.loadingMoreLedger;
    moreBtn.textContent = dict.hubLoadMore;

    // Upgrade Pack 9: Browse Catalog CTA, Quick Reorder Strip & Smart Related Services
    if ($('hubBrowseCatalogText')) $('hubBrowseCatalogText').textContent = dict.hubBrowseCatalogBtn;
    if ($('hubRelatedBrowseText')) $('hubRelatedBrowseText').textContent = dict.hubRelatedBrowseBtn;

    renderHubQuickReorderSection();
    renderHubRelatedServices();

    switchHubSection(state.activeHubSection);
  }

  function renderHubQuickReorderSection() {
    const sec = $('hubQuickReorderCard');
    const list = $('hubQuickReorderList');
    if (!sec || !list || !state.hub) return;
    const dict = t();
    const wh = state.hub.warranty_history || {};
    const combined = [
      ...(wh.active_warranties || []),
      ...(wh.expired_warranties || [])
    ].slice(0, 4);

    if (!combined.length) {
      sec.classList.add('hidden');
      return;
    }
    sec.classList.remove('hidden');
    $('hubQuickReorderTitle').textContent = dict.hubQuickReorderTitle;
    $('hubQuickReorderSub').textContent = dict.hubQuickReorderSub;
    $('hubViewAllOrdersText').textContent = dict.hubViewAllOrdersBtn;

    list.textContent = '';
    for (const item of combined) {
      const card = document.createElement('div');
      card.className = 'order-row';
      const main = document.createElement('div');
      main.className = 'order-row-main';

      const top = document.createElement('div');
      top.className = 'order-row-top';
      const ref = document.createElement('span');
      ref.className = 'order-ref-mono';
      ref.textContent = '#' + item.order_ref;
      const amtBadge = document.createElement('span');
      amtBadge.className = 'badge badge-silver tabular-nums';
      amtBadge.textContent = formatCleanMoney(item.amount_qar || 0) + ' ' + dict.qarUnit;
      top.append(ref, amtBadge);

      const title = document.createElement('div');
      title.className = 'order-row-title';
      title.textContent = item.product_name || item.service_title || '';

      main.append(top, title);
      appendHubReorderButtons(main, item);
      card.appendChild(main);
      list.appendChild(card);
    }
  }

  function renderHubRelatedServices() {
    const sec = $('hubRelatedServicesSection');
    const grid = $('hubRelatedServicesGrid');
    if (!sec || !grid || !state.hub) return;
    const dict = t();
    const items = Array.isArray(state.hub.related_services) ? state.hub.related_services : [];
    if (!items.length) {
      sec.classList.add('hidden');
      return;
    }

    sec.classList.remove('hidden');
    $('hubRelatedServicesTitle').textContent = dict.hubRelatedTitle;
    $('hubRelatedServicesSub').textContent = dict.hubRelatedSub;
    grid.textContent = '';

    for (const svc of items) {
      const card = document.createElement('article');
      card.className = 'svc-card';

      const relType = svc.relation_type || 'related';
      const relLabel = (dict.relationBadges && dict.relationBadges[relType]) || dict.relationBadges.related;
      const relBadgeClass =
        relType === 'upgrade' ? 'badge-gold' : relType === 'addon' ? 'badge-emerald' : 'badge-brand';

      const thumb = buildProductThumbEl(svc, relLabel, relBadgeClass);
      const body = document.createElement('div');
      body.className = 'svc-body';

      const metaRow = document.createElement('div');
      metaRow.className = 'svc-meta-row';
      const delPill = document.createElement('span');
      delPill.className = 'badge badge-silver';
      delPill.textContent = svc.delivery_time_ar || 'تسليم سريع';
      metaRow.appendChild(delPill);

      const title = document.createElement('h3');
      title.className = 'svc-title';
      title.textContent = svc.name_ar || '';

      const priceRow = document.createElement('div');
      priceRow.className = 'svc-price-row tabular-nums';
      const pMain = document.createElement('span');
      pMain.className = 'svc-price-main';
      pMain.textContent = formatCleanMoney(svc.price_qar) + ' ' + dict.qarUnit;
      const pSub = document.createElement('span');
      pSub.className = 'svc-price-sub';
      pSub.textContent = '(' + formatCleanMoney(svc.price_sar) + ' ' + dict.sarUnit + ')';
      priceRow.append(pMain, pSub);

      const actions = document.createElement('div');
      actions.className = 'svc-actions';

      const siteLink = document.createElement('a');
      siteLink.href = svc.store_url && svc.store_url.startsWith('https://') ? svc.store_url : 'https://topupes.store';
      siteLink.target = '_blank';
      siteLink.rel = 'noopener noreferrer';
      siteLink.className = 'btn btn-secondary btn-sm';
      siteLink.textContent = dict.orderFromSiteBtn;

      const waLink = document.createElement('a');
      waLink.href = svc.wa_order_url || buildSupportWaUrl(svc.name_ar || '');
      waLink.target = '_blank';
      waLink.rel = 'noopener noreferrer';
      waLink.className = 'btn btn-emerald btn-sm';
      waLink.textContent = dict.orderViaWaBtn;

      actions.append(siteLink, waLink);
      body.append(metaRow, title);
      if (svc.short_desc_ar) {
        const desc = document.createElement('p');
        desc.className = 'svc-desc';
        desc.textContent = svc.short_desc_ar;
        body.appendChild(desc);
      }
      body.append(priceRow, actions);
      card.append(thumb, body);
      grid.appendChild(card);
    }
  }

  // ================= MODE 3: INTERACTIVE PUBLIC CATALOG (?catalog=1) =================
  function getCatalogCartEntries() {
    const services = (state.catalogData && state.catalogData.services) || [];
    const byId = new Map(services.map((s) => [String(s.id), s]));
    const entries = [];
    for (const [idStr, qty] of Object.entries(state.catalogCart || {})) {
      const q = Number(qty || 0);
      if (q <= 0) continue;
      const svc = byId.get(idStr);
      if (!svc) continue;
      entries.push({ service: svc, qty: q });
    }
    return entries;
  }

  function buildCatalogCartWaUrl() {
    const entries = getCatalogCartEntries();
    const waDigits = (state.catalogData && state.catalogData.store_whatsapp) || SUPPORT_WA_NUMBER;
    const rate = Number((state.catalogData && state.catalogData.exchange_rate) || 1.03);
    const note = ($('catalogCartNoteInput') && $('catalogCartNoteInput').value.trim()) || '';

    let totalQar = 0;
    const lines = [
      'أهلاً فريق توب اب (TopUpEs)',
      'أرغب بتأكيد الطلب السريع التالي:'
    ];
    for (const entry of entries) {
      const subQar = Math.round((Number(entry.service.price_qar || 0) * entry.qty + Number.EPSILON) * 100) / 100;
      totalQar += subQar;
      lines.push('• ' + entry.service.name_ar + ' × ' + entry.qty + ' (' + formatCleanMoney(subQar) + ' ر.ق)');
    }
    totalQar = Math.round((totalQar + Number.EPSILON) * 100) / 100;
    const totalSar = Math.round((totalQar * rate + Number.EPSILON) * 100) / 100;
    lines.push('');
    lines.push('الإجمالي: ' + formatCleanMoney(totalQar) + ' ر.ق (' + formatCleanMoney(totalSar) + ' ر.س)');
    if (note) {
      lines.push('• الحساب / الملاحظة: ' + note);
    }
    lines.push('', 'بانتظار تأكيدكم وبيانات الدفع، شكراً لكم 🤍');
    return 'https://wa.me/' + encodeURIComponent(waDigits) + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  function renderCatalogCartUI() {
    const dict = t();
    const entries = getCatalogCartEntries();
    const totalQty = entries.reduce((sum, e) => sum + e.qty, 0);
    const rate = Number((state.catalogData && state.catalogData.exchange_rate) || 1.03);
    const totalQar = Math.round((entries.reduce((sum, e) => sum + Number(e.service.price_qar || 0) * e.qty, 0) + Number.EPSILON) * 100) / 100;
    const totalSar = Math.round((totalQar * rate + Number.EPSILON) * 100) / 100;

    const bar = $('catalogCartBar');
    if (bar) {
      bar.classList.toggle('hidden', state.mode !== 'catalog' || totalQty === 0);
    }
    if (totalQty > 0) {
      const waUrl = buildCatalogCartWaUrl();
      $('catalogCartBarCount').textContent = dict.catalogCartItemsCount(totalQty);
      $('catalogCartBarTotal').textContent =
        formatCleanMoney(totalQar) + ' ' + dict.qarUnit + ' · ' + formatCleanMoney(totalSar) + ' ' + dict.sarUnit;
      $('catalogCartOpenBtnText').textContent = dict.catalogCartOpenBtn;
      $('catalogCartQuickWaText').textContent = dict.catalogCartQuickWaBtn;
      $('catalogCartQuickWaBtn').setAttribute('href', waUrl);

      $('catalogCartModalTitle').textContent = dict.catalogCartModalTitle;
      $('catalogCartModalSub').textContent = dict.catalogCartModalSub;
      $('catalogCartCloseBtn').textContent = dict.catalogCartCloseBtn;
      $('catalogCartNoteLabel').textContent = dict.catalogCartNoteLabel;
      $('catalogCartNoteInput').placeholder = dict.catalogCartNotePlaceholder;
      $('catalogCartTotalLabel').textContent = dict.catalogCartTotalLabel;
      $('catalogCartTotalQar').textContent = formatCleanMoney(totalQar) + ' ' + dict.qarUnit;
      $('catalogCartTotalSar').textContent = formatCleanMoney(totalSar) + ' ' + dict.sarUnit;
      $('catalogCartConfirmWaText').textContent = dict.catalogCartConfirmWaBtn;
      $('catalogCartConfirmWaBtn').setAttribute('href', waUrl);
      $('catalogCartClearBtn').textContent = dict.catalogCartClearBtn;

      const list = $('catalogCartItemsList');
      list.textContent = '';
      for (const entry of entries) {
        const row = document.createElement('div');
        row.className = 'cart-item-row';

        const info = document.createElement('div');
        info.className = 'cart-item-info';
        const nm = document.createElement('span');
        nm.className = 'cart-item-name';
        nm.textContent = entry.service.name_ar;
        const pr = document.createElement('span');
        pr.className = 'cart-item-price tabular-nums';
        const subQar = Number(entry.service.price_qar || 0) * entry.qty;
        const subSar = subQar * rate;
        pr.textContent =
          formatCleanMoney(subQar) + ' ' + dict.qarUnit + ' (' + formatCleanMoney(subSar) + ' ' + dict.sarUnit + ')';
        info.append(nm, pr);

        const ctrls = document.createElement('div');
        ctrls.className = 'cart-qty-controls';
        const minusBtn = document.createElement('button');
        minusBtn.type = 'button';
        minusBtn.className = 'cart-qty-btn';
        minusBtn.textContent = '−';
        minusBtn.setAttribute('aria-label', 'Decrease quantity');
        minusBtn.addEventListener('click', () => updateCatalogCartQty(entry.service.id, -1));

        const qtyVal = document.createElement('span');
        qtyVal.className = 'cart-qty-val tabular-nums';
        qtyVal.textContent = String(entry.qty);

        const plusBtn = document.createElement('button');
        plusBtn.type = 'button';
        plusBtn.className = 'cart-qty-btn';
        plusBtn.textContent = '+';
        plusBtn.setAttribute('aria-label', 'Increase quantity');
        plusBtn.addEventListener('click', () => updateCatalogCartQty(entry.service.id, 1));

        ctrls.append(minusBtn, qtyVal, plusBtn);
        row.append(info, ctrls);
        list.appendChild(row);
      }
    } else if ($('catalogCartOverlay')) {
      $('catalogCartOverlay').classList.add('hidden');
    }
  }

  function updateCatalogCartQty(serviceId, delta) {
    const key = String(serviceId);
    const cur = Number(state.catalogCart[key] || 0);
    const next = cur + delta;
    if (next <= 0) {
      delete state.catalogCart[key];
    } else {
      state.catalogCart[key] = Math.min(50, next);
    }
    renderCatalogGrid();
    renderCatalogCartUI();
  }

  function renderCatalogGrid() {
    const dict = t();
    const grid = $('catalogServicesGrid');
    const emptyEl = $('catalogEmptyState');
    if (!grid || !state.catalogData) return;

    const all = state.catalogData.services || [];
    const q = String(state.catalogSearch || '').trim().toLowerCase();
    const cat = state.catalogCategory || 'all';

    const filtered = all.filter((s) => {
      if (cat !== 'all' && s.category !== cat) return false;
      if (q) {
        const hay = ((s.name_ar || '') + ' ' + (s.short_desc_ar || '') + ' ' + (s.category_label_ar || '')).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    grid.textContent = '';
    if (!filtered.length) {
      emptyEl.classList.remove('hidden');
      $('catalogEmptyText').textContent = dict.catalogEmptyText;
      return;
    }
    emptyEl.classList.add('hidden');

    for (const svc of filtered) {
      const qtyInCart = Number(state.catalogCart[String(svc.id)] || 0);
      const card = document.createElement('article');
      card.className = 'svc-card' + (qtyInCart > 0 ? ' is-in-cart' : '');

      const thumb = buildProductThumbEl(
        svc,
        svc.is_featured ? dict.catalogFeaturedBadge : '',
        svc.is_featured ? 'badge-gold' : ''
      );

      const body = document.createElement('div');
      body.className = 'svc-body';

      const metaRow = document.createElement('div');
      metaRow.className = 'svc-meta-row';
      const catBadge = document.createElement('span');
      catBadge.className = 'badge badge-brand';
      catBadge.textContent = svc.category_label_ar || svc.category;
      const delPill = document.createElement('span');
      delPill.className = 'badge badge-silver';
      delPill.textContent = svc.delivery_time_ar || 'تسليم سريع';
      metaRow.append(catBadge, delPill);

      const title = document.createElement('h3');
      title.className = 'svc-title';
      title.textContent = svc.name_ar || '';

      body.append(metaRow, title);
      if (svc.short_desc_ar) {
        const desc = document.createElement('p');
        desc.className = 'svc-desc';
        desc.textContent = svc.short_desc_ar;
        body.appendChild(desc);
      }

      const priceRow = document.createElement('div');
      priceRow.className = 'svc-price-row tabular-nums';
      const pMain = document.createElement('span');
      pMain.className = 'svc-price-main';
      const pSub = document.createElement('span');
      pSub.className = 'svc-price-sub';
      if (state.catalogCurrency === 'SAR') {
        pMain.textContent = formatCleanMoney(svc.price_sar) + ' ' + dict.sarUnit;
        pSub.textContent = '(' + formatCleanMoney(svc.price_qar) + ' ' + dict.qarUnit + ')';
      } else {
        pMain.textContent = formatCleanMoney(svc.price_qar) + ' ' + dict.qarUnit;
        pSub.textContent = '(' + formatCleanMoney(svc.price_sar) + ' ' + dict.sarUnit + ')';
      }
      priceRow.append(pMain, pSub);

      const actions = document.createElement('div');
      actions.className = 'svc-actions';

      const siteBtn = document.createElement('a');
      siteBtn.href = svc.store_url && svc.store_url.startsWith('https://') ? svc.store_url : 'https://topupes.store';
      siteBtn.target = '_blank';
      siteBtn.rel = 'noopener noreferrer';
      siteBtn.className = 'btn btn-secondary btn-sm';
      siteBtn.textContent = dict.orderFromSiteBtn;

      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'btn btn-sm ' + (qtyInCart > 0 ? 'btn-emerald' : 'btn-primary');
      addBtn.textContent = qtyInCart > 0 ? dict.catalogInCartBtn(qtyInCart) : dict.catalogAddCartBtn;
      addBtn.addEventListener('click', () => {
        if (qtyInCart > 0) {
          updateCatalogCartQty(svc.id, -qtyInCart);
        } else {
          updateCatalogCartQty(svc.id, 1);
          showToast(dict.catalogAddedToast);
        }
      });

      actions.append(siteBtn, addBtn);
      body.append(priceRow, actions);
      card.append(thumb, body);
      grid.appendChild(card);
    }
  }

  function renderCatalog() {
    if (!state.catalogData) return;
    applyDirection();
    const dict = t();
    $('loadingCard').classList.add('hidden');
    $('errorCard').classList.add('hidden');
    $('orderContent').classList.add('hidden');
    $('hubContent').classList.add('hidden');
    $('catalogContent').classList.remove('hidden');

    $('orderRefBadge').textContent = dict.catalogHeaderBadge;
    $('catalogBrandPill').textContent = dict.catalogBrandPill;
    $('catalogHeroTitle').textContent = dict.catalogHeroTitle;
    $('catalogHeroSub').textContent = dict.catalogHeroSub;
    $('catalogSearchInput').placeholder = dict.catalogSearchPlaceholder;

    $('catCurrQarBtn').classList.toggle('active', state.catalogCurrency === 'QAR');
    $('catCurrSarBtn').classList.toggle('active', state.catalogCurrency === 'SAR');

    const pillsWrap = $('catalogCategoryPills');
    pillsWrap.textContent = '';

    const makePill = (key, label) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'catalog-pill' + (state.catalogCategory === key ? ' active' : '');
      btn.textContent = label;
      btn.addEventListener('click', () => {
        state.catalogCategory = key;
        renderCatalog();
      });
      return btn;
    };

    pillsWrap.appendChild(makePill('all', dict.catalogAllCategories));
    for (const cat of state.catalogData.categories || []) {
      pillsWrap.appendChild(makePill(cat.key, cat.label_ar + ' (' + cat.count + ')'));
    }

    renderCatalogGrid();
    renderCatalogCartUI();
  }

  function tickHubTimers() {
    if (state.mode !== 'hub' || !state.hub) return;
    const now = nowSynced();
    const dict = t();
    document.querySelectorAll('[data-hist-exp]').forEach((el) => {
      const exp = Number(el.getAttribute('data-hist-exp') || 0);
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

  // ================= INIT & EVENT WIRING =================
  async function init() {
    applyTheme(loadSavedTheme(), false);

    const params = new URLSearchParams(window.location.search);
    const hubToken = (params.get('c') || '').trim();
    const orderToken = (params.get('t') || '').trim();
    const catalogFlag = (params.get('catalog') || '').trim();

    applyDirection();

    if (!hubToken && !orderToken && catalogFlag === '1') {
      state.mode = 'catalog';
      $('loadingText').textContent = t().loading;
      try {
        const res = await fetch(API_BASE + '/api/public/catalog', {
          headers: portalHeaders()
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          showError(data.error || t().netErr);
          return;
        }
        state.catalogData = data;
        renderCatalog();
      } catch {
        showError(t().netErr);
      }
      return;
    }

    if (hubToken) {
      state.mode = 'hub';
      state.token = hubToken;
      if (hubToken.length < 32 || !/^[A-Za-z0-9_-]+$/.test(hubToken)) {
        showError(t().missingToken);
        return;
      }
      $('loadingText').textContent = t().loading;
      try {
        const res = await fetch(API_BASE + '/api/public/hub?c=' + encodeURIComponent(hubToken), {
          headers: portalHeaders()
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          showError(res.status === 404 ? t().notFound : (data.error || t().netErr));
          return;
        }
        state.hub = data;
        state.hubLedgerItems = (data.points_ledger && data.points_ledger.items) || [];
        state.hubLedgerNextOffset =
          data.points_ledger && data.points_ledger.has_more ? data.points_ledger.next_offset : null;
        const availHub = Number(data.customer?.available_points ?? data.customer?.points_balance ?? 0);
        state.selectedPointsHub = availHub;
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
      const res = await fetch(API_BASE + '/api/public/order?t=' + encodeURIComponent(orderToken), {
        headers: portalHeaders()
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showError(res.status === 404 ? t().notFound : (data.error || t().netErr));
        return;
      }
      state.order = data;
      state.lang = data.lang === 'en' ? 'en' : 'ar';
      const availOrd = Number(data.loyalty?.available_points ?? data.loyalty?.total_points_balance ?? 0);
      state.selectedPointsOrder = availOrd;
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
    if (state.mode === 'catalog' && state.catalogData) renderCatalog();
    else if (state.mode === 'hub' && state.hub) renderHub();
    else if (state.order) renderOrder();
    else {
      applyDirection();
      $('errorTitle').textContent = t().invalidTitle;
    }
  });

  $('langEnBtn').addEventListener('click', () => {
    state.lang = 'en';
    if (state.mode === 'catalog' && state.catalogData) renderCatalog();
    else if (state.mode === 'hub' && state.hub) renderHub();
    else if (state.order) renderOrder();
    else {
      applyDirection();
      $('errorTitle').textContent = t().invalidTitle;
    }
  });

  // Order Mode 4-Tab Navigation & Back-to-Countdown Buttons
  $('tabBtnWarranty').addEventListener('click', () => switchPortalSection('warranty'));
  $('tabBtnHistory').addEventListener('click', () => switchPortalSection('history'));
  $('tabBtnLoyalty').addEventListener('click', () => switchPortalSection('loyalty'));
  $('tabBtnGuide').addEventListener('click', () => switchPortalSection('guide'));

  $('warrantyToHistoryBtn').addEventListener('click', () => switchPortalSection('history'));
  $('loyaltyTeaserBtn').addEventListener('click', () => switchPortalSection('loyalty'));
  $('loyaltyToGuideBtn').addEventListener('click', () => switchPortalSection('guide'));
  $('loyNoAccountGuideBtn').addEventListener('click', () => switchPortalSection('guide'));
  $('guideClaimNowBtn').addEventListener('click', () => switchPortalSection('loyalty'));

  $('historyBackBtn').addEventListener('click', () => switchPortalSection('warranty'));
  $('historyBackBottomBtn').addEventListener('click', () => switchPortalSection('warranty'));
  $('loyaltyBackBtn').addEventListener('click', () => switchPortalSection('warranty'));
  $('guideBackBtn').addEventListener('click', () => switchPortalSection('warranty'));
  $('guideBackBottomBtn').addEventListener('click', () => switchPortalSection('warranty'));

  $('openRedeemPanelBtn').addEventListener('click', () => {
    const card = $('redeemClaimCard');
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const inp = $('redeemPointsInput');
      if (inp && !inp.disabled) inp.focus();
    }
  });

  // Order Mode Redemption Slider / Input / Presets
  $('redeemPointsInput').addEventListener('input', (e) => {
    const avail = Number(state.order?.loyalty?.available_points ?? state.order?.loyalty?.total_points_balance ?? 0);
    updateRedeemPreviewOnly('redeem', e.target.value, avail, getActiveFormula(), (v) => { state.selectedPointsOrder = v; });
  });
  $('redeemPointsSlider').addEventListener('input', (e) => {
    const avail = Number(state.order?.loyalty?.available_points ?? state.order?.loyalty?.total_points_balance ?? 0);
    $('redeemPointsInput').value = e.target.value;
    updateRedeemPreviewOnly('redeem', e.target.value, avail, getActiveFormula(), (v) => { state.selectedPointsOrder = v; });
  });
  ['redeemPreset25', 'redeemPreset50', 'redeemPreset100'].forEach((id) => {
    $(id).addEventListener('click', (e) => {
      const pct = Number(e.currentTarget.getAttribute('data-pct') || 100);
      const avail = Number(state.order?.loyalty?.available_points ?? state.order?.loyalty?.total_points_balance ?? 0);
      const formula = getActiveFormula();
      const minPts = Number(formula.min_redeem_points || 100);
      const target = Math.max(minPts, Math.min(avail, Math.round((avail * pct) / 100)));
      $('redeemPointsInput').value = String(target);
      updateRedeemPreviewOnly('redeem', target, avail, formula, (v) => { state.selectedPointsOrder = v; });
    });
  });
  $('redeemForm').addEventListener('submit', (e) => {
    e.preventDefault();
    submitRedemptionRequest(false);
  });

  // Hub Mode Navigation & Redemption Controls
  $('hubTabLoyaltyBtn').addEventListener('click', () => switchHubSection('loyalty'));
  $('hubTabHistoryBtn').addEventListener('click', () => switchHubSection('history'));
  $('hubTabGuideBtn').addEventListener('click', () => switchHubSection('guide'));
  $('hubGuideClaimNowBtn').addEventListener('click', () => switchHubSection('loyalty'));

  $('hubRedeemPointsInput').addEventListener('input', (e) => {
    const avail = Number(state.hub?.customer?.available_points ?? state.hub?.customer?.points_balance ?? 0);
    updateRedeemPreviewOnly('hubRedeem', e.target.value, avail, getActiveFormula(), (v) => { state.selectedPointsHub = v; });
  });
  $('hubRedeemPointsSlider').addEventListener('input', (e) => {
    const avail = Number(state.hub?.customer?.available_points ?? state.hub?.customer?.points_balance ?? 0);
    $('hubRedeemPointsInput').value = e.target.value;
    updateRedeemPreviewOnly('hubRedeem', e.target.value, avail, getActiveFormula(), (v) => { state.selectedPointsHub = v; });
  });
  ['hubPreset25', 'hubPreset50', 'hubPreset100'].forEach((id) => {
    $(id).addEventListener('click', (e) => {
      const pct = Number(e.currentTarget.getAttribute('data-pct') || 100);
      const avail = Number(state.hub?.customer?.available_points ?? state.hub?.customer?.points_balance ?? 0);
      const formula = getActiveFormula();
      const minPts = Number(formula.min_redeem_points || 100);
      const target = Math.max(minPts, Math.min(avail, Math.round((avail * pct) / 100)));
      $('hubRedeemPointsInput').value = String(target);
      updateRedeemPreviewOnly('hubRedeem', target, avail, formula, (v) => { state.selectedPointsHub = v; });
    });
  });
  $('hubRedeemForm').addEventListener('submit', (e) => {
    e.preventDefault();
    submitRedemptionRequest(true);
  });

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

  // Upgrade Pack 6: Verified Buyer Review Card Logic
  function syncReviewStarsUI() {
    const val = Number(state.selectedReviewStars || 5);
    const group = $('reviewStarsGroup');
    if (!group) return;
    group.querySelectorAll('.review-star-btn').forEach((btn) => {
      const s = Number(btn.getAttribute('data-star') || 0);
      btn.classList.toggle('is-filled', s <= val);
      btn.setAttribute('aria-checked', String(s === val));
    });
  }

  function renderOrderReviewSection() {
    const o = state.order;
    const card = $('reviewCard');
    if (!o || !card) return;
    if (String(o.status || '').toLowerCase() === 'disputed') {
      card.classList.add('hidden');
      return;
    }
    card.classList.remove('hidden');
    const dict = t();
    const existing = o.review || null;
    const bonusPts = Number(o.review_bonus_points ?? 15);

    if (existing) {
      $('reviewCardTitle').textContent = dict.reviewThanksTitle;
      $('reviewCardSub').textContent =
        Number(existing.bonus_points_awarded || 0) > 0
          ? dict.reviewBonusAwarded(existing.bonus_points_awarded)
          : dict.reviewThanksSub;

      const stBadge = $('reviewStatusBadge');
      stBadge.classList.remove('hidden', 'badge-amber', 'badge-emerald');
      if (existing.status === 'approved') {
        stBadge.classList.add('badge-emerald');
        stBadge.textContent = dict.reviewStatusApproved;
      } else if (existing.status === 'hidden') {
        stBadge.classList.add('badge-amber');
        stBadge.textContent = dict.reviewStatusHidden;
      } else {
        stBadge.classList.add('badge-amber');
        stBadge.textContent = dict.reviewStatusPending;
      }

      $('reviewForm').classList.add('hidden');
      $('reviewSubmittedBox').classList.remove('hidden');
      const rNum = Math.min(5, Math.max(1, Number(existing.rating || 5)));
      $('reviewSubmittedStars').textContent = '★'.repeat(rNum) + '☆'.repeat(5 - rNum);
      $('reviewSubmittedComment').textContent = existing.comment || '';
      $('reviewSubmittedMeta').textContent = existing.display_name || '';
      return;
    }

    $('reviewCardTitle').textContent = dict.reviewTitle(o.order_ref);
    $('reviewCardSub').textContent = bonusPts > 0 ? dict.reviewBonusSub(bonusPts) : dict.reviewPlainSub;
    $('reviewStatusBadge').classList.add('hidden');
    $('reviewForm').classList.remove('hidden');
    $('reviewSubmittedBox').classList.add('hidden');
    $('reviewCommentInput').placeholder = dict.reviewPlaceholder;
    $('reviewSubmitBtnText').textContent = state.reviewBusy ? dict.reviewSubmitting : dict.reviewSubmitBtn;
    $('reviewSubmitBtn').disabled = state.reviewBusy;
    syncReviewStarsUI();
  }

  async function submitVerifiedReview(e) {
    e.preventDefault();
    if (!state.order || state.reviewBusy) return;
    const dict = t();
    const errEl = $('reviewFormError');
    errEl.classList.add('hidden');
    const comment = $('reviewCommentInput').value.trim();
    if (comment.length < 5) {
      errEl.textContent = state.lang === 'en'
        ? 'Please write at least 5 characters.'
        : 'يرجى كتابة تعليق لا يقل عن 5 أحرف.';
      errEl.classList.remove('hidden');
      return;
    }

    state.reviewBusy = true;
    $('reviewSubmitBtn').disabled = true;
    $('reviewSubmitBtnText').textContent = dict.reviewSubmitting;

    try {
      const res = await fetch(API_BASE + '/api/portal/reviews?t=' + encodeURIComponent(state.token), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating: Number(state.selectedReviewStars || 5),
          comment
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || dict.netErr);
      }
      state.order.review = data.review;
      $('reviewCommentInput').value = '';
      renderOrderReviewSection();
      showToast(dict.reviewSuccessToast);
    } catch (err) {
      errEl.textContent = err.message || dict.netErr;
      errEl.classList.remove('hidden');
    } finally {
      state.reviewBusy = false;
      $('reviewSubmitBtn').disabled = false;
      $('reviewSubmitBtnText').textContent = dict.reviewSubmitBtn;
    }
  }

  // Smart Warranty Claims Modal Wiring
  $('openClaimModalBtn').addEventListener('click', openClaimModal);
  $('claimModalCloseBtn').addEventListener('click', closeClaimModal);
  $('claimCancelBtn').addEventListener('click', closeClaimModal);
  $('claimModalOverlay').addEventListener('click', (e) => {
    if (e.target === $('claimModalOverlay')) closeClaimModal();
  });
  $('claimForm').addEventListener('submit', submitWarrantyClaim);

  // Verified Buyer Review Wiring
  const reviewStarsGroup = $('reviewStarsGroup');
  if (reviewStarsGroup) {
    reviewStarsGroup.querySelectorAll('.review-star-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedReviewStars = Number(btn.getAttribute('data-star') || 5);
        syncReviewStarsUI();
      });
    });
  }
  const reviewForm = $('reviewForm');
  if (reviewForm) {
    reviewForm.addEventListener('submit', submitVerifiedReview);
  }

  // Upgrade Pack 9: Hub Quick Reorder & Interactive Public Catalog Wiring
  if ($('hubViewAllOrdersBtn')) {
    $('hubViewAllOrdersBtn').addEventListener('click', () => switchHubSection('history'));
  }
  if ($('catCurrQarBtn')) {
    $('catCurrQarBtn').addEventListener('click', () => {
      state.catalogCurrency = 'QAR';
      renderCatalog();
    });
  }
  if ($('catCurrSarBtn')) {
    $('catCurrSarBtn').addEventListener('click', () => {
      state.catalogCurrency = 'SAR';
      renderCatalog();
    });
  }
  if ($('catalogSearchInput')) {
    $('catalogSearchInput').addEventListener('input', (e) => {
      state.catalogSearch = e.target.value || '';
      renderCatalogGrid();
    });
  }
  if ($('catalogCartOpenBtn')) {
    $('catalogCartOpenBtn').addEventListener('click', () => {
      renderCatalogCartUI();
      $('catalogCartOverlay').classList.remove('hidden');
    });
  }
  if ($('catalogCartCloseBtn')) {
    $('catalogCartCloseBtn').addEventListener('click', () => {
      $('catalogCartOverlay').classList.add('hidden');
    });
  }
  if ($('catalogCartOverlay')) {
    $('catalogCartOverlay').addEventListener('click', (e) => {
      if (e.target === $('catalogCartOverlay')) $('catalogCartOverlay').classList.add('hidden');
    });
  }
  if ($('catalogCartNoteInput')) {
    $('catalogCartNoteInput').addEventListener('input', () => {
      const waUrl = buildCatalogCartWaUrl();
      $('catalogCartQuickWaBtn').setAttribute('href', waUrl);
      $('catalogCartConfirmWaBtn').setAttribute('href', waUrl);
    });
  }
  if ($('catalogCartClearBtn')) {
    $('catalogCartClearBtn').addEventListener('click', () => {
      state.catalogCart = {};
      if ($('catalogCartNoteInput')) $('catalogCartNoteInput').value = '';
      renderCatalogGrid();
      renderCatalogCartUI();
    });
  }

  init();
})();

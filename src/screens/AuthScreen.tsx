import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { SafeImage } from '../components/SafeImage';
import { LangCode } from '../types';

const AUTH_COPY: Record<LangCode, Record<string, string>> = {
  en: {
    selectLang: 'Language',
    brandSubtitle: 'Restaurant menu, QR ordering & floor operations',
    gateTitle: 'Payment Verification Required',
    gateDesc: 'Workspace access requires an active verified restaurant subscription.',
    tabLogin: 'Sign In',
    tabSignUp: 'Sign Up',
    loginHeading: 'Welcome Back',
    loginDescOwner: 'Owners sign in with email/phone and verified subscription.',
    loginDescStaff: 'Waiters & Cashiers sign in with your restaurant and personal code.',
    statusVerified: 'Verified',
    statusDue: 'Payment Due',
    typeOwner: 'Owner',
    typeStaff: 'Staff (Code)',
    phoneEmail: 'Phone or Email',
    password: 'Password',
    acctPaymentTitle: 'Subscription Status',
    simulateUnpaid: 'Simulate Unpaid',
    resetVerified: 'Reset Verified',
    acctVerifiedMsg: 'Subscription verified through Jan 2027 • Access permitted.',
    acctDueMsg: 'Access locked: verify your subscription payment reference to continue.',
    verifyBtn: 'Verify',
    signInBtn: 'Sign In as Owner',
    staffSignInBtn: 'Sign In with Staff Code',
    staffCodeLabel: 'Personal Staff Code',
    staffCodePlaceholder: 'e.g. WTR-101 or CSH-201',
    staffCodeHint: 'Ask your restaurant Owner for your personal Waiter or Cashier code.',
    showSampleCodes: 'View test codes',
    hideSampleCodes: 'Hide test codes',
    noAccountYet: 'New here?',
    createAccountLink: 'Create an Account',
    signUpHeading: 'Create Account',
    signUpDesc: 'Register your restaurant or join an active team with an invite code.',
    gatedBadge: 'Verified',
    logoLabel: 'Restaurant Logo',
    uploadBtn: 'Upload',
    restName: 'Restaurant Name',
    ownerPhoneEmail: 'Owner Phone or Email',
    cityLabel: 'City',
    payVerifyHeading: 'Activation Payment',
    txnRefLabel: 'Payment Reference / Receipt ID',
    createRestBtn: 'Submit & Open Dashboard',
    roleLabel: 'Select Role',
    waiterRole: 'Waiter',
    cashierRole: 'Cashier',
    codeLabel: 'Restaurant Invite Code',
    fullNameLabel: 'Your Full Name',
    staffPayNote: 'Staff accounts activate only when the restaurant subscription is verified.',
    joinBtn: 'Join Team & Get Code',
    footerNote: 'Preview Customer QR Menu (no login required)',
  },
  ar: {
    selectLang: 'اللغة',
    brandSubtitle: 'قائمة المطعم الرقمية، طلبات QR وإدارة الصالة',
    gateTitle: 'التحقق من الاشتراك مطلوب',
    gateDesc: 'يتطلب الدخول إلى مساحة العمل اشتراك مطعم مفعّل ومتحقق منه.',
    tabLogin: 'تسجيل الدخول',
    tabSignUp: 'إنشاء حساب',
    loginHeading: 'مرحباً بعودتك',
    loginDescOwner: 'يدخل المالك بالهاتف أو البريد الإلكتروني وكلمة المرور.',
    loginDescStaff: 'يدخل النادل والكاشير برمز المطعم والرمز الشخصي الخاص به.',
    statusVerified: 'مُفعّل',
    statusDue: 'الدفع مستحق',
    typeOwner: 'المالك',
    typeStaff: 'موظف (بالكود)',
    phoneEmail: 'الهاتف أو البريد',
    password: 'كلمة المرور',
    acctPaymentTitle: 'حالة اشتراك المطعم',
    simulateUnpaid: 'محاكاة غير مدفوع',
    resetVerified: 'إعادة التفعيل',
    acctVerifiedMsg: 'الاشتراك موثق حتى يناير 2027 • الدخول مسموح.',
    acctDueMsg: 'الدخول مقفل: تحقق من مرجع دفع الاشتراك للمتابعة.',
    verifyBtn: 'تحقق',
    signInBtn: 'دخول كمالك',
    staffSignInBtn: 'دخول بكود الموظف',
    staffCodeLabel: 'كود الموظف الشخصي',
    staffCodePlaceholder: 'مثال: WTR-101 أو CSH-201',
    staffCodeHint: 'اطلب كودك الشخصي من مالك المطعم (قسم الطاقم والأكواد).',
    showSampleCodes: 'عرض أكواد التجربة',
    hideSampleCodes: 'إخفاء الأكواد',
    noAccountYet: 'مستخدم جديد؟',
    createAccountLink: 'إنشاء حساب',
    signUpHeading: 'إنشاء حساب',
    signUpDesc: 'سجّل مطعمك كمالك أو انضم إلى فريق العمل باستخدام رمز الدعوة.',
    gatedBadge: 'موثق',
    logoLabel: 'شعار المطعم',
    uploadBtn: 'رفع',
    restName: 'اسم المطعم',
    ownerPhoneEmail: 'هاتف أو بريد المالك',
    cityLabel: 'المدينة',
    payVerifyHeading: 'دفع التفعيل',
    txnRefLabel: 'مرجع الدفع / رقم الإيصال',
    createRestBtn: 'تفعيل والدخول للوحة التحكم',
    roleLabel: 'اختر الدور',
    waiterRole: 'نادل',
    cashierRole: 'كاشير',
    codeLabel: 'رمز دعوة المطعم',
    fullNameLabel: 'الاسم الكامل',
    staffPayNote: 'يتم تفعيل حسابات الموظفين فقط عندما يكون اشتراك المطعم مفعلاً.',
    joinBtn: 'انضم واحصل على كودك',
    footerNote: 'معاينة منيو الزبائن (بدون تسجيل دخول)',
  },
  am: {
    selectLang: 'ቋንቋ',
    brandSubtitle: 'የምግብ ዝርዝር፣ የQR ማዘዣ እና የአገልግሎት አስተዳደር',
    gateTitle: 'የክፍያ ማረጋገጫ ያስፈልጋል',
    gateDesc: 'ወደ ስራ ቦታ ለመግባት የተረጋገጠ የደንበኝነት ክፍያ ያስፈልጋል።',
    tabLogin: 'ግባ',
    tabSignUp: 'ተመዝገብ',
    loginHeading: 'እንኳን ደህና መጡ',
    loginDescOwner: 'ባለቤቶች በስልክ/ኢሜይል እና የይለፍ ቃል ይገባሉ።',
    loginDescStaff: 'አስተናጋጆች እና ገንዘብ ተቀባዮች በምግብ ቤት ኮድ እና የግል ኮድ ይገባሉ።',
    statusVerified: 'የተረጋገጠ',
    statusDue: 'ክፍያ ያልተከፈለ',
    typeOwner: 'ባለቤት',
    typeStaff: 'ሰራተኛ (ኮድ)',
    phoneEmail: 'ስልክ ወይም ኢሜይል',
    password: 'የይለፍ ቃል',
    acctPaymentTitle: 'የደንበኝነት ሁኔታ',
    simulateUnpaid: 'ያልተከፈለ አሳይ',
    resetVerified: 'መልስ',
    acctVerifiedMsg: 'ደንበኝነት እስከ ጃንዋሪ 2027 ተረጋግጧል።',
    acctDueMsg: 'መዳረሻ ተቆልፏል፡ የክፍያ ማጣቀሻ ያረጋግጡ።',
    verifyBtn: 'አረጋግጥ',
    signInBtn: 'እንደ ባለቤት ግባ',
    staffSignInBtn: 'በሰራተኛ ኮድ ግባ',
    staffCodeLabel: 'የግል ሰራተኛ ኮድ',
    staffCodePlaceholder: 'ምሳሌ: WTR-101 ወይም CSH-201',
    staffCodeHint: 'የግል ኮድዎን ከምግብ ቤቱ ባለቤት ይቀበሉ።',
    showSampleCodes: 'የሙከራ ኮዶች',
    hideSampleCodes: 'ደብቅ',
    noAccountYet: 'አዲስ ነዎት?',
    createAccountLink: 'መለያ ፍጠር',
    signUpHeading: 'መለያ ይፍጠሩ',
    signUpDesc: 'ምግብ ቤትዎን ይመዝግቡ ወይም በጥሪ ኮድ ይቀላቀሉ።',
    gatedBadge: 'የተረጋገጠ',
    logoLabel: 'የምግብ ቤት አርማ',
    uploadBtn: 'ጫን',
    restName: 'የምግብ ቤት ስም',
    ownerPhoneEmail: 'የባለቤት ስልክ ወይም ኢሜይል',
    cityLabel: 'ከተማ',
    payVerifyHeading: 'የማግበሪያ ክፍያ',
    txnRefLabel: 'የክፍያ ማጣቀሻ / ደረሰኝ ቁጥር',
    createRestBtn: 'ላክ እና ግባ',
    roleLabel: 'ሚና ይምረጡ',
    waiterRole: 'አስተናጋጅ',
    cashierRole: 'ገንዘብ ተቀባይ',
    codeLabel: 'የምግብ ቤት ኮድ',
    fullNameLabel: 'ሙሉ ስምዎ',
    staffPayNote: 'የሰራተኛ መለያዎች የሚነቁት የምግብ ቤቱ ክፍያ ሲረጋገጥ ብቻ ነው።',
    joinBtn: 'ተቀላቀል እና ኮድ ውሰድ',
    footerNote: 'የደንበኛ QR ሜኑ ይመልከቱ (ያለ መግቢያ)',
  },
  so: {
    selectLang: 'Luqad',
    brandSubtitle: 'Liiska cuntada, dalabka QR & maamulka makhaayadda',
    gateTitle: 'Xaqiijinta Lacag-bixinta waa Khasab',
    gateDesc: 'Gelitaanka shaqadu wuxuu u baahan yahay rukun la xaqiijiyay.',
    tabLogin: 'Gal',
    tabSignUp: 'Isdiiwaangeli',
    loginHeading: 'Ku Soo Dhawoow',
    loginDescOwner: 'Milkiilayaashu waxay ku galaan email/taleefan iyo eraysir.',
    loginDescStaff: 'Kabalyeeriga & khasnajigu waxay ku galaan koodhka makhaayadda iyo koodhkooda.',
    statusVerified: 'La Xaqiijiyay',
    statusDue: 'Lacag Lagu Leeyahay',
    typeOwner: 'Milkiile',
    typeStaff: 'Shaqaale (Koodh)',
    phoneEmail: 'Taleefan ama Email',
    password: 'Eraysir',
    acctPaymentTitle: 'Xaaladda Rukunka',
    simulateUnpaid: 'Tijaabi Aan La Bixin',
    resetVerified: 'Ku Celi',
    acctVerifiedMsg: 'Rukunka waa la xaqiijiyay ilaa Jan 2027.',
    acctDueMsg: 'Gelitaanku waa xiran yahay: xaqiiji tixraaca lacagta.',
    verifyBtn: 'Xaqiiji',
    signInBtn: 'Gal Sida Milkiile',
    staffSignInBtn: 'Ku Gal Koodhka Shaqaalaha',
    staffCodeLabel: 'Koodhka Gaarka ah ee Shaqaalaha',
    staffCodePlaceholder: 'Tusaale: WTR-101 ama CSH-201',
    staffCodeHint: 'Koodhkaaga ka qaado milkiilaha makhaayadda.',
    showSampleCodes: 'Arag koodhadhka tijaabada',
    hideSampleCodes: 'Qari',
    noAccountYet: 'Ma ku cusub tahay?',
    createAccountLink: 'Samee Akoon',
    signUpHeading: 'Samee Akoon',
    signUpDesc: 'Diiwaangeli makhaayaddaada ama ku biir kooxda.',
    gatedBadge: 'La Xaqiijiyay',
    logoLabel: 'Astaanta Makhaayadda',
    uploadBtn: 'Soo Geli',
    restName: 'Magaca Makhaayadda',
    ownerPhoneEmail: 'Taleefanka ama Email-ka Milkiilaha',
    cityLabel: 'Magaalada',
    payVerifyHeading: 'Lacagta Furitaanka',
    txnRefLabel: 'Tixraaca Lacag-bixinta',
    createRestBtn: 'Dir & Fur Dashboard',
    roleLabel: 'Dooro Doorka',
    waiterRole: 'Kabalyeeri',
    cashierRole: 'Khasnaji',
    codeLabel: 'Koodhka Casuumaadda',
    fullNameLabel: 'Magacaaga Oo Buuxa',
    staffPayNote: 'Akoonnada shaqaaluhu waxay shaqeeyaan marka makhaayaddu firfircoon tahay.',
    joinBtn: 'Ku Biir & Qaado Koodh',
    footerNote: 'Eeg Liiska QR ee Macaamiisha (gelitaan la’aan)',
  },
};

export function AuthScreen() {
  const {
    state,
    setLang,
    setAuthVerified,
    signInDemo,
    setActiveScreen,
    updateBrand,
    addStaffMember,
    showToast,
  } = useAppStore();

  const t = AUTH_COPY[state.lang];
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [loginType, setLoginType] = useState<'owner' | 'staff'>('owner');
  const [signupType, setSignupType] = useState<'owner' | 'staff'>('owner');
  const [showPw, setShowPw] = useState(false);

  // Owner sign-in state
  const [identifier, setIdentifier] = useState('owner@shebagold.et');
  const [password, setPassword] = useState('••••••••');
  const [reverifyRef, setReverifyRef] = useState('');

  // Staff sign-in state
  const [staffLoginInvite, setStaffLoginInvite] = useState(state.brand.inviteCode);
  const [staffPersonalCode, setStaffPersonalCode] = useState('');
  const [staffLoginError, setStaffLoginError] = useState<string | null>(null);
  const [showHints, setShowHints] = useState(false);

  // Owner sign-up state
  const [ownerRestName, setOwnerRestName] = useState('');
  const [ownerContact, setOwnerContact] = useState('');
  const [ownerCity, setOwnerCity] = useState('');
  const [ownerPayMethod, setOwnerPayMethod] = useState<'ebirr' | 'cbe'>('ebirr');
  const [ownerTxnRef, setOwnerTxnRef] = useState('');

  // Staff sign-up state
  const [staffRole, setStaffRole] = useState<'Waiter' | 'Cashier'>('Waiter');
  const [signupInviteCode, setSignupInviteCode] = useState(state.brand.inviteCode);
  const [staffFullName, setStaffFullName] = useState('');

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        updateBrand({ logo: ev.target.result });
        showToast('Restaurant logo updated');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleVerifyRef = () => {
    const ref = reverifyRef.trim();
    if (!ref) {
      showToast('Enter a valid payment reference ID');
      return;
    }
    setAuthVerified(true);
    setReverifyRef('');
    showToast(`Payment verified (${ref.toUpperCase()}) • Access unlocked`);
  };

  const handleOwnerSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.authVerified) {
      showToast('Access blocked: payment verification required');
      return;
    }
    signInDemo({
      name: `${state.brand.name} Owner`,
      role: 'Owner',
      identifier: identifier.trim() || 'owner@shebagold.et',
    });
    showToast(`Welcome back • Signed in as Owner`);
  };

  const handleStaffSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setStaffLoginError(null);
    if (!state.authVerified) {
      setStaffLoginError('Restaurant subscription payment is due. Ask the Owner to verify.');
      return;
    }
    const enteredInvite = staffLoginInvite.trim().toUpperCase();
    const enteredCode = staffPersonalCode.trim().toUpperCase();
    if (enteredInvite !== state.brand.inviteCode.toUpperCase()) {
      setStaffLoginError(`Invalid restaurant code. Expected ${state.brand.name} code.`);
      return;
    }
    if (!enteredCode) {
      setStaffLoginError('Enter your personal staff code (e.g. WTR-101 or CSH-201).');
      return;
    }
    const match = state.staff.find((m) => m.accessCode.toUpperCase() === enteredCode);
    if (!match) {
      setStaffLoginError(`Code "${enteredCode}" not found. Ask the Owner to check Staff Codes.`);
      return;
    }
    signInDemo({
      id: match.id,
      name: match.name,
      role: match.role,
      identifier: enteredInvite,
      accessCode: match.accessCode,
    });
    showToast(`Signed in as ${match.name} (${match.role})`);
  };

  const handleOwnerSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerTxnRef.trim()) {
      showToast(`Enter your ${ownerPayMethod.toUpperCase()} payment reference`);
      return;
    }
    const finalName = ownerRestName.trim() || state.brand.name;
    updateBrand({
      name: finalName,
      city: ownerCity.trim() || state.brand.city,
    });
    signInDemo({
      name: `${finalName} Owner`,
      role: 'Owner',
      identifier: ownerContact.trim() || 'owner@restaurant.et',
    });
    showToast(`Account created for ${finalName}`);
  };

  const handleStaffSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.authVerified) {
      showToast('Restaurant subscription must be verified before staff can join');
      return;
    }
    const enteredInvite = signupInviteCode.trim().toUpperCase();
    if (enteredInvite !== state.brand.inviteCode.toUpperCase()) {
      showToast(`Invalid invite code. Check with your Owner.`);
      return;
    }
    const name = staffFullName.trim();
    if (!name) {
      showToast('Enter your full name');
      return;
    }
    const created = addStaffMember({
      name,
      role: staffRole,
      shift: staffRole === 'Cashier' ? 'Payment Desk' : 'Active Shift',
    });
    signInDemo({
      id: created.id,
      name: created.name,
      role: created.role,
      identifier: enteredInvite,
      accessCode: created.accessCode,
    });
    showToast(`Joined! Your code is ${created.accessCode}`);
  };

  const langOptions: Array<{ code: LangCode; label: string }> = [
    { code: 'en', label: 'EN' },
    { code: 'ar', label: 'العربية' },
    { code: 'am', label: 'አማርኛ' },
    { code: 'so', label: 'Soomaali' },
  ];

  const firstWaiter = state.staff.find((m) => m.role === 'Waiter');
  const firstCashier = state.staff.find((m) => m.role === 'Cashier');

  return (
    <div className="min-h-screen w-full px-4 py-6 flex flex-col justify-between gap-6">
      {/* Language Bar & Brand Hero */}
      <header className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-dark-on-surface-variant tracking-wider uppercase whitespace-nowrap">
            {t.selectLang}
          </span>
          <div className="flex items-center gap-1" role="group" aria-label="Language selection">
            {langOptions.map((opt) => {
              const active = state.lang === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLang(opt.code)}
                  className={`px-2.5 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all duration-150 active:scale-95 cursor-pointer ${
                    active
                      ? 'bg-dark-primary text-dark-on-primary'
                      : 'bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant hover:text-dark-on-surface'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col items-center text-center gap-3 pt-1">
          <div className="w-20 h-20 rounded-2xl overflow-hidden border border-dark-primary bg-dark-surface-container-low p-1 shadow-lg shadow-black/40">
            <SafeImage
              src={state.brand.logo}
              alt={`${state.brand.name} emblem`}
              className="w-full h-full object-cover rounded-xl"
              fallbackIcon="crown"
            />
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-[30px] leading-[36px] font-bold text-dark-primary tracking-tight">
              {state.brand.name}
            </h1>
            <p className="text-[13px] text-dark-on-surface-variant text-pretty max-w-[280px]">
              {t.brandSubtitle}
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col gap-4">
        {/* Mode Tabs: Sign In / Sign Up */}
        <div className="flex flex-col gap-4">
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 gap-1 p-1.5 rounded-xl bg-dark-surface-container-low border border-dark-outline-variant"
          >
            <button
              type="button"
              role="tab"
              aria-selected={authTab === 'login'}
              onClick={() => setAuthTab('login')}
              className={`py-2.5 px-3 rounded-lg text-[14px] font-semibold transition-colors cursor-pointer ${
                authTab === 'login'
                  ? 'bg-dark-primary text-dark-on-primary'
                  : 'text-dark-on-surface-variant hover:text-dark-on-surface'
              }`}
            >
              {t.tabLogin}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authTab === 'signup'}
              onClick={() => setAuthTab('signup')}
              className={`py-2.5 px-3 rounded-lg text-[14px] font-semibold transition-colors cursor-pointer ${
                authTab === 'signup'
                  ? 'bg-dark-primary text-dark-on-primary'
                  : 'text-dark-on-surface-variant hover:text-dark-on-surface'
              }`}
            >
              {t.tabSignUp}
            </button>
          </div>

          {authTab === 'login' ? (
            <section className="rounded-2xl bg-dark-surface-container border border-dark-outline-variant p-5 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <h2 className="font-headline text-[20px] font-semibold text-dark-on-surface">
                    {t.loginHeading}
                  </h2>
                  <p className="text-[12px] text-dark-on-surface-variant">
                    {loginType === 'owner' ? t.loginDescOwner : t.loginDescStaff}
                  </p>
                </div>
                <span
                  className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                    state.authVerified
                      ? 'bg-success/15 text-success border-success/30'
                      : 'bg-dark-error/15 text-dark-error border-dark-error/30'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      state.authVerified ? 'bg-success' : 'bg-dark-error'
                    }`}
                  />
                  <span>{state.authVerified ? t.statusVerified : t.statusDue}</span>
                </span>
              </div>

              {/* Owner vs Staff Sign-In Toggle */}
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-dark-surface-container-low border border-dark-outline-variant">
                <button
                  type="button"
                  onClick={() => {
                    setLoginType('owner');
                    setStaffLoginError(null);
                  }}
                  className={`py-2 px-2 rounded-lg text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    loginType === 'owner'
                      ? 'bg-dark-surface-container-high text-dark-primary border border-dark-primary/40'
                      : 'text-dark-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    admin_panel_settings
                  </span>
                  <span>{t.typeOwner}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginType('staff');
                    setStaffLoginInvite(state.brand.inviteCode);
                    setStaffLoginError(null);
                  }}
                  className={`py-2 px-2 rounded-lg text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    loginType === 'staff'
                      ? 'bg-dark-surface-container-high text-dark-primary border border-dark-primary/40'
                      : 'text-dark-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    badge
                  </span>
                  <span>{t.typeStaff}</span>
                </button>
              </div>

              {loginType === 'owner' ? (
                <form className="flex flex-col gap-3.5" onSubmit={handleOwnerSignIn}>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[12px] font-semibold text-dark-on-surface">
                      {t.phoneEmail}
                    </span>
                    <div className="relative flex items-center">
                      <span
                        className="material-symbols-outlined text-[19px] text-dark-on-surface-variant absolute start-3.5 pointer-events-none"
                        aria-hidden="true"
                      >
                        person
                      </span>
                      <input
                        type="text"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder="+251 91 234 5678"
                        className="w-full ps-11 pe-4 py-3 rounded-xl bg-dark-surface-container-low text-dark-on-surface placeholder:text-dark-on-surface-variant/60 border border-dark-outline-variant text-[14px] focus:border-dark-primary focus:ring-2 focus:ring-dark-primary/40 focus:outline-none"
                      />
                    </div>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-[12px] font-semibold text-dark-on-surface">
                      {t.password}
                    </span>
                    <div className="relative flex items-center">
                      <span
                        className="material-symbols-outlined text-[19px] text-dark-on-surface-variant absolute start-3.5 pointer-events-none"
                        aria-hidden="true"
                      >
                        lock
                      </span>
                      <input
                        type={showPw ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full ps-11 pe-11 py-3 rounded-xl bg-dark-surface-container-low text-dark-on-surface border border-dark-outline-variant text-[14px] focus:border-dark-primary focus:ring-2 focus:ring-dark-primary/40 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw((v) => !v)}
                        aria-label="Toggle password visibility"
                        className="absolute end-3 text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                          {showPw ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </label>

                  {/* Payment Verification Check */}
                  <div className="rounded-xl bg-dark-surface-container-low border border-dark-outline-variant p-3.5 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="material-symbols-outlined text-[18px] text-dark-primary"
                          aria-hidden="true"
                        >
                          verified_user
                        </span>
                        <span className="text-[12px] font-semibold text-dark-on-surface">
                          {t.acctPaymentTitle}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAuthVerified(!state.authVerified)}
                        className="text-[11px] font-semibold text-dark-primary underline underline-offset-2 whitespace-nowrap cursor-pointer"
                      >
                        {state.authVerified ? t.simulateUnpaid : t.resetVerified}
                      </button>
                    </div>
                    <p className="text-[12px] text-dark-on-surface-variant">
                      {state.authVerified ? t.acctVerifiedMsg : t.acctDueMsg}
                    </p>
                    {!state.authVerified && (
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={reverifyRef}
                          onChange={(e) => setReverifyRef(e.target.value)}
                          placeholder="TXN-8849"
                          className="flex-1 px-3 py-2 rounded-lg bg-dark-surface-container text-dark-on-surface placeholder:text-dark-on-surface-variant/60 font-mono text-[12px] uppercase border border-dark-outline-variant focus:border-dark-primary focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleVerifyRef}
                          className="px-3 py-2 rounded-lg bg-dark-primary text-dark-on-primary text-[12px] font-semibold shrink-0 cursor-pointer"
                        >
                          {t.verifyBtn}
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-dark-primary text-dark-on-primary text-[14px] font-semibold transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    <span>{t.signInBtn}</span>
                  </button>
                </form>
              ) : (
                <form className="flex flex-col gap-3.5" onSubmit={handleStaffSignIn}>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[12px] font-semibold text-dark-on-surface">
                      {t.codeLabel}
                    </span>
                    <div className="relative flex items-center">
                      <span
                        className="material-symbols-outlined text-[19px] text-dark-primary absolute start-3.5 pointer-events-none"
                        aria-hidden="true"
                      >
                        storefront
                      </span>
                      <input
                        type="text"
                        value={staffLoginInvite}
                        onChange={(e) => setStaffLoginInvite(e.target.value.toUpperCase())}
                        placeholder={state.brand.inviteCode}
                        className="w-full ps-11 pe-4 py-3 rounded-xl bg-dark-surface-container-low text-dark-primary font-mono text-[14px] tracking-wider uppercase border border-dark-outline-variant focus:border-dark-primary focus:outline-none"
                      />
                    </div>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-[12px] font-semibold text-dark-on-surface">
                      {t.staffCodeLabel}
                    </span>
                    <div className="relative flex items-center">
                      <span
                        className="material-symbols-outlined text-[19px] text-dark-primary absolute start-3.5 pointer-events-none"
                        aria-hidden="true"
                      >
                        key
                      </span>
                      <input
                        type="text"
                        value={staffPersonalCode}
                        onChange={(e) => setStaffPersonalCode(e.target.value.toUpperCase())}
                        placeholder={t.staffCodePlaceholder}
                        className="w-full ps-11 pe-4 py-3 rounded-xl bg-dark-surface-container-low text-dark-on-surface font-mono text-[14px] tracking-wider uppercase border border-dark-outline-variant focus:border-dark-primary focus:outline-none"
                      />
                    </div>
                  </label>

                  {staffLoginError && (
                    <div className="rounded-xl bg-dark-error/15 border border-dark-error/40 px-3 py-2 text-[12px] text-dark-error">
                      {staffLoginError}
                    </div>
                  )}

                  <div className="rounded-xl bg-dark-surface-container-low border border-dark-outline-variant p-3 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-dark-on-surface-variant">
                        {t.staffCodeHint}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowHints((v) => !v)}
                        className="text-[11px] font-semibold text-dark-primary underline underline-offset-2 shrink-0 cursor-pointer"
                      >
                        {showHints ? t.hideSampleCodes : t.showSampleCodes}
                      </button>
                    </div>
                    {showHints && (
                      <div className="grid grid-cols-2 gap-1.5 pt-1">
                        {firstWaiter && (
                          <button
                            type="button"
                            onClick={() => {
                              setStaffLoginInvite(state.brand.inviteCode);
                              setStaffPersonalCode(firstWaiter.accessCode);
                              setStaffLoginError(null);
                            }}
                            className="p-2 rounded-lg bg-dark-surface-container border border-dark-outline-variant hover:border-dark-primary text-start cursor-pointer"
                          >
                            <span className="block text-[11px] text-dark-on-surface-variant truncate">
                              Waiter · {firstWaiter.name.split(' ')[0]}
                            </span>
                            <span className="font-mono text-[12px] font-semibold text-dark-primary">
                              {firstWaiter.accessCode}
                            </span>
                          </button>
                        )}
                        {firstCashier && (
                          <button
                            type="button"
                            onClick={() => {
                              setStaffLoginInvite(state.brand.inviteCode);
                              setStaffPersonalCode(firstCashier.accessCode);
                              setStaffLoginError(null);
                            }}
                            className="p-2 rounded-lg bg-dark-surface-container border border-dark-outline-variant hover:border-dark-primary text-start cursor-pointer"
                          >
                            <span className="block text-[11px] text-dark-on-surface-variant truncate">
                              Cashier · {firstCashier.name.split(' ')[0]}
                            </span>
                            <span className="font-mono text-[12px] font-semibold text-dark-primary">
                              {firstCashier.accessCode}
                            </span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-dark-primary text-dark-on-primary text-[14px] font-semibold transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      login
                    </span>
                    <span>{t.staffSignInBtn}</span>
                  </button>
                </form>
              )}

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => setAuthTab('signup')}
                  className="text-[12px] text-dark-on-surface-variant cursor-pointer"
                >
                  <span>{t.noAccountYet}</span>
                  <span className="font-semibold text-dark-primary ms-1 underline underline-offset-2">
                    {t.createAccountLink}
                  </span>
                </button>
              </div>
            </section>
          ) : (
            <section className="rounded-2xl bg-dark-surface-container border border-dark-outline-variant p-5 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <h2 className="font-headline text-[20px] font-semibold text-dark-on-surface">
                    {t.signUpHeading}
                  </h2>
                  <p className="text-[12px] text-dark-on-surface-variant">{t.signUpDesc}</p>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-warning/15 text-warning border border-warning/30 text-[11px] font-semibold">
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    verified_user
                  </span>
                  <span>{t.gatedBadge}</span>
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-dark-surface-container-low border border-dark-outline-variant">
                <button
                  type="button"
                  onClick={() => setSignupType('owner')}
                  className={`py-2 px-2 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer ${
                    signupType === 'owner'
                      ? 'bg-dark-surface-container-high text-dark-primary border border-dark-primary/40'
                      : 'text-dark-on-surface-variant'
                  }`}
                >
                  {t.typeOwner}
                </button>
                <button
                  type="button"
                  onClick={() => setSignupType('staff')}
                  className={`py-2 px-2 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer ${
                    signupType === 'staff'
                      ? 'bg-dark-surface-container-high text-dark-primary border border-dark-primary/40'
                      : 'text-dark-on-surface-variant'
                  }`}
                >
                  {t.typeStaff}
                </button>
              </div>

              {signupType === 'owner' ? (
                <form className="flex flex-col gap-3.5" onSubmit={handleOwnerSignUp}>
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-dark-surface-container-low border border-dark-outline-variant">
                    <SafeImage
                      src={state.brand.logo}
                      alt="Restaurant logo preview"
                      className="w-12 h-12 rounded-lg object-cover border border-dark-primary shrink-0"
                      fallbackIcon="crown"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[12px] font-semibold text-dark-on-surface block">
                        {t.logoLabel}
                      </span>
                      <span className="text-[11px] text-dark-on-surface-variant">
                        PNG or JPG · Square
                      </span>
                    </div>
                    <label className="cursor-pointer px-3 py-2 rounded-lg bg-dark-surface-container-high text-dark-primary border border-dark-outline-variant text-[12px] font-semibold">
                      <span>{t.uploadBtn}</span>
                      <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                    </label>
                  </div>

                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-semibold text-dark-on-surface">
                      {t.restName}
                    </span>
                    <input
                      type="text"
                      value={ownerRestName}
                      onChange={(e) => setOwnerRestName(e.target.value)}
                      placeholder={state.brand.name}
                      className="w-full px-4 py-3 rounded-xl bg-dark-surface-container-low text-dark-on-surface placeholder:text-dark-on-surface-variant/60 border border-dark-outline-variant text-[14px] focus:border-dark-primary focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-semibold text-dark-on-surface">
                      {t.ownerPhoneEmail}
                    </span>
                    <div className="relative flex items-center">
                      <span
                        className="material-symbols-outlined text-[19px] text-dark-on-surface-variant absolute start-3.5 pointer-events-none"
                        aria-hidden="true"
                      >
                        mail
                      </span>
                      <input
                        type="text"
                        value={ownerContact}
                        onChange={(e) => setOwnerContact(e.target.value)}
                        placeholder="owner@restaurant.et"
                        className="w-full ps-11 pe-4 py-3 rounded-xl bg-dark-surface-container-low text-dark-on-surface placeholder:text-dark-on-surface-variant/60 border border-dark-outline-variant text-[14px] focus:border-dark-primary focus:outline-none"
                      />
                    </div>
                  </label>

                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="flex flex-col gap-1">
                      <span className="text-[12px] font-semibold text-dark-on-surface">
                        {t.cityLabel}
                      </span>
                      <input
                        type="text"
                        value={ownerCity}
                        onChange={(e) => setOwnerCity(e.target.value)}
                        placeholder="Addis Ababa"
                        className="w-full px-3.5 py-3 rounded-xl bg-dark-surface-container-low text-dark-on-surface placeholder:text-dark-on-surface-variant/60 border border-dark-outline-variant text-[14px] focus:border-dark-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[12px] font-semibold text-dark-on-surface">
                        {t.password}
                      </span>
                      <input
                        type="password"
                        placeholder="••••••••"
                        className="w-full px-3.5 py-3 rounded-xl bg-dark-surface-container-low text-dark-on-surface border border-dark-outline-variant text-[14px] focus:border-dark-primary focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="rounded-xl bg-dark-surface-container-low border border-dark-primary/40 p-3.5 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="material-symbols-outlined text-[18px] text-dark-primary"
                          aria-hidden="true"
                        >
                          payments
                        </span>
                        <span className="text-[12px] font-semibold text-dark-on-surface">
                          {t.payVerifyHeading}
                        </span>
                      </div>
                      <span className="font-mono text-[12px] text-dark-primary tabular-nums">
                        ETB 1,500 / mo
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setOwnerPayMethod('ebirr')}
                        className={`py-2 px-3 rounded-lg text-[12px] font-semibold cursor-pointer ${
                          ownerPayMethod === 'ebirr'
                            ? 'bg-dark-primary text-dark-on-primary'
                            : 'bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant'
                        }`}
                      >
                        eBirr
                      </button>
                      <button
                        type="button"
                        onClick={() => setOwnerPayMethod('cbe')}
                        className={`py-2 px-3 rounded-lg text-[12px] font-semibold cursor-pointer ${
                          ownerPayMethod === 'cbe'
                            ? 'bg-dark-primary text-dark-on-primary'
                            : 'bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant'
                        }`}
                      >
                        CBE Bank
                      </button>
                    </div>
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] font-semibold text-dark-on-surface-variant">
                        {t.txnRefLabel}
                      </span>
                      <input
                        type="text"
                        value={ownerTxnRef}
                        onChange={(e) => setOwnerTxnRef(e.target.value)}
                        placeholder="e.g. TXN-904812"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-dark-surface-container text-dark-primary placeholder:text-dark-on-surface-variant/60 font-mono text-[12px] uppercase border border-dark-outline-variant focus:border-dark-primary focus:outline-none"
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-dark-primary text-dark-on-primary text-[14px] font-semibold transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    {t.createRestBtn}
                  </button>
                </form>
              ) : (
                <form className="flex flex-col gap-3.5" onSubmit={handleStaffSignUp}>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[12px] font-semibold text-dark-on-surface">
                      {t.roleLabel}
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setStaffRole('Waiter')}
                        className={`flex items-center justify-center gap-2 py-3 rounded-xl text-[12px] font-semibold cursor-pointer ${
                          staffRole === 'Waiter'
                            ? 'bg-dark-primary text-dark-on-primary'
                            : 'bg-dark-surface-container-low text-dark-on-surface-variant border border-dark-outline-variant'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          room_service
                        </span>
                        <span>{t.waiterRole}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setStaffRole('Cashier')}
                        className={`flex items-center justify-center gap-2 py-3 rounded-xl text-[12px] font-semibold cursor-pointer ${
                          staffRole === 'Cashier'
                            ? 'bg-dark-primary text-dark-on-primary'
                            : 'bg-dark-surface-container-low text-dark-on-surface-variant border border-dark-outline-variant'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          point_of_sale
                        </span>
                        <span>{t.cashierRole}</span>
                      </button>
                    </div>
                  </div>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-[12px] font-semibold text-dark-on-surface">
                      {t.codeLabel}
                    </span>
                    <div className="relative flex items-center">
                      <span
                        className="material-symbols-outlined text-[19px] text-dark-primary absolute start-3.5 pointer-events-none"
                        aria-hidden="true"
                      >
                        qr_code_2
                      </span>
                      <input
                        type="text"
                        value={signupInviteCode}
                        onChange={(e) => setSignupInviteCode(e.target.value.toUpperCase())}
                        placeholder={state.brand.inviteCode}
                        className="w-full ps-11 pe-4 py-3 rounded-xl bg-dark-surface-container-low text-dark-primary font-mono text-[14px] tracking-wider uppercase border border-dark-outline-variant focus:border-dark-primary focus:outline-none"
                      />
                    </div>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-[12px] font-semibold text-dark-on-surface">
                      {t.fullNameLabel}
                    </span>
                    <input
                      type="text"
                      value={staffFullName}
                      onChange={(e) => setStaffFullName(e.target.value)}
                      placeholder="e.g. Sara Mohamed"
                      className="w-full px-4 py-3 rounded-xl bg-dark-surface-container-low text-dark-on-surface placeholder:text-dark-on-surface-variant/60 border border-dark-outline-variant text-[14px] focus:border-dark-primary focus:outline-none"
                    />
                  </label>

                  <div className="rounded-xl bg-dark-surface-container-low border border-dark-outline-variant px-3.5 py-2.5 flex items-center gap-2.5">
                    <span
                      className="material-symbols-outlined text-[18px] text-dark-primary shrink-0"
                      aria-hidden="true"
                    >
                      shield_lock
                    </span>
                    <p className="text-[12px] text-dark-on-surface-variant">{t.staffPayNote}</p>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-dark-primary text-dark-on-primary text-[14px] font-semibold transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    {t.joinBtn}
                  </button>
                </form>
              )}
            </section>
          )}
        </div>
      </main>

      <footer className="text-center pb-2">
        <button
          type="button"
          onClick={() => setActiveScreen('customer-menu')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-dark-surface-container border border-dark-outline-variant text-[12px] font-semibold text-dark-on-surface-variant hover:text-dark-primary hover:border-dark-primary/50 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            qr_code_2
          </span>
          <span>{t.footerNote}</span>
        </button>
      </footer>
    </div>
  );
}

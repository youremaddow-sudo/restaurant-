import React, { useEffect, useMemo, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { SafeImage } from '../components/SafeImage';
import { OwnerBottomNav } from '../components/OwnerBottomNav';
import { LANG_CYCLE, LANG_SHORT } from '../data/seed';
import { LangCode } from '../types';

const COPY: Record<LangCode, Record<string, string>> = {
  en: {
    dashTitle: "Today's Pulse",
    todaySales: 'Daily Sales & Trend',
    ordersCount: 'Orders',
    topWaiter: 'Top Waiter',
    payMix: 'Payment Proportions',
    brandProfile: 'Brand Customization',
    quickActions: 'Quick Actions',
    addDish: 'Add Dish',
    qrMenu: 'Menu QR',
    inviteStaff: 'Invite Code',
    topDishes: 'Signature Bestsellers',
    viewMenu: 'Menu',
  },
  ar: {
    dashTitle: 'ملخص اليوم',
    todaySales: 'المبيعات اليومية والاتجاه',
    ordersCount: 'الطلبات',
    topWaiter: 'أفضل نادل',
    payMix: 'نسب الدفع',
    brandProfile: 'تخصيص العلامة التجارية',
    quickActions: 'إجراءات سريعة',
    addDish: 'إضافة طبق',
    qrMenu: 'رمز القائمة',
    inviteStaff: 'رمز الدعوة',
    topDishes: 'الأطباق الأكثر طلباً',
    viewMenu: 'القائمة',
  },
  am: {
    dashTitle: 'የዛሬ ሁኔታ',
    todaySales: 'የዕለት ሽያጭ እና አዝማሚያ',
    ordersCount: 'ትዕዛዞች',
    topWaiter: 'ምርጥ አስተናጋጅ',
    payMix: 'የክፍያ ድርሻ',
    brandProfile: 'የምርት ስም ማስተካከያ',
    quickActions: 'ፈጣን እርምጃዎች',
    addDish: 'ምግብ ጨምር',
    qrMenu: 'የሜኑ QR',
    inviteStaff: 'የጥሪ ኮድ',
    topDishes: 'ተወዳጅ ምግቦች',
    viewMenu: 'ሜኑ',
  },
  so: {
    dashTitle: 'Xogta Maanta',
    todaySales: 'Iibka & Isbeddelka',
    ordersCount: 'Dalabyada',
    topWaiter: 'Kabalyeeriga Ugu Sareeya',
    payMix: 'Qaybaha Lacag-bixinta',
    brandProfile: 'Habaynta Summadda',
    quickActions: 'Hawlaha Degdegga',
    addDish: 'Ku Dar Cunto',
    qrMenu: 'QR Liiska',
    inviteStaff: 'Koodhka',
    topDishes: 'Cuntooyinka Ugu Iibka Badan',
    viewMenu: 'Liiska',
  },
};

export function OwnerDashboardScreen() {
  const { state, setLang, updateBrand, setActiveScreen, setStaffTab, signOut, showToast } =
    useAppStore();
  const [range, setRange] = useState<'today' | 'week'>('today');
  const [activeIdx, setActiveIdx] = useState(4);
  const [bizNameInput, setBizNameInput] = useState(state.brand.name);
  const [cityInput, setCityInput] = useState(state.brand.city);

  useEffect(() => {
    setBizNameInput(state.brand.name);
    setCityInput(state.brand.city);
  }, [state.brand.name, state.brand.city]);

  const t = COPY[state.lang];

  const livePaidExtra = useMemo(
    () =>
      state.orders
        .filter((o) => o.status === 'Paid' && o.id >= 1040)
        .reduce((sum, o) => sum + o.total, 0),
    [state.orders]
  );

  const trendData = useMemo(
    () => ({
      today: {
        total: 48650 + livePaidExtra,
        orders: 64 + Math.max(0, state.orders.length - 3),
        points: [
          { label: '12h', val: 5200 },
          { label: '14h', val: 7800 },
          { label: '16h', val: 6400 },
          { label: '18h', val: 9500 },
          { label: '19h', val: 11850 + livePaidExtra },
          { label: '20h', val: 7900 },
        ],
      },
      week: {
        total: 294400 + livePaidExtra,
        orders: 382 + Math.max(0, state.orders.length - 3),
        points: [
          { label: 'Mon', val: 32000 },
          { label: 'Tue', val: 38500 },
          { label: 'Wed', val: 44200 },
          { label: 'Thu', val: 41800 },
          { label: 'Fri', val: 64900 + livePaidExtra },
          { label: 'Sat', val: 73000 },
        ],
      },
    }),
    [livePaidExtra, state.orders.length]
  );

  const activeData = trendData[range];
  const maxVal = Math.max(...activeData.points.map((p) => p.val), 1);
  const selectedPoint = activeData.points[Math.min(activeIdx, activeData.points.length - 1)];

  const topDishes = useMemo(
    () => [...state.menu].sort((a, b) => b.ordersToday - a.ordersToday).slice(0, 3),
    [state.menu]
  );

  const cycleLang = () => {
    const idx = LANG_CYCLE.indexOf(state.lang);
    setLang(LANG_CYCLE[(idx + 1) % LANG_CYCLE.length]);
  };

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

  const handleSaveBrand = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = bizNameInput.trim();
    const cleanedCity = cityInput.trim();
    if (!cleanedName) {
      showToast('Restaurant name cannot be empty');
      return;
    }
    updateBrand({
      name: cleanedName,
      city: cleanedCity || state.brand.city,
    });
    showToast(`Saved • ${cleanedName}`);
  };

  return (
    <div className="min-h-full flex flex-col">
      {/* Shared Owner Header */}
      <header className="sticky top-0 z-30 bg-dark-surface/95 backdrop-blur-md border-b border-dark-outline-variant px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <SafeImage
            src={state.brand.logo}
            alt={state.brand.name}
            className="w-10 h-10 rounded-lg object-cover border border-dark-primary shrink-0"
            fallbackIcon="crown"
          />
          <div className="flex flex-col min-w-0">
            <span className="font-headline text-[19px] leading-tight font-semibold text-dark-on-surface truncate">
              {state.brand.name}
            </span>
            <span className="text-[12px] text-dark-on-surface-variant truncate">
              {state.brand.city.split(',')[0]} • Owner
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={cycleLang}
            className="px-3 py-1.5 rounded-full bg-dark-surface-container border border-dark-outline-variant text-dark-primary text-[12px] font-semibold hover:border-dark-primary transition-colors cursor-pointer"
          >
            {LANG_SHORT[state.lang]}
          </button>
          <button
            type="button"
            onClick={signOut}
            aria-label="Sign out"
            title="Sign out"
            className="w-9 h-9 rounded-full bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant hover:text-dark-error hover:border-dark-error/40 flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              logout
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1 px-4 py-4 flex flex-col gap-7 pb-6">
        {/* Today's Pulse */}
        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <h1 className="font-headline text-[24px] leading-[30px] font-semibold text-dark-on-surface">
              {t.dashTitle}
            </h1>
            <span className="font-mono text-[12px] text-dark-primary tabular-nums">Dec 24</span>
          </div>

          <article className="rounded-2xl bg-dark-surface-container border border-dark-primary/40 p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-dark-on-surface-variant">
                {t.todaySales}
              </span>
              <div className="inline-flex p-0.5 rounded-lg bg-dark-surface-container-low border border-dark-outline-variant">
                <button
                  type="button"
                  onClick={() => setRange('today')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                    range === 'today'
                      ? 'bg-dark-primary text-dark-on-primary'
                      : 'text-dark-on-surface-variant'
                  }`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setRange('week')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                    range === 'week'
                      ? 'bg-dark-primary text-dark-on-primary'
                      : 'text-dark-on-surface-variant'
                  }`}
                >
                  7D
                </button>
              </div>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="font-mono text-[28px] leading-[34px] font-bold text-dark-primary tabular-nums">
                  ETB {activeData.total.toLocaleString()}
                </p>
                <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full bg-success/15 text-success text-[11px] font-semibold">
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    trending_up
                  </span>
                  <span>+18.4% vs avg</span>
                </span>
              </div>
              <span className="font-mono text-[11px] text-dark-on-surface-variant tabular-nums text-right">
                {selectedPoint.label} · ETB {selectedPoint.val.toLocaleString()}
              </span>
            </div>

            {/* Interactive Bar Chart */}
            <div className="grid grid-cols-6 gap-2 items-end h-28 pt-2">
              {activeData.points.map((pt, idx) => {
                const hPct = Math.max(20, Math.round((pt.val / maxVal) * 100));
                const active = idx === activeIdx;
                return (
                  <button
                    key={pt.label}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className="flex flex-col items-center justify-end gap-1.5 h-full group focus:outline-none"
                  >
                    <div className="w-full flex-1 flex items-end">
                      <div
                        style={{ height: `${hPct}%` }}
                        className={`w-full rounded-t-md transition-colors duration-150 ${
                          active
                            ? 'bg-dark-primary'
                            : 'bg-dark-primary/30 group-hover:bg-dark-primary/60'
                        }`}
                      />
                    </div>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? 'text-dark-primary font-semibold' : 'text-dark-on-surface-variant'
                      }`}
                    >
                      {pt.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-dark-outline-variant">
              <div className="flex flex-col gap-0.5">
                <span className="text-[12px] text-dark-on-surface-variant">{t.ordersCount}</span>
                <span className="font-mono text-[18px] font-semibold text-dark-on-surface tabular-nums">
                  {activeData.orders}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[12px] text-dark-on-surface-variant">{t.topWaiter}</span>
                <span className="text-[16px] font-semibold text-dark-on-surface">Dawit K.</span>
              </div>
            </div>
          </article>

          {/* Payment Proportions Donut */}
          <article className="rounded-2xl bg-dark-surface-container border border-dark-outline-variant p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-semibold text-dark-on-surface">{t.payMix}</h2>
              <span className="font-mono text-[11px] font-semibold text-dark-primary tabular-nums">
                100% Settled
              </span>
            </div>

            <div className="flex items-center gap-5">
              <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90" aria-hidden="true">
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    strokeWidth="12"
                    className="stroke-dark-surface-container-low"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    strokeWidth="12"
                    strokeDasharray="114.6 238.8"
                    strokeDashoffset="0"
                    className="stroke-dark-primary"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    strokeWidth="12"
                    strokeDasharray="71.6 238.8"
                    strokeDashoffset="-114.6"
                    className="stroke-success"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    strokeWidth="12"
                    strokeDasharray="52.6 238.8"
                    strokeDashoffset="-186.2"
                    className="stroke-dark-on-surface"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-mono text-[16px] font-semibold text-dark-primary tabular-nums">
                    48%
                  </span>
                  <span className="text-[11px] text-dark-on-surface-variant">eBirr</span>
                </div>
              </div>

              <div className="flex-1 flex flex-col gap-2.5 min-w-0">
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="inline-flex items-center gap-2 font-semibold text-dark-on-surface">
                    <span className="w-2.5 h-2.5 rounded-full bg-dark-primary" />
                    <span>eBirr</span>
                  </span>
                  <span className="font-mono text-dark-primary tabular-nums">48% · 23.4k</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="inline-flex items-center gap-2 font-semibold text-dark-on-surface">
                    <span className="w-2.5 h-2.5 rounded-full bg-success" />
                    <span>Cash</span>
                  </span>
                  <span className="font-mono text-success tabular-nums">30% · 14.6k</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="inline-flex items-center gap-2 font-semibold text-dark-on-surface">
                    <span className="w-2.5 h-2.5 rounded-full bg-dark-on-surface" />
                    <span>CBE Bank</span>
                  </span>
                  <span className="font-mono text-dark-on-surface tabular-nums">22% · 10.7k</span>
                </div>
              </div>
            </div>
          </article>
        </section>

        {/* Brand Customization */}
        <section className="flex flex-col gap-3">
          <h2 className="text-[17px] font-semibold text-dark-on-surface">{t.brandProfile}</h2>
          <form
            onSubmit={handleSaveBrand}
            className="rounded-2xl bg-dark-surface-container border border-dark-outline-variant p-5 flex flex-col gap-4"
          >
            <div className="flex items-center gap-4">
              <SafeImage
                src={state.brand.logo}
                alt="Restaurant Logo"
                className="w-14 h-14 rounded-xl object-cover border border-dark-primary shrink-0"
                fallbackIcon="crown"
              />
              <div className="flex-1 flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-dark-on-surface">
                  Restaurant Logo
                </span>
                <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-dark-surface-container-high border border-dark-primary/40 text-dark-primary text-[12px] font-semibold cursor-pointer w-fit hover:border-dark-primary transition-colors">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    upload
                  </span>
                  <span>Upload New Logo</span>
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-dark-on-surface-variant">
                  Business Name
                </span>
                <input
                  id="biz-name-input"
                  type="text"
                  value={bizNameInput}
                  onChange={(e) => setBizNameInput(e.target.value)}
                  required
                  className="w-full rounded-xl bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2.5 text-[14px] text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-dark-primary/40 focus:border-dark-primary"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-dark-on-surface-variant">
                  City / Location
                </span>
                <div className="flex items-center gap-2">
                  <input
                    id="biz-city-input"
                    type="text"
                    value={cityInput}
                    onChange={(e) => setCityInput(e.target.value)}
                    placeholder="Bole, Addis Ababa"
                    className="flex-1 rounded-xl bg-dark-surface-container-low border border-dark-outline-variant px-4 py-2.5 text-[14px] text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-dark-primary/40 focus:border-dark-primary"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-dark-primary text-dark-on-primary text-[13px] font-semibold shrink-0 active:scale-95 transition-transform cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </label>
            </div>
          </form>
        </section>

        {/* Quick Actions */}
        <section className="flex flex-col gap-3">
          <h2 className="text-[17px] font-semibold text-dark-on-surface">{t.quickActions}</h2>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setActiveScreen('owner-menu')}
              className="rounded-xl bg-dark-surface-container border border-dark-outline-variant p-3.5 flex flex-col items-center text-center gap-2 transition-all hover:border-dark-primary/50 active:scale-95"
            >
              <span className="w-10 h-10 rounded-full bg-dark-primary text-dark-on-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  add
                </span>
              </span>
              <span className="text-[12px] font-semibold text-dark-on-surface whitespace-nowrap">
                {t.addDish}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('owner-qr')}
              className="rounded-xl bg-dark-surface-container border border-dark-outline-variant p-3.5 flex flex-col items-center text-center gap-2 transition-all hover:border-dark-primary/50 active:scale-95"
            >
              <span className="w-10 h-10 rounded-full bg-dark-surface-container-high text-dark-primary border border-dark-outline-variant flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  qr_code_2
                </span>
              </span>
              <span className="text-[12px] font-semibold text-dark-on-surface whitespace-nowrap">
                {t.qrMenu}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setStaffTab('invite');
                setActiveScreen('owner-staff');
              }}
              className="rounded-xl bg-dark-surface-container border border-dark-outline-variant p-3.5 flex flex-col items-center text-center gap-2 transition-all hover:border-dark-primary/50 active:scale-95 cursor-pointer"
            >
              <span className="w-10 h-10 rounded-full bg-dark-surface-container-high text-dark-primary border border-dark-outline-variant flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  key
                </span>
              </span>
              <span className="text-[12px] font-semibold text-dark-on-surface whitespace-nowrap">
                {t.inviteStaff}
              </span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setActiveScreen('waiter-orders')}
              className="rounded-xl bg-dark-surface-container border border-dark-outline-variant px-3.5 py-2.5 flex items-center justify-center gap-2 text-[12px] font-semibold text-dark-on-surface hover:border-dark-primary/50 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px] text-dark-primary" aria-hidden="true">
                room_service
              </span>
              <span>Waiter Desk</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('customer-menu')}
              className="rounded-xl bg-dark-surface-container border border-dark-outline-variant px-3.5 py-2.5 flex items-center justify-center gap-2 text-[12px] font-semibold text-dark-on-surface hover:border-dark-primary/50 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px] text-dark-primary" aria-hidden="true">
                smartphone
              </span>
              <span>Guest Menu</span>
            </button>
          </div>
        </section>

        {/* Signature Bestsellers */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[17px] font-semibold text-dark-on-surface">{t.topDishes}</h2>
            <button
              type="button"
              onClick={() => setActiveScreen('owner-menu')}
              className="text-[12px] font-semibold text-dark-primary hover:underline"
            >
              {t.viewMenu}
            </button>
          </div>

          <div className="flex flex-col gap-2">
            {topDishes.map((dish) => (
              <article
                key={dish.id}
                className="rounded-xl bg-dark-surface-container border border-dark-outline-variant p-3 flex items-center gap-3"
              >
                <SafeImage
                  src={dish.image}
                  alt={dish.name.en}
                  className="w-16 h-16 rounded-lg object-cover shrink-0"
                  fallbackLabel={dish.name.en}
                />
                <div className="flex-1 min-w-0">
                  <h3 className="text-[15px] font-semibold text-dark-on-surface truncate">
                    {dish.name[state.lang]}
                  </h3>
                  <p className="text-[12px] text-dark-on-surface-variant tabular-nums">
                    {dish.ordersToday} orders today
                  </p>
                </div>
                <span className="font-mono text-[14px] font-semibold text-dark-primary tabular-nums shrink-0">
                  ETB {dish.price.toLocaleString()}
                </span>
              </article>
            ))}
          </div>
        </section>
      </main>

      <OwnerBottomNav />
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { SafeImage } from '../components/SafeImage';
import { LangCode, MenuCategory, MenuItem } from '../types';

const UI_TEXT: Record<LangCode, Record<string, string>> = {
  en: {
    viewOnly: 'Table 04 • View Only Menu',
    favTitle: "Chef's Favorites",
    tapPrompt: 'Tap to view',
    catAll: 'All',
    catFood: 'Food',
    catDrinks: 'Drinks',
    catTea: 'Tea',
    catDesserts: 'Desserts',
    waiter: 'Show this to your waiter',
    searchPh: 'Search dishes, tea, drinks...',
    empty: 'No dishes match your search.',
  },
  ar: {
    viewOnly: 'طاولة 04 • قائمة للعرض فقط',
    favTitle: 'مفضلات الشيف',
    tapPrompt: 'اضغط للعرض',
    catAll: 'الكل',
    catFood: 'أطباق',
    catDrinks: 'مشروبات',
    catTea: 'شاي',
    catDesserts: 'حلويات',
    waiter: 'أظهر هذا للنادل',
    searchPh: 'ابحث عن الأطباق...',
    empty: 'لا توجد أطباق مطابقة.',
  },
  am: {
    viewOnly: 'ጠረጴዛ 04 • ለማየት ብቻ',
    favTitle: 'ተወዳጅ ምግቦች',
    tapPrompt: 'ለማየት ይንኩ',
    catAll: 'ሁሉም',
    catFood: 'ምግብ',
    catDrinks: 'መጠጥ',
    catTea: 'ሻይ',
    catDesserts: 'ጣፋጭ',
    waiter: 'ይህንን ለአስተናጋጅዎ ያሳዩ',
    searchPh: 'ምግቦችን ይፈልጉ...',
    empty: 'ምንም ምግብ አልተገኘም።',
  },
  so: {
    viewOnly: 'Miiska 04 • Aragti Kaliya',
    favTitle: 'Cuntooyinka Ugu Fiican',
    tapPrompt: 'Taabo si aad u aragto',
    catAll: 'Dhammaan',
    catFood: 'Cunto',
    catDrinks: 'Cabitaan',
    catTea: 'Shaah',
    catDesserts: 'Macaan',
    waiter: 'Tus kan kabalyeerigaaga',
    searchPh: 'Raadi cuntooyin...',
    empty: 'Wax cunto ah lama helin.',
  },
};

export function CustomerMenuScreen() {
  const { state, setLang, setActiveScreen, previousScreen } = useAppStore();
  const [activeCat, setActiveCat] = useState<'All' | MenuCategory>('All');
  const [query, setQuery] = useState('');
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);

  const t = UI_TEXT[state.lang];

  const favorites = useMemo(
    () => state.menu.filter((item) => item.favorite),
    [state.menu]
  );

  const counts = useMemo(
    () => ({
      All: state.menu.length,
      Food: state.menu.filter((m) => m.category === 'Food').length,
      Drinks: state.menu.filter((m) => m.category === 'Drinks').length,
      Tea: state.menu.filter((m) => m.category === 'Tea').length,
      Desserts: state.menu.filter((m) => m.category === 'Desserts').length,
    }),
    [state.menu]
  );

  const filteredMenu = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.menu.filter((item) => {
      const catMatch = activeCat === 'All' || item.category === activeCat;
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = [
        ...Object.values(item.name),
        ...Object.values(item.shortDesc),
        item.category,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [state.menu, activeCat, query]);

  const langButtons: Array<{ code: LangCode; label: string }> = [
    { code: 'en', label: 'EN' },
    { code: 'ar', label: 'ع' },
    { code: 'am', label: 'አማ' },
    { code: 'so', label: 'SO' },
  ];

  const categoryTabs: Array<{ id: 'All' | MenuCategory; label: string; icon: string }> = [
    { id: 'All', label: t.catAll, icon: 'apps' },
    { id: 'Food', label: t.catFood, icon: 'restaurant' },
    { id: 'Drinks', label: t.catDrinks, icon: 'local_bar' },
    { id: 'Tea', label: t.catTea, icon: 'emoji_food_beverage' },
    { id: 'Desserts', label: t.catDesserts, icon: 'cake' },
  ];

  return (
    <div className="min-h-full w-full flex flex-col pb-10">
      {/* Sticky Customer Header */}
      <header className="sticky top-0 z-30 bg-dark-surface/95 backdrop-blur-md border-b border-dark-outline-variant px-4 py-3 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() =>
                setActiveScreen(
                  state.signedInUser
                    ? previousScreen === 'customer-menu'
                      ? 'owner-dashboard'
                      : previousScreen
                    : 'auth'
                )
              }
              aria-label="Back"
              className="w-8 h-8 rounded-full bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface flex items-center justify-center shrink-0 hover:border-dark-primary cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
            </button>
            <SafeImage
              src={state.brand.logo}
              alt={state.brand.name}
              className="w-10 h-10 rounded-xl object-cover border border-dark-primary shrink-0"
              fallbackIcon="crown"
            />
            <div className="min-w-0">
              <h1 className="font-display text-[17px] leading-tight text-dark-primary truncate">
                {state.brand.name}
              </h1>
              <p className="text-[11px] text-dark-on-surface-variant truncate">{t.viewOnly}</p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0" role="group" aria-label="Language switcher">
            {langButtons.map((btn) => {
              const active = state.lang === btn.code;
              return (
                <button
                  key={btn.code}
                  type="button"
                  onClick={() => setLang(btn.code)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-transform active:scale-95 ${
                    active
                      ? 'gold-shimmer text-dark-on-primary'
                      : 'bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Search Input */}
        <div className="relative flex items-center">
          <span
            className="material-symbols-outlined text-[20px] text-dark-primary absolute start-3.5 pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPh}
            className="w-full ps-11 pe-4 py-2.5 rounded-full bg-dark-surface-container-low text-dark-on-surface placeholder:text-dark-on-surface-variant/70 border border-dark-outline-variant text-[14px] focus:border-dark-primary focus:ring-2 focus:ring-dark-primary/30 focus:outline-none"
          />
        </div>
      </header>

      <main className="px-4 py-5 flex flex-col gap-6">
        {/* Chef's Favorites Carousel */}
        {favorites.length > 0 && (
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="material-symbols-outlined material-symbols-filled text-[20px] text-dark-primary"
                  aria-hidden="true"
                >
                  star
                </span>
                <h2 className="font-headline text-[20px] font-semibold text-dark-on-surface">
                  {t.favTitle}
                </h2>
              </div>
              <span className="text-[12px] font-semibold text-dark-primary">{t.tapPrompt}</span>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar -mx-4 px-4">
              {favorites.map((dish) => (
                <button
                  key={dish.id}
                  type="button"
                  onClick={() => setSelectedDish(dish)}
                  className="shrink-0 w-64 rounded-2xl bg-dark-surface-container border border-dark-primary/40 overflow-hidden text-start transition-transform active:scale-[0.98] hover:border-dark-primary"
                >
                  <div className="relative h-36 w-full">
                    <SafeImage
                      src={dish.image}
                      alt={dish.name[state.lang]}
                      className="w-full h-full object-cover"
                      fallbackLabel={dish.name[state.lang]}
                    />
                    <span className="absolute top-2.5 start-2.5 px-2.5 py-0.5 rounded-full bg-dark-surface/90 text-dark-primary border border-dark-primary/40 text-[11px] font-semibold">
                      {dish.category === 'Desserts' ? 'Dessert' : 'Signature'}
                    </span>
                  </div>
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <span className="text-[15px] font-semibold text-dark-on-surface truncate">
                      {dish.name[state.lang]}
                    </span>
                    <span className="font-mono text-[13px] font-semibold text-dark-primary tabular-nums shrink-0">
                      ETB {dish.price.toLocaleString()}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Category Tabs */}
        <section className="flex flex-col gap-4">
          <div className="p-1.5 rounded-2xl bg-dark-surface-container-low border border-dark-outline-variant">
            <div
              role="tablist"
              aria-label="Customer menu categories"
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar"
            >
              {categoryTabs.map((tab) => {
                const active = activeCat === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCat(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[12px] font-semibold whitespace-nowrap shrink-0 transition-transform active:scale-95 ${
                      active
                        ? 'gold-shimmer text-dark-on-primary'
                        : 'bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant hover:text-dark-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                      {tab.icon}
                    </span>
                    <span>{tab.label}</span>
                    <span className="font-mono text-[11px] opacity-80 tabular-nums">
                      {counts[tab.id]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Menu Cards */}
          {filteredMenu.length === 0 ? (
            <div className="rounded-2xl bg-dark-surface-container border border-dashed border-dark-outline-variant p-8 text-center flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-[28px] text-dark-primary">
                search_off
              </span>
              <p className="text-[13px] text-dark-on-surface-variant">{t.empty}</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3.5">
              {filteredMenu.map((dish) => (
                <button
                  key={dish.id}
                  type="button"
                  onClick={() => setSelectedDish(dish)}
                  className="w-full rounded-2xl bg-dark-surface-container border border-dark-outline-variant overflow-hidden text-start transition-all hover:border-dark-primary/70 active:scale-[0.985]"
                >
                  <div className="relative h-48 w-full">
                    <SafeImage
                      src={dish.image}
                      alt={dish.name[state.lang]}
                      className="w-full h-full object-cover"
                      fallbackLabel={dish.name[state.lang]}
                    />
                    <span className="absolute top-3 end-3 px-2.5 py-1 rounded-full bg-dark-surface/85 text-dark-on-surface border border-dark-outline-variant text-[11px] font-semibold">
                      {dish.category}
                    </span>
                  </div>
                  <div className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-[17px] font-semibold text-dark-on-surface truncate">
                        {dish.name[state.lang]}
                      </h3>
                      <p className="text-[12px] text-dark-on-surface-variant mt-0.5 line-clamp-1">
                        {dish.shortDesc[state.lang]}
                      </p>
                    </div>
                    <span className="font-mono text-[16px] font-semibold text-dark-primary tabular-nums shrink-0">
                      ETB {dish.price.toLocaleString()}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Item Detail Modal with Gold Shimmer "Show this to your waiter" */}
      {selectedDish && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedDish(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dish-detail-title"
            className="modal-enter w-full max-w-sm rounded-2xl bg-dark-surface-container text-dark-on-surface border border-dark-primary/50 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-56 w-full">
              <SafeImage
                src={selectedDish.image}
                alt={selectedDish.name[state.lang]}
                className="w-full h-full object-cover"
                fallbackLabel={selectedDish.name[state.lang]}
              />
              <button
                type="button"
                onClick={() => setSelectedDish(null)}
                aria-label="Close dialog"
                className="absolute top-3 end-3 w-9 h-9 rounded-full bg-dark-surface/85 text-dark-on-surface border border-dark-outline-variant flex items-center justify-center hover:border-dark-primary"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="p-5 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <h2
                  id="dish-detail-title"
                  className="font-headline text-[21px] font-semibold text-dark-on-surface"
                >
                  {selectedDish.name[state.lang]}
                </h2>
                <span className="font-mono text-[17px] font-semibold text-dark-primary tabular-nums shrink-0">
                  ETB {selectedDish.price.toLocaleString()}
                </span>
              </div>
              <p className="text-[14px] leading-relaxed text-dark-on-surface-variant">
                {selectedDish.desc[state.lang]}
              </p>
              <div className="p-4 rounded-xl gold-shimmer text-dark-on-primary flex items-center gap-3 shadow-lg">
                <span className="material-symbols-outlined text-[24px] shrink-0" aria-hidden="true">
                  room_service
                </span>
                <span className="text-[14px] font-bold">{t.waiter}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

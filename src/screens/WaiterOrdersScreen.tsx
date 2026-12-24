import React, { useMemo, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { LANG_CYCLE, LANG_SHORT, TABLES } from '../data/seed';
import { SafeImage } from '../components/SafeImage';
import { OwnerBottomNav } from '../components/OwnerBottomNav';
import { LangCode, MenuCategory, MenuItem } from '../types';

type WaiterCategoryTab = 'All' | MenuCategory | 'Favorites';

const MENU_CATEGORIES: MenuCategory[] = ['Food', 'Drinks', 'Tea', 'Desserts'];

const CATEGORY_ICON: Record<WaiterCategoryTab, string> = {
  All: 'apps',
  Food: 'restaurant',
  Drinks: 'local_bar',
  Tea: 'emoji_food_beverage',
  Desserts: 'cake',
  Favorites: 'star',
};

const WAITER_COPY: Record<
  LangCode,
  {
    waiterPrefix: string;
    autoSaved: string;
    selectTable: string;
    draftsHint: string;
    addDishes: string;
    clearDraft: string;
    searchPlaceholder: string;
    all: string;
    food: string;
    drinks: string;
    tea: string;
    desserts: string;
    favorites: string;
    emptySearch: string;
    showAll: string;
    inDraft: string;
    myOrders: string;
    filterAll: string;
    filterActive: string;
    filterPaid: string;
    noOrders: string;
    markServed: string;
    paymentByCashier: string;
    sendOrder: string;
    tableWord: string;
    itemOne: string;
    itemMany: string;
  }
> = {
  en: {
    waiterPrefix: 'Waiter',
    autoSaved: 'Auto-saved • Synced',
    selectTable: 'Select Table',
    draftsHint: 'Drafts saved per table',
    addDishes: 'Add Order Items',
    clearDraft: 'Clear Draft',
    searchPlaceholder: 'Search food, drinks, tea, desserts...',
    all: 'All',
    food: 'Food',
    drinks: 'Drinks',
    tea: 'Tea',
    desserts: 'Desserts',
    favorites: 'Favorites',
    emptySearch: 'No items match in this category.',
    showAll: 'Show All Categories',
    inDraft: 'Selected for this table',
    myOrders: 'My Orders',
    filterAll: 'All',
    filterActive: 'Active',
    filterPaid: 'Paid',
    noOrders: 'No orders in this view yet.',
    markServed: 'Mark Served',
    paymentByCashier: 'Payment handled by Cashier',
    sendOrder: 'Send Order',
    tableWord: 'Table',
    itemOne: 'item',
    itemMany: 'items',
  },
  ar: {
    waiterPrefix: 'النادل',
    autoSaved: 'محفوظ تلقائياً • متزامن',
    selectTable: 'اختر الطاولة',
    draftsHint: 'يُحفظ الطلب لكل طاولة',
    addDishes: 'أضف أصناف الطلب',
    clearDraft: 'مسح المسودة',
    searchPlaceholder: 'ابحث عن طعام، مشروبات، شاي، حلويات...',
    all: 'الكل',
    food: 'طعام',
    drinks: 'مشروبات',
    tea: 'شاي',
    desserts: 'حلويات',
    favorites: 'المفضلة',
    emptySearch: 'لا توجد أصناف مطابقة في هذا القسم.',
    showAll: 'عرض كل الأقسام',
    inDraft: 'المحدد لهذه الطاولة',
    myOrders: 'طلباتي',
    filterAll: 'الكل',
    filterActive: 'نشط',
    filterPaid: 'مدفوع',
    noOrders: 'لا توجد طلبات في هذا العرض.',
    markServed: 'تم التقديم',
    paymentByCashier: 'الدفع عبر الكاشير فقط',
    sendOrder: 'إرسال الطلب',
    tableWord: 'طاولة',
    itemOne: 'صنف',
    itemMany: 'أصناف',
  },
  am: {
    waiterPrefix: 'አስተናጋጅ',
    autoSaved: 'በራስ-ሰር የተቀመጠ',
    selectTable: 'ጠረጴዛ ይምረጡ',
    draftsHint: 'ለእያንዳንዱ ጠረጴዛ ይቀመጣል',
    addDishes: 'ምግብ እና መጠጥ ጨምር',
    clearDraft: 'ረቂቅ አጥፋ',
    searchPlaceholder: 'ምግብ፣ መጠጥ፣ ሻይ፣ ጣፋጭ ይፈልጉ...',
    all: 'ሁሉም',
    food: 'ምግብ',
    drinks: 'መጠጥ',
    tea: 'ሻይ',
    desserts: 'ጣፋጭ',
    favorites: 'ተወዳጅ',
    emptySearch: 'በዚህ ምድብ ውስጥ ምንም አልተገኘም።',
    showAll: 'ሁሉንም ምድቦች አሳይ',
    inDraft: 'ለዚህ ጠረጴዛ የተመረጡ',
    myOrders: 'የእኔ ትዕዛዞች',
    filterAll: 'ሁሉም',
    filterActive: 'ንቁ',
    filterPaid: 'የተከፈለ',
    noOrders: 'በዚህ እይታ ውስጥ ትዕዛዝ የለም።',
    markServed: 'ተቀርቧል',
    paymentByCashier: 'ክፍያ በገንዘብ ተቀባይ',
    sendOrder: 'ትዕዛዝ ላክ',
    tableWord: 'ጠረጴዛ',
    itemOne: 'ዓይነት',
    itemMany: 'ዓይነቶች',
  },
  so: {
    waiterPrefix: 'Kabalyeeri',
    autoSaved: 'Toos loo keydiyay',
    selectTable: 'Dooro Miiska',
    draftsHint: 'Miis kasta gaar baa loo keydiyaa',
    addDishes: 'Ku Dar Dalabka',
    clearDraft: 'Tirtir Qoraalka',
    searchPlaceholder: 'Raadi cunto, cabitaan, shaah, macaan...',
    all: 'Dhammaan',
    food: 'Cunto',
    drinks: 'Cabitaan',
    tea: 'Shaah',
    desserts: 'Macaan',
    favorites: 'Ugu Fiican',
    emptySearch: 'Waxba kama jiro qaybtan.',
    showAll: 'Tus Dhammaan Qaybaha',
    inDraft: 'Waxyaabaha miiskan loo xushay',
    myOrders: 'Dalabyadayda',
    filterAll: 'Dhammaan',
    filterActive: 'Firfircoon',
    filterPaid: 'La Bixiyay',
    noOrders: 'Wax dalab ah kuma jiraan.',
    markServed: 'La Gaarsiiyay',
    paymentByCashier: 'Lacagta waxaa qaada Khasnajiga',
    sendOrder: 'Dir Dalabka',
    tableWord: 'Miiska',
    itemOne: 'shay',
    itemMany: 'waxyaabo',
  },
};

export function WaiterOrdersScreen() {
  const {
    state,
    setLang,
    setWaiterTable,
    adjustWaiterDraftItem,
    clearWaiterDraft,
    setWaiterOrderFilter,
    sendWaiterOrder,
    markOrderServed,
    signOut,
    showToast,
  } = useAppStore();

  const [activeCategory, setActiveCategory] = useState<WaiterCategoryTab>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const t = WAITER_COPY[state.lang];

  const getCategoryLabel = (cat: WaiterCategoryTab) => {
    switch (cat) {
      case 'All':
        return t.all;
      case 'Food':
        return t.food;
      case 'Drinks':
        return t.drinks;
      case 'Tea':
        return t.tea;
      case 'Desserts':
        return t.desserts;
      case 'Favorites':
        return t.favorites;
    }
  };

  const waiterDisplayName = state.signedInUser?.name || 'Dawit Kebede';
  const shortWaiterName =
    waiterDisplayName.split(' ')[0] +
    (waiterDisplayName.split(' ')[1] ? ` ${waiterDisplayName.split(' ')[1][0]}.` : '');

  const selectedTable = state.waiterSelectedTable;
  const activeDraft = state.waiterDrafts[selectedTable] || {};

  const getDraftSummary = (tableId: string) => {
    const draft = state.waiterDrafts[tableId] || {};
    let count = 0;
    let total = 0;
    state.menu.forEach((item) => {
      const q = draft[item.id] || 0;
      count += q;
      total += q * item.price;
    });
    return { count, total };
  };

  const currentSummary = getDraftSummary(selectedTable);

  const categoryCounts = useMemo<Record<WaiterCategoryTab, number>>(
    () => ({
      All: state.menu.length,
      Food: state.menu.filter((m) => m.category === 'Food').length,
      Drinks: state.menu.filter((m) => m.category === 'Drinks').length,
      Tea: state.menu.filter((m) => m.category === 'Tea').length,
      Desserts: state.menu.filter((m) => m.category === 'Desserts').length,
      Favorites: state.menu.filter((m) => m.favorite).length,
    }),
    [state.menu]
  );

  const categoryDraftCounts = useMemo<Record<WaiterCategoryTab, number>>(() => {
    const draft = state.waiterDrafts[selectedTable] || {};
    const counts: Record<WaiterCategoryTab, number> = {
      All: 0,
      Food: 0,
      Drinks: 0,
      Tea: 0,
      Desserts: 0,
      Favorites: 0,
    };
    state.menu.forEach((m) => {
      const q = draft[m.id] || 0;
      if (q > 0) {
        counts.All += q;
        counts[m.category] += q;
        if (m.favorite) counts.Favorites += q;
      }
    });
    return counts;
  }, [state.menu, state.waiterDrafts, selectedTable]);

  const draftItemsList = useMemo(() => {
    const draft = state.waiterDrafts[selectedTable] || {};
    return state.menu
      .map((item) => ({ item, qty: draft[item.id] || 0 }))
      .filter((entry) => entry.qty > 0);
  }, [state.menu, state.waiterDrafts, selectedTable]);

  const filteredDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.menu.filter((item) => {
      const catMatch =
        activeCategory === 'All'
          ? true
          : activeCategory === 'Favorites'
            ? item.favorite
            : item.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = [
        ...Object.values(item.name),
        ...Object.values(item.shortDesc),
        item.category,
        getCategoryLabel(item.category),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [state.menu, activeCategory, searchQuery, state.lang]);

  const groupedSections = useMemo(() => {
    if (activeCategory !== 'All' || searchQuery.trim()) return null;
    return MENU_CATEGORIES.map((cat) => ({
      category: cat,
      items: filteredDishes.filter((d) => d.category === cat),
    })).filter((section) => section.items.length > 0);
  }, [activeCategory, searchQuery, filteredDishes]);

  const filteredOrders = state.orders.filter((o) => {
    if (state.waiterOrderFilter === 'active') return o.status !== 'Paid';
    if (state.waiterOrderFilter === 'paid') return o.status === 'Paid';
    return true;
  });

  const cycleLang = () => {
    const idx = LANG_CYCLE.indexOf(state.lang);
    setLang(LANG_CYCLE[(idx + 1) % LANG_CYCLE.length]);
  };

  const handleClearDraft = () => {
    clearWaiterDraft();
    showToast(`Cleared draft for ${selectedTable}`);
  };

  const handleSendOrder = () => {
    if (currentSummary.count === 0) return;
    const nextNum = state.nextOrderNum;
    sendWaiterOrder();
    showToast(`Order #${nextNum} (${selectedTable}) saved & sent`);
  };

  const handleMarkServed = (orderId: number, table: string) => {
    markOrderServed(orderId);
    showToast(`Table ${table} #${orderId} marked Served`);
  };

  const tabs: WaiterCategoryTab[] = ['All', 'Food', 'Drinks', 'Tea', 'Desserts', 'Favorites'];

  const renderDishCard = (item: MenuItem) => {
    const q = activeDraft[item.id] || 0;
    const localizedName = item.name[state.lang];
    const showSecondaryEn = state.lang !== 'en' && item.name.en !== localizedName;

    return (
      <article
        key={item.id}
        className={`rounded-2xl bg-dark-surface-container border ${
          q > 0 ? 'border-dark-primary/70' : 'border-dark-outline-variant'
        } p-3 flex items-center gap-3 transition-colors`}
      >
        <div className="relative shrink-0">
          <SafeImage
            src={item.image}
            alt={localizedName}
            className="w-16 h-16 rounded-xl object-cover"
            fallbackIcon={CATEGORY_ICON[item.category]}
          />
          {item.favorite && (
            <span
              className="absolute -top-1 -start-1 w-5 h-5 rounded-full bg-dark-surface/95 border border-dark-primary/60 text-dark-primary flex items-center justify-center"
              aria-label="Favorite"
            >
              <span className="material-symbols-outlined material-symbols-filled text-[12px]">
                star
              </span>
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-title text-[15px] leading-[20px] font-semibold text-dark-on-surface truncate">
            {localizedName}
          </h3>
          {showSecondaryEn && (
            <p className="text-[11px] text-dark-on-surface-variant truncate">{item.name.en}</p>
          )}
          <div className="flex items-center gap-2 mt-1">
            <span className="font-mono text-[12px] font-semibold text-dark-primary tabular-nums">
              ETB {item.price.toLocaleString()}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-dark-surface-container-high text-dark-on-surface-variant text-[10px] font-semibold">
              {getCategoryLabel(item.category)}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => adjustWaiterDraftItem(item.id, -1)}
            aria-label={`Decrease ${localizedName}`}
            className="w-8 h-8 rounded-full bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant flex items-center justify-center hover:border-dark-primary/50 cursor-pointer active:scale-95 transition-transform"
          >
            -
          </button>
          <span className="font-mono text-[14px] font-semibold text-dark-on-surface w-5 text-center tabular-nums">
            {q}
          </span>
          <button
            type="button"
            onClick={() => adjustWaiterDraftItem(item.id, 1)}
            aria-label={`Increase ${localizedName}`}
            className="w-8 h-8 rounded-full bg-dark-surface-container-high text-dark-primary border border-dark-primary/40 flex items-center justify-center hover:bg-dark-primary hover:text-dark-on-primary cursor-pointer active:scale-95 transition-all"
          >
            +
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-full w-full flex flex-col bg-dark-surface text-dark-on-surface flex-1">
      {/* Waiter Header */}
      <header className="sticky top-0 z-30 bg-dark-surface/95 backdrop-blur-md border-b border-dark-outline-variant px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <SafeImage
            src={state.brand.logo}
            alt={state.brand.name}
            className="w-10 h-10 rounded-lg object-cover border border-dark-primary shrink-0"
            fallbackIcon="storefront"
          />
          <div className="min-w-0">
            <h1 className="font-headline text-[18px] leading-[22px] font-semibold text-dark-on-surface truncate">
              {t.waiterPrefix} • {shortWaiterName}
            </h1>
            <div className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[13px] text-success" aria-hidden="true">
                cloud_done
              </span>
              <span className="font-body text-[11px] leading-[15px] text-dark-on-surface-variant truncate">
                {t.autoSaved}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={cycleLang}
            aria-label="Switch language"
            className="px-2.5 py-1.5 rounded-full bg-dark-surface-container border border-dark-outline-variant text-dark-primary text-[11px] font-semibold hover:border-dark-primary transition-colors cursor-pointer"
          >
            {LANG_SHORT[state.lang]}
          </button>
          <div className="px-2 py-1 rounded-full bg-dark-surface-container border border-dark-primary/40 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-dark-primary" aria-hidden="true" />
            <span className="font-mono text-[11px] font-medium text-dark-primary tabular-nums">
              {selectedTable}
            </span>
          </div>
          <button
            type="button"
            onClick={signOut}
            aria-label="Sign out"
            title="Sign out"
            className="w-8 h-8 rounded-full bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant hover:text-dark-error hover:border-dark-error/40 flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
              logout
            </span>
          </button>
        </div>
      </header>

      {/* Unified Single-Screen Flow */}
      <main className="px-4 py-4 flex-1 flex flex-col gap-7 pb-6">
        {/* 1. Table Selection */}
        <section className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-[17px] leading-[22px] font-semibold text-dark-on-surface">
              {t.selectTable}
            </h2>
            <span className="font-body text-[11px] text-dark-on-surface-variant">
              {t.draftsHint}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {TABLES.map((tbl) => {
              const isSelected = selectedTable === tbl;
              const { count } = getDraftSummary(tbl);
              const hasActiveOrder = state.orders.some(
                (o) => o.table === tbl && o.status !== 'Paid'
              );
              return (
                <button
                  key={tbl}
                  type="button"
                  onClick={() => setWaiterTable(tbl)}
                  className={`relative py-2.5 rounded-xl font-mono text-[13px] font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-dark-primary text-dark-on-primary'
                      : 'bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant hover:border-dark-primary/50'
                  }`}
                >
                  {tbl}
                  {count > 0 ? (
                    <span
                      className={`absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full font-mono text-[10px] font-semibold flex items-center justify-center tabular-nums ${
                        isSelected
                          ? 'bg-dark-surface-container-highest text-dark-primary border border-dark-primary'
                          : 'bg-dark-primary text-dark-on-primary'
                      }`}
                    >
                      {count}
                    </span>
                  ) : (
                    hasActiveOrder && (
                      <span
                        className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-warning"
                        aria-label="Active order"
                      />
                    )
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Categorized Order Picker */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-[17px] leading-[22px] font-semibold text-dark-on-surface">
              {t.addDishes} • {selectedTable}
            </h2>
            {currentSummary.count > 0 && (
              <button
                type="button"
                onClick={handleClearDraft}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-dark-surface-container-high border border-dark-outline-variant text-dark-on-surface-variant font-label text-[11px] font-semibold hover:text-dark-error cursor-pointer"
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  restart_alt
                </span>
                <span>{t.clearDraft}</span>
              </button>
            )}
          </div>

          {/* Search across all 4 languages */}
          <div className="relative flex items-center">
            <span
              className="material-symbols-outlined text-[19px] text-dark-primary absolute start-3.5 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full ps-10 pe-9 py-2.5 rounded-xl bg-dark-surface-container-low text-dark-on-surface placeholder:text-dark-on-surface-variant/70 border border-dark-outline-variant text-[13px] focus:border-dark-primary focus:ring-2 focus:ring-dark-primary/30 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute end-2.5 w-6 h-6 rounded-full text-dark-on-surface-variant hover:text-dark-on-surface flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  close
                </span>
              </button>
            )}
          </div>

          {/* Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="Waiter menu categories"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar -mx-4 px-4"
          >
            {tabs.map((cat) => {
              const active = activeCategory === cat;
              const draftQty = categoryDraftCounts[cat];
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`relative shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12px] font-semibold whitespace-nowrap transition-all cursor-pointer active:scale-95 ${
                    active
                      ? 'bg-dark-primary text-dark-on-primary'
                      : 'bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant hover:text-dark-on-surface hover:border-dark-primary/40'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[16px] ${
                      active && cat === 'Favorites' ? 'material-symbols-filled' : ''
                    }`}
                    aria-hidden="true"
                  >
                    {CATEGORY_ICON[cat]}
                  </span>
                  <span>{getCategoryLabel(cat)}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'opacity-85' : 'text-dark-on-surface-variant/75'
                    }`}
                  >
                    {categoryCounts[cat]}
                  </span>
                  {draftQty > 0 && cat !== 'All' && (
                    <span
                      className={`ms-0.5 min-w-[18px] h-[18px] px-1 rounded-full font-mono text-[10px] font-bold flex items-center justify-center tabular-nums ${
                        active
                          ? 'bg-dark-on-primary text-dark-primary'
                          : 'bg-dark-primary text-dark-on-primary'
                      }`}
                    >
                      +{draftQty}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Draft Quick Summary Strip */}
          {draftItemsList.length > 0 && (
            <div className="rounded-xl bg-dark-surface-container-low border border-dark-primary/35 p-2.5 flex flex-col gap-1.5">
              <span className="text-[11px] font-semibold text-dark-primary">
                {t.inDraft} ({currentSummary.count})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {draftItemsList.map(({ item, qty }) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveCategory(item.category)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-dark-surface-container border border-dark-outline-variant text-[11px] text-dark-on-surface hover:border-dark-primary/50 cursor-pointer"
                  >
                    <span className="font-mono font-semibold text-dark-primary tabular-nums">
                      {qty}×
                    </span>
                    <span className="truncate max-w-[130px]">{item.name[state.lang]}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Dishes List (Grouped when browsing All without search, Focused otherwise) */}
          {filteredDishes.length === 0 ? (
            <div className="rounded-2xl bg-dark-surface-container border border-dashed border-dark-outline-variant p-6 text-center flex flex-col items-center gap-2.5">
              <span className="material-symbols-outlined text-[28px] text-dark-primary" aria-hidden="true">
                search_off
              </span>
              <p className="font-body text-[13px] text-dark-on-surface-variant">
                {t.emptySearch}
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-lg bg-dark-surface-container-high border border-dark-primary/40 text-dark-primary text-[12px] font-semibold cursor-pointer"
              >
                {t.showAll}
              </button>
            </div>
          ) : groupedSections ? (
            <div className="flex flex-col gap-5">
              {groupedSections.map((section) => (
                <div key={section.category} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveCategory(section.category)}
                      className="flex items-center gap-1.5 text-dark-primary hover:underline cursor-pointer"
                    >
                      <span
                        className="material-symbols-outlined text-[17px]"
                        aria-hidden="true"
                      >
                        {CATEGORY_ICON[section.category]}
                      </span>
                      <span className="font-title text-[14px] font-semibold tracking-wide">
                        {getCategoryLabel(section.category)}
                      </span>
                    </button>
                    <span className="font-mono text-[11px] text-dark-on-surface-variant tabular-nums">
                      {section.items.length}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {section.items.map(renderDishCard)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-2">{filteredDishes.map(renderDishCard)}</div>
          )}
        </section>

        {/* 3. My Orders */}
        <section
          aria-labelledby="my-orders-heading"
          className="flex flex-col gap-3 pt-4 border-t border-dark-outline-variant"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2
                id="my-orders-heading"
                className="font-title text-[17px] leading-[22px] font-semibold text-dark-on-surface"
              >
                {t.myOrders}
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-dark-primary/20 text-dark-primary font-mono text-[12px] font-medium tabular-nums">
                {state.orders.length}
              </span>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-dark-surface-container border border-dark-outline-variant">
              {(
                [
                  { id: 'all', label: t.filterAll },
                  { id: 'active', label: t.filterActive },
                  { id: 'paid', label: t.filterPaid },
                ] as const
              ).map((filter) => {
                const active = state.waiterOrderFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setWaiterOrderFilter(filter.id)}
                    className={`px-2.5 py-1 rounded-md font-label text-[11px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-dark-primary text-dark-on-primary'
                        : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl bg-dark-surface-container border border-dashed border-dark-outline-variant p-6 text-center flex flex-col items-center gap-2">
                <span className="material-symbols-outlined text-[28px] text-dark-primary" aria-hidden="true">
                  receipt_long
                </span>
                <p className="font-body text-[12px] text-dark-on-surface-variant">{t.noOrders}</p>
              </div>
            ) : (
              filteredOrders.map((order) => {
                const isPaid = order.status === 'Paid';
                const isServed = order.status === 'Served';
                const pillClass = isPaid
                  ? 'bg-success/15 text-success'
                  : isServed
                    ? 'bg-dark-primary/20 text-dark-primary'
                    : 'bg-warning/15 text-warning';
                const statusLabel = isPaid
                  ? `Paid • ${order.paymentMethod || 'Cash'}`
                  : order.status;
                const itemsText = order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ');

                return (
                  <article
                    key={order.id}
                    className="rounded-2xl bg-dark-surface-container border border-dark-outline-variant p-4 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-[14px] font-medium ${
                          isPaid ? 'text-dark-on-surface' : 'text-dark-primary'
                        }`}
                      >
                        {t.tableWord} {order.table} • #{order.id}
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-full ${pillClass} font-label text-[11px] font-semibold`}
                      >
                        {statusLabel}
                      </span>
                    </div>
                    <p className="font-body text-[13px] text-dark-on-surface-variant">{itemsText}</p>
                    <div className="flex items-center justify-between pt-2 border-t border-dark-outline-variant">
                      {!isPaid && order.status === 'Preparing' ? (
                        <button
                          type="button"
                          onClick={() => handleMarkServed(order.id, order.table)}
                          className="px-3 py-1 rounded-md bg-dark-surface-container-high border border-dark-primary/40 text-dark-primary font-label text-[11px] font-semibold cursor-pointer hover:bg-dark-primary/15"
                        >
                          {t.markServed}
                        </button>
                      ) : (
                        <span className="font-body text-[12px] text-dark-on-surface-variant">
                          {isPaid ? order.createdAtLabel : t.paymentByCashier}
                        </span>
                      )}
                      <span className="font-mono text-[14px] font-medium text-dark-on-surface tabular-nums">
                        ETB {order.total.toLocaleString()}
                      </span>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>
      </main>

      {/* Sticky Send Order Bar + Bottom Nav */}
      <div className="sticky bottom-0 z-30 bg-dark-surface-container-low/95 backdrop-blur-md">
        <div className="border-t border-dark-outline-variant px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="font-body text-[12px] text-dark-on-surface-variant tabular-nums">
              {t.tableWord} {selectedTable} • {currentSummary.count}{' '}
              {currentSummary.count === 1 ? t.itemOne : t.itemMany}
            </span>
            <span className="font-mono text-[18px] font-semibold text-dark-primary tabular-nums">
              ETB {currentSummary.total.toLocaleString()}
            </span>
          </div>
          <button
            type="button"
            disabled={currentSummary.count === 0}
            onClick={handleSendOrder}
            className={`px-6 py-3 rounded-md font-label text-[14px] font-semibold transition-transform active:scale-95 ${
              currentSummary.count > 0
                ? 'bg-dark-primary text-dark-on-primary cursor-pointer hover:brightness-105'
                : 'bg-dark-surface-container-high text-dark-on-surface-variant opacity-60 cursor-not-allowed'
            }`}
          >
            {t.sendOrder}
          </button>
        </div>
        <OwnerBottomNav />
      </div>
    </div>
  );
}

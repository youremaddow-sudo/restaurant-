import React, { useMemo, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { SafeImage } from '../components/SafeImage';
import { OwnerBottomNav } from '../components/OwnerBottomNav';
import { ASSET_DORO, ASSET_KITFO, ASSET_TEJ, ASSET_TEA, ASSET_BAKLAVA } from '../data/seed';
import { MenuCategory } from '../types';

const SAMPLE_PHOTOS = [
  { label: 'Doro Wat', url: ASSET_DORO },
  { label: 'Kitfo', url: ASSET_KITFO },
  { label: 'Tej Spritz', url: ASSET_TEJ },
  { label: 'Spiced Tea', url: ASSET_TEA },
  { label: 'Baklava', url: ASSET_BAKLAVA },
];

type FilterTab = 'Food' | 'Drinks' | 'Tea' | 'Desserts' | 'Favorites';

export function OwnerMenuScreen() {
  const { state, addMenuItem, toggleMenuFavorite, setActiveScreen, showToast } = useAppStore();
  const [activeTab, setActiveTab] = useState<FilterTab>('Food');
  const [showModal, setShowModal] = useState(false);

  const [nameEn, setNameEn] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [nameAm, setNameAm] = useState('');
  const [nameSo, setNameSo] = useState('');
  const [price, setPrice] = useState('920');
  const [category, setCategory] = useState<MenuCategory>('Food');
  const [photoUrl, setPhotoUrl] = useState(ASSET_DORO);
  const [photoIdx, setPhotoIdx] = useState(0);

  const filteredItems = useMemo(() => {
    if (activeTab === 'Favorites') return state.menu.filter((m) => m.favorite);
    return state.menu.filter((m) => m.category === activeTab);
  }, [state.menu, activeTab]);

  const cycleSamplePhoto = () => {
    const nextIdx = (photoIdx + 1) % SAMPLE_PHOTOS.length;
    setPhotoIdx(nextIdx);
    setPhotoUrl(SAMPLE_PHOTOS[nextIdx].url);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        setPhotoUrl(ev.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameEn.trim()) {
      showToast('Enter an English dish name');
      return;
    }
    addMenuItem({
      nameEn,
      nameAr,
      nameAm,
      nameSo,
      price: Number(price) || 0,
      category,
      image: photoUrl,
    });
    showToast(`${nameEn.trim()} added to menu`);
    setNameEn('');
    setNameAr('');
    setNameAm('');
    setNameSo('');
    setPrice('920');
    setActiveTab(category);
    setShowModal(false);
  };

  const tabs: FilterTab[] = ['Food', 'Drinks', 'Tea', 'Desserts', 'Favorites'];

  return (
    <div className="min-h-full flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-dark-surface/95 backdrop-blur-md border-b border-dark-outline-variant px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <SafeImage
            src={state.brand.logo}
            alt={state.brand.name}
            className="w-10 h-10 rounded-lg object-cover border border-dark-primary shrink-0"
            fallbackIcon="crown"
          />
          <div className="min-w-0">
            <h1 className="font-headline text-[19px] leading-tight font-semibold text-dark-on-surface truncate">
              Menu Builder
            </h1>
            <p className="text-[12px] text-dark-on-surface-variant truncate">
              {state.brand.name} • 4 languages
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-dark-primary text-dark-on-primary text-[12px] font-semibold active:scale-95 transition-transform shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          <span>Add Item</span>
        </button>
      </header>

      <main className="flex-1 px-4 py-4 flex flex-col gap-4 pb-6">
        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Menu categories"
          className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-dark-primary text-dark-on-primary'
                    : 'bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant hover:text-dark-on-surface'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Menu Cards List */}
        {filteredItems.length === 0 ? (
          <div className="rounded-2xl bg-dark-surface-container border border-dashed border-dark-outline-variant p-8 text-center flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[28px] text-dark-primary">
              restaurant_menu
            </span>
            <p className="text-[13px] text-dark-on-surface-variant">
              No dishes in {activeTab} yet.
            </p>
            <button
              type="button"
              onClick={() => {
                if (activeTab !== 'Favorites') setCategory(activeTab);
                setShowModal(true);
              }}
              className="mt-1 px-4 py-2 rounded-lg bg-dark-primary text-dark-on-primary text-[12px] font-semibold"
            >
              Add Dish
            </button>
          </div>
        ) : (
          <section className="flex flex-col gap-3">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl bg-dark-surface-container border border-dark-outline-variant overflow-hidden"
              >
                <div className="relative h-44 w-full">
                  <SafeImage
                    src={item.image}
                    alt={item.name.en}
                    className="w-full h-full object-cover"
                    fallbackLabel={item.name.en}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      toggleMenuFavorite(item.id);
                      showToast(
                        item.favorite
                          ? `${item.name.en} removed from Favorites`
                          : `${item.name.en} marked Favorite`
                      );
                    }}
                    className={`absolute top-3 start-3 inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                      item.favorite
                        ? 'bg-dark-surface/90 text-dark-primary border-dark-primary/50'
                        : 'bg-dark-surface/75 text-dark-on-surface-variant border-dark-outline-variant'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[14px] ${
                        item.favorite ? 'material-symbols-filled' : ''
                      }`}
                      aria-hidden="true"
                    >
                      star
                    </span>
                    <span>{item.favorite ? 'Favorite' : 'Mark Favorite'}</span>
                  </button>
                </div>
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <h2 className="text-[17px] font-semibold text-dark-on-surface truncate">
                      {item.name.en}
                    </h2>
                    <p className="text-[12px] text-dark-on-surface-variant">
                      EN • AR • AM • SO ready
                    </p>
                  </div>
                  <span className="font-mono text-[17px] font-semibold text-dark-primary tabular-nums shrink-0">
                    ETB {item.price.toLocaleString()}
                  </span>
                </div>
              </article>
            ))}
          </section>
        )}

        {/* Finish Menu & Generate QR CTA */}
        <button
          type="button"
          onClick={() => setActiveScreen('owner-qr')}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-dark-surface-container-high text-dark-primary border border-dark-primary text-[14px] font-semibold transition-transform active:scale-[0.98] hover:bg-dark-primary/10"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            qr_code_2
          </span>
          <span>Finish Menu &amp; Generate QR</span>
        </button>
      </main>

      {/* Add Menu Item Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-item-title"
            className="modal-enter w-full max-w-sm rounded-2xl bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant p-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2
                  id="add-item-title"
                  className="font-headline text-[20px] font-semibold text-dark-on-surface"
                >
                  Add Menu Item
                </h2>
                <p className="text-[12px] text-dark-on-surface-variant">
                  Enter dish name in all 4 languages
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close dialog"
                className="w-8 h-8 rounded-full bg-dark-surface-container-high text-dark-on-surface flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <form className="flex flex-col gap-3" onSubmit={handleSaveDish}>
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-dark-surface-container-low border border-dark-outline-variant">
                <SafeImage
                  src={photoUrl}
                  alt="Dish photo preview"
                  className="w-14 h-14 rounded-lg object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <span className="text-[12px] font-semibold text-dark-on-surface block">
                    Dish Photo
                  </span>
                  <button
                    type="button"
                    onClick={cycleSamplePhoto}
                    className="text-[11px] text-dark-primary underline underline-offset-2"
                  >
                    Cycle studio photo
                  </button>
                </div>
                <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-dark-surface-container-high text-dark-primary text-[12px] font-semibold">
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold text-dark-on-surface-variant">
                  English Name
                </span>
                <input
                  type="text"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  placeholder="e.g. Rosemary Beef Tibs"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-dark-surface-container-low text-dark-on-surface border border-dark-outline-variant text-[14px] focus:border-dark-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold text-dark-on-surface-variant">
                  Arabic Name (العربية)
                </span>
                <input
                  type="text"
                  dir="rtl"
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                  placeholder="تبس لحم بإكليل الجبل"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-dark-surface-container-low text-dark-on-surface border border-dark-outline-variant text-[14px] focus:border-dark-primary focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-dark-on-surface-variant">
                    Amharic (አማርኛ)
                  </span>
                  <input
                    type="text"
                    value={nameAm}
                    onChange={(e) => setNameAm(e.target.value)}
                    placeholder="ጥብስ"
                    className="w-full px-3 py-2.5 rounded-lg bg-dark-surface-container-low text-dark-on-surface border border-dark-outline-variant text-[14px] focus:border-dark-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-dark-on-surface-variant">
                    Somali (Soomaali)
                  </span>
                  <input
                    type="text"
                    value={nameSo}
                    onChange={(e) => setNameSo(e.target.value)}
                    placeholder="Hilib Duban"
                    className="w-full px-3 py-2.5 rounded-lg bg-dark-surface-container-low text-dark-on-surface border border-dark-outline-variant text-[14px] focus:border-dark-primary focus:outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold text-dark-on-surface-variant">
                  Price (ETB)
                </span>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-dark-surface-container-low text-dark-primary font-mono text-[14px] border border-dark-outline-variant focus:border-dark-primary focus:outline-none"
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-dark-on-surface-variant">
                    Category
                  </span>
                  <span className="text-[11px] font-semibold text-dark-primary">
                    Auto-suggested
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {(['Food', 'Drinks', 'Tea', 'Desserts'] as MenuCategory[]).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`py-2 rounded-lg text-[11px] font-semibold transition-colors ${
                        category === cat
                          ? 'bg-dark-primary text-dark-on-primary'
                          : 'bg-dark-surface-container-low text-dark-on-surface-variant border border-dark-outline-variant'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <footer className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-lg bg-dark-surface-container-high text-dark-on-surface text-[13px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-dark-primary text-dark-on-primary text-[13px] font-semibold"
                >
                  Save Dish
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      <OwnerBottomNav />
    </div>
  );
}

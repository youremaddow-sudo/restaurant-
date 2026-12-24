import React, { useRef } from 'react';
import { useAppStore } from '../store/useAppStore';
import { SafeImage } from '../components/SafeImage';

export function QrCodeScreen() {
  const { state, setActiveScreen, showToast } = useAppStore();
  const svgRef = useRef<SVGSVGElement | null>(null);

  const handleDownload = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const serialized = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${state.brand.name.toLowerCase().replace(/\s+/g, '-')}-qr.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('QR Code SVG downloaded');
  };

  const handlePrint = () => {
    showToast('Preparing table-tent print view');
    window.print();
  };

  return (
    <div className="min-h-full flex flex-col">
      {/* Contextual Header */}
      <header className="no-print sticky top-0 z-30 bg-dark-surface/95 backdrop-blur-md border-b border-dark-outline-variant px-4 py-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setActiveScreen('owner-menu')}
          aria-label="Back to menu"
          className="w-10 h-10 rounded-full bg-dark-surface-container border border-dark-outline-variant flex items-center justify-center text-dark-on-surface hover:border-dark-primary transition-colors"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <h1 className="font-headline text-[20px] font-semibold text-dark-on-surface">
          Menu QR Ready
        </h1>
        <span className="w-10" aria-hidden="true" />
      </header>

      <main className="flex-1 px-4 py-6 flex flex-col items-center justify-between gap-6">
        {/* Luxury Table Tent QR Card */}
        <article className="w-full rounded-2xl bg-dark-surface-container border border-dark-primary/50 p-6 flex flex-col items-center text-center gap-5 shadow-2xl shadow-black/40">
          <div className="flex flex-col items-center gap-2">
            <SafeImage
              src={state.brand.logo}
              alt={state.brand.name}
              className="w-14 h-14 rounded-xl object-cover border border-dark-primary"
              fallbackIcon="crown"
            />
            <h2 className="font-display text-[25px] leading-tight font-semibold text-dark-primary">
              {state.brand.name}
            </h2>
            <p className="text-[12px] text-dark-on-surface-variant">
              {state.brand.city} • Scan to View Menu
            </p>
          </div>

          {/* Crisp QR Code SVG */}
          <div className="p-4 rounded-2xl bg-white border-2 border-dark-primary shadow-inner">
            <svg
              ref={svgRef}
              width="192"
              height="192"
              viewBox="0 0 21 21"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label={`${state.brand.name} QR Code`}
            >
              <rect width="21" height="21" fill="#FFFFFF" />
              {/* Finder top-left */}
              <rect x="1" y="1" width="7" height="7" fill="#0B0B0D" />
              <rect x="2" y="2" width="5" height="5" fill="#FFFFFF" />
              <rect x="3" y="3" width="3" height="3" fill="#0B0B0D" />
              {/* Finder top-right */}
              <rect x="13" y="1" width="7" height="7" fill="#0B0B0D" />
              <rect x="14" y="2" width="5" height="5" fill="#FFFFFF" />
              <rect x="15" y="3" width="3" height="3" fill="#0B0B0D" />
              {/* Finder bottom-left */}
              <rect x="1" y="13" width="7" height="7" fill="#0B0B0D" />
              <rect x="2" y="14" width="5" height="5" fill="#FFFFFF" />
              <rect x="3" y="15" width="3" height="3" fill="#0B0B0D" />
              {/* Timing & data modules */}
              <rect x="9" y="1" width="1" height="1" fill="#0B0B0D" />
              <rect x="11" y="1" width="1" height="2" fill="#0B0B0D" />
              <rect x="9" y="3" width="2" height="1" fill="#0B0B0D" />
              <rect x="10" y="5" width="2" height="2" fill="#0B0B0D" />
              <rect x="9" y="7" width="1" height="1" fill="#0B0B0D" />
              {/* Gold brand centerpiece */}
              <rect x="9" y="9" width="3" height="3" fill="#D4AF37" />
              <rect x="2" y="9" width="2" height="2" fill="#0B0B0D" />
              <rect x="5" y="10" width="2" height="1" fill="#0B0B0D" />
              <rect x="1" y="11" width="1" height="1" fill="#0B0B0D" />
              <rect x="7" y="9" width="1" height="2" fill="#0B0B0D" />
              <rect x="13" y="9" width="2" height="2" fill="#0B0B0D" />
              <rect x="16" y="10" width="3" height="1" fill="#0B0B0D" />
              <rect x="15" y="11" width="1" height="2" fill="#0B0B0D" />
              <rect x="19" y="9" width="1" height="3" fill="#0B0B0D" />
              <rect x="9" y="13" width="2" height="3" fill="#0B0B0D" />
              <rect x="12" y="13" width="1" height="2" fill="#0B0B0D" />
              <rect x="14" y="14" width="3" height="2" fill="#0B0B0D" />
              <rect x="18" y="13" width="2" height="2" fill="#0B0B0D" />
              <rect x="13" y="17" width="2" height="2" fill="#0B0B0D" />
              <rect x="16" y="17" width="1" height="3" fill="#0B0B0D" />
              <rect x="18" y="16" width="2" height="3" fill="#0B0B0D" />
              <rect x="9" y="18" width="3" height="2" fill="#0B0B0D" />
            </svg>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-mono text-[13px] font-semibold text-dark-primary">
              {state.brand.menuUrl}
            </span>
            <span className="text-[12px] text-dark-on-surface-variant">
              EN • العربية • አማርኛ • Soomaali
            </span>
          </div>
        </article>

        {/* Actions */}
        <div className="no-print w-full flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-dark-primary text-dark-on-primary text-[14px] font-semibold active:scale-95 transition-transform"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                download
              </span>
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-dark-surface-container-high text-dark-primary border border-dark-outline-variant text-[14px] font-semibold active:scale-95 transition-transform"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                print
              </span>
              <span>Print</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => setActiveScreen('customer-menu')}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant text-[13px] font-semibold hover:border-dark-primary/60 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              visibility
            </span>
            <span>Preview Customer Mobile Menu</span>
          </button>
        </div>
      </main>
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { SafeImage } from '../components/SafeImage';
import { OwnerBottomNav } from '../components/OwnerBottomNav';

const REPORT_DATA = {
  week: {
    revenue: 294400,
    orders: 396,
    avg: 743,
    delta: '+14%',
    bars: [
      { label: 'Mon', rev: 28400, ord: 41 },
      { label: 'Tue', rev: 34100, ord: 48 },
      { label: 'Wed', rev: 39800, ord: 54 },
      { label: 'Thu', rev: 42600, ord: 58 },
      { label: 'Fri', rev: 51200, ord: 69 },
      { label: 'Sat', rev: 64200, ord: 82 },
      { label: 'Sun', rev: 34100, ord: 44 },
    ],
    payments: [
      { name: 'eBirr', pct: 48, amount: 'ETB 141,312', dot: 'bg-dark-primary', stroke: 'stroke-dark-primary' },
      { name: 'Cash', pct: 30, amount: 'ETB 88,320', dot: 'bg-success', stroke: 'stroke-success' },
      { name: 'CBE Bank', pct: 22, amount: 'ETB 64,768', dot: 'bg-warning', stroke: 'stroke-warning' },
    ],
    waiters: [
      { name: 'Dawit Kebede', sub: 'Tables T-01–T-04', rev: 112400, ord: 142 },
      { name: 'Selam Tadesse', sub: 'Tables T-05–T-08', rev: 86200, ord: 118 },
      { name: 'Meron Bekele', sub: 'Terrace Lounge', rev: 54800, ord: 78 },
      { name: 'Hanna Girma', sub: 'VIP Booths', rev: 41000, ord: 58 },
    ],
    accounts: [
      { name: 'Yusuf Ahmed', sub: 'Main Cashier Desk', rev: 168400, ord: 224 },
      { name: 'eBirr Merchant', sub: 'Digital Wallet #4829', rev: 141312, ord: 190 },
      { name: 'CBE Corporate', sub: 'Bank Transfer Desk', rev: 64768, ord: 84 },
      { name: 'Evening Till B', sub: 'Secondary Register', rev: 42100, ord: 62 },
    ],
  },
  month: {
    revenue: 1180500,
    orders: 1580,
    avg: 747,
    delta: '+21%',
    bars: [
      { label: 'W1', rev: 254000, ord: 342 },
      { label: 'W2', rev: 289000, ord: 390 },
      { label: 'W3', rev: 312500, ord: 418 },
      { label: 'W4', rev: 325000, ord: 430 },
      { label: 'Wknd', rev: 195000, ord: 245 },
      { label: 'VIP', rev: 148000, ord: 165 },
      { label: 'QR', rev: 112000, ord: 190 },
    ],
    payments: [
      { name: 'eBirr', pct: 52, amount: 'ETB 613,860', dot: 'bg-dark-primary', stroke: 'stroke-dark-primary' },
      { name: 'Cash', pct: 26, amount: 'ETB 306,930', dot: 'bg-success', stroke: 'stroke-success' },
      { name: 'CBE Bank', pct: 22, amount: 'ETB 259,710', dot: 'bg-warning', stroke: 'stroke-warning' },
    ],
    waiters: [
      { name: 'Dawit Kebede', sub: 'Tables T-01–T-04', rev: 448200, ord: 564 },
      { name: 'Selam Tadesse', sub: 'Tables T-05–T-08', rev: 342600, ord: 468 },
      { name: 'Meron Bekele', sub: 'Terrace Lounge', rev: 224500, ord: 312 },
      { name: 'Hanna Girma', sub: 'VIP Booths', rev: 165200, ord: 236 },
    ],
    accounts: [
      { name: 'Yusuf Ahmed', sub: 'Main Cashier Desk', rev: 672000, ord: 895 },
      { name: 'eBirr Merchant', sub: 'Digital Wallet #4829', rev: 613860, ord: 820 },
      { name: 'CBE Corporate', sub: 'Bank Transfer Desk', rev: 259710, ord: 340 },
      { name: 'Evening Till B', sub: 'Secondary Register', rev: 168400, ord: 245 },
    ],
  },
};

export function OwnerReportsScreen() {
  const { state } = useAppStore();
  const [period, setPeriod] = useState<'week' | 'month'>('week');
  const [metric, setMetric] = useState<'rev' | 'ord'>('rev');
  const [group, setGroup] = useState<'waiters' | 'accounts'>('waiters');
  const [selectedBarIdx, setSelectedBarIdx] = useState(5);

  const d = REPORT_DATA[period];
  const liveExtra = useMemo(
    () =>
      state.orders
        .filter((o) => o.status === 'Paid' && o.id >= 1040)
        .reduce((sum, o) => sum + o.total, 0),
    [state.orders]
  );

  const maxBar = Math.max(...d.bars.map((b) => b.rev), 1);
  const safeBarIdx = Math.min(selectedBarIdx, d.bars.length - 1);
  const activeBar = d.bars[safeBarIdx];

  const circ = 289;
  const p0 = (d.payments[0].pct / 100) * circ;
  const p1 = (d.payments[1].pct / 100) * circ;
  const p2 = (d.payments[2].pct / 100) * circ;

  const ranked = useMemo(
    () => [...d[group]].sort((a, b) => b[metric] - a[metric]),
    [d, group, metric]
  );
  const topVal = ranked[0]?.[metric] || 1;

  return (
    <div className="min-h-full flex flex-col">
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
              Sales Reports
            </h1>
            <p className="text-[12px] text-dark-on-surface-variant truncate">
              Trends, payments &amp; rankings
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-lg bg-dark-surface-container border border-dark-outline-variant shrink-0">
          <button
            type="button"
            onClick={() => {
              setPeriod('week');
              setSelectedBarIdx(5);
            }}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap ${
              period === 'week'
                ? 'bg-dark-primary text-dark-on-primary'
                : 'text-dark-on-surface-variant'
            }`}
          >
            This Week
          </button>
          <button
            type="button"
            onClick={() => {
              setPeriod('month');
              setSelectedBarIdx(3);
            }}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap ${
              period === 'month'
                ? 'bg-dark-primary text-dark-on-primary'
                : 'text-dark-on-surface-variant'
            }`}
          >
            Month
          </button>
        </div>
      </header>

      <main className="flex-1 px-4 py-4 flex flex-col gap-6 pb-6">
        {/* KPI Strip */}
        <section className="grid grid-cols-2 gap-2.5">
          <article className="rounded-2xl bg-dark-surface-container border border-dark-primary/40 p-4 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[12px] font-semibold text-dark-on-surface-variant">
                Revenue
              </span>
              <span className="px-2 py-0.5 rounded-full bg-success/15 text-success font-mono text-[11px] font-semibold tabular-nums">
                {d.delta}
              </span>
            </div>
            <span className="font-mono text-[18px] font-semibold text-dark-primary tabular-nums">
              ETB {(d.revenue + liveExtra).toLocaleString()}
            </span>
          </article>

          <article className="rounded-2xl bg-dark-surface-container border border-dark-outline-variant p-4 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[12px] font-semibold text-dark-on-surface-variant">
                Orders
              </span>
              <span className="px-2 py-0.5 rounded-full bg-dark-primary/20 text-dark-primary font-mono text-[11px] font-semibold tabular-nums">
                Avg {d.avg}
              </span>
            </div>
            <span className="font-mono text-[18px] font-semibold text-dark-on-surface tabular-nums">
              {d.orders.toLocaleString()}
            </span>
          </article>
        </section>

        {/* Daily Sales Trend */}
        <section className="rounded-2xl bg-dark-surface-container border border-dark-outline-variant p-5 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-[17px] font-semibold text-dark-on-surface">Daily Sales Trend</h2>
              <p className="text-[12px] text-dark-on-surface-variant">Tap any bar to inspect</p>
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-dark-surface-container-high border border-dark-primary/40 text-right shrink-0">
              <span className="text-[11px] text-dark-on-surface-variant block">
                {activeBar.label} · {activeBar.ord} orders
              </span>
              <span className="font-mono text-[12px] font-semibold text-dark-primary tabular-nums">
                ETB {activeBar.rev.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-36 pt-3">
            {d.bars.map((b, idx) => {
              const pct = Math.max(18, Math.round((b.rev / maxBar) * 100));
              const active = idx === safeBarIdx;
              return (
                <button
                  key={b.label}
                  type="button"
                  onClick={() => setSelectedBarIdx(idx)}
                  className="flex flex-col items-center gap-1.5 h-full justify-end group"
                >
                  <div
                    className={`w-full rounded-t-lg transition-colors duration-150 ${
                      active
                        ? 'bg-dark-primary'
                        : 'bg-dark-surface-container-highest border border-dark-outline-variant group-hover:bg-dark-primary/40'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                  <span
                    className={`text-[11px] font-semibold ${
                      active ? 'text-dark-primary' : 'text-dark-on-surface-variant'
                    }`}
                  >
                    {b.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Payment Methods Donut */}
        <section className="rounded-2xl bg-dark-surface-container border border-dark-outline-variant p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[17px] font-semibold text-dark-on-surface">Payment Methods</h2>
              <p className="text-[12px] text-dark-on-surface-variant">Settled volume by tender</p>
            </div>
            <span className="material-symbols-outlined text-[20px] text-dark-primary" aria-hidden="true">
              pie_chart
            </span>
          </div>

          <div className="grid grid-cols-5 gap-3 items-center">
            <div className="col-span-2 flex items-center justify-center">
              <div className="relative w-28 h-28">
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90" aria-hidden="true">
                  <circle
                    cx="60"
                    cy="60"
                    r="46"
                    fill="none"
                    className="stroke-dark-surface-container-high"
                    strokeWidth="14"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="46"
                    fill="none"
                    className={d.payments[0].stroke}
                    strokeWidth="14"
                    strokeDasharray={`${p0.toFixed(1)} ${circ}`}
                    strokeDashoffset="0"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="46"
                    fill="none"
                    className={d.payments[1].stroke}
                    strokeWidth="14"
                    strokeDasharray={`${p1.toFixed(1)} ${circ}`}
                    strokeDashoffset={`${(-p0).toFixed(1)}`}
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="46"
                    fill="none"
                    className={d.payments[2].stroke}
                    strokeWidth="14"
                    strokeDasharray={`${p2.toFixed(1)} ${circ}`}
                    strokeDashoffset={`${(-(p0 + p1)).toFixed(1)}`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-mono text-[14px] font-semibold text-dark-on-surface tabular-nums">
                    100%
                  </span>
                  <span className="text-[11px] text-dark-on-surface-variant">Paid</span>
                </div>
              </div>
            </div>

            <div className="col-span-3 flex flex-col gap-2">
              {d.payments.map((p) => (
                <div
                  key={p.name}
                  className="rounded-xl bg-dark-surface-container-low border border-dark-outline-variant px-3 py-2 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2.5 h-2.5 rounded-full ${p.dot} shrink-0`} />
                    <span className="text-[12px] font-semibold text-dark-on-surface">{p.name}</span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono text-[12px] font-semibold text-dark-primary tabular-nums block">
                      {p.pct}%
                    </span>
                    <span className="text-[11px] text-dark-on-surface-variant tabular-nums">
                      {p.amount}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Top Performers */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[17px] font-semibold text-dark-on-surface">Top Performers</h2>
              <p className="text-[12px] text-dark-on-surface-variant">Ranked by sales &amp; revenue</p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-dark-surface-container border border-dark-outline-variant">
              <button
                type="button"
                onClick={() => setMetric('rev')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold ${
                  metric === 'rev'
                    ? 'bg-dark-primary text-dark-on-primary'
                    : 'text-dark-on-surface-variant'
                }`}
              >
                Revenue
              </button>
              <button
                type="button"
                onClick={() => setMetric('ord')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold ${
                  metric === 'ord'
                    ? 'bg-dark-primary text-dark-on-primary'
                    : 'text-dark-on-surface-variant'
                }`}
              >
                Orders
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-dark-surface-container-low border border-dark-outline-variant">
            <button
              type="button"
              onClick={() => setGroup('waiters')}
              className={`py-2 rounded-lg text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 ${
                group === 'waiters'
                  ? 'bg-dark-primary text-dark-on-primary'
                  : 'text-dark-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                room_service
              </span>
              <span>Waiters</span>
            </button>
            <button
              type="button"
              onClick={() => setGroup('accounts')}
              className={`py-2 rounded-lg text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 ${
                group === 'accounts'
                  ? 'bg-dark-primary text-dark-on-primary'
                  : 'text-dark-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                account_balance
              </span>
              <span>Accounts</span>
            </button>
          </div>

          <div className="flex flex-col gap-2.5">
            {ranked.map((item, idx) => {
              const isFirst = idx === 0;
              const pct = Math.max(15, Math.round((item[metric] / topVal) * 100));
              const mainVal =
                metric === 'rev' ? `ETB ${item.rev.toLocaleString()}` : `${item.ord} orders`;
              const subMetric =
                metric === 'rev' ? `${item.ord} orders` : `ETB ${item.rev.toLocaleString()}`;
              return (
                <article
                  key={item.name}
                  className={`rounded-2xl bg-dark-surface-container border p-4 flex flex-col gap-2.5 ${
                    isFirst ? 'border-dark-primary/50' : 'border-dark-outline-variant'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-full font-mono text-[13px] font-semibold flex items-center justify-center shrink-0 ${
                          isFirst
                            ? 'bg-dark-primary text-dark-on-primary'
                            : 'bg-dark-surface-container-high text-dark-primary border border-dark-outline-variant'
                        }`}
                      >
                        #{idx + 1}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-[15px] font-semibold text-dark-on-surface truncate">
                          {item.name}
                        </h3>
                        <p className="text-[12px] text-dark-on-surface-variant truncate">
                          {item.sub} · {subMetric}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-mono text-[13px] font-semibold tabular-nums shrink-0 ${
                        isFirst ? 'text-dark-primary' : 'text-dark-on-surface'
                      }`}
                    >
                      {mainVal}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-dark-surface-container-high overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isFirst ? 'bg-dark-primary' : 'bg-dark-secondary'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <OwnerBottomNav />
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { StaffMember, StaffTabId } from '../types';
import { SafeImage } from '../components/SafeImage';
import { OwnerBottomNav } from '../components/OwnerBottomNav';

const STAFF_TABS: Array<{ id: StaffTabId; label: string; icon: string; ownerOnly?: boolean }> = [
  { id: 'invite', label: 'Team & Codes', icon: 'badge', ownerOnly: true },
  { id: 'leaderboard', label: 'Leaderboard', icon: 'emoji_events' },
  { id: 'activities', label: 'Activities', icon: 'history' },
];

const VOLUME_SERIES = {
  manager: {
    today: [
      { label: '12h', count: 4 },
      { label: '14h', count: 6 },
      { label: '16h', count: 5 },
      { label: '18h', count: 9 },
      { label: '19h', count: 11 },
      { label: '20h', count: 8 },
    ],
    week: [
      { label: 'Mon', count: 22 },
      { label: 'Tue', count: 26 },
      { label: 'Wed', count: 31 },
      { label: 'Thu', count: 29 },
      { label: 'Fri', count: 44 },
      { label: 'Sat', count: 52 },
    ],
  },
  waiter: {
    today: [
      { label: '12h', count: 2 },
      { label: '14h', count: 3 },
      { label: '16h', count: 2 },
      { label: '18h', count: 4 },
      { label: '19h', count: 5 },
      { label: '20h', count: 3 },
    ],
    week: [
      { label: 'Mon', count: 10 },
      { label: 'Tue', count: 12 },
      { label: 'Wed', count: 14 },
      { label: 'Thu', count: 13 },
      { label: 'Fri', count: 19 },
      { label: 'Sat', count: 24 },
    ],
  },
  cashier: {
    today: [
      { label: '12h', count: 1 },
      { label: '14h', count: 2 },
      { label: '16h', count: 2 },
      { label: '18h', count: 3 },
      { label: '19h', count: 4 },
      { label: '20h', count: 3 },
    ],
    week: [
      { label: 'Mon', count: 8 },
      { label: 'Tue', count: 10 },
      { label: 'Wed', count: 12 },
      { label: 'Thu', count: 11 },
      { label: 'Fri', count: 17 },
      { label: 'Sat', count: 21 },
    ],
  },
};

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'ST'
  );
}

export function StaffHubScreen() {
  const {
    state,
    staffTab,
    setStaffTab,
    addStaffMember,
    removeStaffMember,
    regenerateStaffCode,
    regenerateInviteCode,
    logStaffSale,
    signOut,
    showToast,
  } = useAppStore();

  const userRole = state.signedInUser?.role || 'Owner';
  const isOwner = userRole === 'Owner';
  const visibleTabs = isOwner ? STAFF_TABS : STAFF_TABS.filter((t) => !t.ownerOnly);
  const activeTab: StaffTabId = !isOwner && staffTab === 'invite' ? 'leaderboard' : staffTab;

  // Invite & Team modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addRole, setAddRole] = useState<'Waiter' | 'Cashier'>('Waiter');
  const [replacingName, setReplacingName] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newShift, setNewShift] = useState('');
  const [pendingRemove, setPendingRemove] = useState<StaffMember | null>(null);

  // Leaderboard state
  const [lbRoleRaw, setLbRole] = useState<'Waiter' | 'Cashier'>(
    userRole === 'Cashier' ? 'Cashier' : 'Waiter'
  );
  const lbRole: 'Waiter' | 'Cashier' = isOwner
    ? lbRoleRaw
    : userRole === 'Cashier'
      ? 'Cashier'
      : 'Waiter';
  const [lbPeriod, setLbPeriod] = useState<'month' | 'year'>('month');
  const [selectedStaffId, setSelectedStaffId] = useState<string>(
    state.signedInUser?.id || (lbRole === 'Cashier' ? 'c1' : 'w2')
  );

  // Activities state
  const [actRoleRaw, setActRole] = useState<'manager' | 'waiter' | 'cashier'>(
    userRole === 'Cashier' ? 'cashier' : userRole === 'Waiter' ? 'waiter' : 'manager'
  );
  const actRole: 'manager' | 'waiter' | 'cashier' = isOwner
    ? actRoleRaw
    : userRole === 'Cashier'
      ? 'cashier'
      : 'waiter';
  const [actCategory, setActCategory] = useState<'all' | 'order' | 'payment' | 'system'>('all');
  const [actTimeframe, setActTimeframe] = useState<'today' | 'week'>('today');
  const [selectedBarIdx, setSelectedBarIdx] = useState<number>(4);

  const waiters = useMemo(() => state.staff.filter((m) => m.role === 'Waiter'), [state.staff]);
  const cashiers = useMemo(() => state.staff.filter((m) => m.role === 'Cashier'), [state.staff]);

  // Invite tab helpers
  const copyText = async (value: string, message: string) => {
    try {
      await navigator.clipboard?.writeText(value);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
    showToast(message);
  };

  const copyInviteCode = () =>
    copyText(state.brand.inviteCode, `Restaurant code ${state.brand.inviteCode} copied`);

  const handleRegenerateInvite = () => {
    const nextCode = regenerateInviteCode();
    showToast(`New restaurant code: ${nextCode}`);
  };

  const openAddModal = (role: 'Waiter' | 'Cashier', replacing: string | null = null) => {
    setAddRole(role);
    setReplacingName(replacing);
    setNewName('');
    setNewShift('');
    setAddModalOpen(true);
  };

  const submitAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const created = addStaffMember({ name: trimmed, role: addRole, shift: newShift });
    setAddModalOpen(false);
    setReplacingName(null);
    showToast(`${trimmed} added • Code: ${created.accessCode}`);
  };

  const confirmRemoveOnly = () => {
    if (!pendingRemove) return;
    const removed = pendingRemove;
    removeStaffMember(removed.id);
    setPendingRemove(null);
    showToast(`${removed.name} removed from roster`);
  };

  const confirmRemoveAndReplace = () => {
    if (!pendingRemove) return;
    const removed = pendingRemove;
    removeStaffMember(removed.id);
    setPendingRemove(null);
    openAddModal(removed.role, removed.name);
  };

  // Leaderboard helpers
  const lbMembers = useMemo(() => {
    const pool = lbRole === 'Waiter' ? waiters : cashiers;
    return [...pool].sort((a, b) => b[lbPeriod].sales - a[lbPeriod].sales);
  }, [lbRole, waiters, cashiers, lbPeriod]);

  const activeLbMember =
    lbMembers.find((m) => m.id === selectedStaffId) || lbMembers[0] || null;
  const activeLbRank = activeLbMember
    ? lbMembers.findIndex((m) => m.id === activeLbMember.id) + 1
    : 0;
  const topLbSales = lbMembers[0]?.[lbPeriod].sales || 0;

  // Activities helpers
  const paidOrders = state.orders.filter((o) => o.status === 'Paid');
  const paidTotals = useMemo(() => {
    const extraEbirr = paidOrders
      .filter((o) => o.paymentMethod === 'eBirr')
      .reduce((s, o) => s + o.total, 0);
    const extraCash = paidOrders
      .filter((o) => o.paymentMethod === 'Cash')
      .reduce((s, o) => s + o.total, 0);
    const extraCbe = paidOrders
      .filter((o) => o.paymentMethod === 'CBE')
      .reduce((s, o) => s + o.total, 0);

    const mgrEbirr = 6580 + extraEbirr;
    const mgrCash = 4010 + extraCash;
    const mgrCbe = 3730 + extraCbe;
    const mgrTotal = mgrEbirr + mgrCash + mgrCbe;

    const cshEbirr = 3120 + extraEbirr;
    const cshCash = 1850 + extraCash;
    const cshCbe = 2450 + extraCbe;
    const cshTotal = cshEbirr + cshCash + cshCbe;

    return {
      manager: {
        total: mgrTotal,
        items: [
          {
            label: 'eBirr',
            pct: Math.round((mgrEbirr / Math.max(1, mgrTotal)) * 100),
            amount: mgrEbirr,
            barClass: 'bg-dark-primary',
            dotClass: 'bg-dark-primary',
            textClass: 'text-dark-primary',
          },
          {
            label: 'Cash',
            pct: Math.round((mgrCash / Math.max(1, mgrTotal)) * 100),
            amount: mgrCash,
            barClass: 'bg-success',
            dotClass: 'bg-success',
            textClass: 'text-success',
          },
          {
            label: 'Bank (CBE)',
            pct: Math.max(
              0,
              100 -
                Math.round((mgrEbirr / Math.max(1, mgrTotal)) * 100) -
                Math.round((mgrCash / Math.max(1, mgrTotal)) * 100)
            ),
            amount: mgrCbe,
            barClass: 'bg-dark-on-surface',
            dotClass: 'bg-dark-on-surface',
            textClass: 'text-dark-on-surface',
          },
        ],
      },
      cashier: {
        total: cshTotal,
        items: [
          {
            label: 'eBirr',
            pct: Math.round((cshEbirr / Math.max(1, cshTotal)) * 100),
            amount: cshEbirr,
            barClass: 'bg-dark-primary',
            dotClass: 'bg-dark-primary',
            textClass: 'text-dark-primary',
          },
          {
            label: 'Cash',
            pct: Math.round((cshCash / Math.max(1, cshTotal)) * 100),
            amount: cshCash,
            barClass: 'bg-success',
            dotClass: 'bg-success',
            textClass: 'text-success',
          },
          {
            label: 'Bank (CBE)',
            pct: Math.max(
              0,
              100 -
                Math.round((cshEbirr / Math.max(1, cshTotal)) * 100) -
                Math.round((cshCash / Math.max(1, cshTotal)) * 100)
            ),
            amount: cshCbe,
            barClass: 'bg-dark-on-surface',
            dotClass: 'bg-dark-on-surface',
            textClass: 'text-dark-on-surface',
          },
        ],
      },
    };
  }, [paidOrders]);

  const series = VOLUME_SERIES[actRole][actTimeframe];
  const safeBarIdx = Math.min(selectedBarIdx, series.length - 1);
  const maxBarCount = Math.max(...series.map((s) => s.count), 1);

  const filteredActivities = state.activities.filter((a) => {
    if (actRole === 'waiter') return a.role === 'waiter';
    if (actRole === 'cashier') return a.role === 'cashier';
    return actCategory === 'all' || a.category === actCategory;
  });

  const headerInfo =
    activeTab === 'invite'
      ? {
          title: 'Team & Codes',
          subtitle: `${state.brand.name} • ${waiters.length} ${waiters.length === 1 ? 'Waiter' : 'Waiters'} • ${cashiers.length} ${cashiers.length === 1 ? 'Cashier' : 'Cashiers'}`,
        }
      : activeTab === 'leaderboard'
        ? {
            title: isOwner ? 'Staff Leaderboard' : `${userRole} Stats`,
            subtitle: isOwner
              ? 'Waiters & Cashiers performance'
              : `${state.signedInUser?.name || userRole} • Rank & Goals`,
          }
        : {
            title: 'Activity Log',
            subtitle:
              actRole === 'manager'
                ? 'Manager View • All Live Logs'
                : actRole === 'waiter'
                  ? `${state.signedInUser?.name || 'Dawit Kebede'} • Order Logs`
                  : `${state.signedInUser?.name || 'Yusuf Ahmed'} • Payment Logs`,
          };

  const renderRoleGroup = (members: StaffMember[], role: 'Waiter' | 'Cashier') => {
    if (members.length === 0) {
      return (
        <div className="rounded-xl bg-dark-surface-container-low border border-dashed border-dark-outline-variant p-5 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-[24px] text-dark-primary" aria-hidden="true">
            {role === 'Waiter' ? 'room_service' : 'point_of_sale'}
          </span>
          <p className="font-body text-[12px] text-dark-on-surface-variant">
            {role === 'Waiter'
              ? 'No active waiters assigned yet.'
              : 'No active cashiers assigned yet.'}
          </p>
          <button
            type="button"
            onClick={() => openAddModal(role)}
            className="px-3.5 py-2 rounded-lg bg-dark-primary text-dark-on-primary font-label text-[12px] font-semibold cursor-pointer"
          >
            {role === 'Waiter' ? 'Add Waiter' : 'Add Cashier'}
          </button>
        </div>
      );
    }

    return members.map((m) => {
      const avatarClass = m.primaryAvatar
        ? 'bg-dark-primary text-dark-on-primary'
        : m.role === 'Cashier'
          ? 'bg-dark-surface-container-high text-dark-primary border border-dark-primary/40'
          : 'bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant';
      const badgeClass =
        m.role === 'Cashier' ? 'bg-dark-primary/20 text-dark-primary' : 'bg-success/15 text-success';

      return (
        <article
          key={m.id}
          className="rounded-xl bg-dark-surface-container-low border border-dark-outline-variant p-3.5 flex flex-col gap-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 shrink-0 rounded-full ${avatarClass} font-label text-[12px] font-semibold flex items-center justify-center`}
              >
                {getInitials(m.name)}
              </div>
              <div className="min-w-0">
                <h3 className="font-title text-[16px] leading-[22px] font-semibold text-dark-on-surface truncate">
                  {m.name}
                </h3>
                <p className="font-body text-[12px] text-dark-on-surface-variant truncate">
                  {m.shift}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <span
                className={`px-2 py-0.5 rounded-full ${badgeClass} font-label text-[11px] font-semibold`}
              >
                {m.badge}
              </span>
              <button
                type="button"
                onClick={() => setPendingRemove(m)}
                aria-label={`Remove ${m.name}`}
                title={`Remove ${m.name}`}
                className="p-1.5 rounded-lg text-dark-on-surface-variant hover:text-dark-error hover:bg-dark-error/10 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  person_remove
                </span>
              </button>
            </div>
          </div>

          {/* Personal Staff Login Code Bar */}
          <div className="pt-2.5 border-t border-dark-outline-variant flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className="material-symbols-outlined text-[15px] text-dark-primary shrink-0"
                aria-hidden="true"
              >
                key
              </span>
              <span className="text-[11px] text-dark-on-surface-variant">Login Code:</span>
              <span className="px-2 py-0.5 rounded-md bg-dark-primary/15 border border-dark-primary/40 font-mono text-[12px] font-semibold text-dark-primary tracking-wider tabular-nums">
                {m.accessCode}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() =>
                  copyText(
                    `Restaurant: ${state.brand.inviteCode} | Code: ${m.accessCode}`,
                    `Copied ${m.name}'s code (${m.accessCode})`
                  )
                }
                aria-label={`Copy ${m.name}'s login code`}
                className="px-2.5 py-1 rounded-md bg-dark-surface-container-high border border-dark-outline-variant text-dark-primary text-[11px] font-semibold inline-flex items-center gap-1 hover:border-dark-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                  content_copy
                </span>
                <span>Copy</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = regenerateStaffCode(m.id);
                  if (next) showToast(`New code for ${m.name}: ${next}`);
                }}
                aria-label={`Regenerate ${m.name}'s login code`}
                title="Generate new code"
                className="p-1 rounded-md bg-dark-surface-container-high border border-dark-outline-variant text-dark-on-surface-variant hover:text-dark-primary hover:border-dark-primary/50 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  refresh
                </span>
              </button>
            </div>
          </div>
        </article>
      );
    });
  };

  return (
    <div className="min-h-full w-full flex flex-col bg-dark-surface text-dark-on-surface flex-1">
      {/* Shared Owner Header */}
      <header className="sticky top-0 z-30 bg-dark-surface/95 backdrop-blur-md border-b border-dark-outline-variant px-4 py-3 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <SafeImage
              src={state.brand.logo}
              alt={state.brand.name}
              className="w-10 h-10 rounded-lg object-cover border border-dark-primary shrink-0"
              fallbackIcon="storefront"
            />
            <div className="min-w-0">
              <h1 className="font-headline text-[20px] leading-[26px] font-semibold text-dark-on-surface truncate">
                {headerInfo.title}
              </h1>
              <p className="font-body text-[12px] leading-[16px] text-dark-on-surface-variant truncate tabular-nums">
                {headerInfo.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isOwner && activeTab === 'leaderboard' && (
              <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-dark-surface-container border border-dark-outline-variant">
                {(['Waiter', 'Cashier'] as const).map((r) => {
                  const active = lbRole === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setLbRole(r);
                        const pool = r === 'Waiter' ? waiters : cashiers;
                        if (pool[1]) setSelectedStaffId(pool[1].id);
                        else if (pool[0]) setSelectedStaffId(pool[0].id);
                      }}
                      className={`px-2 py-1 rounded-md font-label text-[11px] font-semibold cursor-pointer ${
                        active
                          ? 'bg-dark-primary text-dark-on-primary'
                          : 'text-dark-on-surface-variant'
                      }`}
                    >
                      {r}
                    </button>
                  );
                })}
              </div>
            )}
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
        </div>

        {/* Role-aware Segmented Control */}
        <div
          role="tablist"
          aria-label="Staff hub sections"
          className={`grid ${visibleTabs.length === 3 ? 'grid-cols-3' : 'grid-cols-2'} gap-1 p-1 rounded-xl bg-dark-surface-container border border-dark-outline-variant`}
        >
          {visibleTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStaffTab(tab.id)}
                className={`py-1.5 px-2 rounded-lg font-label text-[12px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-dark-primary text-dark-on-primary'
                    : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="px-4 py-4 flex-1 flex flex-col gap-6">
        {/* TAB 1: Invite & Team (Owner Only) */}
        {isOwner && activeTab === 'invite' && (
          <>
            <article className="rounded-2xl bg-dark-surface-container border border-dark-primary/50 p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-dark-on-surface-variant">
                    Restaurant Invite Code
                  </span>
                  <p className="font-body text-[12px] text-dark-on-surface-variant">
                    Staff sign in using this code + their personal code listed below.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRegenerateInvite}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-[11px] font-semibold text-dark-on-surface-variant hover:text-dark-primary hover:border-dark-primary/40 shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    refresh
                  </span>
                  <span>New</span>
                </button>
              </div>
              <div className="py-4 px-5 rounded-xl bg-dark-surface-container-low border border-dark-outline-variant flex items-center justify-between gap-2">
                <span className="font-mono text-[24px] leading-[30px] font-semibold text-dark-primary tracking-widest tabular-nums">
                  {state.brand.inviteCode}
                </span>
                <button
                  type="button"
                  onClick={copyInviteCode}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-dark-primary text-dark-on-primary font-label text-[12px] font-semibold cursor-pointer hover:brightness-105"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    content_copy
                  </span>
                  <span>Copy</span>
                </button>
              </div>
            </article>

            {/* Waiters Management */}
            <section
              aria-labelledby="waiters-heading"
              className="rounded-2xl bg-dark-surface-container border border-dark-outline-variant p-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-dark-primary/15 border border-dark-primary/40 text-dark-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      room_service
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2
                        id="waiters-heading"
                        className="font-title text-[18px] font-semibold text-dark-on-surface"
                      >
                        Waiters
                      </h2>
                      <span className="px-2 py-0.5 rounded-full bg-dark-surface-container-high text-dark-primary font-mono text-[12px] tabular-nums">
                        {waiters.length}
                      </span>
                    </div>
                    <p className="font-body text-[12px] text-dark-on-surface-variant">
                      Table orders &amp; floor service
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openAddModal('Waiter')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-dark-primary text-dark-on-primary font-label text-[12px] font-semibold shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    person_add
                  </span>
                  <span>Add Waiter</span>
                </button>
              </div>
              <div className="flex flex-col gap-2">{renderRoleGroup(waiters, 'Waiter')}</div>
            </section>

            {/* Cashiers Management */}
            <section
              aria-labelledby="cashiers-heading"
              className="rounded-2xl bg-dark-surface-container border border-dark-primary/35 p-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-dark-primary/15 border border-dark-primary/40 text-dark-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      point_of_sale
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2
                        id="cashiers-heading"
                        className="font-title text-[18px] font-semibold text-dark-on-surface"
                      >
                        Cashiers
                      </h2>
                      <span className="px-2 py-0.5 rounded-full bg-dark-surface-container-high text-dark-primary font-mono text-[12px] tabular-nums">
                        {cashiers.length}
                      </span>
                    </div>
                    <p className="font-body text-[12px] text-dark-on-surface-variant">
                      Payments: Cash, eBirr &amp; CBE
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openAddModal('Cashier')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-dark-primary text-dark-on-primary font-label text-[12px] font-semibold shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    person_add
                  </span>
                  <span>Add Cashier</span>
                </button>
              </div>
              <div className="flex flex-col gap-2">{renderRoleGroup(cashiers, 'Cashier')}</div>
            </section>
          </>
        )}

        {/* TAB 2: Leaderboard */}
        {activeTab === 'leaderboard' && activeLbMember && (
          <>
            {/* Active Staff Profile Hero */}
            <section className="rounded-2xl bg-dark-surface-container border border-dark-primary/45 p-5 flex items-center gap-3">
              <div className="relative shrink-0">
                <div className="w-16 h-16 rounded-full bg-dark-primary text-dark-on-primary font-headline text-[20px] font-semibold flex items-center justify-center border-2 border-dark-primary">
                  {getInitials(activeLbMember.name)}
                </div>
                <span
                  className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-success border-2 border-dark-surface-container"
                  aria-label="Active on shift"
                />
              </div>
              <div className="flex-1 min-w-0 flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-headline text-[20px] leading-[26px] font-semibold text-dark-on-surface truncate">
                    {activeLbMember.name}
                  </h2>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-dark-primary/20 text-dark-primary font-mono text-[12px] tabular-nums shrink-0">
                    <span
                      className="material-symbols-outlined material-symbols-filled text-[14px]"
                      aria-hidden="true"
                    >
                      star
                    </span>
                    <span>{activeLbMember.rating}</span>
                  </span>
                </div>
                <p className="font-body text-[14px] text-dark-primary truncate">
                  {activeLbMember.role} • {activeLbMember.shift}
                </p>
                <p className="font-mono text-[12px] text-dark-on-surface-variant tabular-nums">
                  {activeLbRank === 1
                    ? 'Rank #1 • Top Performer'
                    : `Rank #${activeLbRank} • ETB ${(
                        topLbSales - activeLbMember[lbPeriod].sales
                      ).toLocaleString()} to #1`}
                </p>
              </div>
            </section>

            {/* Personal Performance Stats & Goal Progress */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-title text-[18px] font-semibold text-dark-on-surface">
                  Personal Performance
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    logStaffSale(activeLbMember.id, lbPeriod);
                    showToast(`+ETB 2,400 logged for ${activeLbMember.name}`);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-dark-surface-container-high border border-dark-primary/40 text-dark-primary font-label text-[12px] font-semibold cursor-pointer hover:bg-dark-primary/15"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    add_circle
                  </span>
                  <span>Log Sale</span>
                </button>
              </div>

              {(() => {
                const mData = activeLbMember[lbPeriod];
                const periodLabel = lbPeriod === 'month' ? 'Monthly' : 'Yearly';
                const itemLabel = lbRole === 'Waiter' ? 'Items Sold' : 'Items Settled';
                const salesPct = Math.min(
                  100,
                  Math.round((mData.sales / Math.max(1, mData.salesGoal)) * 100)
                );
                const itemsPct = Math.min(
                  100,
                  Math.round((mData.items / Math.max(1, mData.itemsGoal)) * 100)
                );

                return (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <article className="rounded-2xl bg-dark-surface-container border border-dark-primary/45 p-4 flex flex-col gap-1">
                        <span className="font-label text-[12px] font-semibold text-dark-on-surface-variant">
                          {periodLabel} Sales
                        </span>
                        <span className="font-mono text-[18px] font-semibold text-dark-primary tabular-nums">
                          ETB {mData.sales.toLocaleString()}
                        </span>
                      </article>
                      <article className="rounded-2xl bg-dark-surface-container border border-dark-outline-variant p-4 flex flex-col gap-1">
                        <span className="font-label text-[12px] font-semibold text-dark-on-surface-variant">
                          {itemLabel}
                        </span>
                        <span className="font-mono text-[18px] font-semibold text-dark-on-surface tabular-nums">
                          {mData.items.toLocaleString()}
                        </span>
                      </article>
                      <article className="rounded-2xl bg-dark-surface-container border border-dark-outline-variant p-4 flex flex-col gap-1">
                        <span className="font-label text-[12px] font-semibold text-dark-on-surface-variant">
                          Orders Handled
                        </span>
                        <span className="font-mono text-[18px] font-semibold text-dark-on-surface tabular-nums">
                          {mData.orders.toLocaleString()}
                        </span>
                      </article>
                      <article className="rounded-2xl bg-dark-surface-container border border-dark-outline-variant p-4 flex flex-col gap-1">
                        <span className="font-label text-[12px] font-semibold text-dark-on-surface-variant">
                          Avg Ticket
                        </span>
                        <span className="font-mono text-[18px] font-semibold text-dark-on-surface tabular-nums">
                          ETB {mData.avgTicket.toLocaleString()}
                        </span>
                      </article>
                    </div>

                    <article className="rounded-2xl bg-dark-surface-container border border-dark-outline-variant p-5 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <h3 className="font-title text-[16px] font-semibold text-dark-on-surface">
                            Goal Progress
                          </h3>
                          <p className="font-body text-[12px] text-dark-on-surface-variant">
                            Real-time {lbPeriod === 'month' ? 'monthly' : 'yearly'} target
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-dark-primary/20 text-dark-primary font-mono text-[12px] tabular-nums">
                          {salesPct}%
                        </span>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-label text-[12px] font-semibold text-dark-on-surface-variant">
                            Sales Target
                          </span>
                          <span className="font-mono text-[12px] text-dark-primary tabular-nums">
                            ETB {mData.sales.toLocaleString()} / {mData.salesGoal.toLocaleString()}
                          </span>
                        </div>
                        <div className="w-full h-3 rounded-full bg-dark-surface-container-high overflow-hidden">
                          <div
                            className="h-full rounded-full bg-dark-primary transition-all duration-300"
                            style={{ width: `${salesPct}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-label text-[12px] font-semibold text-dark-on-surface-variant">
                            {itemLabel} Goal
                          </span>
                          <span className="font-mono text-[12px] text-success tabular-nums">
                            {mData.items.toLocaleString()} / {mData.itemsGoal.toLocaleString()}
                          </span>
                        </div>
                        <div className="w-full h-3 rounded-full bg-dark-surface-container-high overflow-hidden">
                          <div
                            className="h-full rounded-full bg-success transition-all duration-300"
                            style={{ width: `${itemsPct}%` }}
                          />
                        </div>
                      </div>
                    </article>
                  </>
                );
              })()}
            </section>

            {/* Employee of the Month / Year Leaderboard */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="material-symbols-outlined material-symbols-filled text-[22px] text-dark-primary shrink-0"
                    aria-hidden="true"
                  >
                    emoji_events
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-title text-[18px] font-semibold text-dark-on-surface truncate">
                      Employee of the {lbPeriod === 'month' ? 'Month' : 'Year'}
                    </h2>
                    <p className="font-body text-[12px] text-dark-on-surface-variant">
                      Tap a member to inspect stats
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 p-1 rounded-lg bg-dark-surface-container border border-dark-outline-variant shrink-0">
                  {(['month', 'year'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setLbPeriod(p)}
                      className={`px-2.5 py-1 rounded-md font-label text-[12px] font-semibold capitalize cursor-pointer ${
                        lbPeriod === p
                          ? 'bg-dark-primary text-dark-on-primary'
                          : 'text-dark-on-surface-variant'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {lbMembers.map((m, idx) => {
                  const rank = idx + 1;
                  const d = m[lbPeriod];
                  const mGap = topLbSales - d.sales;
                  const isFirst = rank === 1;
                  const isSelected = m.id === activeLbMember.id;
                  const gapText = isFirst
                    ? lbMembers[1]
                      ? `Leading by ETB ${(d.sales - lbMembers[1][lbPeriod].sales).toLocaleString()}`
                      : 'Top Spot'
                    : `-ETB ${mGap.toLocaleString()} to #1`;

                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedStaffId(m.id)}
                      className={`w-full text-left rounded-2xl border p-4 flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-dark-primary bg-dark-surface-container'
                          : isFirst
                            ? 'border-dark-primary/45 bg-dark-surface-container'
                            : 'border-dark-outline-variant bg-dark-surface-container-low hover:border-dark-primary/40'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-full font-mono text-[14px] font-medium flex items-center justify-center shrink-0 ${
                            isFirst
                              ? 'bg-dark-primary text-dark-on-primary'
                              : 'bg-dark-surface-container-high text-dark-primary border border-dark-outline-variant'
                          }`}
                        >
                          #{rank}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-title text-[16px] font-semibold text-dark-on-surface truncate">
                              {m.name}
                            </span>
                            {isFirst && (
                              <span className="px-1.5 py-0.5 rounded bg-dark-primary/20 text-dark-primary font-label text-[11px] font-semibold">
                                Top
                              </span>
                            )}
                          </div>
                          <span
                            className={`font-mono text-[12px] tabular-nums ${
                              isFirst ? 'text-success' : 'text-dark-on-surface-variant'
                            }`}
                          >
                            {gapText}
                          </span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span
                          className={`font-mono text-[14px] font-medium tabular-nums block ${
                            isFirst ? 'text-dark-primary' : 'text-dark-on-surface'
                          }`}
                        >
                          ETB {d.sales.toLocaleString()}
                        </span>
                        <span className="font-body text-[12px] text-dark-on-surface-variant tabular-nums">
                          {d.items.toLocaleString()} items
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {/* TAB 3: System Activities */}
        {activeTab === 'activities' && (
          <>
            {/* Role Perspective Switcher (Owner Only) */}
            {isOwner && (
              <section className="flex flex-col gap-2">
                <span className="font-label text-[12px] font-semibold text-dark-on-surface-variant">
                  Role Perspective
                </span>
                <div
                  role="tablist"
                  aria-label="Role activity views"
                  className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-dark-surface-container border border-dark-outline-variant"
                >
                  {(['manager', 'waiter', 'cashier'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      role="tab"
                      aria-selected={actRole === r}
                      onClick={() => setActRole(r)}
                      className={`py-2 px-2 rounded-lg font-label text-[12px] font-semibold capitalize text-center cursor-pointer ${
                        actRole === r
                          ? 'bg-dark-primary text-dark-on-primary'
                          : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Role-Scoped Summary Metrics */}
            <section className="grid grid-cols-3 gap-2">
              {(actRole === 'manager'
                ? [
                    { label: 'Total Events', value: String(state.activities.length + 21) },
                    { label: 'Orders', value: String(state.orders.length + 15) },
                    {
                      label: 'Settled',
                      value: `ETB ${(paidTotals.manager.total / 1000).toFixed(1)}k`,
                    },
                  ]
                : actRole === 'waiter'
                  ? [
                      {
                        label: 'My Orders',
                        value: String(state.activities.filter((a) => a.role === 'waiter').length + 9),
                      },
                      { label: 'Tables Served', value: '6' },
                      { label: 'Avg Ticket', value: 'ETB 1,856' },
                    ]
                  : [
                      {
                        label: 'Payments',
                        value: String(state.activities.filter((a) => a.role === 'cashier').length + 6),
                      },
                      { label: 'eBirr / CBE', value: String(paidOrders.length + 5) },
                      {
                        label: 'Collected',
                        value: `ETB ${paidTotals.cashier.total.toLocaleString()}`,
                      },
                    ]
              ).map((metric) => (
                <article
                  key={metric.label}
                  className="rounded-xl bg-dark-surface-container border border-dark-outline-variant p-3 flex flex-col gap-1"
                >
                  <span className="font-label text-[11px] font-semibold text-dark-on-surface-variant truncate">
                    {metric.label}
                  </span>
                  <span className="font-mono text-[15px] font-semibold text-dark-primary tabular-nums truncate">
                    {metric.value}
                  </span>
                </article>
              ))}
            </section>

            {/* Activity Volume Graph */}
            <article className="rounded-2xl bg-dark-surface-container border border-dark-primary/35 p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-title text-[16px] font-semibold text-dark-on-surface">
                    Activity Volume
                  </h2>
                  <p className="font-mono text-[12px] text-dark-primary tabular-nums mt-0.5">
                    {series[safeBarIdx].label} • {series[safeBarIdx].count} events
                  </p>
                </div>
                <div className="inline-flex p-0.5 rounded-lg bg-dark-surface-container-low border border-dark-outline-variant">
                  {(['today', 'week'] as const).map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => setActTimeframe(tf)}
                      className={`px-2.5 py-1 rounded-md font-label text-[12px] font-semibold capitalize cursor-pointer ${
                        actTimeframe === tf
                          ? 'bg-dark-primary text-dark-on-primary'
                          : 'text-dark-on-surface-variant'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-6 gap-2 items-end h-28 pt-2">
                {series.map((pt, idx) => {
                  const pct = Math.max(18, Math.round((pt.count / maxBarCount) * 100));
                  const isSel = idx === safeBarIdx;
                  return (
                    <button
                      key={pt.label}
                      type="button"
                      onClick={() => setSelectedBarIdx(idx)}
                      className="flex flex-col items-center justify-end gap-1.5 h-full group cursor-pointer focus:outline-none"
                    >
                      <div className="w-full flex-1 flex items-end">
                        <div
                          style={{ height: `${pct}%` }}
                          className={`w-full rounded-t-md transition-colors ${
                            isSel
                              ? 'bg-dark-primary'
                              : 'bg-dark-primary/30 group-hover:bg-dark-primary/60'
                          }`}
                        />
                      </div>
                      <span
                        className={`font-mono text-[12px] tabular-nums ${
                          isSel ? 'text-dark-primary' : 'text-dark-on-surface-variant'
                        }`}
                      >
                        {pt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </article>

            {/* Payment Breakdown (Manager & Cashier only) */}
            {actRole !== 'waiter' && (
              <article className="rounded-2xl bg-dark-surface-container border border-dark-outline-variant p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-title text-[16px] font-semibold text-dark-on-surface">
                    Payment Breakdown
                  </h2>
                  <span className="font-mono text-[12px] font-semibold text-dark-primary tabular-nums">
                    ETB {paidTotals[actRole].total.toLocaleString()}
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-dark-surface-container-low overflow-hidden flex gap-0.5">
                  {paidTotals[actRole].items.map((it) => (
                    <div
                      key={it.label}
                      style={{ width: `${it.pct}%` }}
                      className={`h-full ${it.barClass}`}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {paidTotals[actRole].items.map((it) => (
                    <div
                      key={it.label}
                      className="rounded-xl bg-dark-surface-container-low border border-dark-outline-variant p-2.5 flex flex-col gap-0.5"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${it.dotClass} shrink-0`} />
                        <span className="font-label text-[11px] font-semibold text-dark-on-surface-variant truncate">
                          {it.label}
                        </span>
                      </div>
                      <span className={`font-mono text-[13px] font-semibold ${it.textClass} tabular-nums`}>
                        {it.pct}%
                      </span>
                      <span className="font-mono text-[11px] text-dark-on-surface-variant tabular-nums truncate">
                        ETB {it.amount.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </article>
            )}

            {/* Manager Category Filters */}
            {actRole === 'manager' && (
              <section className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {(
                  [
                    { id: 'all', label: 'All Events' },
                    { id: 'order', label: 'Orders' },
                    { id: 'payment', label: 'Payments' },
                    { id: 'system', label: 'Staff & Menu' },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActCategory(cat.id)}
                    className={`px-3.5 py-1.5 rounded-full font-label text-[12px] font-semibold whitespace-nowrap cursor-pointer ${
                      actCategory === cat.id
                        ? 'bg-dark-primary text-dark-on-primary'
                        : 'bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </section>
            )}

            {/* Activity Log List */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-[18px] font-semibold text-dark-on-surface">
                  {actRole === 'manager'
                    ? 'All System Activities'
                    : actRole === 'waiter'
                      ? 'My Table & Order Logs'
                      : 'My Transaction Logs'}
                </h2>
                <span className="px-2.5 py-1 rounded-full bg-dark-primary/15 border border-dark-primary/40 text-dark-primary font-mono text-[12px] tabular-nums">
                  {filteredActivities.length} {filteredActivities.length === 1 ? 'log' : 'logs'}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                {filteredActivities.map((a) => (
                  <article
                    key={a.id}
                    className="rounded-xl bg-dark-surface-container border border-dark-outline-variant p-4 flex items-start justify-between gap-2"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 shrink-0 rounded-xl bg-dark-surface-container-high border border-dark-primary/40 text-dark-primary flex items-center justify-center">
                        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                          {a.icon}
                        </span>
                      </div>
                      <div className="min-w-0 flex flex-col gap-0.5">
                        <h3 className="font-title text-[15px] leading-[20px] font-semibold text-dark-on-surface">
                          {a.title}
                        </h3>
                        <p className="font-body text-[12px] text-dark-on-surface-variant">
                          {a.detail}
                        </p>
                        <div className="flex items-center gap-2 pt-1">
                          <span className="inline-flex items-center gap-1.5 font-label text-[12px] font-semibold text-dark-primary">
                            <span className="w-1.5 h-1.5 rounded-full bg-dark-primary" />
                            <span>{a.status}</span>
                          </span>
                          <span className="font-body text-[12px] text-dark-on-surface-variant">
                            • {a.actor}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="font-mono text-[12px] text-dark-on-surface-variant tabular-nums">
                        {a.time}
                      </span>
                      {a.amount && (
                        <span className="font-mono text-[12px] font-semibold text-dark-primary tabular-nums">
                          {a.amount}
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}
      </main>

      <OwnerBottomNav />

      {/* Add / Replace Staff Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-surface-dim/85 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-staff-title"
          onClick={() => setAddModalOpen(false)}
        >
          <form
            onSubmit={submitAddStaff}
            onClick={(e) => e.stopPropagation()}
            className="modal-enter w-full max-w-sm rounded-2xl bg-dark-surface-container border border-dark-primary/40 text-dark-on-surface p-5 flex flex-col gap-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 id="add-staff-title" className="font-title text-[18px] font-semibold text-dark-on-surface">
                  {replacingName ? `Replace ${addRole}` : `Add ${addRole}`}
                </h3>
                <p className="font-body text-[12px] text-dark-on-surface-variant mt-0.5">
                  {replacingName
                    ? `Replacing ${replacingName} under code ${state.brand.inviteCode}.`
                    : `Assign ${addRole.toLowerCase()} access under invite code ${state.brand.inviteCode}.`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="staff-name-input"
                className="font-label text-[12px] font-semibold text-dark-on-surface-variant"
              >
                Full Name
              </label>
              <input
                id="staff-name-input"
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Hana Bekele"
                className="w-full rounded-xl bg-dark-surface-container-low border border-dark-outline-variant px-4 py-3 font-body text-[14px] text-dark-on-surface placeholder:text-dark-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-dark-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-label text-[12px] font-semibold text-dark-on-surface-variant">
                Assigned Role
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(['Waiter', 'Cashier'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setAddRole(r)}
                    className={`py-2.5 px-3 rounded-xl border font-label text-[12px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                      addRole === r
                        ? 'border-dark-primary bg-dark-primary/15 text-dark-primary'
                        : 'border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      {r === 'Waiter' ? 'room_service' : 'point_of_sale'}
                    </span>
                    <span>{r}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="staff-shift-input"
                className="font-label text-[12px] font-semibold text-dark-on-surface-variant"
              >
                Shift / Station
              </label>
              <input
                id="staff-shift-input"
                type="text"
                value={newShift}
                onChange={(e) => setNewShift(e.target.value)}
                placeholder={addRole === 'Cashier' ? 'Payment Desk' : 'Active Shift'}
                className="w-full rounded-xl bg-dark-surface-container-low border border-dark-outline-variant px-4 py-3 font-body text-[14px] text-dark-on-surface placeholder:text-dark-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-dark-primary"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="px-4 py-2.5 rounded-lg bg-dark-surface-container-high text-dark-on-surface font-label text-[12px] font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-lg bg-dark-primary text-dark-on-primary font-label text-[12px] font-semibold cursor-pointer"
              >
                Grant Access
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Remove / Replace Confirmation Modal */}
      {pendingRemove && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-surface-dim/85 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="remove-staff-title"
          onClick={() => setPendingRemove(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="modal-enter w-full max-w-sm rounded-2xl bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface p-5 flex flex-col gap-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-dark-error/15 text-dark-error flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    person_remove
                  </span>
                </div>
                <div>
                  <h3 id="remove-staff-title" className="font-title text-[18px] font-semibold text-dark-on-surface">
                    Remove Staff Access
                  </h3>
                  <p className="font-body text-[12px] text-dark-on-surface-variant">
                    {pendingRemove.name} • {pendingRemove.role}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingRemove(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <p className="font-body text-[12px] text-dark-on-surface-variant">
              Revoking access removes this member from the active roster immediately. You can also add a replacement right away.
            </p>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={confirmRemoveAndReplace}
                className="w-full py-2.5 px-4 rounded-lg bg-dark-primary text-dark-on-primary font-label text-[12px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  swap_horiz
                </span>
                <span>Remove &amp; Add Replacement</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPendingRemove(null)}
                  className="py-2.5 px-4 rounded-lg bg-dark-surface-container-high text-dark-on-surface font-label text-[12px] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmRemoveOnly}
                  className="py-2.5 px-4 rounded-lg bg-dark-error/15 border border-dark-error/40 text-dark-error font-label text-[12px] font-semibold cursor-pointer"
                >
                  Remove Only
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

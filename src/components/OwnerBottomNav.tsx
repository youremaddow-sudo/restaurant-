import React from 'react';
import { useAppStore } from '../store/useAppStore';
import { ScreenId, StaffTabId } from '../types';

interface NavItem {
  id: string;
  screen: ScreenId;
  staffTab?: StaffTabId;
  label: string;
  icon: string;
  showBadge?: boolean;
}

const OWNER_NAV: NavItem[] = [
  { id: 'owner-home', screen: 'owner-dashboard', label: 'Home', icon: 'dashboard' },
  { id: 'owner-menu', screen: 'owner-menu', label: 'Menu', icon: 'restaurant_menu' },
  { id: 'owner-orders', screen: 'cashier-orders', label: 'Orders', icon: 'receipt_long', showBadge: true },
  { id: 'owner-reports', screen: 'owner-reports', label: 'Reports', icon: 'bar_chart' },
  { id: 'owner-staff', screen: 'owner-staff', label: 'Staff', icon: 'group' },
];

const CASHIER_NAV: NavItem[] = [
  { id: 'csh-orders', screen: 'cashier-orders', label: 'Orders', icon: 'point_of_sale', showBadge: true },
  { id: 'csh-stats', screen: 'owner-staff', staffTab: 'leaderboard', label: 'Stats', icon: 'emoji_events' },
  { id: 'csh-act', screen: 'owner-staff', staffTab: 'activities', label: 'Activity', icon: 'history' },
];

const WAITER_NAV: NavItem[] = [
  { id: 'wtr-tables', screen: 'waiter-orders', label: 'Tables', icon: 'room_service' },
  { id: 'wtr-stats', screen: 'owner-staff', staffTab: 'leaderboard', label: 'Stats', icon: 'emoji_events' },
  { id: 'wtr-act', screen: 'owner-staff', staffTab: 'activities', label: 'Activity', icon: 'history' },
];

export function OwnerBottomNav() {
  const { activeScreen, setActiveScreen, staffTab, setStaffTab, state } = useAppStore();
  const openCount = state.orders.filter((o) => o.status !== 'Paid').length;
  const role = state.signedInUser?.role;

  const items =
    role === 'Cashier' ? CASHIER_NAV : role === 'Waiter' ? WAITER_NAV : OWNER_NAV;
  const colsClass = items.length === 3 ? 'grid-cols-3' : 'grid-cols-5';

  return (
    <nav
      aria-label="Primary navigation"
      className={`no-print sticky bottom-0 z-30 bg-dark-surface-container-low/95 backdrop-blur-md border-t border-dark-outline-variant px-2 py-2 grid ${colsClass}`}
    >
      {items.map((item) => {
        const isActive = item.staffTab
          ? activeScreen === item.screen && staffTab === item.staffTab
          : activeScreen === item.screen;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              if (item.staffTab) {
                setStaffTab(item.staffTab);
              }
              setActiveScreen(item.screen);
            }}
            className={`relative flex flex-col items-center gap-1 py-1 rounded-lg transition-colors duration-150 cursor-pointer ${
              isActive
                ? 'text-dark-primary'
                : 'text-dark-on-surface-variant hover:text-dark-on-surface'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[22px] ${
                isActive ? 'material-symbols-filled' : ''
              }`}
              aria-hidden="true"
            >
              {item.icon}
            </span>
            <span className="text-[11px] font-semibold tracking-wide whitespace-nowrap">
              {item.label}
            </span>
            {item.showBadge && openCount > 0 && (
              <span className="absolute top-0.5 right-3 min-w-[16px] h-4 px-1 rounded-full bg-dark-primary text-dark-on-primary font-mono text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {openCount}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}

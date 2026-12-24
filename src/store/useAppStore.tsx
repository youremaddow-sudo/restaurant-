import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  AppState,
  LangCode,
  MenuCategory,
  MenuItem,
  PaymentMethod,
  ScreenId,
  SignedInUser,
  StaffMember,
  StaffTabId,
  UserRole,
} from '../types';
import { INITIAL_STATE } from '../data/seed';

const STORAGE_KEY = 'sheba_gold_lounge_unified_v2';

function generateStaffCode(role: 'Waiter' | 'Cashier', existing: StaffMember[]): string {
  const prefix = role === 'Cashier' ? 'CSH' : 'WTR';
  const used = new Set(existing.map((s) => s.accessCode?.toUpperCase()));
  let num = role === 'Cashier' ? 201 : 101;
  while (used.has(`${prefix}-${num}`)) {
    num += 1;
  }
  return `${prefix}-${num}`;
}

function generateRestaurantInviteCode(name: string): string {
  const clean = name.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 3) || 'SHB';
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `${clean}-${suffix}`;
}

export function getHomeScreenForRole(role: UserRole | null | undefined): ScreenId {
  if (role === 'Owner') return 'owner-dashboard';
  if (role === 'Cashier') return 'cashier-orders';
  if (role === 'Waiter') return 'waiter-orders';
  return 'auth';
}

export function canRoleAccessScreen(role: UserRole | null | undefined, screen: ScreenId): boolean {
  if (screen === 'auth' || screen === 'customer-menu') return true;
  if (!role) return false;
  if (role === 'Owner') return true;
  if (role === 'Cashier') {
    return screen === 'cashier-orders' || screen === 'owner-staff';
  }
  if (role === 'Waiter') {
    return screen === 'waiter-orders' || screen === 'owner-staff';
  }
  return false;
}

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('sheba_gold_lounge_unified_v1');
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const rawStaff = Array.isArray(parsed.staff) && parsed.staff.length > 0 ? parsed.staff : INITIAL_STATE.staff;
    const normalizedStaff: StaffMember[] = [];
    for (const m of rawStaff) {
      const role: 'Waiter' | 'Cashier' = m.role === 'Cashier' ? 'Cashier' : 'Waiter';
      const code =
        typeof m.accessCode === 'string' && m.accessCode.trim()
          ? m.accessCode.trim().toUpperCase()
          : generateStaffCode(role, normalizedStaff);
      normalizedStaff.push({
        ...m,
        role,
        accessCode: code,
      });
    }
    return {
      ...INITIAL_STATE,
      ...parsed,
      brand: { ...INITIAL_STATE.brand, ...(parsed.brand || {}) },
      menu: Array.isArray(parsed.menu) && parsed.menu.length > 0 ? parsed.menu : INITIAL_STATE.menu,
      orders: Array.isArray(parsed.orders) ? parsed.orders : INITIAL_STATE.orders,
      staff: normalizedStaff,
      activities: Array.isArray(parsed.activities) ? parsed.activities : INITIAL_STATE.activities,
      waiterDrafts: parsed.waiterDrafts || INITIAL_STATE.waiterDrafts,
      signedInUser: parsed.signedInUser ?? null,
    };
  } catch {
    return INITIAL_STATE;
  }
}

function formatNowTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

interface AddMenuItemInput {
  nameEn: string;
  nameAr: string;
  nameAm: string;
  nameSo: string;
  price: number;
  category: MenuCategory;
  image: string;
}

interface AppContextValue {
  state: AppState;
  activeScreen: ScreenId;
  setActiveScreen: (screen: ScreenId) => void;
  previousScreen: ScreenId;
  staffTab: StaffTabId;
  setStaffTab: (tab: StaffTabId) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  setLang: (lang: LangCode) => void;
  updateBrand: (updates: { name?: string; logo?: string; city?: string; inviteCode?: string }) => void;
  regenerateInviteCode: () => string;
  addMenuItem: (item: AddMenuItemInput) => void;
  toggleMenuFavorite: (id: string) => void;
  setWaiterTable: (table: string) => void;
  adjustWaiterDraftItem: (itemId: string, delta: number) => void;
  clearWaiterDraft: () => void;
  setWaiterOrderFilter: (filter: 'all' | 'active' | 'paid') => void;
  sendWaiterOrder: () => void;
  markOrderServed: (orderId: number) => void;
  markOrderPaid: (orderId: number, method: PaymentMethod) => void;
  addStaffMember: (input: { name: string; role: 'Waiter' | 'Cashier'; shift: string }) => StaffMember;
  removeStaffMember: (id: string) => void;
  regenerateStaffCode: (id: string) => string | null;
  logStaffSale: (staffId: string, period: 'month' | 'year') => void;
  setAuthVerified: (verified: boolean) => void;
  signInDemo: (user: SignedInUser) => void;
  signOut: () => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadInitialState());
  const [activeScreen, setActiveScreenRaw] = useState<ScreenId>(() => {
    const initial = loadInitialState();
    return getHomeScreenForRole(initial.signedInUser?.role);
  });
  const [previousScreen, setPreviousScreen] = useState<ScreenId>('auth');
  const [staffTab, setStaffTabRaw] = useState<StaffTabId>('invite');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors (e.g., very large custom uploaded logo)
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  }, [state.lang]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimer.current) {
      window.clearTimeout(toastTimer.current);
    }
    toastTimer.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  }, []);

  const setActiveScreen = useCallback(
    (screen: ScreenId) => {
      const role = state.signedInUser?.role;
      if (!canRoleAccessScreen(role, screen)) {
        showToast(
          role
            ? `${role} access restricted — sign in as Owner for this view`
            : 'Please sign in first'
        );
        return;
      }
      if (screen === 'owner-staff' && role && role !== 'Owner') {
        setStaffTabRaw((curr) => (curr === 'invite' ? 'leaderboard' : curr));
      }
      setActiveScreenRaw((curr) => {
        if (curr !== screen && screen === 'customer-menu') {
          setPreviousScreen(curr);
        }
        return screen;
      });
    },
    [state.signedInUser?.role, showToast]
  );

  const setStaffTab = useCallback(
    (tab: StaffTabId) => {
      const role = state.signedInUser?.role;
      if (tab === 'invite' && role !== 'Owner') {
        showToast('Owner permission required to manage staff codes');
        return;
      }
      setStaffTabRaw(tab);
    },
    [state.signedInUser?.role, showToast]
  );

  const setLang = useCallback((lang: LangCode) => {
    setState((prev) => ({ ...prev, lang }));
  }, []);

  const updateBrand = useCallback(
    (updates: { name?: string; logo?: string; city?: string; inviteCode?: string }) => {
      setState((prev) => {
        const cleanInvite = updates.inviteCode?.trim().toUpperCase();
        const nextBrand = {
          ...prev.brand,
          ...updates,
          ...(cleanInvite ? { inviteCode: cleanInvite } : {}),
        };
        if (updates.name || cleanInvite) {
          const slug = nextBrand.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'menu';
          nextBrand.menuUrl = `menu.${slug}.et/${nextBrand.inviteCode.toLowerCase()}`;
        }
        return {
          ...prev,
          brand: nextBrand,
          activities: [
            {
              id: `act-${Date.now()}`,
              actor: prev.signedInUser?.name || 'Owner Admin',
              role: 'manager',
              category: 'system',
              icon: 'storefront',
              title: updates.name
                ? `Updated Brand Name • ${updates.name}`
                : cleanInvite
                  ? `Updated Invite Code • ${cleanInvite}`
                  : updates.city
                    ? `Updated City • ${updates.city}`
                    : 'Updated Brand Logo',
              detail: 'Synced across headers, menus, login, and QR table tent',
              amount: '',
              status: 'Updated',
              time: formatNowTime(),
            },
            ...prev.activities,
          ],
        };
      });
    },
    []
  );

  const regenerateInviteCode = useCallback(() => {
    const newCode = generateRestaurantInviteCode(state.brand.name);
    updateBrand({ inviteCode: newCode });
    return newCode;
  }, [state.brand.name, updateBrand]);

  const addMenuItem = useCallback((input: AddMenuItemInput) => {
    const id = `dish-${Date.now()}`;
    const en = input.nameEn.trim() || 'Signature Dish';
    const newItem: MenuItem = {
      id,
      category: input.category,
      price: Math.max(0, Number(input.price) || 0),
      image: input.image,
      favorite: true,
      ordersToday: 0,
      name: {
        en,
        ar: input.nameAr.trim() || en,
        am: input.nameAm.trim() || en,
        so: input.nameSo.trim() || en,
      },
      shortDesc: {
        en: `${input.category} specialty • Chef prepared`,
        ar: `طبق مميز من قسم ${input.category}`,
        am: 'በሼፍ የተዘጋጀ ልዩ ምግብ',
        so: 'Cunto gaar ah oo uu diyaariyay cunto-kariyuhu',
      },
      desc: {
        en: `${en} crafted fresh to order for Sheba Gold Lounge guests.`,
        ar: `${input.nameAr.trim() || en} يُحضر طازجاً حسب الطلب لضيوف شبا جولد.`,
        am: `${input.nameAm.trim() || en} ለእንግዶቻችን በትኩሱ የተዘጋጀ።`,
        so: `${input.nameSo.trim() || en} si cusub loo diyaariyay martida Sheba Gold.`,
      },
    };
    setState((prev) => ({
      ...prev,
      menu: [newItem, ...prev.menu],
      activities: [
        {
          id: `act-${Date.now()}`,
          actor: 'Owner Admin',
          role: 'manager',
          category: 'system',
          icon: 'restaurant_menu',
          title: `Added Menu Dish • ${en}`,
          detail: `${input.category} • 4 languages ready`,
          amount: `ETB ${newItem.price.toLocaleString()}`,
          status: 'Live',
          time: formatNowTime(),
        },
        ...prev.activities,
      ],
    }));
  }, []);

  const toggleMenuFavorite = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      menu: prev.menu.map((item) => (item.id === id ? { ...item, favorite: !item.favorite } : item)),
    }));
  }, []);

  const setWaiterTable = useCallback((table: string) => {
    setState((prev) => ({ ...prev, waiterSelectedTable: table }));
  }, []);

  const adjustWaiterDraftItem = useCallback((itemId: string, delta: number) => {
    setState((prev) => {
      const table = prev.waiterSelectedTable;
      const currentDraft = { ...(prev.waiterDrafts[table] || {}) };
      const nextQty = Math.max(0, (currentDraft[itemId] || 0) + delta);
      if (nextQty === 0) {
        delete currentDraft[itemId];
      } else {
        currentDraft[itemId] = nextQty;
      }
      return {
        ...prev,
        waiterDrafts: {
          ...prev.waiterDrafts,
          [table]: currentDraft,
        },
      };
    });
  }, []);

  const clearWaiterDraft = useCallback(() => {
    setState((prev) => {
      const nextDrafts = { ...prev.waiterDrafts };
      delete nextDrafts[prev.waiterSelectedTable];
      return { ...prev, waiterDrafts: nextDrafts };
    });
  }, []);

  const setWaiterOrderFilter = useCallback((filter: 'all' | 'active' | 'paid') => {
    setState((prev) => ({ ...prev, waiterOrderFilter: filter }));
  }, []);

  const sendWaiterOrder = useCallback(() => {
    setState((prev) => {
      const table = prev.waiterSelectedTable;
      const draft = prev.waiterDrafts[table] || {};
      const items = prev.menu
        .map((m) => ({
          menuItemId: m.id,
          name: m.name.en,
          quantity: draft[m.id] || 0,
          price: m.price,
        }))
        .filter((i) => i.quantity > 0);
      if (items.length === 0) return prev;
      const total = items.reduce((sum, i) => sum + i.quantity * i.price, 0);
      const orderId = prev.nextOrderNum;
      const summary = items.map((i) => `${i.quantity}× ${i.name}`).join(', ');
      const nextDrafts = { ...prev.waiterDrafts };
      delete nextDrafts[table];

      const nextMenu = prev.menu.map((m) => {
        const ordered = draft[m.id] || 0;
        return ordered > 0 ? { ...m, ordersToday: m.ordersToday + ordered } : m;
      });

      const actorName = prev.signedInUser?.name || 'Dawit Kebede';
      const shortName = actorName.split(' ').slice(0, 1).join('') + (actorName.split(' ')[1] ? ` ${actorName.split(' ')[1][0]}.` : '');

      return {
        ...prev,
        nextOrderNum: orderId + 1,
        menu: nextMenu,
        waiterDrafts: nextDrafts,
        orders: [
          {
            id: orderId,
            table,
            waiterName: shortName,
            status: 'Preparing',
            items,
            total,
            createdAtLabel: 'Just now',
            createdAtTs: Date.now(),
          },
          ...prev.orders,
        ],
        activities: [
          {
            id: `act-${Date.now()}`,
            actor: actorName,
            role: 'waiter',
            category: 'order',
            icon: 'room_service',
            title: `Sent Order #${orderId} to Kitchen`,
            detail: `Table ${table} • ${summary}`,
            amount: `ETB ${total.toLocaleString()}`,
            status: 'Kitchen',
            time: formatNowTime(),
          },
          ...prev.activities,
        ],
      };
    });
  }, []);

  const markOrderServed = useCallback((orderId: number) => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target) return prev;
      const actorName = prev.signedInUser?.name || 'Dawit Kebede';
      return {
        ...prev,
        orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status: 'Served' } : o)),
        activities: [
          {
            id: `act-${Date.now()}`,
            actor: actorName,
            role: 'waiter',
            category: 'order',
            icon: 'check_circle',
            title: `Delivered Order #${orderId}`,
            detail: `Table ${target.table} • Marked served to guest`,
            amount: `ETB ${target.total.toLocaleString()}`,
            status: 'Served',
            time: formatNowTime(),
          },
          ...prev.activities,
        ],
      };
    });
  }, []);

  const markOrderPaid = useCallback((orderId: number, method: PaymentMethod) => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target) return prev;
      const itemCount = target.items.reduce((sum, i) => sum + i.quantity, 0);
      const actorName = prev.signedInUser?.role === 'Cashier' ? prev.signedInUser.name : 'Yusuf Ahmed';
      const actorShort =
        actorName.split(' ')[0] + (actorName.split(' ')[1] ? ` ${actorName.split(' ')[1][0]}.` : '');
      const targetStaffId = prev.signedInUser?.id || 'c1';
      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, status: 'Paid', paymentMethod: method, verifiedBy: actorShort }
            : o
        ),
        staff: prev.staff.map((m) =>
          m.id === targetStaffId
            ? {
                ...m,
                month: {
                  ...m.month,
                  sales: m.month.sales + target.total,
                  items: m.month.items + itemCount,
                  orders: m.month.orders + 1,
                },
                year: {
                  ...m.year,
                  sales: m.year.sales + target.total,
                  items: m.year.items + itemCount,
                  orders: m.year.orders + 1,
                },
              }
            : m
        ),
        activities: [
          {
            id: `act-${Date.now()}`,
            actor: actorName,
            role: 'cashier',
            category: 'payment',
            icon: method === 'Cash' ? 'local_atm' : method === 'CBE' ? 'account_balance' : 'payments',
            title: `Settled Order #${orderId} via ${method}`,
            detail: `Table ${target.table} • Confirmed by ${actorShort}`,
            amount: `ETB ${target.total.toLocaleString()}`,
            status: 'Paid',
            time: formatNowTime(),
          },
          ...prev.activities,
        ],
      };
    });
  }, []);

  const addStaffMember = useCallback(
    (input: { name: string; role: 'Waiter' | 'Cashier'; shift: string }): StaffMember => {
      const accessCode = generateStaffCode(input.role, state.staff);
      const newMember: StaffMember = {
        id: `staff-${Date.now()}`,
        name: input.name.trim(),
        role: input.role,
        accessCode,
        shift: input.shift.trim() || (input.role === 'Cashier' ? 'Payment Desk' : 'Active Shift'),
        badge: input.role === 'Cashier' ? 'Cashier' : 'On Floor',
        rating: '4.8',
        primaryAvatar: false,
        month: {
          sales: 0,
          salesGoal: input.role === 'Cashier' ? 500000 : 350000,
          items: 0,
          itemsGoal: input.role === 'Cashier' ? 1200 : 900,
          orders: 0,
          avgTicket: 0,
        },
        year: {
          sales: 0,
          salesGoal: input.role === 'Cashier' ? 6000000 : 4200000,
          items: 0,
          itemsGoal: input.role === 'Cashier' ? 14000 : 10800,
          orders: 0,
          avgTicket: 0,
        },
      };
      setState((prev) => ({
        ...prev,
        staff: [...prev.staff, newMember],
        activities: [
          {
            id: `act-${Date.now()}`,
            actor: prev.signedInUser?.name || 'Owner Admin',
            role: 'manager',
            category: 'system',
            icon: 'person_add',
            title: `Added ${newMember.role} • ${newMember.name}`,
            detail: `Personal code ${accessCode} under ${prev.brand.inviteCode}`,
            amount: '',
            status: 'Access',
            time: formatNowTime(),
          },
          ...prev.activities,
        ],
      }));
      return newMember;
    },
    [state.staff]
  );

  const regenerateStaffCode = useCallback(
    (id: string): string | null => {
      const target = state.staff.find((s) => s.id === id);
      if (!target) return null;
      const prefix = target.role === 'Cashier' ? 'CSH' : 'WTR';
      const used = new Set(state.staff.map((s) => s.accessCode.toUpperCase()));
      let candidate = `${prefix}-${Math.floor(300 + Math.random() * 699)}`;
      while (used.has(candidate)) {
        candidate = `${prefix}-${Math.floor(300 + Math.random() * 699)}`;
      }
      setState((prev) => ({
        ...prev,
        staff: prev.staff.map((s) => (s.id === id ? { ...s, accessCode: candidate } : s)),
        activities: [
          {
            id: `act-${Date.now()}`,
            actor: prev.signedInUser?.name || 'Owner Admin',
            role: 'manager',
            category: 'system',
            icon: 'key',
            title: `Regenerated Code • ${target.name}`,
            detail: `New ${target.role} login code: ${candidate}`,
            amount: '',
            status: 'Updated',
            time: formatNowTime(),
          },
          ...prev.activities,
        ],
      }));
      return candidate;
    },
    [state.staff]
  );

  const removeStaffMember = useCallback((id: string) => {
    setState((prev) => {
      const target = prev.staff.find((s) => s.id === id);
      if (!target) return prev;
      return {
        ...prev,
        staff: prev.staff.filter((s) => s.id !== id),
        activities: [
          {
            id: `act-${Date.now()}`,
            actor: prev.signedInUser?.name || 'Owner Admin',
            role: 'manager',
            category: 'system',
            icon: 'person_remove',
            title: `Removed Staff Access • ${target.name}`,
            detail: `${target.role} (${target.accessCode}) removed from roster`,
            amount: '',
            status: 'Revoked',
            time: formatNowTime(),
          },
          ...prev.activities,
        ],
      };
    });
  }, []);

  const logStaffSale = useCallback((staffId: string, period: 'month' | 'year') => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((m) => {
        if (m.id !== staffId) return m;
        const nextPeriod = {
          ...m[period],
          sales: m[period].sales + 2400,
          items: m[period].items + 3,
          orders: m[period].orders + 1,
        };
        nextPeriod.avgTicket = Math.round(nextPeriod.sales / Math.max(1, nextPeriod.orders));
        return {
          ...m,
          [period]: nextPeriod,
        };
      }),
    }));
  }, []);

  const setAuthVerified = useCallback((verified: boolean) => {
    setState((prev) => ({ ...prev, authVerified: verified }));
  }, []);

  const signInDemo = useCallback((user: SignedInUser) => {
    setState((prev) => ({ ...prev, signedInUser: user, authVerified: true }));
    if (user.role === 'Owner') {
      setStaffTabRaw('invite');
      setActiveScreenRaw('owner-dashboard');
    } else if (user.role === 'Cashier') {
      setStaffTabRaw('leaderboard');
      setActiveScreenRaw('cashier-orders');
    } else {
      setStaffTabRaw('leaderboard');
      setActiveScreenRaw('waiter-orders');
    }
  }, []);

  const signOut = useCallback(() => {
    setState((prev) => ({ ...prev, signedInUser: null }));
    setPreviousScreen('auth');
    setActiveScreenRaw('auth');
    showToast('Signed out');
  }, [showToast]);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('sheba_gold_lounge_unified_v1');
    setState(INITIAL_STATE);
    setActiveScreenRaw('auth');
    showToast('Workspace reset to default sample data');
  }, [showToast]);

  return (
    <AppContext.Provider
      value={{
        state,
        activeScreen,
        setActiveScreen,
        previousScreen,
        staffTab,
        setStaffTab,
        toastMessage,
        showToast,
        setLang,
        updateBrand,
        regenerateInviteCode,
        addMenuItem,
        toggleMenuFavorite,
        setWaiterTable,
        adjustWaiterDraftItem,
        clearWaiterDraft,
        setWaiterOrderFilter,
        sendWaiterOrder,
        markOrderServed,
        markOrderPaid,
        addStaffMember,
        removeStaffMember,
        regenerateStaffCode,
        logStaffSale,
        setAuthVerified,
        signInDemo,
        signOut,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppStore must be used within AppProvider');
  }
  return ctx;
}

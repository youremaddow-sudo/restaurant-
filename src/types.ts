export type LangCode = 'en' | 'ar' | 'am' | 'so';

export type ScreenId =
  | 'auth'
  | 'owner-dashboard'
  | 'owner-menu'
  | 'owner-qr'
  | 'cashier-orders'
  | 'owner-reports'
  | 'owner-staff'
  | 'waiter-orders'
  | 'customer-menu';

export type StaffTabId = 'invite' | 'leaderboard' | 'activities';

export type MenuCategory = 'Food' | 'Drinks' | 'Tea' | 'Desserts';

export type PaymentMethod = 'Cash' | 'eBirr' | 'CBE';

export type OrderStatus = 'Preparing' | 'Served' | 'Paid';

export interface LocalizedText {
  en: string;
  ar: string;
  am: string;
  so: string;
}

export interface MenuItem {
  id: string;
  category: MenuCategory;
  price: number;
  image: string;
  favorite: boolean;
  ordersToday: number;
  name: LocalizedText;
  shortDesc: LocalizedText;
  desc: LocalizedText;
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface RestaurantOrder {
  id: number;
  table: string;
  waiterName: string;
  status: OrderStatus;
  paymentMethod?: PaymentMethod;
  verifiedBy?: string;
  items: OrderItem[];
  total: number;
  createdAtLabel: string;
  createdAtTs: number;
}

export type UserRole = 'Owner' | 'Waiter' | 'Cashier';

export interface StaffMember {
  id: string;
  name: string;
  role: 'Waiter' | 'Cashier';
  accessCode: string;
  shift: string;
  badge: string;
  rating: string;
  primaryAvatar: boolean;
  month: {
    sales: number;
    salesGoal: number;
    items: number;
    itemsGoal: number;
    orders: number;
    avgTicket: number;
  };
  year: {
    sales: number;
    salesGoal: number;
    items: number;
    itemsGoal: number;
    orders: number;
    avgTicket: number;
  };
}

export interface ActivityEvent {
  id: string;
  actor: string;
  role: 'manager' | 'waiter' | 'cashier';
  category: 'order' | 'payment' | 'system';
  icon: string;
  title: string;
  detail: string;
  amount: string;
  status: string;
  time: string;
}

export interface BrandProfile {
  name: string;
  city: string;
  inviteCode: string;
  logo: string;
  menuUrl: string;
}

export interface SignedInUser {
  id?: string;
  name: string;
  role: UserRole;
  identifier: string;
  accessCode?: string;
}

export interface AppState {
  brand: BrandProfile;
  lang: LangCode;
  menu: MenuItem[];
  orders: RestaurantOrder[];
  nextOrderNum: number;
  waiterSelectedTable: string;
  waiterDrafts: Record<string, Record<string, number>>;
  waiterOrderFilter: 'all' | 'active' | 'paid';
  staff: StaffMember[];
  activities: ActivityEvent[];
  authVerified: boolean;
  signedInUser: SignedInUser | null;
}

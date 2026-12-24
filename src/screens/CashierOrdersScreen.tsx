import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { PaymentMethod, RestaurantOrder } from '../types';
import { SafeImage } from '../components/SafeImage';
import { OwnerBottomNav } from '../components/OwnerBottomNav';

const PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'eBirr', 'CBE'];

export function CashierOrdersScreen() {
  const { state, markOrderPaid, signOut, showToast } = useAppStore();
  const [selectedOrder, setSelectedOrder] = useState<RestaurantOrder | null>(null);
  const [tender, setTender] = useState<PaymentMethod>('Cash');

  const openOrders = state.orders.filter((o) => o.status !== 'Paid');
  const paidOrders = state.orders.filter((o) => o.status === 'Paid');

  const openPayModal = (order: RestaurantOrder) => {
    setSelectedOrder(order);
    setTender('Cash');
  };

  const confirmPayment = () => {
    if (!selectedOrder) return;
    markOrderPaid(selectedOrder.id, tender);
    showToast(`Order #${selectedOrder.id} marked Paid • ${tender}`);
    setSelectedOrder(null);
  };

  const formatItemsSummary = (order: RestaurantOrder) =>
    order.items
      .map((item) => `${item.quantity}× ${item.name} (${(item.quantity * item.price).toLocaleString()})`)
      .join(', ');

  return (
    <div className="min-h-full w-full flex flex-col bg-dark-surface text-dark-on-surface flex-1">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-dark-surface/95 backdrop-blur-md border-b border-dark-outline-variant px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <SafeImage
            src={state.brand.logo}
            alt={state.brand.name}
            className="w-10 h-10 rounded-lg object-cover border border-dark-primary shrink-0"
            fallbackIcon="storefront"
          />
          <div className="min-w-0">
            <h1 className="font-headline text-[20px] leading-[26px] font-semibold text-dark-on-surface truncate">
              Incoming Orders
            </h1>
            <p className="font-body text-[12px] leading-[16px] text-dark-on-surface-variant truncate">
              {state.signedInUser?.role === 'Cashier'
                ? `${state.signedInUser.name} • Cashier`
                : 'Cashier & Owner Desk'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="px-2.5 py-1 rounded-full bg-dark-primary/15 text-dark-primary font-label text-[12px] font-semibold tabular-nums">
            {openOrders.length} Open
          </span>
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

      <main className="px-4 py-4 flex-1 flex flex-col gap-3">
        {openOrders.length === 0 && paidOrders.length === 0 && (
          <div className="rounded-2xl bg-dark-surface-container border border-dashed border-dark-outline-variant p-8 text-center flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[30px] text-dark-primary" aria-hidden="true">
              receipt_long
            </span>
            <p className="font-body text-[14px] text-dark-on-surface-variant">
              No incoming orders yet. Orders sent by waiters will appear here immediately.
            </p>
          </div>
        )}

        {/* Open / Unpaid Orders */}
        {openOrders.map((order, idx) => (
          <article
            key={order.id}
            className={`rounded-2xl bg-dark-surface-container border ${
              idx === 0 ? 'border-dark-primary/40' : 'border-dark-outline-variant'
            } p-4 flex flex-col gap-3`}
          >
            <header className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-title text-[18px] leading-[24px] font-semibold text-dark-on-surface">
                  Table {order.table} • #{order.id}
                </h2>
                <p className="font-body text-[12px] leading-[16px] text-dark-on-surface-variant">
                  Waiter: {order.waiterName} • {order.createdAtLabel}
                </p>
              </div>
              <span className="font-mono text-[18px] leading-[24px] font-semibold text-dark-primary tabular-nums shrink-0">
                ETB {order.total.toLocaleString()}
              </span>
            </header>

            <p className="font-body text-[14px] leading-[20px] text-dark-on-surface-variant">
              {formatItemsSummary(order)}
            </p>

            <footer className="flex items-center justify-between pt-3 border-t border-dark-outline-variant">
              <span className="px-2.5 py-1 rounded-full bg-warning/15 text-warning font-label text-[12px] font-semibold">
                {order.status === 'Served' ? 'Served • Unpaid' : 'Unpaid'}
              </span>
              <button
                type="button"
                onClick={() => openPayModal(order)}
                className="px-4 py-2 rounded-md bg-dark-primary text-dark-on-primary font-label text-[12px] font-semibold transition-transform active:scale-95 hover:brightness-105 cursor-pointer"
              >
                Mark Paid
              </button>
            </footer>
          </article>
        ))}

        {/* Paid Orders */}
        {paidOrders.map((order) => (
          <article
            key={order.id}
            className="rounded-2xl bg-dark-surface-container border border-dark-outline-variant p-4 flex flex-col gap-2"
          >
            <header className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-title text-[16px] leading-[22px] font-semibold text-dark-on-surface">
                  Table {order.table} • #{order.id}
                </h2>
                <p className="font-body text-[12px] leading-[16px] text-dark-on-surface-variant">
                  Waiter: {order.waiterName} • {order.createdAtLabel}
                </p>
              </div>
              <span className="font-mono text-[14px] leading-[20px] font-medium text-dark-on-surface tabular-nums shrink-0">
                ETB {order.total.toLocaleString()}
              </span>
            </header>
            <div className="flex items-center justify-between pt-2 border-t border-dark-outline-variant">
              <span className="px-2.5 py-1 rounded-full bg-success/15 text-success font-label text-[12px] font-semibold">
                Paid • {order.paymentMethod || 'Cash'}
              </span>
              <span className="font-body text-[12px] leading-[16px] text-dark-on-surface-variant">
                Verified by {order.verifiedBy || 'Yusuf A.'}
              </span>
            </div>
          </article>
        ))}
      </main>

      <OwnerBottomNav />

      {/* Payment Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-surface-dim/85 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pay-dialog-title"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="modal-enter w-full max-w-sm rounded-2xl bg-dark-surface-container text-dark-on-surface border border-dark-primary/50 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2
                  id="pay-dialog-title"
                  className="font-headline text-[20px] leading-[26px] font-semibold text-dark-on-surface"
                >
                  Mark Order Paid
                </h2>
                <p className="font-body text-[12px] leading-[16px] text-dark-on-surface-variant">
                  Table {selectedOrder.table} • #{selectedOrder.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close dialog"
                className="w-8 h-8 rounded-full bg-dark-surface-container-high text-dark-on-surface flex items-center justify-center hover:bg-dark-surface-bright cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <div className="p-4 rounded-xl bg-dark-surface-container-low border border-dark-outline-variant flex items-center justify-between mb-4">
              <span className="font-body text-[14px] text-dark-on-surface-variant">Total Due</span>
              <span className="font-mono text-[18px] font-semibold text-dark-primary tabular-nums">
                ETB {selectedOrder.total.toLocaleString()}
              </span>
            </div>

            <div className="flex flex-col gap-2 mb-5">
              <span className="font-label text-[12px] font-semibold text-dark-on-surface">
                Payment Method
              </span>
              <div className="grid grid-cols-3 gap-2">
                {PAYMENT_METHODS.map((method) => {
                  const active = tender === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setTender(method)}
                      className={`py-3 rounded-md font-label text-[12px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-dark-primary text-dark-on-primary'
                          : 'bg-dark-surface-container-low text-dark-on-surface border border-dark-outline-variant hover:border-dark-primary/50'
                      }`}
                    >
                      {method}
                    </button>
                  );
                })}
              </div>
            </div>

            <footer className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2.5 rounded-md bg-dark-surface-container-high text-dark-on-surface font-label text-[12px] font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmPayment}
                className="px-5 py-2.5 rounded-md bg-dark-primary text-dark-on-primary font-label text-[12px] font-semibold cursor-pointer hover:brightness-105"
              >
                Confirm Paid
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}

import React from 'react';
import { useAppStore } from '../store/useAppStore';

export function Toast() {
  const { toastMessage } = useAppStore();
  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="toast-enter fixed bottom-24 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-dark-surface-container-highest text-dark-primary border border-dark-primary text-[12px] font-semibold tracking-wide shadow-2xl whitespace-nowrap max-w-[90vw] truncate"
    >
      {toastMessage}
    </div>
  );
}

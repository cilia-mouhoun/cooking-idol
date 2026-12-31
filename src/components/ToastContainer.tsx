'use client';

import { Check, Info, AlertCircle, X } from 'lucide-react';
import { useApp } from '@/store/AppContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed top-4 right-4 z-50 flex flex-col gap-2"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="card-storybook animate-slide-up pointer-events-auto flex max-w-xs items-center gap-2.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-2 text-[13px] font-semibold text-[var(--text-primary)]"
        >
          {toast.tone === 'success' ? (
            <Check className="h-4 w-4 shrink-0 text-[var(--herb-green)]" strokeWidth={2} />
          ) : toast.tone === 'warning' ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-[var(--berry-alert)]" strokeWidth={1.8} />
          ) : (
            <Info className="h-4 w-4 shrink-0 text-[var(--misanga-blue)]" strokeWidth={1.8} />
          )}
          <span className="flex-1 leading-snug">{toast.text}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Dismiss message"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>
        </div>
      ))}
    </div>
  );
}

'use client';

import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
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
          className="card-idol animate-slide-up pointer-events-auto flex max-w-xs items-center gap-2.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)]"
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--herb-green)]" />
          ) : toast.tone === 'warning' ? (
            <AlertTriangle className="h-5 w-5 shrink-0 text-[var(--carrot-pop)]" />
          ) : (
            <Info className="h-5 w-5 shrink-0 text-[var(--misanga-blue)]" />
          )}
          <span className="flex-1 leading-snug">{toast.text}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Dismiss message"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

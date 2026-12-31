'use client';

import { useState } from 'react';
import { X, Lightbulb, ArrowRightLeft, Minimize2 } from 'lucide-react';
import { MisangaState } from '@/types/recipe';
import { MISANGA_STATES } from '@/lib/misanga';
import { QUICK_CONVERSION_REFERENCE } from '@/lib/units';
import { MisangaAvatar } from './MisangaAvatar';

interface MisangaCookBubbleProps {
  state: MisangaState;
  message: string;
  stepTip?: string;
}

export function MisangaCookBubble({ state, message, stepTip }: MisangaCookBubbleProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [tab, setTab] = useState<'tip' | 'units'>('tip');
  const config = MISANGA_STATES[state];

  if (collapsed && state !== 'timer-alert' && state !== 'completed') {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        aria-label="Show Misanga companion"
        className="fixed right-4 bottom-24 z-30 flex h-14 w-14 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] shadow-lg transition hover:scale-105 md:right-6 md:bottom-6"
      >
        <MisangaAvatar state={state} size="sm" className="h-11 w-11 rounded-full border-0 p-0.5 shadow-none" />
      </button>
    );
  }

  return (
    <div className="fixed right-3 bottom-24 z-30 flex flex-col items-end gap-2 md:right-6 md:bottom-6">
      {panelOpen && (
        <div className="animate-slide-up w-[min(320px,calc(100vw-24px))] rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4 shadow-xl">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                {config.badgeText}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPanelOpen(false)}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]"
              aria-label="Close Misanga helper"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mb-3 flex gap-1.5 rounded-xl bg-[var(--surface-muted)] p-1">
            <button
              type="button"
              onClick={() => setTab('tip')}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                tab === 'tip'
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-muted)]'
              }`}
            >
              <Lightbulb className="h-3.5 w-3.5" />
              Kitchen Tip
            </button>
            <button
              type="button"
              onClick={() => setTab('units')}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                tab === 'units'
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-muted)]'
              }`}
            >
              <ArrowRightLeft className="h-3.5 w-3.5" />
              Unit Help
            </button>
          </div>

          {tab === 'tip' ? (
            <div className="space-y-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
              <p className="font-medium text-[var(--ink)]">{message}</p>
              {stepTip ? (
                <div className="rounded-xl bg-[var(--sage-soft)] p-3 text-xs leading-relaxed text-[var(--sage)]">
                  <strong className="font-bold">Chef Tip:</strong> {stepTip}
                </div>
              ) : (
                <div className="rounded-xl bg-[var(--sky-soft)] p-3 text-xs leading-relaxed text-[var(--sky)]">
                  Swipe left/right on mobile to hop between steps, or tap any highlighted time to start a timer.
                </div>
              )}
            </div>
          ) : (
            <div className="max-h-56 overflow-y-auto rounded-xl border border-[var(--border)]">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)] text-[var(--ink-muted)]">
                    <th className="px-3 py-2 font-semibold">Imperial</th>
                    <th className="px-3 py-2 font-semibold">Metric</th>
                  </tr>
                </thead>
                <tbody>
                  {QUICK_CONVERSION_REFERENCE.map((row) => (
                    <tr key={row.imperial} className="border-b border-[var(--border)] last:border-0">
                      <td className="px-3 py-1.5 font-medium text-[var(--ink)]">{row.imperial}</td>
                      <td className="px-3 py-1.5 font-semibold text-[var(--accent)]">{row.metric}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <div
        className={`flex items-center gap-2.5 rounded-2xl border bg-[var(--surface-elevated)] p-2 pr-3 shadow-lg transition ${
          state === 'timer-alert'
            ? 'timer-alert-pulse border-[var(--accent)]'
            : state === 'completed'
              ? 'border-[var(--sage)]'
              : 'border-[var(--border)]'
        }`}
      >
        <button
          type="button"
          onClick={() => setPanelOpen((o) => !o)}
          className="flex items-center gap-2.5 text-left"
          aria-expanded={panelOpen}
        >
          <MisangaAvatar state={state} size="sm" className="h-12 w-12 rounded-xl" />
          <div className="hidden max-w-[170px] sm:block">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
              {config.badgeText}
            </div>
            <p className="line-clamp-2 text-xs font-medium leading-snug text-[var(--ink)]">
              {message}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setPanelOpen(false);
            setCollapsed(true);
          }}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]"
          title="Minimize Misanga"
          aria-label="Minimize Misanga"
        >
          <Minimize2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

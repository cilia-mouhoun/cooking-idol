'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { buildShuffledTipQueue, CookingTip } from '@/data/cookingTips';
import { QUICK_CONVERSION_REFERENCE } from '@/lib/units';
import { MisangaMascot, MisangaMood } from './MisangaMascot';

export function MisangaCompanion() {
  const pathname = usePathname();
  const { recipes, cookSessions, activeCookRecipeId, hasAlertingTimer, misangaPulse } = useApp();

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'tip' | 'units'>('tip');
  const [queue, setQueue] = useState<CookingTip[]>(() => buildShuffledTipQueue());
  const [tipCursor, setTipCursor] = useState(0);
  const [tipVersion, setTipVersion] = useState(0);
  const [hopping, setHopping] = useState(false);
  const [happyEyes, setHappyEyes] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const animTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Detect active recipe context for prioritized tips
  const activeRecipe = useMemo(() => {
    if (pathname.startsWith('/cook') && cookSessions.length > 0) {
      const session =
        cookSessions.find((s) => s.recipeId === activeCookRecipeId) ?? cookSessions[0];
      return recipes.find((r) => r.id === session.recipeId) ?? null;
    }
    const detailMatch = pathname.match(/^\/recipes\/([^/]+)/);
    if (detailMatch) {
      return recipes.find((r) => r.id === detailMatch[1]) ?? null;
    }
    return null;
  }, [pathname, recipes, cookSessions, activeCookRecipeId]);

  const currentStepTip = useMemo(() => {
    if (!pathname.startsWith('/cook') || !activeRecipe) return undefined;
    const session = cookSessions.find((s) => s.recipeId === activeRecipe.id);
    if (!session) return undefined;
    return activeRecipe.steps[session.currentStepIndex]?.tip;
  }, [pathname, activeRecipe, cookSessions]);

  const contextKeywords = useMemo(() => {
    if (!activeRecipe) return '';
    return [
      activeRecipe.title,
      activeRecipe.cuisine,
      ...activeRecipe.tags,
      ...activeRecipe.ingredients.map((i) => i.canonicalName),
    ].join(' ');
  }, [activeRecipe]);

  // Rebuild shuffled non-repeating deck whenever recipe context changes
  useEffect(() => {
    setQueue(buildShuffledTipQueue(contextKeywords));
    setTipCursor(0);
  }, [contextKeywords]);

  // Clean up animation timer on unmount
  useEffect(() => {
    return () => {
      if (animTimeoutRef.current) clearTimeout(animTimeoutRef.current);
    };
  }, []);

  const triggerJoyfulReaction = useCallback(() => {
    if (animTimeoutRef.current) clearTimeout(animTimeoutRef.current);
    setHopping(false);
    setHappyEyes(true);
    requestAnimationFrame(() => {
      setHopping(true);
      animTimeoutRef.current = setTimeout(() => {
        setHopping(false);
        setHappyEyes(false);
      }, 650);
    });
  }, []);

  // Gentle celebratory hop when user checks off a step or a timer finishes
  useEffect(() => {
    if (misangaPulse === 0) return;
    triggerJoyfulReaction();
  }, [misangaPulse, triggerJoyfulReaction]);

  // Click outside to dismiss the tip popover
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  const advanceTip = useCallback(() => {
    const nextIdx = tipCursor + 1;
    if (nextIdx >= queue.length) {
      const currentTipId = queue[tipCursor]?.id;
      setQueue(buildShuffledTipQueue(contextKeywords, currentTipId));
      setTipCursor(0);
    } else {
      setTipCursor(nextIdx);
    }
    setTipVersion((v) => v + 1);
  }, [tipCursor, queue, contextKeywords]);

  // REQUIRED: Clicking Misanga ALWAYS delivers a fresh tip.
  // Closed -> opens with a tip. Already open -> advances to next tip (never closes!).
  const handleMisangaClick = () => {
    triggerJoyfulReaction();
    setTab('tip');
    if (!open) {
      setOpen(true);
      setTipVersion((v) => v + 1);
    } else {
      advanceTip();
    }
  };

  const currentTip = queue[tipCursor] ?? queue[0];
  const mood: MisangaMood = hasAlertingTimer
    ? 'timer-alert'
    : open
      ? 'tip'
      : 'idle';

  return (
    <div
      ref={containerRef}
      className="fixed right-4 bottom-16 z-30 flex flex-col items-end gap-2.5 md:right-6 md:bottom-6"
    >
      {open && currentTip && (
        <div
          role="dialog"
          aria-label="Misanga culinary note"
          className="card-editorial animate-slide-up w-[min(296px,calc(100vw-32px))] rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4"
        >
          {/* Minimal header */}
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setTab('tip')}
                className={`font-serif text-xs italic transition ${
                  tab === 'tip'
                    ? 'text-[var(--accent-primary)] underline decoration-[var(--accent-nude)] underline-offset-4'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {currentTip.category}
              </button>
              <span className="text-[var(--border-strong)]">·</span>
              <button
                type="button"
                onClick={() => setTab('units')}
                className={`text-[11px] font-medium transition ${
                  tab === 'units'
                    ? 'text-[var(--accent-primary)] underline decoration-[var(--accent-nude)] underline-offset-4'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                Unit guide
              </button>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Dismiss tip"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-muted)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>

          {tab === 'tip' ? (
            <div key={tipVersion} className="tip-fade-in space-y-2">
              {hasAlertingTimer && (
                <div className="rounded-xl bg-[var(--honey-soft)] px-3 py-2 text-xs font-medium text-[var(--clay-alert)]">
                  A timer has finished — check the stove.
                </div>
              )}

              {currentStepTip && (
                <div className="rounded-xl bg-[var(--sage-soft)] px-3 py-2 text-xs leading-relaxed text-[var(--sage)]">
                  <span className="font-serif italic">For this step: </span>
                  {currentStepTip}
                </div>
              )}

              <p className="font-serif text-[15px] font-medium leading-snug text-[var(--text-primary)]">
                {currentTip.title}
              </p>
              <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
                {currentTip.tip}
              </p>

              <p className="pt-1 text-[11px] text-[var(--text-muted)]">
                Tap Misanga again for another note ({tipCursor + 1} / {queue.length})
              </p>
            </div>
          ) : (
            <div className="max-h-48 overflow-y-auto rounded-xl border border-[var(--border-soft)]">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-soft)] bg-[var(--bg-subtle)] text-[var(--text-muted)]">
                    <th className="px-3 py-1.5 font-medium">Imperial</th>
                    <th className="px-3 py-1.5 font-medium">Metric</th>
                  </tr>
                </thead>
                <tbody>
                  {QUICK_CONVERSION_REFERENCE.map((row) => (
                    <tr key={row.imperial} className="border-b border-[var(--border-soft)] last:border-0">
                      <td className="px-3 py-1 text-[var(--text-secondary)]">{row.imperial}</td>
                      <td className="px-3 py-1 font-medium text-[var(--text-primary)]">{row.metric}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Chic Floating Ivory Medallion */}
      <button
        type="button"
        onClick={handleMisangaClick}
        aria-expanded={open}
        aria-label={open ? 'Tap Misanga for next culinary tip' : 'Tap Misanga for a culinary tip'}
        title={open ? 'Tap for next note' : 'Misanga — kitchen notes'}
        className={`card-editorial flex h-12 w-12 items-center justify-center rounded-full border bg-[var(--bg-surface)] p-0.5 transition hover:border-[var(--accent-nude)] active:scale-95 ${
          hasAlertingTimer
            ? 'timer-alert-pulse border-[var(--clay-alert)]'
            : open
              ? 'border-[var(--accent-primary)]'
              : 'border-[var(--border-soft)]'
        }`}
      >
        <MisangaMascot mood={mood} size={40} hopping={hopping} happyEyes={happyEyes} />
      </button>
    </div>
  );
}

'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { buildShuffledTipQueue, CookingTip } from '@/data/cookingTips';
import { QUICK_CONVERSION_REFERENCE } from '@/lib/units';
import { MisangaMascot, MisangaMood } from './MisangaMascot';

/**
 * Floating interactive Chef Misanga companion shown on inner pages
 * (Home features Misanga prominently inside Misanga's Kitchen Corner).
 * Every click on Misanga pops a fresh non-repeating tip without closing.
 */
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

  useEffect(() => {
    setQueue(buildShuffledTipQueue(contextKeywords));
    setTipCursor(0);
  }, [contextKeywords]);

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

  useEffect(() => {
    if (misangaPulse === 0) return;
    triggerJoyfulReaction();
  }, [misangaPulse, triggerJoyfulReaction]);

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

  // On the Home screen, Misanga lives prominently inside Misanga's Kitchen Corner!
  if (pathname === '/' && !hasAlertingTimer) {
    return null;
  }

  const currentTip = queue[tipCursor] ?? queue[0];
  const mood: MisangaMood = hasAlertingTimer ? 'timer-alert' : open ? 'tip' : 'idle';

  return (
    <div
      ref={containerRef}
      className="fixed right-4 bottom-16 z-30 flex flex-col items-end gap-2.5 md:right-6 md:bottom-6"
    >
      {open && currentTip && (
        <div
          role="dialog"
          aria-label="Misanga culinary note"
          className="card-storybook animate-slide-up w-[min(300px,calc(100vw-32px))] rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4"
        >
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setTab('tip')}
                className={`font-serif text-xs italic transition ${
                  tab === 'tip'
                    ? 'text-[var(--misanga-blue)] underline decoration-[var(--misanga-blue-light)] underline-offset-4'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {currentTip.category}
              </button>
              <span className="text-[var(--border-soft)]">·</span>
              <button
                type="button"
                onClick={() => setTab('units')}
                className={`text-xs font-semibold transition ${
                  tab === 'units'
                    ? 'text-[var(--misanga-blue)] underline decoration-[var(--misanga-blue-light)] underline-offset-4'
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
              <X className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>
          </div>

          {tab === 'tip' ? (
            <div key={tipVersion} className="tip-fade-in space-y-2">
              {hasAlertingTimer && (
                <div className="rounded-xl bg-[var(--accent-rose-soft)] px-3 py-2 text-xs font-semibold text-[var(--berry-alert)]">
                  A timer just finished — check your stove!
                </div>
              )}

              {currentStepTip && (
                <div className="rounded-xl bg-[var(--herb-soft)] px-3 py-2 text-xs leading-relaxed text-[var(--herb-green)]">
                  <span className="font-serif italic">This step: </span>
                  {currentStepTip}
                </div>
              )}

              <p className="font-serif text-[15px] font-medium leading-snug text-[var(--text-primary)]">
                {currentTip.title}
              </p>
              <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
                {currentTip.tip}
              </p>
              <p className="pt-1 text-[11px] font-medium text-[var(--text-muted)]">
                Tap Misanga again for another tip ({tipCursor + 1}/{queue.length})
              </p>
            </div>
          ) : (
            <div className="max-h-48 overflow-y-auto rounded-xl border border-[var(--border-soft)]">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-soft)] bg-[var(--misanga-sky)] text-[var(--misanga-blue)]">
                    <th className="px-3 py-1.5 font-bold">Imperial</th>
                    <th className="px-3 py-1.5 font-bold">Metric</th>
                  </tr>
                </thead>
                <tbody>
                  {QUICK_CONVERSION_REFERENCE.map((row) => (
                    <tr key={row.imperial} className="border-b border-[var(--border-soft)] last:border-0">
                      <td className="px-3 py-1 text-[var(--text-secondary)]">{row.imperial}</td>
                      <td className="px-3 py-1 font-bold text-[var(--text-primary)]">{row.metric}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Floating Blue-Tinted Storybook Medallion */}
      <button
        type="button"
        onClick={handleMisangaClick}
        aria-expanded={open}
        aria-label={open ? 'Tap Misanga for next culinary tip' : 'Tap Misanga for a culinary tip'}
        title={open ? 'Tap for next tip' : 'Ask Misanga for a kitchen tip'}
        className={`card-storybook flex h-12 w-12 items-center justify-center rounded-full border-2 bg-[var(--misanga-sky)] p-0.5 transition hover:scale-105 active:scale-95 ${
          hasAlertingTimer
            ? 'timer-alert-pulse border-[var(--berry-alert)]'
            : open
              ? 'border-[var(--misanga-blue)]'
              : 'border-[var(--border-soft)] hover:border-[var(--misanga-blue-light)]'
        }`}
      >
        <MisangaMascot mood={mood} size={40} hopping={hopping} happyEyes={happyEyes} />
      </button>
    </div>
  );
}

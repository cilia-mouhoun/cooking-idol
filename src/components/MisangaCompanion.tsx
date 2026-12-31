'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowRightLeft, ChevronRight, Lightbulb, Minimize2, Sparkles, X } from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { getPrioritizedTips } from '@/data/cookingTips';
import { QUICK_CONVERSION_REFERENCE } from '@/lib/units';
import { MisangaMascot, MisangaMood } from './MisangaMascot';

const CATEGORY_STYLE: Record<string, string> = {
  'Flavor Hack': 'bg-[var(--bg-subtle)] text-[var(--brand-pink)]',
  'Prep Trick': 'bg-[var(--misanga-sky)] text-[var(--misanga-blue)]',
  Baking: 'bg-[var(--butter-soft)] text-[#6C5200] dark:text-[var(--butter-star)]',
  'Heat Control': 'bg-[var(--carrot-pop)]/15 text-[var(--carrot-pop)]',
  'Food Storage': 'bg-[var(--herb-soft)] text-[var(--herb-green)]',
  Substitution: 'bg-[var(--misanga-sky)] text-[var(--misanga-blue)]',
};

export function MisangaCompanion() {
  const pathname = usePathname();
  const { recipes, cookSessions, activeCookRecipeId, hasAlertingTimer, misangaPulse } = useApp();

  const [open, setOpen] = useState(false);
  const [tucked, setTucked] = useState(false);
  const [tab, setTab] = useState<'tips' | 'units'>('tips');
  const [tipIndex, setTipIndex] = useState(0);
  const [hopping, setHopping] = useState(false);

  // Detect active recipe context for prioritized cooking tips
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

  const tips = useMemo(() => getPrioritizedTips(contextKeywords), [contextKeywords]);
  const safeTip = tips[tipIndex % tips.length] ?? tips[0];

  // Reset tip index when switching recipes so the freshest relevant tip appears first
  useEffect(() => {
    setTipIndex(0);
  }, [activeRecipe?.id]);

  // Hop gently whenever a step is checked off or timer completes
  useEffect(() => {
    if (misangaPulse === 0) return;
    setHopping(true);
    const id = setTimeout(() => setHopping(false), 680);
    return () => clearTimeout(id);
  }, [misangaPulse]);

  const triggerClickHop = () => {
    setHopping(false);
    requestAnimationFrame(() => {
      setHopping(true);
      setTimeout(() => setHopping(false), 680);
    });
  };

  const handleToggleOpen = () => {
    triggerClickHop();
    setTucked(false);
    setOpen((prev) => !prev);
  };

  const handleNextTip = () => {
    triggerClickHop();
    setTipIndex((i) => (i + 1) % tips.length);
  };

  const mood: MisangaMood = hasAlertingTimer
    ? 'timer-alert'
    : open
      ? 'tip'
      : hopping
        ? 'cheering'
        : 'idle';

  if (tucked && !hasAlertingTimer) {
    return (
      <button
        type="button"
        onClick={() => {
          setTucked(false);
          triggerClickHop();
        }}
        aria-label="Bring back Chef Misanga"
        title="Ask Misanga for a tip"
        className="card-idol fixed right-3 bottom-[68px] z-30 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] transition hover:scale-105 md:right-5 md:bottom-5"
      >
        <MisangaMascot mood="idle" size={30} />
      </button>
    );
  }

  return (
    <div className="fixed right-3 bottom-[68px] z-30 flex flex-col items-end gap-2 md:right-5 md:bottom-5">
      {open && (
        <div
          role="dialog"
          aria-label="Chef Misanga cooking tips"
          className="card-idol animate-slide-up w-[min(300px,calc(100vw-24px))] rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-3.5"
        >
          {/* Speech Bubble Header */}
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[var(--brand-pink)]" />
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                Misanga&apos;s Tip
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close tip bubble"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-muted)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Mini Tabs */}
          <div className="mb-2.5 grid grid-cols-2 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1">
            <button
              type="button"
              onClick={() => setTab('tips')}
              className={`font-display flex h-7 items-center justify-center gap-1 rounded-lg text-xs font-semibold transition ${
                tab === 'tips'
                  ? 'bg-[var(--bg-surface)] text-[var(--brand-pink)] shadow-sm'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              <Lightbulb className="h-3 w-3" />
              Chef Tips
            </button>
            <button
              type="button"
              onClick={() => setTab('units')}
              className={`font-display flex h-7 items-center justify-center gap-1 rounded-lg text-xs font-semibold transition ${
                tab === 'units'
                  ? 'bg-[var(--bg-surface)] text-[var(--brand-pink)] shadow-sm'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              <ArrowRightLeft className="h-3 w-3" />
              Unit Help
            </button>
          </div>

          {tab === 'tips' ? (
            <div className="space-y-2.5">
              {hasAlertingTimer && (
                <div className="rounded-xl bg-[var(--strawberry-alert)]/12 px-2.5 py-2 text-xs font-bold text-[var(--strawberry-alert)]">
                  Ding ding! Check your timer dock on the left!
                </div>
              )}

              {currentStepTip && (
                <div className="rounded-xl bg-[var(--herb-soft)] px-2.5 py-2 text-xs leading-relaxed text-[var(--herb-green)]">
                  <strong className="font-display font-bold">This Step:</strong> {currentStepTip}
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-display inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                      CATEGORY_STYLE[safeTip.category] ?? 'bg-[var(--bg-subtle)] text-[var(--brand-pink)]'
                    }`}
                  >
                    {safeTip.category}
                  </span>
                  <span className="text-[10px] font-semibold text-[var(--text-muted)]">
                    {(tipIndex % tips.length) + 1} / {tips.length}
                  </span>
                </div>
                <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  {safeTip.title}
                </p>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {safeTip.tip}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="truncate text-[10px] font-semibold text-[var(--text-muted)]">
                  {activeRecipe ? 'Matched to your dish' : 'Chef secret'}
                </span>
                <button
                  type="button"
                  onClick={handleNextTip}
                  className="font-display inline-flex h-8 items-center gap-1 rounded-full bg-[var(--brand-pink)] px-3 text-xs font-semibold text-[var(--brand-pink-ink)] transition hover:bg-[var(--brand-pink-hover)]"
                >
                  Next Tip
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="max-h-48 overflow-y-auto rounded-xl border border-[var(--border-soft)]">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-soft)] bg-[var(--bg-subtle)] text-[var(--text-muted)]">
                    <th className="font-display px-2.5 py-1.5 font-semibold">Imperial</th>
                    <th className="font-display px-2.5 py-1.5 font-semibold">Metric</th>
                  </tr>
                </thead>
                <tbody>
                  {QUICK_CONVERSION_REFERENCE.map((row) => (
                    <tr key={row.imperial} className="border-b border-[var(--border-soft)] last:border-0">
                      <td className="px-2.5 py-1 font-medium text-[var(--text-primary)]">{row.imperial}</td>
                      <td className="px-2.5 py-1 font-bold text-[var(--brand-pink)]">{row.metric}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Compact Mascot Trigger Pill */}
      <div className="flex items-end gap-1.5">
        {!open && !hasAlertingTimer && (
          <button
            type="button"
            onClick={() => setTucked(true)}
            aria-label="Minimize Misanga"
            title="Tuck Misanga away"
            className="card-idol flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-muted)] transition hover:text-[var(--brand-pink)]"
          >
            <Minimize2 className="h-3 w-3" />
          </button>
        )}

        <button
          type="button"
          onClick={handleToggleOpen}
          aria-expanded={open}
          aria-label="Click Chef Misanga for a cooking tip"
          className={`card-idol group relative flex h-12 w-12 items-center justify-center rounded-full border-2 bg-[var(--bg-surface)] p-0.5 transition hover:scale-105 active:scale-95 ${
            hasAlertingTimer
              ? 'timer-alert-pulse border-[var(--strawberry-alert)]'
              : open
                ? 'border-[var(--brand-pink)]'
                : 'border-[var(--border-soft)] hover:border-[var(--brand-pink-light)]'
          }`}
        >
          <MisangaMascot mood={mood} size={40} hopping={hopping} />
          {!open && !hasAlertingTimer && (
            <span className="font-display absolute -top-1 -left-1 flex h-4 items-center rounded-full bg-[var(--butter-star)] px-1.5 text-[9px] font-bold text-[#3A2520] shadow-sm">
              Tip!
            </span>
          )}
        </button>
      </div>
    </div>
  );
}

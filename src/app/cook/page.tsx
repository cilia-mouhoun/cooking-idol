'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  List,
  ListChecks,
  Minus,
  Plus,
  RotateCcw,
  Star,
  X,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { formatScaledIngredientLine } from '@/lib/units';
import { matchStepIngredients } from '@/lib/parser/timeParser';
import { StepText } from '@/components/StepText';
import { MisangaAvatar } from '@/components/MisangaAvatar';

const CONFETTI_COLORS = ['#D12B72', '#2E74C8', '#2F8540', '#F9D342', '#EE6C29'];

export default function CookModePage() {
  const {
    recipes,
    cookSessions,
    activeCookRecipeId,
    openCookSession,
    setActiveCookTab,
    closeCookSession,
    updateCookSession,
    toggleSessionIngredient,
    toggleSessionStep,
    setSessionViewMode,
    resetCookSession,
    startTimer,
    logCookedToday,
    updateRecipe,
  } = useApp();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [wakeLockOn, setWakeLockOn] = useState(true);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [wakeLockSupported, setWakeLockSupported] = useState(true);
  const [celebrating, setCelebrating] = useState(false);

  const wakeLockSentinelRef = useRef<WakeLockSentinel | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const activeSession = useMemo(() => {
    if (cookSessions.length === 0) return null;
    return cookSessions.find((s) => s.recipeId === activeCookRecipeId) ?? cookSessions[0];
  }, [cookSessions, activeCookRecipeId]);

  const activeRecipe = useMemo(() => {
    if (!activeSession) return null;
    return recipes.find((r) => r.id === activeSession.recipeId) ?? null;
  }, [recipes, activeSession]);

  // Web Screen Wake Lock API lifecycle
  const releaseWakeLock = useCallback(async () => {
    try {
      if (wakeLockSentinelRef.current) {
        await wakeLockSentinelRef.current.release();
        wakeLockSentinelRef.current = null;
      }
    } catch {
      // Ignore release errors
    }
    setWakeLockActive(false);
  }, []);

  const requestWakeLock = useCallback(async () => {
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) {
      setWakeLockSupported(false);
      return;
    }
    try {
      const sentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinelRef.current = sentinel;
      setWakeLockActive(true);
      sentinel.addEventListener('release', () => {
        setWakeLockActive(false);
      });
    } catch {
      setWakeLockActive(false);
    }
  }, []);

  useEffect(() => {
    if (!activeRecipe || !wakeLockOn) {
      releaseWakeLock();
      return;
    }
    requestWakeLock();

    const onVisibility = () => {
      if (document.visibilityState === 'visible' && wakeLockOn) {
        requestWakeLock();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      releaseWakeLock();
    };
  }, [activeRecipe, wakeLockOn, requestWakeLock, releaseWakeLock]);

  // Empty state: no active recipe open yet
  if (!activeSession || !activeRecipe) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="card-idol flex flex-col items-center rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-6 py-10 text-center">
          <MisangaAvatar state="greeting" size="xl" className="mb-4" />
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Pick a recipe to start cooking
          </h1>
          <p className="mt-1.5 max-w-md text-sm text-[var(--text-muted)]">
            Cook Mode keeps your screen awake, enlarges instructions for easy glancing, and lets you juggle multiple dishes in tabs.
          </p>

          <div className="mt-6 grid w-full max-w-2xl gap-2.5 sm:grid-cols-2">
            {recipes.slice(0, 4).map((recipe) => (
              <button
                key={recipe.id}
                type="button"
                onClick={() => openCookSession(recipe.id)}
                className="flex items-center gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-2 text-left transition hover:border-[var(--brand-pink)]"
              >
                <img
                  src={recipe.imageUrl}
                  alt={recipe.title}
                  className="h-12 w-12 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <div className="font-display truncate text-sm font-semibold text-[var(--text-primary)]">
                    {recipe.title}
                  </div>
                  <div className="text-xs font-medium text-[var(--text-muted)]">
                    {recipe.prepMinutes + recipe.cookMinutes} min · {recipe.steps.length} steps
                  </div>
                </div>
              </button>
            ))}
          </div>

          <Link
            href="/"
            className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] px-4 text-sm font-semibold text-[var(--text-primary)]"
          >
            <BookOpen className="h-4 w-4" />
            Browse All Recipes
          </Link>
        </div>
      </div>
    );
  }

  const totalSteps = activeRecipe.steps.length;
  const safeIndex = Math.min(Math.max(0, activeSession.currentStepIndex), Math.max(0, totalSteps - 1));
  const currentStep = activeRecipe.steps[safeIndex];
  const isCompletedView = Boolean(activeSession.completedAt);
  const completedCount = activeSession.completedStepIds.length;
  const progressPct = totalSteps > 0 ? Math.round((completedCount / totalSteps) * 100) : 0;

  const stepIngredients = currentStep
    ? matchStepIngredients(currentStep, activeRecipe.ingredients)
    : [];

  const isStepDone = currentStep
    ? activeSession.completedStepIds.includes(currentStep.id)
    : false;

  const goStep = (nextIndex: number) => {
    const clamped = Math.min(Math.max(0, nextIndex), totalSteps - 1);
    updateCookSession(activeRecipe.id, { currentStepIndex: clamped, completedAt: null });
  };

  const handleFinishDish = () => {
    const allStepIds = activeRecipe.steps.map((s) => s.id);
    updateCookSession(activeRecipe.id, {
      completedStepIds: allStepIds,
      completedAt: new Date().toISOString(),
    });
    setCelebrating(true);
    setTimeout(() => setCelebrating(false), 3200);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartXRef.current;
    const dy = (e.changedTouches[0]?.clientY ?? 0) - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;

    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0 && safeIndex < totalSteps - 1) goStep(safeIndex + 1);
      if (dx > 0 && safeIndex > 0) goStep(safeIndex - 1);
    }
  };

  const scaledServings = Math.round(activeRecipe.servings * activeSession.scaleMultiplier * 10) / 10;

  return (
    <div className="relative min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Subtle Confetti Overlay on Completion */}
      {(isCompletedView || celebrating) && (
        <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
          {Array.from({ length: 24 }).map((_, i) => (
            <span
              key={i}
              className="confetti-piece absolute top-0 h-3 w-2 rounded-sm"
              style={{
                left: `${(i * 4.3 + 2) % 96}%`,
                backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                animationDelay: `${(i % 8) * 0.14}s`,
              }}
            />
          ))}
        </div>
      )}

      <div className="mx-auto max-w-4xl px-3 py-4 sm:px-6 sm:py-5">
        {/* Multi-Recipe Cooking Tabs */}
        <div className="mb-3.5 flex items-center gap-1.5 overflow-x-auto pb-1">
          {cookSessions.map((session) => {
            const rec = recipes.find((r) => r.id === session.recipeId);
            if (!rec) return null;
            const active = session.recipeId === activeRecipe.id;
            return (
              <div
                key={session.recipeId}
                className={`flex h-9 shrink-0 items-center rounded-full border pl-3 pr-1 transition ${
                  active
                    ? 'border-[var(--brand-pink)] bg-[var(--bg-subtle)] text-[var(--brand-pink)]'
                    : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveCookTab(session.recipeId)}
                  className="font-display max-w-[150px] truncate text-xs font-semibold sm:max-w-[190px]"
                >
                  {rec.title}
                </button>
                <button
                  type="button"
                  onClick={() => closeCookSession(session.recipeId)}
                  className="ml-1 flex h-6 w-6 items-center justify-center rounded-full hover:bg-black/10 dark:hover:bg-white/10"
                  aria-label={`Close ${rec.title} tab`}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })}

          {cookSessions.length < 4 && (
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="font-display flex h-9 shrink-0 items-center gap-1 rounded-full border border-dashed border-[var(--border-soft)] px-3 text-xs font-semibold text-[var(--text-muted)] hover:border-[var(--brand-pink)] hover:text-[var(--brand-pink)]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Dish
            </button>
          )}
        </div>

        {/* Sleek Control Bar */}
        <div className="card-idol mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Screen Wake Lock Toggle */}
            <button
              type="button"
              onClick={() => setWakeLockOn((prev) => !prev)}
              className={`font-display flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition ${
                wakeLockOn && wakeLockSupported
                  ? 'bg-[var(--herb-soft)] text-[var(--herb-green)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
              }`}
              title="Keep device screen awake while cooking"
            >
              {wakeLockOn ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">
                {!wakeLockSupported
                  ? 'Wake Lock N/A'
                  : wakeLockOn
                    ? wakeLockActive
                      ? 'Awake'
                      : 'Keep Awake'
                    : 'Awake Off'}
              </span>
            </button>

            {/* Focus / Overview Toggle */}
            <button
              type="button"
              onClick={() =>
                setSessionViewMode(
                  activeRecipe.id,
                  activeSession.viewMode === 'focus' ? 'overview' : 'focus'
                )
              }
              className="font-display flex h-8 items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)]"
            >
              {activeSession.viewMode === 'focus' ? (
                <>
                  <ListChecks className="h-3.5 w-3.5" />
                  Overview
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  Focus Step
                </>
              )}
            </button>

            {/* Unit Toggle */}
            <button
              type="button"
              onClick={() =>
                updateCookSession(activeRecipe.id, {
                  unitSystem: activeSession.unitSystem === 'imperial' ? 'metric' : 'imperial',
                })
              }
              className="font-display flex h-8 items-center rounded-full border border-[var(--border-soft)] px-2.5 text-xs font-semibold text-[var(--text-primary)]"
            >
              {activeSession.unitSystem === 'imperial' ? '°F / cups' : '°C / g'}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Inline quick scale */}
            <div className="hidden items-center gap-0.5 rounded-full bg-[var(--bg-subtle)] p-0.5 sm:flex">
              {[0.5, 1, 2].map((mult) => (
                <button
                  key={mult}
                  type="button"
                  onClick={() => updateCookSession(activeRecipe.id, { scaleMultiplier: mult })}
                  className={`font-display h-7 rounded-full px-2.5 text-xs font-semibold ${
                    Math.abs(activeSession.scaleMultiplier - mult) < 0.01
                      ? 'bg-[var(--brand-pink)] text-[var(--brand-pink-ink)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {mult === 0.5 ? '½×' : `${mult}×`}
                </button>
              ))}
            </div>

            {/* 1-Tap Ingredients Drawer */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="font-display flex h-8 items-center gap-1.5 rounded-full bg-[var(--misanga-sky)] px-3 text-xs font-semibold text-[var(--misanga-blue)] transition hover:opacity-90"
            >
              <List className="h-3.5 w-3.5" />
              Ingredients ({activeSession.checkedIngredientIds.length}/{activeRecipe.ingredients.length})
            </button>
          </div>
        </div>

        {/* Recipe Heading & Progress Track */}
        <div className="mb-4">
          <div className="flex items-baseline justify-between gap-3">
            <Link
              href={`/recipes/${activeRecipe.id}`}
              className="font-display truncate text-lg font-bold tracking-tight text-[var(--text-primary)] hover:text-[var(--brand-pink)]"
            >
              {activeRecipe.title}
            </Link>
            <span className="font-display shrink-0 text-xs font-bold text-[var(--herb-green)]">
              {completedCount}/{totalSteps} done · Serves {scaledServings}
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--herb-green)] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Dish Completed Celebration View */}
        {isCompletedView ? (
          <section className="card-idol rounded-3xl border-2 border-[var(--herb-green)] bg-[var(--bg-surface)] p-6 text-center sm:p-8">
            <MisangaAvatar state="completed" size="xl" className="mx-auto mb-3" />
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Bravo, Chef!
            </h2>
            <p className="mt-1.5 text-sm font-medium text-[var(--text-secondary)]">
              You finished <strong>{activeRecipe.title}</strong>. Plate it up and enjoy!
            </p>

            <div className="mt-5 flex items-center justify-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => updateRecipe(activeRecipe.id, { rating: star })}
                  className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[var(--butter-soft)]"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    className={`h-6 w-6 ${
                      star <= activeRecipe.rating
                        ? 'fill-[var(--butter-star)] text-[var(--butter-star)]'
                        : 'text-[var(--border-soft)]'
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => logCookedToday(activeRecipe.id)}
                className="h-10 rounded-full bg-[var(--herb-green)] px-5 text-sm font-bold text-white shadow-sm"
              >
                Log Cooked Today
              </button>
              <button
                type="button"
                onClick={() => resetCookSession(activeRecipe.id)}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--text-primary)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Cook Again
              </button>
            </div>
          </section>
        ) : activeSession.viewMode === 'focus' && currentStep ? (
          /* Focused Single-Step Card (Clean, Swipeable, Cozy & Refined) */
          <section
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className={`card-idol rounded-3xl border-2 bg-[var(--bg-surface)] p-5 transition sm:p-7 ${
              isStepDone ? 'border-[var(--herb-green)]' : 'border-[var(--border-soft)]'
            }`}
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <span className="font-display inline-flex h-8 items-center justify-center rounded-full bg-[var(--brand-pink)] px-3.5 text-xs font-bold text-[var(--brand-pink-ink)]">
                Step {safeIndex + 1} / {totalSteps}
              </span>
              <button
                type="button"
                onClick={() => toggleSessionStep(activeRecipe.id, currentStep.id)}
                className={`font-display flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition ${
                  isStepDone
                    ? 'border-[var(--herb-green)] bg-[var(--herb-green)] text-white'
                    : 'border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--herb-green)]'
                }`}
              >
                <Check className="h-3.5 w-3.5" />
                {isStepDone ? 'Done!' : 'Mark Done'}
              </button>
            </div>

            {/* Readable High-Contrast Instruction */}
            <div className={`my-5 ${isStepDone ? 'opacity-65 line-through decoration-2' : ''}`}>
              <StepText
                instruction={currentStep.instruction}
                unitSystem={activeSession.unitSystem}
                size="cook"
                onStartTimer={(label, seconds) =>
                  startTimer({
                    label,
                    durationSeconds: seconds,
                    recipeId: activeRecipe.id,
                    recipeTitle: activeRecipe.title,
                  })
                }
              />
            </div>

            {/* Inline Relevant Ingredients */}
            {stepIngredients.length > 0 && (
              <div className="mb-5 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-3.5">
                <div className="font-display mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  For this step
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {stepIngredients.map((ing) => {
                    const fmt = formatScaledIngredientLine(
                      ing,
                      activeSession.scaleMultiplier,
                      activeSession.unitSystem
                    );
                    const checked = activeSession.checkedIngredientIds.includes(ing.id);
                    return (
                      <button
                        key={ing.id}
                        type="button"
                        onClick={() => toggleSessionIngredient(activeRecipe.id, ing.id)}
                        className={`flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition ${
                          checked
                            ? 'border-[var(--herb-green)]/50 bg-[var(--herb-soft)] text-[var(--herb-green)] line-through'
                            : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                        }`}
                      >
                        {fmt.amount && (
                          <strong className="font-extrabold text-[var(--brand-pink)]">{fmt.amount}</strong>
                        )}
                        <span>{fmt.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {currentStep.tip && (
              <div className="mb-5 rounded-2xl bg-[var(--herb-soft)] px-3.5 py-2.5 text-xs font-semibold text-[var(--herb-green)] sm:text-sm">
                <strong className="font-display">Chef Tip:</strong> {currentStep.tip}
              </div>
            )}

            {/* Refined Prev / Next Navigation (capped at h-11 / 44px) */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => goStep(safeIndex - 1)}
                disabled={safeIndex === 0}
                className="flex h-11 items-center justify-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-5 text-sm font-bold text-[var(--text-primary)] transition hover:border-[var(--brand-pink)]/50 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev Step
              </button>

              {safeIndex < totalSteps - 1 ? (
                <button
                  type="button"
                  onClick={() => goStep(safeIndex + 1)}
                  className="flex h-11 items-center justify-center gap-1.5 rounded-full bg-[var(--brand-pink)] px-5 text-sm font-bold text-[var(--brand-pink-ink)] shadow-sm transition hover:bg-[var(--brand-pink-hover)]"
                >
                  Next Step
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinishDish}
                  className="flex h-11 items-center justify-center gap-1.5 rounded-full bg-[var(--herb-green)] px-5 text-sm font-bold text-white shadow-sm"
                >
                  <Check className="h-4 w-4" />
                  Finish Dish!
                </button>
              )}
            </div>

            <p className="mt-3 text-center text-[11px] font-semibold text-[var(--text-muted)]">
              Swipe left or right on this card to switch steps
            </p>
          </section>
        ) : (
          /* Overview Checklist View */
          <section className="space-y-2.5">
            {activeRecipe.steps.map((step, idx) => {
              const done = activeSession.completedStepIds.includes(step.id);
              return (
                <div
                  key={step.id}
                  onClick={() => toggleSessionStep(activeRecipe.id, step.id)}
                  className={`card-idol flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 transition ${
                    done
                      ? 'border-[var(--herb-green)] bg-[var(--herb-soft)]/55'
                      : 'border-[var(--border-soft)] bg-[var(--bg-surface)]'
                  }`}
                >
                  <button
                    type="button"
                    aria-label={`Mark step ${idx + 1} ${done ? 'incomplete' : 'done'}`}
                    className={`font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${
                      done
                        ? 'bg-[var(--herb-green)] text-white'
                        : 'bg-[var(--bg-subtle)] text-[var(--brand-pink)]'
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" /> : step.order}
                  </button>
                  <div className={`flex-1 ${done ? 'opacity-65 line-through' : ''}`}>
                    <StepText
                      instruction={step.instruction}
                      unitSystem={activeSession.unitSystem}
                      size="cook"
                      onStartTimer={(label, seconds) =>
                        startTimer({
                          label,
                          durationSeconds: seconds,
                          recipeId: activeRecipe.id,
                          recipeTitle: activeRecipe.title,
                        })
                      }
                    />
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={handleFinishDish}
              className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--herb-green)] px-5 text-sm font-bold text-white shadow-sm"
            >
              <Check className="h-4 w-4" />
              Complete Dish!
            </button>
          </section>
        )}
      </div>

      {/* Slide-Up Ingredients Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="animate-slide-up max-h-[82vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5 shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Mise en Place
                </h2>
                <p className="text-xs font-semibold text-[var(--text-muted)]">
                  Scaled for {scaledServings} servings ·{' '}
                  {activeSession.unitSystem === 'imperial' ? 'Imperial' : 'Metric'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                aria-label="Close ingredients drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Serving Scaler inside drawer */}
            <div className="mb-3 flex items-center justify-between gap-2 rounded-2xl bg-[var(--bg-canvas)] p-2">
              <div className="flex gap-1">
                {[0.5, 1, 2].map((mult) => (
                  <button
                    key={mult}
                    type="button"
                    onClick={() => updateCookSession(activeRecipe.id, { scaleMultiplier: mult })}
                    className={`font-display h-8 rounded-full px-3 text-xs font-semibold ${
                      Math.abs(activeSession.scaleMultiplier - mult) < 0.01
                        ? 'bg-[var(--brand-pink)] text-[var(--brand-pink-ink)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {mult === 0.5 ? '½×' : `${mult}×`}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    const next = Math.max(1, Math.round(activeRecipe.servings * activeSession.scaleMultiplier) - 1);
                    updateCookSession(activeRecipe.id, { scaleMultiplier: next / activeRecipe.servings });
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)]"
                  aria-label="Decrease servings"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="font-display min-w-[30px] text-center text-sm font-bold">{scaledServings}</span>
                <button
                  type="button"
                  onClick={() => {
                    const next = Math.round(activeRecipe.servings * activeSession.scaleMultiplier) + 1;
                    updateCookSession(activeRecipe.id, { scaleMultiplier: next / activeRecipe.servings });
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)]"
                  aria-label="Increase servings"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <ul className="divide-y divide-[var(--border-soft)]">
              {activeRecipe.ingredients.map((ing) => {
                const fmt = formatScaledIngredientLine(
                  ing,
                  activeSession.scaleMultiplier,
                  activeSession.unitSystem
                );
                const checked = activeSession.checkedIngredientIds.includes(ing.id);
                return (
                  <li key={ing.id}>
                    <button
                      type="button"
                      onClick={() => toggleSessionIngredient(activeRecipe.id, ing.id)}
                      className="flex min-h-[44px] w-full items-center gap-3 py-2 text-left"
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                          checked
                            ? 'border-[var(--herb-green)] bg-[var(--herb-green)] text-white'
                            : 'border-[var(--border-soft)]'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <span className={`text-sm ${checked ? 'opacity-50 line-through' : ''}`}>
                        {fmt.amount && (
                          <strong className="mr-1.5 font-extrabold text-[var(--brand-pink)]">{fmt.amount}</strong>
                        )}
                        <span className="font-semibold">{fmt.name}</span>
                        {fmt.prepNote && (
                          <span className="text-xs text-[var(--text-muted)]">, {fmt.prepNote}</span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      {/* Multi-Recipe Tab Picker Modal */}
      {pickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="animate-slide-up max-h-[80vh] w-full max-w-md overflow-y-auto rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Open Another Recipe Tab
              </h2>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2">
              {recipes
                .filter((r) => !cookSessions.some((s) => s.recipeId === r.id))
                .map((recipe) => (
                  <button
                    key={recipe.id}
                    type="button"
                    onClick={() => {
                      openCookSession(recipe.id);
                      setPickerOpen(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-2 text-left hover:border-[var(--brand-pink)]"
                  >
                    <img
                      src={recipe.imageUrl}
                      alt={recipe.title}
                      className="h-11 w-11 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <div className="font-display truncate text-sm font-semibold text-[var(--text-primary)]">
                        {recipe.title}
                      </div>
                      <div className="text-xs font-medium text-[var(--text-muted)]">
                        {recipe.prepMinutes + recipe.cookMinutes}m · {recipe.steps.length} steps
                      </div>
                    </div>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

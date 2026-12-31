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
  BookOpen,
  Focus,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { formatScaledIngredientLine } from '@/lib/units';
import { matchStepIngredients } from '@/lib/parser/timeParser';
import { StepText } from '@/components/StepText';
import { MisangaAvatar } from '@/components/MisangaAvatar';
import { CelebrationArtwork } from '@/components/illustrations/CelebrationArtwork';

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
  const [celebrationOpen, setCelebrationOpen] = useState(false);
  const [quickNote, setQuickNote] = useState('');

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

  useEffect(() => {
    if (activeRecipe) {
      setQuickNote(activeRecipe.notes);
    }
  }, [activeRecipe?.id, activeRecipe]);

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

  if (!activeSession || !activeRecipe) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-7">
        <div className="card-storybook flex flex-col items-center rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-6 py-12 text-center">
          <MisangaAvatar state="greeting" size="xl" className="mb-4" />
          <h1 className="font-serif text-2xl font-medium text-[var(--text-primary)]">
            Choose a recipe to begin
          </h1>
          <p className="mt-1.5 max-w-md text-sm text-[var(--text-secondary)]">
            Focus mode keeps your screen awake, enlarges instructions gently, and lets you cook multiple dishes in tabs.
          </p>

          <div className="mt-7 grid w-full max-w-2xl gap-2.5 sm:grid-cols-2">
            {recipes.slice(0, 4).map((recipe) => (
              <button
                key={recipe.id}
                type="button"
                onClick={() => openCookSession(recipe.id)}
                className="flex items-center gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-2 text-left transition hover:border-[var(--misanga-blue)]"
              >
                <img
                  src={recipe.imageUrl}
                  alt={recipe.title}
                  className="h-12 w-12 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <div className="font-serif truncate text-sm font-medium text-[var(--text-primary)]">
                    {recipe.title}
                  </div>
                  <div className="text-xs font-semibold text-[var(--text-muted)]">
                    {recipe.prepMinutes + recipe.cookMinutes} min · {recipe.steps.length} steps
                  </div>
                </div>
              </button>
            ))}
          </div>

          <Link
            href="/"
            className="mt-6 inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-soft)] px-4 text-[13px] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <BookOpen className="h-3.5 w-3.5" strokeWidth={1.6} />
            All recipes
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
    setCelebrationOpen(true);
  };

  const handleStepToggle = (stepId: string) => {
    const willFinishAll =
      !activeSession.completedStepIds.includes(stepId) &&
      activeSession.completedStepIds.length + 1 >= totalSteps;
    toggleSessionStep(activeRecipe.id, stepId);
    if (willFinishAll) {
      updateCookSession(activeRecipe.id, { completedAt: new Date().toISOString() });
      setCelebrationOpen(true);
    }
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
      <div className="mx-auto max-w-4xl px-4 py-5 sm:px-7 sm:py-7">
        {/* Multi-Recipe Tabs */}
        <div className="mb-4 flex items-center gap-1.5 overflow-x-auto pb-1">
          {cookSessions.map((session) => {
            const rec = recipes.find((r) => r.id === session.recipeId);
            if (!rec) return null;
            const active = session.recipeId === activeRecipe.id;
            return (
              <div
                key={session.recipeId}
                className={`flex h-8 shrink-0 items-center rounded-full border pl-3 pr-1 transition ${
                  active
                    ? 'border-[var(--misanga-blue)] bg-[var(--misanga-sky)] text-[var(--misanga-blue)]'
                    : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveCookTab(session.recipeId)}
                  className="max-w-[155px] truncate text-xs font-bold sm:max-w-[200px]"
                >
                  {rec.title}
                </button>
                <button
                  type="button"
                  onClick={() => closeCookSession(session.recipeId)}
                  className="ml-1 flex h-6 w-6 items-center justify-center rounded-full hover:bg-black/10 dark:hover:bg-white/10"
                  aria-label={`Close ${rec.title} tab`}
                >
                  <X className="h-3 w-3" strokeWidth={1.7} />
                </button>
              </div>
            );
          })}

          {cookSessions.length < 4 && (
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="flex h-8 shrink-0 items-center gap-1 rounded-full border border-dashed border-[var(--border-soft)] px-3 text-xs font-semibold text-[var(--text-muted)] hover:border-[var(--misanga-blue)] hover:text-[var(--misanga-blue)]"
            >
              <Plus className="h-3 w-3" strokeWidth={1.8} />
              Add dish
            </button>
          )}
        </div>

        {/* Control Bar */}
        <div className="card-storybook mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setWakeLockOn((prev) => !prev)}
              className={`flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition ${
                wakeLockOn && wakeLockSupported
                  ? 'bg-[var(--herb-soft)] text-[var(--herb-green)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
              }`}
              title="Keep device screen awake while cooking"
            >
              {wakeLockOn ? (
                <Eye className="h-3.5 w-3.5" strokeWidth={1.7} />
              ) : (
                <EyeOff className="h-3.5 w-3.5" strokeWidth={1.7} />
              )}
              <span className="hidden sm:inline">
                {!wakeLockSupported
                  ? 'Wake lock N/A'
                  : wakeLockOn
                    ? wakeLockActive
                      ? 'Awake'
                      : 'Keep awake'
                    : 'Awake off'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setSessionViewMode(
                  activeRecipe.id,
                  activeSession.viewMode === 'focus' ? 'overview' : 'focus'
                )
              }
              className="flex h-8 items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)]"
            >
              {activeSession.viewMode === 'focus' ? (
                <>
                  <ListChecks className="h-3.5 w-3.5" strokeWidth={1.7} />
                  Overview
                </>
              ) : (
                <>
                  <Focus className="h-3.5 w-3.5" strokeWidth={1.7} />
                  Focus step
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                updateCookSession(activeRecipe.id, {
                  unitSystem: activeSession.unitSystem === 'imperial' ? 'metric' : 'imperial',
                })
              }
              className="flex h-8 items-center rounded-full border border-[var(--border-soft)] px-2.5 text-xs font-semibold text-[var(--text-secondary)]"
            >
              {activeSession.unitSystem === 'imperial' ? '°F / cups' : '°C / g'}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="hidden items-center gap-0.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-0.5 sm:flex">
              {[0.5, 1, 2].map((mult) => (
                <button
                  key={mult}
                  type="button"
                  onClick={() => updateCookSession(activeRecipe.id, { scaleMultiplier: mult })}
                  className={`h-7 rounded-full px-2.5 text-[11px] font-bold ${
                    Math.abs(activeSession.scaleMultiplier - mult) < 0.01
                      ? 'bg-[var(--misanga-blue)] text-[#FFFDFB]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {mult === 0.5 ? '½×' : `${mult}×`}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex h-8 items-center gap-1.5 rounded-full bg-[var(--misanga-sky)] px-3 text-xs font-bold text-[var(--misanga-blue)] transition hover:opacity-90"
            >
              <List className="h-3.5 w-3.5" strokeWidth={1.8} />
              Ingredients ({activeSession.checkedIngredientIds.length}/{activeRecipe.ingredients.length})
            </button>
          </div>
        </div>

        {/* Title & Progress Track */}
        <div className="mb-5">
          <div className="flex items-baseline justify-between gap-3">
            <Link
              href={`/recipes/${activeRecipe.id}`}
              className="font-serif truncate text-xl font-medium text-[var(--text-primary)] hover:text-[var(--misanga-blue)]"
            >
              {activeRecipe.title}
            </Link>
            <span className="shrink-0 text-xs font-bold text-[var(--herb-green)]">
              {completedCount}/{totalSteps} done · {scaledServings} servings
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--herb-green)] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Focus Step OR Overview */}
        {activeSession.viewMode === 'focus' && currentStep ? (
          <section
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className={`card-storybook rounded-3xl border-2 bg-[var(--bg-surface)] p-5 transition sm:p-7 ${
              isStepDone ? 'border-[var(--herb-green)]' : 'border-[var(--border-soft)]'
            }`}
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-[var(--misanga-sky)] px-3 py-1 text-xs font-bold text-[var(--misanga-blue)]">
                Step {safeIndex + 1} of {totalSteps}
              </span>
              <button
                type="button"
                onClick={() => handleStepToggle(currentStep.id)}
                className={`flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-bold transition ${
                  isStepDone
                    ? 'check-pop border-[var(--herb-green)] bg-[var(--herb-green)] text-[#FFFDFB]'
                    : 'border-[var(--border-soft)] text-[var(--text-secondary)] hover:border-[var(--herb-green)]'
                }`}
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2.1} />
                {isStepDone ? 'Done!' : 'Mark done'}
              </button>
            </div>

            <div className={`my-5 ${isStepDone ? 'opacity-60 line-through decoration-1' : ''}`}>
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

            {stepIngredients.length > 0 && (
              <div className="mb-5 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-3.5">
                <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--text-muted)]">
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
                            ? 'check-pop border-[var(--herb-green)]/45 bg-[var(--herb-soft)] text-[var(--herb-green)] line-through'
                            : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                        }`}
                      >
                        {fmt.amount && (
                          <strong className="font-extrabold text-[var(--misanga-blue)]">
                            {fmt.amount}
                          </strong>
                        )}
                        <span>{fmt.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {currentStep.tip && (
              <div className="mb-5 rounded-2xl bg-[var(--herb-soft)] px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-[var(--herb-green)] sm:text-[13px]">
                <span className="font-serif italic">Misanga&apos;s note: </span>
                {currentStep.tip}
              </div>
            )}

            {/* Refined Navigation (h-11 / 44px max) */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => goStep(safeIndex - 1)}
                disabled={safeIndex === 0}
                className="flex h-11 items-center justify-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-5 text-sm font-bold text-[var(--text-primary)] transition hover:border-[var(--misanga-blue-light)] disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.8} />
                Previous
              </button>

              {safeIndex < totalSteps - 1 ? (
                <button
                  type="button"
                  onClick={() => goStep(safeIndex + 1)}
                  className="flex h-11 items-center justify-center gap-1.5 rounded-full bg-[var(--accent-rose)] px-5 text-sm font-bold text-[var(--accent-rose-ink)] transition hover:bg-[var(--accent-rose-hover)]"
                >
                  Next step
                  <ChevronRight className="h-4 w-4" strokeWidth={1.8} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinishDish}
                  className="flex h-11 items-center justify-center gap-1.5 rounded-full bg-[var(--herb-green)] px-5 text-sm font-bold text-[#FFFDFB]"
                >
                  <Check className="h-4 w-4" strokeWidth={2} />
                  Finish Dish
                </button>
              )}
            </div>

            {isCompletedView && !celebrationOpen && (
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => setCelebrationOpen(true)}
                  className="text-xs font-bold text-[var(--misanga-blue)] hover:underline"
                >
                  View celebration card
                </button>
              </div>
            )}
          </section>
        ) : (
          <section className="space-y-2.5">
            {activeRecipe.steps.map((step, idx) => {
              const done = activeSession.completedStepIds.includes(step.id);
              return (
                <div
                  key={step.id}
                  onClick={() => handleStepToggle(step.id)}
                  className={`card-storybook flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 transition ${
                    done
                      ? 'border-[var(--herb-green)] bg-[var(--herb-soft)]/55'
                      : 'border-[var(--border-soft)] bg-[var(--bg-surface)]'
                  }`}
                >
                  <button
                    type="button"
                    aria-label={`Mark step ${idx + 1} ${done ? 'incomplete' : 'done'}`}
                    className={`font-serif flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs italic transition ${
                      done
                        ? 'check-pop bg-[var(--herb-green)] text-[#FFFDFB]'
                        : 'bg-[var(--misanga-sky)] text-[var(--misanga-blue)]'
                    }`}
                  >
                    {done ? <Check className="h-3.5 w-3.5" strokeWidth={2.2} /> : step.order}
                  </button>
                  <div className={`flex-1 ${done ? 'opacity-60 line-through' : ''}`}>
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
              className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--herb-green)] px-5 text-sm font-bold text-[#FFFDFB]"
            >
              <Check className="h-4 w-4" strokeWidth={2} />
              Finish Dish
            </button>
          </section>
        )}
      </div>

      {/* Joyful Storybook Dish-Completed Celebration Modal */}
      {celebrationOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#332521]/40 p-4 backdrop-blur-[2px]"
          onClick={() => setCelebrationOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Dish completed celebration"
            className="card-storybook animate-slide-up w-full max-w-md rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <CelebrationArtwork />

            <h2 className="font-serif mt-2 text-2xl font-medium text-[var(--text-primary)]">
              Bon Appétit!
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Another delicious dish complete — <span className="font-bold text-[var(--text-primary)]">{activeRecipe.title}</span>.
            </p>

            {/* Quick Star Rating Picker */}
            <div className="mt-4 flex items-center justify-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => updateRecipe(activeRecipe.id, { rating: star })}
                  className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-[var(--butter-soft)]"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    className={`h-6 w-6 ${
                      star <= activeRecipe.rating
                        ? 'check-pop fill-[var(--butter-honey)] text-[var(--butter-honey)]'
                        : 'text-[var(--border-soft)]'
                    }`}
                    strokeWidth={1.6}
                  />
                </button>
              ))}
            </div>

            {/* Quick Note Prompt */}
            <textarea
              rows={2}
              value={quickNote}
              onChange={(e) => {
                setQuickNote(e.target.value);
                updateRecipe(activeRecipe.id, { notes: e.target.value });
              }}
              placeholder="Jot down a quick note for next time..."
              className="mt-3 w-full resize-none rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-3 text-xs leading-relaxed text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--misanga-blue)]"
            />

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  logCookedToday(activeRecipe.id);
                  setCelebrationOpen(false);
                }}
                className="h-9 rounded-full bg-[var(--herb-green)] px-5 text-[13px] font-bold text-[#FFFDFB]"
              >
                Log Cooked Today
              </button>
              <button
                type="button"
                onClick={() => {
                  resetCookSession(activeRecipe.id);
                  setCelebrationOpen(false);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-soft)] px-4 text-[13px] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
                Cook Again
              </button>
              <Link
                href="/"
                onClick={() => setCelebrationOpen(false)}
                className="inline-flex h-9 items-center rounded-full border border-[var(--border-soft)] bg-[var(--misanga-sky)] px-4 text-[13px] font-bold text-[var(--misanga-blue)]"
              >
                Home
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Ingredients Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#332521]/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="animate-slide-up max-h-[82vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5 sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="font-serif text-lg font-medium text-[var(--text-primary)]">
                  Mise en place
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {scaledServings} servings ·{' '}
                  {activeSession.unitSystem === 'imperial' ? 'Imperial' : 'Metric'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)] text-[var(--text-muted)]"
                aria-label="Close ingredients drawer"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.6} />
              </button>
            </div>

            <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--border-soft)] pb-3">
              <div className="flex gap-1">
                {[0.5, 1, 2].map((mult) => (
                  <button
                    key={mult}
                    type="button"
                    onClick={() => updateCookSession(activeRecipe.id, { scaleMultiplier: mult })}
                    className={`h-8 rounded-full border px-3 text-xs font-bold ${
                      Math.abs(activeSession.scaleMultiplier - mult) < 0.01
                        ? 'border-[var(--misanga-blue)] bg-[var(--misanga-blue)] text-[#FFFDFB]'
                        : 'border-[var(--border-soft)] text-[var(--text-secondary)]'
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
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)]"
                  aria-label="Decrease servings"
                >
                  <Minus className="h-3 w-3" strokeWidth={1.8} />
                </button>
                <span className="min-w-[28px] text-center text-xs font-bold">{scaledServings}</span>
                <button
                  type="button"
                  onClick={() => {
                    const next = Math.round(activeRecipe.servings * activeSession.scaleMultiplier) + 1;
                    updateCookSession(activeRecipe.id, { scaleMultiplier: next / activeRecipe.servings });
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)]"
                  aria-label="Increase servings"
                >
                  <Plus className="h-3 w-3" strokeWidth={1.8} />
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
                      className="flex min-h-[42px] w-full items-center gap-3 py-2 text-left"
                    >
                      <span
                        className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border-2 ${
                          checked
                            ? 'check-pop border-[var(--herb-green)] bg-[var(--herb-green)] text-[#FFFDFB]'
                            : 'border-[var(--border-soft)]'
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" strokeWidth={2.4} />}
                      </span>
                      <span className={`text-sm ${checked ? 'opacity-50 line-through' : ''}`}>
                        {fmt.amount && (
                          <strong className="mr-1.5 font-extrabold text-[var(--misanga-blue)]">
                            {fmt.amount}
                          </strong>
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

      {/* Multi-Recipe Picker Modal */}
      {pickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#332521]/40 p-4 backdrop-blur-[2px]"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="animate-slide-up max-h-[80vh] w-full max-w-md overflow-y-auto rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif text-lg font-medium text-[var(--text-primary)]">
                Add another dish
              </h2>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)] text-[var(--text-muted)]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.6} />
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
                    className="flex w-full items-center gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-2 text-left hover:border-[var(--misanga-blue)]"
                  >
                    <img
                      src={recipe.imageUrl}
                      alt={recipe.title}
                      className="h-11 w-11 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <div className="font-serif truncate text-sm font-medium text-[var(--text-primary)]">
                        {recipe.title}
                      </div>
                      <div className="text-xs text-[var(--text-muted)]">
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

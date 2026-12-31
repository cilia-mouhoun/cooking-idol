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
  Volume2,
  VolumeX,
  X,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { formatScaledIngredientLine } from '@/lib/units';
import { matchStepIngredients } from '@/lib/parser/timeParser';
import { getStepEncouragement } from '@/lib/misanga';
import { StepText } from '@/components/StepText';
import { MisangaAvatar } from '@/components/MisangaAvatar';
import { MisangaCookBubble } from '@/components/MisangaCookBubble';
import { MisangaState } from '@/types/recipe';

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
    hasAlertingTimer,
    logCookedToday,
    updateRecipe,
  } = useApp();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [wakeLockOn, setWakeLockOn] = useState(true);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [wakeLockSupported, setWakeLockSupported] = useState(true);
  const [speaking, setSpeaking] = useState(false);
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

  // Cancel speech on unmount or step change
  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, []);

  useEffect(() => {
    return () => stopSpeech();
  }, [stopSpeech]);

  useEffect(() => {
    stopSpeech();
  }, [activeSession?.recipeId, activeSession?.currentStepIndex, stopSpeech]);

  const handleReadStepAloud = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      stopSpeech();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.94;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  // Empty state: no active recipe open yet
  if (!activeSession || !activeRecipe) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="card-idol flex flex-col items-center rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-6 py-12 text-center">
          <MisangaAvatar state="greeting" size="xl" className="mb-5" />
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Pick a recipe to start cooking
          </h1>
          <p className="mt-2 max-w-md text-sm text-[var(--text-muted)] sm:text-base">
            Cook Mode keeps your screen awake, enlarges text for messy-hands visibility, and lets you juggle multiple dishes in tabs.
          </p>

          <div className="mt-8 grid w-full max-w-2xl gap-3 sm:grid-cols-2">
            {recipes.slice(0, 4).map((recipe) => (
              <button
                key={recipe.id}
                type="button"
                onClick={() => openCookSession(recipe.id)}
                className="flex min-h-[72px] items-center gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-2.5 text-left transition hover:border-[var(--brand-pink)]"
              >
                <img
                  src={recipe.imageUrl}
                  alt={recipe.title}
                  className="h-14 w-14 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <div className="truncate text-sm font-extrabold text-[var(--text-primary)]">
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
            className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[var(--bg-subtle)] px-5 text-sm font-bold text-[var(--text-primary)]"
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

  const misangaState: MisangaState = hasAlertingTimer
    ? 'timer-alert'
    : isCompletedView || celebrating
      ? 'completed'
      : isStepDone
        ? 'cheering'
        : 'cooking';

  const misangaMessage = hasAlertingTimer
    ? 'Ding ding! One of your timers is done — check your stove!'
    : isCompletedView
      ? 'Bravo, Chef! Plate it up and take a victory bite!'
      : getStepEncouragement(safeIndex, totalSteps);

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

      <div className="mx-auto max-w-4xl px-3 py-4 sm:px-6 sm:py-6">
        {/* Multi-Recipe Cooking Tabs */}
        <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-1">
          {cookSessions.map((session) => {
            const rec = recipes.find((r) => r.id === session.recipeId);
            if (!rec) return null;
            const active = session.recipeId === activeRecipe.id;
            return (
              <div
                key={session.recipeId}
                className={`flex min-h-[48px] shrink-0 items-center rounded-2xl border pl-3 pr-1 transition ${
                  active
                    ? 'border-[var(--brand-pink)] bg-[var(--bg-subtle)] text-[var(--brand-pink)]'
                    : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveCookTab(session.recipeId)}
                  className="max-w-[160px] truncate py-2 text-xs font-extrabold sm:max-w-[200px] sm:text-sm"
                >
                  {rec.title}
                </button>
                <button
                  type="button"
                  onClick={() => closeCookSession(session.recipeId)}
                  className="ml-1 flex h-8 w-8 items-center justify-center rounded-xl hover:bg-black/10 dark:hover:bg-white/10"
                  aria-label={`Close ${rec.title} tab`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}

          {cookSessions.length < 4 && (
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="flex min-h-[48px] shrink-0 items-center gap-1 rounded-2xl border border-dashed border-[var(--border-soft)] px-3.5 text-xs font-extrabold text-[var(--text-muted)] hover:border-[var(--brand-pink)] hover:text-[var(--brand-pink)]"
            >
              <Plus className="h-4 w-4" />
              Add Dish
            </button>
          )}
        </div>

        {/* Control Bar (Messy Knuckle Touch Targets) */}
        <div className="card-idol mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {/* Screen Wake Lock Toggle */}
            <button
              type="button"
              onClick={() => setWakeLockOn((prev) => !prev)}
              className={`flex min-h-[48px] items-center gap-2 rounded-xl px-3.5 text-xs font-extrabold transition ${
                wakeLockOn && wakeLockSupported
                  ? 'bg-[var(--herb-soft)] text-[var(--herb-green)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
              }`}
              title="Keep device screen awake while cooking"
            >
              {wakeLockOn ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              <span className="hidden sm:inline">
                {!wakeLockSupported
                  ? 'Wake Lock N/A'
                  : wakeLockOn
                    ? wakeLockActive
                      ? 'Screen Awake'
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
              className="flex min-h-[48px] items-center gap-2 rounded-xl bg-[var(--bg-subtle)] px-3.5 text-xs font-extrabold text-[var(--text-primary)]"
            >
              {activeSession.viewMode === 'focus' ? (
                <>
                  <ListChecks className="h-4 w-4" />
                  Overview
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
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
              className="flex min-h-[48px] items-center rounded-xl border border-[var(--border-soft)] px-3.5 text-xs font-extrabold text-[var(--text-primary)]"
            >
              {activeSession.unitSystem === 'imperial' ? '°F / cups' : '°C / g'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Inline quick scale */}
            <div className="hidden items-center gap-1 rounded-xl bg-[var(--bg-subtle)] p-1 sm:flex">
              {[0.5, 1, 2].map((mult) => (
                <button
                  key={mult}
                  type="button"
                  onClick={() => updateCookSession(activeRecipe.id, { scaleMultiplier: mult })}
                  className={`min-h-[38px] rounded-lg px-2.5 text-xs font-extrabold ${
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
              className="flex min-h-[52px] items-center gap-2 rounded-xl bg-[var(--misanga-sky)] px-4 text-xs font-extrabold text-[var(--misanga-blue)] transition hover:opacity-90"
            >
              <List className="h-4 w-4" />
              Ingredients ({activeSession.checkedIngredientIds.length}/{activeRecipe.ingredients.length})
            </button>
          </div>
        </div>

        {/* Recipe Heading & Progress Track */}
        <div className="mb-5">
          <div className="flex items-baseline justify-between gap-3">
            <Link
              href={`/recipes/${activeRecipe.id}`}
              className="truncate text-lg font-extrabold tracking-tight text-[var(--text-primary)] hover:text-[var(--brand-pink)] sm:text-xl"
            >
              {activeRecipe.title}
            </Link>
            <span className="shrink-0 text-xs font-extrabold text-[var(--herb-green)]">
              {completedCount}/{totalSteps} done · Serves {scaledServings}
            </span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--herb-green)] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Dish Completed Celebration View */}
        {isCompletedView ? (
          <section className="card-idol rounded-3xl border-2 border-[var(--herb-green)] bg-[var(--bg-surface)] p-6 text-center sm:p-10">
            <MisangaAvatar state="completed" size="xl" className="mx-auto mb-4" />
            <h2 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
              Bravo, Chef!
            </h2>
            <p className="mt-2 text-base font-medium text-[var(--text-secondary)]">
              You finished <strong>{activeRecipe.title}</strong>. Plate it up and enjoy!
            </p>

            <div className="mt-6 flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => updateRecipe(activeRecipe.id, { rating: star })}
                  className="flex h-12 w-12 items-center justify-center rounded-xl hover:bg-[var(--butter-soft)]"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    className={`h-8 w-8 ${
                      star <= activeRecipe.rating
                        ? 'fill-[var(--butter-star)] text-[var(--butter-star)]'
                        : 'text-[var(--border-soft)]'
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => logCookedToday(activeRecipe.id)}
                className="min-h-[56px] rounded-2xl bg-[var(--herb-green)] px-6 text-base font-extrabold text-white shadow-sm"
              >
                Log Cooked Today
              </button>
              <button
                type="button"
                onClick={() => resetCookSession(activeRecipe.id)}
                className="inline-flex min-h-[56px] items-center gap-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-5 text-sm font-extrabold text-[var(--text-primary)]"
              >
                <RotateCcw className="h-4 w-4" />
                Cook Again
              </button>
            </div>
          </section>
        ) : activeSession.viewMode === 'focus' && currentStep ? (
          /* Focused Single-Step Card (WCAG AAA, Swipeable, Oversized Controls) */
          <section
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className={`card-idol rounded-3xl border-2 bg-[var(--bg-surface)] p-5 transition sm:p-8 ${
              isStepDone ? 'border-[var(--herb-green)]' : 'border-[var(--border-soft)]'
            }`}
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-12 min-w-[48px] items-center justify-center rounded-2xl bg-[var(--brand-pink)] px-3 text-lg font-extrabold text-[var(--brand-pink-ink)]">
                  Step {safeIndex + 1} / {totalSteps}
                </span>
                <button
                  type="button"
                  onClick={() => toggleSessionStep(activeRecipe.id, currentStep.id)}
                  className={`flex min-h-[56px] items-center gap-2 rounded-2xl border-2 px-4 text-sm font-extrabold transition ${
                    isStepDone
                      ? 'border-[var(--herb-green)] bg-[var(--herb-green)] text-white'
                      : 'border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-primary)]'
                  }`}
                >
                  <Check className="h-5 w-5" />
                  {isStepDone ? 'Done!' : 'Mark Done'}
                </button>
              </div>

              {/* 1-Tap Hands-Free Readout */}
              <button
                type="button"
                onClick={() => handleReadStepAloud(currentStep.instruction)}
                className={`flex min-h-[56px] items-center gap-2 rounded-2xl border-2 px-4 text-sm font-extrabold transition ${
                  speaking
                    ? 'border-[var(--brand-pink)] bg-[var(--bg-subtle)] text-[var(--brand-pink)]'
                    : 'border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-primary)]'
                }`}
                aria-label={speaking ? 'Stop reading step aloud' : 'Read step aloud'}
              >
                {speaking ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                <span>{speaking ? 'Stop' : 'Read Aloud'}</span>
              </button>
            </div>

            {/* Large High-Contrast Instruction */}
            <div className={`my-6 ${isStepDone ? 'opacity-70 line-through decoration-2' : ''}`}>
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
              <div className="mb-6 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-4">
                <div className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                  For this step
                </div>
                <div className="flex flex-wrap gap-2">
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
                        className={`flex min-h-[46px] items-center gap-2 rounded-xl border px-3.5 text-sm font-bold transition ${
                          checked
                            ? 'border-[var(--herb-green)]/50 bg-[var(--herb-soft)] text-[var(--herb-green)] line-through'
                            : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                        }`}
                      >
                        {fmt.amount && <strong className="font-extrabold text-[var(--brand-pink)]">{fmt.amount}</strong>}
                        <span>{fmt.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {currentStep.tip && (
              <div className="mb-6 rounded-2xl bg-[var(--herb-soft)] p-4 text-sm font-semibold text-[var(--herb-green)]">
                <strong>Chef Tip:</strong> {currentStep.tip}
              </div>
            )}

            {/* Oversized Prev / Next Navigation (min 56px height) */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => goStep(safeIndex - 1)}
                disabled={safeIndex === 0}
                className="flex min-h-[64px] items-center justify-center gap-2 rounded-2xl border-2 border-[var(--border-soft)] bg-[var(--bg-surface)] text-base font-extrabold text-[var(--text-primary)] transition disabled:opacity-40"
              >
                <ChevronLeft className="h-6 w-6" />
                Prev Step
              </button>

              {safeIndex < totalSteps - 1 ? (
                <button
                  type="button"
                  onClick={() => goStep(safeIndex + 1)}
                  className="flex min-h-[64px] items-center justify-center gap-2 rounded-2xl bg-[var(--brand-pink)] text-base font-extrabold text-[var(--brand-pink-ink)] shadow-sm transition hover:bg-[var(--brand-pink-hover)]"
                >
                  Next Step
                  <ChevronRight className="h-6 w-6" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinishDish}
                  className="flex min-h-[64px] items-center justify-center gap-2 rounded-2xl bg-[var(--herb-green)] text-base font-extrabold text-white shadow-sm"
                >
                  <Check className="h-6 w-6" />
                  Finish Dish!
                </button>
              )}
            </div>

            <p className="mt-4 text-center text-xs font-semibold text-[var(--text-muted)]">
              Tip: Swipe left or right anywhere on this card to switch steps
            </p>
          </section>
        ) : (
          /* Overview Checklist View */
          <section className="space-y-3">
            {activeRecipe.steps.map((step, idx) => {
              const done = activeSession.completedStepIds.includes(step.id);
              return (
                <div
                  key={step.id}
                  onClick={() => toggleSessionStep(activeRecipe.id, step.id)}
                  className={`card-idol flex cursor-pointer gap-4 rounded-2xl border-2 p-4 transition sm:p-5 ${
                    done
                      ? 'border-[var(--herb-green)] bg-[var(--herb-soft)]/55'
                      : 'border-[var(--border-soft)] bg-[var(--bg-surface)]'
                  }`}
                >
                  <button
                    type="button"
                    aria-label={`Mark step ${idx + 1} ${done ? 'incomplete' : 'done'}`}
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-base font-extrabold transition ${
                      done
                        ? 'bg-[var(--herb-green)] text-white'
                        : 'bg-[var(--bg-subtle)] text-[var(--brand-pink)]'
                    }`}
                  >
                    {done ? <Check className="h-6 w-6" /> : step.order}
                  </button>
                  <div className={`flex-1 ${done ? 'opacity-70 line-through' : ''}`}>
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
              className="mt-4 flex min-h-[60px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--herb-green)] text-base font-extrabold text-white shadow-md"
            >
              <Check className="h-5 w-5" />
              Complete Dish!
            </button>
          </section>
        )}
      </div>

      {/* Collapsible Floating Misanga Companion Bubble */}
      <MisangaCookBubble
        state={misangaState}
        message={misangaMessage}
        stepTip={currentStep?.tip}
      />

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
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-[var(--text-primary)]">Mise en Place</h2>
                <p className="text-xs font-semibold text-[var(--text-muted)]">
                  Scaled for {scaledServings} servings ·{' '}
                  {activeSession.unitSystem === 'imperial' ? 'Imperial' : 'Metric'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                aria-label="Close ingredients drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Serving Scaler inside drawer */}
            <div className="mb-4 flex items-center justify-between gap-2 rounded-2xl bg-[var(--bg-canvas)] p-2">
              <div className="flex gap-1.5">
                {[0.5, 1, 2].map((mult) => (
                  <button
                    key={mult}
                    type="button"
                    onClick={() => updateCookSession(activeRecipe.id, { scaleMultiplier: mult })}
                    className={`min-h-[42px] rounded-xl px-3.5 text-xs font-extrabold ${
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
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)]"
                  aria-label="Decrease servings"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[36px] text-center text-sm font-extrabold">{scaledServings}</span>
                <button
                  type="button"
                  onClick={() => {
                    const next = Math.round(activeRecipe.servings * activeSession.scaleMultiplier) + 1;
                    updateCookSession(activeRecipe.id, { scaleMultiplier: next / activeRecipe.servings });
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)]"
                  aria-label="Increase servings"
                >
                  <Plus className="h-4 w-4" />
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
                      className="flex min-h-[56px] w-full items-center gap-3.5 py-2.5 text-left"
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 ${
                          checked
                            ? 'border-[var(--herb-green)] bg-[var(--herb-green)] text-white'
                            : 'border-[var(--border-soft)]'
                        }`}
                      >
                        {checked && <Check className="h-4 w-4" />}
                      </span>
                      <span className={`text-base ${checked ? 'opacity-50 line-through' : ''}`}>
                        {fmt.amount && (
                          <strong className="mr-1.5 font-extrabold text-[var(--brand-pink)]">{fmt.amount}</strong>
                        )}
                        <span className="font-semibold">{fmt.name}</span>
                        {fmt.prepNote && (
                          <span className="text-sm text-[var(--text-muted)]">, {fmt.prepNote}</span>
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
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[var(--text-primary)]">Open Another Recipe Tab</h2>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-subtle)]"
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
                    className="flex min-h-[64px] w-full items-center gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-2 text-left hover:border-[var(--brand-pink)]"
                  >
                    <img
                      src={recipe.imageUrl}
                      alt={recipe.title}
                      className="h-12 w-12 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-extrabold text-[var(--text-primary)]">
                        {recipe.title}
                      </div>
                      <div className="text-xs font-semibold text-[var(--text-muted)]">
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

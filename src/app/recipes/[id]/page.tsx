'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Check,
  Edit3,
  ExternalLink,
  Flame,
  Heart,
  Minus,
  Plus,
  ShoppingBasket,
  Star,
  Trash2,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { formatScaledIngredientLine } from '@/lib/units';
import { StepText } from '@/components/StepText';
import { MisangaAvatar } from '@/components/MisangaAvatar';

export default function RecipeDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    getRecipeById,
    unitSystem,
    setUnitSystem,
    addIngredientsToGroceries,
    openCookSession,
    updateRecipe,
    deleteRecipe,
    toggleFavorite,
    logCookedToday,
    startTimer,
  } = useApp();

  const recipe = getRecipeById(params.id);

  const [scaleMultiplier, setScaleMultiplier] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [notesDraft, setNotesDraft] = useState('');

  useEffect(() => {
    if (recipe) {
      setNotesDraft(recipe.notes);
    }
  }, [recipe?.id, recipe]);

  const scaledServings = useMemo(() => {
    if (!recipe) return 0;
    const raw = recipe.servings * scaleMultiplier;
    return Number.isInteger(raw) ? raw : Math.round(raw * 10) / 10;
  }, [recipe, scaleMultiplier]);

  if (!recipe) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-6 py-20 text-center">
        <MisangaAvatar state="empty" size="xl" className="mb-4" />
        <h1 className="font-serif text-2xl font-medium text-[var(--text-primary)]">
          Recipe not found
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          This recipe may have been removed or hasn&apos;t been saved on this device yet.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-4 text-[13px] font-medium tracking-wide text-[var(--accent-ink)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          Back to recipes
        </Link>
      </div>
    );
  }

  const totalMinutes = recipe.prepMinutes + recipe.cookMinutes;
  const fav = Boolean(recipe.isFavorite);

  const toggleSelectIngredient = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleExportToGroceries = (onlySelected: boolean) => {
    const target = onlySelected
      ? recipe.ingredients.filter((ing) => selectedIds.includes(ing.id))
      : recipe.ingredients;
    if (target.length === 0) return;
    addIngredientsToGroceries(
      target.map((ingredient) => ({ ingredient, recipeTitle: recipe.title })),
      { scale: scaleMultiplier, unitSystem }
    );
    if (onlySelected) setSelectedIds([]);
  };

  const handleStartCook = () => {
    openCookSession(recipe.id, { scaleMultiplier, unitSystem });
    router.push('/cook');
  };

  const handleServingStep = (delta: number) => {
    const nextServings = Math.max(1, Math.round(recipe.servings * scaleMultiplier) + delta);
    setScaleMultiplier(nextServings / recipe.servings);
  };

  const handleDelete = () => {
    if (window.confirm(`Delete "${recipe.title}"? This cannot be undone.`)) {
      deleteRecipe(recipe.id);
      router.push('/');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-5 py-6 sm:px-8 sm:py-9">
      {/* Delicate Top Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex h-8 items-center gap-1.5 rounded-full px-2 text-[13px] font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          Recipes
        </Link>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleFavorite(recipe.id)}
            aria-label={fav ? 'Remove from favorites' : 'Save to favorites'}
            className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
              fav
                ? 'border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 ${fav ? 'fill-[var(--accent-primary)]' : ''}`}
              strokeWidth={1.5}
            />
          </button>
          <Link
            href={`/add?edit=${recipe.id}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
          >
            <Edit3 className="h-3 w-3" strokeWidth={1.5} />
            Edit
          </Link>
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-muted)] transition hover:border-[var(--clay-alert)] hover:text-[var(--clay-alert)]"
            aria-label="Delete recipe"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Editorial Hero */}
      <section className="card-editorial mb-8 grid gap-7 overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 md:grid-cols-12 md:p-6">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[var(--bg-subtle)] md:col-span-6">
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-between gap-6 md:col-span-6 md:py-2">
          <div>
            <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
              {recipe.cuisine}
            </p>
            <h1 className="font-serif text-2xl font-medium leading-tight tracking-tight text-[var(--text-primary)] sm:text-[32px]">
              {recipe.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              {recipe.description}
            </p>

            {recipe.sourceUrl && (
              <a
                href={recipe.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] hover:underline"
              >
                Original source <ExternalLink className="h-3 w-3" strokeWidth={1.5} />
              </a>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[var(--border-soft)] pt-4 text-[13px] text-[var(--text-secondary)]">
              <span>{totalMinutes} min total</span>
              <span className="text-[var(--border-strong)]">·</span>
              <span>{recipe.prepMinutes} min prep</span>
              <span className="text-[var(--border-strong)]">·</span>
              <span>{scaledServings} servings</span>
            </div>

            <button
              type="button"
              onClick={handleStartCook}
              className="flex h-9 items-center justify-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 text-[13px] font-medium tracking-wide text-[var(--accent-ink)] transition hover:bg-[var(--accent-primary-hover)] active:scale-[0.99]"
            >
              <Flame className="h-3.5 w-3.5" strokeWidth={1.5} />
              Start cook mode
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Split */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Ingredients */}
        <section className="lg:col-span-5">
          <div className="card-editorial rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="font-serif text-xl font-medium text-[var(--text-primary)]">
                Ingredients
              </h2>
              <div className="inline-flex rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-0.5">
                <button
                  type="button"
                  onClick={() => setUnitSystem('imperial')}
                  className={`h-7 rounded-full px-2.5 text-[11px] font-medium transition ${
                    unitSystem === 'imperial'
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  Imperial
                </button>
                <button
                  type="button"
                  onClick={() => setUnitSystem('metric')}
                  className={`h-7 rounded-full px-2.5 text-[11px] font-medium transition ${
                    unitSystem === 'metric'
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  Metric
                </button>
              </div>
            </div>

            {/* Serving Scaler */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-soft)] pb-4">
              <div className="flex items-center gap-1">
                {[0.5, 1, 2].map((mult) => {
                  const active = Math.abs(scaleMultiplier - mult) < 0.01;
                  return (
                    <button
                      key={mult}
                      type="button"
                      onClick={() => setScaleMultiplier(mult)}
                      className={`h-8 rounded-full border px-2.5 text-xs font-medium transition ${
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                          : 'border-[var(--border-soft)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {mult === 0.5 ? '½×' : `${mult}×`}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleServingStep(-1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                  aria-label="Decrease servings"
                >
                  <Minus className="h-3 w-3" strokeWidth={1.5} />
                </button>
                <span className="min-w-[30px] text-center text-xs font-semibold text-[var(--text-primary)]">
                  {scaledServings}
                </span>
                <button
                  type="button"
                  onClick={() => handleServingStep(1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                  aria-label="Increase servings"
                >
                  <Plus className="h-3 w-3" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Ingredient Checklist */}
            <ul className="divide-y divide-[var(--border-soft)]">
              {recipe.ingredients.map((ing) => {
                const formatted = formatScaledIngredientLine(ing, scaleMultiplier, unitSystem);
                const checked = selectedIds.includes(ing.id);
                return (
                  <li key={ing.id}>
                    <button
                      type="button"
                      onClick={() => toggleSelectIngredient(ing.id)}
                      className="flex min-h-[40px] w-full items-start gap-2.5 py-2.5 text-left transition hover:bg-[var(--bg-canvas)]/60"
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border transition ${
                          checked
                            ? 'border-[var(--sage)] bg-[var(--sage)] text-[#FFFDFB]'
                            : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                        }`}
                      >
                        {checked && <Check className="h-2.5 w-2.5" strokeWidth={2.2} />}
                      </span>
                      <span className="flex-1 text-[13.5px] leading-snug">
                        {formatted.amount && (
                          <strong className="mr-1.5 font-semibold text-[var(--accent-primary)]">
                            {formatted.amount}
                          </strong>
                        )}
                        <span className="text-[var(--text-primary)]">{formatted.name}</span>
                        {formatted.prepNote && (
                          <span className="text-[var(--text-muted)]">, {formatted.prepNote}</span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleExportToGroceries(false)}
                className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--sage)] px-4 text-[13px] font-medium tracking-wide text-[#FFFDFB] transition hover:opacity-92"
              >
                <ShoppingBasket className="h-3.5 w-3.5" strokeWidth={1.5} />
                Add to groceries
              </button>
              {selectedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleExportToGroceries(true)}
                  className="flex h-9 items-center justify-center rounded-full border border-[var(--sage)]/40 bg-[var(--sage-soft)] px-3.5 text-xs font-medium text-[var(--sage)]"
                >
                  Selected ({selectedIds.length})
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Instructions & Journal Notes */}
        <section className="space-y-6 lg:col-span-7">
          <div className="card-editorial rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <div className="mb-5 flex items-baseline justify-between gap-2">
              <h2 className="font-serif text-xl font-medium text-[var(--text-primary)]">
                Method
              </h2>
              <span className="text-[11px] font-medium text-[var(--text-muted)]">
                Tap a time to start a timer
              </span>
            </div>

            <ol className="space-y-5">
              {recipe.steps.map((step) => (
                <li key={step.id} className="flex gap-4">
                  <span className="font-serif mt-0.5 w-5 shrink-0 text-sm italic text-[var(--accent-primary)]">
                    {String(step.order).padStart(2, '0')}
                  </span>
                  <div className="flex-1 space-y-2 border-b border-[var(--border-soft)] pb-5 last:border-0 last:pb-0">
                    <StepText
                      instruction={step.instruction}
                      unitSystem={unitSystem}
                      onStartTimer={(label, seconds) =>
                        startTimer({
                          label,
                          durationSeconds: seconds,
                          recipeId: recipe.id,
                          recipeTitle: recipe.title,
                        })
                      }
                    />
                    {step.tip && (
                      <p className="rounded-lg bg-[var(--sage-soft)] px-3 py-2 text-xs leading-relaxed text-[var(--sage)]">
                        <span className="font-serif italic">Note: </span>
                        {step.tip}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Quiet Chef Journal */}
          <div className="card-editorial rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-xl font-medium text-[var(--text-primary)]">
                  Kitchen Notes
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {recipe.lastCookedAt
                    ? `Made ${recipe.cookCount}× · Last ${new Date(recipe.lastCookedAt).toLocaleDateString()}`
                    : 'Not yet recorded'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => logCookedToday(recipe.id)}
                className="h-8 rounded-full border border-[var(--sage)]/35 bg-[var(--sage-soft)] px-3 text-xs font-medium text-[var(--sage)] transition hover:bg-[var(--sage)] hover:text-[#FFFDFB]"
              >
                Log cooked today
              </button>
            </div>

            <div className="mb-3 flex items-center gap-0.5">
              <span className="mr-2 text-xs font-medium text-[var(--text-muted)]">Rating</span>
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = star <= recipe.rating;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => updateRecipe(recipe.id, { rating: star })}
                    className="flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-[var(--honey-soft)]"
                    aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                  >
                    <Star
                      className={`h-4 w-4 ${
                        filled
                          ? 'fill-[var(--honey)] text-[var(--honey)]'
                          : 'text-[var(--border-strong)]'
                      }`}
                      strokeWidth={1.5}
                    />
                  </button>
                );
              })}
            </div>

            <textarea
              value={notesDraft}
              onChange={(e) => {
                setNotesDraft(e.target.value);
                updateRecipe(recipe.id, { notes: e.target.value });
              }}
              rows={3}
              placeholder="Personal adjustments, pairings, or notes for next time..."
              className="w-full resize-y rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)]"
            />
          </div>
        </section>
      </div>
    </div>
  );
}

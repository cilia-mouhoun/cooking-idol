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
import { splitRecipeIngredientsByPantry } from '@/lib/pantry';
import { StepText } from '@/components/StepText';
import { MisangaAvatar } from '@/components/MisangaAvatar';
import { SteamingPotDoodle } from '@/components/illustrations/KitchenDoodles';

export default function RecipeDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    getRecipeById,
    pantryItems,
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
  const [skipPantry, setSkipPantry] = useState(true);
  const [notesDraft, setNotesDraft] = useState('');

  useEffect(() => {
    if (recipe) {
      setNotesDraft(recipe.notes);
    }
  }, [recipe?.id, recipe]);

  const inStockPantry = useMemo(
    () => pantryItems.filter((item) => item.inStock),
    [pantryItems]
  );

  const pantrySplit = useMemo(() => {
    if (!recipe) {
      return { inPantry: [], missing: [], matchedIds: new Set<string>() };
    }
    return splitRecipeIngredientsByPantry(recipe.ingredients, inStockPantry);
  }, [recipe, inStockPantry]);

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
          className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent-rose)] px-4 text-[13px] font-bold text-[var(--accent-rose-ink)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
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
    if (onlySelected) {
      const target = recipe.ingredients.filter((ing) => selectedIds.includes(ing.id));
      if (target.length === 0) return;
      addIngredientsToGroceries(
        target.map((ingredient) => ({ ingredient, recipeTitle: recipe.title })),
        { scale: scaleMultiplier, unitSystem }
      );
      setSelectedIds([]);
      return;
    }

    const useSmartSkip =
      skipPantry && pantrySplit.inPantry.length > 0 && pantrySplit.missing.length > 0;
    const target = useSmartSkip ? pantrySplit.missing : recipe.ingredients;
    if (target.length === 0) return;

    addIngredientsToGroceries(
      target.map((ingredient) => ({ ingredient, recipeTitle: recipe.title })),
      {
        scale: scaleMultiplier,
        unitSystem,
        skippedPantryCount: useSmartSkip ? pantrySplit.inPantry.length : 0,
      }
    );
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
    <div className="mx-auto max-w-5xl px-4 py-5 sm:px-7 sm:py-8">
      {/* Top Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.7} />
          Recipes
        </Link>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleFavorite(recipe.id)}
            aria-label={fav ? 'Remove from favorites' : 'Save to favorites'}
            className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
              fav
                ? 'border-[var(--accent-rose)]/45 bg-[var(--accent-rose-soft)] text-[var(--accent-rose)]'
                : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-rose)]/50'
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 ${fav ? 'check-pop fill-[var(--accent-rose)]' : ''}`}
              strokeWidth={1.7}
            />
          </button>
          <Link
            href={`/add?edit=${recipe.id}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--misanga-blue-light)]"
          >
            <Edit3 className="h-3 w-3" strokeWidth={1.6} />
            Edit
          </Link>
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-muted)] transition hover:border-[var(--berry-alert)] hover:text-[var(--berry-alert)]"
            aria-label="Delete recipe"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>
        </div>
      </div>

      {/* Hero Card */}
      <section className="card-storybook mb-7 grid gap-6 overflow-hidden rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 md:grid-cols-12 md:p-6">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[var(--bg-subtle)] md:col-span-6">
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-between gap-5 md:col-span-6 md:py-1">
          <div>
            <span className="inline-block rounded-full bg-[var(--misanga-sky)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--misanga-blue)]">
              {recipe.cuisine}
            </span>
            <h1 className="font-serif mt-2.5 text-2xl font-medium leading-tight tracking-tight text-[var(--text-primary)] sm:text-[32px]">
              {recipe.title}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              {recipe.description}
            </p>

            {recipe.sourceUrl && (
              <a
                href={recipe.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--misanga-blue)] hover:underline"
              >
                Original source <ExternalLink className="h-3 w-3" strokeWidth={1.6} />
              </a>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--border-soft)] pt-3.5 text-[13px] font-semibold text-[var(--text-secondary)]">
              <span>{totalMinutes} min total</span>
              <span className="text-[var(--border-soft)]">·</span>
              <span>{recipe.prepMinutes} min prep</span>
              <span className="text-[var(--border-soft)]">·</span>
              <span>{scaledServings} servings</span>
            </div>

            <button
              type="button"
              onClick={handleStartCook}
              className="flex h-10 items-center justify-center gap-2 rounded-full bg-[var(--accent-rose)] px-6 text-[13.5px] font-bold text-[var(--accent-rose-ink)] shadow-xs transition hover:bg-[var(--accent-rose-hover)] active:scale-[0.98]"
            >
              <Flame className="h-4 w-4" strokeWidth={1.8} />
              Start cook mode
            </button>
          </div>
        </div>
      </section>

      {/* Content Split */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Ingredients */}
        <section className="lg:col-span-5">
          <div className="card-storybook rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="font-serif text-xl font-medium text-[var(--text-primary)]">
                Ingredients
              </h2>
              <div className="inline-flex rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-0.5">
                <button
                  type="button"
                  onClick={() => setUnitSystem('imperial')}
                  className={`h-7 rounded-full px-2.5 text-[11px] font-bold transition ${
                    unitSystem === 'imperial'
                      ? 'bg-[var(--misanga-sky)] text-[var(--misanga-blue)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  Imperial
                </button>
                <button
                  type="button"
                  onClick={() => setUnitSystem('metric')}
                  className={`h-7 rounded-full px-2.5 text-[11px] font-bold transition ${
                    unitSystem === 'metric'
                      ? 'bg-[var(--misanga-sky)] text-[var(--misanga-blue)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  Metric
                </button>
              </div>
            </div>

            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-soft)] pb-3.5">
              <div className="flex items-center gap-1">
                {[0.5, 1, 2].map((mult) => {
                  const active = Math.abs(scaleMultiplier - mult) < 0.01;
                  return (
                    <button
                      key={mult}
                      type="button"
                      onClick={() => setScaleMultiplier(mult)}
                      className={`h-8 rounded-full border px-2.5 text-xs font-bold transition ${
                        active
                          ? 'border-[var(--misanga-blue)] bg-[var(--misanga-blue)] text-[#FFFDFB]'
                          : 'border-[var(--border-soft)] text-[var(--text-secondary)] hover:border-[var(--misanga-blue-light)]'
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
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)] text-[var(--text-secondary)] hover:border-[var(--misanga-blue-light)]"
                  aria-label="Decrease servings"
                >
                  <Minus className="h-3 w-3" strokeWidth={1.8} />
                </button>
                <span className="min-w-[30px] text-center text-xs font-bold text-[var(--text-primary)]">
                  {scaledServings}
                </span>
                <button
                  type="button"
                  onClick={() => handleServingStep(1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)] text-[var(--text-secondary)] hover:border-[var(--misanga-blue-light)]"
                  aria-label="Increase servings"
                >
                  <Plus className="h-3 w-3" strokeWidth={1.8} />
                </button>
              </div>
            </div>

            <ul className="divide-y divide-[var(--border-soft)]">
              {recipe.ingredients.map((ing) => {
                const formatted = formatScaledIngredientLine(ing, scaleMultiplier, unitSystem);
                const checked = selectedIds.includes(ing.id);
                const inPantry = pantrySplit.matchedIds.has(ing.id);
                return (
                  <li key={ing.id}>
                    <button
                      type="button"
                      onClick={() => toggleSelectIngredient(ing.id)}
                      className="flex min-h-[42px] w-full items-start gap-2.5 py-2.5 text-left transition hover:bg-[var(--bg-canvas)]/70"
                    >
                      <span
                        className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border-2 transition ${
                          checked
                            ? 'check-pop border-[var(--herb-green)] bg-[var(--herb-green)] text-[#FFFDFB]'
                            : 'border-[var(--border-soft)] bg-[var(--bg-surface)]'
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" strokeWidth={2.5} />}
                      </span>
                      <span className="flex-1 text-[13.5px] leading-snug">
                        {formatted.amount && (
                          <strong className="mr-1.5 font-extrabold text-[var(--misanga-blue)]">
                            {formatted.amount}
                          </strong>
                        )}
                        <span className="font-semibold text-[var(--text-primary)]">
                          {formatted.name}
                        </span>
                        {formatted.prepNote && (
                          <span className="text-[var(--text-muted)]">, {formatted.prepNote}</span>
                        )}
                        {inPantry && (
                          <span className="ml-2 inline-flex items-center rounded-full bg-[var(--herb-soft)] px-2 py-0.5 text-[10.5px] font-bold text-[var(--herb-green)]">
                            In pantry
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {pantrySplit.inPantry.length > 0 && (
              <div className="mt-4 space-y-2 border-t border-[var(--border-soft)] pt-3.5">
                {pantrySplit.missing.length === 0 && skipPantry && (
                  <p className="rounded-xl bg-[var(--herb-soft)] px-3 py-2 text-xs font-semibold text-[var(--herb-green)]">
                    All ingredients are already in your pantry!
                  </p>
                )}
                <div className="flex items-center justify-between gap-2">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
                    <input
                      type="checkbox"
                      checked={skipPantry}
                      onChange={(e) => setSkipPantry(e.target.checked)}
                      className="h-3.5 w-3.5 rounded accent-[var(--herb-green)]"
                    />
                    <span>Skip pantry items ({pantrySplit.inPantry.length})</span>
                  </label>
                  <Link
                    href="/pantry"
                    className="text-[11.5px] font-bold text-[var(--misanga-blue)] hover:underline"
                  >
                    Manage
                  </Link>
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleExportToGroceries(false)}
                className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--herb-green)] px-4 text-[13px] font-bold text-[#FFFDFB] transition hover:opacity-92"
              >
                <ShoppingBasket className="h-3.5 w-3.5" strokeWidth={1.8} />
                {skipPantry && pantrySplit.inPantry.length > 0
                  ? pantrySplit.missing.length > 0
                    ? `Add missing (${pantrySplit.missing.length})`
                    : 'Add all anyway'
                  : 'Add to groceries'}
              </button>
              {selectedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleExportToGroceries(true)}
                  className="flex h-9 items-center justify-center rounded-full border border-[var(--herb-green)]/45 bg-[var(--herb-soft)] px-3.5 text-xs font-bold text-[var(--herb-green)]"
                >
                  Selected ({selectedIds.length})
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Instructions & Notes */}
        <section className="space-y-6 lg:col-span-7">
          <div className="card-storybook rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <SteamingPotDoodle />
                <h2 className="font-serif text-xl font-medium text-[var(--text-primary)]">
                  Method
                </h2>
              </div>
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                Tap a time to start a timer
              </span>
            </div>

            <ol className="space-y-5">
              {recipe.steps.map((step) => (
                <li key={step.id} className="flex gap-3.5">
                  <span className="font-serif flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--misanga-sky)] text-xs font-medium italic text-[var(--misanga-blue)]">
                    {step.order}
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
                      <p className="rounded-xl bg-[var(--herb-soft)] px-3 py-2 text-xs leading-relaxed text-[var(--herb-green)]">
                        <span className="font-serif italic">Misanga&apos;s note: </span>
                        {step.tip}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="card-storybook rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-xl font-medium text-[var(--text-primary)]">
                  Kitchen Notes
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {recipe.lastCookedAt
                    ? `Made ${recipe.cookCount}× · Last ${new Date(recipe.lastCookedAt).toLocaleDateString()}`
                    : 'Not yet logged — record it after cooking!'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => logCookedToday(recipe.id)}
                className="h-8 rounded-full bg-[var(--herb-soft)] px-3 text-xs font-bold text-[var(--herb-green)] transition hover:bg-[var(--herb-green)] hover:text-[#FFFDFB]"
              >
                + Cooked today
              </button>
            </div>

            <div className="mb-3 flex items-center gap-0.5">
              <span className="mr-2 text-xs font-semibold text-[var(--text-muted)]">Rating</span>
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = star <= recipe.rating;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => updateRecipe(recipe.id, { rating: star })}
                    className="flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-[var(--butter-soft)]"
                    aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                  >
                    <Star
                      className={`h-4.5 w-4.5 ${
                        filled
                          ? 'check-pop fill-[var(--butter-honey)] text-[var(--butter-honey)]'
                          : 'text-[var(--border-soft)]'
                      }`}
                      strokeWidth={1.6}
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
              className="w-full resize-y rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--misanga-blue)]"
            />
          </div>
        </section>
      </div>
    </div>
  );
}

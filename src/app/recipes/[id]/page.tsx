'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Check,
  ChefHat,
  Clock,
  Edit3,
  ExternalLink,
  Flame,
  Heart,
  Minus,
  Plus,
  ShoppingBasket,
  Star,
  Trash2,
  Users,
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
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          Recipe not found
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          This recipe may have been deleted or hasn&apos;t been saved on this device yet.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--brand-pink)] px-4 text-sm font-semibold text-[var(--brand-pink-ink)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Recipes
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
    <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6 lg:px-8">
      {/* Top Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          All Recipes
        </Link>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleFavorite(recipe.id)}
            aria-label={fav ? 'Remove from favorites' : 'Save to favorites'}
            className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
              fav
                ? 'border-[var(--brand-pink)]/40 bg-[var(--bg-subtle)] text-[var(--brand-pink)]'
                : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--brand-pink)]/40'
            }`}
          >
            <Heart className={`h-4 w-4 ${fav ? 'fill-[var(--brand-pink)]' : ''}`} />
          </button>
          <Link
            href={`/add?edit=${recipe.id}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-pink)]/40"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit
          </Link>
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--strawberry-alert)] hover:text-[var(--strawberry-alert)]"
            aria-label="Delete recipe"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <section className="card-idol mb-6 grid gap-5 overflow-hidden rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 md:grid-cols-2 md:p-5">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[var(--bg-subtle)]">
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            className="h-full w-full object-cover"
          />
          <span className="font-display absolute top-2.5 left-2.5 rounded-full bg-[#3A2520]/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#FFF7FA] backdrop-blur-sm">
            {recipe.cuisine}
          </span>
        </div>

        <div className="flex flex-col justify-between gap-4">
          <div>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {recipe.tags.map((tag) => (
                <span
                  key={tag}
                  className="font-display rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]"
                >
                  {tag}
                </span>
              ))}
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              {recipe.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {recipe.description}
            </p>

            {recipe.sourceUrl && (
              <a
                href={recipe.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--misanga-blue)] hover:underline"
              >
                Original source <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-[var(--bg-canvas)] p-2.5 text-center">
                <div className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  <Clock className="h-3 w-3" /> Total
                </div>
                <div className="font-display mt-0.5 text-base font-bold text-[var(--text-primary)]">
                  {totalMinutes}m
                </div>
              </div>
              <div className="rounded-2xl bg-[var(--bg-canvas)] p-2.5 text-center">
                <div className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  <ChefHat className="h-3 w-3" /> Prep
                </div>
                <div className="font-display mt-0.5 text-base font-bold text-[var(--text-primary)]">
                  {recipe.prepMinutes}m
                </div>
              </div>
              <div className="rounded-2xl bg-[var(--bg-canvas)] p-2.5 text-center">
                <div className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  <Users className="h-3 w-3" /> Serves
                </div>
                <div className="font-display mt-0.5 text-base font-bold text-[var(--text-primary)]">
                  {scaledServings}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartCook}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-pink)] px-5 text-sm font-bold text-[var(--brand-pink-ink)] shadow-sm transition hover:bg-[var(--brand-pink-hover)] active:scale-[0.99]"
            >
              <Flame className="h-4 w-4" />
              Start Cook Mode
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Split */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Ingredients Column */}
        <section className="lg:col-span-5">
          <div className="card-idol rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 sm:p-5">
            <div className="mb-3.5 flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Ingredients
              </h2>
              <div className="inline-flex rounded-full bg-[var(--bg-subtle)] p-0.5">
                <button
                  type="button"
                  onClick={() => setUnitSystem('imperial')}
                  className={`font-display h-7 rounded-full px-3 text-xs font-semibold transition ${
                    unitSystem === 'imperial'
                      ? 'bg-[var(--bg-surface)] text-[var(--brand-pink)] shadow-sm'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  Imperial
                </button>
                <button
                  type="button"
                  onClick={() => setUnitSystem('metric')}
                  className={`font-display h-7 rounded-full px-3 text-xs font-semibold transition ${
                    unitSystem === 'metric'
                      ? 'bg-[var(--bg-surface)] text-[var(--brand-pink)] shadow-sm'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  Metric
                </button>
              </div>
            </div>

            {/* Serving Scaler */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--bg-canvas)] p-2">
              <div className="flex items-center gap-1">
                {[0.5, 1, 2].map((mult) => {
                  const active = Math.abs(scaleMultiplier - mult) < 0.01;
                  return (
                    <button
                      key={mult}
                      type="button"
                      onClick={() => setScaleMultiplier(mult)}
                      className={`font-display h-8 rounded-full px-2.5 text-xs font-semibold transition ${
                        active
                          ? 'bg-[var(--brand-pink)] text-[var(--brand-pink-ink)]'
                          : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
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
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                  aria-label="Decrease servings"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="font-display min-w-[34px] text-center text-sm font-bold text-[var(--text-primary)]">
                  {scaledServings}
                </span>
                <button
                  type="button"
                  onClick={() => handleServingStep(1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                  aria-label="Increase servings"
                >
                  <Plus className="h-3.5 w-3.5" />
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
                      className="flex min-h-[42px] w-full items-start gap-2.5 py-2.5 text-left transition hover:bg-[var(--bg-canvas)]/70"
                    >
                      <span
                        className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border transition ${
                          checked
                            ? 'border-[var(--herb-green)] bg-[var(--herb-green)] text-white'
                            : 'border-[var(--border-soft)] bg-[var(--bg-surface)]'
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" />}
                      </span>
                      <span className="flex-1 text-sm leading-snug">
                        {formatted.amount && (
                          <strong className="mr-1 font-extrabold text-[var(--brand-pink)]">
                            {formatted.amount}
                          </strong>
                        )}
                        <span className="font-semibold text-[var(--text-primary)]">
                          {formatted.name}
                        </span>
                        {formatted.prepNote && (
                          <span className="text-[var(--text-muted)]">, {formatted.prepNote}</span>
                        )}
                      </span>
                      <span className="font-display shrink-0 rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
                        {ing.aisle}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Send to Groceries */}
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleExportToGroceries(false)}
                className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--herb-green)] px-4 text-sm font-semibold text-white transition hover:opacity-95"
              >
                <ShoppingBasket className="h-4 w-4" />
                Send All to Groceries
              </button>
              {selectedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleExportToGroceries(true)}
                  className="flex h-9 items-center justify-center rounded-full border border-[var(--herb-green)] bg-[var(--herb-soft)] px-3.5 text-xs font-semibold text-[var(--herb-green)]"
                >
                  Send ({selectedIds.length})
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Steps & Chef Notes Column */}
        <section className="space-y-5 lg:col-span-7">
          <div className="card-idol rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Instructions
              </h2>
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                Tap any time pill to start a timer
              </span>
            </div>

            <ol className="space-y-4">
              {recipe.steps.map((step) => (
                <li key={step.id} className="flex gap-3">
                  <span className="font-display flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-xs font-bold text-[var(--brand-pink)]">
                    {step.order}
                  </span>
                  <div className="flex-1 space-y-1.5">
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
                      <div className="rounded-xl bg-[var(--herb-soft)] px-3 py-1.5 text-xs font-medium text-[var(--herb-green)]">
                        <strong>Tip:</strong> {step.tip}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Personal Chef Notes & Cook Log */}
          <div className="card-idol rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Chef Notes &amp; Log
                </h2>
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  {recipe.lastCookedAt
                    ? `Cooked ${recipe.cookCount}× · Last cooked ${new Date(recipe.lastCookedAt).toLocaleDateString()}`
                    : 'Not cooked yet — log it when you plate up!'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => logCookedToday(recipe.id)}
                className="font-display h-8 rounded-full bg-[var(--herb-soft)] px-3 text-xs font-semibold text-[var(--herb-green)] transition hover:bg-[var(--herb-green)] hover:text-white"
              >
                + Cooked Today
              </button>
            </div>

            {/* 1-5 Star Rating */}
            <div className="mb-3 flex items-center gap-1">
              <span className="mr-1.5 text-xs font-bold text-[var(--text-muted)]">Your rating:</span>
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
                      className={`h-5 w-5 ${
                        filled
                          ? 'fill-[var(--butter-star)] text-[var(--butter-star)]'
                          : 'text-[var(--border-soft)]'
                      }`}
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
              placeholder="Write your tweaks, substitutions, or serving ideas (auto-saves offline)..."
              className="w-full resize-y rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--brand-pink)]"
            />
          </div>
        </section>
      </div>
    </div>
  );
}

'use client';

import { FormEvent, Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  Link2,
  Loader2,
  PenLine,
  Save,
  Sparkles,
  Timer,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { parseIngredientLine } from '@/lib/parser/ingredientParser';
import { extractStepTimers } from '@/lib/parser/timeParser';
import { ImportedRecipeDraft } from '@/types/recipe';
import { MisangaAvatar } from '@/components/MisangaAvatar';

function AddRecipeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('edit');
  const { getRecipeById, addRecipe, updateRecipe } = useApp();

  const existingRecipe = editId ? getRecipeById(editId) : undefined;

  const [tab, setTab] = useState<'url' | 'manual'>(editId ? 'manual' : 'url');
  const [urlInput, setUrlInput] = useState('');
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [prepMinutes, setPrepMinutes] = useState(10);
  const [cookMinutes, setCookMinutes] = useState(20);
  const [servings, setServings] = useState(4);
  const [cuisine, setCuisine] = useState('Home Cooked');
  const [tagsText, setTagsText] = useState('Dinner, Homemade');
  const [ingredientsText, setIngredientsText] = useState('');
  const [stepsText, setStepsText] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');

  useEffect(() => {
    if (existingRecipe) {
      setTab('manual');
      setTitle(existingRecipe.title);
      setDescription(existingRecipe.description);
      setImageUrl(existingRecipe.imageUrl);
      setPrepMinutes(existingRecipe.prepMinutes);
      setCookMinutes(existingRecipe.cookMinutes);
      setServings(existingRecipe.servings);
      setCuisine(existingRecipe.cuisine);
      setTagsText(existingRecipe.tags.join(', '));
      setIngredientsText(existingRecipe.ingredients.map((i) => i.raw).join('\n'));
      setStepsText(existingRecipe.steps.map((s) => s.instruction).join('\n'));
      setSourceUrl(existingRecipe.sourceUrl ?? '');
    }
  }, [existingRecipe]);

  const parsedIngredientsPreview = useMemo(() => {
    return ingredientsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, idx) => parseIngredientLine(line, `prev-ing-${idx}`));
  }, [ingredientsText]);

  const parsedStepsPreview = useMemo(() => {
    return stepsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((instruction, idx) => ({
        id: `prev-s-${idx}`,
        order: idx + 1,
        instruction,
        timers: extractStepTimers(instruction),
      }));
  }, [stepsText]);

  const handleImportUrl = async (e: FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setImporting(true);
    setImportError(null);

    try {
      const res = await fetch('/api/import-recipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlInput.trim() }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        recipe?: ImportedRecipeDraft;
        error?: string;
      };

      if (!data.ok || !data.recipe) {
        setImportError(
          data.error ?? 'Could not import automatically. Try pasting the recipe below.'
        );
        return;
      }

      const d = data.recipe;
      setTitle(d.title);
      setDescription(d.description);
      setImageUrl(d.imageUrl);
      setPrepMinutes(d.prepMinutes);
      setCookMinutes(d.cookMinutes);
      setServings(d.servings);
      setCuisine(d.cuisine);
      setTagsText(d.tags.join(', '));
      setIngredientsText(d.ingredients.map((i) => i.raw).join('\n'));
      setStepsText(d.steps.map((s) => s.instruction).join('\n'));
      setSourceUrl(d.sourceUrl);
      setTab('manual');
    } catch {
      setImportError('Network error while contacting the recipe importer. Use Quick Paste instead!');
    } finally {
      setImporting(false);
    }
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || parsedIngredientsPreview.length === 0 || parsedStepsPreview.length === 0) {
      return;
    }

    const tags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title: title.trim(),
      description:
        description.trim() || `Delicious homemade ${title.trim().toLowerCase()}.`,
      imageUrl: imageUrl.trim() || '/recipes/tuscan-chicken.jpg',
      prepMinutes: Math.max(0, Number(prepMinutes) || 0),
      cookMinutes: Math.max(0, Number(cookMinutes) || 0),
      servings: Math.max(1, Number(servings) || 4),
      cuisine: cuisine.trim() || 'Home Cooked',
      tags: tags.length > 0 ? tags : ['Homemade'],
      ingredients: parsedIngredientsPreview.map((ing, idx) => ({
        ...ing,
        id: `ing-${Date.now()}-${idx}`,
      })),
      steps: parsedStepsPreview.map((step, idx) => ({
        id: `step-${Date.now()}-${idx}`,
        order: idx + 1,
        instruction: step.instruction,
      })),
      sourceUrl: sourceUrl.trim() || undefined,
      notes: existingRecipe?.notes ?? '',
      rating: existingRecipe?.rating ?? 0,
    };

    if (existingRecipe) {
      updateRecipe(existingRecipe.id, payload);
      router.push(`/recipes/${existingRecipe.id}`);
    } else {
      const created = addRecipe(payload);
      router.push(`/recipes/${created.id}`);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          {existingRecipe ? 'Edit Recipe' : 'Import or Add Recipe'}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Zero blog bloat. Pull structured ingredients straight from any URL or paste them quickly.
        </p>
      </header>

      {!existingRecipe && (
        <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl bg-[var(--bg-subtle)] p-1.5">
          <button
            type="button"
            onClick={() => setTab('url')}
            className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl text-sm font-extrabold transition ${
              tab === 'url'
                ? 'bg-[var(--bg-surface)] text-[var(--brand-pink)] shadow-sm'
                : 'text-[var(--text-muted)]'
            }`}
          >
            <Link2 className="h-4 w-4" />
            Import from URL
          </button>
          <button
            type="button"
            onClick={() => setTab('manual')}
            className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl text-sm font-extrabold transition ${
              tab === 'manual'
                ? 'bg-[var(--bg-surface)] text-[var(--brand-pink)] shadow-sm'
                : 'text-[var(--text-muted)]'
            }`}
          >
            <PenLine className="h-4 w-4" />
            Manual / Quick Paste
          </button>
        </div>
      )}

      {tab === 'url' ? (
        <section className="card-idol rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6">
          <div className="mb-5 flex items-center gap-4">
            <MisangaAvatar state={importing ? 'cooking' : 'greeting'} size="md" />
            <div>
              <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                1-Tap Recipe Extractor
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Reads Schema.org JSON-LD directly, skips ads and life stories, and parses every ingredient into structured units.
              </p>
            </div>
          </div>

          <form onSubmit={handleImportUrl} className="space-y-4">
            <input
              type="url"
              required
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://www.example.com/recipes/garlic-pasta"
              className="h-14 w-full rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-4 text-sm font-medium text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--brand-pink)]"
            />

            <button
              type="submit"
              disabled={importing}
              className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--brand-pink)] px-6 text-base font-extrabold text-[var(--brand-pink-ink)] shadow-sm transition hover:bg-[var(--brand-pink-hover)] disabled:opacity-70"
            >
              {importing ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Misanga is reading the recipe...
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5" />
                  Extract Clean Recipe
                </>
              )}
            </button>
          </form>

          {importError && (
            <div className="mt-5 rounded-2xl border border-[var(--strawberry-alert)]/40 bg-[var(--strawberry-alert)]/10 p-4">
              <div className="flex items-start gap-2.5 text-sm font-semibold text-[var(--strawberry-alert)]">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <div className="space-y-2">
                  <p>{importError}</p>
                  <button
                    type="button"
                    onClick={() => setTab('manual')}
                    className="rounded-xl bg-[var(--strawberry-alert)] px-3.5 py-2 text-xs font-extrabold text-white"
                  >
                    Switch to Quick Paste →
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      ) : (
        <form onSubmit={handleSave} className="card-idol space-y-5 rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                Recipe Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Weeknight Garlic Butter Shrimp"
                className="h-12 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--brand-pink)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                Short Description
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="A bright, zesty skillet dinner ready in 15 minutes."
                className="h-12 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-pink)]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                Prep (min)
              </label>
              <input
                type="number"
                min={0}
                value={prepMinutes}
                onChange={(e) => setPrepMinutes(Number(e.target.value))}
                className="h-12 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--brand-pink)]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                Cook (min)
              </label>
              <input
                type="number"
                min={0}
                value={cookMinutes}
                onChange={(e) => setCookMinutes(Number(e.target.value))}
                className="h-12 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--brand-pink)]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                Servings
              </label>
              <input
                type="number"
                min={1}
                value={servings}
                onChange={(e) => setServings(Number(e.target.value))}
                className="h-12 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--brand-pink)]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                Cuisine
              </label>
              <input
                type="text"
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="h-12 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--brand-pink)]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Dinner, Quick, Vegetarian"
                className="h-12 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-pink)]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                Photo URL (optional)
              </label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/recipes/tuscan-chicken.jpg"
                className="h-12 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-pink)]"
              />
            </div>
          </div>

          {/* Ingredients Multi-Line Paste */}
          <div>
            <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              Ingredients (one per line) *
            </label>
            <textarea
              required
              rows={6}
              value={ingredientsText}
              onChange={(e) => setIngredientsText(e.target.value)}
              placeholder={'1 lb chicken breast, diced\n2 tbsp olive oil\n3 cloves garlic, minced\n1 yellow onion'}
              className="w-full rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed text-[var(--text-primary)] outline-none focus:border-[var(--brand-pink)]"
            />
            {parsedIngredientsPreview.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {parsedIngredientsPreview.slice(0, 8).map((ing) => (
                  <span
                    key={ing.id}
                    className="rounded-lg bg-[var(--herb-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--herb-green)]"
                  >
                    {ing.quantity ?? ''} {ing.unit ?? ''} {ing.canonicalName} · {ing.aisle}
                  </span>
                ))}
                {parsedIngredientsPreview.length > 8 && (
                  <span className="text-[11px] font-bold text-[var(--text-muted)]">
                    +{parsedIngredientsPreview.length - 8} more
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Steps Multi-Line Paste */}
          <div>
            <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              Steps (one per line — timers auto-detect!) *
            </label>
            <textarea
              required
              rows={6}
              value={stepsText}
              onChange={(e) => setStepsText(e.target.value)}
              placeholder={'Heat 2 tbsp olive oil over medium heat.\nSauté onion for 4 minutes until soft.\nSimmer sauce for 15 minutes until glossy.'}
              className="w-full rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed text-[var(--text-primary)] outline-none focus:border-[var(--brand-pink)]"
            />
            {parsedStepsPreview.some((s) => s.timers.length > 0) && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {parsedStepsPreview.flatMap((s) =>
                  s.timers.map((t) => (
                    <span
                      key={`${s.id}-${t.id}`}
                      className="inline-flex items-center gap-1 rounded-full bg-[var(--carrot-pop)]/15 px-2.5 py-0.5 text-[11px] font-bold text-[var(--carrot-pop)]"
                    >
                      <Timer className="h-3 w-3" />
                      {t.label} ({t.matchedText})
                    </span>
                  ))
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="flex min-h-[58px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--brand-pink)] px-6 text-base font-extrabold text-[var(--brand-pink-ink)] shadow-md transition hover:bg-[var(--brand-pink-hover)]"
          >
            <Save className="h-5 w-5" />
            {existingRecipe ? 'Save Changes' : 'Save Recipe Offline'}
          </button>
        </form>
      )}
    </div>
  );
}

export default function AddRecipePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex max-w-3xl items-center justify-center px-6 py-20 text-sm font-bold text-[var(--text-muted)]">
          Loading editor...
        </div>
      }
    >
      <AddRecipeContent />
    </Suspense>
  );
}

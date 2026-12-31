'use client';

import { ChangeEvent, DragEvent, FormEvent, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  Camera,
  ImagePlus,
  Link2,
  Loader2,
  PenLine,
  Save,
  Sparkles,
  Timer,
  Trash2,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { parseIngredientLine } from '@/lib/parser/ingredientParser';
import { extractStepTimers } from '@/lib/parser/timeParser';
import { compressImageFile } from '@/lib/storage/imageCompressor';
import { ImportedRecipeDraft } from '@/types/recipe';
import { MisangaAvatar } from '@/components/MisangaAvatar';

function AddRecipeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('edit');
  const { getRecipeById, addRecipe, updateRecipe } = useApp();

  const existingRecipe = editId ? getRecipeById(editId) : undefined;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [tab, setTab] = useState<'url' | 'manual'>(editId ? 'manual' : 'url');
  const [urlInput, setUrlInput] = useState('');
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [showUrlField, setShowUrlField] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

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

  const handlePhotoFile = async (file: File | undefined) => {
    if (!file) return;
    setCompressing(true);
    setPhotoError(null);
    try {
      const compressed = await compressImageFile(file, 900, 0.78);
      setImageUrl(compressed);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Could not process image.');
    } finally {
      setCompressing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    handlePhotoFile(e.target.files?.[0]);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    handlePhotoFile(e.dataTransfer.files?.[0]);
  };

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
      isFavorite: existingRecipe?.isFavorite ?? false,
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
    <div className="mx-auto max-w-3xl px-4 py-5 sm:px-6 lg:px-8">
      <header className="mb-5">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          {existingRecipe ? 'Edit Recipe' : 'Add or Import Recipe'}
        </h1>
        <p className="mt-0.5 text-sm text-[var(--text-muted)]">
          Zero blog bloat. Import from a URL or add your own recipe with a photo from your device.
        </p>
      </header>

      {!existingRecipe && (
        <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-full bg-[var(--bg-subtle)] p-1">
          <button
            type="button"
            onClick={() => setTab('url')}
            className={`font-display flex h-9 items-center justify-center gap-1.5 rounded-full text-sm font-semibold transition ${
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
            className={`font-display flex h-9 items-center justify-center gap-1.5 rounded-full text-sm font-semibold transition ${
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
        <section className="card-idol rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5">
          <div className="mb-4 flex items-center gap-3.5">
            <MisangaAvatar state={importing ? 'cooking' : 'greeting'} size="md" />
            <div>
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                1-Tap Recipe Extractor
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Reads Schema.org recipe data directly — skips ads and parses every ingredient cleanly.
              </p>
            </div>
          </div>

          <form onSubmit={handleImportUrl} className="space-y-3">
            <input
              type="url"
              required
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://www.example.com/recipes/garlic-pasta"
              className="h-10 w-full rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-4 text-sm font-medium text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--brand-pink)]"
            />

            <button
              type="submit"
              disabled={importing}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-pink)] px-5 text-sm font-semibold text-[var(--brand-pink-ink)] shadow-sm transition hover:bg-[var(--brand-pink-hover)] disabled:opacity-70"
            >
              {importing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Misanga is reading the recipe...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Extract Clean Recipe
                </>
              )}
            </button>
          </form>

          {importError && (
            <div className="mt-4 rounded-2xl border border-[var(--strawberry-alert)]/40 bg-[var(--strawberry-alert)]/10 p-3.5">
              <div className="flex items-start gap-2 text-xs font-semibold text-[var(--strawberry-alert)] sm:text-sm">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="space-y-2">
                  <p>{importError}</p>
                  <button
                    type="button"
                    onClick={() => setTab('manual')}
                    className="h-8 rounded-full bg-[var(--strawberry-alert)] px-3 text-xs font-bold text-white"
                  >
                    Switch to Quick Paste →
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      ) : (
        <form
          onSubmit={handleSave}
          className="card-idol space-y-4 rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 sm:p-6"
        >
          {/* Recipe Photo Upload from Device (IndexedDB + Canvas Compression) */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label className="font-display text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Recipe Photo
              </label>
              <button
                type="button"
                onClick={() => setShowUrlField((v) => !v)}
                className="text-xs font-semibold text-[var(--misanga-blue)] hover:underline"
              >
                {showUrlField ? 'Hide URL field' : 'Or paste an image URL'}
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={onFileChange}
              className="hidden"
              aria-label="Choose recipe photo from device"
            />

            {imageUrl ? (
              <div className="overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)]">
                <div className="relative aspect-[16/9] max-h-56 w-full overflow-hidden bg-[var(--bg-subtle)]">
                  <img
                    src={imageUrl}
                    alt="Recipe preview"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 p-2.5">
                  <span className="text-xs font-semibold text-[var(--herb-green)]">
                    {imageUrl.startsWith('data:image/')
                      ? 'Compressed & ready to save offline'
                      : 'Image attached'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-pink)]"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      Change Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--strawberry-alert)] hover:bg-[var(--strawberry-alert)]/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-7 text-center transition ${
                  dragging
                    ? 'border-[var(--brand-pink)] bg-[var(--bg-subtle)]'
                    : 'border-[var(--border-soft)] bg-[var(--bg-canvas)] hover:border-[var(--brand-pink-light)]'
                }`}
              >
                {compressing ? (
                  <div className="flex flex-col items-center gap-2 text-[var(--brand-pink)]">
                    <Loader2 className="h-6 w-6 animate-spin" />
                    <span className="font-display text-sm font-semibold">
                      Compressing photo nicely...
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--brand-pink)]">
                      <ImagePlus className="h-5 w-5" />
                    </div>
                    <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                      Choose Photo from Device
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      Tap to browse your camera roll or drag &amp; drop (auto-resized to save space)
                    </p>
                  </>
                )}
              </div>
            )}

            {photoError && (
              <p className="mt-1.5 text-xs font-semibold text-[var(--strawberry-alert)]">
                {photoError}
              </p>
            )}

            {showUrlField && (
              <input
                type="text"
                value={imageUrl.startsWith('data:image/') ? '' : imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/my-dish.jpg"
                className="mt-2 h-9 w-full rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--brand-pink)]"
              />
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="font-display mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Recipe Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Weeknight Garlic Butter Shrimp"
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--brand-pink)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="font-display mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Short Description
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="A bright, zesty skillet dinner ready in 15 minutes."
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-pink)]"
              />
            </div>

            <div>
              <label className="font-display mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Prep (min)
              </label>
              <input
                type="number"
                min={0}
                value={prepMinutes}
                onChange={(e) => setPrepMinutes(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--brand-pink)]"
              />
            </div>

            <div>
              <label className="font-display mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Cook (min)
              </label>
              <input
                type="number"
                min={0}
                value={cookMinutes}
                onChange={(e) => setCookMinutes(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--brand-pink)]"
              />
            </div>

            <div>
              <label className="font-display mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Servings
              </label>
              <input
                type="number"
                min={1}
                value={servings}
                onChange={(e) => setServings(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--brand-pink)]"
              />
            </div>

            <div>
              <label className="font-display mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Cuisine
              </label>
              <input
                type="text"
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--brand-pink)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="font-display mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Dinner, Quick, Vegetarian"
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-pink)]"
              />
            </div>
          </div>

          {/* Ingredients Multi-Line Paste */}
          <div>
            <label className="font-display mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Ingredients (one per line) *
            </label>
            <textarea
              required
              rows={5}
              value={ingredientsText}
              onChange={(e) => setIngredientsText(e.target.value)}
              placeholder={'1 lb chicken breast, diced\n2 tbsp olive oil\n3 cloves garlic, minced\n1 yellow onion'}
              className="w-full rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed text-[var(--text-primary)] outline-none focus:border-[var(--brand-pink)]"
            />
            {parsedIngredientsPreview.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {parsedIngredientsPreview.slice(0, 8).map((ing) => (
                  <span
                    key={ing.id}
                    className="font-display rounded-full bg-[var(--herb-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--herb-green)]"
                  >
                    {ing.quantity ?? ''} {ing.unit ?? ''} {ing.canonicalName} · {ing.aisle}
                  </span>
                ))}
                {parsedIngredientsPreview.length > 8 && (
                  <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                    +{parsedIngredientsPreview.length - 8} more
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Steps Multi-Line Paste */}
          <div>
            <label className="font-display mb-1 block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Steps (one per line — timers auto-detect!) *
            </label>
            <textarea
              required
              rows={5}
              value={stepsText}
              onChange={(e) => setStepsText(e.target.value)}
              placeholder={'Heat 2 tbsp olive oil over medium heat.\nSauté onion for 4 minutes until soft.\nSimmer sauce for 15 minutes until glossy.'}
              className="w-full rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed text-[var(--text-primary)] outline-none focus:border-[var(--brand-pink)]"
            />
            {parsedStepsPreview.some((s) => s.timers.length > 0) && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {parsedStepsPreview.flatMap((s) =>
                  s.timers.map((t) => (
                    <span
                      key={`${s.id}-${t.id}`}
                      className="font-display inline-flex items-center gap-1 rounded-full bg-[var(--carrot-pop)]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--carrot-pop)]"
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
            disabled={compressing}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-pink)] px-5 text-sm font-bold text-[var(--brand-pink-ink)] shadow-sm transition hover:bg-[var(--brand-pink-hover)] disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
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

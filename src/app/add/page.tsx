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
      setImportError('Network error while contacting the recipe importer. Use manual entry instead.');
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
      description: description.trim() || `Homemade ${title.trim().toLowerCase()}.`,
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
    <div className="mx-auto max-w-3xl px-4 py-5 sm:px-7 sm:py-8">
      <header className="mb-5 border-b border-[var(--border-soft)] pb-4">
        <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--misanga-blue)]">
          Cookbook Entry
        </span>
        <h1 className="font-serif text-3xl font-medium tracking-tight text-[var(--text-primary)]">
          {existingRecipe ? 'Edit recipe' : 'Add a recipe'}
        </h1>
      </header>

      {!existingRecipe && (
        <div className="mb-5 inline-flex rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] p-0.5">
          <button
            type="button"
            onClick={() => setTab('url')}
            className={`flex h-8 items-center gap-1.5 rounded-full px-4 text-xs font-bold transition ${
              tab === 'url'
                ? 'bg-[var(--misanga-blue)] text-[#FFFDFB]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Link2 className="h-3.5 w-3.5" strokeWidth={1.7} />
            From URL
          </button>
          <button
            type="button"
            onClick={() => setTab('manual')}
            className={`flex h-8 items-center gap-1.5 rounded-full px-4 text-xs font-bold transition ${
              tab === 'manual'
                ? 'bg-[var(--misanga-blue)] text-[#FFFDFB]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <PenLine className="h-3.5 w-3.5" strokeWidth={1.7} />
            Manual entry
          </button>
        </div>
      )}

      {tab === 'url' ? (
        <section className="card-storybook rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6">
          <div className="mb-5 flex items-center gap-4">
            <MisangaAvatar state={importing ? 'cooking' : 'greeting'} size="md" />
            <div>
              <h2 className="font-serif text-lg font-medium text-[var(--text-primary)]">
                Import from link
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Extracts clean structured ingredients and method without ads or clutter.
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
              className="h-10 w-full rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-4 text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--misanga-blue)]"
            />

            <button
              type="submit"
              disabled={importing}
              className="flex h-9 items-center justify-center gap-2 rounded-full bg-[var(--accent-rose)] px-5 text-[13px] font-bold text-[var(--accent-rose-ink)] transition hover:bg-[var(--accent-rose-hover)] disabled:opacity-65"
            >
              {importing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {importing ? 'Reading recipe...' : 'Extract recipe'}
            </button>
          </form>

          {importError && (
            <div className="mt-4 rounded-2xl border border-[var(--berry-alert)]/35 bg-[var(--accent-rose-soft)] p-3.5">
              <div className="flex items-start gap-2 text-xs font-semibold text-[var(--berry-alert)]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.7} />
                <div className="space-y-2">
                  <p>{importError}</p>
                  <button
                    type="button"
                    onClick={() => setTab('manual')}
                    className="h-8 rounded-full bg-[var(--berry-alert)] px-3 text-xs font-bold text-[#FFFDFB]"
                  >
                    Switch to manual entry
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      ) : (
        <form
          onSubmit={handleSave}
          className="card-storybook space-y-5 rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5 sm:p-6"
        >
          {/* Device Photo Upload (Canvas compression -> IndexedDB) */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                Photograph
              </label>
              <button
                type="button"
                onClick={() => setShowUrlField((v) => !v)}
                className="text-xs font-semibold text-[var(--misanga-blue)] hover:underline"
              >
                {showUrlField ? 'Hide URL' : 'Use image URL'}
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
                      ? 'Compressed & stored offline'
                      : 'Image attached'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--misanga-blue-light)]"
                    >
                      <Camera className="h-3 w-3" strokeWidth={1.7} />
                      Change Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--berry-alert)] hover:bg-[var(--accent-rose-soft)]"
                    >
                      <Trash2 className="h-3 w-3" strokeWidth={1.7} />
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
                className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-8 text-center transition ${
                  dragging
                    ? 'border-[var(--misanga-blue)] bg-[var(--misanga-sky)]'
                    : 'border-[var(--border-soft)] bg-[var(--bg-canvas)] hover:border-[var(--misanga-blue-light)]'
                }`}
              >
                {compressing ? (
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--misanga-blue)]">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Compressing photo...
                  </div>
                ) : (
                  <>
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--misanga-sky)] text-[var(--misanga-blue)]">
                      <ImagePlus className="h-5 w-5" strokeWidth={1.6} />
                    </div>
                    <p className="font-serif text-sm font-medium text-[var(--text-primary)]">
                      Choose Photo from Device
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      Gallery, camera roll, or drag &amp; drop (auto-resized)
                    </p>
                  </>
                )}
              </div>
            )}

            {photoError && (
              <p className="mt-1.5 text-xs font-semibold text-[var(--berry-alert)]">{photoError}</p>
            )}

            {showUrlField && (
              <input
                type="text"
                value={imageUrl.startsWith('data:image/') ? '' : imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/my-dish.jpg"
                className="mt-2 h-9 w-full rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--misanga-blue)]"
              />
            )}
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Weeknight Garlic Butter Shrimp"
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--misanga-blue)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                Short note
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Bright, cozy, ready in fifteen minutes."
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--misanga-blue)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                Prep (min)
              </label>
              <input
                type="number"
                min={0}
                value={prepMinutes}
                onChange={(e) => setPrepMinutes(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--misanga-blue)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                Cook (min)
              </label>
              <input
                type="number"
                min={0}
                value={cookMinutes}
                onChange={(e) => setCookMinutes(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--misanga-blue)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                Servings
              </label>
              <input
                type="number"
                min={1}
                value={servings}
                onChange={(e) => setServings(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--misanga-blue)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                Cuisine
              </label>
              <input
                type="text"
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--misanga-blue)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                Tags
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Dinner, Quick, Sweet"
                className="h-10 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--misanga-blue)]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
              Ingredients (one per line) *
            </label>
            <textarea
              required
              rows={5}
              value={ingredientsText}
              onChange={(e) => setIngredientsText(e.target.value)}
              placeholder={'1 lb chicken breast, diced\n2 tbsp olive oil\n3 cloves garlic, minced'}
              className="w-full rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed text-[var(--text-primary)] outline-none focus:border-[var(--misanga-blue)]"
            />
            {parsedIngredientsPreview.length > 0 && (
              <p className="mt-1.5 text-xs font-semibold text-[var(--herb-green)]">
                Parsed {parsedIngredientsPreview.length} structured ingredient{parsedIngredientsPreview.length > 1 ? 's' : ''}.
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
              Method (one step per line) *
            </label>
            <textarea
              required
              rows={5}
              value={stepsText}
              onChange={(e) => setStepsText(e.target.value)}
              placeholder={'Warm 2 tbsp olive oil over medium heat.\nSimmer gently for 15 minutes until glossy.'}
              className="w-full rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed text-[var(--text-primary)] outline-none focus:border-[var(--misanga-blue)]"
            />
            {parsedStepsPreview.some((s) => s.timers.length > 0) && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {parsedStepsPreview.flatMap((s) =>
                  s.timers.map((t) => (
                    <span
                      key={`${s.id}-${t.id}`}
                      className="inline-flex items-center gap-1 rounded-full bg-[var(--butter-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[#6E4F0E] dark:text-[var(--butter-honey)]"
                    >
                      <Timer className="h-3 w-3" strokeWidth={1.7} />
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
            className="flex h-10 items-center justify-center gap-2 rounded-full bg-[var(--accent-rose)] px-6 text-sm font-bold text-[var(--accent-rose-ink)] transition hover:bg-[var(--accent-rose-hover)] disabled:opacity-60"
          >
            <Save className="h-4 w-4" strokeWidth={1.7} />
            {existingRecipe ? 'Save changes' : 'Save recipe'}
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
        <div className="mx-auto flex max-w-3xl items-center justify-center px-6 py-20 text-sm text-[var(--text-muted)]">
          Loading...
        </div>
      }
    >
      <AddRecipeContent />
    </Suspense>
  );
}

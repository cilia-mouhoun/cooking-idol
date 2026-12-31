'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  Flame,
  Heart,
  Moon,
  Search,
  Settings,
  Shuffle,
  Star,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { searchAndRankRecipes } from '@/lib/search/fridgeSearch';
import { PantryRecipeMatch, rankRecipesByPantry } from '@/lib/pantry';
import { buildShuffledTipQueue, CookingTip } from '@/data/cookingTips';
import { getTimeAwareGreeting } from '@/lib/misanga';
import { MisangaMascot } from '@/components/MisangaMascot';
import {
  CroissantBerryDoodle,
  ScallopedBorder,
  SparkleCluster,
  SteamingMugDoodle,
} from '@/components/illustrations/KitchenDoodles';
import {
  CookbookIcon,
  CupcakeIcon,
  EggTimerIcon,
  PantryJarIcon,
  RibbonHeartIcon,
  SteamingPanIcon,
} from '@/components/illustrations/CategoryIcons';
import {
  EmptyFavoritesCard,
  EmptySearchScene,
} from '@/components/illustrations/EmptyStateIllustrations';

const FALLBACK_PANTRY_CHIPS = ['chicken', 'garlic', 'spinach', 'salmon', 'onion', 'butter', 'tomato'];

type FilterTab = 'All' | 'Favorites' | 'Quick' | 'Savory' | 'Sweet';

const FILTER_CONFIG: Array<{ id: FilterTab; label: string; icon: React.ReactNode }> = [
  { id: 'All', label: 'All Recipes', icon: <CookbookIcon size={19} /> },
  { id: 'Favorites', label: 'Favorites', icon: <RibbonHeartIcon size={19} /> },
  { id: 'Quick', label: 'Quick', icon: <EggTimerIcon size={19} /> },
  { id: 'Savory', label: 'Savory', icon: <SteamingPanIcon size={19} /> },
  { id: 'Sweet', label: 'Sweet', icon: <CupcakeIcon size={19} /> },
];

export default function HomePage() {
  const {
    recipes,
    pantryItems,
    theme,
    toggleTheme,
    unitSystem,
    toggleUnitSystem,
    cookSessions,
    toggleFavorite,
    setSettingsOpen,
  } = useApp();

  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterTab>('All');
  const [pantryMode, setPantryMode] = useState(false);
  const [greeting, setGreeting] = useState('Welcome to my kitchen corner!');

  // Interactive Misanga Kitchen Corner tip deck
  const [tipQueue, setTipQueue] = useState<CookingTip[]>(() => buildShuffledTipQueue());
  const [tipCursor, setTipCursor] = useState(-1); // -1 = warm greeting shown first
  const [tipVersion, setTipVersion] = useState(0);
  const [hopping, setHopping] = useState(false);
  const [happyEyes, setHappyEyes] = useState(false);
  const [surpriseId, setSurpriseId] = useState<string | null>(null);
  const [surprisePulse, setSurprisePulse] = useState(0);

  const animRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setGreeting(getTimeAwareGreeting());
    return () => {
      if (animRef.current) clearTimeout(animRef.current);
    };
  }, []);

  const triggerJoyfulHop = useCallback(() => {
    if (animRef.current) clearTimeout(animRef.current);
    setHopping(false);
    setHappyEyes(true);
    requestAnimationFrame(() => {
      setHopping(true);
      animRef.current = setTimeout(() => {
        setHopping(false);
        setHappyEyes(false);
      }, 650);
    });
  }, []);

  const handleMisangaClick = () => {
    triggerJoyfulHop();
    const nextIdx = tipCursor + 1;
    if (nextIdx >= tipQueue.length) {
      const prevId = tipCursor >= 0 ? tipQueue[tipCursor]?.id : undefined;
      setTipQueue(buildShuffledTipQueue('', prevId));
      setTipCursor(0);
    } else {
      setTipCursor(nextIdx);
    }
    setTipVersion((v) => v + 1);
  };

  const handleSurpriseMe = () => {
    if (recipes.length === 0) return;
    triggerJoyfulHop();
    const candidates =
      recipes.length > 1 ? recipes.filter((r) => r.id !== surpriseId) : recipes;
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    setActiveFilter('All');
    setQuery('');
    setSurpriseId(picked.id);
    setSurprisePulse((n) => n + 1);
  };

  const surpriseRecipe = useMemo(
    () => (surpriseId ? recipes.find((r) => r.id === surpriseId) ?? null : null),
    [recipes, surpriseId]
  );

  const favoriteCount = useMemo(
    () => recipes.filter((r) => Boolean(r.isFavorite)).length,
    [recipes]
  );

  const inStockPantry = useMemo(
    () => pantryItems.filter((item) => item.inStock),
    [pantryItems]
  );

  const pantryChips = useMemo(() => {
    if (inStockPantry.length === 0) return FALLBACK_PANTRY_CHIPS;
    return inStockPantry.slice(0, 10).map((item) => item.name);
  }, [inStockPantry]);

  const filteredRecipes = useMemo(() => {
    const byTab = recipes.filter((r) => {
      if (activeFilter === 'Favorites') return Boolean(r.isFavorite);
      if (activeFilter === 'Quick') return r.prepMinutes + r.cookMinutes <= 25;
      if (activeFilter === 'Sweet') {
        return r.tags.some((t) => ['baking', 'dessert', 'sweet'].includes(t.toLowerCase()));
      }
      if (activeFilter === 'Savory') {
        return !r.tags.some((t) => ['baking', 'dessert', 'sweet'].includes(t.toLowerCase()));
      }
      return true;
    });
    const searched = searchAndRankRecipes(byTab, query);
    if (!pantryMode) {
      return searched.map((entry) => ({
        ...entry,
        pantryMatch: null as PantryRecipeMatch | null,
      }));
    }

    const rankedPantry = rankRecipesByPantry(
      searched.map((s) => s.recipe),
      inStockPantry
    );
    const searchMap = new Map(searched.map((s) => [s.recipe.id, s]));
    return rankedPantry.map((pm) => ({
      recipe: pm.recipe,
      matchPercentage: searchMap.get(pm.recipe.id)?.matchPercentage ?? null,
      matchedIngredients: searchMap.get(pm.recipe.id)?.matchedIngredients ?? [],
      missingCount: searchMap.get(pm.recipe.id)?.missingCount ?? 0,
      titleMatch: searchMap.get(pm.recipe.id)?.titleMatch ?? false,
      pantryMatch: pm,
    }));
  }, [recipes, query, activeFilter, pantryMode, inStockPantry]);

  const handleToggleChip = (chip: string) => {
    const parts = query
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    const exists = parts.some((p) => p.toLowerCase() === chip.toLowerCase());
    if (exists) {
      setQuery(parts.filter((p) => p.toLowerCase() !== chip.toLowerCase()).join(', '));
    } else {
      setQuery([...parts, chip].join(', '));
    }
  };

  const activeTip = tipCursor >= 0 ? tipQueue[tipCursor] : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-5 sm:px-7 sm:py-8">
      {/* Compact Mobile Header */}
      <div className="mb-4 flex items-center justify-between md:hidden">
        <span className="font-serif text-xl font-medium tracking-tight text-[var(--text-primary)]">
          Cooking Idol
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleUnitSystem}
            className="flex h-8 items-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2.5 text-xs font-semibold text-[var(--misanga-blue)]"
            aria-label="Toggle unit system"
          >
            {unitSystem === 'imperial' ? '°F' : '°C'}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            aria-label="Toggle dark mode"
          >
            {theme === 'light' ? (
              <Moon className="h-3.5 w-3.5" strokeWidth={1.6} />
            ) : (
              <Sun className="h-3.5 w-3.5 text-[var(--butter-honey)]" strokeWidth={1.6} />
            )}
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            aria-label="Open settings and backup"
          >
            <Settings className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>
        </div>
      </div>

      {/* Misanga's Kitchen Corner — Prominent Interactive Home Screen Companion */}
      <section className="card-storybook notebook-dots relative mb-7 overflow-hidden rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)]">
        <ScallopedBorder />

        {/* Decorative hand-drawn doodles tucked gently in corners */}
        <CroissantBerryDoodle className="pointer-events-none absolute right-5 bottom-3 hidden opacity-85 lg:block" />
        <SparkleCluster className="pointer-events-none absolute top-6 right-6 hidden sm:block" />

        <div className="relative flex flex-col gap-4 px-5 pt-3 pb-5 sm:flex-row sm:items-center sm:gap-6 sm:px-7 sm:py-5">
          {/* Interactive Blue Misanga right on Home */}
          <div className="flex shrink-0 items-end justify-center gap-1 self-center sm:self-end">
            <SteamingMugDoodle className="mb-1 hidden sm:block" />
            <button
              type="button"
              onClick={handleMisangaClick}
              aria-label="Tap Chef Misanga for a cooking tip"
              title="Tap me for a kitchen tip!"
              className="group relative flex h-[112px] w-[112px] items-center justify-center rounded-full border-2 border-[var(--border-soft)] bg-[var(--misanga-sky)] p-1 transition hover:border-[var(--misanga-blue-light)] active:scale-95"
            >
              <MisangaMascot
                mood={activeTip ? 'tip' : 'happy'}
                size={98}
                hopping={hopping}
                happyEyes={happyEyes}
              />
            </button>
          </div>

          {/* Cozy Speech Bubble & Actions */}
          <div className="min-w-0 flex-1 space-y-3 text-center sm:text-left">
            <div className="relative inline-block w-full max-w-xl rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-4 py-3 text-left sm:rounded-tl-md">
              <div key={tipVersion} className="tip-fade-in">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="font-serif text-xs italic text-[var(--misanga-blue)]">
                    {activeTip ? `Misanga's note · ${activeTip.category}` : "Misanga's Kitchen Corner"}
                  </span>
                  {activeTip && (
                    <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                      {tipCursor + 1}/{tipQueue.length}
                    </span>
                  )}
                </div>

                {activeTip ? (
                  <>
                    <p className="font-serif text-[16px] font-medium leading-snug text-[var(--text-primary)]">
                      {activeTip.title}
                    </p>
                    <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                      {activeTip.tip}
                    </p>
                  </>
                ) : (
                  <h1 className="font-serif text-xl font-medium leading-snug text-[var(--text-primary)] sm:text-2xl">
                    {greeting}
                  </h1>
                )}

                <button
                  type="button"
                  onClick={handleMisangaClick}
                  className="mt-1.5 text-[11.5px] font-semibold text-[var(--misanga-blue)] hover:underline"
                >
                  {activeTip ? 'Tap Misanga for another tip' : 'Tap Misanga for a cozy kitchen tip'}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <button
                type="button"
                onClick={handleSurpriseMe}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--misanga-blue)] px-4 text-[13px] font-bold text-[#FFFDFB] shadow-xs transition hover:opacity-92 active:scale-95"
              >
                <Shuffle className="h-3.5 w-3.5" strokeWidth={2} />
                Surprise Me
              </button>

              <button
                type="button"
                onClick={() => {
                  const next = !pantryMode;
                  setPantryMode(next);
                  if (next) triggerJoyfulHop();
                }}
                aria-pressed={pantryMode}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-bold transition active:scale-95 ${
                  pantryMode
                    ? 'border-[var(--herb-green)] bg-[var(--herb-green)] text-[#FFFDFB] shadow-xs'
                    : 'border-[var(--herb-green)]/45 bg-[var(--herb-soft)] text-[var(--herb-green)] hover:border-[var(--herb-green)]'
                }`}
              >
                <PantryJarIcon size={16} />
                <span>Cook with My Pantry</span>
                {inStockPantry.length > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold ${
                      pantryMode
                        ? 'bg-[#FFFDFB]/20 text-[#FFFDFB]'
                        : 'bg-[var(--bg-surface)] text-[var(--herb-green)]'
                    }`}
                  >
                    {inStockPantry.length}
                  </span>
                )}
              </button>

              {cookSessions.length > 0 && (
                <Link
                  href="/cook"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent-rose)] px-4 text-[13px] font-bold text-[var(--accent-rose-ink)] transition hover:bg-[var(--accent-rose-hover)]"
                >
                  <Flame className="h-3.5 w-3.5" strokeWidth={1.8} />
                  Resume Cook
                </Link>
              )}

              {surpriseRecipe && (
                <Link
                  key={surprisePulse}
                  href={`/recipes/${surpriseRecipe.id}`}
                  className="tip-fade-in inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--butter-honey)]/60 bg-[var(--butter-soft)] px-3.5 text-xs font-bold text-[#6E4F0E] transition hover:border-[var(--butter-honey)] dark:text-[var(--butter-honey)]"
                >
                  <span>Tonight: {surpriseRecipe.title}</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Search & Custom Illustrated Category Filter Pills */}
      <section className="mb-6 space-y-3">
        <div className="relative max-w-lg">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            strokeWidth={1.7}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search recipes or ingredients..."
            className="card-storybook h-10 w-full rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] pr-9 pl-10 text-sm font-medium text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--misanga-blue)]"
            aria-label="Search recipes or ingredients"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.7} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {FILTER_CONFIG.map((tab) => {
            const active = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-[13px] font-bold transition ${
                  active
                    ? 'border-[var(--misanga-blue)] bg-[var(--misanga-sky)] text-[var(--misanga-blue)] shadow-xs'
                    : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--misanga-blue-light)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.id === 'Favorites' && favoriteCount > 0 && (
                  <span className="ml-0.5 rounded-full bg-[var(--accent-rose-soft)] px-1.5 text-[10px] font-bold text-[var(--accent-rose)]">
                    {favoriteCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--text-muted)]">
            Pantry
          </span>
          {pantryChips.map((chip) => {
            const chipLower = chip.toLowerCase();
            const selected = query
              .toLowerCase()
              .split(',')
              .map((s) => s.trim())
              .includes(chipLower);
            return (
              <button
                key={chip}
                type="button"
                onClick={() => handleToggleChip(chipLower)}
                className={`inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-xs font-semibold capitalize transition ${
                  selected
                    ? 'check-pop border-[var(--herb-green)] bg-[var(--herb-soft)] text-[var(--herb-green)]'
                    : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--herb-green)]/50'
                }`}
              >
                {selected && <Check className="h-3 w-3" strokeWidth={2} />}
                {chip}
              </button>
            );
          })}
          <Link
            href="/pantry"
            className="inline-flex h-7 items-center gap-1 rounded-full border border-dashed border-[var(--misanga-blue)]/50 bg-[var(--misanga-sky)]/70 px-2.5 text-xs font-bold text-[var(--misanga-blue)] transition hover:border-[var(--misanga-blue)]"
          >
            Manage Pantry
          </Link>
        </div>

        {pantryMode && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--herb-green)]/35 bg-[var(--herb-soft)]/70 px-4 py-2.5">
            <p className="text-xs font-semibold text-[var(--herb-green)]">
              {inStockPantry.length > 0
                ? `Ranked by your ${inStockPantry.length} stocked pantry item${inStockPantry.length === 1 ? '' : 's'}`
                : 'Your pantry is empty — add a few staples to rank recipes by what you have.'}
            </p>
            <div className="flex items-center gap-2">
              <Link
                href="/pantry"
                className="text-xs font-bold text-[var(--misanga-blue)] hover:underline"
              >
                Edit Pantry
              </Link>
              <button
                type="button"
                onClick={() => setPantryMode(false)}
                className="inline-flex h-7 items-center rounded-full border border-[var(--herb-green)]/35 bg-[var(--bg-surface)] px-2.5 text-[11px] font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Turn off
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Storybook Recipe Grid OR Illustrated Empty States */}
      {filteredRecipes.length === 0 ? (
        <div className="card-storybook flex flex-col items-center justify-center rounded-3xl border border-dashed border-[var(--border-soft)] bg-[var(--bg-surface)] px-6 py-14 text-center">
          {activeFilter === 'Favorites' ? <EmptyFavoritesCard /> : <EmptySearchScene />}
          <h2 className="font-serif mt-4 text-xl font-medium text-[var(--text-primary)]">
            {activeFilter === 'Favorites' ? 'No favorite recipes yet' : 'No matching dishes found'}
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-[var(--text-secondary)]">
            {activeFilter === 'Favorites'
              ? 'Tap the little heart on any recipe card to tie your everyday favorites together here.'
              : `Misanga searched everywhere for "${query}". Try fewer ingredients or add a new recipe!`}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveFilter('All');
              }}
              className="h-9 rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-4 text-[13px] font-semibold text-[var(--text-primary)] hover:border-[var(--misanga-blue-light)]"
            >
              Show all recipes
            </button>
            <Link
              href="/add"
              className="inline-flex h-9 items-center rounded-full bg-[var(--accent-rose)] px-4 text-[13px] font-bold text-[var(--accent-rose-ink)] hover:bg-[var(--accent-rose-hover)]"
            >
              Add recipe
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRecipes.map(({ recipe, matchPercentage, pantryMatch }) => {
            const totalMinutes = recipe.prepMinutes + recipe.cookMinutes;
            const fav = Boolean(recipe.isFavorite);
            const isSurprised = surpriseId === recipe.id;

            const pantryBadgeTone = pantryMatch
              ? pantryMatch.matchPercentage >= 70
                ? 'bg-[var(--herb-green)] text-[#FFFDFB]'
                : pantryMatch.matchPercentage >= 40
                  ? 'bg-[var(--misanga-blue)] text-[#FFFDFB]'
                  : 'bg-[var(--bg-surface)]/95 text-[var(--text-secondary)]'
              : '';

            return (
              <article
                key={recipe.id}
                className={`card-storybook card-storybook-hover group flex flex-col overflow-hidden rounded-2xl border bg-[var(--bg-surface)] ${
                  isSurprised
                    ? 'border-[var(--butter-honey)] ring-2 ring-[var(--butter-honey)]/45'
                    : 'border-[var(--border-soft)]'
                }`}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[var(--bg-subtle)]">
                  <Link href={`/recipes/${recipe.id}`} className="block h-full w-full">
                    <img
                      src={recipe.imageUrl}
                      alt={recipe.title}
                      className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  </Link>

                  <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
                    {isSurprised && (
                      <span className="rounded-full bg-[var(--butter-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[#6E4F0E] shadow-xs">
                        Misanga&apos;s Pick
                      </span>
                    )}
                    {pantryMatch ? (
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-xs ${pantryBadgeTone}`}>
                        {pantryMatch.matchPercentage}% in pantry
                      </span>
                    ) : (
                      matchPercentage !== null && (
                        <span className="rounded-full bg-[var(--herb-green)] px-2.5 py-0.5 text-[11px] font-bold text-[#FFFDFB] shadow-xs">
                          {matchPercentage}% match
                        </span>
                      )
                    )}
                  </div>

                  {/* Tactile Corner Favorite Heart */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleFavorite(recipe.id);
                    }}
                    aria-label={
                      fav
                        ? `Remove ${recipe.title} from favorites`
                        : `Save ${recipe.title} to favorites`
                    }
                    className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)]/92 shadow-xs backdrop-blur-sm transition hover:scale-110 active:scale-95"
                  >
                    <Heart
                      className={`h-4 w-4 transition ${
                        fav
                          ? 'check-pop fill-[var(--accent-rose)] text-[var(--accent-rose)]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                      strokeWidth={1.7}
                    />
                  </button>

                  {recipe.rating > 0 && (
                    <div className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-[var(--butter-soft)]/95 px-2 py-0.5 text-[11px] font-bold text-[#6E4F0E] shadow-xs">
                      <Star className="h-3 w-3 fill-[var(--butter-honey)] text-[var(--butter-honey)]" />
                      {recipe.rating}
                    </div>
                  )}
                </div>

                <Link href={`/recipes/${recipe.id}`} className="flex flex-1 flex-col p-4">
                  <h2 className="font-serif line-clamp-2 text-[17.5px] font-medium leading-snug text-[var(--text-primary)] transition group-hover:text-[var(--misanga-blue)]">
                    {recipe.title}
                  </h2>
                  <p className="mt-1.5 text-xs font-semibold text-[var(--text-muted)]">
                    {totalMinutes} min · {recipe.servings} servings
                  </p>
                  {pantryMatch && (
                    <p
                      className={`mt-1 text-xs font-semibold ${
                        pantryMatch.missingCount === 0
                          ? 'text-[var(--herb-green)]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {pantryMatch.missingCount === 0
                        ? `Ready to cook · all ${pantryMatch.totalCount} in pantry`
                        : `${pantryMatch.haveCount}/${pantryMatch.totalCount} in pantry · ${pantryMatch.missingCount} to buy`}
                    </p>
                  )}
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

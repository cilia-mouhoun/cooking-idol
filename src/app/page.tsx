'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Flame,
  Heart,
  Moon,
  Search,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { searchAndRankRecipes } from '@/lib/search/fridgeSearch';
import { MisangaAvatar } from '@/components/MisangaAvatar';

const QUICK_FRIDGE_CHIPS = ['chicken', 'garlic', 'spinach', 'salmon', 'onion', 'butter', 'tomato'];
const FILTER_TABS = ['All', 'Favorites', 'Quick', 'Vegetarian', 'Baking'] as const;
type FilterTab = (typeof FILTER_TABS)[number];

export default function HomePage() {
  const {
    recipes,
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

  const favoriteCount = useMemo(
    () => recipes.filter((r) => Boolean(r.isFavorite)).length,
    [recipes]
  );

  const filteredRecipes = useMemo(() => {
    const byTab = recipes.filter((r) => {
      if (activeFilter === 'Favorites') return Boolean(r.isFavorite);
      if (activeFilter === 'Quick') return r.prepMinutes + r.cookMinutes <= 25;
      if (activeFilter === 'Vegetarian') return r.tags.some((t) => t.toLowerCase() === 'vegetarian');
      if (activeFilter === 'Baking') {
        return r.tags.some((t) => ['baking', 'dessert', 'sweet'].includes(t.toLowerCase()));
      }
      return true;
    });
    return searchAndRankRecipes(byTab, query);
  }, [recipes, query, activeFilter]);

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

  return (
    <div className="mx-auto max-w-6xl px-5 py-6 sm:px-8 sm:py-10">
      {/* Compact Mobile Header */}
      <div className="mb-6 flex items-center justify-between md:hidden">
        <span className="font-serif text-xl font-medium tracking-tight text-[var(--text-primary)]">
          Cooking Idol
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleUnitSystem}
            className="flex h-8 items-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2.5 text-[11px] font-medium text-[var(--text-secondary)]"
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
              <Moon className="h-3.5 w-3.5" strokeWidth={1.5} />
            ) : (
              <Sun className="h-3.5 w-3.5 text-[var(--honey)]" strokeWidth={1.5} />
            )}
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            aria-label="Open settings and backup"
          >
            <Settings className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Serene Editorial Header (No Fake Dashboards or Stat Banners) */}
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-soft)] pb-6">
        <div>
          <p className="mb-1 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
            Personal Kitchen Archive
          </p>
          <h1 className="font-serif text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-[38px]">
            Recipes
          </h1>
        </div>

        {cookSessions.length > 0 && (
          <Link
            href="/cook"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] px-4 text-[13px] font-medium tracking-wide text-[var(--text-primary)] transition hover:bg-[var(--accent-primary)] hover:text-[var(--accent-ink)]"
          >
            <Flame className="h-3.5 w-3.5 text-[var(--accent-primary)]" strokeWidth={1.5} />
            Resume cooking
          </Link>
        )}
      </header>

      {/* Clean Search & Minimal Filter Tabs */}
      <section className="mb-8 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              strokeWidth={1.5}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search recipes or ingredients..."
              className="h-10 w-full rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] pr-9 pl-10 text-[13px] font-normal text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)]"
              aria-label="Search recipes or ingredients"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {FILTER_TABS.map((tab) => {
              const isFav = tab === 'Favorites';
              const active = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveFilter(tab)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[12px] font-medium tracking-wide transition ${
                    active
                      ? 'bg-[var(--text-primary)] text-[var(--bg-surface)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isFav && (
                    <Heart
                      className={`h-3 w-3 ${
                        active
                          ? 'fill-current'
                          : 'text-[var(--accent-primary)]'
                      }`}
                      strokeWidth={1.5}
                    />
                  )}
                  <span>{tab}</span>
                  {isFav && favoriteCount > 0 && (
                    <span className="opacity-70">{favoriteCount}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quiet Pantry/Fridge Quick Filter */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
            Pantry
          </span>
          {QUICK_FRIDGE_CHIPS.map((chip) => {
            const selected = query
              .toLowerCase()
              .split(',')
              .map((s) => s.trim())
              .includes(chip);
            return (
              <button
                key={chip}
                type="button"
                onClick={() => handleToggleChip(chip)}
                className={`inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-[11.5px] font-medium capitalize transition ${
                  selected
                    ? 'border-[var(--sage)] bg-[var(--sage-soft)] text-[var(--sage)]'
                    : 'border-[var(--border-soft)] bg-transparent text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
              >
                {selected && <Check className="h-3 w-3" strokeWidth={1.7} />}
                {chip}
              </button>
            );
          })}
        </div>
      </section>

      {/* Photography-First Editorial Recipe Grid */}
      {filteredRecipes.length === 0 ? (
        <div className="card-editorial flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-16 text-center">
          <MisangaAvatar state="empty" size="xl" className="mb-4" />
          <h2 className="font-serif text-xl font-medium text-[var(--text-primary)]">
            {activeFilter === 'Favorites' ? 'No saved favorites yet' : 'No matching recipes'}
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-[var(--text-secondary)]">
            {activeFilter === 'Favorites'
              ? 'Tap the heart on any dish to keep your most-loved recipes together here.'
              : `Nothing matched "${query}". Try fewer ingredients or add a new recipe to your collection.`}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveFilter('All');
              }}
              className="h-9 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 text-[13px] font-medium tracking-wide text-[var(--text-primary)] hover:border-[var(--border-strong)]"
            >
              Reset filters
            </button>
            <Link
              href="/add"
              className="inline-flex h-9 items-center rounded-full bg-[var(--accent-primary)] px-4 text-[13px] font-medium tracking-wide text-[var(--accent-ink)] hover:bg-[var(--accent-primary-hover)]"
            >
              Add recipe
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRecipes.map(({ recipe, matchPercentage }) => {
            const totalMinutes = recipe.prepMinutes + recipe.cookMinutes;
            const fav = Boolean(recipe.isFavorite);
            return (
              <article
                key={recipe.id}
                className="card-editorial group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] transition hover:border-[var(--border-strong)]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[var(--bg-subtle)]">
                  <Link href={`/recipes/${recipe.id}`} className="block h-full w-full">
                    <img
                      src={recipe.imageUrl}
                      alt={recipe.title}
                      className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </Link>

                  {/* Quiet match indicator shown ONLY during active ingredient search */}
                  {matchPercentage !== null && (
                    <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-[var(--bg-surface)]/92 px-2.5 py-0.5 text-[11px] font-medium text-[var(--sage)] backdrop-blur-sm">
                      {matchPercentage}% match
                    </span>
                  )}

                  {/* Delicate corner favorite heart */}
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
                    className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)]/80 bg-[var(--bg-surface)]/88 backdrop-blur-sm transition hover:bg-[var(--bg-surface)] active:scale-95"
                  >
                    <Heart
                      className={`h-3.5 w-3.5 transition ${
                        fav
                          ? 'fill-[var(--accent-primary)] text-[var(--accent-primary)]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                      strokeWidth={1.5}
                    />
                  </button>
                </div>

                <Link href={`/recipes/${recipe.id}`} className="flex flex-1 flex-col p-4">
                  <h2 className="font-serif line-clamp-2 text-[18px] font-medium leading-snug text-[var(--text-primary)] transition group-hover:text-[var(--accent-primary)]">
                    {recipe.title}
                  </h2>
                  <p className="mt-1.5 text-[12.5px] font-normal text-[var(--text-muted)]">
                    {totalMinutes} min · {recipe.servings} servings
                  </p>
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

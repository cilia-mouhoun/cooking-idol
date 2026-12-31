'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Clock,
  Flame,
  Heart,
  Moon,
  Search,
  Settings,
  Sparkles,
  Star,
  Sun,
  Users,
  X,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { searchAndRankRecipes } from '@/lib/search/fridgeSearch';
import { getTimeAwareGreeting } from '@/lib/misanga';
import { MisangaAvatar } from '@/components/MisangaAvatar';

const QUICK_FRIDGE_CHIPS = ['chicken', 'garlic', 'spinach', 'salmon', 'onion', 'butter', 'tomato'];
const FILTER_TABS = ['All', 'Favorites', 'Quick ≤25m', 'Vegetarian', 'Baking'] as const;
type FilterTab = (typeof FILTER_TABS)[number];

export default function HomePage() {
  const {
    recipes,
    theme,
    toggleTheme,
    unitSystem,
    toggleUnitSystem,
    cookSessions,
    openCookSession,
    toggleFavorite,
    setSettingsOpen,
  } = useApp();
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterTab>('All');
  const [greeting, setGreeting] = useState('Ready to cook something delicious?');

  useEffect(() => {
    setGreeting(getTimeAwareGreeting());
  }, []);

  const favoriteCount = useMemo(
    () => recipes.filter((r) => Boolean(r.isFavorite)).length,
    [recipes]
  );

  const filteredRecipes = useMemo(() => {
    const byTab = recipes.filter((r) => {
      if (activeFilter === 'Favorites') return Boolean(r.isFavorite);
      if (activeFilter === 'Quick ≤25m') return r.prepMinutes + r.cookMinutes <= 25;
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
    <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8">
      {/* Compact Mobile Brand Header + Quick Controls */}
      <div className="mb-4 flex items-center justify-between md:hidden">
        <span className="font-display text-lg font-bold tracking-tight text-[var(--brand-pink)]">
          Cooking Idol
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleUnitSystem}
            className="font-display flex h-8 items-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2.5 text-xs font-semibold text-[var(--text-primary)]"
            aria-label="Toggle unit system"
          >
            {unitSystem === 'imperial' ? '°F / oz' : '°C / g'}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
            aria-label="Toggle dark mode"
          >
            {theme === 'light' ? (
              <Moon className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-[var(--butter-star)]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            aria-label="Open settings and backup"
          >
            <Settings className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Misanga Welcome Banner */}
      <section className="card-idol mb-6 overflow-hidden rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <MisangaAvatar
              state={cookSessions.length > 0 ? 'cheering' : 'greeting'}
              size="lg"
              className="h-16 w-16 sm:h-20 sm:w-20"
            />
            <div className="min-w-0">
              <div className="font-display mb-1 inline-flex items-center gap-1 rounded-full bg-[var(--misanga-sky)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--misanga-blue)]">
                <Sparkles className="h-3 w-3" />
                Chef Misanga
              </div>
              <h1 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                {greeting}
              </h1>
              <p className="mt-0.5 text-xs text-[var(--text-muted)] sm:text-sm">
                {cookSessions.length > 0
                  ? `You have ${cookSessions.length} active recipe${cookSessions.length > 1 ? 's' : ''} on the stove.`
                  : `${recipes.length} cozy recipes saved offline · tap Misanga in the corner anytime for a tip!`}
              </p>
            </div>
          </div>

          {cookSessions.length > 0 && (
            <Link
              href="/cook"
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[var(--brand-pink)] px-4 text-sm font-semibold text-[var(--brand-pink-ink)] shadow-sm transition hover:bg-[var(--brand-pink-hover)]"
            >
              <Flame className="h-4 w-4" />
              Resume Cook
            </Link>
          )}
        </div>
      </section>

      {/* "What's in My Fridge?" Search & Filter Bar */}
      <section className="mb-6 space-y-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search recipes or list fridge ingredients (e.g. chicken, garlic, spinach)"
            className="card-idol h-11 w-full rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] pr-10 pl-10 text-sm font-medium text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--brand-pink)] focus:ring-2 focus:ring-[var(--brand-pink)]/15"
            aria-label="Search recipes or fridge ingredients"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold text-[var(--text-muted)]">In my fridge:</span>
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
                className={`h-7 rounded-full border px-2.5 text-xs font-semibold capitalize transition ${
                  selected
                    ? 'border-[var(--herb-green)] bg-[var(--herb-green)] text-white'
                    : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--herb-green)]/50'
                }`}
              >
                {selected ? `✓ ${chip}` : `+ ${chip}`}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {FILTER_TABS.map((tab) => {
            const isFav = tab === 'Favorites';
            const active = activeFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveFilter(tab)}
                className={`font-display inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-[var(--brand-pink)] text-[var(--brand-pink-ink)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {isFav && (
                  <Heart
                    className={`h-3 w-3 ${
                      active ? 'fill-current' : 'fill-[var(--brand-pink-light)] text-[var(--brand-pink)]'
                    }`}
                  />
                )}
                {tab}
                {isFav && favoriteCount > 0 && (
                  <span className="ml-0.5 opacity-85">({favoriteCount})</span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Recipe Grid */}
      {filteredRecipes.length === 0 ? (
        <div className="card-idol flex flex-col items-center justify-center rounded-3xl border border-dashed border-[var(--border-soft)] bg-[var(--bg-surface)] px-6 py-12 text-center">
          <MisangaAvatar state="empty" size="xl" className="mb-3" />
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            {activeFilter === 'Favorites' ? 'No favorite recipes yet' : 'No matching recipes yet'}
          </h2>
          <p className="mt-1 max-w-sm text-sm text-[var(--text-muted)]">
            {activeFilter === 'Favorites'
              ? 'Tap the little heart icon on any recipe card to keep your everyday staples right here!'
              : `Misanga couldn't find a match for "${query}". Try fewer ingredients or add a new recipe!`}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveFilter('All');
              }}
              className="h-9 rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-4 text-sm font-semibold text-[var(--text-primary)]"
            >
              Reset Filters
            </button>
            <Link
              href="/add"
              className="inline-flex h-9 items-center rounded-full bg-[var(--brand-pink)] px-4 text-sm font-semibold text-[var(--brand-pink-ink)] hover:bg-[var(--brand-pink-hover)]"
            >
              + Add Recipe
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRecipes.map(({ recipe, matchPercentage, matchedIngredients }) => {
            const totalMinutes = recipe.prepMinutes + recipe.cookMinutes;
            const fav = Boolean(recipe.isFavorite);
            return (
              <article
                key={recipe.id}
                className="card-idol group flex flex-col overflow-hidden rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] transition hover:-translate-y-0.5"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[var(--bg-subtle)]">
                  <Link href={`/recipes/${recipe.id}`} className="block h-full w-full">
                    <img
                      src={recipe.imageUrl}
                      alt={recipe.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </Link>
                  <div className="pointer-events-none absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                    {matchPercentage !== null && (
                      <span className="font-display inline-flex items-center gap-1 rounded-full bg-[var(--herb-green)] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
                        <CheckCircle2 className="h-3 w-3" />
                        {matchPercentage}% match
                      </span>
                    )}
                    <span className="font-display rounded-full bg-[#3A2520]/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#FFF7FA] backdrop-blur-sm">
                      {recipe.cuisine}
                    </span>
                  </div>

                  {/* 1-Tap Favorite Heart Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleFavorite(recipe.id);
                    }}
                    aria-label={fav ? `Remove ${recipe.title} from favorites` : `Save ${recipe.title} to favorites`}
                    className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-surface)]/90 shadow-sm backdrop-blur-sm transition hover:scale-110 active:scale-95"
                  >
                    <Heart
                      className={`h-4 w-4 transition ${
                        fav
                          ? 'fill-[var(--brand-pink)] text-[var(--brand-pink)]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    />
                  </button>

                  {recipe.rating > 0 && (
                    <div className="font-display pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-[var(--butter-soft)] px-2 py-0.5 text-[11px] font-bold text-[#3A2520] shadow-sm">
                      <Star className="h-3 w-3 fill-[var(--butter-star)] text-[var(--butter-star)]" />
                      {recipe.rating}
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-3.5">
                  <Link href={`/recipes/${recipe.id}`}>
                    <h2 className="font-display line-clamp-2 text-base font-bold leading-snug text-[var(--text-primary)] transition group-hover:text-[var(--brand-pink)]">
                      {recipe.title}
                    </h2>
                  </Link>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {recipe.description}
                  </p>

                  {matchedIngredients.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {matchedIngredients.map((m) => (
                        <span
                          key={m}
                          className="font-display rounded-full bg-[var(--herb-soft)] px-2 py-0.5 text-[10px] font-semibold capitalize text-[var(--herb-green)]"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                    <div className="flex items-center gap-2.5 text-xs font-semibold text-[var(--text-muted)]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {totalMinutes}m
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {recipe.servings}
                      </span>
                      {recipe.cookCount > 0 && (
                        <span className="text-[var(--herb-green)]">
                          {recipe.cookCount}×
                        </span>
                      )}
                    </div>

                    <Link
                      href="/cook"
                      onClick={() => openCookSession(recipe.id)}
                      className="font-display inline-flex h-8 items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-3 text-xs font-semibold text-[var(--brand-pink)] transition hover:bg-[var(--brand-pink)] hover:text-[var(--brand-pink-ink)]"
                    >
                      <Flame className="h-3 w-3" />
                      Cook
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

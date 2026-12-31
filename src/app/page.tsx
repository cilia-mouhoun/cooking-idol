'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Clock,
  Flame,
  Moon,
  Search,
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
const FILTER_TABS = ['All', 'Quick ≤25m', 'Vegetarian', 'Baking'] as const;
type FilterTab = (typeof FILTER_TABS)[number];

export default function HomePage() {
  const { recipes, theme, toggleTheme, unitSystem, toggleUnitSystem, cookSessions, openCookSession } = useApp();
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterTab>('All');
  const [greeting, setGreeting] = useState('Ready to cook something delicious?');

  useEffect(() => {
    setGreeting(getTimeAwareGreeting());
  }, []);

  const filteredRecipes = useMemo(() => {
    const byTab = recipes.filter((r) => {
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
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Mobile Brand Header + Quick Controls */}
      <div className="mb-4 flex items-center justify-between md:hidden">
        <div className="flex items-center gap-2.5">
          <span className="text-xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Cooking Idol
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleUnitSystem}
            className="flex h-10 items-center rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-xs font-bold text-[var(--text-primary)]"
            aria-label="Toggle unit system"
          >
            {unitSystem === 'imperial' ? '°F / oz' : '°C / g'}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
            aria-label="Toggle dark mode"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4 text-[var(--text-secondary)]" />
            ) : (
              <Sun className="h-4 w-4 text-[var(--butter-star)]" />
            )}
          </button>
        </div>
      </div>

      {/* Misanga Welcome Banner */}
      <section className="card-idol mb-7 overflow-hidden rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <MisangaAvatar
              state={cookSessions.length > 0 ? 'cheering' : 'greeting'}
              size="lg"
              className="h-20 w-20 sm:h-24 sm:w-24"
            />
            <div className="min-w-0">
              <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-[var(--misanga-sky)] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[var(--misanga-blue)]">
                <Sparkles className="h-3 w-3" />
                Chef Misanga
              </div>
              <h1 className="text-xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                {greeting}
              </h1>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                {cookSessions.length > 0
                  ? `You have ${cookSessions.length} active recipe${cookSessions.length > 1 ? 's' : ''} on the stove right now.`
                  : `${recipes.length} kitchen-ready recipes saved offline. Zero login, zero clutter.`}
              </p>
            </div>
          </div>

          {cookSessions.length > 0 && (
            <Link
              href="/cook"
              className="inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-[var(--brand-pink)] px-5 text-sm font-bold text-[var(--brand-pink-ink)] shadow-sm transition hover:bg-[var(--brand-pink-hover)]"
            >
              <Flame className="h-4 w-4" />
              Resume Cooking
            </Link>
          )}
        </div>
      </section>

      {/* "What's in My Fridge?" Search & Filter Bar */}
      <section className="mb-7 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search recipes or list fridge ingredients (e.g. chicken, garlic, spinach)"
            className="card-idol h-14 w-full rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] pr-12 pl-12 text-sm font-medium text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--brand-pink)] focus:ring-2 focus:ring-[var(--brand-pink)]/15 sm:text-base"
            aria-label="Search recipes or fridge ingredients"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute top-1/2 right-3 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
                className={`rounded-full border px-3 py-1 text-xs font-bold capitalize transition ${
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

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveFilter(tab)}
              className={`min-h-[40px] rounded-xl px-4 text-xs font-bold transition ${
                activeFilter === tab
                  ? 'bg-[var(--brand-pink)] text-[var(--brand-pink-ink)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </section>

      {/* Recipe Grid */}
      {filteredRecipes.length === 0 ? (
        <div className="card-idol flex flex-col items-center justify-center rounded-3xl border border-dashed border-[var(--border-soft)] bg-[var(--bg-surface)] px-6 py-14 text-center">
          <MisangaAvatar state="empty" size="xl" className="mb-4" />
          <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
            No matching recipes yet
          </h2>
          <p className="mt-1 max-w-sm text-sm text-[var(--text-muted)]">
            Misanga couldn&apos;t find a match for &ldquo;{query}&rdquo;. Try fewer ingredients or import a brand-new recipe!
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveFilter('All');
              }}
              className="min-h-[48px] rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-5 text-sm font-bold text-[var(--text-primary)]"
            >
              Reset Filters
            </button>
            <Link
              href="/add"
              className="inline-flex min-h-[48px] items-center rounded-2xl bg-[var(--brand-pink)] px-5 text-sm font-bold text-[var(--brand-pink-ink)] hover:bg-[var(--brand-pink-hover)]"
            >
              + Import Recipe
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRecipes.map(({ recipe, matchPercentage, matchedIngredients }) => {
            const totalMinutes = recipe.prepMinutes + recipe.cookMinutes;
            return (
              <article
                key={recipe.id}
                className="card-idol group flex flex-col overflow-hidden rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] transition hover:-translate-y-0.5"
              >
                <Link href={`/recipes/${recipe.id}`} className="relative block aspect-[4/3] overflow-hidden bg-[var(--bg-subtle)]">
                  <img
                    src={recipe.imageUrl}
                    alt={recipe.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    {matchPercentage !== null && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--herb-green)] px-2.5 py-1 text-xs font-extrabold text-white shadow-sm">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {matchPercentage}% match
                      </span>
                    )}
                    <span className="rounded-full bg-[#3A2520]/80 px-2.5 py-1 text-xs font-bold text-[#FFF7FA] backdrop-blur-sm">
                      {recipe.cuisine}
                    </span>
                  </div>
                  {recipe.rating > 0 && (
                    <div className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-[var(--butter-soft)] px-2.5 py-1 text-xs font-extrabold text-[#3A2520] shadow-sm">
                      <Star className="h-3.5 w-3.5 fill-[var(--butter-star)] text-[var(--butter-star)]" />
                      {recipe.rating}
                    </div>
                  )}
                </Link>

                <div className="flex flex-1 flex-col p-4">
                  <Link href={`/recipes/${recipe.id}`}>
                    <h2 className="line-clamp-2 text-lg font-extrabold leading-snug tracking-tight text-[var(--text-primary)] transition group-hover:text-[var(--brand-pink)]">
                      {recipe.title}
                    </h2>
                  </Link>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {recipe.description}
                  </p>

                  {matchedIngredients.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1">
                      {matchedIngredients.map((m) => (
                        <span
                          key={m}
                          className="rounded-md bg-[var(--herb-soft)] px-2 py-0.5 text-[11px] font-bold capitalize text-[var(--herb-green)]"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                    <div className="flex items-center gap-3 text-xs font-bold text-[var(--text-muted)]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {totalMinutes}m
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        {recipe.servings}
                      </span>
                      {recipe.cookCount > 0 && (
                        <span className="text-[var(--herb-green)]">
                          Cooked {recipe.cookCount}×
                        </span>
                      )}
                    </div>

                    <Link
                      href="/cook"
                      onClick={() => openCookSession(recipe.id)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--bg-subtle)] px-3 text-xs font-extrabold text-[var(--brand-pink)] transition hover:bg-[var(--brand-pink)] hover:text-[var(--brand-pink-ink)]"
                    >
                      <Flame className="h-3.5 w-3.5" />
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

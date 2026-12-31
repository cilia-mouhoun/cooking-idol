'use client';

import { FormEvent, useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, Plus, ShoppingBasket, Trash2, X } from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { AISLE_ORDER, AisleCategory, GroceryItem } from '@/types/recipe';
import { formatQuantity } from '@/lib/fractions';
import { pluralizeUnit } from '@/lib/units';
import { MisangaAvatar } from '@/components/MisangaAvatar';

export default function GroceriesPage() {
  const {
    groceryList,
    addManualGroceryLine,
    toggleGroceryItem,
    removeGroceryItem,
    clearCheckedGroceries,
    clearAllGroceries,
  } = useApp();

  const [quickInput, setQuickInput] = useState('');

  const groupedByAisle = useMemo(() => {
    const map = new Map<AisleCategory, GroceryItem[]>();
    for (const aisle of AISLE_ORDER) {
      map.set(aisle, []);
    }
    for (const item of groceryList) {
      const bucket = map.get(item.aisle) ?? [];
      bucket.push(item);
      map.set(item.aisle, bucket);
    }
    return AISLE_ORDER.map((aisle) => ({
      aisle,
      items: (map.get(aisle) ?? []).sort((a, b) => Number(a.checked) - Number(b.checked)),
    })).filter((g) => g.items.length > 0);
  }, [groceryList]);

  const checkedCount = groceryList.filter((i) => i.checked).length;
  const remainingCount = groceryList.length - checkedCount;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) return;
    addManualGroceryLine(quickInput);
    setQuickInput('');
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Grocery List
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {groceryList.length === 0
              ? 'Auto-grouped by aisle & smart-merged across recipes.'
              : `${remainingCount} remaining · ${checkedCount} checked off`}
          </p>
        </div>

        {groceryList.length > 0 && (
          <div className="flex items-center gap-2">
            {checkedCount > 0 && (
              <button
                type="button"
                onClick={clearCheckedGroceries}
                className="min-h-[44px] rounded-xl bg-[var(--herb-soft)] px-3.5 text-xs font-extrabold text-[var(--herb-green)]"
              >
                Clear Checked ({checkedCount})
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Clear your entire grocery list?')) {
                  clearAllGroceries();
                }
              }}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3.5 text-xs font-bold text-[var(--text-muted)] hover:border-[var(--strawberry-alert)] hover:text-[var(--strawberry-alert)]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All
            </button>
          </div>
        )}
      </header>

      {/* Quick Add Input */}
      <form onSubmit={handleSubmit} className="mb-6 flex gap-2">
        <input
          type="text"
          value={quickInput}
          onChange={(e) => setQuickInput(e.target.value)}
          placeholder='Add item (e.g. "2 yellow onions" or "1 cup milk")'
          className="card-idol h-14 flex-1 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--brand-pink)]"
          aria-label="Add grocery item"
        />
        <button
          type="submit"
          className="flex h-14 min-w-[56px] items-center justify-center gap-1.5 rounded-2xl bg-[var(--brand-pink)] px-4 text-sm font-extrabold text-[var(--brand-pink-ink)] shadow-sm hover:bg-[var(--brand-pink-hover)]"
        >
          <Plus className="h-5 w-5" />
          <span className="hidden sm:inline">Add</span>
        </button>
      </form>

      {/* Empty State with Misanga */}
      {groceryList.length === 0 ? (
        <div className="card-idol flex flex-col items-center rounded-3xl border border-dashed border-[var(--border-soft)] bg-[var(--bg-surface)] px-6 py-14 text-center">
          <MisangaAvatar state="empty" size="xl" className="mb-4" />
          <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
            Your basket is squeaky clean!
          </h2>
          <p className="mt-1 max-w-sm text-sm text-[var(--text-muted)]">
            Open any recipe and tap &ldquo;Send All to Groceries&rdquo; — Misanga will automatically merge duplicates like onions and garlic!
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[var(--brand-pink)] px-5 text-sm font-bold text-[var(--brand-pink-ink)] hover:bg-[var(--brand-pink-hover)]"
          >
            <ShoppingBasket className="h-4 w-4" />
            Browse Recipes
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedByAisle.map(({ aisle, items }) => (
            <section
              key={aisle}
              className="card-idol overflow-hidden rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)]"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-soft)] bg-[var(--bg-subtle)] px-5 py-3">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">
                  {aisle}
                </h2>
                <span className="text-xs font-bold text-[var(--text-muted)]">
                  {items.filter((i) => !i.checked).length} left
                </span>
              </div>

              <ul className="divide-y divide-[var(--border-soft)]">
                {items.map((item) => {
                  const qtyStr = formatQuantity(item.quantity);
                  const unitStr = pluralizeUnit(item.unit, item.quantity);
                  const amountLabel = [qtyStr, unitStr].filter(Boolean).join(' ');

                  return (
                    <li key={item.id} className="flex items-center justify-between gap-2 px-3 py-1">
                      <button
                        type="button"
                        onClick={() => toggleGroceryItem(item.id)}
                        className="flex min-h-[56px] flex-1 items-center gap-3.5 px-2 py-2 text-left"
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition ${
                            item.checked
                              ? 'border-[var(--herb-green)] bg-[var(--herb-green)] text-white'
                              : 'border-[var(--border-soft)] bg-[var(--bg-surface)]'
                          }`}
                        >
                          {item.checked && <Check className="h-4 w-4" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-base font-semibold leading-snug ${
                              item.checked ? 'text-[var(--text-muted)] line-through' : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {amountLabel && (
                              <strong className="mr-1.5 font-extrabold text-[var(--brand-pink)]">
                                {amountLabel}
                              </strong>
                            )}
                            <span>{item.name}</span>
                          </div>
                          {item.sourceRecipes.length > 0 && (
                            <div className="mt-0.5 truncate text-[11px] font-medium text-[var(--text-muted)]">
                              From: {item.sourceRecipes.join(' · ')}
                            </div>
                          )}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => removeGroceryItem(item.id)}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--strawberry-alert)]"
                        aria-label={`Remove ${item.name}`}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

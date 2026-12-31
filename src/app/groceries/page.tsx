'use client';

import { FormEvent, useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, PackagePlus, Plus, Trash2, X } from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { AISLE_ORDER, AisleCategory, GroceryItem } from '@/types/recipe';
import { formatQuantity } from '@/lib/fractions';
import { pluralizeUnit } from '@/lib/units';
import { EmptyGroceryBasket } from '@/components/illustrations/EmptyStateIllustrations';
import { MarketPantryTabs } from '@/components/MarketPantryTabs';

export default function GroceriesPage() {
  const {
    groceryList,
    addManualGroceryLine,
    toggleGroceryItem,
    removeGroceryItem,
    clearCheckedGroceries,
    clearAllGroceries,
    moveCheckedGroceriesToPantry,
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
    <div className="mx-auto max-w-3xl px-4 py-5 sm:px-7 sm:py-8">
      <header className="mb-5 space-y-3 border-b border-[var(--border-soft)] pb-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--misanga-blue)]">
              Market List
            </span>
            <h1 className="font-serif text-3xl font-medium tracking-tight text-[var(--text-primary)]">
              Groceries
            </h1>
          </div>

          {groceryList.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                {remainingCount} left
              </span>
              {checkedCount > 0 && (
                <>
                  <button
                    type="button"
                    onClick={moveCheckedGroceriesToPantry}
                    className="inline-flex h-8 items-center gap-1 rounded-full bg-[var(--misanga-sky)] px-3 text-xs font-bold text-[var(--misanga-blue)] transition hover:opacity-90"
                  >
                    <PackagePlus className="h-3.5 w-3.5" strokeWidth={1.8} />
                    Save to Pantry
                  </button>
                  <button
                    type="button"
                    onClick={clearCheckedGroceries}
                    className="h-8 rounded-full bg-[var(--herb-soft)] px-3 text-xs font-bold text-[var(--herb-green)]"
                  >
                    Clear checked ({checkedCount})
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Clear your entire grocery list?')) {
                    clearAllGroceries();
                  }
                }}
                className="flex h-8 items-center gap-1 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-muted)] hover:border-[var(--berry-alert)] hover:text-[var(--berry-alert)]"
              >
                <Trash2 className="h-3 w-3" strokeWidth={1.6} />
                Clear all
              </button>
            </div>
          )}
        </div>

        <MarketPantryTabs />
      </header>

      <form onSubmit={handleSubmit} className="mb-6 flex gap-2">
        <input
          type="text"
          value={quickInput}
          onChange={(e) => setQuickInput(e.target.value)}
          placeholder='Add an item (e.g. "2 yellow onions" or "1 cup cream")'
          className="card-storybook h-10 flex-1 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--misanga-blue)]"
          aria-label="Add grocery item"
        />
        <button
          type="submit"
          className="flex h-9 items-center justify-center gap-1 self-center rounded-full bg-[var(--misanga-blue)] px-4 text-[13px] font-bold text-[#FFFDFB] transition hover:opacity-92"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2} />
          Add
        </button>
      </form>

      {groceryList.length === 0 ? (
        <div className="card-storybook flex flex-col items-center rounded-3xl border border-dashed border-[var(--border-soft)] bg-[var(--bg-surface)] px-6 py-12 text-center">
          <EmptyGroceryBasket />
          <h2 className="font-serif mt-3 text-xl font-medium text-[var(--text-primary)]">
            Your market basket is empty
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-[var(--text-secondary)]">
            Send ingredients from any recipe and duplicates like onions and garlic merge automatically by aisle!
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex h-9 items-center rounded-full bg-[var(--accent-rose)] px-5 text-[13px] font-bold text-[var(--accent-rose-ink)] hover:bg-[var(--accent-rose-hover)]"
          >
            Browse recipes
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {groupedByAisle.map(({ aisle, items }) => (
            <section
              key={aisle}
              className="card-storybook overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)]"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-soft)] bg-[var(--misanga-sky)]/60 px-4 py-2.5">
                <h2 className="font-serif text-sm italic text-[var(--misanga-blue)]">
                  {aisle}
                </h2>
                <span className="text-xs font-bold text-[var(--text-muted)]">
                  {items.filter((i) => !i.checked).length}
                </span>
              </div>

              <ul className="divide-y divide-[var(--border-soft)]">
                {items.map((item) => {
                  const qtyStr = formatQuantity(item.quantity);
                  const unitStr = pluralizeUnit(item.unit, item.quantity);
                  const amountLabel = [qtyStr, unitStr].filter(Boolean).join(' ');

                  return (
                    <li key={item.id} className="flex items-center justify-between gap-2 px-3 py-0.5">
                      <button
                        type="button"
                        onClick={() => toggleGroceryItem(item.id)}
                        className="flex min-h-[42px] flex-1 items-center gap-3 px-1.5 py-1.5 text-left"
                      >
                        <span
                          className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border-2 transition ${
                            item.checked
                              ? 'check-pop border-[var(--herb-green)] bg-[var(--herb-green)] text-[#FFFDFB]'
                              : 'border-[var(--border-soft)] bg-[var(--bg-surface)]'
                          }`}
                        >
                          {item.checked && <Check className="h-3 w-3" strokeWidth={2.5} />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-[13.5px] font-semibold leading-snug transition ${
                              item.checked
                                ? 'text-[var(--text-muted)] line-through'
                                : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {amountLabel && (
                              <strong className="mr-1.5 font-extrabold text-[var(--misanga-blue)]">
                                {amountLabel}
                              </strong>
                            )}
                            <span>{item.name}</span>
                          </div>
                          {item.sourceRecipes.length > 0 && (
                            <div className="truncate text-[11px] text-[var(--text-muted)]">
                              {item.sourceRecipes.join(' · ')}
                            </div>
                          )}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => removeGroceryItem(item.id)}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--berry-alert)]"
                        aria-label={`Remove ${item.name}`}
                      >
                        <X className="h-3.5 w-3.5" strokeWidth={1.6} />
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

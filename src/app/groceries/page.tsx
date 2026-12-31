'use client';

import { FormEvent, useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, Plus, Trash2, X } from 'lucide-react';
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
    <div className="mx-auto max-w-3xl px-5 py-6 sm:px-8 sm:py-10">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border-soft)] pb-5">
        <div>
          <p className="mb-1 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
            Market List
          </p>
          <h1 className="font-serif text-3xl font-medium tracking-tight text-[var(--text-primary)]">
            Groceries
          </h1>
        </div>

        {groceryList.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="mr-1 text-xs text-[var(--text-muted)]">
              {remainingCount} left
            </span>
            {checkedCount > 0 && (
              <button
                type="button"
                onClick={clearCheckedGroceries}
                className="h-8 rounded-full border border-[var(--sage)]/35 bg-[var(--sage-soft)] px-3 text-xs font-medium text-[var(--sage)]"
              >
                Clear checked ({checkedCount})
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Clear your entire grocery list?')) {
                  clearAllGroceries();
                }
              }}
              className="flex h-8 items-center gap-1 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-muted)] hover:border-[var(--clay-alert)] hover:text-[var(--clay-alert)]"
            >
              <Trash2 className="h-3 w-3" strokeWidth={1.5} />
              Clear all
            </button>
          </div>
        )}
      </header>

      {/* Clean Quick Add */}
      <form onSubmit={handleSubmit} className="mb-6 flex gap-2">
        <input
          type="text"
          value={quickInput}
          onChange={(e) => setQuickInput(e.target.value)}
          placeholder='Add an item (e.g. "2 yellow onions" or "1 cup cream")'
          className="h-10 flex-1 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 text-[13px] text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)]"
          aria-label="Add grocery item"
        />
        <button
          type="submit"
          className="flex h-9 items-center justify-center gap-1 self-center rounded-full bg-[var(--accent-primary)] px-4 text-[13px] font-medium tracking-wide text-[var(--accent-ink)] hover:bg-[var(--accent-primary-hover)]"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
          Add
        </button>
      </form>

      {groceryList.length === 0 ? (
        <div className="card-editorial flex flex-col items-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-14 text-center">
          <MisangaAvatar state="empty" size="xl" className="mb-4" />
          <h2 className="font-serif text-xl font-medium text-[var(--text-primary)]">
            Your basket is empty
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-[var(--text-secondary)]">
            Send ingredients from any recipe and duplicates like onions and garlic merge automatically by aisle.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex h-9 items-center rounded-full bg-[var(--accent-primary)] px-4 text-[13px] font-medium tracking-wide text-[var(--accent-ink)] hover:bg-[var(--accent-primary-hover)]"
          >
            Browse recipes
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {groupedByAisle.map(({ aisle, items }) => (
            <section
              key={aisle}
              className="card-editorial overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)]"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-soft)] bg-[var(--bg-canvas)] px-4 py-2.5">
                <h2 className="font-serif text-sm italic text-[var(--text-secondary)]">
                  {aisle}
                </h2>
                <span className="text-[11px] text-[var(--text-muted)]">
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
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border transition ${
                            item.checked
                              ? 'border-[var(--sage)] bg-[var(--sage)] text-[#FFFDFB]'
                              : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                          }`}
                        >
                          {item.checked && <Check className="h-2.5 w-2.5" strokeWidth={2.2} />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-[13.5px] leading-snug ${
                              item.checked
                                ? 'text-[var(--text-muted)] line-through'
                                : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {amountLabel && (
                              <strong className="mr-1.5 font-semibold text-[var(--accent-primary)]">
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
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--clay-alert)]"
                        aria-label={`Remove ${item.name}`}
                      >
                        <X className="h-3.5 w-3.5" strokeWidth={1.5} />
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

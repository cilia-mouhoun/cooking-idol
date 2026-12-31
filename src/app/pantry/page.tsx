'use client';

import { FormEvent, useMemo, useState } from 'react';
import {
  Check,
  Edit3,
  FolderPlus,
  Plus,
  ShoppingBasket,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { normalizePantryKey, QUICK_ADD_STAPLES } from '@/lib/pantry';
import { MarketPantryTabs } from '@/components/MarketPantryTabs';
import { EmptyPantryShelf } from '@/components/illustrations/EmptyStateIllustrations';
import { PantryItem } from '@/types/recipe';

export default function PantryPage() {
  const {
    pantryItems,
    pantryCategories,
    addPantryItem,
    updatePantryItem,
    togglePantryItemStock,
    removePantryItem,
    addPantryCategory,
    renamePantryCategory,
    deletePantryCategory,
    addManualGroceryLine,
    resetDefaultPantry,
  } = useApp();

  // Add item form state
  const [itemInput, setItemInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('auto');

  // Filter & custom category state
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('all');
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  // Inline category rename state
  const [renamingCatId, setRenamingCatId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');

  // Inline item edit state
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editNote, setEditNote] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');

  const stockedCount = useMemo(
    () => pantryItems.filter((i) => i.inStock).length,
    [pantryItems]
  );
  const outCount = pantryItems.length - stockedCount;

  const stockedKeys = useMemo(() => {
    const set = new Set<string>();
    for (const item of pantryItems) {
      if (item.inStock) {
        set.add(normalizePantryKey(item.canonicalName || item.name));
      }
    }
    return set;
  }, [pantryItems]);

  const availableQuickStaples = useMemo(
    () =>
      QUICK_ADD_STAPLES.filter(
        (s) => !stockedKeys.has(normalizePantryKey(s.name))
      ),
    [stockedKeys]
  );

  const groupedByCategory = useMemo(() => {
    const targetCats =
      activeCategoryFilter === 'all'
        ? pantryCategories
        : pantryCategories.filter((c) => c.id === activeCategoryFilter);

    return targetCats
      .map((cat) => {
        const items = pantryItems
          .filter((i) => i.categoryId === cat.id)
          .sort((a, b) => Number(b.inStock) - Number(a.inStock));
        return { category: cat, items };
      })
      .filter((group) => activeCategoryFilter !== 'all' || group.items.length > 0 || group.category.isCustom);
  }, [pantryCategories, pantryItems, activeCategoryFilter]);

  const handleAddItem = (e: FormEvent) => {
    e.preventDefault();
    if (!itemInput.trim()) return;
    addPantryItem(itemInput, {
      categoryId: selectedCategoryId === 'auto' ? undefined : selectedCategoryId,
      quantityNote: noteInput.trim() || undefined,
    });
    setItemInput('');
    setNoteInput('');
  };

  const handleCreateCategory = (e: FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    const created = addPantryCategory(newCategoryName);
    setNewCategoryName('');
    setAddingCategory(false);
    if (created) {
      setSelectedCategoryId(created.id);
    }
  };

  const beginRenameCategory = (catId: string, currentName: string) => {
    setRenamingCatId(catId);
    setRenameDraft(currentName);
  };

  const saveRenameCategory = (catId: string) => {
    if (renameDraft.trim()) {
      renamePantryCategory(catId, renameDraft.trim());
    }
    setRenamingCatId(null);
    setRenameDraft('');
  };

  const beginEditItem = (item: PantryItem) => {
    setEditingItemId(item.id);
    setEditName(item.name);
    setEditNote(item.quantityNote ?? '');
    setEditCategoryId(item.categoryId);
  };

  const saveEditItem = (id: string) => {
    if (!editName.trim()) return;
    updatePantryItem(id, {
      name: editName.trim(),
      quantityNote: editNote,
      categoryId: editCategoryId,
    });
    setEditingItemId(null);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-5 sm:px-7 sm:py-8">
      <header className="mb-5 space-y-3 border-b border-[var(--border-soft)] pb-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--misanga-blue)]">
              Kitchen Inventory
            </span>
            <h1 className="font-serif text-3xl font-medium tracking-tight text-[var(--text-primary)]">
              My Pantry
            </h1>
          </div>

          <span className="text-xs font-semibold text-[var(--text-muted)]">
            {stockedCount} stocked{outCount > 0 ? ` · ${outCount} out` : ''}
          </span>
        </div>

        <MarketPantryTabs />
      </header>

      {/* Quick-Add Form Card */}
      <section className="card-storybook mb-5 rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <form onSubmit={handleAddItem} className="space-y-2.5">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={itemInput}
              onChange={(e) => setItemInput(e.target.value)}
              placeholder='Add items (e.g. "olive oil, lemon, thyme")'
              aria-label="Add pantry items"
              className="h-9 w-full rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-4 text-sm font-medium text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--misanga-blue)] sm:flex-1"
            />
            <button
              type="submit"
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-full bg-[var(--misanga-blue)] px-4 text-[13px] font-bold text-[#FFFDFB] transition hover:opacity-92"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2} />
              Add
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Qty / note (optional)"
              aria-label="Quantity or note"
              className="h-8 min-w-[160px] flex-1 rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 text-xs font-medium text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--misanga-blue)]"
            />
            <select
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              aria-label="Choose pantry category"
              className="h-8 rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-secondary)] outline-none focus:border-[var(--misanga-blue)]"
            >
              <option value="auto">Auto-detect category</option>
              {pantryCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </form>

        {availableQuickStaples.length > 0 && (
          <div className="mt-3.5 border-t border-[var(--border-soft)] pt-3">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--text-muted)]">
              Quick-add staples
            </div>
            <div className="flex flex-wrap gap-1.5">
              {availableQuickStaples.map((staple) => (
                <button
                  key={staple.name}
                  type="button"
                  onClick={() => {
                    const fallbackCat = pantryCategories.some(
                      (c) => c.id === staple.defaultCategoryId
                    )
                      ? staple.defaultCategoryId
                      : undefined;
                    addPantryItem(staple.name, { categoryId: fallbackCat });
                  }}
                  className="inline-flex h-7 items-center gap-1 rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[var(--herb-green)] hover:bg-[var(--herb-soft)] hover:text-[var(--herb-green)]"
                >
                  <Plus className="h-3 w-3" strokeWidth={2} />
                  {staple.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Category Filter & Custom Category Creator */}
      <section className="mb-5 space-y-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveCategoryFilter('all')}
            className={`inline-flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-bold transition ${
              activeCategoryFilter === 'all'
                ? 'border-[var(--misanga-blue)] bg-[var(--misanga-sky)] text-[var(--misanga-blue)]'
                : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--misanga-blue-light)]'
            }`}
          >
            All ({pantryItems.length})
          </button>

          {pantryCategories.map((cat) => {
            const count = pantryItems.filter((i) => i.categoryId === cat.id).length;
            const active = activeCategoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategoryFilter(cat.id)}
                className={`inline-flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-semibold transition ${
                  active
                    ? 'border-[var(--misanga-blue)] bg-[var(--misanga-sky)] text-[var(--misanga-blue)]'
                    : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--misanga-blue-light)]'
                }`}
              >
                <span>{cat.name}</span>
                <span className="text-[10.5px] opacity-75">{count}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setAddingCategory((v) => !v)}
            className="inline-flex h-8 items-center gap-1 rounded-full border border-dashed border-[var(--accent-rose)]/60 bg-[var(--accent-rose-soft)]/70 px-3 text-xs font-bold text-[var(--accent-rose)] transition hover:border-[var(--accent-rose)]"
          >
            <FolderPlus className="h-3.5 w-3.5" strokeWidth={1.8} />
            Category
          </button>
        </div>

        {addingCategory && (
          <form
            onSubmit={handleCreateCategory}
            className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-2.5"
          >
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder='New category name (e.g. "Asian Pantry")'
              aria-label="New pantry category name"
              autoFocus
              className="h-8 flex-1 rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--misanga-blue)]"
            />
            <button
              type="submit"
              className="inline-flex h-8 items-center rounded-full bg-[var(--accent-rose)] px-3.5 text-xs font-bold text-[var(--accent-rose-ink)] hover:bg-[var(--accent-rose-hover)]"
            >
              Create
            </button>
            <button
              type="button"
              onClick={() => {
                setAddingCategory(false);
                setNewCategoryName('');
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
              aria-label="Cancel new category"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </form>
        )}
      </section>

      {/* Pantry Categories & Items */}
      {pantryItems.length === 0 && groupedByCategory.every((g) => g.items.length === 0) ? (
        <div className="card-storybook flex flex-col items-center rounded-3xl border border-dashed border-[var(--border-soft)] bg-[var(--bg-surface)] px-6 py-12 text-center">
          <EmptyPantryShelf />
          <h2 className="font-serif mt-3 text-xl font-medium text-[var(--text-primary)]">
            Your pantry shelves are empty
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-[var(--text-secondary)]">
            Add what you keep on hand to skip staples when building grocery lists and rank recipes you can cook tonight.
          </p>
          <button
            type="button"
            onClick={resetDefaultPantry}
            className="mt-5 inline-flex h-9 items-center rounded-full bg-[var(--accent-rose)] px-5 text-[13px] font-bold text-[var(--accent-rose-ink)] hover:bg-[var(--accent-rose-hover)]"
          >
            Load starter staples
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {groupedByCategory.map(({ category, items }) => {
            const catStocked = items.filter((i) => i.inStock).length;
            const isRenaming = renamingCatId === category.id;

            return (
              <section
                key={category.id}
                className="card-storybook overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)]"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[var(--border-soft)] bg-[var(--misanga-sky)]/55 px-4 py-2">
                  {isRenaming ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        saveRenameCategory(category.id);
                      }}
                      className="flex flex-1 items-center gap-1.5"
                    >
                      <input
                        type="text"
                        value={renameDraft}
                        onChange={(e) => setRenameDraft(e.target.value)}
                        aria-label="Rename category"
                        autoFocus
                        className="h-7 flex-1 rounded-full border border-[var(--misanga-blue)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] outline-none"
                      />
                      <button
                        type="submit"
                        aria-label="Save category name"
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--herb-green)] text-[#FFFDFB]"
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setRenamingCatId(null)}
                        aria-label="Cancel rename"
                        className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-center gap-2">
                        <h2 className="font-serif text-sm italic text-[var(--misanga-blue)]">
                          {category.name}
                        </h2>
                        <span className="text-[11px] font-bold text-[var(--text-muted)]">
                          {catStocked}/{items.length}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => beginRenameCategory(category.id, category.name)}
                          aria-label={`Rename ${category.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--misanga-blue)]"
                        >
                          <Edit3 className="h-3 w-3" strokeWidth={1.7} />
                        </button>
                        <button
                          type="button"
                          disabled={pantryCategories.length <= 1}
                          onClick={() => {
                            if (
                              items.length === 0 ||
                              window.confirm(
                                `Delete "${category.name}"? Any items inside will move to another category.`
                              )
                            ) {
                              deletePantryCategory(category.id);
                              if (activeCategoryFilter === category.id) {
                                setActiveCategoryFilter('all');
                              }
                            }
                          }}
                          aria-label={`Delete ${category.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--berry-alert)] disabled:opacity-35"
                        >
                          <Trash2 className="h-3 w-3" strokeWidth={1.7} />
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {items.length === 0 ? (
                  <p className="px-4 py-4 text-xs text-[var(--text-muted)]">
                    No items in this category yet. Use the form above to add some!
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--border-soft)]">
                    {items.map((item) => {
                      const isEditing = editingItemId === item.id;

                      if (isEditing) {
                        return (
                          <li key={item.id} className="bg-[var(--bg-canvas)]/70 px-4 py-3">
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                saveEditItem(item.id);
                              }}
                              className="space-y-2"
                            >
                              <div className="flex flex-wrap gap-2">
                                <input
                                  type="text"
                                  value={editName}
                                  onChange={(e) => setEditName(e.target.value)}
                                  aria-label="Edit item name"
                                  className="h-8 min-w-[140px] flex-1 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--misanga-blue)]"
                                />
                                <input
                                  type="text"
                                  value={editNote}
                                  onChange={(e) => setEditNote(e.target.value)}
                                  placeholder="Qty / note"
                                  aria-label="Edit quantity note"
                                  className="h-8 w-36 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] outline-none focus:border-[var(--misanga-blue)]"
                                />
                              </div>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <select
                                  value={editCategoryId}
                                  onChange={(e) => setEditCategoryId(e.target.value)}
                                  aria-label="Move item category"
                                  className="h-8 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-secondary)] outline-none focus:border-[var(--misanga-blue)]"
                                >
                                  {pantryCategories.map((c) => (
                                    <option key={c.id} value={c.id}>
                                      {c.name}
                                    </option>
                                  ))}
                                </select>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setEditingItemId(null)}
                                    className="h-8 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-secondary)]"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="submit"
                                    className="h-8 rounded-full bg-[var(--herb-green)] px-3.5 text-xs font-bold text-[#FFFDFB]"
                                  >
                                    Save
                                  </button>
                                </div>
                              </div>
                            </form>
                          </li>
                        );
                      }

                      return (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-2 px-3 py-0.5"
                        >
                          <button
                            type="button"
                            onClick={() => togglePantryItemStock(item.id)}
                            className="flex min-h-[42px] flex-1 items-center gap-3 px-1.5 py-1.5 text-left"
                            aria-label={`Mark ${item.name} as ${item.inStock ? 'out of stock' : 'in stock'}`}
                          >
                            <span
                              className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border-2 transition ${
                                item.inStock
                                  ? 'check-pop border-[var(--herb-green)] bg-[var(--herb-green)] text-[#FFFDFB]'
                                  : 'border-[var(--border-soft)] bg-[var(--bg-surface)]'
                              }`}
                            >
                              {item.inStock && <Check className="h-3 w-3" strokeWidth={2.5} />}
                            </span>

                            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                              <span
                                className={`text-[13.5px] font-semibold leading-snug transition ${
                                  item.inStock
                                    ? 'text-[var(--text-primary)]'
                                    : 'text-[var(--text-muted)] line-through'
                                }`}
                              >
                                {item.name}
                              </span>
                              {item.quantityNote && (
                                <span className="rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                                  {item.quantityNote}
                                </span>
                              )}
                              {!item.inStock && (
                                <span className="rounded-full bg-[var(--accent-rose-soft)] px-2 py-0.5 text-[10.5px] font-bold text-[var(--berry-alert)]">
                                  Out
                                </span>
                              )}
                            </div>
                          </button>

                          <div className="flex shrink-0 items-center gap-1">
                            {!item.inStock && (
                              <button
                                type="button"
                                onClick={() => addManualGroceryLine(item.name)}
                                className="inline-flex h-7 items-center gap-1 rounded-full bg-[var(--herb-soft)] px-2.5 text-[11px] font-bold text-[var(--herb-green)] transition hover:bg-[var(--herb-green)] hover:text-[#FFFDFB]"
                                aria-label={`Add ${item.name} to groceries`}
                              >
                                <ShoppingBasket className="h-3 w-3" strokeWidth={1.8} />
                                + Groceries
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => beginEditItem(item)}
                              aria-label={`Edit ${item.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--misanga-blue)]"
                            >
                              <Edit3 className="h-3.5 w-3.5" strokeWidth={1.6} />
                            </button>
                            <button
                              type="button"
                              onClick={() => removePantryItem(item.id)}
                              aria-label={`Remove ${item.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--berry-alert)]"
                            >
                              <X className="h-3.5 w-3.5" strokeWidth={1.6} />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

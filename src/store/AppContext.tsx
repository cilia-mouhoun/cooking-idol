'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActiveCookSession,
  CookingTimer,
  CookViewMode,
  GroceryItem,
  Ingredient,
  PantryCategory,
  PantryItem,
  Recipe,
  ThemeMode,
  ToastMessage,
  UnitSystem,
} from '@/types/recipe';
import { STARTER_RECIPES } from '@/data/starterRecipes';
import {
  DEFAULT_PANTRY_CATEGORIES,
  DEFAULT_PANTRY_ITEMS,
  detectPantryCategoryId,
  formatPantryItemLabel,
  normalizePantryKey,
} from '@/lib/pantry';
import { loadPersistedValue, savePersistedValue } from '@/lib/storage/persistence';
import { mergeIngredientsIntoGroceryList } from '@/lib/grocery/merger';
import { parseIngredientLine } from '@/lib/parser/ingredientParser';
import {
  playTimerChime,
  requestNotificationPermissionIfNeeded,
  triggerTimerNotification,
} from '@/lib/audio/chime';

interface CookbookBackupPayload {
  app: 'cooking-idol';
  version: number;
  exportedAt: string;
  theme: ThemeMode;
  unitSystem: UnitSystem;
  recipes: Recipe[];
  groceryList: GroceryItem[];
  pantryCategories?: PantryCategory[];
  pantryItems?: PantryItem[];
}

interface AppContextValue {
  hydrated: boolean;
  recipes: Recipe[];
  groceryList: GroceryItem[];
  pantryItems: PantryItem[];
  pantryCategories: PantryCategory[];
  cookSessions: ActiveCookSession[];
  activeCookRecipeId: string | null;
  timers: CookingTimer[];
  theme: ThemeMode;
  unitSystem: UnitSystem;
  toasts: ToastMessage[];
  hasAlertingTimer: boolean;
  misangaPulse: number;
  settingsOpen: boolean;

  setSettingsOpen: (open: boolean) => void;
  triggerMisangaHop: () => void;

  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setUnitSystem: (system: UnitSystem) => void;
  toggleUnitSystem: () => void;

  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;

  // Recipes CRUD, Favorites & Notes
  getRecipeById: (id: string) => Recipe | undefined;
  addRecipe: (
    recipe: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt' | 'cookCount' | 'lastCookedAt'> &
      Partial<Pick<Recipe, 'id' | 'cookCount' | 'lastCookedAt'>>
  ) => Recipe;
  updateRecipe: (id: string, patch: Partial<Recipe>) => void;
  deleteRecipe: (id: string) => void;
  toggleFavorite: (id: string) => void;
  logCookedToday: (id: string) => void;

  // Backup / Restore
  exportCookbookJson: () => string;
  importCookbookJson: (rawJson: string) => { ok: boolean; count?: number; error?: string };

  // Groceries
  addIngredientsToGroceries: (
    entries: Array<{ ingredient: Ingredient; recipeTitle?: string }>,
    options?: { scale?: number; unitSystem?: UnitSystem; skippedPantryCount?: number }
  ) => void;
  addManualGroceryLine: (line: string) => void;
  toggleGroceryItem: (id: string) => void;
  removeGroceryItem: (id: string) => void;
  clearCheckedGroceries: () => void;
  clearAllGroceries: () => void;

  // Customizable Pantry
  addPantryItem: (
    rawInput: string,
    options?: { categoryId?: string; quantityNote?: string }
  ) => void;
  updatePantryItem: (
    id: string,
    patch: Partial<Pick<PantryItem, 'name' | 'categoryId' | 'quantityNote' | 'inStock'>>
  ) => void;
  togglePantryItemStock: (id: string) => void;
  removePantryItem: (id: string) => void;
  addPantryCategory: (name: string) => PantryCategory | null;
  renamePantryCategory: (id: string, name: string) => void;
  deletePantryCategory: (id: string) => void;
  moveCheckedGroceriesToPantry: () => void;
  resetDefaultPantry: () => void;

  // Cook Mode multi-recipe tabs
  openCookSession: (
    recipeId: string,
    options?: { scaleMultiplier?: number; unitSystem?: UnitSystem }
  ) => void;
  setActiveCookTab: (recipeId: string) => void;
  closeCookSession: (recipeId: string) => void;
  updateCookSession: (recipeId: string, patch: Partial<ActiveCookSession>) => void;
  toggleSessionIngredient: (recipeId: string, ingredientId: string) => void;
  toggleSessionStep: (recipeId: string, stepId: string) => void;
  setSessionViewMode: (recipeId: string, mode: CookViewMode) => void;
  resetCookSession: (recipeId: string) => void;

  // Timers
  startTimer: (params: {
    label: string;
    durationSeconds: number;
    recipeId?: string | null;
    recipeTitle?: string | null;
  }) => void;
  toggleTimerPause: (timerId: string) => void;
  adjustTimer: (timerId: string, deltaSeconds: number) => void;
  dismissTimer: (timerId: string) => void;
  dismissDoneTimers: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const MAX_COOK_TABS = 4;

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [recipes, setRecipes] = useState<Recipe[]>(STARTER_RECIPES);
  const [groceryList, setGroceryList] = useState<GroceryItem[]>([]);
  const [pantryCategories, setPantryCategories] =
    useState<PantryCategory[]>(DEFAULT_PANTRY_CATEGORIES);
  const [pantryItems, setPantryItems] = useState<PantryItem[]>(DEFAULT_PANTRY_ITEMS);
  const [cookSessions, setCookSessions] = useState<ActiveCookSession[]>([]);
  const [activeCookRecipeId, setActiveCookRecipeId] = useState<string | null>(null);
  const [timers, setTimers] = useState<CookingTimer[]>([]);
  const [theme, setThemeState] = useState<ThemeMode>('light');
  const [unitSystem, setUnitSystemState] = useState<UnitSystem>('imperial');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [misangaPulse, setMisangaPulse] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const alertedIdsRef = useRef<Set<string>>(new Set());

  const triggerMisangaHop = useCallback(() => {
    setMisangaPulse((n) => n + 1);
  }, []);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Hydrate offline-first state from IndexedDB
  useEffect(() => {
    let active = true;
    async function hydrate() {
      const [
        savedRecipes,
        savedGroceries,
        savedPantryCategories,
        savedPantryItems,
        savedSessions,
        savedActiveId,
        savedTimers,
        savedTheme,
        savedUnits,
      ] = await Promise.all([
        loadPersistedValue<Recipe[]>('recipes'),
        loadPersistedValue<GroceryItem[]>('groceryList'),
        loadPersistedValue<PantryCategory[]>('pantryCategories'),
        loadPersistedValue<PantryItem[]>('pantryItems'),
        loadPersistedValue<ActiveCookSession[]>('cookSessions'),
        loadPersistedValue<string | null>('activeCookRecipeId'),
        loadPersistedValue<CookingTimer[]>('timers'),
        loadPersistedValue<ThemeMode>('theme'),
        loadPersistedValue<UnitSystem>('unitSystem'),
      ]);

      if (!active) return;

      if (savedRecipes && savedRecipes.length > 0) setRecipes(savedRecipes);
      if (savedGroceries) setGroceryList(savedGroceries);
      if (savedPantryCategories !== null && savedPantryCategories.length > 0) {
        setPantryCategories(savedPantryCategories);
      }
      if (savedPantryItems !== null) {
        setPantryItems(savedPantryItems);
      }
      if (savedSessions) setCookSessions(savedSessions);
      if (savedActiveId !== undefined) setActiveCookRecipeId(savedActiveId);
      if (savedTimers) {
        const now = Date.now();
        setTimers(
          savedTimers.map((t) => {
            if (t.status === 'running' && t.endAt) {
              const remaining = Math.max(0, Math.round((t.endAt - now) / 1000));
              return {
                ...t,
                remainingSeconds: remaining,
                status: remaining === 0 ? 'done' : 'running',
              };
            }
            return t;
          })
        );
      }
      if (savedTheme === 'dark' || savedTheme === 'light') {
        setThemeState(savedTheme);
      }
      if (savedUnits === 'imperial' || savedUnits === 'metric') {
        setUnitSystemState(savedUnits);
      }
      setHydrated(true);
    }
    hydrate();
    return () => {
      active = false;
    };
  }, []);

  // Apply theme class to <html>
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Persist slices post-hydration
  useEffect(() => {
    if (!hydrated) return;
    savePersistedValue('recipes', recipes);
  }, [hydrated, recipes]);

  useEffect(() => {
    if (!hydrated) return;
    savePersistedValue('groceryList', groceryList);
  }, [hydrated, groceryList]);

  useEffect(() => {
    if (!hydrated) return;
    savePersistedValue('pantryCategories', pantryCategories);
  }, [hydrated, pantryCategories]);

  useEffect(() => {
    if (!hydrated) return;
    savePersistedValue('pantryItems', pantryItems);
  }, [hydrated, pantryItems]);

  useEffect(() => {
    if (!hydrated) return;
    savePersistedValue('cookSessions', cookSessions);
  }, [hydrated, cookSessions]);

  useEffect(() => {
    if (!hydrated) return;
    savePersistedValue('activeCookRecipeId', activeCookRecipeId);
  }, [hydrated, activeCookRecipeId]);

  useEffect(() => {
    if (!hydrated) return;
    savePersistedValue('timers', timers);
  }, [hydrated, timers]);

  useEffect(() => {
    if (!hydrated) return;
    savePersistedValue('theme', theme);
  }, [hydrated, theme]);

  useEffect(() => {
    if (!hydrated) return;
    savePersistedValue('unitSystem', unitSystem);
  }, [hydrated, unitSystem]);

  // Wall-clock accurate timer tick + gentle completion chime
  useEffect(() => {
    const interval = setInterval(() => {
      setTimers((prev) => {
        if (!prev.some((t) => t.status === 'running')) return prev;
        const now = Date.now();
        let changed = false;
        let finishedAny = false;

        const next = prev.map((timer) => {
          if (timer.status !== 'running' || !timer.endAt) return timer;
          const remaining = Math.max(0, Math.ceil((timer.endAt - now) / 1000));
          if (remaining === timer.remainingSeconds && remaining > 0) return timer;
          changed = true;
          if (remaining === 0) {
            if (!alertedIdsRef.current.has(timer.id)) {
              alertedIdsRef.current.add(timer.id);
              finishedAny = true;
              playTimerChime();
              triggerTimerNotification(timer.label);
            }
            return { ...timer, remainingSeconds: 0, status: 'done' as const, endAt: null };
          }
          return { ...timer, remainingSeconds: remaining };
        });

        if (finishedAny) {
          setMisangaPulse((n) => n + 1);
        }

        return changed ? next : prev;
      });
    }, 500);

    return () => clearInterval(interval);
  }, []);

  const setTheme = useCallback((t: ThemeMode) => setThemeState(t), []);
  const toggleTheme = useCallback(
    () => setThemeState((prev) => (prev === 'light' ? 'dark' : 'light')),
    []
  );
  const setUnitSystem = useCallback((s: UnitSystem) => setUnitSystemState(s), []);
  const toggleUnitSystem = useCallback(
    () => setUnitSystemState((prev) => (prev === 'imperial' ? 'metric' : 'imperial')),
    []
  );

  const getRecipeById = useCallback(
    (id: string) => recipes.find((r) => r.id === id),
    [recipes]
  );

  const addRecipe = useCallback<AppContextValue['addRecipe']>(
    (input) => {
      const now = new Date().toISOString();
      const created: Recipe = {
        ...input,
        id: input.id ?? `rec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        isFavorite: input.isFavorite ?? false,
        cookCount: input.cookCount ?? 0,
        lastCookedAt: input.lastCookedAt ?? null,
        createdAt: now,
        updatedAt: now,
      };
      setRecipes((prev) => [created, ...prev]);
      triggerMisangaHop();
      showToast(`Saved "${created.title}"!`, 'success');
      return created;
    },
    [showToast, triggerMisangaHop]
  );

  const updateRecipe = useCallback((id: string, patch: Partial<Recipe>) => {
    setRecipes((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, ...patch, updatedAt: new Date().toISOString() } : r
      )
    );
  }, []);

  const deleteRecipe = useCallback(
    (id: string) => {
      setRecipes((prev) => prev.filter((r) => r.id !== id));
      setCookSessions((prev) => prev.filter((s) => s.recipeId !== id));
      setActiveCookRecipeId((prev) => (prev === id ? null : prev));
      showToast('Recipe removed.', 'info');
    },
    [showToast]
  );

  const toggleFavorite = useCallback(
    (id: string) => {
      setRecipes((prev) =>
        prev.map((r) => {
          if (r.id !== id) return r;
          const nextFav = !r.isFavorite;
          showToast(
            nextFav ? `Saved "${r.title}" to Favorites` : `Removed "${r.title}" from Favorites`,
            'info'
          );
          return { ...r, isFavorite: nextFav, updatedAt: new Date().toISOString() };
        })
      );
    },
    [showToast]
  );

  const logCookedToday = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      setRecipes((prev) =>
        prev.map((r) =>
          r.id === id
            ? { ...r, cookCount: r.cookCount + 1, lastCookedAt: now, updatedAt: now }
            : r
        )
      );
      triggerMisangaHop();
      showToast('Logged as cooked today! Yay, Chef!', 'success');
    },
    [showToast, triggerMisangaHop]
  );

  const exportCookbookJson = useCallback(() => {
    const payload: CookbookBackupPayload = {
      app: 'cooking-idol',
      version: 2,
      exportedAt: new Date().toISOString(),
      theme,
      unitSystem,
      recipes,
      groceryList,
      pantryCategories,
      pantryItems,
    };
    return JSON.stringify(payload, null, 2);
  }, [theme, unitSystem, recipes, groceryList, pantryCategories, pantryItems]);

  const importCookbookJson = useCallback(
    (rawJson: string): { ok: boolean; count?: number; error?: string } => {
      try {
        const parsed = JSON.parse(rawJson) as Partial<CookbookBackupPayload>;
        if (!parsed || !Array.isArray(parsed.recipes)) {
          return { ok: false, error: 'That file does not look like a valid Cooking Idol backup.' };
        }
        const validRecipes = parsed.recipes.filter(
          (r): r is Recipe =>
            Boolean(r) &&
            typeof r.id === 'string' &&
            typeof r.title === 'string' &&
            Array.isArray(r.ingredients) &&
            Array.isArray(r.steps)
        );
        if (validRecipes.length === 0) {
          return { ok: false, error: 'No valid recipes were found in this backup file.' };
        }

        // Replace recipes & restore optional preferences cleanly (backwards-compatible with v1 backups)
        setRecipes(validRecipes);
        if (Array.isArray(parsed.groceryList)) {
          setGroceryList(parsed.groceryList);
        }
        if (Array.isArray(parsed.pantryCategories) && parsed.pantryCategories.length > 0) {
          const validCats = parsed.pantryCategories.filter(
            (c): c is PantryCategory =>
              Boolean(c) && typeof c.id === 'string' && typeof c.name === 'string'
          );
          if (validCats.length > 0) {
            setPantryCategories(validCats);
          }
        }
        if (Array.isArray(parsed.pantryItems)) {
          const validItems = parsed.pantryItems.filter(
            (i): i is PantryItem =>
              Boolean(i) &&
              typeof i.id === 'string' &&
              typeof i.name === 'string' &&
              typeof i.categoryId === 'string'
          );
          setPantryItems(validItems);
        }
        if (parsed.theme === 'light' || parsed.theme === 'dark') {
          setThemeState(parsed.theme);
        }
        if (parsed.unitSystem === 'imperial' || parsed.unitSystem === 'metric') {
          setUnitSystemState(parsed.unitSystem);
        }
        triggerMisangaHop();
        showToast(`Restored ${validRecipes.length} recipe${validRecipes.length > 1 ? 's' : ''}!`, 'success');
        return { ok: true, count: validRecipes.length };
      } catch {
        return { ok: false, error: 'Could not read that JSON file. Please pick a Cooking Idol backup.' };
      }
    },
    [showToast, triggerMisangaHop]
  );

  const addIngredientsToGroceries = useCallback<AppContextValue['addIngredientsToGroceries']>(
    (entries, options) => {
      if (entries.length === 0) return;
      const result = mergeIngredientsIntoGroceryList(groceryList, entries, options);
      setGroceryList(result.items);
      const parts: string[] = [];
      if (result.addedCount > 0) parts.push(`${result.addedCount} added`);
      if (result.mergedCount > 0) parts.push(`${result.mergedCount} merged`);
      const skipCount = options?.skippedPantryCount ?? 0;
      const summary = parts.length > 0 ? parts.join(', ') : '0 added';
      const skipSuffix = skipCount > 0 ? ` · skipped ${skipCount} in pantry` : '';
      showToast(`Groceries updated (${summary}${skipSuffix})`, 'success');
    },
    [groceryList, showToast]
  );

  const addManualGroceryLine = useCallback(
    (line: string) => {
      const trimmed = line.trim();
      if (!trimmed) return;
      const ing = parseIngredientLine(trimmed);
      const result = mergeIngredientsIntoGroceryList(groceryList, [{ ingredient: ing }]);
      setGroceryList(result.items);
      showToast(
        result.mergedCount > 0 ? `Merged into ${ing.canonicalName}` : `Added ${ing.name}`,
        'success'
      );
    },
    [groceryList, showToast]
  );

  const toggleGroceryItem = useCallback((id: string) => {
    setGroceryList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  }, []);

  const removeGroceryItem = useCallback((id: string) => {
    setGroceryList((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearCheckedGroceries = useCallback(() => {
    setGroceryList((prev) => prev.filter((item) => !item.checked));
    showToast('Cleared checked items.', 'info');
  }, [showToast]);

  const clearAllGroceries = useCallback(() => {
    setGroceryList([]);
    showToast('Grocery list cleared.', 'info');
  }, [showToast]);

  const addPantryItem = useCallback<AppContextValue['addPantryItem']>(
    (rawInput, options) => {
      const tokens = rawInput
        .split(/[,;\n]+/)
        .map((t) => t.trim())
        .filter(Boolean);
      if (tokens.length === 0) return;

      const now = new Date().toISOString();
      let addedCount = 0;
      let restockedCount = 0;

      setPantryItems((prev) => {
        const next = prev.map((item) => ({ ...item }));
        for (const token of tokens) {
          const canonical = normalizePantryKey(token);
          if (!canonical) continue;
          const displayName = formatPantryItemLabel(token);
          const categoryId =
            options?.categoryId && pantryCategories.some((c) => c.id === options.categoryId)
              ? options.categoryId
              : detectPantryCategoryId(token, pantryCategories);
          const trimmedNote = options?.quantityNote?.trim();

          const existingIdx = next.findIndex(
            (i) => normalizePantryKey(i.canonicalName || i.name) === canonical
          );
          if (existingIdx !== -1) {
            next[existingIdx] = {
              ...next[existingIdx],
              inStock: true,
              categoryId: options?.categoryId ? categoryId : next[existingIdx].categoryId,
              quantityNote:
                trimmedNote !== undefined && trimmedNote !== ''
                  ? trimmedNote
                  : next[existingIdx].quantityNote,
              updatedAt: now,
            };
            restockedCount += 1;
          } else {
            next.unshift({
              id: `pan-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              name: displayName,
              canonicalName: canonical,
              categoryId,
              quantityNote: trimmedNote || undefined,
              inStock: true,
              updatedAt: now,
            });
            addedCount += 1;
          }
        }
        return next;
      });

      if (addedCount + restockedCount > 0) {
        triggerMisangaHop();
        if (tokens.length === 1) {
          showToast(
            addedCount > 0
              ? `Added ${formatPantryItemLabel(tokens[0])} to pantry`
              : `Marked ${formatPantryItemLabel(tokens[0])} back in stock`,
            'success'
          );
        } else {
          const parts: string[] = [];
          if (addedCount > 0) parts.push(`${addedCount} added`);
          if (restockedCount > 0) parts.push(`${restockedCount} restocked`);
          showToast(`Pantry updated (${parts.join(', ')})`, 'success');
        }
      }
    },
    [pantryCategories, showToast, triggerMisangaHop]
  );

  const updatePantryItem = useCallback<AppContextValue['updatePantryItem']>((id, patch) => {
    setPantryItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextName = patch.name !== undefined ? formatPantryItemLabel(patch.name) : item.name;
        const safeName = nextName || item.name;
        return {
          ...item,
          ...patch,
          name: safeName,
          canonicalName:
            patch.name !== undefined ? normalizePantryKey(safeName) : item.canonicalName,
          quantityNote:
            patch.quantityNote !== undefined
              ? patch.quantityNote.trim() || undefined
              : item.quantityNote,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  }, []);

  const togglePantryItemStock = useCallback((id: string) => {
    setPantryItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, inStock: !item.inStock, updatedAt: new Date().toISOString() }
          : item
      )
    );
  }, []);

  const removePantryItem = useCallback(
    (id: string) => {
      setPantryItems((prev) => prev.filter((item) => item.id !== id));
      showToast('Removed from pantry.', 'info');
    },
    [showToast]
  );

  const addPantryCategory = useCallback<AppContextValue['addPantryCategory']>(
    (name) => {
      const trimmed = name.trim();
      if (!trimmed) return null;
      const existing = pantryCategories.find(
        (c) => c.name.toLowerCase() === trimmed.toLowerCase()
      );
      if (existing) {
        showToast(`Category "${existing.name}" already exists.`, 'info');
        return existing;
      }
      const created: PantryCategory = {
        id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: trimmed,
        isCustom: true,
      };
      setPantryCategories((prev) => [...prev, created]);
      showToast(`Added "${created.name}" category`, 'success');
      return created;
    },
    [pantryCategories, showToast]
  );

  const renamePantryCategory = useCallback(
    (id: string, name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      setPantryCategories((prev) =>
        prev.map((c) => (c.id === id ? { ...c, name: trimmed } : c))
      );
      showToast(`Renamed category to "${trimmed}"`, 'info');
    },
    [showToast]
  );

  const deletePantryCategory = useCallback(
    (id: string) => {
      if (pantryCategories.length <= 1) {
        showToast('Keep at least one pantry category.', 'warning');
        return;
      }
      const remaining = pantryCategories.filter((c) => c.id !== id);
      const fallbackId = remaining[0].id;
      setPantryCategories(remaining);
      setPantryItems((prev) =>
        prev.map((item) =>
          item.categoryId === id
            ? { ...item, categoryId: fallbackId, updatedAt: new Date().toISOString() }
            : item
        )
      );
      showToast('Category removed.', 'info');
    },
    [pantryCategories, showToast]
  );

  const moveCheckedGroceriesToPantry = useCallback(() => {
    const checked = groceryList.filter((g) => g.checked);
    if (checked.length === 0) return;

    const now = new Date().toISOString();
    setPantryItems((prev) => {
      const next = prev.map((item) => ({ ...item }));
      for (const g of checked) {
        const canonical = normalizePantryKey(g.canonicalName || g.name);
        if (!canonical) continue;
        const existingIdx = next.findIndex(
          (i) => normalizePantryKey(i.canonicalName || i.name) === canonical
        );
        if (existingIdx !== -1) {
          next[existingIdx] = {
            ...next[existingIdx],
            inStock: true,
            updatedAt: now,
          };
        } else {
          next.unshift({
            id: `pan-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: formatPantryItemLabel(g.name),
            canonicalName: canonical,
            categoryId: detectPantryCategoryId(g.name, pantryCategories),
            inStock: true,
            updatedAt: now,
          });
        }
      }
      return next;
    });

    setGroceryList((prev) => prev.filter((g) => !g.checked));
    triggerMisangaHop();
    showToast(
      `Saved ${checked.length} item${checked.length > 1 ? 's' : ''} to your pantry`,
      'success'
    );
  }, [groceryList, pantryCategories, showToast, triggerMisangaHop]);

  const resetDefaultPantry = useCallback(() => {
    setPantryCategories(DEFAULT_PANTRY_CATEGORIES);
    setPantryItems(DEFAULT_PANTRY_ITEMS);
    triggerMisangaHop();
    showToast('Loaded starter pantry staples!', 'success');
  }, [showToast, triggerMisangaHop]);

  const openCookSession = useCallback<AppContextValue['openCookSession']>(
    (recipeId, options) => {
      setCookSessions((prev) => {
        const existing = prev.find((s) => s.recipeId === recipeId);
        if (existing) {
          return prev.map((s) =>
            s.recipeId === recipeId
              ? {
                  ...s,
                  scaleMultiplier: options?.scaleMultiplier ?? s.scaleMultiplier,
                  unitSystem: options?.unitSystem ?? s.unitSystem,
                }
              : s
          );
        }
        const created: ActiveCookSession = {
          recipeId,
          scaleMultiplier: options?.scaleMultiplier ?? 1,
          unitSystem: options?.unitSystem ?? unitSystem,
          currentStepIndex: 0,
          viewMode: 'focus',
          checkedIngredientIds: [],
          completedStepIds: [],
          startedAt: new Date().toISOString(),
          completedAt: null,
        };
        const trimmed = prev.length >= MAX_COOK_TABS ? prev.slice(1) : prev;
        return [...trimmed, created];
      });
      setActiveCookRecipeId(recipeId);
    },
    [unitSystem]
  );

  const setActiveCookTab = useCallback((recipeId: string) => {
    setActiveCookRecipeId(recipeId);
  }, []);

  const closeCookSession = useCallback((recipeId: string) => {
    setCookSessions((prev) => {
      const next = prev.filter((s) => s.recipeId !== recipeId);
      setActiveCookRecipeId((curr) => {
        if (curr !== recipeId) return curr;
        return next.length > 0 ? next[next.length - 1].recipeId : null;
      });
      return next;
    });
  }, []);

  const updateCookSession = useCallback((recipeId: string, patch: Partial<ActiveCookSession>) => {
    setCookSessions((prev) => prev.map((s) => (s.recipeId === recipeId ? { ...s, ...patch } : s)));
  }, []);

  const toggleSessionIngredient = useCallback((recipeId: string, ingredientId: string) => {
    setCookSessions((prev) =>
      prev.map((s) => {
        if (s.recipeId !== recipeId) return s;
        const exists = s.checkedIngredientIds.includes(ingredientId);
        return {
          ...s,
          checkedIngredientIds: exists
            ? s.checkedIngredientIds.filter((id) => id !== ingredientId)
            : [...s.checkedIngredientIds, ingredientId],
        };
      })
    );
  }, []);

  const toggleSessionStep = useCallback(
    (recipeId: string, stepId: string) => {
      let checkingDone = false;
      setCookSessions((prev) =>
        prev.map((s) => {
          if (s.recipeId !== recipeId) return s;
          const exists = s.completedStepIds.includes(stepId);
          if (!exists) checkingDone = true;
          return {
            ...s,
            completedStepIds: exists
              ? s.completedStepIds.filter((id) => id !== stepId)
              : [...s.completedStepIds, stepId],
          };
        })
      );
      if (checkingDone) {
        triggerMisangaHop();
      }
    },
    [triggerMisangaHop]
  );

  const setSessionViewMode = useCallback((recipeId: string, mode: CookViewMode) => {
    setCookSessions((prev) =>
      prev.map((s) => (s.recipeId === recipeId ? { ...s, viewMode: mode } : s))
    );
  }, []);

  const resetCookSession = useCallback((recipeId: string) => {
    setCookSessions((prev) =>
      prev.map((s) =>
        s.recipeId === recipeId
          ? {
              ...s,
              currentStepIndex: 0,
              checkedIngredientIds: [],
              completedStepIds: [],
              completedAt: null,
            }
          : s
      )
    );
  }, []);

  const startTimer = useCallback<AppContextValue['startTimer']>(
    ({ label, durationSeconds, recipeId = null, recipeTitle = null }) => {
      const safeDuration = Math.max(1, Math.round(durationSeconds));
      const now = Date.now();
      const timer: CookingTimer = {
        id: `timer-${now}-${Math.random().toString(36).slice(2, 6)}`,
        label,
        recipeId,
        recipeTitle,
        totalSeconds: safeDuration,
        remainingSeconds: safeDuration,
        status: 'running',
        startedAt: now,
        endAt: now + safeDuration * 1000,
      };
      setTimers((prev) => [...prev, timer]);
      showToast(`Started timer: ${label}`, 'info');
      requestNotificationPermissionIfNeeded();
    },
    [showToast]
  );

  const toggleTimerPause = useCallback((timerId: string) => {
    const now = Date.now();
    setTimers((prev) =>
      prev.map((t) => {
        if (t.id !== timerId) return t;
        if (t.status === 'running') {
          const remaining = t.endAt
            ? Math.max(0, Math.ceil((t.endAt - now) / 1000))
            : t.remainingSeconds;
          return { ...t, status: 'paused', remainingSeconds: remaining, endAt: null };
        }
        if (t.status === 'paused' && t.remainingSeconds > 0) {
          return { ...t, status: 'running', endAt: now + t.remainingSeconds * 1000 };
        }
        return t;
      })
    );
  }, []);

  const adjustTimer = useCallback((timerId: string, deltaSeconds: number) => {
    const now = Date.now();
    setTimers((prev) =>
      prev.map((t) => {
        if (t.id !== timerId) return t;
        const base =
          t.status === 'running' && t.endAt
            ? Math.max(0, Math.ceil((t.endAt - now) / 1000))
            : t.remainingSeconds;
        const nextRemaining = Math.max(1, base + deltaSeconds);
        alertedIdsRef.current.delete(t.id);
        return {
          ...t,
          remainingSeconds: nextRemaining,
          totalSeconds: Math.max(t.totalSeconds, nextRemaining),
          status: t.status === 'done' ? 'running' : t.status,
          endAt: t.status === 'running' || t.status === 'done' ? now + nextRemaining * 1000 : null,
        };
      })
    );
  }, []);

  const dismissTimer = useCallback((timerId: string) => {
    alertedIdsRef.current.delete(timerId);
    setTimers((prev) => prev.filter((t) => t.id !== timerId));
  }, []);

  const dismissDoneTimers = useCallback(() => {
    setTimers((prev) => {
      for (const t of prev) {
        if (t.status === 'done') alertedIdsRef.current.delete(t.id);
      }
      return prev.filter((t) => t.status !== 'done');
    });
  }, []);

  const hasAlertingTimer = useMemo(() => timers.some((t) => t.status === 'done'), [timers]);

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      recipes,
      groceryList,
      pantryItems,
      pantryCategories,
      cookSessions,
      activeCookRecipeId,
      timers,
      theme,
      unitSystem,
      toasts,
      hasAlertingTimer,
      misangaPulse,
      settingsOpen,
      setSettingsOpen,
      triggerMisangaHop,
      setTheme,
      toggleTheme,
      setUnitSystem,
      toggleUnitSystem,
      showToast,
      dismissToast,
      getRecipeById,
      addRecipe,
      updateRecipe,
      deleteRecipe,
      toggleFavorite,
      logCookedToday,
      exportCookbookJson,
      importCookbookJson,
      addIngredientsToGroceries,
      addManualGroceryLine,
      toggleGroceryItem,
      removeGroceryItem,
      clearCheckedGroceries,
      clearAllGroceries,
      addPantryItem,
      updatePantryItem,
      togglePantryItemStock,
      removePantryItem,
      addPantryCategory,
      renamePantryCategory,
      deletePantryCategory,
      moveCheckedGroceriesToPantry,
      resetDefaultPantry,
      openCookSession,
      setActiveCookTab,
      closeCookSession,
      updateCookSession,
      toggleSessionIngredient,
      toggleSessionStep,
      setSessionViewMode,
      resetCookSession,
      startTimer,
      toggleTimerPause,
      adjustTimer,
      dismissTimer,
      dismissDoneTimers,
    }),
    [
      hydrated,
      recipes,
      groceryList,
      pantryItems,
      pantryCategories,
      cookSessions,
      activeCookRecipeId,
      timers,
      theme,
      unitSystem,
      toasts,
      hasAlertingTimer,
      misangaPulse,
      settingsOpen,
      triggerMisangaHop,
      setTheme,
      toggleTheme,
      setUnitSystem,
      toggleUnitSystem,
      showToast,
      dismissToast,
      getRecipeById,
      addRecipe,
      updateRecipe,
      deleteRecipe,
      toggleFavorite,
      logCookedToday,
      exportCookbookJson,
      importCookbookJson,
      addIngredientsToGroceries,
      addManualGroceryLine,
      toggleGroceryItem,
      removeGroceryItem,
      clearCheckedGroceries,
      clearAllGroceries,
      addPantryItem,
      updatePantryItem,
      togglePantryItemStock,
      removePantryItem,
      addPantryCategory,
      renamePantryCategory,
      deletePantryCategory,
      moveCheckedGroceriesToPantry,
      resetDefaultPantry,
      openCookSession,
      setActiveCookTab,
      closeCookSession,
      updateCookSession,
      toggleSessionIngredient,
      toggleSessionStep,
      setSessionViewMode,
      resetCookSession,
      startTimer,
      toggleTimerPause,
      adjustTimer,
      dismissTimer,
      dismissDoneTimers,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

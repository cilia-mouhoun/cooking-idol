export type AisleCategory =
  | 'Produce'
  | 'Meat & Seafood'
  | 'Dairy & Eggs'
  | 'Bakery'
  | 'Spices & Oils'
  | 'Pantry'
  | 'Other';

export const AISLE_ORDER: AisleCategory[] = [
  'Produce',
  'Meat & Seafood',
  'Dairy & Eggs',
  'Bakery',
  'Spices & Oils',
  'Pantry',
  'Other',
];

export type UnitSystem = 'imperial' | 'metric';

export interface Ingredient {
  id: string;
  raw: string;
  quantity: number | null;
  unit: string | null;
  name: string;
  canonicalName: string;
  prepNote: string | null;
  aisle: AisleCategory;
}

export interface RecipeStep {
  id: string;
  order: number;
  instruction: string;
  ingredientIds?: string[];
  tip?: string;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  cuisine: string;
  tags: string[];
  ingredients: Ingredient[];
  steps: RecipeStep[];
  sourceUrl?: string;
  notes: string;
  rating: number;
  isFavorite?: boolean;
  cookCount: number;
  lastCookedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GroceryItem {
  id: string;
  canonicalName: string;
  name: string;
  quantity: number | null;
  unit: string | null;
  aisle: AisleCategory;
  checked: boolean;
  sourceRecipes: string[];
  rawItems: string[];
}

export type TimerStatus = 'running' | 'paused' | 'done';

export interface CookingTimer {
  id: string;
  label: string;
  recipeId: string | null;
  recipeTitle: string | null;
  totalSeconds: number;
  remainingSeconds: number;
  status: TimerStatus;
  startedAt: number;
  endAt: number | null;
}

export type CookViewMode = 'focus' | 'overview';

export interface ActiveCookSession {
  recipeId: string;
  scaleMultiplier: number;
  unitSystem: UnitSystem;
  currentStepIndex: number;
  viewMode: CookViewMode;
  checkedIngredientIds: string[];
  completedStepIds: string[];
  startedAt: string;
  completedAt: string | null;
}

export type MisangaState =
  | 'idle'
  | 'greeting'
  | 'cooking'
  | 'cheering'
  | 'timer-alert'
  | 'completed'
  | 'empty';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'warning';
}

export type ThemeMode = 'light' | 'dark';

export interface PantryCategory {
  id: string;
  name: string;
  isCustom?: boolean;
}

export interface PantryItem {
  id: string;
  name: string;
  canonicalName: string;
  categoryId: string;
  quantityNote?: string;
  inStock: boolean;
  updatedAt: string;
}

export interface ImportedRecipeDraft {
  title: string;
  description: string;
  imageUrl: string;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  cuisine: string;
  tags: string[];
  ingredients: Ingredient[];
  steps: RecipeStep[];
  sourceUrl: string;
}

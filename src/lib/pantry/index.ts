import { Ingredient, PantryCategory, PantryItem, Recipe } from '@/types/recipe';
import { detectAisle, toCanonicalName } from '@/lib/parser/ingredientParser';

const SEED_DATE = '2026-12-20T12:00:00.000Z';

export const DEFAULT_PANTRY_CATEGORIES: PantryCategory[] = [
  { id: 'cat-fridge', name: 'Fridge' },
  { id: 'cat-produce', name: 'Produce' },
  { id: 'cat-dry', name: 'Dry Goods' },
  { id: 'cat-spices', name: 'Spices & Oils' },
  { id: 'cat-baking', name: 'Baking' },
  { id: 'cat-freezer', name: 'Freezer' },
];

export const DEFAULT_PANTRY_ITEMS: PantryItem[] = [
  { id: 'pan-olive-oil', name: 'Olive oil', canonicalName: 'olive oil', categoryId: 'cat-spices', inStock: true, updatedAt: SEED_DATE },
  { id: 'pan-salt', name: 'Kosher salt', canonicalName: 'salt', categoryId: 'cat-spices', inStock: true, updatedAt: SEED_DATE },
  { id: 'pan-black-pepper', name: 'Black pepper', canonicalName: 'black pepper', categoryId: 'cat-spices', inStock: true, updatedAt: SEED_DATE },
  { id: 'pan-garlic', name: 'Garlic', canonicalName: 'garlic', categoryId: 'cat-produce', inStock: true, updatedAt: SEED_DATE },
  { id: 'pan-onion', name: 'Onion', canonicalName: 'onion', categoryId: 'cat-produce', inStock: true, updatedAt: SEED_DATE },
  { id: 'pan-butter', name: 'Unsalted butter', canonicalName: 'butter', categoryId: 'cat-fridge', inStock: true, updatedAt: SEED_DATE },
  { id: 'pan-eggs', name: 'Eggs', canonicalName: 'egg', categoryId: 'cat-fridge', inStock: true, updatedAt: SEED_DATE },
  { id: 'pan-parmesan', name: 'Parmesan', canonicalName: 'parmesan', categoryId: 'cat-fridge', inStock: true, updatedAt: SEED_DATE },
  { id: 'pan-flour', name: 'All-purpose flour', canonicalName: 'flour', categoryId: 'cat-baking', inStock: true, updatedAt: SEED_DATE },
  { id: 'pan-sugar', name: 'Granulated sugar', canonicalName: 'sugar', categoryId: 'cat-baking', inStock: true, updatedAt: SEED_DATE },
  { id: 'pan-soy-sauce', name: 'Soy sauce', canonicalName: 'soy sauce', categoryId: 'cat-dry', inStock: true, updatedAt: SEED_DATE },
  { id: 'pan-honey', name: 'Honey', canonicalName: 'honey', categoryId: 'cat-dry', inStock: true, updatedAt: SEED_DATE },
];

export const QUICK_ADD_STAPLES: Array<{ name: string; defaultCategoryId: string }> = [
  { name: 'Chicken broth', defaultCategoryId: 'cat-dry' },
  { name: 'Heavy cream', defaultCategoryId: 'cat-fridge' },
  { name: 'Lemon', defaultCategoryId: 'cat-produce' },
  { name: 'Spinach', defaultCategoryId: 'cat-produce' },
  { name: 'Jasmine rice', defaultCategoryId: 'cat-dry' },
  { name: 'Pasta', defaultCategoryId: 'cat-dry' },
  { name: 'Miso paste', defaultCategoryId: 'cat-fridge' },
  { name: 'Paprika', defaultCategoryId: 'cat-spices' },
  { name: 'Vanilla extract', defaultCategoryId: 'cat-baking' },
  { name: 'Baking soda', defaultCategoryId: 'cat-baking' },
  { name: 'Canned tomatoes', defaultCategoryId: 'cat-dry' },
  { name: 'Chickpeas', defaultCategoryId: 'cat-dry' },
  { name: 'Sesame oil', defaultCategoryId: 'cat-spices' },
  { name: 'Brown sugar', defaultCategoryId: 'cat-baking' },
];

const PANTRY_ALIASES: Record<string, string> = {
  'extra-virgin olive oil': 'olive oil',
  'extra virgin olive oil': 'olive oil',
  'parmesan cheese': 'parmesan',
  'parmigiano reggiano': 'parmesan',
  'parmigiano-reggiano': 'parmesan',
  'miso paste': 'miso',
  'white miso paste': 'miso',
  'white miso': 'miso',
  'red miso paste': 'miso',
  'green onion': 'scallion',
  'spring onion': 'scallion',
  peppercorn: 'black pepper',
  peppercorns: 'black pepper',
  'table salt': 'salt',
  'sea salt': 'salt',
  'kosher salt': 'salt',
  'flaky salt': 'salt',
  'white sugar': 'sugar',
  'granulated sugar': 'sugar',
  'all-purpose flour': 'flour',
  'all purpose flour': 'flour',
  'toasted sesame oil': 'sesame oil',
  'dark brown sugar': 'brown sugar',
  'light brown sugar': 'brown sugar',
  'packed brown sugar': 'brown sugar',
  'powdered sugar': 'powdered sugar',
  'confectioners sugar': 'powdered sugar',
  'black pepper': 'black pepper',
  'freshly cracked black pepper': 'black pepper',
  'cracked black pepper': 'black pepper',
  'ground black pepper': 'black pepper',
  'white pepper': 'white pepper',
  'brown sugar': 'brown sugar',
  'red pepper flake': 'red pepper flake',
  'red pepper flakes': 'red pepper flake',
  'crushed red pepper': 'red pepper flake',
};

const PRESERVED_COMPOUND_KEYS = [
  'brown sugar',
  'powdered sugar',
  'confectioners sugar',
  'coconut sugar',
  'turbinado sugar',
  'demerara sugar',
  'palm sugar',
  'green onion',
  'spring onion',
  'black pepper',
  'white pepper',
  'red pepper flake',
  'bell pepper',
  'sun-dried tomato',
  'peanut butter',
  'almond butter',
  'cashew butter',
  'cocoa butter',
  'coconut milk',
  'almond milk',
  'oat milk',
  'buttermilk',
  'garlic powder',
  'onion powder',
  'garlic salt',
  'sesame oil',
  'chili crisp',
];

export function normalizePantryKey(rawOrCanonical: string): string {
  const lowered = rawOrCanonical
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(/[.,;]+$/, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (PANTRY_ALIASES[lowered]) {
    return PANTRY_ALIASES[lowered];
  }

  for (const compound of PRESERVED_COMPOUND_KEYS) {
    if (lowered.includes(compound)) {
      return compound;
    }
  }

  const canonical = toCanonicalName(lowered);
  if (PANTRY_ALIASES[canonical]) {
    return PANTRY_ALIASES[canonical];
  }

  return canonical;
}

const BAKING_KEYWORDS =
  /\b(flour|sugar|baking soda|baking powder|vanilla|chocolate chip|chocolate|cocoa|yeast|cornstarch|molasses|oat|oats|sprinkle)\b/i;

const FREEZER_KEYWORDS = /\b(frozen|ice cream|puff pastry|edamame|pea|peas)\b/i;

function findCategoryByHint(categories: PantryCategory[], regex: RegExp): string | undefined {
  return categories.find((c) => regex.test(c.name))?.id;
}

export function detectPantryCategoryId(name: string, categories: PantryCategory[]): string {
  if (categories.length === 0) return 'cat-dry';
  const lower = name.toLowerCase();

  if (FREEZER_KEYWORDS.test(lower)) {
    const match = findCategoryByHint(categories, /freez/i);
    if (match) return match;
  }

  if (BAKING_KEYWORDS.test(lower)) {
    const match = findCategoryByHint(categories, /bak/i);
    if (match) return match;
  }

  const aisle = detectAisle(name);
  if (aisle === 'Spices & Oils') {
    return findCategoryByHint(categories, /spice|oil|season/i) ?? categories[0].id;
  }
  if (aisle === 'Produce') {
    return findCategoryByHint(categories, /produce|veg|fruit|fresh/i) ?? categories[0].id;
  }
  if (aisle === 'Dairy & Eggs' || aisle === 'Meat & Seafood') {
    return findCategoryByHint(categories, /fridge|cold|dairy|meat/i) ?? categories[0].id;
  }

  return findCategoryByHint(categories, /dry|pantry|cupboard/i) ?? categories[0].id;
}

// Form modifiers that change an ingredient's culinary identity (never fuzzy-match across these)
const INCOMPATIBLE_FORM_MODIFIERS = [
  'powder',
  'paste',
  'sauce',
  'broth',
  'stock',
  'vinegar',
  'extract',
  'syrup',
  'flake',
  'seed',
  'crisp',
  'oil',
];

// Specific blocked pairs where suffix matching would cause false positives
const BLOCKED_SUFFIX_MATCHES: Record<string, RegExp> = {
  butter: /\b(peanut|almond|cashew|cocoa|apple|shea)\s+butter\b/i,
  sugar: /\b(brown|powdered|confectioner|confectioners|turbinado|demerara|palm|coconut)\s+sugar\b/i,
  milk: /\b(coconut|almond|oat|soy|buttermilk|condensed|evaporated)\b/i,
  oil: /\b(olive|sesame|vegetable|canola|avocado|coconut|chili|peanut|truffle)\s+oil\b/i,
  tomato: /\b(sun-dried|sundried|canned|crushed|diced|stewed|paste|sauce|cherry)\b/i,
  pepper: /\b(bell|red pepper|chili|chile|jalapeno|cayenne|black|white|flake)\b/i,
  onion: /\b(green|spring|powder|pearl|shallot)\b/i,
  garlic: /\b(powder|salt|chili|crisp)\b/i,
};

function isSafeSuffixMatch(ingKey: string, pantryKey: string): boolean {
  if (pantryKey.length < 3) return false;
  if (!ingKey.endsWith(` ${pantryKey}`)) return false;

  // Block incompatible compound forms unless exact match
  for (const mod of INCOMPATIBLE_FORM_MODIFIERS) {
    const modRegex = new RegExp(`\\b${mod}s?\\b`, 'i');
    if (modRegex.test(ingKey) && !modRegex.test(pantryKey)) {
      return false;
    }
  }

  const blocked = BLOCKED_SUFFIX_MATCHES[pantryKey];
  if (blocked && blocked.test(ingKey)) {
    return false;
  }

  // Handle "olive oil" inside "garlic olive oil" vs "sesame oil"
  if (pantryKey === 'salt' && /\b(garlic|onion|celery|seasoned)\s+salt\b/i.test(ingKey)) {
    return false;
  }

  return true;
}

export function isIngredientInPantry(
  ingredient: Ingredient,
  inStockItems: PantryItem[]
): PantryItem | null {
  if (inStockItems.length === 0) return null;

  const nameKey = normalizePantryKey(ingredient.name);
  const canonicalKey = normalizePantryKey(ingredient.canonicalName || ingredient.name);
  // Prefer ingredient.name key when a preserved compound identity (e.g. "brown sugar") was stripped in canonicalName
  const ingKey = PRESERVED_COMPOUND_KEYS.includes(nameKey) ? nameKey : canonicalKey;
  if (!ingKey) return null;

  // Pass 1: exact canonical match
  for (const item of inStockItems) {
    if (!item.inStock) continue;
    const pantryKey = normalizePantryKey(item.canonicalName || item.name);
    if (pantryKey === ingKey) {
      return item;
    }
  }

  // Pass 2: safe variety suffix match (e.g., "butter" matches "unsalted butter", "miso" matches "white miso")
  for (const item of inStockItems) {
    if (!item.inStock) continue;
    const pantryKey = normalizePantryKey(item.canonicalName || item.name);
    if (isSafeSuffixMatch(ingKey, pantryKey)) {
      return item;
    }
  }

  return null;
}

export interface PantrySplit {
  inPantry: Ingredient[];
  missing: Ingredient[];
  matchedIds: Set<string>;
}

export function splitRecipeIngredientsByPantry(
  ingredients: Ingredient[],
  inStockItems: PantryItem[]
): PantrySplit {
  const inPantry: Ingredient[] = [];
  const missing: Ingredient[] = [];
  const matchedIds = new Set<string>();

  for (const ing of ingredients) {
    if (isIngredientInPantry(ing, inStockItems)) {
      inPantry.push(ing);
      matchedIds.add(ing.id);
    } else {
      missing.push(ing);
    }
  }

  return { inPantry, missing, matchedIds };
}

export interface PantryRecipeMatch {
  recipe: Recipe;
  haveCount: number;
  totalCount: number;
  missingCount: number;
  matchPercentage: number;
  matchedNames: string[];
  missingNames: string[];
}

export function rankRecipesByPantry(
  recipes: Recipe[],
  inStockItems: PantryItem[]
): PantryRecipeMatch[] {
  const activeStock = inStockItems.filter((item) => item.inStock);

  const matches: PantryRecipeMatch[] = recipes.map((recipe) => {
    const split = splitRecipeIngredientsByPantry(recipe.ingredients, activeStock);
    const totalCount = recipe.ingredients.length;
    const haveCount = split.inPantry.length;
    const missingCount = split.missing.length;
    const matchPercentage = totalCount > 0 ? Math.round((haveCount / totalCount) * 100) : 0;

    return {
      recipe,
      haveCount,
      totalCount,
      missingCount,
      matchPercentage,
      matchedNames: split.inPantry.map((i) => i.name),
      missingNames: split.missing.map((i) => i.name),
    };
  });

  return matches.sort((a, b) => {
    if (b.matchPercentage !== a.matchPercentage) return b.matchPercentage - a.matchPercentage;
    if (a.missingCount !== b.missingCount) return a.missingCount - b.missingCount;
    return b.haveCount - a.haveCount;
  });
}

export function formatPantryItemLabel(rawName: string): string {
  const trimmed = rawName.trim();
  if (!trimmed) return '';
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

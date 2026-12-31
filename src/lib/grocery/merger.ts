import { GroceryItem, Ingredient, UnitSystem } from '@/types/recipe';
import { convertIngredient } from '@/lib/units';

interface MergeableMeasurement {
  quantity: number | null;
  unit: string | null;
}

const VOLUME_TO_TSP: Record<string, number> = {
  tsp: 1,
  tbsp: 3,
  'fl oz': 6,
  cup: 48,
  pt: 96,
  qt: 192,
};

const WEIGHT_TO_G: Record<string, number> = {
  g: 1,
  kg: 1000,
  oz: 28.3495,
  lb: 453.592,
};

const METRIC_VOL_TO_ML: Record<string, number> = {
  ml: 1,
  l: 1000,
};

function addCompatibleQuantities(a: MergeableMeasurement, b: MergeableMeasurement): MergeableMeasurement | null {
  if (a.quantity === null && b.quantity === null) return { quantity: null, unit: a.unit ?? b.unit };
  if (a.quantity === null) return { quantity: b.quantity, unit: b.unit };
  if (b.quantity === null) return { quantity: a.quantity, unit: a.unit };

  // Both unitless (e.g. "2 onions" + "1 yellow onion" -> 3 onions)
  if (!a.unit && !b.unit) {
    return { quantity: a.quantity + b.quantity, unit: null };
  }

  // Same exact unit
  if (a.unit === b.unit) {
    return { quantity: a.quantity + b.quantity, unit: a.unit };
  }

  // Imperial volume conversion
  if (a.unit && b.unit && a.unit in VOLUME_TO_TSP && b.unit in VOLUME_TO_TSP) {
    const totalTsp = a.quantity * VOLUME_TO_TSP[a.unit] + b.quantity * VOLUME_TO_TSP[b.unit];
    if (totalTsp >= 48) return { quantity: totalTsp / 48, unit: 'cup' };
    if (totalTsp >= 3) return { quantity: totalTsp / 3, unit: 'tbsp' };
    return { quantity: totalTsp, unit: 'tsp' };
  }

  // Metric volume conversion
  if (a.unit && b.unit && a.unit in METRIC_VOL_TO_ML && b.unit in METRIC_VOL_TO_ML) {
    const totalMl = a.quantity * METRIC_VOL_TO_ML[a.unit] + b.quantity * METRIC_VOL_TO_ML[b.unit];
    if (totalMl >= 1000) return { quantity: totalMl / 1000, unit: 'l' };
    return { quantity: totalMl, unit: 'ml' };
  }

  // Weight conversion
  if (a.unit && b.unit && a.unit in WEIGHT_TO_G && b.unit in WEIGHT_TO_G) {
    const totalG = a.quantity * WEIGHT_TO_G[a.unit] + b.quantity * WEIGHT_TO_G[b.unit];
    const preferImperial = a.unit === 'oz' || a.unit === 'lb';
    if (preferImperial) {
      if (totalG >= 453.592) return { quantity: totalG / 453.592, unit: 'lb' };
      return { quantity: totalG / 28.3495, unit: 'oz' };
    }
    if (totalG >= 1000) return { quantity: totalG / 1000, unit: 'kg' };
    return { quantity: totalG, unit: 'g' };
  }

  return null;
}

export function displayGroceryName(name: string, canonicalName: string, quantity: number | null, unit: string | null): string {
  // For unitless whole items like "onion", pluralize cleanly when quantity > 1
  if (!unit && quantity !== null && quantity > 1.01) {
    const base = canonicalName || name;
    if (base.endsWith('s')) return capitalize(base);
    if (base === 'tomato' || base === 'potato') return capitalize(`${base}es`);
    return capitalize(`${base}s`);
  }
  return capitalize(name);
}

function capitalize(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export interface MergeResult {
  items: GroceryItem[];
  addedCount: number;
  mergedCount: number;
}

export function mergeIngredientsIntoGroceryList(
  existing: GroceryItem[],
  incoming: Array<{ ingredient: Ingredient; recipeTitle?: string }>,
  options?: { scale?: number; unitSystem?: UnitSystem }
): MergeResult {
  const scale = options?.scale ?? 1;
  const unitSystem = options?.unitSystem;

  const next = existing.map((item) => ({
    ...item,
    sourceRecipes: [...item.sourceRecipes],
    rawItems: [...item.rawItems],
  }));

  let addedCount = 0;
  let mergedCount = 0;

  for (const { ingredient, recipeTitle } of incoming) {
    const canonical = ingredient.canonicalName.toLowerCase().trim();

    let incomingQty = ingredient.quantity !== null ? ingredient.quantity * scale : null;
    let incomingUnit = ingredient.unit;

    if (unitSystem && ingredient.quantity !== null) {
      const converted = convertIngredient(ingredient, scale, unitSystem);
      incomingQty = converted.quantity;
      incomingUnit = converted.unit;
    }

    const match = next.find(
      (item) =>
        item.canonicalName.toLowerCase().trim() === canonical &&
        !item.checked
    );

    if (match) {
      const combined = addCompatibleQuantities(
        { quantity: match.quantity, unit: match.unit },
        { quantity: incomingQty, unit: incomingUnit }
      );
      if (combined) {
        match.quantity = combined.quantity;
        match.unit = combined.unit;
        match.name = displayGroceryName(
          match.canonicalName,
          match.canonicalName,
          combined.quantity,
          combined.unit
        );
        if (recipeTitle && !match.sourceRecipes.includes(recipeTitle)) {
          match.sourceRecipes.push(recipeTitle);
        }
        match.rawItems.push(ingredient.raw);
        mergedCount += 1;
        continue;
      }
    }

    const newItem: GroceryItem = {
      id: `gro-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      canonicalName: canonical,
      name: displayGroceryName(
        ingredient.canonicalName || ingredient.name,
        canonical,
        incomingQty,
        incomingUnit
      ),
      quantity: incomingQty,
      unit: incomingUnit,
      aisle: ingredient.aisle,
      checked: false,
      sourceRecipes: recipeTitle ? [recipeTitle] : [],
      rawItems: [ingredient.raw],
    };

    next.push(newItem);
    addedCount += 1;
  }

  return { items: next, addedCount, mergedCount };
}

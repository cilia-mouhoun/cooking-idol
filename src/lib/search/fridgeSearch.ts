import { Recipe } from '@/types/recipe';

export interface RankedRecipe {
  recipe: Recipe;
  matchPercentage: number | null;
  matchedIngredients: string[];
  missingCount: number;
  titleMatch: boolean;
}

export function searchAndRankRecipes(
  recipes: Recipe[],
  rawQuery: string
): RankedRecipe[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    return recipes.map((recipe) => ({
      recipe,
      matchPercentage: null,
      matchedIngredients: [],
      missingCount: 0,
      titleMatch: false,
    }));
  }

  // Comma-separated terms => "What's in My Fridge?" multi-ingredient mode
  const terms = query
    .split(/[,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  const isIngredientListMode = terms.length > 1;

  const ranked: RankedRecipe[] = [];

  for (const recipe of recipes) {
    const titleLower = recipe.title.toLowerCase();
    const descLower = recipe.description.toLowerCase();
    const cuisineLower = recipe.cuisine.toLowerCase();
    const tagsLower = recipe.tags.map((t) => t.toLowerCase());

    const titleMatch =
      titleLower.includes(query) ||
      cuisineLower.includes(query) ||
      tagsLower.some((t) => t.includes(query)) ||
      descLower.includes(query);

    const matchedIngredients: string[] = [];
    for (const term of terms) {
      const hit = recipe.ingredients.some(
        (ing) =>
          ing.canonicalName.toLowerCase().includes(term) ||
          ing.name.toLowerCase().includes(term) ||
          ing.raw.toLowerCase().includes(term)
      );
      if (hit) {
        matchedIngredients.push(term);
      }
    }

    if (!titleMatch && matchedIngredients.length === 0) {
      continue;
    }

    // Only show % match when searching by ingredients
    let matchPercentage: number | null = null;
    if (matchedIngredients.length > 0 && (isIngredientListMode || !titleMatch)) {
      matchPercentage = Math.round((matchedIngredients.length / terms.length) * 100);
    } else if (matchedIngredients.length > 0 && isIngredientListMode) {
      matchPercentage = Math.round((matchedIngredients.length / terms.length) * 100);
    }

    ranked.push({
      recipe,
      matchPercentage,
      matchedIngredients,
      missingCount: terms.length - matchedIngredients.length,
      titleMatch,
    });
  }

  return ranked.sort((a, b) => {
    const aPct = a.matchPercentage ?? -1;
    const bPct = b.matchPercentage ?? -1;
    if (aPct !== bPct) return bPct - aPct;
    if (a.titleMatch !== b.titleMatch) return a.titleMatch ? -1 : 1;
    return b.matchedIngredients.length - a.matchedIngredients.length;
  });
}

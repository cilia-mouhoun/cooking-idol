import { Ingredient, UnitSystem } from '@/types/recipe';
import { formatQuantity } from '@/lib/fractions';

const UNIT_ALIASES: Record<string, string> = {
  tsp: 'tsp',
  't': 'tsp',
  teaspoon: 'tsp',
  teaspoons: 'tsp',
  tbsp: 'tbsp',
  tbs: 'tbsp',
  tb: 'tbsp',
  tablespoon: 'tbsp',
  tablespoons: 'tbsp',
  cup: 'cup',
  cups: 'cup',
  c: 'cup',
  oz: 'oz',
  ounce: 'oz',
  ounces: 'oz',
  lb: 'lb',
  lbs: 'lb',
  pound: 'lb',
  pounds: 'lb',
  'fl oz': 'fl oz',
  floz: 'fl oz',
  'fluid ounce': 'fl oz',
  'fluid ounces': 'fl oz',
  pt: 'pt',
  pint: 'pt',
  pints: 'pt',
  qt: 'qt',
  quart: 'qt',
  quarts: 'qt',
  g: 'g',
  gram: 'g',
  grams: 'g',
  kg: 'kg',
  kilogram: 'kg',
  kilograms: 'kg',
  ml: 'ml',
  milliliter: 'ml',
  milliliters: 'ml',
  millilitre: 'ml',
  millilitres: 'ml',
  l: 'l',
  liter: 'l',
  liters: 'l',
  litre: 'l',
  litres: 'l',
  clove: 'clove',
  cloves: 'clove',
  can: 'can',
  cans: 'can',
  pinch: 'pinch',
  pinches: 'pinch',
  dash: 'dash',
  dashes: 'dash',
  bunch: 'bunch',
  bunches: 'bunch',
  sprig: 'sprig',
  sprigs: 'sprig',
  slice: 'slice',
  slices: 'slice',
  piece: 'piece',
  pieces: 'piece',
  package: 'pkg',
  pkg: 'pkg',
  stalk: 'stalk',
  stalks: 'stalk',
  handful: 'handful',
  handfuls: 'handful',
  head: 'head',
  heads: 'head',
};

export function normalizeUnit(rawUnit: string | null | undefined): string | null {
  if (!rawUnit) return null;
  const cleaned = rawUnit.toLowerCase().replace(/\./g, '').trim();
  return UNIT_ALIASES[cleaned] ?? null;
}

export function pluralizeUnit(unit: string | null, quantity: number | null): string {
  if (!unit) return '';
  if (
    unit === 'g' ||
    unit === 'kg' ||
    unit === 'ml' ||
    unit === 'l' ||
    unit === 'oz' ||
    unit === 'fl oz' ||
    unit === 'tsp' ||
    unit === 'tbsp' ||
    unit === 'pkg'
  ) {
    return unit;
  }
  const plural = quantity !== null && quantity > 1.01;
  if (!plural) return unit;
  if (unit === 'pinch') return 'pinches';
  if (unit === 'dash') return 'dashes';
  if (unit === 'bunch') return 'bunches';
  return `${unit}s`;
}

/**
 * Ingredient density table in grams per US cup (240 ml).
 * Ordered from more specific matches to broader fallbacks.
 */
const DENSITY_ENTRIES: Array<{ pattern: RegExp; gramsPerCup: number; treatAsLiquid?: boolean }> = [
  { pattern: /\bbread flour\b/i, gramsPerCup: 127 },
  { pattern: /\ball-purpose flour\b|\bap flour\b|\bplain flour\b|\bwheat flour\b|\bflour\b/i, gramsPerCup: 120 },
  { pattern: /\bpowdered sugar\b|\bicing sugar\b|\bconfectioner/i, gramsPerCup: 120 },
  { pattern: /\bbrown sugar\b/i, gramsPerCup: 200 },
  { pattern: /\bgranulated sugar\b|\bwhite sugar\b|\bcaster sugar\b|\bsugar\b/i, gramsPerCup: 200 },
  { pattern: /\bunsalted butter\b|\bsalted butter\b|\bbutter\b/i, gramsPerCup: 227 },
  { pattern: /\bhoney\b|\bmaple syrup\b|\bsyrup\b/i, gramsPerCup: 340 },
  { pattern: /\bmiso\b/i, gramsPerCup: 275 },
  { pattern: /\bchocolate chips?\b|\bdark chocolate\b|\bsemi-sweet chocolate\b/i, gramsPerCup: 170 },
  { pattern: /\bcocoa\b/i, gramsPerCup: 85 },
  { pattern: /\bparmesan\b|\bpecorino\b|\bgrated cheese\b/i, gramsPerCup: 100 },
  { pattern: /\bfeta\b/i, gramsPerCup: 150 },
  { pattern: /\bcheddar\b|\bmozzarella\b/i, gramsPerCup: 115 },
  { pattern: /\bjasmine rice\b|\bbasmati rice\b|\bwhite rice\b|\brice\b/i, gramsPerCup: 185 },
  { pattern: /\bquinoa\b/i, gramsPerCup: 170 },
  { pattern: /\brolled oats\b|\boats\b/i, gramsPerCup: 90 },
  { pattern: /\bbaby spinach\b|\bspinach\b/i, gramsPerCup: 30 },
  { pattern: /\bbreadcrumbs?\b|\bpanko\b/i, gramsPerCup: 60 },
  { pattern: /\bsun-dried tomato/i, gramsPerCup: 110 },
  { pattern: /\bcherry tomato|\btomato/i, gramsPerCup: 180 },
  { pattern: /\bchickpea/i, gramsPerCup: 165 },
  { pattern: /\bpeanut butter\b|\balmond butter\b/i, gramsPerCup: 258 },
  { pattern: /\byogurt\b|\bsour cream\b/i, gramsPerCup: 245 },
  { pattern: /\bolive oil\b|\bvegetable oil\b|\bsesame oil\b|\bchili oil\b|\boil\b/i, gramsPerCup: 218, treatAsLiquid: true },
  { pattern: /\bsoy sauce\b|\bvinegar\b|\bheavy cream\b|\bcream\b|\bmilk\b|\bbroth\b|\bstock\b|\bwater\b|\bjuice\b|\bwine\b/i, gramsPerCup: 240, treatAsLiquid: true },
  { pattern: /\bchili crisp\b/i, gramsPerCup: 220 },
  { pattern: /\bbaking soda\b|\bbaking powder\b|\bsalt\b/i, gramsPerCup: 288 },
];

export function getIngredientDensity(name: string): { gramsPerCup: number; treatAsLiquid: boolean } | null {
  for (const entry of DENSITY_ENTRIES) {
    if (entry.pattern.test(name)) {
      return { gramsPerCup: entry.gramsPerCup, treatAsLiquid: Boolean(entry.treatAsLiquid) };
    }
  }
  return null;
}

const VOLUME_IN_CUPS: Record<string, number> = {
  tsp: 1 / 48,
  tbsp: 1 / 16,
  'fl oz': 1 / 8,
  cup: 1,
  pt: 2,
  qt: 4,
};

const METRIC_VOL_IN_ML: Record<string, number> = {
  ml: 1,
  l: 1000,
};

const IMPERIAL_WEIGHT_IN_G: Record<string, number> = {
  oz: 28.3495,
  lb: 453.592,
};

const METRIC_WEIGHT_IN_G: Record<string, number> = {
  g: 1,
  kg: 1000,
};

export interface ConvertedMeasurement {
  quantity: number | null;
  unit: string | null;
  displayQuantity: string;
  displayUnit: string;
  displayText: string;
  isConverted: boolean;
}

export function isImperialUnit(unit: string | null): boolean {
  if (!unit) return false;
  return unit in VOLUME_IN_CUPS || unit in IMPERIAL_WEIGHT_IN_G;
}

export function isMetricUnit(unit: string | null): boolean {
  if (!unit) return false;
  return unit in METRIC_VOL_IN_ML || unit in METRIC_WEIGHT_IN_G;
}

function roundNiceMetric(value: number): number {
  if (value >= 100) return Math.round(value / 5) * 5;
  if (value >= 20) return Math.round(value);
  if (value >= 1) return Math.round(value * 2) / 2;
  return Math.round(value * 10) / 10;
}

export function convertIngredient(
  ingredient: Ingredient,
  scale: number,
  targetSystem: UnitSystem
): ConvertedMeasurement {
  if (ingredient.quantity === null) {
    return {
      quantity: null,
      unit: ingredient.unit,
      displayQuantity: '',
      displayUnit: ingredient.unit ?? '',
      displayText: ingredient.name,
      isConverted: false,
    };
  }

  const scaledQty = ingredient.quantity * scale;
  const unit = ingredient.unit;

  // Non-convertible count units (clove, slice, can, pinch, etc.) or unitless items
  if (!unit || (!isImperialUnit(unit) && !isMetricUnit(unit))) {
    const dq = formatQuantity(scaledQty, 'fraction');
    const du = pluralizeUnit(unit, scaledQty);
    return {
      quantity: scaledQty,
      unit,
      displayQuantity: dq,
      displayUnit: du,
      displayText: [dq, du].filter(Boolean).join(' '),
      isConverted: false,
    };
  }

  // Already in target system
  if (
    (targetSystem === 'imperial' && isImperialUnit(unit)) ||
    (targetSystem === 'metric' && isMetricUnit(unit))
  ) {
    const mode = targetSystem === 'metric' ? 'metric' : 'fraction';
    let finalQty = scaledQty;
    let finalUnit = unit;

    // Friendly upgrades when scaling up
    if (targetSystem === 'imperial' && unit === 'tsp' && scaledQty >= 3) {
      finalQty = scaledQty / 3;
      finalUnit = 'tbsp';
    } else if (targetSystem === 'imperial' && unit === 'tbsp' && scaledQty >= 12) {
      finalQty = scaledQty / 16;
      finalUnit = 'cup';
    } else if (targetSystem === 'metric' && unit === 'g' && scaledQty >= 1000) {
      finalQty = Math.round((scaledQty / 1000) * 100) / 100;
      finalUnit = 'kg';
    } else if (targetSystem === 'metric' && unit === 'ml' && scaledQty >= 1000) {
      finalQty = Math.round((scaledQty / 1000) * 100) / 100;
      finalUnit = 'l';
    }

    const dq = formatQuantity(finalQty, mode);
    const du = pluralizeUnit(finalUnit, finalQty);
    return {
      quantity: finalQty,
      unit: finalUnit,
      displayQuantity: dq,
      displayUnit: du,
      displayText: [dq, du].filter(Boolean).join(' '),
      isConverted: false,
    };
  }

  // Imperial -> Metric
  if (targetSystem === 'metric') {
    if (unit in IMPERIAL_WEIGHT_IN_G) {
      const grams = scaledQty * IMPERIAL_WEIGHT_IN_G[unit];
      if (grams >= 1000) {
        const kg = Math.round((grams / 1000) * 100) / 100;
        const dq = formatQuantity(kg, 'metric');
        return { quantity: kg, unit: 'kg', displayQuantity: dq, displayUnit: 'kg', displayText: `${dq} kg`, isConverted: true };
      }
      const rounded = roundNiceMetric(grams);
      const dq = formatQuantity(rounded, 'metric');
      return { quantity: rounded, unit: 'g', displayQuantity: dq, displayUnit: 'g', displayText: `${dq} g`, isConverted: true };
    }

    if (unit in VOLUME_IN_CUPS) {
      const cups = scaledQty * VOLUME_IN_CUPS[unit];
      const density = getIngredientDensity(`${ingredient.name} ${ingredient.canonicalName}`);

      // For solid/dry pantry ingredients with known density, convert to grams!
      // For exact small amounts of spice/baking powder/salt (<= 2 tsp), keep ml or g nicely
      if (density && !density.treatAsLiquid) {
        const rawGrams = cups * density.gramsPerCup;
        const grams = rawGrams >= 100 ? Math.round(rawGrams) : Math.round(rawGrams * 10) / 10;
        if (grams >= 1000) {
          const kg = Math.round((grams / 1000) * 100) / 100;
          const dq = formatQuantity(kg, 'metric');
          return { quantity: kg, unit: 'kg', displayQuantity: dq, displayUnit: 'kg', displayText: `${dq} kg`, isConverted: true };
        }
        const niceG = grams >= 10 ? Math.round(grams) : Math.round(grams * 2) / 2;
        const dq = formatQuantity(niceG, 'metric');
        return { quantity: niceG, unit: 'g', displayQuantity: dq, displayUnit: 'g', displayText: `${dq} g`, isConverted: true };
      }

      // Liquid or unknown density -> ml / l
      const ml = roundNiceMetric(cups * 240);
      if (ml >= 1000) {
        const l = Math.round((ml / 1000) * 100) / 100;
        const dq = formatQuantity(l, 'metric');
        return { quantity: l, unit: 'l', displayQuantity: dq, displayUnit: 'l', displayText: `${dq} l`, isConverted: true };
      }
      const dq = formatQuantity(ml, 'metric');
      return { quantity: ml, unit: 'ml', displayQuantity: dq, displayUnit: 'ml', displayText: `${dq} ml`, isConverted: true };
    }
  }

  // Metric -> Imperial
  if (targetSystem === 'imperial') {
    if (unit in METRIC_WEIGHT_IN_G) {
      const grams = scaledQty * METRIC_WEIGHT_IN_G[unit];
      if (grams >= 453.592) {
        const lb = grams / 453.592;
        const dq = formatQuantity(lb, 'fraction');
        const du = pluralizeUnit('lb', lb);
        return { quantity: lb, unit: 'lb', displayQuantity: dq, displayUnit: du, displayText: `${dq} ${du}`, isConverted: true };
      }
      const oz = grams / 28.3495;
      const dq = formatQuantity(oz, 'fraction');
      return { quantity: oz, unit: 'oz', displayQuantity: dq, displayUnit: 'oz', displayText: `${dq} oz`, isConverted: true };
    }

    if (unit in METRIC_VOL_IN_ML) {
      const ml = scaledQty * METRIC_VOL_IN_ML[unit];
      const cups = ml / 240;
      if (cups >= 0.25) {
        const dq = formatQuantity(cups, 'fraction');
        const du = pluralizeUnit('cup', cups);
        return { quantity: cups, unit: 'cup', displayQuantity: dq, displayUnit: du, displayText: `${dq} ${du}`, isConverted: true };
      }
      const tbsp = ml / 15;
      if (tbsp >= 1) {
        const dq = formatQuantity(tbsp, 'fraction');
        return { quantity: tbsp, unit: 'tbsp', displayQuantity: dq, displayUnit: 'tbsp', displayText: `${dq} tbsp`, isConverted: true };
      }
      const tsp = ml / 5;
      const dq = formatQuantity(tsp, 'fraction');
      return { quantity: tsp, unit: 'tsp', displayQuantity: dq, displayUnit: 'tsp', displayText: `${dq} tsp`, isConverted: true };
    }
  }

  const dq = formatQuantity(scaledQty, 'fraction');
  const du = pluralizeUnit(unit, scaledQty);
  return {
    quantity: scaledQty,
    unit,
    displayQuantity: dq,
    displayUnit: du,
    displayText: [dq, du].filter(Boolean).join(' '),
    isConverted: false,
  };
}

const CANONICAL_C_TO_F: Record<number, number> = {
  150: 300,
  165: 325,
  175: 350,
  180: 350,
  190: 375,
  200: 400,
  205: 400,
  220: 425,
  230: 450,
  245: 475,
  260: 500,
};

/**
 * Converts temperature expressions inside step instructions (e.g. "350°F" <-> "175°C").
 * Snaps common oven settings to standard culinary values and rounds others to nearest 5°.
 */
export function convertTemperaturesInText(text: string, targetSystem: UnitSystem): string {
  if (targetSystem === 'metric') {
    return text.replace(/(\d{2,3})\s*(?:°|deg(?:rees)?\.?\s*)\s*F\b/gi, (_, numStr: string) => {
      const f = Number(numStr);
      const c = Math.round(((f - 32) * 5) / 9 / 5) * 5;
      return `${c}°C`;
    });
  }
  return text.replace(/(\d{2,3})\s*(?:°|deg(?:rees)?\.?\s*)\s*C\b/gi, (_, numStr: string) => {
    const c = Number(numStr);
    if (CANONICAL_C_TO_F[c]) return `${CANONICAL_C_TO_F[c]}°F`;
    const f = Math.round(((c * 9) / 5 + 32) / 5) * 5;
    return `${f}°F`;
  });
}

export function formatScaledIngredientLine(
  ingredient: Ingredient,
  scale: number,
  targetSystem: UnitSystem
): { amount: string; name: string; prepNote: string | null; isConverted: boolean } {
  const converted = convertIngredient(ingredient, scale, targetSystem);
  return {
    amount: converted.quantity === null ? '' : converted.displayText,
    name: ingredient.name,
    prepNote: ingredient.prepNote,
    isConverted: converted.isConverted,
  };
}

export const QUICK_CONVERSION_REFERENCE = [
  { imperial: '1 tsp', metric: '5 ml' },
  { imperial: '1 tbsp', metric: '15 ml' },
  { imperial: '1 cup liquid', metric: '240 ml' },
  { imperial: '1 cup flour', metric: '120 g' },
  { imperial: '1 cup sugar', metric: '200 g' },
  { imperial: '1 cup butter', metric: '227 g' },
  { imperial: '1 oz', metric: '28 g' },
  { imperial: '1 lb', metric: '454 g' },
  { imperial: '350°F', metric: '175°C' },
  { imperial: '400°F', metric: '205°C' },
  { imperial: '425°F', metric: '220°C' },
];

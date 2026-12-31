import { AisleCategory, Ingredient } from '@/types/recipe';
import { normalizeUnicodeFractions, parseFractionString } from '@/lib/fractions';
import { normalizeUnit } from '@/lib/units';

const DESCRIPTOR_WORDS = new Set([
  'yellow',
  'white',
  'red',
  'sweet',
  'purple',
  'brown',
  'green',
  'large',
  'medium',
  'small',
  'jumbo',
  'baby',
  'fresh',
  'dried',
  'boneless',
  'skinless',
  'unsalted',
  'salted',
  'extra-virgin',
  'extra',
  'virgin',
  'organic',
  'raw',
  'ripe',
  'cooked',
  'uncooked',
  'warm',
  'cold',
  'hot',
  'room-temperature',
  'whole',
  'ground',
  'grated',
  'shredded',
  'minced',
  'chopped',
  'diced',
  'sliced',
  'crushed',
  'packed',
  'sifted',
  'kosher',
  'fine',
  'flaky',
  'sea',
  'all-purpose',
  'low-sodium',
  'reduced-sodium',
  'skin-on',
  'bone-in',
  'optional',
]);

const AISLE_RULES: Array<{ aisle: AisleCategory; keywords: RegExp }> = [
  {
    aisle: 'Meat & Seafood',
    keywords: /\b(chicken|salmon|beef|pork|turkey|shrimp|prawn|fish|tuna|cod|bacon|sausage|lamb|duck|steak|prosciutto|ham)\b/i,
  },
  {
    aisle: 'Dairy & Eggs',
    keywords: /\b(butter|milk|cream|cheese|parmesan|feta|mozzarella|cheddar|ricotta|yogurt|egg|eggs|half-and-half|sour cream|ghee|buttermilk)\b/i,
  },
  {
    aisle: 'Produce',
    keywords: /\b(onion|garlic|spinach|tomato|tomatoes|lemon|lime|avocado|cucumber|potato|potatoes|basil|parsley|rosemary|thyme|cilantro|scallion|ginger|carrot|celery|pepper|bell pepper|jalapeno|broccoli|zucchini|mushroom|lettuce|arugula|kale|herb|chive|shallot|apple|berry|berries|banana)\b/i,
  },
  {
    aisle: 'Bakery',
    keywords: /\b(bread|sourdough|baguette|ciabatta|crouton|croutons|bun|roll|tortilla|pita|naan|brioche|pastry)\b/i,
  },
  {
    aisle: 'Spices & Oils',
    keywords: /\b(oil|salt|pepper|paprika|cumin|oregano|cinnamon|nutmeg|vanilla|chili flake|chili crisp|red pepper flake|turmeric|curry|coriander|bay leaf|vinegar|sesame oil|spice|seasoning|cayenne|baking powder|baking soda)\b/i,
  },
  {
    aisle: 'Pantry',
    keywords: /\b(flour|sugar|rice|pasta|noodle|noodles|quinoa|chickpea|bean|lentil|broth|stock|soy sauce|miso|honey|maple syrup|chocolate|cocoa|oat|oats|sesame seed|sun-dried|tomato paste|crushed tomato|canned|coconut milk|panko|breadcrumb|cornstarch|nut|almond|walnut|tahini|mustard|mayo)\b/i,
  },
];

export function detectAisle(name: string): AisleCategory {
  const lower = name.toLowerCase();
  // Check more specific pantry items before produce (e.g., sun-dried tomatoes, tomato paste, garlic powder, chili crisp)
  if (/\b(sun-dried tomato|tomato paste|tomato sauce|canned tomato|crushed tomato)\b/i.test(lower)) {
    return 'Pantry';
  }
  if (/\b(garlic powder|onion powder|black pepper|white pepper|chili powder|pepper flake|red pepper flake|ground ginger|dried oregano|dried basil|dried thyme|dried rosemary)\b/i.test(lower)) {
    return 'Spices & Oils';
  }
  if (/\b(chicken broth|chicken stock|beef broth|beef stock|vegetable broth|vegetable stock)\b/i.test(lower)) {
    return 'Pantry';
  }
  if (/\b(peanut butter|almond butter|coconut cream|coconut milk)\b/i.test(lower)) {
    return 'Pantry';
  }

  for (const rule of AISLE_RULES) {
    if (rule.keywords.test(lower)) {
      return rule.aisle;
    }
  }
  return 'Other';
}

function singularizeWord(word: string): string {
  if (word.length <= 3) return word;
  if (word.endsWith('oes') && ['tomatoes', 'potatoes'].includes(word)) {
    return word.slice(0, -2);
  }
  if (word.endsWith('ies') && word.length > 4) {
    return `${word.slice(0, -3)}y`;
  }
  if (word.endsWith('ves') && word === 'cloves') {
    return 'clove';
  }
  if (word.endsWith('leaves')) {
    return word.replace(/leaves$/, 'leaf');
  }
  if (word.endsWith('s') && !word.endsWith('ss') && !word.endsWith('us') && word !== 'hummus' && word !== 'couscous') {
    return word.slice(0, -1);
  }
  return word;
}

export function toCanonicalName(name: string): string {
  const cleaned = name
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const words = cleaned
    .split(' ')
    .filter((w) => w && !DESCRIPTOR_WORDS.has(w) && w !== 'of' && w !== 'and' && w !== 'or');

  // Fallback if all words were stripped (e.g. "extra-virgin olive oil" -> "olive oil")
  const baseWords = words.length > 0 ? words : cleaned.split(' ').filter(Boolean);

  // Special canonical normalizations for grocery merging
  const joined = baseWords.map(singularizeWord).join(' ').trim();
  if (joined === 'clove garlic' || joined === 'garlic clove') return 'garlic';
  if (joined === 'chicken breast' || joined === 'chicken thigh') return joined;
  if (joined.endsWith(' onion') && joined !== 'green onion' && joined !== 'spring onion') {
    // e.g. "yellow onion", "sweet onion" already stripped above, keep "onion"
    return 'onion';
  }
  return joined || name.toLowerCase().trim();
}

const KNOWN_UNIT_REGEX =
  /^(fl\.?\s*oz\.?|fluid\s+ounces?|teaspoons?|tablespoons?|tsp\.?|tbsp\.?|tbs\.?|cups?|oz\.?|ounces?|lbs?\.?|pounds?|pt\.?|pints?|qt\.?|quarts?|grams?|g\.?|kilograms?|kg\.?|milliliters?|millilitres?|ml\.?|liters?|litres?|l\.?|cloves?|cans?|pinches?|pinch|dashes?|dash|bunches?|bunch|sprigs?|sprig|slices?|slice|pieces?|piece|packages?|pkg\.?|stalks?|stalk|handfuls?|handful|heads?|head)\b/i;

const QTY_PREFIX_REGEX =
  /^(\d+\s+\d+\/\d+|\d+-\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?\s*(?:-|to)\s*\d+(?:\.\d+)?|\d+(?:\.\d+)?)\s*/i;

export function parseIngredientLine(rawLine: string, id?: string): Ingredient {
  const raw = rawLine.trim();
  const normalized = normalizeUnicodeFractions(raw);

  // Pull parenthetical notes out as prepNote hints
  let prepNote: string | null = null;
  let working = normalized;

  // Match leading quantity
  let quantity: number | null = null;
  const qtyMatch = working.match(QTY_PREFIX_REGEX);
  if (qtyMatch) {
    quantity = parseFractionString(qtyMatch[1]);
    working = working.slice(qtyMatch[0].length).trim();
  }

  // Handle "1 (14 oz) can chickpeas" -> keep note cleanly
  let parenNote: string | null = null;
  const parenMatch = working.match(/\(([^)]+)\)/);
  if (parenMatch) {
    parenNote = parenMatch[1].trim();
    working = working.replace(parenMatch[0], ' ').replace(/\s+/g, ' ').trim();
  }

  // Match unit
  let unit: string | null = null;
  const unitMatch = working.match(KNOWN_UNIT_REGEX);
  if (unitMatch) {
    unit = normalizeUnit(unitMatch[1]);
    if (unit) {
      working = working.slice(unitMatch[0].length).trim();
    }
  }

  // Strip leading "of "
  working = working.replace(/^of\s+/i, '').trim();

  // Split trailing prep note after comma (e.g. "garlic, finely minced")
  const commaIdx = working.indexOf(',');
  if (commaIdx !== -1) {
    const afterComma = working.slice(commaIdx + 1).trim();
    working = working.slice(0, commaIdx).trim();
    prepNote = afterComma || null;
  }

  if (parenNote) {
    prepNote = prepNote ? `${parenNote}, ${prepNote}` : parenNote;
  }

  // Clean trailing punctuation
  const name = working.replace(/[.,;]+$/, '').trim() || raw;
  const canonicalName = toCanonicalName(name);
  const aisle = detectAisle(`${name} ${canonicalName}`);

  return {
    id: id ?? `ing-${Math.random().toString(36).slice(2, 9)}`,
    raw,
    quantity,
    unit,
    name,
    canonicalName,
    prepNote,
    aisle,
  };
}

import { Ingredient, RecipeStep, UnitSystem } from '@/types/recipe';
import { convertTemperaturesInText } from '@/lib/units';

export interface DetectedTimer {
  id: string;
  label: string;
  matchedText: string;
  durationSeconds: number;
}

const COMPOUND_TIME_REGEX =
  /\b(\d+(?:\.\d+)?)\s*(hours?|hrs?|hr)\s*(?:and\s+)?(\d+(?:\.\d+)?)\s*(minutes?|mins?|min)\b/gi;

const SIMPLE_TIME_REGEX =
  /\b(\d+(?:\.\d+)?)\s*(?:(?:-|–|to)\s*(\d+(?:\.\d+)?)\s*)?(hours?|hrs?|hr|minutes?|mins?|min|seconds?|secs?|sec)\b/gi;

function unitToSeconds(unit: string): number {
  const u = unit.toLowerCase();
  if (u.startsWith('h')) return 3600;
  if (u.startsWith('m')) return 60;
  return 1;
}

const VERB_REGEX =
  /\b(simmer|bake|roast|boil|rest|sear|sauté|saute|cook|grill|broil|steam|chill|freeze|cool|marinate|whisk|blend|fry|toast|brown|preheat|microwave|steep|knead|proof|rise|let\s+stand|stand|reduce|drain)\b/i;

function deriveTimerLabel(contextBefore: string, fallbackText: string): string {
  // Look at the clause immediately preceding the duration
  const cleaned = contextBefore
    .replace(/.*[.!;]\s*/g, '')
    .replace(/.*\bthen\s+/i, '')
    .trim();

  const verbMatch = cleaned.match(VERB_REGEX);
  if (verbMatch) {
    const startIdx = verbMatch.index ?? 0;
    const phrase = cleaned
      .slice(startIdx)
      .replace(/\b(for|about|around|approximately|another|additional|the)\s*$/i, '')
      .trim()
      .split(/\s+/)
      .slice(0, 3)
      .join(' ')
      .replace(/[,:;]+$/, '');
    if (phrase.length >= 3) {
      return phrase.charAt(0).toUpperCase() + phrase.slice(1);
    }
  }

  return `Timer (${fallbackText})`;
}

export function extractStepTimers(stepText: string): DetectedTimer[] {
  const timers: DetectedTimer[] = [];
  const usedRanges: Array<[number, number]> = [];

  // 1. Compound durations: "1 hour 20 minutes"
  COMPOUND_TIME_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = COMPOUND_TIME_REGEX.exec(stepText)) !== null) {
    const hours = Number(match[1]);
    const mins = Number(match[3]);
    const totalSeconds = Math.round(hours * 3600 + mins * 60);
    if (totalSeconds <= 0) continue;

    const start = match.index;
    const end = start + match[0].length;
    usedRanges.push([start, end]);

    timers.push({
      id: `tmr-${start}-${totalSeconds}`,
      label: deriveTimerLabel(stepText.slice(0, start), match[0]),
      matchedText: match[0],
      durationSeconds: totalSeconds,
    });
  }

  // 2. Simple or range durations: "15 minutes", "25 mins", "1 hour", "3-4 minutes", "45 seconds"
  SIMPLE_TIME_REGEX.lastIndex = 0;
  while ((match = SIMPLE_TIME_REGEX.exec(stepText)) !== null) {
    const start = match.index;
    const end = start + match[0].length;
    if (usedRanges.some(([s, e]) => start >= s && end <= e)) continue;

    // Skip non-timer phrases like "15-minute meal"
    const low = Number(match[1]);
    const high = match[2] ? Number(match[2]) : null;
    const chosen = high !== null ? Math.round((low + high) / 2) : low;
    const durationSeconds = Math.round(chosen * unitToSeconds(match[3]));
    if (durationSeconds <= 0 || durationSeconds > 86400) continue;

    timers.push({
      id: `tmr-${start}-${durationSeconds}`,
      label: deriveTimerLabel(stepText.slice(0, start), match[0]),
      matchedText: match[0],
      durationSeconds,
    });
  }

  return timers.sort((a, b) => {
    const aIdx = Number(a.id.split('-')[1] ?? 0);
    const bIdx = Number(b.id.split('-')[1] ?? 0);
    return aIdx - bIdx;
  });
}

export type InstructionToken =
  | { type: 'text'; value: string }
  | { type: 'timer'; value: string; durationSeconds: number; label: string }
  | { type: 'temp'; value: string }
  | { type: 'quantity'; value: string };

/**
 * Splits a step instruction into typed tokens so Cook Mode can render:
 * - Clickable 1-tap timer pills
 * - Bolded temperatures (converted to Metric/Imperial)
 * - Bolded culinary quantities & measurements
 */
export function tokenizeStepInstruction(
  rawText: string,
  unitSystem: UnitSystem
): InstructionToken[] {
  const text = convertTemperaturesInText(rawText, unitSystem);
  const timers = extractStepTimers(text);

  interface Span {
    start: number;
    end: number;
    token: InstructionToken;
  }

  const spans: Span[] = [];

  // Timer spans (highest priority)
  for (const timer of timers) {
    const idx = text.indexOf(timer.matchedText);
    if (idx !== -1 && !spans.some((s) => idx < s.end && idx + timer.matchedText.length > s.start)) {
      spans.push({
        start: idx,
        end: idx + timer.matchedText.length,
        token: {
          type: 'timer',
          value: timer.matchedText,
          durationSeconds: timer.durationSeconds,
          label: timer.label,
        },
      });
    }
  }

  // Temperature spans
  const tempRegex = /\b\d{2,3}\s*°\s*[FC]\b/gi;
  let m: RegExpExecArray | null;
  while ((m = tempRegex.exec(text)) !== null) {
    const start = m.index;
    const end = start + m[0].length;
    if (!spans.some((s) => start < s.end && end > s.start)) {
      spans.push({
        start,
        end,
        token: { type: 'temp', value: m[0] },
      });
    }
  }

  // Quantity + culinary unit spans
  const qtyRegex =
    /\b(\d+\s+\d+\/\d+|\d+\/\d+|[¼⅓⅔½¾⅛⅜⅝⅞]|\d+(?:\.\d+)?)\s*(cups?|tbsp|tablespoons?|tsp|teaspoons?|oz|lbs?|g|kg|ml|l|cloves?|pinch(?:es)?|inches?|inch)\b/gi;
  while ((m = qtyRegex.exec(text)) !== null) {
    const start = m.index;
    const end = start + m[0].length;
    if (!spans.some((s) => start < s.end && end > s.start)) {
      spans.push({
        start,
        end,
        token: { type: 'quantity', value: m[0] },
      });
    }
  }

  spans.sort((a, b) => a.start - b.start);

  const tokens: InstructionToken[] = [];
  let cursor = 0;
  for (const span of spans) {
    if (span.start > cursor) {
      tokens.push({ type: 'text', value: text.slice(cursor, span.start) });
    }
    tokens.push(span.token);
    cursor = span.end;
  }
  if (cursor < text.length) {
    tokens.push({ type: 'text', value: text.slice(cursor) });
  }

  return tokens;
}

export function formatTimerClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Matches ingredients relevant to a given step using explicit IDs first,
 * then canonical-name keyword matching as fallback for imported/manual recipes.
 */
export function matchStepIngredients(
  step: RecipeStep,
  ingredients: Ingredient[]
): Ingredient[] {
  if (step.ingredientIds && step.ingredientIds.length > 0) {
    const idSet = new Set(step.ingredientIds);
    return ingredients.filter((ing) => idSet.has(ing.id));
  }

  const lower = step.instruction.toLowerCase();
  const matched: Ingredient[] = [];
  for (const ing of ingredients) {
    const tokens = ing.canonicalName
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length >= 3);
    if (tokens.some((t) => new RegExp(`\\b${t}`, 'i').test(lower))) {
      matched.push(ing);
    }
  }
  return matched;
}

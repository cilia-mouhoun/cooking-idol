const UNICODE_TO_ASCII: Record<string, string> = {
  '½': '1/2',
  '⅓': '1/3',
  '⅔': '2/3',
  '¼': '1/4',
  '¾': '3/4',
  '⅕': '1/5',
  '⅖': '2/5',
  '⅗': '3/5',
  '⅘': '4/5',
  '⅙': '1/6',
  '⅚': '5/6',
  '⅛': '1/8',
  '⅜': '3/8',
  '⅝': '5/8',
  '⅞': '7/8',
};

const VULGAR_FRACTIONS: Array<{ value: number; glyph: string }> = [
  { value: 0, glyph: '' },
  { value: 1 / 8, glyph: '⅛' },
  { value: 1 / 4, glyph: '¼' },
  { value: 1 / 3, glyph: '⅓' },
  { value: 3 / 8, glyph: '⅜' },
  { value: 1 / 2, glyph: '½' },
  { value: 5 / 8, glyph: '⅝' },
  { value: 2 / 3, glyph: '⅔' },
  { value: 3 / 4, glyph: '¾' },
  { value: 7 / 8, glyph: '⅞' },
  { value: 1, glyph: '1' },
];

export function normalizeUnicodeFractions(input: string): string {
  let out = input.replace(/[–—]/g, '-');
  for (const [glyph, ascii] of Object.entries(UNICODE_TO_ASCII)) {
    out = out.replaceAll(glyph, ` ${ascii} `);
  }
  return out.replace(/\s+/g, ' ').trim();
}

function parseSingleNumber(token: string): number | null {
  const trimmed = token.trim();
  if (!trimmed) return null;

  // Mixed number: "1 1/2" or "1-1/2"
  const mixed = trimmed.match(/^(\d+)\s*[-\s]\s*(\d+)\s*\/\s*(\d+)$/);
  if (mixed) {
    const whole = Number(mixed[1]);
    const num = Number(mixed[2]);
    const den = Number(mixed[3]);
    if (den === 0) return null;
    return whole + num / den;
  }

  // Simple fraction: "3/4"
  const frac = trimmed.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (frac) {
    const num = Number(frac[1]);
    const den = Number(frac[2]);
    if (den === 0) return null;
    return num / den;
  }

  // Decimal or integer
  const dec = Number(trimmed);
  if (Number.isFinite(dec) && dec >= 0) {
    return dec;
  }

  return null;
}

/**
 * Parses integers, decimals, fractions, mixed numbers, Unicode fractions, and ranges (e.g. "2-3").
 * For ranges, returns the midpoint for balanced scaling.
 */
export function parseFractionString(input: string): number | null {
  const normalized = normalizeUnicodeFractions(input);
  if (!normalized) return null;

  // First try direct mixed/fraction/number match so "1-1/2" is not treated as a range
  const direct = parseSingleNumber(normalized);
  if (direct !== null) return direct;

  // Range: "2-3" or "2 to 3" or "1/2-3/4"
  const range = normalized.match(/^(.+?)\s*(?:-|to)\s*(.+)$/i);
  if (range) {
    const left = parseSingleNumber(range[1]);
    const right = parseSingleNumber(range[2]);
    if (left !== null && right !== null) {
      return (left + right) / 2;
    }
    if (left !== null) return left;
  }

  // Handle "1 1/2" split after unicode replacement
  const spacedMixed = normalized.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (spacedMixed) {
    const den = Number(spacedMixed[3]);
    if (den !== 0) {
      return Number(spacedMixed[1]) + Number(spacedMixed[2]) / den;
    }
  }

  return null;
}

/**
 * Formats a numeric quantity into clean culinary Unicode fractions.
 * Never outputs raw repeating decimals like 0.333333 or 1.66667.
 */
export function formatQuantity(value: number | null, mode: 'fraction' | 'metric' = 'fraction'): string {
  if (value === null || !Number.isFinite(value)) return '';
  if (value <= 0) return '0';

  if (mode === 'metric') {
    if (value >= 100) return String(Math.round(value));
    if (value >= 10) return String(Math.round(value * 2) / 2).replace(/\.0$/, '');
    if (value >= 1) return String(Math.round(value * 10) / 10).replace(/\.0$/, '');
    return String(Math.round(value * 100) / 100).replace(/\.?0+$/, '');
  }

  const whole = Math.floor(value);
  const remainder = value - whole;

  if (remainder < 0.04) {
    return whole === 0 && value > 0 ? '⅛' : String(whole);
  }

  let best = VULGAR_FRACTIONS[0];
  let bestDiff = Infinity;
  for (const candidate of VULGAR_FRACTIONS) {
    const diff = Math.abs(remainder - candidate.value);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = candidate;
    }
  }

  if (bestDiff <= 0.065) {
    if (best.value === 1) return String(whole + 1);
    if (best.value === 0) return String(whole || 0);
    return whole > 0 ? `${whole} ${best.glyph}` : best.glyph;
  }

  // Fallback: round neatly to at most 1 decimal (or 2 if < 1)
  if (value < 1) {
    const rounded = Math.round(value * 4) / 4;
    if (rounded > 0 && rounded <= 1) return formatQuantity(rounded, 'fraction');
    return value.toFixed(1).replace(/\.0$/, '');
  }
  return (Math.round(value * 10) / 10).toString().replace(/\.0$/, '');
}

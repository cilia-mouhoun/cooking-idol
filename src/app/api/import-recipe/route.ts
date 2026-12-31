import { NextResponse } from 'next/server';
import { parseIngredientLine } from '@/lib/parser/ingredientParser';
import { ImportedRecipeDraft, RecipeStep } from '@/types/recipe';

function isBlockedHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (lower === 'localhost' || lower === '127.0.0.1' || lower === '::1' || lower === '0.0.0.0') {
    return true;
  }
  if (lower.endsWith('.local') || lower.endsWith('.internal')) return true;
  // Block common private IPv4 ranges
  if (/^(10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(lower)) {
    return true;
  }
  return false;
}

function parseIsoDurationMinutes(value: unknown): number {
  if (typeof value !== 'string') return 0;
  const match = value.match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/i);
  if (!match) return 0;
  const days = Number(match[1] ?? 0);
  const hours = Number(match[2] ?? 0);
  const mins = Number(match[3] ?? 0);
  return days * 1440 + hours * 60 + mins;
}

function parseServings(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) return Math.round(value);
  const raw = Array.isArray(value) ? String(value[0] ?? '') : String(value ?? '');
  const match = raw.match(/\d+/);
  const parsed = match ? Number(match[0]) : 4;
  return parsed > 0 && parsed <= 100 ? parsed : 4;
}

function extractImageUrl(image: unknown): string {
  if (typeof image === 'string') return image;
  if (Array.isArray(image)) {
    for (const item of image) {
      const found = extractImageUrl(item);
      if (found) return found;
    }
  }
  if (image && typeof image === 'object' && 'url' in image) {
    const url = (image as { url?: unknown }).url;
    if (typeof url === 'string') return url;
  }
  return '/recipes/tuscan-chicken.jpg';
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&deg;/g, '°')
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractSteps(rawInstructions: unknown): RecipeStep[] {
  const texts: string[] = [];

  const visit = (node: unknown) => {
    if (!node) return;
    if (typeof node === 'string') {
      const cleaned = decodeHtmlEntities(node);
      if (cleaned.length > 2) texts.push(cleaned);
      return;
    }
    if (Array.isArray(node)) {
      for (const item of node) visit(item);
      return;
    }
    if (typeof node === 'object') {
      const rec = node as Record<string, unknown>;
      if (Array.isArray(rec.itemListElement)) {
        visit(rec.itemListElement);
        return;
      }
      if (typeof rec.text === 'string') {
        const cleaned = decodeHtmlEntities(rec.text);
        if (cleaned.length > 2) texts.push(cleaned);
      } else if (typeof rec.name === 'string' && rec['@type'] === 'HowToStep') {
        const cleaned = decodeHtmlEntities(rec.name);
        if (cleaned.length > 2) texts.push(cleaned);
      }
    }
  };

  visit(rawInstructions);

  return texts.map((instruction, idx) => ({
    id: `imp-s-${idx + 1}`,
    order: idx + 1,
    instruction,
  }));
}

function isRecipeNode(node: unknown): boolean {
  if (!node || typeof node !== 'object') return false;
  const type = (node as Record<string, unknown>)['@type'];
  if (typeof type === 'string') return type.toLowerCase() === 'recipe';
  if (Array.isArray(type)) {
    return type.some((t) => typeof t === 'string' && t.toLowerCase() === 'recipe');
  }
  return false;
}

function findRecipeJsonLd(data: unknown): Record<string, unknown> | null {
  if (!data) return null;
  if (Array.isArray(data)) {
    for (const item of data) {
      const found = findRecipeJsonLd(item);
      if (found) return found;
    }
    return null;
  }
  if (typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    if (isRecipeNode(obj)) return obj;
    if (Array.isArray(obj['@graph'])) {
      const found = findRecipeJsonLd(obj['@graph']);
      if (found) return found;
    }
  }
  return null;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as { url?: unknown } | null;
    const rawUrl = typeof body?.url === 'string' ? body.url.trim() : '';

    if (!rawUrl) {
      return NextResponse.json(
        { ok: false, error: 'Please paste a recipe URL.', fallbackRecommended: true },
        { status: 400 }
      );
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(rawUrl);
    } catch {
      return NextResponse.json(
        { ok: false, error: 'That does not look like a valid URL.', fallbackRecommended: true },
        { status: 400 }
      );
    }

    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      return NextResponse.json(
        { ok: false, error: 'Only HTTP and HTTPS recipe links are supported.', fallbackRecommended: true },
        { status: 400 }
      );
    }

    if (isBlockedHostname(parsedUrl.hostname)) {
      return NextResponse.json(
        { ok: false, error: 'Private or local addresses cannot be fetched.', fallbackRecommended: true },
        { status: 400 }
      );
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    let html = '';
    try {
      const res = await fetch(parsedUrl.toString(), {
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (compatible; CookingIdolBot/1.0; +https://cooking-idol.vercel.app)',
          Accept: 'text/html,application/xhtml+xml',
        },
        redirect: 'follow',
      });

      if (!res.ok) {
        return NextResponse.json(
          {
            ok: false,
            error: `This site returned status ${res.status} and blocked automatic import. Try pasting the ingredients and steps manually.`,
            fallbackRecommended: true,
          },
          { status: 422 }
        );
      }

      html = await res.text();
    } catch {
      return NextResponse.json(
        {
          ok: false,
          error: 'Could not reach that recipe site (it may block scrapers or timed out). Use Quick Paste instead!',
          fallbackRecommended: true,
        },
        { status: 422 }
      );
    } finally {
      clearTimeout(timeout);
    }

    const scriptRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
    let recipeNode: Record<string, unknown> | null = null;
    let match: RegExpExecArray | null;

    while ((match = scriptRegex.exec(html)) !== null) {
      const rawJson = match[1]?.trim();
      if (!rawJson) continue;
      try {
        const parsed = JSON.parse(rawJson) as unknown;
        const found = findRecipeJsonLd(parsed);
        if (found) {
          recipeNode = found;
          break;
        }
      } catch {
        // Skip malformed JSON-LD blocks and continue checking others
      }
    }

    if (!recipeNode) {
      return NextResponse.json(
        {
          ok: false,
          error: 'No structured recipe data (Schema.org/Recipe) was found on that page. Paste the recipe text manually instead.',
          fallbackRecommended: true,
        },
        { status: 422 }
      );
    }

    const title = decodeHtmlEntities(String(recipeNode.name ?? 'Imported Recipe'));
    const description = decodeHtmlEntities(String(recipeNode.description ?? ''));
    const imageUrl = extractImageUrl(recipeNode.image);
    const prepMinutes = parseIsoDurationMinutes(recipeNode.prepTime);
    const cookMinutes =
      parseIsoDurationMinutes(recipeNode.cookTime) ||
      Math.max(0, parseIsoDurationMinutes(recipeNode.totalTime) - prepMinutes);
    const servings = parseServings(recipeNode.recipeYield);

    const cuisineRaw = recipeNode.recipeCuisine;
    const cuisine = Array.isArray(cuisineRaw)
      ? decodeHtmlEntities(String(cuisineRaw[0] ?? 'Home Cooked'))
      : decodeHtmlEntities(String(cuisineRaw ?? 'Home Cooked')) || 'Home Cooked';

    const categoryRaw = recipeNode.recipeCategory;
    const tags: string[] = [];
    if (Array.isArray(categoryRaw)) {
      for (const c of categoryRaw) {
        if (typeof c === 'string') tags.push(decodeHtmlEntities(c));
      }
    } else if (typeof categoryRaw === 'string') {
      tags.push(decodeHtmlEntities(categoryRaw));
    }
    if (tags.length === 0) tags.push('Imported');

    const rawIngredients = Array.isArray(recipeNode.recipeIngredient)
      ? recipeNode.recipeIngredient.map((line) => decodeHtmlEntities(String(line))).filter(Boolean)
      : [];

    const ingredients = rawIngredients.map((line, idx) =>
      parseIngredientLine(line, `imp-ing-${Date.now()}-${idx}`)
    );

    const steps = extractSteps(recipeNode.recipeInstructions);

    if (ingredients.length === 0 && steps.length === 0) {
      return NextResponse.json(
        {
          ok: false,
          error: 'We found recipe metadata, but no ingredients or steps. Please copy them into Quick Paste.',
          fallbackRecommended: true,
        },
        { status: 422 }
      );
    }

    const draft: ImportedRecipeDraft = {
      title,
      description,
      imageUrl,
      prepMinutes: prepMinutes || 10,
      cookMinutes: cookMinutes || 20,
      servings,
      cuisine,
      tags: tags.slice(0, 4),
      ingredients,
      steps,
      sourceUrl: parsedUrl.toString(),
    };

    return NextResponse.json({ ok: true, recipe: draft });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: 'Something went wrong while importing this recipe. Try the manual form instead.',
        fallbackRecommended: true,
      },
      { status: 500 }
    );
  }
}

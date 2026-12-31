# Cooking Idol

A calm, mobile-first cooking companion PWA featuring **Misanga**, designed for real stoves and messy hands. Built with Next.js (App Router), TypeScript, Tailwind CSS, and offline-first local persistence.

## Features

- **Strict Browse vs. Cook Separation:** Calm browsing with warm off-white light mode (`#FAF9F6`) and true evening dark mode (`#121212`), switching to high-contrast **WCAG AAA** typography (`20–22px`, `1.62` line-height) and oversized **`56px+`** controls in Cook Mode.
- **Misanga Companion:** Contextual mascot presence across the Home welcome header, collapsible floating Cook Mode bubble (with step tips, unit cheat-sheet, timer alerts, and completion confetti), and empty states.
- **Dedicated Cook Mode:**
  - Web Screen Wake Lock API (keeps device awake automatically while cooking).
  - Focus Step (swipe left/right) & Overview Checklist toggle.
  - Inline relevant ingredients per step + 1-tap slide-up Mise en Place drawer.
  - 1-tap hands-free **Read Step Aloud** (`speechSynthesis`).
  - **Multi-Recipe Cooking Tabs** (cook 2–4 recipes simultaneously without losing state).
- **Smart Contextual Multi-Timers:** Auto-detects duration phrases (`simmer for 15 minutes`, `bake 25 mins`, `rest 1 hour`) as 1-tap clickable pills with a persistent floating dock, `+1m`/`+5m`, Pause/Resume, Dismiss, synthesized Web Audio API bell chime, browser notifications, and Misanga alert animations.
- **Instant Serving Scaler & Unit Conversion:** `½×`, `1×`, `2×`, and custom serving stepper with culinary Unicode fractions (`¼`, `⅓`, `½`, `⅔`, `¾`), density-aware Imperial ↔ Metric conversions (e.g. flour `120 g/cup`, sugar `200 g/cup`, butter `227 g/cup`), and automatic oven temperature conversion (`°F` ↔ `°C`).
- **Smart Aisle-Grouped Grocery List:** 1-tap recipe export with intelligent duplicate merging (`2 onions` + `1 yellow onion` → `3 Onions`) organized by supermarket aisle.
- **Zero-Bloat Recipe Importer & Quick Paste:** Next.js API route (`/api/import-recipe`) extracting `Schema.org/Recipe` JSON-LD without blog clutter, plus a fast manual/paste editor.
- **Chef Notes, Cook Log & "What's in My Fridge?" Search:** Personal scratchpad, 1–5 star ratings, cooked counter, and ranked multi-ingredient search.
- **Offline-First PWA:** IndexedDB + `localStorage` persistence, Web App Manifest (`public/manifest.json`), and service worker (`public/sw.js`). Zero forced login walls.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
public/
  icons/          # App SVG icon
  misanga/        # Misanga mascot assets
  recipes/        # Starter editorial recipe photos
  manifest.json   # PWA manifest
  sw.js           # Offline-first service worker
src/
  app/            # App Router pages + /api/import-recipe
  components/     # AppShell, TimerDock, MisangaAvatar, MisangaCookBubble, StepText
  data/           # 7 structured starter recipes
  lib/
    audio/        # Web Audio API chime + Notifications
    fractions/    # Fraction parser & Unicode culinary formatter
    grocery/      # Duplicate-merging aisle grouper
    misanga.ts    # Centralized Misanga state -> image mapping
    parser/       # Structured ingredient parser & time/instruction tokenizer
    search/       # Ranked "What's in My Fridge?" search
    storage/      # IndexedDB + localStorage persistence
    units/        # Density table, Imperial <-> Metric & temperature conversion
  store/          # AppContext global state & wall-clock timer engine
  types/          # Strict TypeScript domain models
```

## Swapping or Adding Misanga Expressions

All Misanga artwork lives in `public/misanga/` and is mapped in a single file: `src/lib/misanga.ts`.

Current asset assignments:
- `public/misanga/misanga-cheer.png` → `idle`, `greeting`, `cheering`, `completed`
- `public/misanga/misanga-focus.png` → `cooking`, `timer-alert`, `empty`

To add a dedicated expression (for example, `misanga-timer.png`):
1. Drop the PNG or WebP image into `public/misanga/`.
2. Open `src/lib/misanga.ts` and update `MISANGA_STATES['timer-alert'].image` to `'/misanga/misanga-timer.png'`.
3. Rebuild or redeploy — every screen using that state updates automatically.

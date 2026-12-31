# Cooking Idol

A serene, feminine, luxury-minimalist personal cookbook PWA featuring a bespoke storybook SVG companion **Misanga**, editorial typography (`Fraunces` + `DM Sans`), soft nude & velvet-espresso palettes, focus Cook Mode, contextual multi-timers, device photo uploads, favorites, and offline-first JSON backups.

## Features

- **Nude & Linen Editorial Palette:** Warm oat-milk canvas (`#FAF6F2`), alabaster ivory cards (`#FFFDFB`), dusty-rose accents (`#B87878`), muted eucalyptus sage (`#6C8B74`), and velvet espresso Dark Mode (`#1B1615`). Zero loud gradients, zero emojis, hairline `1px` borders, and photography-first recipe cards.
- **Editorial Typography:** Soft romantic serif `Fraunces` for wordmark, headings, recipe titles, and culinary notes, paired with airy humanist `DM Sans` for body text, ingredients, controls, and Cook Mode steps.
- **Bespoke Storybook Misanga Companion:** Custom SVG mini-chef with pleated ivory chef toque, soft cream-blush shading, dusty-rose silk bow, miniature wooden wire whisk, glossy blinking eyes, gentle breathing float, and happy crescent-eye micro-hop on every click. Clicking Misanga opens a note card and **every subsequent click cycles immediately to a new non-repeating tip** drawn from a Fisher-Yates shuffled deck of 36 curated culinary tips (prioritized for your active recipe).
- **Focus Cook Mode & Multi-Timers:** Web Screen Wake Lock API, swipeable Focus & Overview toggle, inline step ingredients + slide-up Mise en Place drawer, multi-recipe tabs, auto-detected clickable timer pills, floating timer dock with subtle caramel & clay-rose states, and a gentle completion chime.
- **Device Photo Upload & Offline Storage:** Pick photos from your device or drag & drop — automatically resized and compressed via HTML5 `<canvas>` (max width 900px, WebP/JPEG ~0.78) and stored exclusively in IndexedDB.
- **Favorites & Personal Backups:** Corner favorite heart on recipe cards and detail pages, `Favorites` filter tab, and a quiet Settings modal with theme/unit toggles plus **Export My Cookbook (JSON)** and **Import Backup**.
- **Scaling, Smart Unit Conversion & Grocery Merging:** `½×` / `1×` / `2×` & custom serving stepper with Unicode fractions (`¼`, `⅓`, `½`, `⅔`, `¾`), density-aware Imperial ↔ Metric conversions + automatic oven temperature conversion (`°F` ↔ `°C`), and aisle-grouped duplicate merging.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

# Cooking Idol (Personal Edition)

A cozy, cute, mobile-first cooking companion PWA featuring an interactive custom SVG **Chef Misanga**, rounded typography (`Fredoka` + `Nunito`), dainty controls, smart multi-timers, device photo uploads, favorites, and offline-first cookbook backups.

## Features

- **Strawberry Cream & Evening Berry Cocoa Palette:** Soft pink-tinted cards in Light Mode (`#FFF7FA` canvas, `#D12B72` brand pink, `#2E74C8` Misanga blue, `#2F8540` herb green, `#F9D342` butter star) and cozy Evening Berry Cocoa Dark Mode (`#1B1317`).
- **Rounded Display & Body Typography:** Hard-wired `Fredoka` (`font-display`) for headings, titles, badges, and nav labels, paired with `Nunito` for soft, readable body text and controls.
- **Interactive Custom SVG Chef Misanga:** Built entirely in SVG code with glossy blinking eyes, bobbing star antennae, rosy cheeks, twinkling sparkles, and hop/wiggle animations. Click Misanga anytime to open a cozy speech-bubble popover with **36 curated chef tips** (automatically prioritized to match your active recipe!) plus a quick unit-conversion reference.
- **Dainty, Clean Controls:** Well-proportioned `36px–40px` standard buttons, `32px` mini pills & icon buttons, and `44px` Cook Mode step navigation buttons.
- **Cook Mode & Smart Multi-Timers:** Screen Wake Lock API, Focus (swipe left/right) & Overview Checklist toggle, inline step ingredients + slide-up Mise en Place drawer, multi-recipe tabs, auto-detected clickable timer pills, persistent floating timer dock, and a gentle synthesized Web Audio completion chime.
- **Device Photo Upload & IndexedDB Persistence:** Choose photos directly from your computer or phone gallery (or drag & drop) in Add/Edit Recipe — automatically resized & compressed via HTML5 `<canvas>` (max width 900px, WebP/JPEG ~0.78) and persisted offline in IndexedDB.
- **Favorites & Personal Settings Backup:** 1-tap Favorite heart icon on recipe cards & detail pages + `Favorites` filter chip, and a compact Settings gear modal for theme, default units, **Export My Cookbook (JSON)**, and **Import Backup**.
- **Scaling, Smart Unit Conversion & Grocery Merging:** `½×` / `1×` / `2×` & custom serving stepper with Unicode fractions (`¼`, `⅓`, `½`, `⅔`, `¾`), density-aware Imperial ↔ Metric conversions + automatic oven temperature conversion (`°F` ↔ `°C`), and aisle-grouped duplicate merging.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

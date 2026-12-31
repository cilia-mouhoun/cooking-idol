# Cooking Idol

A cozy, joyful storybook personal cookbook PWA combining soft nude & blush surfaces with **Misanga's signature blue**, custom hand-drawn inline SVG illustrations, warm editorial typography (`Fraunces` + `Nunito`), focus Cook Mode, contextual multi-timers, device photo uploads, favorites, and offline-first JSON backups.

## Features

- **Soft Nude + Misanga Blue Palette:** Warm oat-milk cream linen (`#FAF5F0`), soft ivory cards (`#FFFDFB`), dusty rose (`#C87D87`), restored classic Misanga blue (`#4682D4`), leaf green (`#5B8E68`), butter honey (`#E6B555`), and cozy evening cocoa Dark Mode (`#1C1615`).
- **Warm Storybook Typography:** Whimsical soft serif `Fraunces` for titles, wordmark, and Misanga's speech bubbles, paired with warm, friendly rounded `Nunito` for body text, controls, and Cook Mode.
- **Misanga's Kitchen Corner (Right on Home!):** Prominent interactive blue **Misanga** SVG mascot with scalloped patisserie border, steaming mug & croissant doodles, click-to-cycle non-repeating tips (36 curated chef tips in a Fisher-Yates shuffled queue), and a playful **Surprise Me** recipe picker.
- **Custom Hand-Drawn Storybook Illustrations (`src/components/illustrations/`):** Custom mini illustrations inside every category filter pill, woven market basket with peeking Misanga for empty groceries, magnifying glass & whisk for empty searches, ribboned linen card for empty favorites, steaming dutch oven on Recipe Detail, and a joyful **Bon Appétit!** celebration modal in Cook Mode.
- **Focus Cook Mode & Multi-Timers:** Web Screen Wake Lock API, swipeable Focus & Overview toggle, inline step ingredients + slide-up Mise en Place drawer, multi-recipe tabs, auto-detected clickable timer pills, floating timer dock, and a gentle synthesized chime.
- **Device Photo Upload & Backups:** Click or drag & drop photos from your device (auto-compressed via `<canvas>` to WebP/JPEG `<= 900px` and saved in IndexedDB), corner favorite hearts, and a Settings modal for theme, units, **Export My Cookbook (JSON)**, and **Import Backup**.

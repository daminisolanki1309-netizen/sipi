# Sipi

A calm food, protein and home-workout tracker with a pearl-collecting beach friend called Moti.
It's one HTML file that works offline and installs on a phone's home screen.

**Open it:** https://daminisolanki1309-netizen.github.io/sipi/

## Put it on your phone

- **Android (Chrome):** open the link, tap **Install** (or ⋮ → *Add to Home screen*), then always open Sipi from its icon.
- **iPhone (Safari):** open the link, tap **Share → Add to Home Screen**. On iPhone the home-screen app keeps its own storage, separate from Safari, so restore your backup inside the installed app.

## What it does

- **Food:** type it the way you'd say it ("2 roti, 1 katori dal, tofu 100g") or tap a quick chip. Indian home dishes, regional spellings (sahjan, murungakkai, shevga…), any sabzi, curry, sambar or kadhi, packets by barcode.
- **Workouts:** type what you did ("20 squats, 3x15 bridges, plank 45 sec") or tick moves from your own YouTube videos. Past days can be filled in too.
- **Games and walks:** type "badminton 2 hrs" or "walked 40 min", or time a walk with the walk timer. Half of what they burn goes onto that day's plan.
- **Cycle:** mark your period days. Sipi lists your periods and cycle lengths, shows today's phase, and has a different line for you each time. Phases are estimates, not contraception.
- **Progress:** a slow weight trend, measurements every two weeks, and a calorie target that learns from your own logs and follows your weight by itself (at most 150 kcal a week).

## Where your data lives

- Your log is stored **only on your phone** (browser storage). Nothing is uploaded. Use **Plan → Save a backup** now and then, and **Restore a backup** on a new phone or a new address.
- Sipi uses **no AI service, no account and no key**, so nothing can ever cost money. The only lookups it makes are free public ones: Wikipedia, to say what an unknown dish is, and [Open Food Facts](https://world.openfoodfacts.org) for packet barcodes.

## Food values

In this order: foods you saved; Sipi's own list of about 440 everyday Indian and world dishes and drinks; about 740 recipes from the [Indian Nutrient Databank (INDB)](https://github.com/lindsayjaacks/Indian-Nutrient-Databank-INDB-); about 360 raw ingredients from the [Indian Food Composition Tables 2017](https://ifct2017.github.io) (NIN), by Hindi, English or regional name. Things made from one ingredient (amla shot, karela juice, ragi ladoo, jeera water) are worked out from it.

Anything else still goes in, under your own words, as a rough estimate for its kind of food. Tap **Set the numbers** once and it becomes one of your foods. Packets come from Open Food Facts.

## Files

| File | What it is |
|---|---|
| `index.html` | the whole app |
| `sw.js` | keeps a copy on the phone so it opens offline, and never saves a host's error page over it |
| `manifest.webmanifest`, icons | what the home-screen icon uses |
| `source/` | what the app is built from, with its food tools and tests (see `source/README.md`) |

Sipi isn't medical advice. For a health condition, ask your doctor or a registered dietitian.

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
- **Progress:** a slow weight trend, measurements every two weeks, and a calorie target that learns from your own logs.

## Where your data lives

- Your log is stored **only on your phone** (browser storage). Nothing is uploaded. Use **Plan → Save a backup** now and then, and **Restore a backup** on a new phone or a new address.
- Sipi uses **no AI service, no account and no key**, so nothing can ever cost money. The only lookups it makes are free public ones: Wikipedia, to say what an unknown dish is, and [Open Food Facts](https://world.openfoodfacts.org) for packet barcodes.

## Food values

Sipi's own list of everyday Indian dishes, then recipes from the [Indian Nutrient Databank (INDB)](https://github.com/lindsayjaacks/Indian-Nutrient-Databank-INDB-), then Open Food Facts for packets.

## Files

| File | What it is |
|---|---|
| `index.html` | the whole app |
| `sw.js` | keeps a copy on the phone so it opens offline, and never saves a host's error page over it |
| `manifest.webmanifest`, icons | what the home-screen icon uses |

Sipi isn't medical advice. For a health condition, ask your doctor or a registered dietitian.

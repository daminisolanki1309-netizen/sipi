# Sipi's source

This folder is what `index.html` one level up is built from. The site and the phone app use only the built files; this folder is needed only to change Sipi.

## Build

    python3 build.py

Needs Python 3, Node and `rsvg-convert` (for the icons). It fills the markers in `app.html` (`/*ENGINE*/`, `/*FOODENGINE*/`, `/*MOVE*/`, `/*CYCLE*/` …) with the files in `src/`, and writes the finished app to `dist/`: `index.html`, `sw.js`, the manifest and the icons. To publish, copy those to the top of the repository. Whenever `index.html` changes, also raise `V` in `src/sw.js`, so phones fetch the new copy and offer **Reload**.

## Test

    python3 test.py

About 300 checks in a real Chrome through Playwright (`pip install playwright`, Chrome at `/usr/bin/google-chrome`). The tests read two fonts from a `fonts/` folder here:

    mkdir fonts && cd fonts && npm pack @fontsource-variable/baloo-2 @fontsource-variable/nunito && for f in *.tgz; do tar xzf "$f" --one-top-level; done

## Files

| File | What it is |
|---|---|
| `app.html` | the page, and the main script, with markers that `build.py` fills in. Unbuilt, it stops at once, because it shares the site's storage with the real app |
| `src/engine.js` | the weight trend, the expenditure estimate, and weekly targets |
| `src/food.js` | reads what's typed into foods and amounts. `indb.json` (INDB recipes) and `ifct.json` (IFCT 2017 raw ingredients) are its databanks |
| `src/move.js` | games and walks: reading them, the walk timer, their calories |
| `src/cycle.js` | periods, cycle lengths, today's phase, and its lines |
| `src/train.js` | home workouts from the YouTube videos |
| `src/scene.js`, `src/art.js`, `src/style.css` | Moti's beach, and the look |
| `src/sw.js`, `src/manifest.webmanifest`, `src/icon*.svg`, `src/make_icons.js` | the offline copy and the home-screen icon |
| `tools/bank.py` | Sipi's own food list, worked out from ingredients. Starting from `tools/food_src.json`, it rewrites `FOOD_SRC` in `app.html` and the oil and sugar maps in `src/food.js` |
| `tools/ifct_import.py` | builds `src/ifct.json` from the IFCT 2017 tables (how to run it is in its first lines) |
| `tools/mock.js` | stand-in storage for the tests |
| `test.py` | the tests |

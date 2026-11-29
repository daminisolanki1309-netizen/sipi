# Sipi launch videos

Five launch films for Sipi, one per visual style, plus the source for each.

## final/

| File | Style | Length | Notes |
|---|---|---|---|
| sipi-watercolor.mp4 | Watercolor Brush | 1:20 | voiceover, jacket redraw, scenes timed to the voice |
| sipi-crayon.mp4 | Crayon Picture Book | 1:20 | same script and timing as the watercolor |
| sipi-popup.mp4 | Paper Pop-up Book | first cut | no voiceover |
| sipi-onetake.mp4 | onetake | first cut | no voiceover |
| sipi-collage.mp4 | Collage B-roll | first cut | no voiceover |

All are 1080x1920 (vertical, for Reels, Shorts and LinkedIn).

## Voiceover script (watercolor and crayon)

> Back when I worked in an office, I kept a thick, double-layer jacket at my desk, even in scorching summers.
> The AC was set for a man's body, and most of the men around me never needed a jacket.
> Turns out my food tracking apps were built for that same man, one who doesn't get periods, or hormones that swing all month.
> They knew grilled chicken, boiled eggs, oats and whey protein, but not drumstick curry, paaya soup, or my mum's sardi ke laddoo.
> And when the scale went up right before my period, my app told me to eat less, even though it was only water.
> So I built the app I wished I had, and called it Sipi, the Hindi word for the shell that grows a pearl.
> You type your meal the way you'd tell your mum, two chapatis and one laddoo, and Sipi logs it.
> Every bit of protein turns into a pearl on Moti's necklace, so you see progress instead of red numbers.
> In my period week, Sipi knows that jump on the scale is water, so my trend stays calm, and so do I.
> Sipi is made for a woman's body, and for Indian home-cooked food.
> It's free, and it works offline.
> It still can't fix your office AC, though, so keep that jacket close.

The voice is Kokoro TTS (`af_heart`), generated offline. To swap in a recorded voice note, replace the voice track and remix; the picture doesn't need re-rendering.

## source/

- `watercolor/`, `crayon/`, `popup/`: pages for the Lemo-Opuscar style library (`window.render(t)` contract), plus each film's `mix.py` score and foley.
- `onetake/`: the onetake canvas comp.
- `collage/`: the HyperFrames project (`build.py` writes the compositions).
- `voiceover/`: the script (`lines.json`) and `plan.py`, which stretches each scene to fit its spoken line and writes `warp.json`.
- `shared/`: foley helpers, the music refit for the longer timeline, and the loudness mux (-14 LUFS).

Rendered frames, audio stems and node_modules are left out.

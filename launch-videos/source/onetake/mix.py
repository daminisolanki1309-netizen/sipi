# onetake score: one room, five materials (glass for the pearl, wood for words and keys, air for moves, sub for the
# big landings, a soft click for UI), and an original bed (vibraphone, upright bass, brushed kit) ducked under the hits.
import sys, json, os, numpy as np, soundfile as sf
LIB = '/home/claude/vendor/lemo-opuscar'; sys.path.insert(0, LIB); sys.path.insert(0, '/home/claude/films'); os.chdir(LIB)
from core.audio import sampler as S
from audio_common import *
HERE = '/home/claude/films/onetake'
E = json.load(open(f'{HERE}/events.json')); DUR = E['dur']; EV = E['ev']; N = int(DUR * SR) + SR
B = 60 / 96
def glass(f=2600, g=1.0, d=.9):
    n = int(d * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (6 + 3 * k)) / k for k in (1, 2.76, 5.4)) * np.exp(-t / .35)
    return norm(x, .3) * g
def wood(g=1.0, f=900):
    n = int(.08 * SR); t = np.arange(n) / SR
    return norm(bp(noise(n), f * .7, f * 2) * np.exp(-t / .012) + np.sin(2 * np.pi * f * .5 * t) * np.exp(-t / .02) * .5, .35) * g
def sub(g=1.0):
    n = int(.5 * SR); t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * (60 + 40 * np.exp(-t * 20)) * t) * np.exp(-t / .12), .6) * g
fx = np.zeros((N, 2)); hits = []
for e in EV:
    t, k = e['t'], e['k']
    if k == 'land': put(fx, t, glass(2400, .8), 1, 0); put(fx, t, sub(.7), 1, 0); hits.append((t, .4))
    elif k == 'word': put(fx, t, wood(.5, 700), 1, -.2)
    elif k == 'whoosh': put(fx, t, whoosh(.7, .35, 300, 2500), 1, 0)
    elif k == 'hit': put(fx, t, wood(.8, 1400), 1, .1); put(fx, t, sub(.35), 1, 0); hits.append((t, .2))
    elif k == 'thud': put(fx, t, thump(.35, 120, .2), 1, 0)
    elif k == 'air': put(fx, t, whoosh(.5, .15, 800, 4000), 1, 0)
    elif k == 'shellin': put(fx, t, whoosh(.45, .3, 400, 3000), 1, 0)
    elif k == 'clap': put(fx, t, thump(.8, 95, .3), 1, 0); put(fx, t, click(.5, 1800), 1, 0); hits.append((t, .5))
    elif k == 'open': put(fx, t, whoosh(.5, .25, 1200, 6000), 1, 0)
    elif k == 'letter': put(fx, t, wood(.45, 500), 1, 0)
    elif k == 'key': put(fx, t, click(.18, 3500), 1, .25)
    elif k == 'click': put(fx, t, click(.5, 2200), 1, .3); put(fx, t, wood(.3, 1200), 1, .3)
    elif k == 'card': put(fx, t, wood(.35, 800), 1, .1)
    elif k == 'chime': put(fx, t, glass(3300, .5), 1, .2)
    elif k == 'pearl': put(fx, t, glass(2400 * 2 ** (e.get('i', 0) / 12 * 2), .55), 1, -.4 + e.get('i', 0) * .13)
fx = verb(fx, .9, .14, 5)
# the bed: silent for the hook and the near-silence, in from the search burst, out for the oyster, back for the rest
ev = []
CH = [('D2', ['F#4', 'A4', 'D5']), ('B1', ['F#4', 'B4', 'D5']), ('G1', ['G4', 'B4', 'D5']), ('A1', ['E4', 'A4', 'C#5'])]
def bars(t0, t1, v=.4):
    t, k = t0, 0
    while t < t1 - .1:
        bass, ch = CH[k % 4]
        ev.append((t, 'upright', bass, B * 1.5, v, -.1)); ev.append((t + 2.5 * B, 'upright', bass, B * .8, v * .8, -.1))
        for j, p in enumerate(ch): ev.append((t + j * .02, 'vibraphone', p, B * 3.5, v * .6, .2))
        for j in range(4): ev.append((t + j * B, 'hihat', None, .1, .18, .35))
        ev.append((t + B, 'snare', None, .2, .12, 0)); ev.append((t + 3 * B, 'snare', None, .2, .12, 0))
        t += 4 * B; k += 1
bars(4.3, 9.8, .35); bars(12.6, 31.0, .38); bars(32.3, 36.0, .42)
ev.append((35.6, 'vibraphone', 'D5', 2.5, .4, 0)); ev.append((35.6, 'upright', 'D2', 2.0, .4, 0))
music = S.render(ev, dur=N / SR)[:N]
music = S.room(music, size=.35, mix=.15)
music = duck(music, hits, depth=.45, rel=.25)
mix = music * .7 + fx * .9 + pan2(room_tone(N / SR, .6))
mix = mix / (np.abs(mix).max() + 1e-9) * .89
sf.write(f'{HERE}/mix.wav', mix.astype(np.float32), SR); print('ok')

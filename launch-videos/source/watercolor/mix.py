# Score (kalimba, nylon guitar, glockenspiel; VCSL samples) + foley from events.json -> mix.wav
import sys, json, os, numpy as np, soundfile as sf
LIB = '/home/claude/vendor/lemo-opuscar'; sys.path.insert(0, LIB); sys.path.insert(0, '/home/claude/films')
os.chdir(LIB)
from core.audio import sampler as S
from audio_common import *
HERE = '/home/claude/films/watercolor2'
E = json.load(open(f'{HERE}/events.json')); DUR = E['dur']; EV = E['ev']
N = int(DUR * SR) + SR
B = .625   # 96 bpm

# ---------- score ----------
ev = []
def k(t, p, d=1.2, v=.55, pan=-.2): ev.append((t, 'kalimba', p, d, v, pan))
def g(t, p, d=1.6, v=.42, pan=.25): ev.append((t, 'guitar_nylon', p, d, v, pan))
def gl(t, p, d=1.5, v=.45, pan=.1): ev.append((t, 'glockenspiel', p, d, v, pan))
CH = {'E': ['E2', 'B2', 'E3', 'G#3'], 'C': ['C3', 'G3', 'C4', 'E4'], 'G': ['G2', 'D3', 'G3', 'B3'], 'Am': ['A2', 'E3', 'A3', 'C4'], 'F': ['F2', 'C3', 'F3', 'A3'],
      'Em': ['E2', 'B2', 'E3', 'G3'], 'Dm': ['D3', 'A3', 'D4', 'F4']}
def arp(t0, chord, bars=1, v=.38):
    notes = CH[chord]
    for b in range(bars):
        for i, n in enumerate([0, 1, 2, 3, 2, 1, 2, 3]):
            g(t0 + (b * 8 + i) * B / 2, notes[n], 1.4, v * (1.1 if i == 0 else .9), .3 - i * .05)
# office: cold, sparse, a little comic (kalimba up high, guitar thin)
for i, p in enumerate(['E6', 'D6', 'E6', 'B5']): k(.5 + i * B * 2, p, 1.0, .4, .3)
arp(.4, 'Am', 1, .26); arp(.4 + 4 * B, 'Em', 1, .26); arp(.4 + 8 * B, 'Am', 1, .26)
ev.append((4.4, 'bassoon', 'E2', .5, .45, 0)); ev.append((4.75, 'bassoon', 'D#2', .7, .4, 0))   # the reason lands: a low comic note
arp(5.4, 'F', 1, .28)
# the food apps: wry, then Maa's kitchen warms it
t = 8.6
for c in ['Am', 'G']: arp(t, c, 1, .32); t += 4 * B
for c in ['F', 'C', 'G']: arp(t, c, 1, .4); t += 4 * B
for i, p in enumerate(['C5', 'D5', 'E5', 'G5', 'A5', 'G5', 'E5', 'D5']): k(12.9 + i * B, p, 1.0, .48)
# the period week: thin and unsure, a drip
arp(16.7, 'Dm', 1, .3); arp(16.7 + 4 * B, 'Am', 1, .28); arp(16.7 + 8 * B, 'E', 1, .3) if 'E' in CH else None
# near silence 21.9-22.6, then the shell
gl(23.8, 'G5', 2.5, .5); gl(24.6, 'C6', 3.0, .55); k(24.6, 'C5', 2.0, .5)
t = 24.6
for c in ['C', 'F']: arp(t, c, 1, .34); t += 4 * B
t = 27.4
for c in ['Am', 'F', 'C', 'G']: arp(t, c, 1, .36); t += 4 * B
for i, p in enumerate(['E5', 'D5', 'C5', 'D5', 'E5', 'G5']): k(28.0 + i * B * 1.4, p, 1.0, .4)
gl(30.55, 'E6', 1.5, .45)
for i, p in enumerate(['C6', 'D6', 'E6', 'G6', 'A6', 'C7', 'D7']): gl(34.1 + i * .3, p, 1.2, .38 + i * .02, -.4 + i * .13)
t = 32.8
for c in ['F', 'G', 'C']: arp(t, c, 1, .36); t += 4 * B
t = 37.8
for c in ['Am', 'Em', 'F']: arp(t, c, 1, .3); t += 4 * B
k(40.5, 'C5', 2.0, .45); k(40.5, 'G5', 2.0, .35)
t = 43.0
for c in ['F', 'G', 'C', 'C']: arp(t, c, 1, .42); t += 4 * B
for i, p in enumerate(['G5', 'A5', 'C6', 'A5', 'G5', 'E5', 'G5']): k(43.2 + i * B * .9, p, 1.1, .5)
for i, p in enumerate(['E6', 'D6', 'E6', 'B5']): k(49.5 + i * B, p, 1.0, .35, .3)      # the cold motif returns for the shawl joke
k(51.4, 'C5', 2.5, .4); arp(43.0 + 16 * B, 'F', 1, .3); arp(43.0 + 20 * B, 'C', 1, .3)
from warp_music import refit, WI
ev = refit(ev, {'guitar_nylon'}, 4 * B)
music = S.render(ev, dur=N / SR)
music = S.room(music, size=.45, mix=.2)
# near silence before the shell opens
gate = np.ones(len(music)); i0, i1 = int(WI(21.6) * SR), int(WI(22.2) * SR); gate[i0:i1] = np.linspace(1, .05, i1 - i0) ** 2; gate[i1:int(WI(23.7) * SR)] = .05
gate = np.convolve(gate, np.ones(2400) / 2400, 'same'); music = music * gate[:, None]
music = music[:N]

# ---------- foley ----------
fx = np.zeros((N, 2))
for e in EV:
    t, ty = e['t'], e['type']
    if ty == 'brush': put(fx, t, brush(e['d'], e.get('g', 1)), .9, e.get('pan', 0))
    elif ty == 'pencil': put(fx, t, pencil(e['d'], e.get('g', 1)), .8, .2)
    elif ty == 'tilt': put(fx, t, whoosh(e['d'], .35, 200, 1500), 1, 0)
    elif ty == 'mist': put(fx, t, whoosh(e['d'], .55 * e.get('g', 1), 300, 2500), 1, 0)
    elif ty == 'shell': put(fx, t, click(.9, 1400), 1, -.1); put(fx, t + .05, thump(.4, 140, .2), 1, 0); put(fx, t + .1, whoosh(.9, .25, 600, 3000), 1, .2)
    elif ty == 'bloom': put(fx, t, whoosh(.8, .2, 1500, 7000), 1, 0)
    elif ty == 'stamp': put(fx, t, thump(.6, 110, .2), 1, .3); put(fx, t, brush(.3, .6), 1, .3)
    elif ty == 'pearl': put(fx, t, click(.25, 5000), 1, 0)
    elif ty == 'wind':
        nn = int(e['d'] * SR); x = lp(bp(noise(nn), 300, 3000), 2200) * (.6 + .4 * np.sin(np.arange(nn) / SR * 2.1)); f = np.minimum(1, np.minimum(np.arange(nn), nn - np.arange(nn)) / (.6 * SR))
        put(fx, t, norm(x * f, .22) * e.get('g', 1), 1, 0)
    elif ty == 'shiver':
        for j in range(int(e['d'] / .6)): put(fx, t + j * .6 + .05 * np.sin(j), click(.12, 3800), 1, -.2); put(fx, t + j * .6 + .08, click(.1, 4200), 1, -.2)
    elif ty == 'boing': put(fx, t, thump(.3, 230, .3), 1, -.2)
    elif ty == 'thud': put(fx, t, thump(.6, 80, .3), 1, 0)
    elif ty == 'drip':
        for j in range(5): put(fx, t + j * .1, click(.25, 1800 + 300 * j), 1, -.4 + j * .2)
    elif ty == 'hush': pass
fx = verb(fx, 1.0, .15, 5)
amb = pan2(room_tone(N / SR, 1.0))
# ---- voiceover: her line by line, music ducked under it
import json as _j
_vo, _sr = sf.read('/home/claude/films/vo/vo.wav'); _vo = _vo[:N] if len(_vo) >= N else np.pad(_vo, ((0, N - len(_vo)), (0, 0)))
_sp = _j.load(open('/home/claude/films/vo/spans.json'))
music = duck(music, _sp, depth=.55, rel=.3)
fx = duck(fx, _sp, depth=.25, rel=.2)
mix = music * .9 + fx * .8 + amb + _vo * 1.15
mix = mix / (np.abs(mix).max() + 1e-9) * .89
sf.write(f'{HERE}/mix.wav', mix.astype(np.float32), SR)
print('mix', mix.shape, 'peak', np.abs(mix).max())

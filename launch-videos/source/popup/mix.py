# Paper pop-up score (pizzicato strings, glockenspiel music box, clarinet, harp) + paper foley
import sys, json, os, numpy as np, soundfile as sf
LIB = '/home/claude/vendor/lemo-opuscar'; sys.path.insert(0, LIB); sys.path.insert(0, '/home/claude/films')
os.chdir(LIB)
from core.audio import sampler as S
from audio_common import *
HERE = '/home/claude/films/popup'
E = json.load(open(f'{HERE}/events.json')); DUR = E['dur']; EV = E['ev']
N = int(DUR * SR) + SR
B = 60 / 112
ev = []
def n(t, inst, p, d=.6, v=.5, pan=0): ev.append((t, inst, p, d, v, pan))
CH = {'C': ['C3', 'G3', 'E4'], 'G': ['G2', 'D3', 'B3'], 'Am': ['A2', 'E3', 'C4'], 'F': ['F2', 'C3', 'A3'], 'Dm': ['D3', 'A3', 'F4'], 'E': ['E2', 'B2', 'G#3']}
def pizz(t, c, beats=4, v=.45):
    lo, mid, hi = CH[c]
    for b in range(beats):
        n(t + b * B, 'cellos_pizz', lo if b % 2 == 0 else mid, .4, v, -.3)
        n(t + b * B + B / 2, 'violins_pizz', hi, .3, v * .7, .3)
def box(t0, notes, v=.42, step=B / 2, inst='glockenspiel', pan=.1):
    t = t0
    for p in notes:
        if p: n(t, inst, p, 1.0, v, pan)
        t += step
MEL = ['E5', 'G5', 'C6', 'G5', 'A5', 'G5', 'E5', None, 'D5', 'E5', 'G5', 'E5', 'D5', 'C5', None, None]
t = .3
for c in ['C', 'Am', 'F', 'G']: pizz(t, c, 4, .38); t += 4 * B
box(.6, MEL, .32)
t = 4.6
for c in ['F', 'C', 'Dm', 'G', 'C']: pizz(t, c, 4, .42); t += 4 * B
n(7.8, 'bassoon', 'D3', .4, .5); n(8.15, 'bassoon', 'C#3', .6, .45)
n(5.2, 'clarinet', 'G4', 1.2, .4, -.2); n(6.4, 'clarinet', 'A4', .6, .4, -.2); n(7.0, 'clarinet', 'G4', .6, .38, -.2)
# turn 1 and the sea: harp gliss, music box theme
for i, p in enumerate(['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6']): n(10.3 + i * .07, 'harp', p, 1.2, .35, -.3 + i * .08)
t = 11.2
for c in ['C', 'F', 'G', 'C']: pizz(t, c, 4, .34); t += 4 * B
box(12.4, ['G5', 'C6', 'E6', 'G6', 'E6', 'C6', 'D6', 'E6'], .42, B / 2)
n(13.0, 'vibraphone', 'C5', 2.0, .4); n(13.0, 'vibraphone', 'G5', 2.0, .35)
for i, p in enumerate(['E5', 'F5', 'G5', 'A5', 'B5', 'C6', 'D6', 'E6']): n(15.25 + i * .07, 'harp', p, 1.2, .3, .3 - i * .08)
# typing
t = 16.2
for c in ['Am', 'F', 'C', 'G', 'F', 'C', 'G', 'C', 'Am', 'F']: pizz(t, c, 4, .32); t += 4 * B
n(19.2, 'glockenspiel', 'C6', 1.2, .5); n(19.35, 'glockenspiel', 'G6', 1.2, .45)
for i, p in enumerate(['C6', 'D6', 'E6', 'G6', 'A6', 'C7', 'D7']): n(23.0 + i * .3, 'glockenspiel', p, 1.0, .36, -.4 + i * .13)
n(22.4, 'clarinet', 'E4', 1.4, .35, -.2); n(23.8, 'clarinet', 'G4', 1.4, .35, -.2); n(25.2, 'clarinet', 'C5', 1.6, .38, -.2)
for i, p in enumerate(['G5', 'F5', 'E5', 'D5', 'C5', 'B4', 'A4', 'G4']): n(26.75 + i * .07, 'harp', p, 1.2, .3, 0)
# the scale: unsure, then calm
for i, p in enumerate(['A2', 'C3', 'B2', 'A2', 'C3', 'E3']): n(27.7 + i * B, 'cellos_pizz', p, .4, .4, -.2)
n(29.4, 'bassoon', 'E3', .5, .35); n(29.9, 'bassoon', 'D3', .5, .33)
t = 30.3
for c in ['C', 'G', 'C']: pizz(t, c, 4, .4); t += 4 * B
n(30.3, 'vibraphone', 'E5', 1.5, .35)
# the book closes, the cover
n(34.1, 'contrabass_pizz', 'C2', .8, .5)
box(35.2, MEL[:8] + ['C6'], .44, B / 2)
for c, tt in [('F', 35.2), ('G', 35.2 + 4 * B)]: pizz(tt, c, 4, .38)
n(37.4, 'glockenspiel', 'C6', 2.5, .4); n(37.4, 'harp', 'C4', 2.5, .4)
music = S.render(ev, dur=N / SR)
music = S.room(music, size=.4, mix=.16)[:N]

fx = np.zeros((N, 2))
for e in EV:
    t, ty, pan = e['t'], e['type'], e.get('pan', 0)
    if ty == 'pop': put(fx, t, paper_snap(.9), 1, pan)
    elif ty == 'string':
        for k in range(3): put(fx, t + k * .09, click(.25, 4500 + k * 600), 1, .2)
    elif ty == 'steps':
        for k in range(8): put(fx, t + k * e['d'] / 8, click(.35, 1800) + 0, 1, .4 - k * .08)
    elif ty == 'boing': put(fx, t, thump(.35, 240, .35), 1, -.3)
    elif ty == 'page': put(fx, t, page_turn(.9, e['d']), 1, 0)
    elif ty == 'fold': put(fx, t, whoosh(.35, .2, 800, 5000), 1, 0); put(fx, t + .3, thump(.25, 120, .15), 1, 0)
    elif ty == 'shell': put(fx, t, paper_snap(.6), 1, 0); put(fx, t + .1, whoosh(.5, .15, 1000, 6000), 1, 0)
    elif ty == 'ding': pass
    elif ty == 'blip':
        nn = int(.05 * SR); tt = np.arange(nn) / SR; f = 620 + 140 * ((e['i'] * 7) % 5)
        put(fx, t, np.sign(np.sin(2 * np.pi * f * tt)) * np.exp(-tt / .015) * .08, 1, -.2)
    elif ty == 'tab': put(fx, t, lp(bp(noise(int(e['d'] * SR)), 300, 3000), 2500) * .06 * np.sin(np.linspace(0, np.pi, int(e['d'] * SR))), 1, -.3)
    elif ty == 'pearl': put(fx, t, click(.3, 3200), 1, -.2)
    elif ty == 'blush': put(fx, t, whoosh(.3, .08, 2000, 7000), 1, 0)
    elif ty == 'rain':
        for k in range(18): put(fx, t + k * e['d'] / 18 + .02 * np.sin(k), click(.18, 2600 + 400 * (k % 3)), 1, -.5 + (k % 5) * .25)
    elif ty == 'flip': put(fx, t, paper_snap(.5), 1, 0); put(fx, t + .3, paper_snap(.5), 1, 0)
    elif ty == 'creak':
        nn = int(.9 * SR); tt = np.arange(nn) / SR; x = bp(noise(nn), 300, 1400) * (np.sin(2 * np.pi * 23 * tt) > .6) * np.sin(np.pi * tt / .9)
        put(fx, t, norm(x, .2), 1, 0)
    elif ty == 'close': put(fx, t, thump(.8, 85, .35), 1, 0); put(fx, t, whoosh(.25, .2, 200, 1500), 1, 0)
fx = verb(fx, .7, .1, 7)
room = pan2(room_tone(N / SR, 1.2))
ticks = np.zeros((N, 2))                                    # a quiet clock in the real room
for k in range(int(DUR)): put(ticks, k + .5, click(.05, 3000), 1, .6)
mix = music * .9 + fx * .8 + room + ticks
mix = mix / (np.abs(mix).max() + 1e-9) * .89
sf.write(f'{HERE}/mix.wav', mix.astype(np.float32), SR); print('ok')

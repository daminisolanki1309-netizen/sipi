# Crayon Picture Book score (ukulele, recorder, clarinet, bassoon, glockenspiel, xylophone, woodblock, shaker) + crayon foley
import sys, json, os, numpy as np, soundfile as sf
LIB = '/home/claude/vendor/lemo-opuscar'; sys.path.insert(0, LIB); sys.path.insert(0, '/home/claude/films')
os.chdir(LIB)
from core.audio import sampler as S
from audio_common import *
HERE = '/home/claude/films/crayon2'
E = json.load(open(f'{HERE}/events.json')); DUR = E['dur']; EV = E['ev']
N = int(DUR * SR) + SR
B = .6   # 100 bpm
ev = []
def n(t, inst, p, d=1.0, v=.5, pan=0): ev.append((t, inst, p, d, v, pan))
CH = {'C': ['C4', 'E4', 'G4', 'C5'], 'G': ['B3', 'D4', 'G4', 'D5'], 'Am': ['A3', 'C4', 'E4', 'A4'], 'F': ['A3', 'C4', 'F4', 'C5'], 'Dm': ['A3', 'D4', 'F4', 'A4'], 'E7': ['G#3', 'D4', 'E4', 'B4']}
def strum(t, c, v=.45, pan=.25):
    for i, p in enumerate(CH[c]): n(t + i * .018, 'ukulele', p, 1.0, v * (1 - i * .05), pan)
def bar(t, c, v=.42, pattern=(0, 1, 1.5, 2.5, 3)):
    for k in pattern: strum(t + k * B, c, v * (1.1 if k == 0 else .8))
def melody(t0, notes, inst='recorder', v=.45, pan=-.25, step=B):
    t = t0
    for p, d in notes:
        if p: n(t, inst, p, d * step * .95, v, pan)
        t += d * step
THEME = [('E5', 1), ('G5', 1), ('A5', 1), ('G5', .5), ('E5', .5), ('D5', 1), ('C5', 1), ('D5', 1), ('E5', 2)]
# office: cold and comic: pizzicato-ish ukulele, shivering glock trills, a bassoon "uh-oh" on the reason
bar(.2, 'Am', .28, (0, 2)); bar(.2 + 4 * B, 'E7', .28, (0, 2)); bar(.2 + 8 * B, 'Am', .28, (0, 2))
for i in range(6): n(1.8 + i * .9, 'glockenspiel', ['E6', 'F6'][i % 2], .4, .22, .3)
n(4.4, 'bassoon', 'E2', .45, .55, 0); n(4.8, 'bassoon', 'D#2', .7, .5, 0)
melody(5.4, [('A4', 1), ('C5', 1), ('B4', 2)], 'clarinet', .36, -.2)
# food apps: wry, then Maa's kitchen warm with the recorder
t = 8.6
for c in ['Am', 'G', 'F', 'C', 'G']: bar(t, c, .38); t += 4 * B
melody(12.9, [('C5', 1), ('E5', 1), ('G5', 1.5), ('A5', .5), ('G5', 2), ('E5', 1), ('D5', 2)], 'recorder', .42, -.3)
n(13.4, 'bassoon', 'C3', .35, .5, 0); n(13.7, 'bassoon', 'B2', .5, .45, 0)
# period week: thin bassoon steps, a drip
for i, p in enumerate(['A2', 'C3', 'B2', 'A2', 'E3', 'D3']): n(16.8 + i * .55, 'bassoon', p, .4, .4, 0)
n(17.6, 'timpani', 'C3', .5, .35, 0)
bar(19.0, 'Dm', .3, (0, 2)); bar(19.0 + 4 * B, 'E7', .3, (0, 2))
# silence 21.9-22.6, the sea, the theme in full
for i, p in enumerate(['G5', 'C6', 'E6', 'G6']): n(24.25 + i * .16, 'glockenspiel', p, 1.5, .45, -.3 + i * .2)
melody(24.9, THEME, 'recorder', .45, -.2, .5); strum(24.9, 'C', .4); strum(26.1, 'F', .38)
t = 27.0
for c in ['C', 'G', 'Am', 'F']: bar(t, c, .36, (0, 2)); t += 4 * B
for i in range(12): n(28.0 + i * .15, 'woodblock', None, .1, .22 + .08 * (i % 2), .3)
n(30.6, 'xylophone', 'C6', .5, .55, .2); n(30.7, 'xylophone', 'G6', .6, .5, .2)
for i, p in enumerate(['C6', 'D6', 'E6', 'G6', 'A6', 'C7', 'D7']): n(34.1 + i * .3, 'glockenspiel', p, 1.2, .38, -.4 + i * .12)
t = 32.6
for c in ['F', 'G', 'C', 'Am']: bar(t, c, .34); t += 4 * B
melody(33.4, [('G5', 2), ('A5', 1), ('C6', 1), ('A5', 2), ('G5', 2)], 'clarinet', .36, -.3)
for i, p in enumerate(['C3', 'D3', 'C3', 'B2']): n(38.0 + i * .45, 'bassoon', p, .4, .4, 0)
strum(39.8, 'C', .45); strum(40.5, 'G', .4); strum(41.1, 'C', .45)
t = 42.0
for c in ['F', 'G', 'C', 'C', 'F', 'G']: bar(t, c, .45); t += 4 * B
melody(43.0, THEME, 'recorder', .48, -.2, .6); melody(43.0, [(p.replace('5', '4') if p else None, d) for p, d in THEME], 'clarinet', .3, .3, .6)
for i in range(3): n(49.6 + i * .25, 'glockenspiel', ['E6', 'F6', 'E6'][i], .4, .25, .3)   # the shiver comes back for the joke
n(51.4, 'glockenspiel', 'C6', 2.0, .4, 0); n(51.4, 'ukulele', 'C5', 1.5, .35, .2); bar(48.0, 'F', .32); bar(48.0 + 4 * B, 'C', .32)
from warp_music import refit, WI
ev = refit(ev, {'ukulele'}, 4 * B)
music = S.render(ev, dur=N / SR)
music = S.room(music, size=.35, mix=.15)
gate = np.ones(len(music)); i0, i1 = int(WI(21.6) * SR), int(WI(22.0) * SR); gate[i0:i1] = np.linspace(1, .03, i1 - i0); gate[i1:int(WI(22.9) * SR)] = .03
gate = np.convolve(gate, np.ones(2400) / 2400, 'same'); music = (music * gate[:, None])[:N]

fx = np.zeros((N, 2))
for e in EV:
    t, ty, d, pan = e['t'], e['type'], e.get('dur', .6), e.get('pan', 0)
    if ty == 'draw': put(fx, t, crayon(d, .9, 7), 1, pan)
    elif ty == 'scribble': put(fx, t, crayon(d, 1.0, 11), 1, pan)
    elif ty == 'write': put(fx, t, crayon(d, .55, 14), 1, .2)
    elif ty in ('slide', 'pull'): put(fx, t, whoosh(d, .15, 400, 2500), 1, 0)
    elif ty == 'boing': put(fx, t, thump(.3, 220, .3), 1, -.2)
    elif ty == 'shell': put(fx, t, click(.6, 1600), 1, 0); put(fx, t + .05, thump(.35, 160, .2), 1, 0)
    elif ty == 'brush':
        nn = int(d * SR); p = np.arange(nn) / nn
        x = lp(bp(noise(nn), 200, 2500), 1800) * np.sin(np.pi * p) ** .7; put(fx, t, norm(x, .35), 1, 0)
    elif ty == 'tick': put(fx, t, crayon(.3, .8, 16), 1, .3)
    elif ty == 'pearl': put(fx, t, crayon(.22, .5, 18), 1, -.2)
    elif ty == 'blush': put(fx, t, crayon(.5, .6, 20), 1, 0)
    elif ty == 'rain':
        nn = int(d * SR); x = np.zeros(nn)
        for k in range(26): i = int(np.random.default_rng(k).uniform(0, nn - 2000)); x[i:i + 600] += hp(noise(600), 3000) * np.exp(-np.arange(600) / 120)
        put(fx, t, norm(x, .25), 1, .2)
    elif ty == 'calm': put(fx, t, whoosh(.5, .1, 800, 4000), 1, 0)
    elif ty == 'wind':
        nn = int(d * SR); x = lp(bp(noise(nn), 300, 3000), 2200) * (.6 + .4 * np.sin(np.arange(nn) / SR * 2.1)); f = np.minimum(1, np.minimum(np.arange(nn), nn - np.arange(nn)) / (.6 * SR)); put(fx, t, norm(x * f, .2), 1, 0)
    elif ty == 'shiver':
        for j in range(int(d / .6)): put(fx, t + j * .6, click(.12, 3800), 1, -.2); put(fx, t + j * .6 + .08, click(.1, 4200), 1, -.2)
    elif ty == 'thud': put(fx, t, thump(.6, 80, .3), 1, 0)
fx = verb(fx, .8, .12, 6)
# ---- voiceover: her line by line, music ducked under it
import json as _j
_vo, _sr = sf.read('/home/claude/films/vo/vo.wav'); _vo = _vo[:N] if len(_vo) >= N else np.pad(_vo, ((0, N - len(_vo)), (0, 0)))
_sp = _j.load(open('/home/claude/films/vo/spans.json'))
music = duck(music, _sp, depth=.55, rel=.3)
fx = duck(fx, _sp, depth=.25, rel=.2)
mix = music * .9 + fx * .75 + pan2(room_tone(N / SR, .8)) + _vo * 1.15
mix = mix / (np.abs(mix).max() + 1e-9) * .89
sf.write(f'{HERE}/mix.wav', mix.astype(np.float32), SR); print('ok', mix.shape)

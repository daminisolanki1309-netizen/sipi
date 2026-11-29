# a light editorial bed under the collage foley: marimba, upright bass, shaker (VCSL / FreePats samples)
import sys, os, numpy as np, soundfile as sf
LIB = '/home/claude/vendor/lemo-opuscar'; sys.path.insert(0, LIB); sys.path.insert(0, '/home/claude/films'); os.chdir(LIB)
from core.audio import sampler as S
from audio_common import *
HERE = '/home/claude/films/collage'
fx, sr = sf.read(f'{HERE}/sfx.wav'); N = len(fx); B = 60 / 104
ev = []
prog = [('C3', ['E4', 'G4', 'C5']), ('A2', ['E4', 'A4', 'C5']), ('F2', ['F4', 'A4', 'C5']), ('G2', ['D4', 'G4', 'B4'])]
t, k = 0.0, 0
while t < N / SR - 1:
    bass, ch = prog[k % 4]
    ev.append((t, 'upright', bass, B * 1.6, .45, -.1)); ev.append((t + 2 * B, 'upright', bass, B * 1.2, .38, -.1))
    for j, p in enumerate([ch[0], ch[1], ch[2], ch[1]]): ev.append((t + j * B, 'marimba', p, .5, .32, .25))
    for j in range(8): ev.append((t + j * B / 2, 'shaker', None, .15, .12 + .06 * (j % 2), .4))
    t += 4 * B; k += 1
music = S.render(ev, dur=N / SR + 1)[:N]
music = S.room(music, size=.3, mix=.12)
e = np.ones(N); f = int(1.5 * SR); e[-f:] = np.linspace(1, 0, f); music *= e[:, None]
mix = fx * 1.0 + music * .35
mix = mix / (np.abs(mix).max() + 1e-9) * .89
sf.write(f'{HERE}/mix.wav', mix.astype(np.float32), SR); print('ok')

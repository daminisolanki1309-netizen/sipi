# Shared foley and mix helpers for the five Sipi films (numpy only, 48 kHz stereo).
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000
_rng = np.random.default_rng(7)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def noise(n): return _rng.standard_normal(int(n))
def norm(x, p=1.0): m = np.abs(x).max(); return x * (p / m) if m > 0 else x
def pink(n):
    w = np.fft.rfft(noise(n)); f = np.arange(len(w)); f[0] = 1
    return np.fft.irfft(w / np.sqrt(f), int(n))
def pan2(x, pan=0.0):
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    return np.stack([x * l * 1.414, x * r * 1.414], 1)
def put(buf, t, x, g=1.0, pan=0.0):
    if x.ndim == 1: x = pan2(x, pan)
    i = int(t * SR); j = min(len(buf), i + len(x))
    if j > i: buf[i:j] += x[:j - i] * g
def adsr(n, a=.005, r=.1):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)); tail = int(r * SR)
    if tail and n > tail: e[-tail:] *= np.linspace(1, 0, tail)
    return e
# ---- foley ----
def brush(d, g=1.0):                      # a wet brush dragged on cotton paper
    n = int(d * SR); p = np.arange(n) / n
    x = bp(noise(n), 1400, 6500) * (.6 + .4 * np.abs(np.sin(np.arange(n) / SR * 2 * np.pi * 7)))
    x += bp(pink(n), 250, 1400) * .4
    return norm(x * np.sin(np.pi * p) ** .8, .35) * g
def pencil(d, g=1.0):                     # pen or pencil scratch, little bursts
    n = int(d * SR); t = np.arange(n) / SR
    am = np.clip(np.sin(2 * np.pi * 11 * t + 2 * np.sin(2 * np.pi * 3 * t)), 0, 1) ** 2
    x = bp(noise(n), 2500, 9000) * am * adsr(n, .02, .08)
    return norm(x, .22) * g
def crayon(d, g=1.0, rate=9):             # wax stick-slip on toothy paper
    n = int(d * SR); t = np.arange(n) / SR
    am = (np.abs(np.sin(2 * np.pi * rate * t)) ** 1.5) * (.6 + .4 * (noise(n) > 1.2))
    x = bp(noise(n), 900, 5200) * am + bp(noise(n), 200, 900) * .3 * am
    return norm(x * adsr(n, .03, .1), .3) * g
def whoosh(d=.6, g=1.0, lo=300, hi=3000):
    n = int(d * SR); p = np.arange(n) / n
    x = bp(noise(n), lo, hi) * np.sin(np.pi * p) ** 2
    return norm(x, .3) * g
def thump(g=1.0, f=90, d=.25):
    n = int(d * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t * (1 - t * .8)) * np.exp(-t / .05) + lp(noise(n), 600) * .2 * np.exp(-t / .02)
    return norm(x, .5) * g
def click(g=1.0, f=2200):
    n = int(.04 * SR); t = np.arange(n) / SR
    return norm(bp(noise(n), f * .6, f * 1.6) * np.exp(-t / .006), .4) * g
def paper_snap(g=1.0):                    # a pop-up card standing up: short sweep plus crinkle
    n = int(.18 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (500 + 1800 * t / .18) * t) * np.exp(-t / .03) * .5 + bp(noise(n), 2000, 8000) * np.exp(-t / .04)
    return norm(x, .45) * g
def page_turn(g=1.0, d=.7):
    n = int(d * SR); p = np.arange(n) / n
    x = bp(noise(n), 600, 5000) * np.sin(np.pi * p) ** 1.5 + bp(noise(n), 3000, 9000) * (np.abs(np.sin(p * 40)) > .97) * .8
    return norm(x, .35) * g
def room_tone(d, g=1.0):
    return norm(lp(pink(int(d * SR)), 400), .02) * g
def verb(x2, size=1.6, wet=.22, decay=3.0):
    n = int(size * SR); ir = np.stack([noise(n), noise(n)], 1) * np.exp(-np.arange(n) / SR * decay)[:, None]
    ir = np.stack([lp(ir[:, 0], 5000), lp(ir[:, 1], 5000)], 1); ir /= np.sqrt((ir ** 2).sum(0))
    y = np.stack([fftconvolve(x2[:, 0], ir[:, 0])[:len(x2)], fftconvolve(x2[:, 1], ir[:, 1])[:len(x2)]], 1)
    return x2 * (1 - wet) + y * wet
def duck(music, events, depth=.5, att=.03, rel=.3):
    """events: list of (t, d). returns music with gain dipped under those spans"""
    n = len(music); g = np.ones(n)
    for t, d in events:
        i0 = int(t * SR); i1 = min(n, int((t + d) * SR)); g[max(0, i0):i1] = np.minimum(g[max(0, i0):i1], 1 - depth)
    k = int(rel * SR); w = np.ones(k) / k
    g = np.convolve(g, w, 'same')
    return music * g[:, None]

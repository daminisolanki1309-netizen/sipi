# Refit a score written for the 53 s cut onto the stretched timeline.
# Backing instruments loop whole bars to fill each longer scene; one-shot cues slide with their beat at their own tempo.
import json
W = json.load(open('/home/claude/films/vo3/warp.json')); P = W['pts']
def WI(x):
    for (a, b), (c, d) in zip(P, P[1:]):
        if x <= c: return b + (x - a) * (d - b) / (c - a)
    return P[-1][1] + (x - P[-1][0])
SCENES = [(0, 7.8), (7.8, 8.6), (8.6, 15.8), (15.8, 16.7), (16.7, 21.8), (21.8, 22.6), (22.6, 26.6), (26.6, 27.4),
          (27.4, 32.0), (32.0, 32.8), (32.8, 37.0), (37.0, 37.8), (37.8, 42.0), (42.0, 53.0)]
def refit(ev, bg, bar):
    out = []
    for o0, o1 in SCENES:
        n0, n1 = WI(o0), WI(o1)
        notes = [e for e in ev if o0 <= e[0] < o1 and e[1] in bg]
        L = o1 - o0
        if n1 - n0 <= L + .05:
            out += [(round(n0 + e[0] - o0, 4),) + tuple(e[1:]) for e in notes]; continue
        loop = max(bar, int(L / bar + 1e-6) * bar)
        for e in notes:
            off = e[0] - o0
            if off >= loop: continue
            t = n0 + off
            while t < n1 - .25:
                out.append((round(t, 4),) + tuple(e[1:])); t += loop
    # one-shots: slide with the start of the beat they sit in (fine segments), keep their own spacing
    fine = [p[0] for p in P]
    for e in ev:
        if e[1] in bg: continue
        o0 = max(x for x in fine if x <= e[0] + 1e-9)
        out.append((round(WI(o0) + (e[0] - o0), 4),) + tuple(e[1:]))
    return sorted(out, key=lambda e: e[0])

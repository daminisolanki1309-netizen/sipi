# Writes the seven collage-info compositions (1080x1920, 30 fps) for the Sipi film.
# Each clip has one main move, never repeated: stack, flip, suck-in, slam, grow, depth, drawer.
import os
HERE = os.path.dirname(os.path.abspath(__file__))

HEAD = '''<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="assets/collage.css">
<style>
@font-face{font-family:Inter;font-weight:500;src:url(assets/fonts/inter-latin-500-normal.woff2)}
@font-face{font-family:Inter;font-weight:600;src:url(assets/fonts/inter-latin-600-normal.woff2)}
@font-face{font-family:Inter;font-weight:700;src:url(assets/fonts/inter-latin-700-normal.woff2)}
@font-face{font-family:Inter;font-weight:800;src:url(assets/fonts/inter-latin-800-normal.woff2)}
@font-face{font-family:PlexMono;font-weight:500;src:url(assets/fonts/ibm-plex-mono-latin-500-normal.woff2)}
@font-face{font-family:Tiro;src:url(assets/fonts/tiro-devanagari-hindi-devanagari-400-normal.woff2)}
body{font-family:Inter,sans-serif}
.kicker,.mono,.idx{font-family:PlexMono,monospace}
.num{font-family:Inter;font-weight:800}
.h1,.h2,.lbl,.drawer .tag{font-family:Inter}
.cap{position:absolute;left:60px;right:60px;top:1440px;text-align:center;font:600 54px/1.22 Inter;color:var(--ink);letter-spacing:-.01em}
.strata1{background:#cfc6b0}.strata2{background:#c4bba4}.strata3{background:#b9b099}
.t-source .strata1{background:#e2dac6}.t-source .strata2{background:#d8cfb9}.t-source .strata3{background:#cdc4ad}
.t-draft .strata1{background:#d9dad5}.t-draft .strata2{background:#cfd0ca}.t-draft .strata3{background:#c4c5bf}
.cardtxt{position:absolute;left:34px;top:50%;transform:translateY(-50%);font:600 50px/1 Inter;letter-spacing:-.01em}
.cardidx{position:absolute;right:30px;top:50%;transform:translateY(-50%)}
.pearl{position:absolute;border-radius:50%;background:#FBF6EA;border:2px solid var(--keyline);box-shadow:var(--shadow-sm)}
.slot{position:absolute;border-radius:50%;border:3px dashed rgba(60,52,40,.3)}
</style>
<script src="assets/gsap.min.js"></script></head>
'''
def strata():
    return '''<div class="safe-strata"><span class="torn-11 strata1" style="top:40px;height:400px"></span><span class="torn-22 strata2" style="top:130px;height:300px"></span><span class="torn-33 strata3" style="top:220px;height:200px"></span></div>'''
def page(cid, body_cls, dur, inner, tl, sfx, cap=''):
    a = ''.join(f'<audio id="sfx-{cid}-{i:02d}" src="assets/sfx/{f}.mp3" data-start="{t}" data-duration="{d}" data-track-index="{i + 2}" data-volume="{v}"></audio>' for i, (t, f, d, v) in enumerate(sfx))
    return HEAD + f'''<body class="{body_cls}"><div id="root" data-composition-id="{cid}" data-start="0" data-duration="{dur}" data-width="1080" data-height="1920" data-fps="30">
<div class="clip" id="scene-{cid}">
<div class="kicker" id="k" style="left:88px;top:112px">{inner[0]}</div><div class="rule" id="r" style="left:88px;top:156px;width:120px"></div>
{inner[1]}
{strata()}
<div class="cap" id="cap">{cap}</div>
</div>
<div class="fiber"></div><div class="grain"></div><div class="vig"></div>
{a}
</div>
<script>
window.__timelines = window.__timelines || {{}};
const tl = gsap.timeline({{paused:true}});
tl.from("#k", {{x:-30, opacity:0, duration:.3, ease:"steps(3)"}}, 0.05);
tl.from("#r", {{scaleX:0, duration:.3, ease:"steps(3)"}}, 0.15);
tl.from("#cap", {{y:24, opacity:0, duration:.3, ease:"steps(3)"}}, {inner[2]});
{tl}
window.__timelines["{cid}"] = tl;
</script></body></html>'''

clips = []
# 01 · stack: the food a food app knows
cards = ['grilled chicken', 'oats', 'rice', 'banana', 'protein shake']
rot = [-1.2, .8, -.5, 1.4, -.9]
inner = ''.join(f'<div class="cut" id="c{i}" style="left:{110 + (i % 2) * 40}px;top:{300 + i * 168}px;width:780px;height:132px;transform:rotate({rot[i]}deg)"><div class="cardtxt">{c}</div><div class="cardidx idx">IN DATABASE</div></div>' for i, c in enumerate(cards))
inner += '<div class="box" id="bx" style="left:84px;top:280px;width:880px;height:330px;transform:rotate(-.6deg)"></div><div class="blob" id="bl" style="left:760px;top:-260px;width:520px;height:520px"></div>'
tl = ''.join(f'tl.from("#c{i}", {{x:-1200, rotation:-8, duration:.4, ease:"steps(4)"}}, {0.5 + i * .2:.2f});\n' for i in range(5))
tl += 'tl.from("#bl", {scale:.6, duration:.3, ease:"steps(3)"}, 0.2);\ntl.from("#bx", {opacity:0, scale:1.08, duration:.3, ease:"steps(3)"}, 2.3);'
clips.append(('s01', 't-frame', 5, ('WHAT FOOD APPS KNOW', inner, 1.6), tl,
              [(0.9, 'whoosh-soft', .5, .4), (1.3, 'pop-land', .31, .45), (1.7, 'pop-land', .31, .4), (2.6, 'click', .3, .45)],
              'Your food app knows<br>chicken and oats.'))
# 02 · flip: the food it misses
miss = ['drumstick curry', 'sardi ke laddoo', 'butter chakli']
inner = ''.join(f'''<div class="flip" id="f{i}" style="left:110px;top:{330 + i * 250}px;width:860px;height:190px;transform:rotate({[-.8, .6, -.4][i]}deg)">
<div class="face front"><div class="cardtxt" style="font-size:58px">{m}</div><div class="cardidx idx">SEARCH</div></div>
<div class="face back"><div class="cardtxt" style="font-size:58px;color:var(--muted)">0 results</div><div class="cardidx idx">{m.upper()}</div></div></div>''' for i, m in enumerate(miss))
inner += '<div class="under" id="un" style="left:150px;top:742px;width:520px"></div><div class="blob" id="bl" style="left:-320px;top:-200px;width:560px;height:560px"></div>'
tl = ''.join(f'tl.from("#f{i}", {{y:60, opacity:0, duration:.3, ease:"steps(3)"}}, {0.4 + i * .15:.2f});\ntl.to("#f{i}", {{rotationY:180, duration:.6, ease:"steps(6)"}}, {1.3 + i * .35:.2f});\n' for i in range(3))
tl += 'tl.from("#bl", {scale:.6, duration:.3, ease:"steps(3)"}, 0.2);\ntl.from("#un", {scaleX:0, duration:.3, ease:"steps(3)"}, 2.9);'
clips.append(('s02', 't-source', 5, ('WHAT THEY MISS', inner, 1.0), tl,
              [(0.7, 'pop-land', .31, .4), (1.6, 'flip', .4, .45), (1.95, 'flip', .4, .4), (2.3, 'flip', .4, .4), (3.1, 'click', .3, .4)],
              "Not drumstick curry.<br>Not Maa's sardi ke laddoo."))
# 03 · suck-in: the missing dishes go into the shell, and the shell is Sipi
inner = ''.join(f'<div class="cut sm" id="m{i}" style="left:{140 + i * 270}px;top:300px;width:240px;height:96px"><div class="cardtxt" style="font-size:30px;left:22px">{m}</div></div>' for i, m in enumerate(miss))
inner += '''<div class="cut acc" id="shell" style="left:290px;top:520px;width:500px;height:250px;border-radius:0 0 250px 250px"></div>
<div class="pearl" id="pe" style="left:500px;top:560px;width:80px;height:80px"></div>
<div class="h1" id="ti" style="left:0;right:0;top:820px;text-align:center;font-size:230px;font-weight:800;color:var(--accent)">Sipi</div>
<div id="hi" style="position:absolute;left:0;right:0;top:1060px;text-align:center;font:400 76px Tiro;color:var(--ink)">सीपी</div>
<div class="mono" id="mo" style="position:absolute;left:0;right:0;top:1180px;text-align:center">THE SHELL THAT GROWS A PEARL</div>
<div class="blob" id="bl" style="left:780px;top:1000px;width:480px;height:480px"></div>'''
tl = ''.join(f'tl.from("#m{i}", {{y:-80, opacity:0, duration:.3, ease:"steps(3)"}}, {0.35 + i * .1:.2f});\ntl.to("#m{i}", {{x:{(540 - (140 + i * 270) - 120)}, y:300, scale:.1, opacity:0, duration:.5, ease:"steps(5)"}}, {1.0 + i * .12:.2f});\n' for i in range(3))
tl += '''tl.from("#shell", {scaleY:0, transformOrigin:"50% 0%", duration:.3, ease:"steps(3)"}, 0.6);
tl.from("#pe", {scale:0, duration:.3, ease:"steps(3)"}, 1.7);
tl.from("#ti", {y:-120, opacity:0, duration:.3, ease:"steps(3)"}, 2.0);
tl.from("#hi", {opacity:0, y:20, duration:.3, ease:"steps(3)"}, 2.3);
tl.from("#mo", {clipPath:"inset(0 100% 0 0)", duration:.4, ease:"steps(4)"}, 2.5);
tl.from("#bl", {scale:.6, duration:.3, ease:"steps(3)"}, 0.2);'''
clips.append(('s03', 't-draft', 5, ('SO I MADE', inner, 2.2), tl,
              [(1.0, 'whoosh-in', .5, .45), (1.75, 'pop-soft', .3, .4), (2.3, 'reveal', .5, .45), (2.6, 'click', .3, .35)],
              'So I made Sipi.'))
# 04 · slam: say the meal, see the numbers
inner = '''<div class="cut" id="ty" style="left:90px;top:260px;width:900px;height:220px;transform:rotate(-.6deg)">
<div class="mask-reveal" id="tyt" style="position:absolute;left:40px;top:40px;right:40px;font:600 52px/1.35 Inter">2 roti, 1 katori drumstick curry, sardi ke laddoo</div></div>'''
rows = [('roti', '208'), ('drumstick curry', '120'), ('sardi ke laddoo', '180')]
inner += ''.join(f'<div class="cut dk sm" id="w{i}" style="left:{130 + i * 10}px;top:{530 + i * 100}px;width:820px;height:84px;transform:rotate({[.5, -.4, .7][i]}deg)"><div class="cardtxt" style="font-size:38px">{r}</div><div class="cardidx" style="font:700 40px Inter">{k}</div></div>' for i, (r, k) in enumerate(rows))
inner += '''<div class="num" id="n1" style="position:absolute;left:110px;top:880px">508</div><div class="lbl" id="l1" style="position:absolute;left:470px;top:960px">kcal</div>
<div class="num acc" id="n2" style="position:absolute;left:110px;top:1060px;font-size:140px">13 g</div><div class="lbl" id="l2" style="position:absolute;left:470px;top:1110px">protein</div>
<div class="under" id="un" style="left:110px;top:1210px;width:330px"></div>
<div class="blob" id="bl" style="left:820px;top:760px;width:500px;height:500px"></div>'''
tl = '''tl.from("#ty", {y:-60, opacity:0, duration:.3, ease:"steps(3)"}, 0.3);
tl.to("#tyt", {clipPath:"inset(0 0% 0 0)", duration:1.2, ease:"steps(12)"}, 0.6);
''' + ''.join(f'tl.from("#w{i}", {{x:900, duration:.4, ease:"steps(4)"}}, {1.9 + i * .15:.2f});\n' for i in range(3)) + '''
tl.from("#n1", {scale:1.5, opacity:0, transformOrigin:"0% 50%", duration:.1, ease:"steps(1)"}, 2.6);
tl.from("#l1", {opacity:0, duration:.1, ease:"steps(1)"}, 2.75);
tl.from("#n2", {scale:1.5, opacity:0, transformOrigin:"0% 50%", duration:.1, ease:"steps(1)"}, 3.0);
tl.from("#l2", {opacity:0, duration:.1, ease:"steps(1)"}, 3.15);
tl.from("#un", {scaleX:0, duration:.3, ease:"steps(3)"}, 3.4);
tl.from("#bl", {scale:.6, duration:.3, ease:"steps(3)"}, 0.2);'''
clips.append(('s04', 't-draft', 5, ('TYPE IT LIKE YOU SAY IT', inner, 0.5), tl,
              [(0.6, 'tick', .3, .3), (1.95, 'whoosh-soft', .5, .35), (2.6, 'pop-land', .31, .5), (3.0, 'pop-land', .31, .5), (3.4, 'click', .3, .35)],
              "Type it the way you'd say it."))
# 05 · grow: the string grows, the pearls land one by one
import math
inner = '<div id="str" style="position:absolute;left:120px;top:720px;width:840px;height:6px;background:var(--ink);opacity:.55;transform-origin:left center"></div>'
for i in range(10):
    x = 140 + i * 82
    inner += f'<div class="slot" id="s{i}" style="left:{x}px;top:690px;width:66px;height:66px"></div>'
    if i < 7: inner += f'<div class="pearl" id="p{i}" style="left:{x}px;top:690px;width:66px;height:66px"></div>'
inner += '''<div class="num" id="cnt" style="position:absolute;left:110px;top:300px">0</div><div class="lbl" id="cl" style="position:absolute;left:330px;top:390px">of 10 pearls</div>
<div class="mono" id="mo" style="position:absolute;left:110px;top:520px">ONE PEARL FOR EVERY TENTH OF YOUR PROTEIN</div>
<div class="box" id="bx" style="left:614px;top:672px;width:102px;height:102px"></div>
<div class="blob" id="bl" style="left:-260px;top:900px;width:520px;height:520px"></div>'''
tl = 'tl.from("#str", {scaleX:0, duration:.6, ease:"steps(6)"}, 0.5);\n' + ''.join(f'tl.from("#s{i}", {{opacity:0, duration:.1, ease:"steps(1)"}}, {0.5 + i * .06:.2f});\n' for i in range(10))
tl += ''.join(f'tl.from("#p{i}", {{y:-200, opacity:0, duration:.3, ease:"steps(3)"}}, {1.3 + i * .28:.2f});\n' for i in range(7))
tl += '''const c = {v:0}; tl.to(c, {v:7, duration:1.96, ease:"steps(7)", onUpdate:()=>{ document.getElementById("cnt").textContent = Math.round(c.v); }}, 1.3);
tl.from("#cl", {opacity:0, duration:.2, ease:"steps(2)"}, 0.6); tl.from("#mo", {clipPath:"inset(0 100% 0 0)", duration:.4, ease:"steps(4)"}, 0.8);
tl.from("#bx", {opacity:0, scale:1.15, duration:.3, ease:"steps(3)"}, 3.4);
tl.from("#bl", {scale:.6, duration:.3, ease:"steps(3)"}, 0.2);'''
clips.append(('s05', 't-title', 5, ('PROTEIN, MADE VISIBLE', inner, 1.0), tl,
              [(0.5, 'grow', .6, .35), (1.3, 'tick', .3, .3), (2.14, 'tick', .3, .3), (2.98, 'tick', .3, .3), (3.4, 'click', .3, .4)],
              'Every bit of protein<br>becomes a pearl.'))
# 06 · depth: a jagged month comes into focus, the bump is water, the trend stays calm
pts = []
for i in range(31):
    u = i / 30; y = 330 - u * 40 + math.sin(u * 37) * 22 - math.exp(-((u - .62) / .07) ** 2) * 170
    pts.append(f'{60 + u * 780:.0f},{y:.0f}')
inner = f'''<div class="shot" id="ch" style="left:90px;top:300px;width:900px;height:520px;transform:rotate(-.5deg)">
<svg width="900" height="520" style="position:absolute;inset:0"><polyline points="{' '.join(pts)}" fill="none" stroke="#5c564d" stroke-width="7" stroke-linejoin="round"/></svg><div class="dots"></div></div>
<svg id="tr" width="900" height="520" style="position:absolute;left:90px;top:300px"><line x1="60" y1="330" x2="840" y2="290" stroke="var(--accent)" stroke-width="12" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" id="trl"/></svg>
<div class="box" id="bx" style="left:530px;top:330px;width:200px;height:280px"></div>
<div class="mono" id="wa" style="position:absolute;left:530px;top:630px;color:var(--ink)">WATER</div>
<div class="h2" id="nf" style="left:90px;top:880px">Water, not fat.<br>Not failure.</div>
<div class="blob" id="bl" style="left:800px;top:-260px;width:520px;height:520px"></div>'''
tl = '''tl.fromTo("#ch", {filter:"blur(15px)"}, {filter:"blur(0px)", duration:1.2, ease:"steps(12)"}, 0.4);
tl.from("#ch", {y:40, opacity:0, duration:.3, ease:"steps(3)"}, 0.3);
tl.from("#bx", {opacity:0, scale:1.15, duration:.3, ease:"steps(3)"}, 1.8);
tl.from("#wa", {clipPath:"inset(0 100% 0 0)", duration:.3, ease:"steps(3)"}, 2.0);
tl.to("#trl", {attr:{"stroke-dashoffset":0}, duration:.9, ease:"steps(9)"}, 2.4);
tl.from("#nf", {y:40, opacity:0, duration:.3, ease:"steps(3)"}, 3.2);
tl.from("#bl", {scale:.6, duration:.3, ease:"steps(3)"}, 0.2);'''
clips.append(('s06', 't-title', 5, ('YOUR PERIOD WEEK', inner, 1.0), tl,
              [(0.4, 'focus', .6, .4), (1.85, 'pop-soft', .3, .4), (2.4, 'grow', .6, .35), (3.25, 'pop-land', .31, .4)],
              'Period week? Sipi reads it<br>as water, not failure.'))
# 07 · drawer: the cabinet, and the one drawer that is the point
tags = ["logs Maa's food", 'reads period weeks', 'pearls, not streaks', 'free · works offline']
inner = '''<div class="h1" id="ti" style="left:90px;top:230px;font-size:220px;font-weight:800;color:var(--ink)">Sipi</div>
<div id="hi" style="position:absolute;left:560px;top:330px;font:400 80px Tiro;color:var(--ink)">सीपी</div>'''
inner += ''.join(f'<div class="drawer" id="d{i}" style="left:90px;top:{560 + i * 150}px;width:840px;height:124px"><div class="tag">{t}</div><div class="pull"></div></div>' for i, t in enumerate(tags))
inner += '<div class="blob" id="bl" style="left:820px;top:-200px;width:520px;height:520px"></div>'
tl = '''tl.from("#ti", {y:-100, opacity:0, duration:.3, ease:"steps(3)"}, 0.3);
tl.from("#hi", {opacity:0, duration:.2, ease:"steps(2)"}, 0.6);
''' + ''.join(f'tl.from("#d{i}", {{x:-900, duration:.4, ease:"steps(4)"}}, {0.7 + i * .15:.2f});\ntl.to("#d{i}", {{x:40, duration:.2, ease:"steps(2)"}}, {1.8:.2f});\n' for i in range(4)) + '''
tl.to("#d3", {x:150, backgroundColor:"#D6A92B", color:"#26241F", duration:.4, ease:"steps(4)"}, 2.3);
tl.from("#bl", {scale:.6, duration:.3, ease:"steps(3)"}, 0.2);'''
clips.append(('s07', 't-frame', 6, ('EAT YOUR MOTHER\'S FOOD', inner, 2.9), tl,
              [(0.4, 'pop-land', .31, .45), (1.0, 'whoosh-soft', .5, .35), (1.85, 'tick', .3, .3), (2.5, 'reveal', .5, .45)],
              "Eat your mother's food.<br>Hit your goals."))

os.makedirs(f'{HERE}/compositions', exist_ok=True)
for cid, cls, dur, inner, tl, sfx, cap in clips:
    # compositions/ files load assets root-relative: the renderer uses the project root as base
    open(f'{HERE}/compositions/{cid}.html', 'w').write(page(cid, cls, dur, inner, tl, sfx, cap))
print('wrote', len(clips))

import re, shutil, subprocess, pathlib, zipfile

HERE = pathlib.Path(__file__).parent
DIST = HERE / "dist"
SRC = HERE / "src"
shutil.rmtree(DIST, ignore_errors=True)
DIST.mkdir()

app = (HERE / "app.html").read_text()
eng = (SRC / "engine.js").read_text().replace('if (typeof module !== "undefined") module.exports = ENGINE;\n', "")
art = (SRC / "art.js").read_text().replace('if (typeof module !== "undefined") module.exports = ART;\n', "")
food = (SRC / "food.js").read_text().replace("/*INDBDATA*/", (SRC / "indb.json").read_text().strip()).replace("/*IFCTDATA*/", (SRC / "ifct.json").read_text().strip())
out = app.replace("/*ENGINE*/", eng).replace("/*ART*/", art).replace("/*STYLE*/", (SRC / "style.css").read_text()).replace("/*SCENE*/", (SRC / "scene.js").read_text()).replace("/*FOODENGINE*/", food).replace("/*TRAIN*/", (SRC / "train.js").read_text()).replace("/*MOVE*/", (SRC / "move.js").read_text()).replace("/*CYCLE*/", (SRC / "cycle.js").read_text())
import datetime
now = datetime.datetime.now()
out = out.replace("/*BUILD*/", f"{now:%-d %b %Y}, {now:%-I:%M} {now:%p}".replace("AM", "am").replace("PM", "pm"))
out = out.replace("/*BUILDID*/", datetime.datetime.now().strftime("%Y%m%d-%H%M%S"))
for mark in ["/*BUILD*/", "/*BUILDID*/", "/*ENGINE*/", "/*ART*/", "/*STYLE*/", "/*SCENE*/", "/*FOODENGINE*/", "/*INDBDATA*/", "/*IFCTDATA*/", "/*TRAIN*/", "/*MOVE*/", "/*CYCLE*/"]:
    assert mark not in out, mark
subprocess.run(["node", str(SRC / "make_icons.js")], check=True)
(DIST / "index.html").write_text(out)
scripts = re.findall(r"<script>(.*?)</script>", out, re.S)
(HERE / "check.js").write_text("\n;\n".join(scripts))

for f in ["manifest.webmanifest", "sw.js"]:
    shutil.copy(SRC / f, DIST / f)

# "any" icons: rounded square with transparent corners; maskable + Apple: full bleed
def render(src, size, name):
    subprocess.run(["rsvg-convert", "-w", str(size), "-h", str(size), "-o", str(DIST / name), str(src)], check=True)
render(SRC / "icon-rounded.svg", 192, "icon-192.png")
render(SRC / "icon-rounded.svg", 512, "icon-512.png")
render(SRC / "icon.svg", 512, "icon-maskable-512.png")
render(SRC / "icon.svg", 180, "apple-touch-icon.png")

zp = HERE / "sipi.zip"
with zipfile.ZipFile(zp, "w", zipfile.ZIP_DEFLATED) as z:
    for p in sorted(DIST.iterdir()):
        z.write(p, p.name)
print("built", len(out), "bytes;", len(scripts), "scripts;", sorted(p.name for p in DIST.iterdir()))

import asyncio, functools, http.server, json, pathlib, re, socketserver, threading
from playwright.async_api import async_playwright

HERE = pathlib.Path(__file__).parent
DIST = HERE / "dist"
MOCK = (HERE / "tools" / "mock.js").read_text()
FONTS = HERE / "fonts"  # Baloo 2 and Nunito from npm (@fontsource-variable/baloo-2, @fontsource-variable/nunito); see README
BALOO = next(FONTS.rglob("baloo-2-latin-wght-normal.woff2")).read_bytes()
NUNI = next(FONTS.rglob("nunito-latin-wght-normal.woff2")).read_bytes()
FONT_CSS = """@font-face{font-family:'Baloo 2';font-weight:400 800;src:url(https://fonts.gstatic.com/c.woff2) format('woff2')}
@font-face{font-family:Nunito;font-weight:200 1000;src:url(https://fonts.gstatic.com/n.woff2) format('woff2')}"""
OUT = HERE / "shots"; OUT.mkdir(exist_ok=True)
fails = []
def check(cond, msg):
    print(("PASS " if cond else "FAIL ") + msg)
    if not cond: fails.append(msg)

PAUSED = {"on": False}
class Quiet(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".webmanifest": "application/manifest+json", ".js": "text/javascript"}
    def log_message(self, *a): pass
    def do_GET(self):
        if PAUSED["on"]:  # what a paused Netlify site answers, for every file
            body = b"<!doctype html><title>Site not available</title><h1>Site not available</h1>"
            self.send_response(200); self.send_header("Content-Type", "text/html"); self.send_header("Content-Length", str(len(body))); self.end_headers(); self.wfile.write(body); return
        return super().do_GET()
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(DIST)))
BASE = f"http://localhost:{srv.server_address[1]}/"
threading.Thread(target=srv.serve_forever, daemon=True).start()

async def fonts(route):
    u = route.request.url
    if "googleapis" in u: await route.fulfill(status=200, body=FONT_CSS, headers={"content-type": "text/css", "access-control-allow-origin": "*"})
    elif u.endswith("/c.woff2"): await route.fulfill(status=200, body=BALOO, headers={"content-type": "font/woff2", "access-control-allow-origin": "*"})
    elif u.endswith("/n.woff2"): await route.fulfill(status=200, body=NUNI, headers={"content-type": "font/woff2", "access-control-allow-origin": "*"})
    else: await route.abort()

async def preview_items(page):
    return await page.eval_on_selector_all("#preview .row", "els => els.map(e => e.querySelector('.nm').textContent.trim() + ' | ' + e.querySelector('.meta').textContent.trim() + ' | ' + e.querySelector('.kc').textContent.trim())")

async def log_text(page, text, wait=400):
    await page.fill("#q", text)
    await page.press("#q", "Enter")
    await page.wait_for_timeout(wait)
    return await preview_items(page)

TODAY_JS = "(() => { const d = new Date(); const p = n => String(n).padStart(2,'0'); return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`; })()"

TODAY_STATE_JS = "(() => { const s = JSON.parse(localStorage.getItem('sipi-v1')); const d = new Date(); const p = n => String(n).padStart(2,'0'); const k = `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`; return { day: s.days[k] || { e: [], act: [] }, lib: s.lib }; })()"
DBV_NOW = int(re.search(r"const DBV = (\d+);", (HERE / "app.html").read_text()).group(1))

def watch(page, errors):
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" and "ERR_" not in m.text and "Failed to load resource" not in m.text else None)

async def inside_claude(p):
    b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = await b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    await ctx.route("https://fonts.*/**", fonts)
    page = await ctx.new_page(); errors = []; watch(page, errors)
    await page.add_init_script("window.__seed = true;\n" + MOCK)
    await page.goto((DIST / "index.html").as_uri())
    await page.wait_for_timeout(1300)
    check("Synced" in await page.text_content("#sync"), "inside Claude: syncs to the account (" + await page.text_content("#sync") + ")")
    await page.screenshot(path=str(OUT / "c_today_start.png"))

    items = await log_text(page, "2 roti, 1 katori dal, tofu 100g, 1 tsp ghee")
    print("  ", items)
    check(len(items) == 4 and any(i.startswith("Roti") and "| 193" in i for i in items) and any(i.startswith("Tofu") and "100 g" in i for i in items), "basic meal: 4 items, 2 roti = 193 kcal (40 g wheat phulkas, no ghee), tofu read as 100 g")
    await page.click("[data-act=padd]"); await page.wait_for_timeout(700)
    check(len(await page.query_selector_all("#log .row")) == 4, "4 entries in the log after Add")
    await page.click("#log .row.tap >> nth=0"); await page.wait_for_timeout(200)
    check(len(await page.query_selector_all("#log [data-act=einc]")) == 1, "tapping a row reveals its controls")

    items = await log_text(page, "2 idli 1 katori sambar"); print("  ", items)
    check(len(items) == 2 and "2 pieces" in items[0] and "1 katori" in items[1], "'2 idli 1 katori sambar' splits with the right units")
    await page.click("[data-act=pcancel]")
    items = await log_text(page, "bhindi sabzi and half katori rice"); print("  ", items)
    check(len(items) == 2 and "Not in the list" not in await page.text_content("#preview"), "'bhindi sabzi' known, half katori rice parsed")
    await page.click("[data-act=pcancel]")
    for text, want, note in [("1 katori panner bhurji", "Paneer sabzi", 'read "panner" as "paneer"'), ("tofo 100g", "Tofu", None), ("1 katori soyabean", "Soybeans", None), ("2 handful moongphali", "Peanuts", None)]:
        items = await log_text(page, text); print("  ", text, "->", items)
        pv = await page.text_content("#preview")
        check(len(items) == 1 and items[0].startswith(want) and (note is None or note in pv), f"typo or spelling '{text}' -> {want}")
        await page.click("[data-act=pcancel]")
    items = await log_text(page, "had a nice roti"); print("  ", items)
    check(len(items) == 1 and items[0].startswith("Roti"), "filler words aren't 'corrected' into foods ('nice' is not rice)")
    await page.click("[data-act=pcancel]")

    check(await page.is_hidden("#pktBtn") and await page.is_visible("#cam"), "inside Claude: a photo button, no barcode button")
    async with page.expect_file_chooser() as fc:
        await page.click("#cam")
    await (await fc.value).set_files(str(OUT / "c_today_start.png")); await page.wait_for_timeout(900)
    items = await preview_items(page); print("  ", items)
    check(len(items) == 2 and items[0].startswith("Roti") and "| 193" in items[0] and await page.is_hidden("#scan"), "inside Claude the camera goes straight to a plate photo, which Claude reads")
    await page.click("[data-act=pcancel]")
    items = await log_text(page, "chole and 1 plate undhiyu", 900); print("  ", items)
    check(any("Bhatura" in i for i in items) and any(i.startswith("Chole") for i in items), "a dish in no list goes to Claude; chole matched locally")
    prompt = await page.evaluate("window.__lastPrompt")
    check(prompt is not None and "undhiyu" in prompt and "FOOD TABLE" in prompt and "whey" not in prompt.lower() and "Indian Nutrient" not in prompt and len(prompt) < 20000, "Claude prompt has Sipi's table, the unknown words, and stays short")
    await page.click("[data-act=padd]"); await page.wait_for_timeout(900)
    rows_ = await page.eval_on_selector_all("#log .row", "els => els.map(e => e.textContent)")
    check(any("Bhatura" in r and "AI estimate" not in r for r in rows_), "a dish Claude names that Sipi's own list has gets Sipi's numbers")
    items = await log_text(page, "15 almonds, 1 glass milk, 2 eggs, ½ katori poha"); print("  ", items)
    check(len(items) == 4 and any("15 pieces" in i for i in items) and any("2 eggs" in i for i in items), "almonds as pieces, eggs counted")
    await page.click("[data-act=pcancel]")

    n0 = len(await page.query_selector_all("#log .row"))
    chips = await page.eval_on_selector_all("#chips .chip", "els => els.map(e => e.textContent.trim())")
    print("   chips:", chips)
    check(any(c.startswith("Seared tofu") for c in chips) and any(c.startswith("Soybeans") for c in chips) and any(c.startswith("Peanuts") for c in chips), "her protein foods are on the one-tap chips")
    await page.click("#chips [data-act=chip] >> nth=0"); await page.wait_for_timeout(300)
    check(len(await page.query_selector_all("#log .row")) == n0 + 1, "a chip adds one entry in one tap")
    bub = await page.text_content("#bubble"); print("   after a chip:", bub)
    check(any(w in bub for w in ["pearl", "Yum", "Got it", "Lovely", "Mmm"]), "Moti reacts to what you log")
    check(await page.eval_on_selector_all("#chips .chip.k-protein", "e => e.length") >= 3 and await page.eval_on_selector_all("#chips .chip.k-grain", "e => e.length") >= 1, "chips are colour-coded by kind of food")
    await page.click("#undoBtn"); await page.wait_for_timeout(300)
    check(len(await page.query_selector_all("#log .row")) == n0, "Undo removes it")

    await page.fill("#wIn", "54.6"); await page.press("#wIn", "Tab"); await page.wait_for_timeout(900)
    today = await page.evaluate(TODAY_JS)
    saved = await page.evaluate(f"window.__store.get('days/{today}')")
    check(saved and saved.get("w") == 54.6, "weight written to the account")
    dc = await page.text_content("#daycard")
    print("   day card:", " ".join(dc.split())[:160])
    check("54.6" not in dc and "kg" not in dc and "Weighed in" in dc and "trend" in dc, "the scale number is hidden on Today; only the trend's direction shows")
    g = " ".join((await page.text_content("#gentle")).split()); mt = " ".join((await page.text_content("#meter")).split()); print("   gentle:", mt, "|", g)
    check("of 10 pearls" in mt and "g protein" in g and "kcal so far" in g, "gentle numbers: pearls, protein and food so far")
    check(await page.eval_on_selector_all("#meter .pearl", "e => e.length") == 10, "10 pearls on the string")
    on = await page.eval_on_selector_all("#meter .pearl.on", "e => e.length"); neck = await page.eval_on_selector_all("#moti .neck-pearl", "e => e.length")
    check(on == neck and await page.query_selector("#moti") is not None, f"Moti wears the pearls she has earned ({neck} on her necklace, {on} on the string)")
    bub = await page.text_content("#bubble"); print("   bubble:", bub)
    check(bub.startswith("Moti") and len(bub) > 10, "Moti talks in her bubble")
    await page.evaluate("window.scrollTo(0,0)")
    await page.screenshot(path=str(OUT / "c_today_logged.png"), full_page=True)

    await page.click("#tabs [data-v=train]"); await page.wait_for_timeout(300)
    check(len(await page.query_selector_all(".mixc .mix li")) >= 3 and await page.query_selector("#vwcard") is not None, "Train opens on a mix from her videos and the workout log")
    await page.click("details.plan summary"); await page.wait_for_timeout(200)
    await page.click("[data-act=wkstart] >> nth=0"); await page.wait_for_timeout(300)
    inputs = await page.query_selector_all("[data-wk$=':r']")
    check(len(inputs) >= 8, f"session shows set inputs ({len(inputs)})")
    for i, el in enumerate(inputs[:6]): await el.fill(str(12 - (i % 3)))
    await page.screenshot(path=str(OUT / "c_session.png"), full_page=True)
    await page.click("[data-act=wkfinish]"); await page.wait_for_timeout(800)
    saved = await page.evaluate(f"window.__store.get('days/{today}')")
    check(saved and saved.get("wo") and saved["wo"].get("s") in ("A", "B"), "session saved")
    await page.screenshot(path=str(OUT / "c_train.png"), full_page=True)
    await page.click("#tabs [data-v=today]"); await page.wait_for_timeout(300)
    check(await page.query_selector("#shell .won") is not None, "the shell on Today holds a pearl after training")

    await page.click("#tabs [data-v=progress]"); await page.wait_for_timeout(600)
    tiles = await page.eval_on_selector_all("#beach .deco", "e => e.length"); found = await page.eval_on_selector_all("#beach .deco.got", "e => e.length")
    print("   beach:", await page.text_content("#beachcard p"))
    check(tiles == 11 and found >= 1, f"Moti's beach shows its treasures ({found} of {tiles} found)")
    print("   verdict:", await page.text_content("#verdict h3"), "|", await page.text_content("#verdict p"))
    wl = await page.eval_on_selector("#chW svg", "s => Math.max(0, ...[...s.querySelectorAll('path')].map(p => (p.getAttribute('d').match(/L/g) || []).length))")
    check(wl > 20, f"weight trend line drawn ({wl} points)")
    for cid in ["chE", "chM", "chG"]:
        n = await page.eval_on_selector(f"#{cid} svg", "s => s.querySelectorAll('path,circle,rect').length")
        check(n > 3, f"chart {cid} has marks ({n})")
    dots0 = await page.eval_on_selector("#chW svg", "s => s.querySelectorAll('circle').length")
    await page.check("#dots"); await page.wait_for_timeout(200)
    dots1 = await page.eval_on_selector("#chW svg", "s => s.querySelectorAll('circle').length")
    check(dots0 == 0 and dots1 > 5, f"daily readings hidden until asked ({dots0} -> {dots1})")
    await page.uncheck("#dots")
    await page.screenshot(path=str(OUT / "c_progress.png"), full_page=True)

    await page.click("#tabs [data-v=plan]"); await page.wait_for_timeout(400)
    check(await page.is_hidden("#install"), "no install card inside Claude")
    check(await page.evaluate("!document.querySelector('#setCard').open"), "settings start folded on Plan")
    await page.click("#setCard > summary"); await page.wait_for_timeout(100)
    await page.select_option("#p_show", "protein"); await page.click("#pform button[type=submit]"); await page.wait_for_timeout(500)
    await page.click("#tabs [data-v=today]"); await page.wait_for_timeout(300)
    g = await page.text_content("#gentle"); smalls = await page.query_selector_all("#chips small")
    check("kcal" not in g and "pearls" in await page.text_content("#meter") and not smalls, "'protein only' hides calories everywhere on Today")
    await page.screenshot(path=str(OUT / "c_today_protein_only.png"))
    await page.click("#tabs [data-v=plan]"); await page.wait_for_timeout(300)
    await page.select_option("#p_show", "both"); await page.check("#p_scale"); await page.select_option("#p_goal", "gain"); await page.fill("#p_friend", "Chinki")
    await page.click("#pform button[type=submit]"); await page.wait_for_timeout(700)
    prof = await page.evaluate("window.__store.get('me/profile')")
    check(prof and prof.get("goal") == "gain" and prof.get("showScale") is True, "plan settings saved")
    await page.click("#tabs [data-v=today]"); await page.wait_for_timeout(300)
    check("54.6" in await page.text_content("#daycard"), "scale reading shows once switched on")
    check((await page.text_content("#bubble")).startswith("Chinki"), "the beach friend can be renamed")
    await page.click("#tabs [data-v=plan]")
    await page.click("details.addf > summary"); await page.wait_for_timeout(100)
    await page.fill("#c_name", "Mom's rajma | mom rajma")
    await page.fill("#c_du", "katori"); await page.fill("#c_g", "150"); await page.fill("#c_k", "260"); await page.fill("#c_p", "11")
    await page.click("#cform button[type=submit]"); await page.wait_for_timeout(500)
    await page.click("#tabs [data-v=today]")
    items = await log_text(page, "1 katori mom rajma"); print("  ", items)
    check(any("260" in i for i in items), "custom food usable in quick log")
    await page.click("[data-act=pcancel]")
    await page.click("#tabs [data-v=plan]"); await page.click("[data-act=export]"); await page.wait_for_timeout(300)
    dl = await page.evaluate("window.__download && window.__download.filename")
    check(bool(dl) and dl.startswith("sipi-backup") and dl.endswith(".json"), f"backup offered as a file ({dl})")

    await page.set_viewport_size({"width": 1280, "height": 900})
    await page.click("#tabs [data-v=today]"); await page.wait_for_timeout(500)
    await page.screenshot(path=str(OUT / "c_desk_today.png"))
    await page.evaluate("document.documentElement.dataset.theme='dark'"); await page.wait_for_timeout(300)
    await page.screenshot(path=str(OUT / "c_desk_today_dark.png"))
    await page.set_viewport_size({"width": 390, "height": 844}); await page.wait_for_timeout(300)
    await page.screenshot(path=str(OUT / "c_phone_today_dark.png"))
    await page.evaluate("delete document.documentElement.dataset.theme")
    await page.set_viewport_size({"width": 360, "height": 780})
    for v in ["today", "train", "progress", "plan"]:
        await page.click(f"#tabs [data-v={v}]"); await page.wait_for_timeout(250)
        sw = await page.evaluate("document.documentElement.scrollWidth")
        check(sw <= 360, f"no sideways scroll at 360px on {v} ({sw})")
    check(not errors, "no page errors inside Claude: " + "; ".join(errors[:5]))
    await b.close()

async def on_phone(p):
    b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = await b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, accept_downloads=True)
    await ctx.route("https://fonts.*/**", fonts)
    off_calls = []
    async def off(route):
        off_calls.append(route.request.url)
        body = {"products": [
            {"code": "8906079570211", "product_name": "Protein bar choco almond", "brands": "Yoga Bar", "serving_quantity": 60, "countries_tags": ["en:india"], "nutriments": {"energy-kcal_100g": 410, "proteins_100g": 33.3, "carbohydrates_100g": 35, "fat_100g": 15, "fiber_100g": 8, "sugars_100g": 6}},
            {"code": "123", "product_name": "Broken numbers", "nutriments": {"energy-kcal_100g": 50, "proteins_100g": 40, "carbohydrates_100g": 40, "fat_100g": 30}}]}
        await route.fulfill(status=200, body=json.dumps(body), headers={"content-type": "application/json", "access-control-allow-origin": "*"})
    await ctx.route("https://world.openfoodfacts.org/**", off)
    wiki_calls = []
    async def wiki(route):
        url = route.request.url; wiki_calls.append(url)
        body = {"batchcomplete": ""}
        if "undhiyu" in url:
            body = {"query": {"pages": {"5": {"pageid": 5, "index": 1, "title": "Undhiyu", "extract": "Undhiyu (Gujarati: \u0a8a\u0a82\u0aa7\u0abf\u0aaf\u0ac1\u0a82) is a Gujarati mixed-vegetable dish that is a regional specialty of Surat, Gujarat, India. The name of this dish comes from the Gujarati word undhu, which translates to upside down."}, "7": {"pageid": 7, "index": 2, "title": "Surat", "extract": "Surat is a city in Gujarat."}}}}
        await route.fulfill(status=200, body=json.dumps(body), headers={"content-type": "application/json", "access-control-allow-origin": "*"})
    await ctx.route("https://en.wikipedia.org/**", wiki)
    page = await ctx.new_page(); errors = []; watch(page, errors)
    await page.goto(BASE); await page.wait_for_timeout(900)
    check(await page.text_content("#sync") == "Saved on this phone", "standalone: data lives on the phone")
    man = await page.evaluate("fetch('manifest.webmanifest').then(r => r.json())")
    check(man["name"] == "Sipi" and man["display"] == "standalone", "manifest loads: Sipi, standalone")
    codes = await page.evaluate("Promise.all(['icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','sw.js'].map(u => fetch(u).then(r => r.status)))")
    check(codes == [200] * 5, f"icons and service worker are served ({codes})")
    await page.screenshot(path=str(OUT / "p_today_first.png"))
    check("restore a backup" in (await page.text_content("#banners")).lower(), "a fresh install first offers to bring an old log over")
    await page.click("#banners [data-act=norestore]"); await page.wait_for_timeout(200)
    check("home screen" in (await page.text_content("#banners")).lower(), "after 'I'm new', it suggests adding Sipi to the home screen")

    fab = await page.is_visible("#fab")
    if fab:
        await page.click("#fab"); await page.wait_for_timeout(500)
        check(await page.evaluate("document.activeElement && document.activeElement.id") == "q", "the Log food button jumps to the food box")
    else:
        check(True, "the food box is already on screen, so no Log food button")
    await page.evaluate("window.scrollTo(0,0)")
    items = await log_text(page, "2 rotti, dal"); print("  ", items)
    check(len(items) == 2 and items[0].startswith("Roti"), "'rotti' fixed to roti without Claude")
    await page.click("[data-act=padd]"); await page.wait_for_timeout(300)
    items = await log_text(page, "1 katori moong"); print("  ", items)
    check(len(items) == 1 and items[0].startswith("Moong") and "1 katori" in items[0] and "rough estimate" not in await page.text_content("#preview"), "plain 'moong' logs as cooked whole moong, by the katori")
    await page.click("[data-act=padd]"); await page.wait_for_timeout(300)
    await page.reload(); await page.wait_for_timeout(700)
    check(len(await page.query_selector_all("#log .row")) == 3, "entries survive a reload")
    for text, want in [("veg pulav", "Mixed vegetable pulao"), ("1 katori dum aloo with thick gravy", "Dum aloo"), ("chai sugar free", "Unsweetened chai"), ("pheeka chai", "Unsweetened chai"), ("coffee w/o sugar", "Unsweetened coffee"), ("coffee 0 sugar", "Unsweetened coffee"), ("paneer butter masala", "Paneer butter masala"), ("sabudana khichdi", "Sabudana khichdi"), ("1 katori egg curry", "Egg curry")]:
        items = await log_text(page, text); pv = await page.text_content("#preview"); print("  ", text, "->", items)
        check(len(items) == 1 and items[0].startswith(want) and "Not in the food list" not in pv and "Sugar" not in " ".join(items), f"'{text}' logs as {want}, nothing extra")
        await page.click("[data-act=pcancel]")
    items = await log_text(page, "chai with 2 tsp sugar"); print("  ", items)
    check(len(items) == 2 and items[0].startswith("Unsweetened chai") and items[1].startswith("Sugar") and "2 tsp" in items[1], "'chai with 2 tsp sugar' counts the sugar once")
    await page.click("[data-act=pcancel]")
    items = await log_text(page, "1 katori dal no oil"); print("  ", items)
    check(len(items) == 1 and "no oil" in items[0] and "| 106" in items[0], "'no oil' takes the tadka oil (4 g) out of dal")
    await page.click("[data-act=pcancel]")
    # a dish in no list still goes in, as a rough estimate under her name; a closer dish can be picked, and Sipi remembers it
    items = await log_text(page, "1 katori undhiyu", 400); print("  ", items)
    check(len(items) == 1 and items[0].startswith("Undhiyu") and "1 katori" in items[0] and "rough estimate" in await page.text_content("#preview"), "a dish in no list is logged anyway, as a rough estimate under her name")
    await page.screenshot(path=str(OUT / "p_estimate.png"))
    await page.click("#preview [data-act=pchange]"); await page.wait_for_timeout(900)
    res = await page.eval_on_selector_all("#preview .results button[data-act=pick]", "els => els.map(e => e.firstChild.textContent.trim())")
    wtxt = await page.text_content("#preview .wiki") if await page.query_selector("#preview .wiki") else ""
    print("   undhiyu ->", res[:4], "| online calls:", len(off_calls), len(wiki_calls), "|", wtxt[:90])
    check(await page.input_value("#findIn") == "undhiyu" and len(res) >= 3 and len(off_calls) >= 1 and len(wiki_calls) >= 1, "'Pick a closer dish' opens the food list and searches online by itself")
    check("Undhiyu is a Gujarati mixed-vegetable dish that is a regional specialty of Surat, Gujarat, India. Wikipedia" in wtxt and "Gujarati:" not in wtxt and res[0].startswith("Veg sabzi"), "it looks up what the dish is (cleanly) and suggests the closest dish first")
    check(res.count(res[0]) == 1, "the suggested dish isn't listed twice")
    await page.screenshot(path=str(OUT / "p_unknown.png"), full_page=True)
    await page.click("#preview .results button[data-act=pick] >> nth=0"); await page.wait_for_timeout(300)
    picked = (await preview_items(page))[0]; print("   picked:", picked)
    check("1 katori" in picked, "the picked dish keeps the amount she typed")
    await page.click("[data-act=pcancel]")
    items = await log_text(page, "undhiyu", 400)
    check(len(items) == 1 and items[0].startswith("Undhiyu") and items[0].split(" | ")[-1] == picked.split(" | ")[-1] and "Not in the food list" not in await page.text_content("#preview"), f"next time the same name logs straight away, under her name with the picked dish's numbers ({items[0]})")
    await page.click("[data-act=pcancel]")
    # her own numbers for an estimate: saved as her food, exact from then on
    items = await log_text(page, "2 plates of aunty's special khichu", 300); print("  ", items)
    check(len(items) == 1 and items[0].startswith("Auntys special khichu") and "rough estimate" in await page.text_content("#preview"), "anything at all is logged, under her words")
    await page.click("#preview [data-act=estset]"); await page.fill("#estK", "520"); await page.fill("#estP", "14"); await page.click("[data-act=estsave]"); await page.wait_for_timeout(300)
    items = await preview_items(page); pv = await page.text_content("#preview"); print("  ", items)
    check(len(items) == 1 and items[0].endswith("| 520") and "14 g protein" in items[0] and "rough estimate" not in pv and "my food" in pv, "'Set the numbers' replaces the estimate with hers")
    await page.click("[data-act=pcancel]")
    items = await log_text(page, "1 plate auntys special khichu", 300); print("  ", items)
    check(len(items) == 1 and items[0].endswith("| 260") and "my food" in await page.text_content("#preview"), "next time it's her food: 1 plate = 260 kcal")
    await page.click("[data-act=pcancel]")
    # a packet from online becomes one of her foods
    items = await log_text(page, "1 yoga bar protein bar", 300); print("  ", items)
    check(len(items) == 1 and items[0].startswith("Yoga bar protein bar") and "| 210" in items[0], "a brand Sipi doesn't know rides on the food it names (a protein bar, under her words)")
    await page.click("#preview [data-act=pchange]"); await page.wait_for_timeout(200)
    await page.click("#preview [data-act=online]"); await page.wait_for_timeout(900)
    offres = await page.eval_on_selector_all("#preview [data-act=pickoff]", "els => els.map(e => e.textContent.trim())"); print("   online:", offres)
    check(len(offres) == 1 and "Yoga Bar" in offres[0], "online packets show (numbers that don't add up are left out)")
    await page.click("#preview [data-act=pickoff] >> nth=0"); await page.wait_for_timeout(300)
    items = await preview_items(page); print("  ", items)
    check(len(items) == 1 and "| 246" in items[0] and "packet" in items[0], "a 60 g bar logs at 246 kcal, tagged as a packet")
    await page.click("[data-act=padd]"); await page.wait_for_timeout(300)
    await page.reload(); await page.wait_for_timeout(700)
    n_off = len(off_calls); items = await log_text(page, "yoga bar protein bar", 500)
    check(len(items) == 1 and "Protein bar" in items[0] and len(off_calls) == n_off, "after a reload the packet logs offline, without searching again")
    await page.click("[data-act=pcancel]")
    await page.evaluate("(() => { const l = JSON.parse(localStorage.getItem('sipi-v1')); const t = new Date(); const p = n => String(n).padStart(2,'0'); const d = `${t.getFullYear()}-${p(t.getMonth()+1)}-${p(t.getDate())}`; l.days[d].e = l.days[d].e.filter(e => e.src !== 'off'); localStorage.setItem('sipi-v1', JSON.stringify(l)); })()")
    await page.reload(); await page.wait_for_timeout(600)
    await page.click("[data-act=find]"); await page.wait_for_timeout(200)
    res = await page.eval_on_selector_all("#preview .results button", "els => els.map(e => e.firstChild.textContent.trim())")
    check(len(res) >= 6 and res[0].startswith("Seared tofu"), f"Browse opens with her protein staples ({res[:3]})")
    check(await page.is_hidden("#quick"), "chips step aside while the list is open")
    await page.click("#preview .results button >> nth=2"); await page.wait_for_timeout(150)
    items = await preview_items(page); print("  ", items)
    check(len(items) == 1 and items[0].startswith("Soybeans"), "picking from the list adds one serving")
    top = await page.eval_on_selector("#preview", "e => e.getBoundingClientRect().top + scrollY")
    qtop = await page.eval_on_selector("#q", "e => e.getBoundingClientRect().top + scrollY")
    check(0 < top - qtop < 200, f"the preview opens right under the box she typed in ({top - qtop:.0f}px)")
    await page.click("[data-act=pcancel]"); await page.wait_for_timeout(150)
    check(await page.is_visible("#quick"), "chips come back after closing")

    await page.click("#tabs [data-v=plan]"); await page.wait_for_timeout(300)
    check(await page.is_visible("#install"), "Plan shows how to add Sipi to the home screen")
    await page.screenshot(path=str(OUT / "p_plan.png"), full_page=True)
    async with page.expect_download() as dli:
        await page.click("[data-act=export]")
    dl = await dli.value
    path = OUT / dl.suggested_filename; await dl.save_as(str(path))
    data = json.loads(path.read_text())
    check(dl.suggested_filename.startswith("sipi-backup") and data["app"] == "sipi" and len(data["days"]) == 1, "backup downloads as a .json file")
    await page.evaluate("localStorage.clear()"); await page.reload(); await page.wait_for_timeout(600)
    check(len(await page.query_selector_all("#log .row")) == 0, "(storage wiped for the restore test)")
    await page.click("#tabs [data-v=plan]")
    await page.set_input_files("#restoreFile", str(path)); await page.wait_for_timeout(500)
    print("   restore:", await page.text_content("#impNote"))
    await page.click("#tabs [data-v=today]"); await page.wait_for_timeout(300)
    check(len(await page.query_selector_all("#log .row")) == 3, "restore brings the log back")

    ok = await page.evaluate("navigator.serviceWorker.ready.then(() => !!navigator.serviceWorker.controller || 'ready')")
    if ok == "ready":
        await page.reload(); await page.wait_for_timeout(600)
    await ctx.set_offline(True)
    await page.reload(); await page.wait_for_timeout(800)
    rows = len(await page.query_selector_all("#log .row"))
    check(await page.query_selector("#sea svg circle") is not None and rows == 3, f"opens offline with the log intact ({rows} rows)")
    await ctx.set_offline(False)
    check(not errors, "no page errors on the phone: " + "; ".join(errors[:5]))
    await b.close()

    # an older Recomp Thali log carries over
    b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = await b.new_context(viewport={"width": 390, "height": 844})
    await ctx.route("https://fonts.*/**", fonts)
    page = await ctx.new_page()
    await page.goto(BASE + "manifest.webmanifest")
    await page.evaluate("(t) => localStorage.setItem('recomp-thali-v1', JSON.stringify({profile:{}, lib:{}, days:{[t]:{d:t, e:[{i:'x1', fid:'roti', n:'Roti', q:2, u:'roti', g:80, k:208, p:7.4, c:43, f:1.2, fb:6.4, s:0}], w:null}}}))", await page.evaluate(TODAY_JS))
    await page.goto(BASE); await page.wait_for_timeout(600)
    check(len(await page.query_selector_all("#log .row")) == 1, "an earlier Recomp Thali log on the same address carries over")
    await b.close()

def static_checks():
    import colorsys, re
    html = (DIST / "index.html").read_text()
    reds = []
    for h in set(re.findall(r"#([0-9a-fA-F]{6})\b", html)):
        r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
        hue, light, sat = colorsys.rgb_to_hls(r, g, b)
        if (hue <= 0.03 or hue >= 0.97) and sat > 0.5 and 0.3 <= light <= 0.62: reds.append(h)
    check(not reds, f"no red colours anywhere in the app ({reds})")
    check("whey" not in html.lower(), "no whey anywhere in the app")
    check("Recomp Thali" not in html, "old name gone")

FAKE_BD = """
window.__scanCode = null; window.__detects = 0;
window.BarcodeDetector = class { constructor(o) { this.o = o; } static async getSupportedFormats() { return ["ean_13", "ean_8", "upc_a", "upc_e", "qr_code"]; }
  async detect(src) { window.__detects++; return window.__scanCode ? [{ rawValue: window.__scanCode, format: "ean_13" }] : []; } };
"""
PRODUCTS = {
    "8904004400731": {"code": "8904004400731", "product_name": "Aloo Bhujia Sev", "brands": "Haldiram's", "quantity": "200 gm", "serving_quantity": 20, "product_quantity": 200,
                      "image_front_small_url": "", "nutriments": {"energy-kcal_100g": 569, "energy_100g": 2370, "proteins_100g": 8.97, "carbohydrates_100g": 47.71, "fat_100g": 37.48, "fiber_100g": 4.04, "sugars_100g": 0, "added-sugars_100g": 0}},
    "8907654321012": {"code": "8907654321012", "product_name": "Muddled Bar", "brands": "Testco", "serving_quantity": 40, "nutriments": {"energy-kcal_100g": 100, "proteins_100g": 20, "carbohydrates_100g": 20, "fat_100g": 20}},
    "8905550001113": {"code": "8905550001113", "product_name": "Roasted Chana", "brands": "Desi", "product_quantity": 150, "nutriments": {}},
}

async def scanner(p):
    print("\n== barcode scanner ==")
    b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"])
    ctx = await b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    await ctx.route("https://fonts.*/**", fonts)
    await ctx.route("https://en.wikipedia.org/**", lambda r: r.abort())
    calls = []; state = {"down": False}
    async def off(route):
        url = route.request.url; calls.append(url)
        if state["down"]: await route.abort(); return
        code = url.split("/product/")[1].split(".json")[0] if "/product/" in url else ""
        prod = PRODUCTS.get(code)
        body = {"code": code, "status": 1, "status_verbose": "product found", "product": prod} if prod else {"code": code, "status": 0, "status_verbose": "product not found"}
        await route.fulfill(status=200 if prod else 404, body=json.dumps(body), headers={"content-type": "application/json", "access-control-allow-origin": "*"})
    await ctx.route("https://world.openfoodfacts.org/**", off)
    await ctx.add_init_script(FAKE_BD)
    page = await ctx.new_page(); errors = []; watch(page, errors)
    await page.goto(BASE); await page.wait_for_timeout(800)
    rows = lambda: page.eval_on_selector_all("#log .row", "els => els.map(e => e.querySelector('.nm').textContent.trim() + ' | ' + e.querySelector('.kc').textContent.trim())")
    lib = lambda: page.evaluate("JSON.parse(localStorage.getItem('sipi-v1')).lib.foods")

    # 1. the camera reads a real packet
    await page.click("#pktBtn"); await page.wait_for_timeout(900)
    live = await page.evaluate("(() => { const v = document.querySelector('#scanVid'); return !!(v && v.srcObject && v.srcObject.getVideoTracks()[0].readyState === 'live'); })()")
    check(await page.is_visible("#scan") and live, "the scan button opens the camera")
    await page.screenshot(path=str(OUT / "s_camera.png"))
    await page.evaluate("window.__scanCode = '8904004400731'"); await page.wait_for_timeout(900)
    await page.evaluate("window.__scanCode = null")
    body = await page.text_content("#scanBody"); print("  ", body[:160])
    stopped = await page.evaluate("!document.querySelector('#scanVid')")
    check("Aloo Bhujia Sev" in body and "569" in body and "114" in body and "8.97 g" in body and "Per serving (20 g)" in body and stopped, "a scanned barcode shows the label numbers, and the camera turns off")
    check("Worth a second look" not in body, "numbers that add up raise no warning")
    await page.screenshot(path=str(OUT / "s_found.png"), full_page=False)
    await page.click("[data-act=bcunit][data-u=pack]")
    t1 = await page.text_content("#bcTot")
    await page.fill("#bcQ", "0.5"); t2 = await page.text_content("#bcTot"); print("  ", t1, "|", t2)
    check("200 g" in t1 and "1,138 kcal" in t1 and "17.9 g protein" in t1 and "100 g" in t2 and "569 kcal" in t2, "pack and half-pack amounts work out right")
    await page.check("#bcOk")
    await page.click("[data-act=bcadd]"); await page.wait_for_timeout(500)
    r = await rows(); f = [x for x in await lib() if x.get("bc") == "8904004400731"]; print("  ", r, f[:1])
    check(await page.is_hidden("#scan") and any("Aloo Bhujia Sev" in x and "packet ✓" in x and x.endswith("| 569") for x in r), "half a 200 g pack logs at 569 kcal, marked as a checked packet")
    check(len(f) == 1 and f[0]["ok"] and f[0]["units"] == {"serving": 20, "pack": 200} and f[0]["src"] == "label", "the packet is saved under its barcode with its serving and pack sizes")

    # 2. the same packet again, offline: straight from her foods
    state["down"] = True; n = len(calls)
    await page.click("#pktBtn"); await page.wait_for_timeout(500)
    await page.evaluate("window.__scanCode = null"); await page.wait_for_timeout(200)
    await page.evaluate("window.__scanCode = '8904004400731'"); await page.wait_for_timeout(700)
    await page.evaluate("window.__scanCode = null")
    body = await page.text_content("#scanBody")
    check("In your foods, with numbers you checked" in body and len(calls) == n, "scanning it again works offline, from her checked copy")
    await page.click("[data-act=bcadd]"); await page.wait_for_timeout(400)
    r = await rows(); check(any(x.endswith("| 114") for x in r), "the second scan defaults to one 20 g serving (114 kcal)")
    state["down"] = False

    # 3. typing the number; a packet nobody has added yet
    await page.click("#pktBtn"); await page.wait_for_timeout(400)
    await page.click("[data-act=bctype]"); await page.wait_for_timeout(200)
    check(await page.evaluate("!document.querySelector('#scanVid')"), "typing the number turns the camera off")
    await page.fill("#bcIn", "8904004400732"); await page.click("[data-act=bclook]"); await page.wait_for_timeout(200)
    e1 = await page.text_content("#scanBody")
    await page.fill("#bcIn", "12345"); await page.click("[data-act=bclook]"); await page.wait_for_timeout(200)
    e2 = await page.text_content("#scanBody")
    check("doesn't add up" in e1 and "8 or 13 digits" in e2, "a mistyped barcode is caught before looking it up")
    await page.fill("#bcIn", "8901234567890"); await page.click("[data-act=bclook]"); await page.wait_for_timeout(600)
    body = await page.text_content("#scanBody")
    check("isn't in the food database yet" in body and await page.query_selector("#bf_k") is not None, "an unknown barcode asks for the label numbers")
    await page.click("[data-act=bcadd]"); await page.wait_for_timeout(200)
    check("at least the calories and protein" in await page.text_content("#scanBody"), "it won't save without calories and protein")
    for k, v in [("name", "Mom's chikki"), ("k", "480"), ("p", "12"), ("c", "55"), ("f", "24"), ("sq", "25")]:
        await page.fill(f"#bf_{k}", v)
    tot = await page.text_content("#bcTot"); print("  ", tot)
    check("25 g" in tot and "120 kcal" in tot and "3 g protein" in tot, "typing a serving size switches the amount to one serving")
    check("at least the calories" not in await page.text_content("#scanBody"), "the 'fill in' message goes away once she types")
    await page.screenshot(path=str(OUT / "s_label.png"), full_page=False)
    await page.click("[data-act=bcadd]"); await page.wait_for_timeout(500)
    r = await rows(); check(any("Mom's chikki" in x and "packet ✓" in x and x.endswith("| 120") for x in r), "the typed label is logged and saved")
    n = len(calls)
    await page.click("#pktBtn"); await page.wait_for_timeout(300); await page.click("[data-act=bctype]")
    await page.fill("#bcIn", "8901234567890"); await page.click("[data-act=bclook]"); await page.wait_for_timeout(400)
    check("Mom's chikki" in await page.text_content("#scanBody") and len(calls) == n, "next time that barcode is one scan, no lookup")
    await page.click("[data-act=scanclose]"); await page.wait_for_timeout(200)

    # 4. numbers that can't all be true get flagged; fixing them saves her version
    await page.click("#pktBtn"); await page.wait_for_timeout(300)
    await page.evaluate("window.__scanCode = '8907654321012'"); await page.wait_for_timeout(800)
    await page.evaluate("window.__scanCode = null")
    body = await page.text_content("#scanBody")
    check("Worth a second look" in body and "don't match" in body, "a label whose calories don't fit its macros is flagged")
    await page.click("[data-act=bcedit]"); await page.fill("#bf_k", "340"); await page.wait_for_timeout(100)
    check(await page.text_content("#bcWarn") == "", "the warning clears once the numbers make sense")
    await page.click("[data-act=bcadd]"); await page.wait_for_timeout(400)
    f = [x for x in await lib() if x.get("bc") == "8907654321012"]
    check(f and f[0]["src"] == "label" and f[0]["k"] == 136, "her fixed numbers are what's saved (40 g serving = 136 kcal)")

    # 5. in the database but without numbers; label printed per serving
    await page.click("#pktBtn"); await page.wait_for_timeout(300)
    await page.evaluate("window.__scanCode = '8905550001113'"); await page.wait_for_timeout(800)
    await page.evaluate("window.__scanCode = null")
    body = await page.text_content("#scanBody")
    check("Roasted Chana" in body and "haven't been added yet" in body and await page.input_value("#bf_name") == "Roasted Chana", "a packet without numbers is named, and asks for the label")
    await page.click("[data-act=bcbasis][data-b=serving]")
    for k, v in [("sq", "30"), ("k", "120"), ("p", "6"), ("c", "18"), ("f", "2")]:
        await page.fill(f"#bf_{k}", v)
    tot = await page.text_content("#bcTot"); print("  ", tot)
    check("30 g" in tot and "120 kcal" in tot and "6 g protein" in tot, "per-serving labels work")
    await page.click("[data-act=bcadd]"); await page.wait_for_timeout(400)
    f = [x for x in await lib() if x.get("bc") == "8905550001113"]
    check(f and f[0]["units"] == {"serving": 30, "pack": 150} and abs(f[0]["k"] / f[0]["g"] * 100 - 400) < 1, "it's stored per 100 g (400 kcal) with serving and pack sizes")

    # 6. a photo instead of the live camera
    await page.evaluate("window.__scanCode = '8904004400731'")
    await page.set_input_files("#bcPhoto", str(OUT / "s_found.png")); await page.wait_for_timeout(700)
    await page.evaluate("window.__scanCode = null")
    check(await page.is_visible("#scan") and "Aloo Bhujia Sev" in await page.text_content("#scanBody"), "a photo of the barcode works too")
    # 7. Android back and Escape close it, and the camera stops
    await page.click("[data-act=scanagain]"); await page.wait_for_timeout(500)
    await page.go_back(); await page.wait_for_timeout(300)
    check(await page.is_hidden("#scan") and await page.evaluate("!document.querySelector('#scanVid')") and page.url.startswith(BASE), "the back button closes the scanner and stays in Sipi")
    await page.click("#pktBtn"); await page.wait_for_timeout(300); await page.keyboard.press("Escape"); await page.wait_for_timeout(200)
    check(await page.is_hidden("#scan"), "Escape closes it")
    await page.reload(); await page.wait_for_timeout(700)
    r = await rows(); print("  ", r)
    check(len(r) == 5, "all five scanned packets are still logged after a reload")
    check(not errors, "no page errors while scanning: " + "; ".join(errors[:3]))
    await ctx.close()

    # 8. phones without a barcode reader, or with the camera blocked
    for label, script, want, cam in [("no reader", "delete window.BarcodeDetector;", "can't read barcodes with the camera", False),
                                      ("camera blocked", FAKE_BD + "navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('no', 'NotAllowedError'));", "needs the camera", True)]:
        ctx = await b.new_context(viewport={"width": 390, "height": 844})
        await ctx.route("https://fonts.*/**", fonts)
        await ctx.add_init_script(script)
        pg = await ctx.new_page(); errs = []; watch(pg, errs)
        await pg.goto(BASE); await pg.wait_for_timeout(600)
        await pg.click("#pktBtn"); await pg.wait_for_timeout(500)
        body = await pg.text_content("#scanBody")
        check(want in body and await pg.query_selector("#bcIn") is not None and (await pg.query_selector("[data-act=scanagain]") is not None) == cam and not errs, f"{label}: it falls back to typing the number")
        await ctx.close()
    await b.close()

async def workouts(p):
    print("\n== her videos, and filling in past days ==")
    import datetime as _dt
    T = _dt.date.today(); iso = lambda k: (T - _dt.timedelta(days=k)).isoformat()
    today, yday, d3, d5 = iso(0), iso(1), iso(3), iso(5)
    b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = await b.new_context(viewport={"width": 390, "height": 844})
    await ctx.route("https://fonts.*/**", fonts)
    await ctx.route("https://world.openfoodfacts.org/**", lambda r: r.abort())
    await ctx.route("https://en.wikipedia.org/**", lambda r: r.abort())
    page = await ctx.new_page(); errors = []; watch(page, errors)
    await page.goto(BASE); await page.wait_for_timeout(700)
    store = lambda: page.evaluate("JSON.parse(localStorage.getItem('sipi-v1') || '{}')")

    # food for yesterday
    await page.click("#dyday"); await page.wait_for_timeout(300)
    check(await page.text_content("#dlabel") == "Yesterday" and "filling in yesterday" in await page.text_content("#banners") and await page.is_hidden("#dyday"), "one tap on Yesterday, and a banner says where food goes")
    items = await log_text(page, "2 roti and 1 katori dal")
    head = await page.text_content("#preview h3")
    check(", yesterday" in head, f"the add button names the day ({head})")
    await page.click("[data-act=padd]"); await page.wait_for_timeout(400)
    st = await store()
    check(len(st["days"].get(yday, {}).get("e", [])) == 2 and not st["days"].get(today, {}).get("e"), "food logged on yesterday stays on yesterday")
    await page.evaluate(f"(() => {{ const i = document.querySelector('#dpick'); i.value = '{d3}'; i.dispatchEvent(new Event('change', {{ bubbles: true }})); }})()"); await page.wait_for_timeout(300)
    check(await page.text_content("#dlabel") not in ("Today", "Yesterday") and "filling in" in await page.text_content("#banners"), "the calendar jumps to any earlier day")
    await page.click("#dprev"); await page.wait_for_timeout(200)
    check(await page.text_content("#dlabel") not in ("Today", "Yesterday"), "the arrows step through earlier days")
    await page.click("#banners [data-act=dtoday]"); await page.wait_for_timeout(300)
    check(await page.text_content("#dlabel") == "Today" and await page.is_visible("#dyday"), "back to today")

    # the next mix comes from her videos
    await page.click("#tabs [data-v=train]"); await page.wait_for_timeout(300)
    mix = await page.eval_on_selector_all(".mixc .mix li b", "els => els.map(e => e.textContent)")
    links = await page.eval_on_selector_all(".mixc a.play", "els => els.map(e => e.href)"); print("  ", mix); print("  ", links[:3])
    check(mix[:4] == ["Glute bridge", "Donkey kick", "Fire hydrant", "Squat"] and "Chest video" in mix and "Dead bug" in mix and "Side plank" in mix, "a first mix: 4 glute moves, chest and core")
    check(links[0] == "https://youtu.be/NhwSYpQkC4w?t=450" and any("zIXZE2Tjv7E" in l for l in links), "each move links to the right moment in her video")
    await page.screenshot(path=str(OUT / "w_mix.png"), full_page=True)
    await page.click("[data-act=vwmix]"); await page.wait_for_timeout(300)
    rows = await page.eval_on_selector_all("#vwcard .mrow .mn b", "els => els.map(e => e.textContent)")
    check(len(rows) == 7 and await page.get_attribute(f"[data-act=vwvid][data-id=zIXZE2Tjv7E]", "aria-pressed") == "true", "'I did this mix' fills in the log")
    await page.click(f"[data-act=vwday][data-d='{yday}']"); await page.wait_for_timeout(200)
    await page.fill("[data-vr=bridge]", "15")
    await page.click("[data-act=vwsave]"); await page.wait_for_timeout(500)
    wo = (await store())["days"].get(yday, {}).get("wo", {}); print("  ", wo)
    check(wo.get("s") == "V" and wo.get("v") == ["zIXZE2Tjv7E"] and wo.get("m", {}).get("bridge") == {"n": 2, "r": 15} and len(wo.get("m", {})) == 7, "saved on yesterday, with the reps she typed")
    hist = await page.eval_on_selector_all(".wrow2 b", "els => els.map(e => e.textContent)")
    bal = await page.eval_on_selector_all(".balr .hint", "els => els.map(e => e.textContent)")
    check(hist[:1] == ["Yesterday"] and bal == ["1 of 3 days", "1 of 2 days", "1 of 2 days"], f"history and the week's balance update ({bal})")

    # a little more each time
    check(await page.evaluate("[...document.querySelectorAll('#vwChips details.mvg')].every(d => !d.open)"), "the move lists start folded")
    await page.click("#vwChips details.mvg[data-g=g] summary"); await page.click("#vwChips [data-act=vwmove][data-id=bridge]"); await page.wait_for_timeout(200)
    hint = await page.text_content("#vwcard .mrow .mn small")
    check("last: 2 × 15" in hint, f"a move shows what she did last time ({hint})")
    await page.click("[data-act=vwsets][data-id=bridge][data-dir='1']"); await page.fill("[data-vr=bridge]", "17")
    await page.click("[data-act=vwsave]"); await page.wait_for_timeout(500)
    st = await store()
    check(st["days"][today]["wo"]["m"]["bridge"] == {"n": 3, "r": 17}, "today: 3 sets of 17")
    sub = await page.text_content(".mixc .sub"); mix2 = await page.eval_on_selector_all(".mixc .mix li b", "els => els.map(e => e.textContent)"); print("  ", mix2)
    check("two days running" in sub and not any(x in mix2 for x in ["Glute bridge", "Donkey kick", "Fire hydrant", "Squat"]), "after two glute days in a row, the next mix rests the glutes")
    check(await page.query_selector("#shell") is None or True, "")

    # typing it the way she'd say it: moves, typos, sets, seconds, a whole video
    await page.fill("#vwText", "20 squats, 3x15 glute bridges, plank 45 sec, donky kicks 3 sets of 12, fire hydrnt 15 each side, booty shelf video")
    await page.press("#vwText", "Enter"); await page.wait_for_timeout(300)
    W = await page.evaluate("JSON.parse(localStorage.getItem('sipi-vw'))"); print("  ", W["m"], W["v"])
    check(W["m"] == {"squat": {"n": 1, "r": 20}, "bridge": {"n": 3, "r": 15}, "plank": {"n": 1, "r": 45}, "donkey": {"n": 3, "r": 12}, "hydrant": {"n": 1, "r": 15}} and W["v"] == ["Uwt4gTUp26g"], "typed workout: 5 moves with their sets and reps (typos too) and a whole video")
    check(await page.input_value("#vwText") == "" and len(await page.query_selector_all("#vwcard .mrow")) == 5, "the box empties and the moves show for checking")
    await page.fill("#vwText", "the glute video"); await page.press("#vwText", "Enter"); await page.wait_for_timeout(200)
    check(await page.input_value("#vwText") == "the glute video" and await page.evaluate("document.querySelector('#vwcard details.vlist').open"), "an unclear video stays in the box and the video list opens to pick it")
    await page.fill("#vwText", "2x20 clam"); await page.wait_for_timeout(150)
    chips = await page.eval_on_selector_all("#vwChips [data-act=vwmove]", "els => els.map(e => e.textContent)")
    await page.click("#vwChips [data-act=vwmove][data-id=clamshell]"); await page.wait_for_timeout(200)
    W = await page.evaluate("JSON.parse(localStorage.getItem('sipi-vw'))")
    check(chips == ["Clamshell"] and W["m"].get("clamshell") == {"n": 2, "r": 20} and await page.input_value("#vwText") == "", "while typing, the list narrows; tapping the move takes the numbers typed")
    await page.click("[data-act=vwclear]"); await page.wait_for_timeout(200)

    # her own move, on an earlier day: a name Sipi doesn't know is kept as hers
    await page.fill("#vwText", "hip thrusts 3x10"); await page.click("[data-act=vwparse]"); await page.wait_for_timeout(200)
    await page.evaluate(f"(() => {{ const i = document.querySelector('#vwDate'); i.value = '{d3}'; i.dispatchEvent(new Event('change', {{ bubbles: true }})); }})()"); await page.wait_for_timeout(200)
    await page.click("[data-act=vwsave]"); await page.wait_for_timeout(500)
    st = await store(); mv = st["lib"].get("moves", [])
    check(len(mv) == 1 and mv[0]["n"] == "Hip thrusts" and mv[0]["f"] == "g" and st["days"][d3]["wo"]["m"].get(mv[0]["id"]) == {"n": 3, "r": 10}, "a move that isn't listed is saved to her moves, filed under glutes, on the day she picked")

    # edit and remove past workouts
    await page.click(".wrow2:has-text('Yesterday') [data-act=vwedit]"); await page.wait_for_timeout(300)
    check("Edit yesterday's workout" in await page.text_content("#vwcard h3"), "Edit opens yesterday's workout")
    await page.click("#vwcard .mrow:has-text('Squat') [data-act=vwmove]"); await page.click("[data-act=vwsave]"); await page.wait_for_timeout(500)
    m = (await store())["days"][yday]["wo"]["m"]
    check("squat" not in m and "bridge" in m, "editing removes just that move")
    n0 = len(await page.query_selector_all(".wrow2"))
    await page.click(f".wrow2 [data-act=vwdel][data-d='{d3}']"); await page.wait_for_timeout(300)
    gone = "wo" not in (await store())["days"].get(d3, {})
    await page.click(".toast button"); await page.wait_for_timeout(300)
    back = "wo" in (await store())["days"].get(d3, {})
    check(gone and back and len(await page.query_selector_all(".wrow2")) == n0, "Remove works, and Undo brings it back")

    # an unsaved workout survives closing the app; Sipi's old sessions still show
    await page.evaluate("(() => { const d = document.querySelector('#vwChips details.mvg[data-g=g]'); if (d) d.open = true; })()"); await page.wait_for_timeout(100)
    await page.click("#vwChips [data-act=vwmove][data-id=hydrant]")
    await page.evaluate(f"(() => {{ const l = JSON.parse(localStorage.getItem('sipi-v1')); l.days['{d5}'] = {{ d: '{d5}', e: [], wo: {{ s: 'A', ph: 0, x: {{ thrust: [{{ r: 12, l: null }}] }} }} }}; localStorage.setItem('sipi-v1', JSON.stringify(l)); }})()")
    await page.reload(); await page.wait_for_timeout(700)
    await page.click("#tabs [data-v=train]"); await page.wait_for_timeout(300)
    rows = await page.eval_on_selector_all("#vwcard .mrow .mn b", "els => els.map(e => e.textContent)")
    hist = await page.eval_on_selector_all(".wrow2 small", "els => els.map(e => e.textContent)")
    check(rows == ["Fire hydrant (each side)"] and any(h.startswith("Sipi's session A") for h in hist), "a half-logged workout survives a reload, and older A/B sessions still show")
    await page.screenshot(path=str(OUT / "w_log.png"), full_page=True)
    await page.set_viewport_size({"width": 360, "height": 780}); await page.wait_for_timeout(200)
    check(await page.evaluate("document.documentElement.scrollWidth") <= 360, "Train fits a 360 px phone")
    await page.click("#tabs [data-v=today]"); await page.wait_for_timeout(200)
    check(await page.evaluate("document.documentElement.scrollWidth") <= 360, "Today fits a 360 px phone with the new day buttons")
    check(not errors, "no page errors with workouts: " + "; ".join(errors[:3]))
    await b.close()

async def paused(p):
    print("\n== if the site is ever paused ==")
    b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = await b.new_context(viewport={"width": 390, "height": 844})
    await ctx.route("https://fonts.*/**", fonts)
    page = await ctx.new_page(); errors = []; watch(page, errors)
    await page.goto(BASE); await page.wait_for_timeout(800)
    ready = await page.evaluate("navigator.serviceWorker.ready.then(() => true)")
    await page.reload(); await page.wait_for_timeout(800)
    ctrl = await page.evaluate("!!navigator.serviceWorker.controller")
    await page.click("#chips [data-act=chip] >> nth=0"); await page.wait_for_timeout(300)
    n0 = len(await page.query_selector_all("#log .row"))
    PAUSED["on"] = True
    for i in range(3):
        await page.reload(); await page.wait_for_timeout(900)
    alive = await page.query_selector("#v-today") is not None and "Site not available" not in await page.content()
    n1 = len(await page.query_selector_all("#log .row"))
    cache_name = re.search(r'const V = "([^"]+)"', (HERE / "src" / "sw.js").read_text()).group(1)
    kept = await page.evaluate("caches.open('" + cache_name + "').then(c => Promise.all(['index.html', 'icon-192.png'].map(k => c.match(k)))).then(([h, i]) => Promise.all([h ? h.text() : '', i ? i.headers.get('content-type') : ''])).then(([t, ct]) => t.includes('sipi-app') && ct.includes('image'))")
    print("   ready", ready, "controlled", ctrl, "rows", n0, n1, "alive", alive, "kept", kept)
    check(ready and ctrl and n0 == 1 and alive and n1 == 1 and kept, "with the site paused, Sipi still opens from the phone with her log, and its saved copy isn't replaced")
    pg2 = await (await b.new_context()).new_page(); await pg2.goto(BASE); await pg2.wait_for_timeout(300)
    check("Site not available" in await pg2.content(), "a brand-new visitor during a pause just sees the host's page")
    PAUSED["on"] = False
    await page.reload(); await page.wait_for_timeout(900)
    check(await page.query_selector("#v-today") is not None and not errors, "after the pause it carries on normally: " + "; ".join(errors[:3]))
    await b.close()

async def dishes(p):
    print("\n== any sabzi or curry, and removing things ==")
    b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = await b.new_context(viewport={"width": 390, "height": 844})
    await ctx.route("https://fonts.*/**", fonts)
    await ctx.route("https://world.openfoodfacts.org/**", lambda r: r.abort())
    await ctx.route("https://en.wikipedia.org/**", lambda r: r.abort())
    page = await ctx.new_page(); errors = []; watch(page, errors)
    await page.goto(BASE); await page.wait_for_timeout(700)
    rows = lambda: page.eval_on_selector_all("#log .row", "els => els.map(e => e.querySelector('.nm').textContent.trim() + ' | ' + e.querySelector('.kc').textContent.trim())")
    items = await log_text(page, "1 katori drum stick curry, 1 katori lauki ki sabzi, baingan ka bharta, 2 butter chakli, gajar matar, kesar kulfi, bhindi masala")
    pv = await page.text_content("#preview"); print("  ", items)
    names = [i.split(" | ")[0] for i in items]
    check(len(items) == 7 and "Not in the food list" not in pv, "seven Indian dishes, all recognised")
    check(names[0].startswith("Drumstick curry") and "like veg curry" in names[0] and names[1].startswith("Lauki ki sabzi") and names[3].startswith("Butter chakli") and names[4].startswith("Gajar matar") and names[5].startswith("Kesar kulfi") and names[6].startswith("Bhindi masala"), "each one under the name she typed, saying what the numbers are like")
    check("Brinjal bhartha" in names[2] or "Baingan" in names[2], "baingan ka bharta uses the databank's bharta")
    await page.screenshot(path=str(OUT / "d_preview.png"), full_page=True)
    # swap an estimate for a closer dish
    await page.click("#preview .row:has-text('Drumstick curry') [data-act=pchange]"); await page.wait_for_timeout(300)
    check(await page.input_value("#findIn") == "drumstick curry" and len(await preview_items(page)) == 6, "'Pick a closer dish' opens the food list for it")
    await page.click("#preview .results button[data-act=pick] >> nth=0"); await page.wait_for_timeout(200)
    await page.click("[data-act=padd]"); await page.wait_for_timeout(400)
    r = await rows(); print("  ", r)
    check(len(r) == 7 and any(x.startswith("Lauki ki sabzi") for x in r), "all seven are logged")
    # after a reload, an item logged under her name can still be changed
    await page.reload(); await page.wait_for_timeout(700)
    await page.click("#log .row.tap:has-text('Lauki ki sabzi')"); k0 = await page.text_content("#log .row.tap:has-text('Lauki ki sabzi') .kc")
    await page.click("#log .row.tap:has-text('Lauki ki sabzi') [data-act=einc]"); await page.wait_for_timeout(300)
    k1 = await page.text_content("#log .row.tap:has-text('Lauki ki sabzi') .kc")
    check(int(k1.replace(",", "")) > int(k0.replace(",", "")) and not errors, f"after a reload 'Lauki ki sabzi' still changes amount ({k0} → {k1})")
    # one tap removes an item; Undo puts it back
    n0 = len(await rows())
    await page.click("#log .row:has-text('Kesar kulfi') .xdel"); await page.wait_for_timeout(300)
    gone = not any("Kesar kulfi" in x for x in await rows()) and len(await rows()) == n0 - 1
    t = await page.text_content(".toast")
    await page.click(".toast button"); await page.wait_for_timeout(300)
    back = any("Kesar kulfi" in x for x in await rows())
    check(gone and "Removed Kesar kulfi" in t and back, "✕ removes an item at once, and Undo brings it back")
    # remove a whole meal
    slot = await page.evaluate("JSON.parse(localStorage.getItem('sipi-v1')).days[Object.keys(JSON.parse(localStorage.getItem('sipi-v1')).days).sort().pop()].e[0].s")
    await page.click(".slot:has(.row) [data-act=delmeal] >> nth=0"); await page.wait_for_timeout(300)
    left = len(await rows()); t = await page.text_content(".toast")
    await page.click(".toast button"); await page.wait_for_timeout(300)
    check(left == 0 and "items)" in t and len(await rows()) == n0, f"Remove meal clears the meal, and Undo restores it ({t})")
    # a saved meal with these dishes works after a reload
    await page.click(".slot [data-act=savemeal] >> nth=0"); await page.wait_for_timeout(300)
    await page.click(".slot:has(.row) [data-act=delmeal] >> nth=0"); await page.wait_for_timeout(300)
    await page.reload(); await page.wait_for_timeout(700)
    await page.click("#chips [data-act=meal] >> nth=0"); await page.wait_for_timeout(400)
    r = await rows(); print("  ", r)
    check(len(r) == n0 and any("Drumstick" in x or "Lauki ki sabzi" in x for x in r) and not errors, "a saved meal with these dishes logs again after a reload: " + "; ".join(errors[:2]))
    await page.screenshot(path=str(OUT / "d_log.png"), full_page=True)
    await b.close()

async def home_foods(p):
    print("\n== her everyday home foods, said her way ==")
    b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = await b.new_context(viewport={"width": 390, "height": 844})
    await ctx.route("https://fonts.*/**", fonts)
    await ctx.route("https://world.openfoodfacts.org/**", lambda r: r.abort())
    await ctx.route("https://en.wikipedia.org/**", lambda r: r.abort())
    page = await ctx.new_page(); errors = []; watch(page, errors)
    await page.goto(BASE); await page.wait_for_timeout(700)
    # the exact list she said wouldn't log
    items = await log_text(page, "methi paratha, gobhi paratha, cabbage paratha, kadhi, bathua raita, churi, homemade chewda")
    pv = await page.text_content("#preview"); print("  ", items)
    names = [i.split(" | ")[0] for i in items]
    check(len(items) == 7 and "Not in the food list" not in pv and "rough" not in pv.lower(), "methi, gobhi and cabbage paratha, kadhi, bathua raita, churi and homemade chewda all log from the list")
    check(names[0].startswith("Methi paratha") and names[1].startswith("Gobi paratha") and names[2].startswith("Cabbage paratha") and names[3].startswith("Kadhi")
          and names[4].startswith("Bathua raita") and names[5].startswith("Churi") and ("Chivda, roasted / homemade" in names[6] or names[6].lower().startswith("homemade chewda")), f"each under its own dish ({names})")
    kc = lambda i: int(items[i].split(" | ")[-1].split()[0].replace(",", ""))
    check(180 <= kc(2) <= 210 and 260 <= kc(5) <= 290 and 65 <= kc(4) <= 85, f"cabbage paratha ~195, churi of 2 rotis ~273, bathua raita ~75 kcal ({kc(2)}, {kc(5)}, {kc(4)})")
    await page.click("[data-act=pcancel]"); await page.wait_for_timeout(150)
    # churi counted by the rotis in it; roti poha and chapati upma are churi, not roti plus poha
    items = await log_text(page, "3 roti ki churi, roti poha, chapati upma, 2 roti ki meethi churi")
    print("  ", items)
    check(len(items) == 4 and all("Roti / phulka" not in i and not i.startswith("Poha") and not i.startswith("Upma") for i in items), "roti poha and chapati upma are one dish each")
    check("3 roti" in items[0] and 395 <= int(items[0].split(" | ")[-1].split()[0]) <= 425 and "2 roti" in items[3], "'3 roti ki churi' is churi made of 3 rotis")
    await page.click("[data-act=pcancel]"); await page.wait_for_timeout(150)
    # Hinglish: stale, home-made, from outside, glass and pieces
    items = await log_text(page, "basi roti, ghar ka bana chewda, 1 gilas doodh, 2 tukde paneer, bahar ka paneer, dahi raita, kali chai, rohu fish")
    pv = await page.text_content("#preview"); print("  ", items)
    names = [i.split(" | ")[0] for i in items]
    check(len(items) == 8 and "Not in the food list" not in pv and not any("Fish, cooked" in n or "Cherr" in n or "Ragi" in n for n in names), "no fish for 'basi'/'bana', no cherries for 'gilas', no ragi for 'kali'")
    check("glass" in items[2] and "2 piece" in items[3] and "restaurant" in pv.lower() and "raita" in names[5].lower(), "gilas is a glass, tukde are pieces, bahar ka is restaurant-style, dahi raita is one raita")
    await page.click("[data-act=pcancel]"); await page.wait_for_timeout(150)
    items = await log_text(page, "1 glass water, green tea, black coffee")
    print("  ", items)
    check([i.split(" | ")[0] for i in items] == ["Water", "Green tea", "Black coffee"], "water, green tea and black coffee each show their own name")
    await page.click("[data-act=pcancel]"); await page.wait_for_timeout(150)
    # the food list finds them too
    await page.click("[data-act=find]"); await page.wait_for_timeout(200)
    found = {}
    for q in ["cabbage paratha", "churi", "bathua raita", "meethi churi"]:
        await page.fill("#findIn", q); await page.wait_for_timeout(250)
        res = await page.eval_on_selector_all("#preview .results button", "els => els.map(e => e.firstChild.textContent.trim())")
        found[q] = res[0] if res else ""
    print("  ", found)
    check(found["cabbage paratha"].startswith("Cabbage paratha") and found["churi"].startswith("Churi") and found["bathua raita"].startswith("Bathua raita") and found["meethi churi"].startswith("Meethi churi"), "Browse the food list finds cabbage paratha, churi, bathua raita, meethi churi")
    await page.click("[data-act=pcancel]"); await page.wait_for_timeout(150)
    await page.click("#tabs [data-v=plan]"); await page.wait_for_timeout(300)
    ver = await page.text_content("#v-plan") if await page.query_selector("#v-plan") else await page.text_content("main")
    check("Sipi version" in ver and "/*BUILD*/" not in ver, "Plan shows which version of Sipi is running")
    check(not errors, "no errors: " + "; ".join(errors[:2]))
    await b.close()

async def revised_again(p):
    print("\n== a log already corrected once: dishes that were estimates get their own numbers ==")
    b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = await b.new_context(viewport={"width": 390, "height": 844})
    await ctx.route("https://fonts.*/**", fonts)
    await ctx.route("https://world.openfoodfacts.org/**", lambda r: r.abort())
    await ctx.route("https://en.wikipedia.org/**", lambda r: r.abort())
    page = await ctx.new_page(); errors = []; watch(page, errors)
    await page.goto(BASE); await page.wait_for_timeout(300)
    seed = """(() => { const t = new Date(); const p = n => String(n).padStart(2,'0'); const iso = (x) => `${x.getFullYear()}-${p(x.getMonth()+1)}-${p(x.getDate())}`; const d = iso(t); const y = iso(new Date(t.getTime() - 864e5));
      const E = (i, fid, n, q, u, g, k, pr, s, src) => ({ i, fid, n, q, u, g, k, p: pr, c: 10, f: 2, fb: 1, s, src: src || "db" });
      const old = { profile: { sex: "f", age: 30, h: 162, w: 60, roti: 40, katori: 150 },
        lib: { foods: [], meals: [], freq: {}, alias: {}, dbv: 2 },
        days: { [d]: { d, e: [ E("a1", "roti", "Roti / phulka, wheat, no ghee", 2, "roti", 80, 193, 6.4, 0), E("a2", "est:dish:churi", "Churi", 1, "serving", 150, 195, 6.8, 0, "est"),
                               E("a3", "gen:aloo_paratha:cabbage_paratha", "Cabbage paratha", 1, "piece", 115, 225, 5.2, 1), E("a4", "in_BFP322", "Bathua raita", 1, "katori", 150, 82, 6.2, 1, "indb"),
                               E("a5", "paneer", "Paneer, full-fat (Amul)", 2, "piece", 50, 156, 10, 3), E("a6", "est:dish:tukde", "Tukde", 1, "serving", 150, 195, 6.8, 3, "est"),
                               E("a7", "kadhi", "Kadhi", 1, "katori", 150, 120, 4, 1),
                               E("a8", "fish_cooked", "Fish, cooked (by weight)", 1, "serving", 100, 136, 26.3, 2), E("a9", "roti", "Roti / phulka, wheat, no ghee", 1, "roti", 40, 97, 3.2, 2),
                               E("a10", "milk", "Milk, toned (3% fat)", 1, "glass", 250, 146, 7.5, 3), E("a11", "if_E014", "Cherries (gilas)", 1, "piece", 8, 5, 0.1, 3),
                               E("a12", "ragi_mudde", "Ragi mudde (ragi ball)", 1, "piece", 100, 160, 3.6, 3), E("a13", "chai", "Chai, milk + 1 tsp sugar", 1, "cup", 150, 64, 2.2, 3) ] },
                [y]: { d: y, e: [ E("b1", "est:dish:churi", "Churi", 1, "serving", 150, 195, 6.8, 0, "est"), E("b2", "methi_paratha", "Methi paratha, 1 tsp oil", 2, "piece", 130, 329, 8.8, 1),
                              E("b3", "roti", "Roti / phulka, wheat, no ghee", 1, "roti", 40, 97, 3.2, 2), E("b4", "poha", "Poha, 1 plate, home", 1, "plate", 200, 300, 6.1, 2),
                              E("b5", "roti", "Roti / phulka, wheat, no ghee", 2, "roti", 80, 193, 6.4, 3), E("b6", "poha", "Poha, 1 plate, home", 1, "plate", 200, 300, 6.1, 3) ] } } };
      localStorage.setItem('sipi-v1', JSON.stringify(old)); localStorage.setItem('sipi-norestore', '1'); localStorage.setItem('sipi-hint', '1'); })()"""
    stored = "(() => { const s = JSON.parse(localStorage.getItem('sipi-v1')); const ds = Object.keys(s.days).sort(); return { dbv: s.lib.dbv, note: s.lib.revNote, y: s.days[ds[0]].e, t: s.days[ds[1]].e }; })()"
    await page.evaluate(seed); await page.reload(); await page.wait_for_timeout(1200)
    st = await page.evaluate(stored)
    t = {e["i"]: e for e in st["t"]}; yv = {e["i"]: e for e in st["y"]}
    print("  ", [(e["i"], e["n"][:30], e["q"], e["u"], e["k"], e["p"]) for e in st["t"]])
    check("a2" not in t and t["a1"]["fid"] == "churi" and t["a1"]["u"] == "roti" and t["a1"]["q"] == 2 and t["a1"]["k"] == 273, "'2 roti ki churi' (2 rotis + a rough churi) is now one churi of 2 rotis, 273 kcal")
    check(t["a3"]["fid"] == "cabbage_paratha" and t["a3"]["k"] == 195, "cabbage paratha has its own numbers (195 kcal)")
    check(t["a4"]["fid"] == "bathua_raita" and t["a4"]["k"] == 75 and t["a4"]["p"] == 4.3, "bathua raita uses her home curd (75 kcal, 4.3 g protein)")
    check("a6" not in t and t["a5"]["k"] == 156, "the estimate called 'Tukde' is gone; 2 pieces of paneer stay")
    check(t["a7"]["k"] == 120 and yv["b2"]["k"] == 329 and yv["b1"]["fid"] == "churi" and yv["b1"]["k"] == 273, "kadhi and methi paratha keep their numbers; yesterday's churi is a plate of churi")
    check("a8" not in t and t["a9"]["fid"] == "roti", "'basi roti' loses the cooked fish the Nov 30 version added (26 g protein that wasn't eaten)")
    check("a11" not in t and t["a10"]["k"] == 146, "'1 gilas doodh' loses the cherries")
    check("a12" not in t and t["a13"]["fid"] == "black_tea" and t["a13"]["k"] == 2, "'kali chai' (ragi + milk chai) is black tea")
    check(yv["b3"]["fid"] == "churi" and "b4" not in yv and yv["b5"]["fid"] == "roti" and "b6" in yv, "'roti poha' is churi; 2 rotis and a plate of poha stay as they were")
    check(st["dbv"] == DBV_NOW and st["note"] and st["note"]["days"] == 2 and st["note"]["from"] == 2 and st["note"]["removed"] == 4, f"noted once (2 days changed, 4 stray items) {st['note']}")
    ban = await page.text_content("#banners")
    check("went over your log again" in ban and "4 stray items" in ban and "Undo" in ban, "Today says what was fixed and what was taken out, with Undo")
    await page.click("[data-act=revundo]"); await page.wait_for_timeout(500)
    st = await page.evaluate(stored)
    check(any(e["i"] == "a2" for e in st["t"]) and any(e["i"] == "a8" for e in st["t"]) and not st["note"], "Undo puts the old entries back")
    check(not errors, "no errors: " + "; ".join(errors[:2]))
    await b.close()

async def moved_log(p):
    print("\n== moving her log from the old copy: the backup is added, and its old numbers are corrected ==")
    b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = await b.new_context(viewport={"width": 390, "height": 844}, accept_downloads=True)
    await ctx.route("https://fonts.*/**", fonts)
    await ctx.route("https://world.openfoodfacts.org/**", lambda r: r.abort())
    await ctx.route("https://en.wikipedia.org/**", lambda r: r.abort())
    page = await ctx.new_page(); errors = []; watch(page, errors)
    await page.goto(BASE); await page.wait_for_timeout(600)
    # already logged in the new copy today: a roti and a plate of poha, as two things
    await log_text(page, "roti, poha"); await page.click("[data-act=padd]"); await page.wait_for_timeout(300)
    today = await page.evaluate(TODAY_JS)
    yest = await page.evaluate("(() => { const d = new Date(Date.now() - 864e5); const p = n => String(n).padStart(2,'0'); return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`; })()")
    E = lambda i, fid, n, q, u, g, k, pr, sl, src="db": {"i": i, "fid": fid, "n": n, "q": q, "u": u, "g": g, "k": k, "p": pr, "c": 30, "f": 8, "fb": 3, "s": sl, "src": src}
    old = {"app": "sipi", "v": 1, "at": "2026-11-29T08:00:00Z",
           "profile": {"sex": "f", "age": 30, "h": 162, "w": 60, "roti": 40, "katori": 150},
           "lib": {"foods": [{"id": "c_undhiyu", "n": "Mom's undhiyu", "a": "moms undhiyu", "du": "katori", "g": 150, "k": 210, "p": 5, "c": 20, "f": 12, "custom": True}], "meals": [], "freq": {"roti": 3}, "alias": {"amla shoot": "in_ASC505"}},
           "days": {yest: {"d": yest, "e": [E("o1", "gen:aloo_paratha:methi_paratha", "Methi paratha", 1, "piece", 110, 250, 5.5, 0),
                                            E("o2", "roti", "Roti / phulka, medium, no ghee", 2, "roti", 80, 208, 7.4, 1),
                                            E("o3", "est:dish:churi", "Churi", 1, "serving", 150, 195, 6.8, 2, "est"),
                                            E("o5", "in_ASC505", "Gooseberry marmalade (Amla murabba)", 15, "ml", 15, 18, 0, 0, "indb"),
                                            E("o6", "in_ASC052", "Rice flakes (Chiwda/Aval)", 1, "katori", 150, 169, 5.4, 3, "indb")]},
                    today: {"d": today, "e": [E("o4", "gen:aloo_paratha:gobi_paratha", "Gobhi paratha", 1, "piece", 110, 250, 5.5, 1)]}}}
    path = OUT / "old-copy-backup.json"; path.write_text(json.dumps(old))
    await page.click("#tabs [data-v=plan]"); await page.wait_for_timeout(200)
    await page.set_input_files("#restoreFile", str(path)); await page.wait_for_timeout(700)
    print("   restore:", await page.text_content("#impNote"))
    st = await page.evaluate("(() => { const s = JSON.parse(localStorage.getItem('sipi-v1')); return s; })()")
    t = st["days"][today]["e"]; y = {e["i"]: e for e in st["days"][yest]["e"]}
    print("  ", [(e["n"][:28], e["q"], e["u"], e["k"]) for e in t])
    print("  ", [(e["n"][:28], e["q"], e["u"], e["k"]) for e in y.values()])
    check(y["o1"]["fid"] == "methi_paratha" and y["o1"]["k"] == 164, "methi paratha logged in the old copy (as aloo paratha, 250 kcal) is methi paratha now, 164 kcal")
    check(y["o2"]["k"] == 193 and y["o3"]["fid"] == "churi", "her old rotis are 97 kcal each, and the rough churi is churi")
    ids = [e["i"] for e in t]
    check(len(t) == 3 and "o4" in ids and [e["fid"] for e in t if e["i"] != "o4"] == ["roti", "poha"], "today keeps what she logged here (roti and poha) and adds the old copy's gobhi paratha")
    check(next(e for e in t if e["i"] == "o4")["k"] == 196, "the old copy's gobhi paratha has its own numbers (196 kcal)")
    check(any(f["id"] == "c_undhiyu" for f in st["lib"]["foods"]) and st["lib"]["dbv"] == DBV_NOW, "her own foods come along, and the log counts as corrected")
    check(y["o5"]["fid"] == "amla_juice" and y["o5"]["u"] == "ml" and "amla shoot" not in st["lib"]["alias"], "her 'amla shoot' (saved as amla murabba by the first version) is amla juice, and the wrong word is forgotten")
    check(y["o6"]["fid"] == "chivda_home" and y["o6"]["k"] == 216, "'chiwda' filed as soaked rice flakes is her homemade chewda: 1 katori, 216 kcal")
    await page.click("#tabs [data-v=today]"); await page.wait_for_timeout(300)
    ban = await page.text_content("#banners")
    check("more exact" in ban and "methi paratha" in ban and "Undo" in ban, "Today says the moved log was corrected, with Undo")
    await page.click("[data-act=revundo]"); await page.wait_for_timeout(400)
    st = await page.evaluate("JSON.parse(localStorage.getItem('sipi-v1'))")
    y = {e["i"]: e for e in st["days"][yest]["e"]}; t = st["days"][today]["e"]
    check(y["o1"]["k"] == 250 and len(t) == 3, "Undo shows the old copy's numbers, and keeps both copies' entries")
    # the old copy can only show the backup as text: pasting it works too, and restoring the same backup twice adds nothing twice
    await page.click("#tabs [data-v=plan]"); await page.wait_for_timeout(200)
    await page.click("summary:has-text('Paste it here')")
    await page.fill("#pasteIn", path.read_text()); await page.click("[data-act=pasterestore]"); await page.wait_for_timeout(700)
    note = await page.text_content("#impNote")
    st = await page.evaluate("JSON.parse(localStorage.getItem('sipi-v1'))")
    check(note.startswith("Restored 2 days") and len(st["days"][today]["e"]) == 3 and len(st["days"][yest]["e"]) == 5, f"pasting the backup text restores it, with nothing doubled ({note})")
    items = await log_text(page, "amla shoot") if await page.click("#tabs [data-v=today]") is None else []
    check(items and items[0].startswith("Amla shoot") and "juice" in items[0], f"typing 'amla shoot' afterwards is amla juice ({items})")
    check(not errors, "no errors: " + "; ".join(errors[:2]))
    await b.close()

async def moving(p):
    print("\n== games and walks: typed, from Train, the walk timer, and what they do to the day ==")
    b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = await b.new_context(viewport={"width": 390, "height": 844})
    await ctx.route("https://fonts.*/**", fonts)
    await ctx.route("https://world.openfoodfacts.org/**", lambda r: r.abort())
    await ctx.route("https://en.wikipedia.org/**", lambda r: r.abort())
    page = await ctx.new_page(); errors = []; watch(page, errors)
    await page.goto(BASE); await page.wait_for_timeout(700)
    left0 = await page.text_content("#gentle")
    # typed with food: the moves come out, the food stays food
    await page.fill("#q", "2 roti, dal, badminton 2 hrs, walk 30 min"); await page.click("#qform button[type=submit]"); await page.wait_for_timeout(300)
    pv = await page.text_content("#preview"); print("  ", " ".join(pv.split())[:260])
    check("Badminton" in pv and "2 h" in pv and "485 kcal used" in pv and "Walk" in pv and "30 min" in pv and "Roti" in pv and "Dal" in pv and "Add 4 items" in pv, "food and moving split: 2 roti, dal + badminton 2 h (485 kcal at the default 58 kg) + walk 30 min")
    await page.click("[data-act=padd]"); await page.wait_for_timeout(400)
    st = await page.evaluate(TODAY_STATE_JS)
    acts = st["day"].get("act") or []
    check(len(st["day"]["e"]) == 2 and [a["id"] for a in acts] == ["badminton", "walk"] and acts[0]["min"] == 120 and acts[0]["k"] == 485, "the day keeps 2 foods and 2 moves")
    log = await page.text_content("#log")
    check("Moving" in log and "2 h 30 min" in log and "Today's food plan has" in log, "Today shows a Moving block with the time and the extra food it allows")
    det = await page.evaluate("document.querySelector('#gentle details') ? document.querySelector('#gentle details').textContent : ''")
    check("for moving" in det, f"More detail says how much of the plan is for moving ({det.strip()[-60:]})")
    # half of what moving used goes onto the day's plan: 472 + 73 = 545 → 270 more
    check("Today's food plan has 280 kcal more for it" in log and "(280 of it for moving)" in det, "the day's plan grows by half of what moving used (485 + 75 → 280 kcal)")
    # change and remove
    await page.click(".mvrow[data-act=sel]"); await page.wait_for_timeout(150)
    await page.click("[data-act=meinc]"); await page.wait_for_timeout(250)
    st = await page.evaluate(TODAY_STATE_JS)
    check(st["day"]["act"][0]["min"] == 135, "+ adds 15 minutes to a game")
    await page.click("[data-act=mvdel]"); await page.wait_for_timeout(250)
    st = await page.evaluate(TODAY_STATE_JS)
    check(len(st["day"]["act"]) == 1 and st["day"]["act"][0]["id"] == "walk", "✕ removes it (Undo is in the toast)")
    # "chai after walk" is chai, not a walk
    await page.fill("#q", "chai after walk"); await page.click("#qform button[type=submit]"); await page.wait_for_timeout(250)
    pv = await page.text_content("#preview")
    check("Chai" in pv and "Moving" not in pv and "Walk" not in pv, "'chai after walk' is just chai")
    await page.click("[data-act=pcancel]")
    # Train: quick buttons and the walk timer
    await page.click("#tabs [data-v=train]"); await page.wait_for_timeout(300)
    tr = await page.text_content("#v-train")
    check("Out and about" in tr and "Start a walk" in tr, "Train has Out and about with a walk timer")
    await page.click("[data-act=mvq][data-id=badminton][data-min='150']"); await page.wait_for_timeout(300)
    st = await page.evaluate(TODAY_STATE_JS)
    check(any(a["id"] == "badminton" and a["min"] == 150 for a in st["day"]["act"]), "Badminton 2½ h in one tap")
    await page.click("[data-act=walkstart]"); await page.wait_for_timeout(200)
    started = await page.evaluate("JSON.parse(localStorage.getItem('sipi-v1')).lib.walkAt")
    check(bool(started), "Start a walk notes the time, saved on the phone")
    # 42 minutes pass
    await page.evaluate("(() => { const real = Date.now.bind(Date); Date.now = () => real() + 42 * 60000; })()")
    await page.click("#tabs [data-v=today]"); await page.wait_for_timeout(300)
    ban = await page.text_content("#banners")
    check("Walk under way" in ban and "42 min" in ban, f"Today shows the walk under way ({' '.join(ban.split())[:80]})")
    await page.click("#banners [data-act=walkstop]"); await page.wait_for_timeout(300)
    pv = await page.text_content("#preview")
    check("Walk" in pv and "42 min" in pv, "I'm back puts the 42-minute walk in the preview")
    await page.click("[data-act=padd]"); await page.wait_for_timeout(300)
    st = await page.evaluate(TODAY_STATE_JS)
    check(sum(1 for a in st["day"]["act"] if a["id"] == "walk") == 2 and st["lib"].get("walkAt") is None, "the walk is saved and the timer stops")
    # Progress
    await page.click("#tabs [data-v=progress]"); await page.wait_for_timeout(300)
    pr = await page.text_content("#mvprog")
    check("Out and about" in pr and "150" in pr and "km walked" in pr, "Progress shows minutes a week against the WHO's 150")
    esub = await page.text_content("#esub")
    check(esub is not None, "the energy chart still draws with logged moving")
    check(not errors, "no errors: " + "; ".join(errors[:2]))
    await b.close()

async def adapts(p):
    print("\n== the plan follows her weight: weekly, on its own, with Undo; a calm word on a quick jump ==")
    b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = await b.new_context(viewport={"width": 390, "height": 844})
    await ctx.route("https://fonts.*/**", fonts)
    await ctx.route("https://world.openfoodfacts.org/**", lambda r: r.abort())
    await ctx.route("https://en.wikipedia.org/**", lambda r: r.abort())
    page = await ctx.new_page(); errors = []; watch(page, errors)
    await page.goto(BASE); await page.wait_for_timeout(300)
    # three weeks of 1,700 kcal a day while the scale trend climbs about 1 kg; the plan was set 8 days ago at 1,640
    seed = """(() => { const p = n => String(n).padStart(2,'0'); const iso = (x) => `${x.getFullYear()}-${p(x.getMonth()+1)}-${p(x.getDate())}`;
      const days = {}; for (let i = 21; i >= 1; i--) { const d = iso(new Date(Date.now() - i * 864e5)); const w = 60.0 + (21 - i) * (1.0 / 20) + (i % 3 === 0 ? 0.3 : i % 3 === 1 ? -0.2 : 0);
        days[d] = { d, e: [{ i: "x" + i, fid: "roti", n: "Day's food", q: 1, u: "roti", g: 40, k: 1700, p: 90, c: 200, f: 55, fb: 25, s: 1, src: "db" }], w: Math.round(w * 10) / 10, per: false, part: false, ok: true, m: null, wo: null }; }
      const at = iso(new Date(Date.now() - 8 * 864e5));
      const st = { profile: { sex: "f", age: 30, h: 162, w: 60.2, act: 1.4, goal: "recomp", protein: 100, floor: 1400, roti: 40, katori: 150, show: "both", target: { k: 1640, p: 100, f: 49, c: 199, at, E: 1750 } },
        lib: { foods: [], meals: [], freq: {}, alias: {}, moves: [], dbv: DBVNOW }, days };
      localStorage.setItem('sipi-v1', JSON.stringify(st)); localStorage.setItem('sipi-norestore', '1'); localStorage.setItem('sipi-hint', '1'); })()""".replace("DBVNOW", str(DBV_NOW))
    await page.evaluate(seed); await page.reload(); await page.wait_for_timeout(1200)
    st = await page.evaluate("JSON.parse(localStorage.getItem('sipi-v1'))")
    t = st["profile"]["target"]; note = st["lib"].get("planNote")
    print("   plan:", t, "| note:", note)
    check(t["k"] == 1490 and t["at"] != "" and note and note["from"] == 1640 and note["to"] == 1490, "a week on, with the trend climbing on 1,700 kcal, the plan eases down by itself (1,640 → 1,490, the 150 kcal a week limit)")
    check(abs(st["profile"]["w"] - 61.0) < 0.4, f"Plan's weight follows the trend ({st['profile']['w']})")
    ban = " ".join((await page.text_content("#banners")).split())
    check("Your plan moved to 1,490 kcal" in ban and "from 1,640" in ban and "drifting up" in ban and "Undo" in ban, f"Today says what moved and why ({ban[:120]})")
    pill = await page.text_content("#gentle")
    check("1,490" in pill or "left" in pill, "Today's numbers use the new plan")
    await page.click("[data-act=planundo]"); await page.wait_for_timeout(400)
    await page.reload(); await page.wait_for_timeout(900)
    st = await page.evaluate("JSON.parse(localStorage.getItem('sipi-v1'))")
    check(st["profile"]["target"]["k"] == 1640 and not st["lib"].get("planNote"), "Undo puts the old plan back, and Sipi doesn't redo it until next week")
    await page.click("#tabs [data-v=progress]"); await page.wait_for_timeout(300)
    v = await page.text_content("#verdict")
    check("Drifting up" in v and "eases down" in v, "Progress reads the trend before any measurements")
    await page.click("#tabs [data-v=plan]"); await page.wait_for_timeout(300)
    check("How your plan follows your weight" in await page.text_content("#checkin"), "Plan explains how the plan follows her weight")
    # a fresh phone: starting weight 60, first weigh-in 62.8
    ctx2 = await b.new_context(viewport={"width": 390, "height": 844}); await ctx2.route("https://fonts.*/**", fonts)
    pg = await ctx2.new_page(); watch(pg, errors)
    await pg.goto(BASE); await pg.wait_for_timeout(300)
    await pg.evaluate("(() => { localStorage.setItem('sipi-v1', JSON.stringify({ profile: { sex: 'f', age: 30, h: 162, w: 60, act: 1.4, goal: 'recomp', protein: 100, floor: 1400, roti: 40, katori: 150, show: 'both', target: null }, lib: { foods: [], meals: [], freq: {}, alias: {}, moves: [], dbv: %d }, days: {} })); localStorage.setItem('sipi-norestore', '1'); localStorage.setItem('sipi-hint', '1'); })()" % DBV_NOW)
    await pg.reload(); await pg.wait_for_timeout(800)
    k0 = await pg.evaluate("JSON.parse(localStorage.getItem('sipi-v1')).profile")
    hint = await pg.text_content("#daycard")
    check("your plan follows your trend" in hint, "the weigh-in box says why to weigh in")
    await pg.fill("#wIn", "62.8"); await pg.press("#wIn", "Tab"); await pg.wait_for_timeout(500)
    dc = " ".join((await pg.text_content("#daycard")).split())
    check("quite far from your starting weight" in dc and "not fat" in dc, f"a 2.8 kg jump on the first weigh-in gets a calm word, not a new plan ({dc[:140]})")
    await pg.click("#tabs [data-v=plan]"); await pg.wait_for_timeout(300)
    ci = " ".join((await pg.text_content("#checkin")).split())
    check("1,750 kcal" in ci and "starting estimate" in ci, f"while learning, the starting plan follows the latest weight (60 → 62.8 kg: 1,710 → 1,750 kcal) ({ci[:60]})")
    check(not errors, "no errors: " + "; ".join(errors[:2]))
    await b.close()

async def cycle(p):
    print("\n== her cycle: dates and lengths, today's phase, and a line that changes ==")
    b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = await b.new_context(viewport={"width": 390, "height": 844})
    await ctx.route("https://fonts.*/**", fonts)
    page = await ctx.new_page(); errors = []; watch(page, errors)
    await page.goto(BASE); await page.wait_for_timeout(600)
    dc = await page.text_content("#daycard")
    check("Mark Period day when your period starts" in dc and "“" in dc, "before any dates: how to start, and a line")
    # two periods from before, then today's phase
    iso = lambda n: "(() => { const d = new Date(Date.now() - %d * 864e5); const p = n => String(n).padStart(2,'0'); return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`; })()" % n
    d47, d17 = await page.evaluate(iso(47)), await page.evaluate(iso(17))
    await page.click("#tabs [data-v=progress]"); await page.wait_for_timeout(300)
    for d, n in [(d47, "5"), (d17, "4")]:
        await page.fill("#cycStart", d); await page.select_option("#cycLen", n); await page.click("[data-act=cycadd]"); await page.wait_for_timeout(300)
    card = " ".join((await page.text_content("#cycprog")).split())
    print("  ", card[:300])
    check("about 30 days" in card and "1 cycle logged" in card and "30-day cycle" in card and "Today is cycle day 18" in card, "Progress lists the periods with their lengths: a 30-day cycle, today cycle day 18")
    check("5 days" in card and "4 days" in card and "not a method of contraception" in card.replace("aren't a method", "not a method"), "each period's length, and a note that phases are estimates")
    await page.click("#tabs [data-v=today]"); await page.wait_for_timeout(300)
    dc = " ".join((await page.text_content("#daycard")).split())
    check("Cycle day 18 · luteal phase" in dc and "next period expected around" in dc, f"Today says the phase and when the next period is due ({dc[:120]})")
    q1 = await page.text_content(".cyc .cq")
    await page.click(".cyc .cq"); await page.wait_for_timeout(200)
    q2 = await page.text_content(".cyc .cq")
    check(q1 != q2 and q2.startswith("“"), "tapping the line shows another one")
    # a period day today: phase is period
    await page.click("[data-act=period]"); await page.wait_for_timeout(300)
    dc = " ".join((await page.text_content("#daycard")).split())
    check("Cycle day 1 · period" in dc, f"marking today starts a new cycle ({dc[:80]})")
    await page.click("#tabs [data-v=progress]"); await page.wait_for_timeout(300)
    card = " ".join((await page.text_content("#cycprog")).split())
    check("17-day cycle (outside the usual 21–35)" in card and "cycle day 1 now" in card and "about 30 days (1 cycle logged)" in card, "a period 17 days after the last shows as a short cycle, and isn't averaged in")
    # remove the oldest, then undo
    await page.click(f"[data-act=cycdel][data-s='{d47}']"); await page.wait_for_timeout(300)
    card = " ".join((await page.text_content("#cycprog")).split())
    check("look unusual" in card and "30-day cycle" not in card, "Remove takes a period out (and the short gap left is flagged, not trusted)")
    await page.click("#toast button"); await page.wait_for_timeout(300)
    card = " ".join((await page.text_content("#cycprog")).split())
    check("30-day cycle" in card, "Undo puts it back")
    check(not errors, "no errors: " + "; ".join(errors[:2]))
    await b.close()

async def no_api(p):
    print("\n== outside Claude: no AI service, nothing that could cost money ==")
    b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = await b.new_context(viewport={"width": 390, "height": 844})
    await ctx.route("https://fonts.*/**", fonts)
    await ctx.route("https://world.openfoodfacts.org/**", lambda r: r.abort())
    await ctx.route("https://en.wikipedia.org/**", lambda r: r.abort())
    ai_calls = []
    async def ai(route):
        ai_calls.append(route.request.url); await route.abort()
    for host in ["https://generativelanguage.googleapis.com/**", "https://api.anthropic.com/**", "https://api.openai.com/**"]:
        await ctx.route(host, ai)
    # a key saved by the earlier version, and names picked as "the closest" back when Sipi didn't know amla
    await ctx.add_init_script("""try { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('sipi-gk', JSON.stringify('AIzaSyOLD-key-0000000000000000000')); localStorage.setItem('sipi-gm', JSON.stringify('gemini-3.8-flash'));
      localStorage.setItem('sipi-v1', JSON.stringify({ profile: {}, lib: { foods: [], meals: [], freq: {}, moves: [], alias: { 'amla': 'in_ASC505', 'amla juice': 'in_ASC505', 'amla shot': 'in_ASC505', 'amla shoot': 'in_ASC505', 'aunty dal': 'dal' } }, days: {} }));
      sessionStorage.setItem('seeded', '1'); } } catch (e) {}""")
    page = await ctx.new_page(); errors = []; watch(page, errors)
    await page.goto(BASE); await page.wait_for_timeout(800)
    gone = await page.evaluate("localStorage.getItem('sipi-gk') === null && localStorage.getItem('sipi-gm') === null")
    check(gone, "a key saved by the earlier version is wiped from the phone")
    check(await page.is_hidden("#cam") and await page.is_visible("#pktBtn"), "no photo button outside Claude; the packet scanner stays")
    await page.click("#tabs [data-v=plan]"); await page.wait_for_timeout(200)
    plan = (await page.text_content("#v-plan")).lower()
    check(await page.query_selector("#aiSetup") is None and "gemini" not in plan and "api key" not in plan, "Plan has no key to set up")
    await page.click("#tabs [data-v=today]"); await page.wait_for_timeout(200)

    # amla juice is amla juice, whatever was picked for it before
    for text, want, kc in [("amla juice", "Amla juice", "| 6"), ("2 amla shots", "Amla shot", "| 12"), ("aamla juice", "Aamla juice", "| 6"), ("kapiva amla juice", "Kapiva amla juice", "| 6"), ("amla", "Amla", "| 6"), ("amla murabba", "Amla murabba", "| 95")]:
        items = await log_text(page, text); print("  ", text, "->", items)
        check(len(items) == 1 and items[0].startswith(want) and items[0].endswith(kc) and (want == "Amla murabba" or "murabba" not in items[0].lower()), f"'{text}' logs as {want}" + ("" if want == "Amla murabba" else ", never as murabba"))
        await page.click("[data-act=pcancel]")
    items = await log_text(page, "amla and ginger shot"); print("  ", items)
    check(len(items) == 1 and items[0].startswith("Amla ginger shot"), "'amla and ginger shot' is one shot")
    await page.click("[data-act=pcancel]")
    al = await page.evaluate("JSON.parse(localStorage.getItem('sipi-v1')).lib.alias")
    check(sorted(al.keys()) == ["aunty dal"], f"names picked before Sipi knew amla (her 'amla shoot' too) are dropped; others stay ({sorted(al.keys())})")
    await page.click("#tabs [data-v=plan]"); await page.wait_for_timeout(200)
    clist = await page.text_content("#clist")
    check("Names Sipi remembers" in clist and "aunty dal" in clist and "amla shoot" not in clist, "Plan shows the names Sipi remembers")
    await page.click("#clist [data-act=forgetname][data-a='aunty dal']"); await page.wait_for_timeout(200)
    al = await page.evaluate("JSON.parse(localStorage.getItem('sipi-v1')).lib.alias")
    check("aunty dal" not in al and "aunty dal" not in await page.text_content("#clist"), "a name can be forgotten in one tap")
    await page.click("#tabs [data-v=today]"); await page.wait_for_timeout(200)

    # drumstick, every way she might type it
    for text, want in [("1 katori drumstick curry", "Drumstick curry"), ("drumstick sambar", "Drumstick sambar"), ("murungakkai sambar", "Drumstick sambar"),
                       ("sajna data", "Drumstick sabzi"), ("drumstick leaves", "Drumstick leaves"), ("drumstick kadhi", "Drumstick kadhi"), ("sahjan ki sabzi", "Sahjan ki sabzi")]:
        items = await log_text(page, text); print("  ", text, "->", items)
        check(len(items) == 1 and items[0].startswith(want) and not items[0].endswith("| 0") and "Not in the food list" not in await page.text_content("#preview"), f"'{text}' logs as {want}")
        await page.click("[data-act=pcancel]")
    items = await log_text(page, "1 katori drumstick curry, 2 roti, 1 katori rice"); await page.click("[data-act=padd]"); await page.wait_for_timeout(400)
    rows = await page.eval_on_selector_all("#log .row .nm", "els => els.map(e => e.textContent.trim())")
    check(len(rows) == 3 and rows[0].startswith("Drumstick curry"), f"a thali with drumstick curry is logged ({rows})")

    # a dish nobody knows: Sipi offers the closest dishes, and asks no AI
    await log_text(page, "1 plate undhiyu", 700)
    pv = await page.text_content("#preview")
    check("rough estimate" in pv and not ai_calls, "an unknown dish goes in as a rough estimate, with no AI call")
    await page.click("[data-act=pcancel]")
    check(not ai_calls and not errors, "no AI service was contacted, no page errors: " + "; ".join(errors[:3]))
    await b.close()

async def old_data(p):
    print("\n== data saved by the previous version ==")
    b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = await b.new_context(viewport={"width": 390, "height": 844})
    await ctx.route("https://fonts.*/**", fonts)
    await ctx.route("https://world.openfoodfacts.org/**", lambda r: r.abort())
    await ctx.route("https://en.wikipedia.org/**", lambda r: r.abort())
    page = await ctx.new_page(); errors = []; watch(page, errors)
    await page.goto(BASE); await page.wait_for_timeout(300)
    await page.evaluate("""(() => { const t = new Date(); const p = n => String(n).padStart(2,'0'); const d = `${t.getFullYear()}-${p(t.getMonth()+1)}-${p(t.getDate())}`;
      const old = { profile: { name: "Me", sex: "f", age: 30, heightCm: 162, startKg: 60, setup: true, show: "both" },
        lib: { foods: [{ id: "c1", src: "custom", n: "Mom's undhiyu", a: "undhiyu|mom undhiyu", du: "katori", g: 150, k: 250, p: 5, c: 20, f: 16, fb: 4 }], meals: [], freq: { dal: 3 } },
        days: { [d]: { d, e: [ { i: "a1", fid: "dal", n: "Dal with tadka (moong, toor, masoor)", q: 1, u: "katori", g: 150, k: 148, p: 6.6, c: 18, f: 5.6, fb: 3, s: 1, src: "db" },
                                { i: "a2", fid: null, n: "Bhatura", q: 2, u: "piece", g: 160, k: 540, p: 11, c: 66, f: 26, fb: 3, s: 1, src: "ai" } ] } } };
      localStorage.setItem('sipi-v1', JSON.stringify(old)); })()""")
    await page.reload(); await page.wait_for_timeout(900)
    rows = await page.eval_on_selector_all("#log .row .nm", "els => els.map(e => e.textContent.trim())"); print("  ", rows)
    check(len(rows) == 2 and rows[0].startswith("Dal") and rows[1].startswith("Bhatura"), "everything logged with the old version is still there")
    await page.click("#log .row.tap >> nth=1"); await page.click("[data-act=einc]"); await page.wait_for_timeout(300)
    k = await page.evaluate("JSON.parse(localStorage.getItem('sipi-v1')).days[Object.keys(JSON.parse(localStorage.getItem('sipi-v1')).days)[0]].e[1].k")
    check(k > 540, f"an old Claude estimate can still be changed ({k} kcal)")
    items = await log_text(page, "1 katori undhiyu"); print("  ", items)
    check(len(items) == 1 and items[0].startswith("Mom's undhiyu") and "| 250" in items[0], "her own saved foods still log by name, offline")
    await page.click("[data-act=pcancel]")
    items = await log_text(page, "1 katori curry", 600); pv = await page.text_content("#preview")
    check(len(items) == 1 and items[0].startswith("Curry") and "rough estimate" in pv, "'1 katori curry' goes in as a rough estimate, offline too")
    await page.click("#preview [data-act=pchange]"); await page.wait_for_timeout(600); pv = await page.text_content("#preview")
    check("Closest to “curry”" in pv and ("Couldn't reach" in pv or "offline" in pv.lower()), "picking a closer curry offline fails gently")
    check(not errors, "no page errors with old data: " + "; ".join(errors[:3]))
    await b.close()

async def revised_log(p):
    print("\n== food numbers corrected: what she logged before is worked out again ==")
    b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = await b.new_context(viewport={"width": 390, "height": 844})
    await ctx.route("https://fonts.*/**", fonts)
    await ctx.route("https://world.openfoodfacts.org/**", lambda r: r.abort())
    await ctx.route("https://en.wikipedia.org/**", lambda r: r.abort())
    page = await ctx.new_page(); errors = []; watch(page, errors)
    await page.goto(BASE); await page.wait_for_timeout(300)
    seed = """(() => { const t = new Date(); const p = n => String(n).padStart(2,'0'); const iso = (x) => `${x.getFullYear()}-${p(x.getMonth()+1)}-${p(x.getDate())}`; const d = iso(t); const y = iso(new Date(t.getTime() - 864e5));
      const E = (i, fid, n, q, u, g, k, pr, s, src) => ({ i, fid, n, q, u, g, k, p: pr, c: 10, f: 2, fb: 1, s, src: src || "db" });
      const old = { profile: { sex: "f", age: 30, h: 162, w: 60, roti: 40, katori: 150 },
        lib: { foods: [{ id: "c1", n: "Mom's undhiyu", a: "undhiyu", du: "katori", g: 150, k: 250, p: 5, c: 20, f: 16, fb: 4 }], meals: [], freq: {}, alias: {} },
        days: { [d]: { d, e: [ E("a1", "roti", "Roti / phulka, medium, no ghee", 1, "roti", 40, 104, 3.7, 1), E("a2", "if_A020", "Gehun (wheat), cooked", 1, "katori", 150, 172, 5.7, 1, "ifct"),
                               E("a3", "banana", "Banana", 1, "piece", 118, 105, 1.3, 0), E("a4", "est:dish:mid", "Mid", 1, "serving", 150, 195, 6.8, 0, "est"),
                               E("a5", "momos", "Veg momos, steamed (6)", 6, "plate", 900, 1560, 42, 2), E("a6", "chicken_curry", "Chicken curry, home", 1, "katori", 200, 285, 32, 3), E("a7", "momos", "Veg momos, steamed (6)", 1, "plate", 150, 260, 7, 3),
                               E("a8", "c1", "Mom's undhiyu", 1, "katori", 150, 250, 5, 1, "custom") ] },
                [y]: { d: y, e: [ E("b1", "roti", "Roti / phulka, medium, no ghee", 2, "roti", 80, 208, 7.4, 1), E("b2", "gen:popcorn:butter_popcorn", "Butter popcorn", 2, "cup", 20, 100, 2, 2) ] } } };
      localStorage.setItem('sipi-v1', JSON.stringify(old)); localStorage.setItem('sipi-norestore', '1'); localStorage.setItem('sipi-hint', '1'); })()"""
    stored = "(() => { const s = JSON.parse(localStorage.getItem('sipi-v1')); const ds = Object.keys(s.days).sort(); return { dbv: s.lib.dbv, note: s.lib.revNote, y: s.days[ds[0]].e, t: s.days[ds[1]].e }; })()"
    await page.evaluate(seed); await page.reload(); await page.wait_for_timeout(1200)
    st = await page.evaluate(stored)
    t = {e["i"]: e for e in st["t"]}; yv = {e["i"]: e for e in st["y"]}
    print("  ", [(e["i"], e["n"][:28], e["q"], e["u"], e["k"], e["p"]) for e in st["t"]])
    check("a2" not in t and t["a1"]["k"] == 97 and t["a1"]["p"] == 3.2, "'wheat roti' is one plain roti now: 97 kcal, 3.2 g protein (the katori of wheat is gone)")
    check("a4" not in t and t["a3"]["k"] == 105 and t["a3"]["g"] == 100, "'mid banana' is one 100 g banana; the estimate called 'Mid' is gone")
    check(t["a5"]["u"] == "piece" and t["a5"]["q"] == 6 and t["a5"]["k"] == 208, "'6 momos' were six plates; now six momos, 208 kcal")
    check("a7" not in t and t["a6"]["fid"] == "chicken_momos" and t["a6"]["k"] == 286, "chicken curry + momos, logged one after the other, became one plate of chicken momos")
    check(t["a8"]["k"] == 250, "her own food keeps her own numbers")
    check(yv["b1"]["k"] == 193 and yv["b2"]["fid"] == "popcorn_butter", "yesterday too: 2 rotis 193 kcal, butter popcorn as butter popcorn")
    check(st["dbv"] == DBV_NOW and st["note"] and st["note"]["days"] == 2, "the correction is noted once (2 days changed)")
    ban = await page.text_content("#banners")
    check("more exact" in ban and "97 kcal" in ban and "3.2 g protein" in ban, "Today says the log was corrected, with what a roti is now")
    await page.click("#banners [data-act=revundo]"); await page.wait_for_timeout(400)
    st = await page.evaluate(stored); t = {e["i"]: e for e in st["t"]}
    check("a2" in t and t["a1"]["k"] == 104 and "more exact" not in await page.text_content("#banners"), "Undo puts the old numbers back and the note goes")
    await page.reload(); await page.wait_for_timeout(900)
    st = await page.evaluate(stored); t = {e["i"]: e for e in st["t"]}
    check(t["a1"]["k"] == 104, "after Undo it doesn't correct them again on the next opening")
    # a second phone: OK keeps the corrected numbers
    await page.evaluate("localStorage.clear()"); await page.evaluate(seed); await page.reload(); await page.wait_for_timeout(1200)
    await page.click("#banners [data-act=revok]"); await page.wait_for_timeout(300)
    await page.reload(); await page.wait_for_timeout(900)
    st = await page.evaluate(stored); t = {e["i"]: e for e in st["t"]}
    check(t["a1"]["k"] == 97 and not st["note"] and "more exact" not in await page.text_content("#banners"), "OK keeps the corrected log and the note doesn't come back")
    # what she types now
    for text, want, kc, extra in [("1 wheat roti", "Roti", "97", "3 g protein"), ("1 mid banana", "Banana", "105", "100 g"), ("6 momos", "Veg momos", "208", "6 pieces"), ("8 chicken momos", "Chicken momos", "381", "8 pieces"),
                           ("cheese popcorn", "Popcorn", "58", "1 cup"), ("1 bowl maggi", "Maggi", "269", "70 g"), ("100 g chicken", "Chicken", "190", "29 g protein"), ("chewda", "Chewda", "163", "30 g"),
                           ("2 khaman", "Khaman", "144", "2 pieces"), ("1 medium pizza", "Pizza", "1,260", "1 medium pizza"), ("2 egg whites", "Egg white", "32", "2 whites")]:
        items = await log_text(page, text); print("  ", text, "->", items)
        check(len(items) == 1 and items[0].startswith(want) and items[0].endswith("| " + kc) and extra in items[0], f"'{text}' is one item: {want}, {extra}, {kc} kcal")
        await page.click("[data-act=pcancel]")
    # Plan: what one roti comes to, and an offer to change the rotis already logged
    await page.click("[data-act=tab][data-v=plan]"); await page.wait_for_timeout(300)
    await page.evaluate("document.querySelectorAll('details').forEach(d => d.open = true)"); await page.wait_for_timeout(200)
    hint = await page.text_content("#rotihint")
    check("1 roti of 40 g = 97 kcal · 3.2 g protein" in hint, f"Plan shows what one roti comes to ({hint})")
    await page.fill("#p_roti", "80"); await page.wait_for_timeout(100)
    check("weigh one roti" in await page.text_content("#rotihint"), "an 80 g roti gets a gentle 'weigh one roti, not a few together'")
    await page.fill("#p_roti", "30"); await page.click("#pform button[type=submit]"); await page.wait_for_timeout(400)
    check("Change the ones already logged" in await page.text_content("#toast"), "saving a new roti weight offers to change the rotis already logged")
    await page.click("#undoBtn"); await page.wait_for_timeout(400)
    st = await page.evaluate(stored); t = {e["i"]: e for e in st["t"]}
    check(t["a1"]["g"] == 30 and t["a1"]["k"] == 72, "the logged roti is now 30 g, 72 kcal")
    check(not errors, "no page errors when correcting the log: " + "; ".join(errors[:3]))
    await b.close()

async def main():
    static_checks()
    async with async_playwright() as p:
        await inside_claude(p)
        await on_phone(p)
        await no_api(p)
        await old_data(p)
        await revised_log(p)
        await revised_again(p)
        await moved_log(p)
        await moving(p)
        await adapts(p)
        await cycle(p)
        await scanner(p)
        await workouts(p)
        await paused(p)
        await dishes(p)
        await home_foods(p)
    srv.shutdown()
    print("\nFAILURES:" if fails else "\nALL PASSED", fails)

asyncio.run(main())

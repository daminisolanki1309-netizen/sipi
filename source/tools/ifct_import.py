# Builds src/ifct.json from the Indian Food Composition Tables 2017 (NIN), as packaged in
# the npm package @ifct2017/compositions. Values are per 100 g edible portion, raw.
# Row: [code, name, aliases, group, [kcal, protein, carbs, fat, fibre] per 100 g, water %, unit, grams per unit, {other units}]
import csv, json, re, sys
SRC = sys.argv[1]; OUT = sys.argv[2]
rows = list(csv.DictReader(open(SRC, encoding="utf-8")))
def g(r, k):
    for c in r:
        if c.endswith("; " + k): return r[c]
    return ""
GROUP = {"Cereals and Millets": "C", "Grain Legumes": "L", "Green Leafy Vegetables": "G", "Other Vegetables": "V", "Fruits": "F", "Roots and Tubers": "R",
         "Condiments and Spices": "S", "Nuts and Oil Seeds": "N", "Sugars": "U", "Mushrooms": "M", "Miscellaneous Foods": "X", "Milk and Milk Products": "D",
         "Egg and Egg Products": "E", "Poultry": "P", "Animal Meat": "A", "Marine Fish": "H", "Marine Shellfish": "H", "Marine Mollusks": "H",
         "Fresh Water Fish and Shellfish": "H", "Edible Oils and Fats": "O"}
ORGANS = re.compile(r"\b(brain|lungs?|spleen|kidneys?|liver|heart|tongue|tripe|intestine|blood|feet|trotters?|head)\b", re.I)
# words that name a kind of thing, not one food: never an alias on their own
GENERIC = set("""shak sak saag sag bhaji bhajji kura koora koda kootu palya pata patta patte paat pat pan paan phal fal pazham pandu hannu kai kaai keerai kirai soppu aaku
ilai elai leaves leaf seed seeds beej bij bija dana dane dal daal dail dhal paruppu pappu bele chawal chaul chal arisi akki rice flour atta fruit fruits nut nuts green greens
red white black brown yellow big small fresh dry dried ripe raw tender wild common local sweet sour hill country desi mix mixed whole split variety varieties fish meen
macchi machli mach meat mamsam gosht kari mutton chicken egg anda muttai oil tel ennai nune milk doodh dudh paal pal halu ghee sugar gur vegetable sabzi sabji""".split())
COMMON_EN = set("""apple apricot avocado banana cherries cherry dates fig grapes guava jackfruit kiwi lemon lime litchi lychee mango mangosteen muskmelon orange papaya peach pear
pineapple plum pomegranate raisins rambutan sapota soursop strawberry watermelon almond cashew pistachio walnut coconut quinoa barley oats maize corn mushroom broccoli lettuce
celery cabbage cauliflower carrot beetroot radish potato tomato onion garlic ginger peas pumpkin spinach cucumber capsicum turnip zucchini mint coriander pepper
rohu catla katla pomfret hilsa mackerel sardine tuna salmon prawns crab""".split())
PIECE = {"apple": 150, "apricot": 35, "avocado": 150, "banana": 100, "bael": 150, "custard apple": 100, "dates": 8, "fig": 40, "goosberry": 25, "guava": 120, "jambu": 6, "karonda": 5,
         "lemon": 50, "lime": 130, "litchi": 10, "mango": 200, "mangosteen": 60, "orange": 130, "palm": 50, "peach": 120, "pear": 150, "plum": 50, "pummelo": 300, "rambutan": 20,
         "sapota": 80, "soursop": 200, "star fruit": 90, "strawberry": 12, "wood apple": 120, "zizyphus": 15, "cherries": 8, "kiwi": 70, "raisins": 0.5, "currants": 3, "phalsa": 1}
def langs(s):
    out = {}
    for part in re.split(r";\s*", s or ""):
        m = re.match(r"\s*([A-Za-z.,\s]{1,12}?)\.\s*(.+)", part)
        if not m: continue
        keys = [k.strip() for k in m.group(1).split(",") if k.strip()]
        names = [x.strip() for x in re.split(r"[,/]", re.sub(r"\(.*?\)|\[.*?\]", "", m.group(2))) if x.strip()]
        for k in keys: out.setdefault(k, []).extend(names)
    return out
def clean(x):
    x = re.sub(r"[^a-z\s'-]", " ", x.lower()).replace("-", " ").replace("'", "")
    return re.sub(r"\s+", " ", x).strip()
def okname(x):
    w = x.split()
    return 1 <= len(w) <= 3 and len(x.replace(" ", "")) >= 3 and not all(t in GENERIC for t in w)
def base_of(name):
    b = re.sub(r"-\d+$", "", name.split(",")[0].strip())
    return b.strip()
by_base = {}
for r in rows:
    code, name, grp = g(r, "code"), g(r, "name").strip(), GROUP.get(g(r, "grup"))
    if not grp or ORGANS.search(name): continue
    by_base.setdefault((grp, base_of(name).lower()), []).append(r)
def pick(rs):
    for pat in (r"all varieties|average", r"\bripe\b|\bfresh\b|\btender\b|\bmilled\b|\bdal\b|\bwhole\b"):
        for r in rs:
            if re.search(pat, g(r, "name"), re.I): return r
    return rs[0]
out, seen_alias = [], {}
def num(x):
    try: return float(x)
    except: return 0.0
for (grp, b), rs in by_base.items():
    keep = [pick(rs)] if grp not in "H" else rs  # fish species are all different
    for r in keep:
        code, name = g(r, "code"), g(r, "name").strip()
        L = langs(g(r, "lang"))
        en = [clean(x) for x in L.get("E", []) + L.get("Common", [])]
        hi = [clean(x) for x in L.get("H", []) + L.get("U", [])]
        other = [clean(x) for k in ("A", "B", "G", "Mar", "P", "Tam", "Tel", "Kan", "Mal", "O", "Kon", "Kash", "M", "N", "S") for x in L.get(k, [])]
        bn = clean(base_of(name))
        full = clean(name.replace(",", " "))
        # display: the everyday Hindi name first when there is one, the English in brackets
        eng = en[0] if en and grp in "F" and bn in ("goosberry",) else bn
        if bn == "goosberry": eng = "indian gooseberry"
        h0 = hi[0] if hi and okname(hi[0]) else ""
        if h0 and h0 not in eng and eng.split()[0] not in COMMON_EN:
            disp = f"{h0.capitalize()} ({eng})"
        elif h0 and h0 not in eng:
            disp = f"{eng.capitalize()} ({h0})"
        else:
            disp = eng.capitalize()
        if grp == "H" and len(keep) > 1: disp = name.split("[")[0].strip()
        al = []
        for x in [bn, full, " ".join(reversed(full.split())) if len(full.split()) == 2 else "", eng] + en + hi + other:
            x = x.strip()
            if x and okname(x) and x not in al: al.append(x)
        if bn == "goosberry": al = ["amla", "aamla", "amala", "amlaa", "aawla", "aola", "aonla", "awla", "avla", "aavla", "nellikai", "nellikkai", "nellikka", "usirikaya", "amlaki", "indian gooseberry", "gooseberry"] + al
        if bn == "linseeds": al = ["flax seeds", "flaxseed", "flax", "alsi", "javas", "jawas"] + al
        if bn == "gingelly seeds": al = ["sesame seeds", "sesame", "til"] + al
        if bn == "ground nut": continue  # Sipi's own peanuts
        # energy: the table's own figure, unless it is missing (oils show 0) or doesn't fit its macros
        # for meat, fish or eggs (chicken leg lists 1605 kJ for 19 g protein and 13 g fat); then it is worked out with the
        # table's own factors: 16 kJ/g protein and carbs, 37 fat, 8 fibre
        calc = (16 * num(g(r, "protcnt")) + 16 * num(g(r, "choavldf")) + 37 * num(g(r, "fatce")) + 8 * num(g(r, "fibtg"))) / 4.184
        k = num(g(r, "enerc")) / 4.184
        # (plant foods carry organic acids the macros leave out, so their own figure stands)
        if not k or (grp in "PAHE" and abs(k - calc) > 0.3 * calc): k = calc
        per = [round(k, 1), round(num(g(r, "protcnt")), 2), round(num(g(r, "choavldf")), 2), round(num(g(r, "fatce")), 2), round(num(g(r, "fibtg")), 2)]
        water = round(num(g(r, "water")), 1)
        du, gr, extra = "serving", 100, {}
        if grp == "F":
            pw = next((v for kk, v in PIECE.items() if bn.startswith(kk)), None)
            if pw and pw >= 5: du, gr = "piece", pw
            else: du, gr = "katori", 100
            if bn.startswith(("raisins", "currants", "dates", "phalsa")): du, gr = ("tbsp", 10) if not bn.startswith("dates") else ("piece", 8)
            extra = {"katori": 100}
        elif grp == "N":
            du, gr, extra = "tbsp", 10, {"handful": 25, "tsp": 4}
            pc = next((v for kk, v in {"cashew": 1.5, "pistachio": 0.7, "almond": 1.2, "walnut": 4, "pine": 0.3, "arecanut": 2}.items() if bn.startswith(kk)), None)
            if pc: extra["piece"] = pc
        elif grp == "S": du, gr, extra = "tsp", 3, {"tbsp": 8}
        elif grp == "U": du, gr = "tsp", 5
        elif grp == "O": du, gr, extra = "tsp", 5, {"tbsp": 14}
        elif grp == "D": du, gr, extra = ("glass", 200, {"katori": 150}) if "milk" in bn else ("katori", 100, {"tbsp": 15})
        elif grp == "E": du, gr = "piece", 50
        elif grp in "PAH": du, gr, extra = "serving", 100, {"piece": 80}
        elif grp in "CL": du, gr, extra = "katori", 150, {"tbsp": 10}  # cooked, made in the app from raw
        elif grp in "GVRM": du, gr, extra = "katori", 100, {"piece": 100}
        elif grp == "X": du, gr = "glass", 200
        out.append([code, disp, "|".join(al), grp, per, water, du, gr, extra])
# a few everyday ingredients the tables don't have
EXTRA = [
    ["X101", "Chia seeds", "chia seeds|chia seed|chia|sabja|sabja seeds|tukmaria|basil seeds", "N", [486, 16.5, 7.7, 30.7, 34.4], 6, "tbsp", 12, {"tsp": 4}],
    ["X102", "Pumpkin seeds", "pumpkin seeds|pumpkin seed|kaddu ke beej|pepitas", "N", [559, 30.2, 4.7, 49.1, 6.0], 5, "tbsp", 10, {"handful": 25}],
    ["X103", "Sattu (roasted chana flour)", "sattu|chana sattu|sattu atta|roasted gram flour", "N", [406, 22.0, 58.0, 5.6, 18.0], 8, "tbsp", 10, {"katori": 60}],
    ["X104", "Wheatgrass", "wheatgrass|wheat grass|gehun ke jaware|wheatgrass powder", "G", [26, 2.7, 2.0, 0.2, 2.5], 90, "tsp", 3, {}],
    ["X105", "Moringa powder", "moringa powder|drumstick leaf powder|sahjan powder|moringa", "G", [330, 27.0, 38.0, 2.3, 19.0], 7, "tsp", 3, {}],
    ["X106", "Kokum", "kokum|kokam|amsul|bhirand", "F", [60, 1.0, 14.0, 0.5, 2.0], 80, "piece", 5, {}],
    ["X107", "Aloe vera", "aloe vera|aloevera|aloe|gwarpatha|ghritkumari", "G", [4, 0.1, 1.0, 0.0, 0.3], 98, "tbsp", 15, {}],
    ["X108", "Cocoa powder", "cocoa powder|cocoa|cacao", "S", [228, 19.6, 13.9, 13.7, 33.2], 3, "tsp", 3, {"tbsp": 8}],
    ["X109", "Sabudana (sago), dry", "sabudana|sago|sabudana dry|tapioca pearls|javvarisi", "C", [351, 0.2, 87.0, 0.2, 0.9], 12, "katori", 150, {"tbsp": 10}],
    ["X110", "Spirulina", "spirulina", "S", [290, 57.5, 23.9, 7.7, 3.6], 5, "tsp", 3, {}],
    ["X111", "Turmeric, fresh root", "kachi haldi|fresh turmeric|turmeric root|amba haldi", "S", [312, 9.7, 67.1, 3.3, 22.7], 80, "tsp", 5, {}],
    ["X112", "Lemongrass", "lemongrass|lemon grass|gavti chaha|hari chai", "G", [99, 1.8, 25.3, 0.5, 0.0], 70, "tsp", 2, {}],
    ["X113", "Tulsi", "tulsi|holy basil|tulasi", "G", [22, 3.2, 2.7, 0.6, 1.6], 90, "tsp", 1, {}],
    ["X114", "Kiwi", "kiwi|kiwi fruit|kiwifruit", "F", [61, 1.1, 14.7, 0.5, 3.0], 83, "piece", 70, {"katori": 100}],
    ["X115", "Blueberries", "blueberries|blueberry", "F", [57, 0.7, 14.5, 0.3, 2.4], 84, "katori", 100, {"handful": 40}],
    ["X116", "Dragon fruit", "dragon fruit|dragonfruit|pitaya|kamalam", "F", [60, 1.2, 13.0, 0.4, 3.0], 84, "piece", 250, {"katori": 100}],
    ["X117", "Ginger, dry (sonth)", "sonth|saunth|dry ginger|ginger powder|sukku", "S", [335, 9.0, 72.0, 4.2, 14.1], 9, "tsp", 2, {}],
    ["X118", "Cinnamon", "cinnamon|dalchini|dal chini", "S", [247, 4.0, 81.0, 1.2, 53.1], 10, "tsp", 2.6, {}],
    ["X119", "Fennel seeds", "fennel seeds|fennel|saunf|sounf|variyali|badishep", "S", [345, 15.8, 52.3, 14.9, 39.8], 9, "tsp", 2, {}],
    ["X120", "Honey", "shahad|madhu", "U", [304, 0.3, 82.4, 0.0, 0.2], 17, "tsp", 7, {"tbsp": 21}],
]
out += EXTRA
# everyday names the tables spell differently, given to the right row: (English in the table, groups to look in, names)
OVR = [("black berry", "F", "jamun|kala jamun|jambul|jambhul|java plum|black plum|indian blackberry"), ("jambu fruit", "F", "wax apple|java apple|rose apple|jamrool"),
       ("bottle gourd", "V", "lauki|bottle gourd|ghiya|ghia|dudhi|doodhi|sorakaya|sorekai"), ("turmeric powder", "S", "haldi|turmeric|haldi powder|turmeric powder|manjal"),
       ("sapota", "F", "chikoo|sapota|chiku|sapodilla|chickoo"), ("cucumber", "V", "kheera|cucumber|khira|kakdi|southekai"), ("carrot", "R", "gajar|carrot"),
       ("tomato", "V", "tamatar|tomato|tamater|tameta"), ("lemon", "F", "nimbu|lemon|limbu|lime|neebu"), ("lime", "F", "mosambi|sweet lime|musambi|mausambi"),
       ("orange", "F", "santra|orange|narangi|santara"), ("pomegranate", "F", "anar|pomegranate|anaar|dalimb"), ("papaya", "F", "papita|papaya|papaiya"),
       ("mint leaves", "S", "pudina|mint|mint leaves|pudina leaves"), ("pepper", "S", "kali mirch|black pepper|pepper|miri|kalimirch"), ("cardamom", "S", "elaichi|cardamom|elaychi|ilaichi|veldoda"),
       ("onion", "S", "pyaz|onion|pyaaz|kanda|vengayam"), ("garlic", "S", "lehsun|garlic|lahsun|lasun|lehsan|poondu"), ("spinach", "G", "palak|spinach|pasalai"),
       ("bitter gourd", "V", "karela|bitter gourd|karla|pavakkai|kakarakaya|hagalakai"), ("beet root", "R", "chukandar|beetroot|beet root|beet"), ("ginger", "S", "adrak|ginger|alla|inji|aale|shunti"),
       ("pumpkin", "V", "kaddu|pumpkin|lal kaddu|bhopla|kumra"), ("water melon", "F", "tarbooj|watermelon|tarbuj|kalingad"), ("musk melon", "F", "kharbooja|muskmelon|kharbuja|musk melon|cantaloupe"),
       ("pineapple", "F", "ananas|pineapple|annachi pazham"), ("guava", "F", "amrood|guava|amrud|peru|jamphal|koyya"), ("grapes", "F", "angoor|grapes|angur|draksh|draksha"),
       ("dates", "F", "khajur|dates|khajoor|kharik"), ("fig", "F", "anjeer|fig|anjir|figs"), ("raisins", "F", "kishmish|raisins|raisin|manuka|munakka|kismis"),
       ("coconut", "N", "nariyal|coconut|naral|thengai|kobbari"), ("mango", "F", "aam|mango|keri|amba|mamidi"), ("banana", "F", "kela|banana|kele|vazhaipazham|arati"),
       ("apple", "F", "seb|apple|safarchand"), ("sugarcane", "U", "ganna|sugarcane"), ("jaggery", "U", "gud|jaggery|gur|vellam|bella|gul"), ("cumin seeds", "S", "jeera|cumin|jira|cumin seeds|zeera"),
       ("fenugreek seeds", "S", "methi dana|fenugreek seeds|methi seeds|fenugreek|methi"), ("coriander seeds", "S", "dhania seeds|coriander seeds|dhaniya seeds|sabut dhania"),
       ("coriander leaves", "S", "dhania|coriander leaves|dhaniya|coriander|hara dhania|kothimbir|cilantro"), ("curry leaves", "S", "kadi patta|curry leaves|kari patta|karipatta|kadipatta"),
       ("omum", "S", "ajwain|carom seeds|ajwain seeds|ajwan|omum"), ("drumstick", "V", "drumstick|saijan|sahjan|shevga|murungakkai|sajna|saragva"),
       ("lentil dal", "L", "masoor dal|red lentils|masoor"), ("horse gram", "L", "kulthi|horse gram|kulith|hurali|ulavalu|muthira"), ("moth bean", "L", "matki|moth bean|moth|math beans"), ("green gram", "L", "moong|green gram|mung|whole moong|sabut moong|hesaru kalu|pachai payaru"), ("avocado", "F", "avocado|avocado fruit|makhanphal|butter fruit")]
eng_of = lambda r: (re.sub(r".*\((.*)\).*", r"\1", r[1].lower()) if "(" in r[1] else r[1].lower())
def base_en(r):
    al = r[2].split("|"); return al[0] if al else ""
for k, groups, names in OVR:
    cands = [r for r in out if r[3] in groups and (base_en(r).startswith(k) or eng_of(r).startswith(k) or r[1].lower().startswith(k))]
    if not cands: print("no row for", k); continue
    r = cands[0]; v = names.split("|")
    r[2] = "|".join(v + [a for a in r[2].split("|") if a and a not in v])
    r[1] = f"{v[0].capitalize()} ({v[1]})"
for r in out: r[1] = r[1].replace("(indian", "(Indian")
# one name, one food: a name two rows share stays only where it is that row's own name
RISKY = set("sev ata math mat tar pan kai bel ar kala kali lal hara pila safed shakkar cheeni".split())
own = {}
for r in out:
    bn = r[2].split("|")
    for i, a in enumerate(bn): own.setdefault(a, []).append((r[0], i))
for r in out:
    keep = []
    for i, a in enumerate(r[2].split("|")):
        users = own[a]
        if a in RISKY and not r[0].startswith("X"): continue
        if not a or (len(users) > 1 and min(users, key=lambda u: u[1])[0] != r[0]): continue
        if a not in keep: keep.append(a)
    r[2] = "|".join(keep)
json.dump(out, open(OUT, "w"), separators=(",", ":"), ensure_ascii=False)
print(len(out), "rows,", len(json.dumps(out, separators=(",", ":"))), "bytes")

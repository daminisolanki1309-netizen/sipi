# Sipi's food list, worked out carefully.
#   python3 tools/bank.py            rewrites FOOD_SRC in app.html and SUGAR / OIL in src/food.js
#
# Every row is [kcal, protein, available carbs, fat, fibre] for its serving unit.
# Home dishes are built from their ingredients (grams per serving below), so the
# assumption behind each number is written down and can be checked.
#   Indian ingredients: Indian Food Composition Tables 2017 (NIN, Hyderabad), code given.
#   Others: USDA FoodData Central (SR Legacy), or the pack / chain label where noted.
import json, re, subprocess, sys, os

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(HERE, "..", "app.html")
FOODJS = os.path.join(HERE, "..", "src", "food.js")

# ---------- ingredients, per 100 g ----------
I = {
    # cereals (IFCT)
    "atta": [320.3, 10.57, 64.17, 1.53, 11.36],       # A019 wheat flour, atta
    "maida": [351.8, 10.36, 74.27, 0.76, 2.76],       # A018 wheat flour, refined
    "rice": [356.4, 7.94, 78.24, 0.52, 2.81],         # A015 rice, raw, milled
    "brown_rice": [353.7, 9.16, 74.8, 1.24, 4.43],    # A013
    "poha": [353.7, 7.44, 76.75, 1.14, 3.46],         # A011 rice flakes
    "murmura": [361.9, 7.47, 77.68, 1.62, 2.56],      # A012 rice, puffed
    "sooji": [333.7, 11.38, 68.43, 0.74, 9.72],       # A022 semolina
    "bulgur": [341.8, 10.84, 69.06, 1.45, 8.81],      # A021 dalia
    "jowar": [334.1, 9.97, 67.68, 1.73, 10.22],       # A005
    "bajra": [348.0, 10.96, 61.78, 5.43, 11.49],      # A003
    "ragi": [320.7, 7.16, 66.82, 1.92, 11.18],        # A010
    "maize": [334.1, 8.8, 64.77, 3.77, 12.24],        # A006 maize, dry (makki atta)
    "oats": [379, 13.2, 57.6, 6.5, 10.1],             # USDA rolled oats
    "cornflour": [381, 0.26, 90.4, 0.05, 0.9],        # USDA cornstarch
    "sago": [351, 0.2, 86.5, 0.2, 0.9],               # USDA tapioca pearls (sabudana)
    # pulses (IFCT; kabuli from USDA)
    "besan": [329.1, 21.55, 46.72, 5.31, 15.15],      # B001 Bengal gram dal (besan is this, ground)
    "chana_whole": [287.0, 18.77, 39.56, 5.11, 25.22],# B002 kala chana
    "kabuli": [349, 20.5, 50.8, 6.0, 12.2],           # USDA chickpeas, mature, raw
    "toor": [330.8, 21.7, 55.23, 1.56, 9.06],         # B021 red gram dal
    "moong_dal": [325.8, 23.88, 52.59, 1.35, 9.37],   # B010 green gram dal
    "moong_whole": [293.7, 22.53, 46.13, 1.14, 17.04],# B011
    "urad": [324.1, 23.06, 51.0, 1.69, 11.93],        # B003 black gram dal
    "urad_whole": [291.3, 21.97, 43.99, 1.58, 20.41], # B004
    "masoor": [322.4, 24.35, 52.53, 0.75, 10.43],     # B013
    "rajma": [299.2, 19.91, 48.61, 1.77, 16.57],      # B020 rajmah, red
    "peas_dry": [303.3, 20.43, 48.93, 1.89, 17.01],   # B017 (white peas for ragda)
    "soybean": [377.4, 37.8, 10.16, 19.42, 22.63],    # B025 soya bean, white
    "soya_chunks": [345, 52, 33, 0.5, 13],            # Nutrela soya chunks, pack label
    # nuts and seeds (IFCT)
    "peanut": [520.1, 23.65, 17.27, 39.63, 10.38],    # H012 groundnut
    "almond": [609.2, 18.41, 3.04, 58.49, 13.06],     # H001
    "cashew": [582.7, 18.78, 25.46, 45.2, 3.86],      # H005
    "walnut": [671.4, 14.92, 10.14, 64.27, 5.39],     # H021
    "coconut": [408.9, 3.84, 6.3, 41.38, 10.42],      # H007 coconut, fresh
    "sesame": [519.6, 21.7, 10.83, 43.05, 16.99],     # H011
    # fats and sugar
    "oil": [884, 0, 0, 100, 0],                       # T005 etc., any cooking oil
    "ghee": [884, 0, 0, 100, 0],                      # T013
    "butter": [717, 0.85, 0.06, 81.1, 0],             # USDA butter, salted (Amul: 722 kcal, 80 g fat)
    "cream": [340, 2.84, 2.74, 36.08, 0],             # USDA heavy cream
    "mayo": [680, 1.0, 0.6, 75, 0],                   # USDA mayonnaise
    "sugar": [400, 0, 100, 0, 0],
    "jaggery": [353.7, 1.85, 84.87, 0.16, 0],         # I001
    "honey": [304, 0.3, 82.2, 0, 0.2],                # USDA
    "jam": [278, 0.4, 68.0, 0.1, 1.1],                # USDA jams and preserves
    "sauce": [100, 2.0, 23, 0.2, 0.5],                # soy, chilli, ketchup mix (USDA ketchup 101 kcal)
    "chutney_sweet": [200, 1.0, 49, 0.2, 2.0],        # imli-khajur chutney
    # dairy
    "toned_milk": [58.2, 3.0, 4.8, 3.0, 0],           # Amul Taaza toned milk label, per 100 ml (3% fat, 8.5% SNF)
    "dt_milk": [45.5, 3.1, 4.9, 1.5, 0],              # double toned (1.5% fat, 9% SNF)
    "skim_milk": [34.1, 3.3, 5.0, 0.1, 0],            # skimmed (0.1% fat)
    "cow_milk": [63.1, 3.2, 4.7, 3.5, 0],             # Amul cow milk (3.5% fat, 8.5% SNF)
    "full_milk": [86.8, 3.2, 5.0, 6.0, 0],            # Amul Gold full cream (6% fat, 9% SNF)
    "curd": [58.2, 3.0, 4.8, 3.0, 0],                 # home-set from toned milk = the milk
    "dahi_pack": [61.5, 4.0, 4.4, 3.1, 0],            # Amul Masti Dahi label
    "hung_curd": [97, 6.5, 4.5, 6.4, 0],              # toned-milk curd strained to half
    "paneer": [312, 20, 4, 24, 0],                    # Amul Fresh Paneer label
    "paneer_hp": [170, 25, 4, 6, 0],                  # Amul High Protein Paneer label
    "chhena": [257.9, 18.86, 12.41, 14.78, 0],        # L003 chhena (IFCT), for rasgulla / sandesh
    "khoa": [316.0, 16.34, 16.53, 20.62, 0],          # L004
    "cheese": [310, 20, 5, 24, 0],                    # Amul processed cheese
    "mozzarella": [300, 22.17, 2.19, 22.35, 0],       # USDA, whole milk
    "ice_cream": [207, 3.5, 23.6, 11.0, 0.7],         # USDA vanilla ice cream
    # eggs (IFCT), a 48 g egg without its shell
    "egg": [147.7, 13.43, 0.0, 10.54, 0],             # M004 egg, whole, boiled
    "egg_white": [52.6, 12.37, 0.0, 0.26, 0],         # M005
    # meat and fish, raw
    "chicken": [119, 21.39, 0, 3.08, 0],              # USDA broiler, meat only, raw (curry cut, no skin, no bone)
    "chicken_breast": [120, 22.5, 0, 2.62, 0],        # USDA breast, skinless, raw
    "chicken_mince": [143, 17.44, 0, 8.1, 0],         # USDA ground chicken, raw
    "goat": [159.9, 22.07, 0, 7.94, 0],               # O003 goat, legs (IFCT)
    "goat_mince": [188.1, 20.33, 0, 11.94, 0],        # O001 goat, shoulder (IFCT)
    "rohu": [102.3, 19.71, 0, 2.39, 0],               # S006 rohu (IFCT)
    "prawn": [90.8, 19.24, 0, 0.52, 0],               # S008 prawns, big (IFCT)
    # vegetables (IFCT)
    "potato": [69.8, 1.54, 14.89, 0.23, 1.71],        # F006
    "onion": [48.0, 1.5, 9.56, 0.24, 2.45],           # G017
    "tomato": [18.9, 0.76, 3.2, 0.25, 1.58],          # D075
    "veg": [27.0, 1.8, 3.2, 0.3, 3.2],                # mixed: cabbage C015, cauliflower D036, carrot F002, capsicum D033, beans, bhindi D056
    "peas": [81.3, 7.25, 11.88, 0.13, 6.32],          # D061 green peas
    "cucumber": [19.6, 0.71, 3.48, 0.16, 2.14],       # D043
    "spinach": [24.4, 2.14, 2.05, 0.64, 2.38],        # C033
    "greens": [27.4, 2.83, 2.23, 0.58, 3.15],         # spinach C033 + mustard leaves C026
    "methi": [34.4, 3.68, 2.17, 0.83, 4.9],           # C020
    "cauliflower": [22.9, 2.15, 2.03, 0.44, 3.71],    # D036
    "cabbage": [21.5, 1.36, 3.25, 0.12, 2.76],        # C015 cabbage, green
    "bathua": [27.7, 2.5, 2.56, 0.44, 4.01],          # C008 bathua leaves
    "radish": [32.3, 0.77, 6.56, 0.15, 2.65],         # F010
    "lauki": [11.0, 0.53, 1.68, 0.13, 2.12],          # D007
    "corn": [96, 3.41, 18.6, 1.5, 2.4],               # USDA sweet corn, cooked
    "pasta": [158, 5.8, 29.1, 0.93, 1.8],             # USDA spaghetti, cooked
    "pasta_ww": [118, 5.33, 22.0, 0.54, 4.5],         # USDA whole-wheat spaghetti, cooked
    "noodles": [138, 4.5, 24.0, 2.1, 1.2],            # USDA wheat noodles, cooked
    "bread_white": [266, 7.6, 47.9, 3.3, 2.7],        # USDA white bread
    "bread_brown": [250, 8.0, 50.0, 2.0, 6.0],        # Britannia 100% whole wheat bread label
    "pav": [279, 9.5, 48.0, 3.8, 1.9],                # USDA hamburger / dinner roll
    "sev": [507, 12.9, 28.0, 38.2, 9.1],              # besan 60 + oil 35 (fried)
}


def mix(parts, n=1.0):
    t = [0.0] * 5
    for name, g in parts:
        for i, v in enumerate(I[name]):
            t[i] += v * g / 100
    return [round(x / n, 1) for x in t]


def per(v100, g):  # a label's per-100 g values for g grams
    return [round(x * g / 100, 1) for x in v100]


def add(*vs):
    return [round(sum(v[i] for v in vs), 1) for i in range(5)]


# the oil, ghee, butter and sugar in each dish, so "no oil" and "no sugar" can take them out
OIL, SUGAR = {}, {}


def R(parts, n=1.0, key=None):
    if key:
        o = sum(g for nm, g in parts if nm in ("oil", "ghee", "butter")) / n
        s = sum(g for nm, g in parts if nm in ("sugar", "jaggery", "honey")) / n
        if o: OIL[key] = round(o, 1)
        if s: SUGAR[key] = round(s, 1)
    return mix(parts, n)


ROTI = 30.15  # a 40 g cooked phulka holds a third water: 30 g atta (cooked chapati is 30-35% moisture)

# ---------- the current list, then every change ----------
rows = json.load(open(os.path.join(HERE, "food_src.json"), encoding="utf-8"))  # the list as it stood before the changes below
byid = {r[0]: r for r in rows}
order = [r[0] for r in rows]


def upd(id, v=None, n=None, du=None, g=None, ex=None, add_al=(), drop_al=(), al=None):
    r = byid[id]
    if n: r[1] = n
    if al is not None: r[2] = al
    aliases = [a for a in r[2].split("|") if a and a not in drop_al]
    for a in add_al:
        if a not in aliases: aliases.append(a)
    r[2] = "|".join(aliases)
    if du: r[3] = du
    if g: r[4] = g
    if v: r[5] = v
    if ex is not None:
        if ex == {}: r[6:] = []
        else: r[6:] = [ex]


def new(id, n, aliases, du, g, v, ex=None, after=None):
    assert id not in byid, id
    r = [id, n, aliases, du, g, v] + ([ex] if ex else [])
    byid[id] = r
    if after: order.insert(order.index(after) + 1, id)
    else: order.append(id)
    return id


# ---- breads ----
upd("roti", R([("atta", ROTI)]), n="Roti / phulka, wheat, no ghee",
    add_al=["rotti", "rotty", "wheat roti", "atta roti", "gehu roti", "gehun roti", "gehu ki roti", "gehun ki roti", "wholewheat roti", "plain roti", "tawa roti", "rotli", "poli", "chapathi", "phulke", "fulke", "chapati roti", "normal roti", "home roti", "ghar ki roti"])
new("multigrain_roti", "Multigrain roti, no ghee", "multigrain roti|multigrain chapati|multigrain atta roti|multigrain phulka|mixed atta roti|mix atta roti", "roti", 40,
    [round(x, 1) for x in mix([("atta", ROTI * .8), ("soybean", ROTI * .05), ("besan", ROTI * .05), ("oats", ROTI * .05), ("ragi", ROTI * .05)])], {"piece": 40}, after="roti")
upd("paratha", R([("atta", 35), ("oil", 5)], key="paratha"), n="Plain paratha, 1 tsp oil or ghee", g=55, drop_al=["lachha paratha"], add_al=["tawa paratha", "triangle paratha", "tikona paratha"])
upd("aloo_paratha", R([("atta", 40), ("potato", 60), ("onion", 5), ("oil", 6)], key="aloo_paratha"), n="Aloo paratha, home, 1 tsp oil", g=115,
    drop_al=["gobi paratha", "paneer paratha", "methi paratha"], add_al=["aloo ka paratha", "potato paratha", "aalu paratha"])
new("paneer_paratha", "Paneer paratha, 1 tsp oil", "paneer paratha|paneer parantha|paneer ka paratha|stuffed paneer paratha", "piece", 110,
    R([("atta", 40), ("paneer", 40), ("onion", 8), ("oil", 6)], key="paneer_paratha"), after="aloo_paratha")
new("gobi_paratha", "Gobi paratha, 1 tsp oil", "gobi paratha|gobhi paratha|cauliflower paratha|gobi ka paratha|gobhi ka paratha|gobi parantha|gobhi parantha", "piece", 110,
    R([("atta", 40), ("cauliflower", 55), ("onion", 5), ("oil", 6)], key="gobi_paratha"), after="paneer_paratha")
new("cabbage_paratha", "Cabbage paratha (patta gobhi), 1 tsp oil", "cabbage paratha|cabbage ka paratha|cabbage parantha|bandgobhi paratha|pattagobhi paratha", "piece", 110,
    R([("atta", 40), ("cabbage", 55), ("onion", 5), ("oil", 6)], key="cabbage_paratha"), after="gobi_paratha")
new("methi_paratha", "Methi paratha, 1 tsp oil", "methi paratha|methi parantha|methi ka paratha|fenugreek paratha|methi wala paratha", "piece", 65,
    R([("atta", 35), ("methi", 15), ("curd", 5), ("oil", 5)], key="methi_paratha"), after="cabbage_paratha")
new("mooli_paratha", "Mooli paratha, 1 tsp oil", "mooli paratha|muli paratha|radish paratha|mooli ka paratha", "piece", 110,
    R([("atta", 40), ("radish", 55), ("oil", 6)], key="mooli_paratha"), after="methi_paratha")
new("egg_paratha", "Egg paratha (1 egg), 1 tsp oil", "egg paratha|anda paratha|egg parantha|mughlai paratha", "piece", 100,
    R([("atta", 35), ("egg", 48), ("onion", 10), ("oil", 6)], key="egg_paratha"), after="mooli_paratha")
upd("millet_roti", R([("jowar", 12), ("bajra", 12), ("ragi", 11)]), n="Millet roti / bhakri, no ghee", g=50,
    al="millet roti|bhakri|millet bhakri|mixed millet roti")
new("jowar_roti", "Jowar roti / bhakri, no ghee", "jowar roti|jowar ki roti|jowar bhakri|jwari bhakri|jowari roti|jonna rotte|jolada rotti|sorghum roti", "piece", 50, R([("jowar", 35)]), after="millet_roti")
new("bajra_roti", "Bajra roti / rotla, no ghee", "bajra roti|bajre ki roti|bajra bhakri|bajri bhakri|bajra rotla|bajri no rotlo|bajra rotlo|pearl millet roti", "piece", 50, R([("bajra", 35)]), after="jowar_roti")
new("ragi_roti", "Ragi / nachni roti, no ghee", "ragi roti|nachni roti|nachni bhakri|ragi rotti|ragi bhakri|finger millet roti|mandua roti", "piece", 50, R([("ragi", 35)]), after="bajra_roti")
new("makki_roti", "Makki ki roti, no ghee", "makki roti|makki ki roti|makke ki roti|makai roti|corn roti|maize roti", "piece", 55, R([("maize", 38)]), after="ragi_roti")
new("ragi_mudde", "Ragi mudde (ragi ball)", "ragi mudde|ragi ball|ragi sangati|ragi kali", "piece", 150, R([("ragi", 50)]), after="makki_roti")
upd("tandoori_roti", R([("atta", 45)]), n="Tandoori roti, no butter", add_al=["tandoori chapati"])
upd("butter_naan", R([("maida", 60), ("curd", 8), ("oil", 2), ("butter", 8)], key="butter_naan"), n="Butter naan / garlic naan", g=100)
new("naan", "Plain naan", "naan|nan|plain naan|tandoori naan", "piece", 95, R([("maida", 60), ("curd", 8), ("oil", 2)], key="naan"), after="butter_naan")
new("cheese_naan", "Cheese naan", "cheese naan|cheese garlic naan|chilli cheese naan", "piece", 125, R([("maida", 60), ("curd", 8), ("oil", 2), ("butter", 8), ("mozzarella", 25)], key="cheese_naan"), after="naan")
upd("butter_naan", drop_al=["cheese naan"])
upd("kulcha", R([("maida", 55), ("curd", 5), ("oil", 3), ("butter", 5)], key="kulcha"), n="Kulcha, plain", g=90, drop_al=["amritsari kulcha", "aloo kulcha", "paneer kulcha"])
new("aloo_kulcha", "Amritsari / aloo kulcha, with butter", "amritsari kulcha|aloo kulcha|stuffed kulcha|paneer kulcha|amritsari naan", "piece", 150,
    R([("maida", 70), ("potato", 50), ("onion", 5), ("butter", 10), ("oil", 4)], key="aloo_kulcha"), after="kulcha")
upd("missi_roti", R([("besan", 25), ("atta", 20), ("onion", 5), ("oil", 3)], key="missi_roti"), g=65)
upd("rumali_roti", R([("maida", 35)]), g=48)
upd("lachha_paratha", R([("atta", 45), ("ghee", 10)], key="lachha_paratha"), n="Lachha paratha, 2 tsp ghee")
upd("poori", R([("atta", 15), ("oil", 5)], key="poori"), n="Poori, deep-fried", ex={"plate": 100})
upd("bhatura", R([("maida", 45), ("curd", 5), ("oil", 12)], key="bhatura"))
upd("thepla", R([("atta", 20), ("besan", 5), ("methi", 5), ("curd", 3), ("oil", 4)], key="thepla"))
upd("thalipeeth", add(mix([("jowar", 8), ("bajra", 8), ("rice", 8), ("besan", 8), ("urad", 8), ("onion", 10)]), mix([("oil", 5)])), g=80)
OIL["thalipeeth"] = 5
upd("puran_poli", R([("atta", 30), ("besan", 25), ("jaggery", 25), ("ghee", 5)], key="puran_poli"), g=90)
upd("idiyappam", R([("rice", 15)]))
upd("appam", R([("rice", 25), ("coconut", 5), ("sugar", 2)], key="appam"))
upd("puttu", R([("rice", 60), ("coconut", 20)]))
upd("bread", R([("bread_brown", 25)]), n="Bread, brown / whole wheat, 1 slice", g=25,
    al="bread|toast|brown bread|wheat bread|wholewheat bread|atta bread|bread slice|toasted bread|bread toast")
new("white_bread", "Bread, white, 1 slice", "white bread|white bread slice|sandwich bread|milk bread", "slice", 25, R([("bread_white", 25)]), after="bread")
new("multigrain_bread", "Bread, multigrain, 1 slice", "multigrain bread|multi grain bread|seeded bread|whole grain bread|wholegrain bread", "slice", 25, per([255, 9.5, 42, 3.5, 6], 25), after="white_bread")
new("pav", "Pav / bun", "pav|pao|paav|bun|ladi pav|burger bun|bread roll", "piece", 40, R([("pav", 40)]), after="multigrain_bread")
new("bread_butter", "Bread butter (2 slices, 1½ tsp butter)", "bread butter|bread and butter|bread with butter|butter toast|makhan toast|butter bread", "serving", 58,
    R([("bread_white", 50), ("butter", 8)], key="bread_butter"), after="pav")
new("bread_jam", "Bread jam (2 slices, 1 tbsp jam)", "bread jam|jam bread|jam toast|bread and jam|bread with jam", "serving", 70, R([("bread_white", 50), ("jam", 20)], key="bread_jam"), after="bread_butter")
new("jam", "Jam", "jam|kissan jam|fruit jam|mixed fruit jam|marmalade|strawberry jam", "tbsp", 20, R([("jam", 20)]), after="honey" if "honey" in byid else None)

# churi: yesterday's rotis crumbled and tempered like poha (2 rotis, 1 tsp oil, onion, a few peanuts); per roti on request
new("churi", "Churi / roti poha (2 leftover rotis, 1 tsp oil)", "churi|roti churi|roti ki churi|chapati churi|chapati ki churi|choori|chuuri|roti choori|masala churi|namkeen churi|roti poha|chapati poha|roti ka poha|roti upma|chapati upma|phodnichi poli|fodnichi poli|poli upma|basi roti poha|leftover roti poha|chapati chivda|roti chivda", "plate", 110,
    R([("atta", ROTI * 2), ("oil", 5), ("onion", 20), ("peanut", 5)], key="churi"), {"roti": 55, "katori": 80}, after="roti")
new("meethi_churi", "Meethi churi (2 rotis, 2 tsp ghee, 1 tbsp sugar)", "meethi churi|meethi choori|mithi churi|meeti churi|sweet churi|gur churi|gur choori|shakkar churi|ghee shakkar roti|ghee shakkar churi|roti ghee shakkar", "plate", 105,
    R([("atta", ROTI * 2), ("ghee", 10), ("sugar", 15)], key="meethi_churi"), {"roti": 52.5, "katori": 80}, after="churi")

# ---- rice ----
upd("rice", R([("rice", 150 / 2.74)]), n="Rice, cooked")          # 1 part raw rice makes 2.74 parts cooked
upd("brown_rice", R([("brown_rice", 150 / 2.88)]))
upd("pulao", R([("rice", 49), ("ghee", 5), ("onion", 8)], key="pulao"), n="Jeera rice / plain pulao, 1 tsp ghee", drop_al=["fried rice"])
upd("khichdi", R([("rice", 30), ("moong_dal", 20), ("ghee", 5)], key="khichdi"))
upd("biryani", R([("rice", 80), ("chicken", 100), ("curd", 20), ("onion", 30), ("oil", 15)], key="biryani"), n="Chicken biryani, 1 plate (2 pieces)",
    drop_al=["mutton biryani", "egg biryani"], add_al=["chicken dum biryani", "hyderabadi biryani", "chicken biriyani", "murgh biryani"])
new("mutton_biryani", "Mutton biryani, 1 plate", "mutton biryani|mutton biriyani|gosht biryani|lamb biryani|mutton dum biryani", "plate", 350,
    R([("rice", 80), ("goat", 100), ("curd", 20), ("onion", 30), ("oil", 15)], key="mutton_biryani"), after="biryani")
new("egg_biryani", "Egg biryani, 1 plate (2 eggs)", "egg biryani|anda biryani|egg biriyani", "plate", 330,
    R([("rice", 80), ("egg", 96), ("curd", 10), ("onion", 30), ("oil", 12)], key="egg_biryani"), after="mutton_biryani")
new("veg_biryani", "Veg biryani, 1 plate", "veg biryani|vegetable biryani|veg biriyani|veg dum biryani|subz biryani|tehri|tahari", "plate", 300,
    R([("rice", 80), ("veg", 80), ("curd", 20), ("onion", 30), ("oil", 12)], key="veg_biryani"), after="egg_biryani")
new("paneer_biryani", "Paneer biryani, 1 plate", "paneer biryani|paneer biriyani|paneer dum biryani", "plate", 330,
    R([("rice", 80), ("paneer", 50), ("veg", 40), ("curd", 20), ("onion", 30), ("oil", 12)], key="paneer_biryani"), after="veg_biryani")
new("fried_rice", "Veg fried rice", "fried rice|veg fried rice|vegetable fried rice|schezwan fried rice|schezwan rice|chinese fried rice|burnt garlic fried rice", "plate", 250,
    R([("rice", 70), ("veg", 50), ("sauce", 5), ("oil", 10)], key="fried_rice"), {"katori": 150}, after="paneer_biryani")
new("egg_fried_rice", "Egg fried rice", "egg fried rice|egg schezwan fried rice|egg rice", "plate", 280,
    R([("rice", 70), ("egg", 48), ("veg", 40), ("sauce", 5), ("oil", 10)], key="egg_fried_rice"), {"katori": 150}, after="fried_rice")
new("chicken_fried_rice", "Chicken fried rice", "chicken fried rice|chicken schezwan fried rice|chicken schezwan rice", "plate", 300,
    R([("rice", 70), ("chicken", 70), ("veg", 40), ("sauce", 5), ("oil", 10)], key="chicken_fried_rice"), {"katori": 150}, after="egg_fried_rice")
upd("curd_rice", R([("rice", 29), ("curd", 60), ("oil", 2)], key="curd_rice"))
upd("bisi_bele_bath", R([("rice", 40), ("toor", 20), ("veg", 50), ("ghee", 8), ("tomato", 15)], key="bisi_bele_bath"))
upd("pongal", R([("rice", 30), ("moong_dal", 12), ("ghee", 7), ("cashew", 3)], key="pongal"))
upd("poha", R([("poha", 50), ("oil", 7), ("peanut", 8), ("onion", 20), ("potato", 15)], key="poha"))
upd("upma", R([("sooji", 50), ("oil", 8), ("onion", 15), ("veg", 15), ("peanut", 5)], key="upma"))
new("sabudana_khichdi", "Sabudana khichdi, 1 plate", "sabudana khichdi|sago khichdi|sabudana khichadi|saboodana khichdi|sabudana", "plate", 200,
    R([("sago", 60), ("peanut", 20), ("potato", 40), ("ghee", 10)], key="sabudana_khichdi"), after="upma")
upd("oats", R([("oats", 40)]), n="Oats, dry (40 g)")
new("oats_milk", "Oats porridge with milk (40 g oats, 1 tsp sugar)", "milk oats|oats porridge|oatmeal with milk|porridge with milk|oats kheer", "katori", 250,
    R([("oats", 40), ("toned_milk", 200), ("sugar", 5)], key="oats_milk"), after="oats")
upd("dalia", R([("bulgur", 40)]))

# ---- South Indian, batter ----
upd("idli", R([("rice", 13), ("urad", 4)]), ex={"plate": 80})
upd("dosa", R([("rice", 26), ("urad", 9), ("oil", 5)], key="dosa"), drop_al=["neer dosa"], ex={"plate": 80})
upd("masala_dosa", R([("rice", 26), ("urad", 9), ("potato", 70), ("onion", 10), ("oil", 9)], key="masala_dosa"), n="Masala dosa", g=190,
    add_al=["mysore masala dosa", "masale dose", "paper masala dosa"])
new("rava_dosa", "Rava dosa", "rava dosa|rawa dosa|sooji dosa|suji dosa|onion rava dosa", "piece", 100,
    R([("sooji", 20), ("rice", 15), ("maida", 5), ("oil", 7)], key="rava_dosa"), after="masala_dosa")
new("neer_dosa", "Neer dosa", "neer dosa|neer dose|rice dosa", "piece", 60, R([("rice", 25), ("oil", 2)], key="neer_dosa"), after="rava_dosa")
new("paniyaram", "Paniyaram / appe, 1 piece", "paniyaram|kuzhi paniyaram|appe|appam pan|gunta ponganalu|paddu|guliyappa", "piece", 20,
    R([("rice", 6), ("urad", 2), ("oil", 1.5)], key="paniyaram"), after="neer_dosa")
upd("besan_chilla", R([("besan", 30), ("onion", 10), ("tomato", 10), ("oil", 5)], key="besan_chilla"))
upd("moong_chilla", R([("moong_dal", 30), ("onion", 10), ("tomato", 10), ("oil", 5)], key="moong_chilla"))
upd("paneer_tikka", R([("paneer", 120), ("curd", 15), ("besan", 5), ("veg", 30), ("oil", 6)], key="paneer_tikka"), n="Paneer tikka (about 6 pieces, 120 g paneer)")
upd("uttapam", R([("rice", 35), ("urad", 12), ("onion", 15), ("tomato", 10), ("oil", 5)], key="uttapam"))
upd("vada", R([("urad", 15), ("oil", 6)], key="vada"), ex={"plate": 80})
upd("sambar", R([("toor", 12), ("veg", 50), ("onion", 10), ("tomato", 15), ("oil", 3)], key="sambar"))
new("rasam", "Rasam", "rasam|saaru|tomato rasam|pepper rasam|charu|chaaru|lemon rasam", "katori", 150,
    R([("tomato", 40), ("toor", 5), ("oil", 2)], key="rasam"), after="sambar")

# ---- dal and curries ----
upd("dal", R([("toor", 30), ("onion", 10), ("tomato", 15), ("oil", 4)], key="dal"), n="Dal with tadka (toor, moong, masoor), 1 tsp oil")
upd("dal_makhani", R([("urad_whole", 25), ("rajma", 5), ("butter", 8), ("cream", 10), ("oil", 3), ("tomato", 30), ("onion", 15)], key="dal_makhani"), n="Dal makhani, home (butter + cream)")
upd("rajma", R([("rajma", 35), ("onion", 20), ("tomato", 20), ("oil", 6)], key="rajma"))
upd("chole", R([("kabuli", 35), ("onion", 20), ("tomato", 20), ("oil", 6)], key="chole"))
new("chole_bhature", "Chole bhature, 1 plate (2 bhature)", "chole bhature|chole bhatura|chhole bhature|chola bhatura|chana bhatura", "plate", 290,
    add(R([("kabuli", 35), ("onion", 20), ("tomato", 20), ("oil", 6)]), R([("maida", 90), ("curd", 10), ("oil", 24)])), after="chole")
OIL["chole_bhature"] = 30
upd("kadhi", R([("curd", 60), ("besan", 10), ("sugar", 2), ("oil", 5)], key="kadhi"), drop_al=["kadhi pakora"])
new("kadhi_pakora", "Kadhi pakora", "kadhi pakora|kadhi pakoda|punjabi kadhi|kadhi with pakora|pakode wali kadhi", "katori", 180,
    R([("curd", 60), ("besan", 25), ("onion", 5), ("oil", 11)], key="kadhi_pakora"), after="kadhi")
upd("sprouts", R([("moong_whole", 30)]))
upd("moong_usal", R([("moong_whole", 40), ("onion", 20), ("tomato", 15), ("oil", 5)], key="moong_usal"))
upd("legume_curry", R([("chana_whole", 35), ("onion", 20), ("tomato", 20), ("oil", 6)], key="legume_curry"))
upd("roasted_chana", per([304, 19.9, 41.9, 5.4, 26.7], 30), n="Roasted chana", add_al=["chana jor garam", "bhuna chana with skin"])   # B002, dried to 3% water
upd("soya_chunks", per(I["soya_chunks"], 30))
upd("soya_curry", R([("soya_chunks", 30), ("onion", 20), ("tomato", 20), ("oil", 5)], key="soya_curry"))
upd("soybean", [round(x / 2.2, 1) for x in I["soybean"]])        # 1 part dry beans makes 2.2 parts boiled
upd("soybean_roasted", per([round(x * 1.035, 1) for x in I["soybean"]], 30))
upd("paneer", per(I["paneer"], 50), n="Paneer, full-fat (Amul)")
new("paneer_hp", "Paneer, high-protein / low-fat (Amul)", "high protein paneer|amul high protein paneer|low fat paneer|lite paneer|light paneer|skimmed milk paneer|diet paneer", "serving", 50, per(I["paneer_hp"], 50), {"piece": 25, "cube": 15}, after="paneer")
upd("paneer_sabzi", R([("paneer", 75), ("onion", 25), ("tomato", 25), ("veg", 15), ("oil", 5)], key="paneer_sabzi"), drop_al=["matar paneer"])
new("matar_paneer", "Matar paneer", "matar paneer|mutter paneer|paneer matar|peas paneer", "katori", 150,
    R([("paneer", 50), ("peas", 40), ("onion", 25), ("tomato", 35), ("oil", 6)], key="matar_paneer"), after="paneer_sabzi")
upd("paneer_butter_masala", R([("paneer", 60), ("butter", 5), ("cream", 10), ("tomato", 60), ("cashew", 5), ("oil", 4), ("onion", 10), ("sugar", 2)], key="paneer_butter_masala"))
upd("tofu", per([144, 17.3, 0.5, 8.7, 2.3], 100))               # USDA tofu, firm (calcium sulfate)
upd("tofu_seared", add(per([144, 17.3, 0.5, 8.7, 2.3], 100), mix([("oil", 5)])))
upd("tofu_bhurji", add(per([144, 17.3, 0.5, 8.7, 2.3], 100), mix([("oil", 5), ("onion", 25), ("tomato", 20)])))
upd("sabzi", R([("veg", 115), ("oil", 5)], key="sabzi"))
upd("aloo_sabzi", R([("potato", 130), ("onion", 8), ("tomato", 7), ("oil", 6)], key="aloo_sabzi"))
upd("veg_curry", R([("veg", 120), ("onion", 15), ("tomato", 15), ("oil", 7.5)], key="veg_curry"))
upd("aloo_curry", R([("potato", 90), ("tomato", 30), ("onion", 10), ("oil", 7.5)], key="aloo_curry"))
upd("saag", R([("greens", 200), ("maize", 8), ("onion", 15), ("oil", 7)], key="saag"))
upd("dum_aloo", R([("potato", 100), ("curd", 20), ("onion", 15), ("tomato", 20), ("oil", 12)], key="dum_aloo"))
upd("malai_kofta", R([("paneer", 30), ("potato", 30), ("maida", 5), ("cream", 20), ("cashew", 8), ("onion", 25), ("tomato", 25), ("oil", 10)], key="malai_kofta"))
upd("veg_kofta", R([("lauki", 60), ("besan", 15), ("onion", 25), ("tomato", 25), ("oil", 13)], key="veg_kofta"))
upd("chilli_paneer", R([("paneer", 75), ("cornflour", 10), ("veg", 40), ("sauce", 15), ("oil", 13)], key="chilli_paneer"))
upd("veg_manchurian", R([("veg", 60), ("maida", 10), ("cornflour", 10), ("sauce", 15), ("oil", 13)], key="veg_manchurian"), n="Veg manchurian, gravy",
    drop_al=["gobi manchurian"], add_al=["manchurian gravy", "veg manchurian gravy"])
new("manchurian_dry", "Manchurian, dry (gobi or veg)", "manchurian dry|veg manchurian dry|dry manchurian|gobi manchurian|gobi manchurian dry|cauliflower manchurian|baby corn manchurian|mushroom manchurian", "plate", 150,
    R([("veg", 90), ("maida", 15), ("cornflour", 10), ("sauce", 10), ("oil", 14)], key="manchurian_dry"), after="veg_manchurian")
upd("honey_chilli_potato", R([("potato", 120), ("cornflour", 10), ("honey", 10), ("sauce", 5), ("sesame", 2), ("oil", 15)], key="honey_chilli_potato"))

# ---- eggs ----
upd("egg", R([("egg", 48)]), n="Egg, whole, boiled or poached", g=48, ex={"piece": 48})
new("egg_white", "Egg white, 1", "egg white|egg whites|boiled egg white|anda safedi|egg white only|egg safedi", "white", 30, R([("egg_white", 30)]), {"piece": 30, "egg": 30}, after="egg")
new("fried_egg", "Fried egg / half fry (1 egg, ½ tsp oil)", "fried egg|halffry|half fried egg|bullseye|bulls eye|sunny side up|egg fry|anda fry|fry egg|egg half fry|full fry", "egg", 51,
    R([("egg", 48), ("oil", 3)], key="fried_egg"), {"piece": 51}, after="egg_white")
upd("omelette", R([("egg", 96), ("onion", 15), ("tomato", 15), ("oil", 5)], key="omelette"))
new("egg_curry", "Egg curry (2 eggs + gravy)", "egg curry|anda curry|egg masala|anda masala|egg gravy|egg masala curry|dimer curry|muttai kuzhambu", "katori", 200,
    R([("egg", 96), ("onion", 30), ("tomato", 40), ("oil", 8)], key="egg_curry"), after="omelette")
new("bread_omelette", "Bread omelette (2 eggs, 2 slices)", "bread omelette|bread omlet|bread omelet|omelette sandwich|egg bread|bread anda|anda bread", "serving", 180,
    R([("bread_white", 50), ("egg", 96), ("onion", 15), ("tomato", 10), ("oil", 6)], key="bread_omelette"), after="egg_curry")
new("egg_sandwich", "Egg sandwich (2 eggs, mayo)", "egg sandwich|egg mayo sandwich|anda sandwich|boiled egg sandwich", "piece", 175,
    R([("bread_white", 50), ("egg", 96), ("mayo", 10), ("cucumber", 20)], key="egg_sandwich"), after="bread_omelette")
new("french_toast", "French toast, 1 slice", "french toast|eggy bread|bombay toast|egg toast", "slice", 60,
    R([("bread_white", 25), ("egg", 24), ("toned_milk", 10), ("butter", 4)], key="french_toast"), after="egg_sandwich")

# ---- chicken ----
COOKED_CHICKEN = [190, 28.9, 0, 7.4, 0]       # USDA broiler, meat only, roasted
upd("chicken_breast", per([165, 31.0, 0, 3.6, 0], 100), n="Chicken breast, cooked, no skin",   # USDA breast, roasted
    al="chicken breast|grilled chicken breast|boiled chicken breast|cooked chicken breast|grilled chicken|boiled chicken|chicken breast grilled|tandoori chicken breast")
new("chicken_breast_raw", "Chicken breast, raw weight", "raw chicken breast|chicken breast raw|uncooked chicken breast|raw chicken|chicken raw", "serving", 100, per(I["chicken_breast"], 100), after="chicken_breast")
new("chicken_cooked", "Chicken, cooked meat (curry cut, no bone)", "cooked chicken|chicken pieces|chicken meat|boneless chicken|chicken boneless|shredded chicken|roast chicken|chicken leg|chicken thigh|chicken drumstick", "serving", 100, COOKED_CHICKEN, {"piece": 40}, after="chicken_breast_raw")
upd("chicken_curry", R([("chicken", 100), ("onion", 40), ("tomato", 40), ("oil", 10)], key="chicken_curry"), n="Chicken curry, home (100 g chicken + gravy)",
    drop_al=["butter chicken"], add_al=["murgh curry", "chicken korma", "chicken handi", "chicken do pyaza", "chicken rogan josh", "chicken kosha", "chicken sukka", "chettinad chicken", "chicken stew"], ex={"piece": 80})
new("butter_chicken", "Butter chicken", "butter chicken|murgh makhani|chicken makhani|chicken tikka masala|makhani chicken", "katori", 200,
    R([("chicken", 100), ("butter", 10), ("cream", 20), ("tomato", 60), ("onion", 15), ("oil", 5)], key="butter_chicken"), {"piece": 80}, after="chicken_curry")
new("chicken_keema", "Chicken keema", "chicken keema|chicken kheema|chicken mince|keema chicken|chicken qeema", "katori", 150,
    R([("chicken_mince", 100), ("onion", 25), ("tomato", 15), ("peas", 15), ("oil", 8)], key="chicken_keema"), after="butter_chicken")
upd("chicken_tikka", R([("chicken", 200), ("curd", 20), ("besan", 3), ("oil", 5)], key="chicken_tikka"), n="Chicken tikka, boneless (about 6 pieces)",
    drop_al=["tandoori chicken", "chicken tandoori", "tangdi kebab", "chicken seekh kebab"], ex={"piece": 25})
new("tandoori_chicken", "Tandoori chicken, 1 leg piece", "tandoori chicken|chicken tandoori|tangdi kebab|tangri kebab|chicken leg piece|leg piece|tandoori leg|half tandoori|tandoori murgh", "piece", 110,
    add(per([191, 27.0, 0, 8.4, 0], 100), mix([("curd", 10), ("oil", 2)])), after="chicken_tikka")     # USDA leg, meat only, roasted
new("chicken_seekh", "Chicken seekh kebab, 1", "chicken seekh kebab|chicken seekh|chicken seekh kabab|chicken kebab roll", "piece", 50,
    R([("chicken_mince", 62), ("onion", 5), ("oil", 2)], key="chicken_seekh"), after="tandoori_chicken")
upd("chicken_65", R([("chicken", 150), ("cornflour", 15), ("curd", 10), ("oil", 15)], key="chicken_65"))
new("chilli_chicken", "Chilli chicken, dry", "chilli chicken|chili chicken|chicken chilli|chicken manchurian|dragon chicken|chilli chicken dry|chilli chicken gravy", "plate", 150,
    R([("chicken", 120), ("cornflour", 10), ("veg", 25), ("sauce", 15), ("oil", 15)], key="chilli_chicken"), after="chicken_65")
new("chicken_lollipop", "Chicken lollipop, 1", "chicken lollipop|lollipop chicken|drums of heaven|chicken lollypop", "piece", 45,
    R([("chicken", 30), ("cornflour", 5), ("oil", 6)], key="chicken_lollipop"), after="chilli_chicken")
new("chicken_wings", "Chicken wing, fried, 1", "chicken wings|chicken wing|wings|bbq wings|buffalo wings|hot wings|fried wings", "piece", 32, per([321, 26.1, 2.4, 22.2, 0.1], 32), after="chicken_lollipop")  # USDA wing, fried, flour
new("fried_chicken", "Fried chicken, 1 piece (KFC-style)", "fried chicken|kfc|kfc chicken|crispy fried chicken|chicken fry|fried chicken piece|hot and crispy|zinger strips", "piece", 120, [290, 25, 9, 17, 0.5], after="chicken_wings")
new("chicken_nuggets", "Chicken nugget, 1", "chicken nuggets|nuggets|chicken nugget|mcnuggets|popcorn chicken|chicken popcorn|chicken strips", "piece", 16, [42, 2.3, 2.5, 2.5, 0.2], after="fried_chicken")   # McDonald's: 4 for 168 kcal
new("chicken_soup", "Chicken soup", "chicken soup|chicken clear soup|chicken sweet corn soup|chicken manchow soup|chicken hot and sour soup|chicken shorba|murgh shorba|chicken broth|chicken noodle soup", "bowl", 250,
    R([("chicken", 40), ("veg", 30), ("cornflour", 5), ("oil", 2)], key="chicken_soup"), {"katori": 250}, after="chicken_nuggets")
new("chicken_salad", "Chicken salad (80 g chicken)", "chicken salad|grilled chicken salad|chicken caesar|chicken caesar salad", "plate", 240,
    add(per([165, 31.0, 0, 3.6, 0], 80), mix([("cucumber", 70), ("tomato", 50), ("onion", 20), ("oil", 5)])), after="chicken_soup")
OIL["chicken_salad"] = 5
new("chicken_sandwich", "Chicken sandwich (mayo)", "chicken sandwich|chicken mayo sandwich|grilled chicken sandwich|chicken club sandwich|chicken tikka sandwich", "piece", 130,
    add(mix([("bread_white", 50), ("mayo", 10), ("cucumber", 20)]), per(COOKED_CHICKEN, 50)), after="chicken_salad")
upd("chicken_roll", add(mix([("maida", 50), ("oil", 6), ("onion", 20), ("mayo", 10), ("sauce", 5)]), per([202, 29.3, 1.6, 8.0, 0.3], 70)), n="Chicken roll / shawarma")
OIL["chicken_roll"] = 6
new("chicken_momos", "Chicken momos, steamed (6)", "chicken momos|chicken momo|chicken dumplings|chicken steamed momos|steamed chicken momos", "plate", 180, per([47.6, 2.4, 5.8, 1.7, 0.5], 600), {"piece": 30}, after="chicken_roll")   # per 30 g momo
new("chicken_momos_fried", "Chicken momos, fried (6)", "fried chicken momos|chicken fried momos|chicken fry momos|chicken kurkure momos", "plate", 195, add(per([47.6, 2.4, 5.8, 1.7, 0.5], 600), mix([("oil", 27)])), {"piece": 32.5}, after="chicken_momos")
OIL["chicken_momos_fried"] = 27
new("chicken_noodles", "Chicken hakka noodles", "chicken noodles|chicken hakka noodles|chicken chowmein|chicken chow mein|chicken schezwan noodles|chicken chilli garlic noodles", "plate", 310,
    add(R([("noodles", 180), ("veg", 60), ("sauce", 8), ("oil", 10)]), per(COOKED_CHICKEN, 60)), after="chicken_momos_fried")
OIL["chicken_noodles"] = 10
new("chicken_pasta", "Chicken pasta, white sauce", "chicken pasta|chicken alfredo|chicken white sauce pasta|chicken penne|chicken red sauce pasta", "plate", 310,
    add(R([("pasta", 150), ("toned_milk", 80), ("butter", 8), ("maida", 6), ("veg", 30), ("cheese", 10)]), per(COOKED_CHICKEN, 60)), after="chicken_noodles")
OIL["chicken_pasta"] = 8
new("chicken_pizza", "Pizza, chicken (tikka / BBQ), 1 medium slice", "chicken pizza|chicken tikka pizza|chicken dominator|pepper barbecue chicken|bbq chicken pizza|chicken sausage pizza|pepperoni pizza|chicken golden delight|non veg pizza|chicken supreme|chicken pepperoni pizza", "slice", 90, per([275, 12.2, 33.7, 10.1, 1.8], 90), {"piece": 90}, after="chicken_pasta")   # Pizza Hut India, chicken tikka, medium

# ---- fish, prawns ----
upd("fish_curry", R([("rohu", 100), ("onion", 30), ("tomato", 30), ("oil", 10)], key="fish_curry"), n="Fish curry, home (100 g fish + gravy)", add_al=["machli curry", "fish masala", "fish gravy", "macher kalia"], ex={"piece": 100})
upd("fish_fry", R([("rohu", 100), ("sooji", 10), ("oil", 7)], key="fish_fry"), n="Fish fry, 1 piece", g=95, drop_al=["fish tikka"],
    add_al=["surmai fry", "pomfret fry", "bangda fry", "mackerel fry", "rava fry", "fish tawa fry", "machli fry", "macher bhaja", "fish fry piece"])
new("fish_cooked", "Fish, cooked (by weight)", "cooked fish|steamed fish|baked fish|fish fillet|basa|basa fish|basa fillet|fish meat|boiled fish|fish piece", "serving", 100, [round(x / 0.75, 1) for x in I["rohu"]], {"piece": 80}, after="fish_fry")   # rohu, 25% water lost
new("grilled_fish", "Grilled fish (1 tsp oil)", "grilled fish|fish grill|pan seared fish|pan fried fish|grilled basa|grilled pomfret|fish steak", "serving", 125,
    add([round(x * 120 / 75, 1) for x in I["rohu"]], mix([("oil", 4)])), after="fish_cooked")
OIL["grilled_fish"] = 4
new("fish_tikka", "Fish tikka, 1 piece", "fish tikka|tandoori fish|fish tandoori|fish kebab|amritsari fish", "piece", 30,
    R([("rohu", 40), ("curd", 3), ("besan", 1), ("oil", 1)], key="fish_tikka"), {"plate": 180}, after="grilled_fish")
new("fish_fingers", "Fish finger, 1", "fish fingers|fish finger|fish sticks|fish stick", "piece", 25, per([277, 10.9, 24.0, 15.0, 1.2], 25), after="fish_tikka")   # USDA fish sticks
new("tuna", "Tuna, canned in water (drained)", "tuna|canned tuna|tuna in water|tuna can|tinned tuna", "serving", 100, [116, 25.5, 0, 0.8, 0], {"can": 130}, after="fish_fingers")   # USDA
new("salmon", "Salmon, cooked", "salmon|grilled salmon|salmon fillet|baked salmon", "serving", 100, [206, 22.1, 0, 12.4, 0], after="tuna")   # USDA Atlantic, farmed, cooked
new("prawn_curry", "Prawn curry (100 g prawns)", "prawn curry|prawns curry|jhinga curry|prawn masala|shrimp curry|chingri malai curry|prawn gravy|chemmeen curry", "katori", 200,
    R([("prawn", 100), ("onion", 30), ("tomato", 30), ("coconut", 15), ("oil", 10)], key="prawn_curry"), after="salmon")
new("prawn_fry", "Prawn fry", "prawn fry|prawns fry|fried prawns|prawn tawa fry|prawn koliwada|chingri bhaja|shrimp fry|prawn rava fry", "serving", 90,
    R([("prawn", 100), ("sooji", 8), ("oil", 8)], key="prawn_fry"), after="prawn_curry")
new("prawns_cooked", "Prawns, cooked (by weight)", "cooked prawns|boiled prawns|prawns|shrimps|steamed prawns", "serving", 100, [round(x / 0.75, 1) for x in I["prawn"]], after="prawn_fry")

# ---- mutton ----
upd("mutton_curry", R([("goat", 100), ("onion", 30), ("tomato", 30), ("oil", 10)], key="mutton_curry"), n="Mutton curry, home (100 g meat + gravy)",
    drop_al=["keema", "mutton keema"], add_al=["mutton masala", "gosht curry", "mutton korma", "laal maas", "mutton handi", "bhuna gosht", "mutton kosha", "mutton rassa", "goat meat curry"], ex={"piece": 70})
new("mutton_keema", "Mutton keema", "keema|mutton keema|kheema|keema matar|qeema|mince curry|lamb mince|keema curry|gosht keema", "katori", 150,
    R([("goat_mince", 100), ("onion", 25), ("tomato", 15), ("peas", 15), ("oil", 8)], key="mutton_keema"), after="mutton_curry")
new("mutton_cooked", "Mutton, cooked meat (by weight)", "cooked mutton|mutton pieces|mutton meat|boneless mutton|mutton boneless|lamb meat|goat meat", "serving", 100, [round(x / 0.7, 1) for x in I["goat"]], {"piece": 35}, after="mutton_keema")
upd("kebab", R([("goat_mince", 62), ("onion", 5), ("oil", 2)], key="kebab"), n="Seekh kebab (mutton), 1", drop_al=["shami kebab", "galouti kebab", "reshmi kebab"])
new("shami_kebab", "Shami / galouti kebab, 1", "shami kebab|shami kabab|galouti kebab|galouti kabab|shammi kebab", "piece", 40,
    R([("goat_mince", 30), ("besan", 8), ("egg", 5), ("oil", 4)], key="shami_kebab"), after="kebab")

# ---- dairy, drinks ----
upd("curd", R([("curd", 150)]), n="Curd / dahi, home-set, toned milk")
new("curd_packaged", "Curd, packaged (Amul Masti Dahi)", "amul dahi|masti dahi|amul masti dahi|packaged dahi|packet dahi|packaged curd|store curd|mother dairy dahi|nestle dahi|dahi packet|curd packet", "katori", 150, per(I["dahi_pack"], 150), {"cup": 200, "tbsp": 15}, after="curd")
upd("greek_yogurt", per([97, 9.0, 4.0, 5.0, 0], 100))
upd("raita", R([("curd", 120), ("cucumber", 30)]), drop_al=["boondi raita"], add_al=["dahi raita", "dahi ka raita", "plain raita", "mix raita", "mixed raita"])
new("bathua_raita", "Bathua raita (home curd)", "bathua raita|bathua ka raita|bathue ka raita|bathuwa raita|bathue raita|bathwa raita|bathua dahi", "katori", 150, R([("curd", 110), ("bathua", 40)]), after="raita")
new("boondi_raita", "Boondi raita", "boondi raita|bundi raita|boondi dahi", "katori", 150, R([("curd", 120), ("besan", 8), ("oil", 5)], key="boondi_raita"), after="raita")
upd("chaas", R([("curd", 85)]))
upd("lassi", R([("curd", 180), ("sugar", 25)], key="lassi"), drop_al=["mango lassi"])
new("mango_lassi", "Mango lassi", "mango lassi|aam lassi|mango yogurt shake", "glass", 250, R([("curd", 150), ("sugar", 15)], key="mango_lassi") and add(R([("curd", 150), ("sugar", 15)]), per([48.3, 0.55, 9.8, 0.54, 1.8], 80)), after="lassi")
upd("lassi_ns", R([("curd", 180)]))
upd("milk", R([("toned_milk", 250)]), n="Milk, toned (3% fat)", drop_al=["double toned milk"])
new("milk_dt", "Milk, double toned (1.5% fat)", "double toned milk|low fat milk|toned low fat milk", "glass", 250, R([("dt_milk", 250)]), {"cup": 200}, after="milk")
new("milk_skim", "Milk, skimmed", "skimmed milk|skim milk|fat free milk|zero fat milk|no fat milk", "glass", 250, R([("skim_milk", 250)]), {"cup": 200}, after="milk_dt")
new("milk_cow", "Cow milk (3.5% fat)", "cow milk|gai ka doodh|desi cow milk|a2 milk", "glass", 250, R([("cow_milk", 250)]), {"cup": 200}, after="milk_skim")
upd("milk_full", R([("full_milk", 250)]), n="Full-cream / buffalo milk (6% fat)")
upd("chai", R([("toned_milk", 75), ("sugar", 5)], key="chai"))
upd("chai_ns", R([("toned_milk", 75)]))
upd("coffee", R([("toned_milk", 100), ("sugar", 5)], key="coffee"))
upd("coffee_ns", R([("toned_milk", 100)]))
upd("shake", R([("toned_milk", 180), ("sugar", 15)], key="shake") and add(R([("toned_milk", 180), ("sugar", 15)]), per([60, 0.8, 13.5, 0.3, 1.5], 60)),
    drop_al=["cold coffee", "chocolate shake", "oreo shake"])
new("cold_coffee", "Cold coffee (milk, sugar)", "cold coffee|iced coffee|coffee shake|cold coffee with milk", "glass", 250, R([("toned_milk", 200), ("sugar", 15)], key="cold_coffee"), after="shake")
new("thick_shake", "Thick shake with ice cream (Oreo, KitKat, chocolate)", "thick shake|thickshake|oreo shake|kitkat shake|chocolate shake|keventers|ice cream shake|milkshake with ice cream|brownie shake", "glass", 350,
    R([("toned_milk", 250), ("ice_cream", 60), ("sugar", 20), ("bread_white", 0)], key="thick_shake") and add(R([("toned_milk", 250), ("ice_cream", 60), ("sugar", 20)]), per([480, 5.5, 69, 20, 2.5], 15)), after="cold_coffee")
new("hot_chocolate", "Hot chocolate (milk, cocoa, sugar)", "hot chocolate|hot cocoa|cocoa|drinking chocolate|hot choco|choco drink", "cup", 225, R([("toned_milk", 200), ("sugar", 15)], key="hot_chocolate") and add(R([("toned_milk", 200), ("sugar", 15)]), [22, 1.9, 1.0, 1.4, 3.4]), after="cold_coffee")
new("haldi_doodh", "Haldi doodh / turmeric milk", "haldi doodh|haldi milk|turmeric milk|golden milk|haldi wala doodh", "glass", 205, R([("toned_milk", 200), ("jaggery", 5)], key="haldi_doodh"), {"cup": 155}, after="thick_shake")
upd("choco_milk", R([("toned_milk", 200)]) and add(R([("toned_milk", 200)]), per([387, 7.0, 85, 1.8, 3.0], 20)), g=220)
upd("nimbu_pani", R([("sugar", 15)], key="nimbu_pani") and [62, 0.1, 15.7, 0, 0.1])
upd("sugarcane", per([57.8, 0.16, 13.11, 0.4, 0.56], 250))       # I002 sugarcane juice
upd("coconut_water", per([15.3, 0.26, 3.16, 0.16, 0], 250), ex={"cup": 200, "piece": 300})   # K002 coconut water
new("mango_drink", "Mango drink (Frooti / Maaza)", "frooti|maaza|slice|mango drink|mango frooti|mango juice tetra|mango juice", "glass", 250, [158, 0, 39.5, 0, 0], {"pack": 200}, after="juice")
new("packaged_juice", "Packaged juice (Real / Tropicana)", "packaged juice|real juice|tropicana|tetra pack juice|real fruit juice|paper boat", "glass", 250, [125, 0.5, 30.5, 0, 0.3], {"pack": 200}, after="mango_drink")
new("iced_tea", "Iced tea, sweetened", "iced tea|ice tea|lipton ice tea|lemon iced tea|peach iced tea", "glass", 250, [85, 0, 21, 0, 0], after="packaged_juice")
new("lemon_tea", "Lemon tea (with sugar)", "lemon tea|nimbu chai|lemon black tea|honey lemon tea", "cup", 150, [32, 0, 8, 0, 0], after="iced_tea")
new("energy_drink", "Energy drink (Red Bull, 250 ml)", "red bull|redbull|energy drink|monster|sting|monster energy", "can", 250, [113, 0, 27.5, 0, 0], {"glass": 250}, after="lemon_tea")
new("spirits", "Whisky / vodka / rum, 1 peg (30 ml)", "whisky|whiskey|vodka|rum|gin|brandy|tequila|scotch|old monk|daru|alcohol peg", "peg", 30, [67, 0, 0, 0, 0], after="wine")
upd("beer", ex={"bottle": 650, "can": 500, "pint": 330})
upd("cola", ex={"can": 300, "bottle": 500})
upd("diet_cola", ex={"can": 300, "bottle": 500})

# ---- fruit (IFCT, edible part) ----
upd("banana", R([]) and per([105.2, 1.23, 23.63, 0.33, 1.94], 100), n="Banana, medium (100 g peeled)", g=100)   # E012 robusta
new("banana_small", "Banana, small elaichi / yelakki", "elaichi banana|elaichi kela|yelakki banana|small banana elaichi|chini champa|poovan banana|elakki", "piece", 40, per([106.4, 1.49, 23.41, 0.35, 2.33], 40), after="banana")   # E010 poovam
upd("apple", per([62.4, 0.29, 13.11, 0.64, 2.59], 150), g=150)      # E001
upd("papaya", per([23.9, 0.42, 4.61, 0.16, 2.83], 150), ex={"slice": 100})   # E049
upd("orange", per([37.3, 0.7, 7.92, 0.13, 1.29], 130))              # E047
upd("guava", per([44.4, 1.44, 5.13, 0.32, 8.59], 110), g=110)       # E028
upd("mango", per([48.3, 0.55, 9.8, 0.54, 1.8], 150), du="piece", g=150, ex={"katori": 150})   # E036-E042, average
upd("pomegranate", per([54.7, 1.33, 11.58, 0.15, 2.83], 160), du="piece", g=160, ex={"katori": 100})   # E055, arils of one pomegranate
upd("dates", per([310.9, 2.38, 72.67, 0.35, 9.1], 8))              # E018
new("medjool_date", "Medjool date, 1", "medjool date|medjool dates|medjool|ajwa dates|mabroom dates", "piece", 24, per([277, 1.81, 68.3, 0.15, 6.7], 24), after="dates")   # USDA
upd("fruit", [62, 0.7, 13.5, 0.3, 2.5])
new("sweet_potato", "Sweet potato, boiled or roasted", "shakarkandi|sweet potato|shakarkand|ratalu|boiled sweet potato|roasted sweet potato|shakarkandi chaat|baked sweet potato", "piece", 150, per([109.0, 1.33, 24.25, 0.26, 3.99], 150), {"katori": 120}, after="fruit")   # F013
new("bhutta", "Bhutta / corn on the cob", "bhutta|corn on the cob|corn cob|roasted corn|bhutta roasted|makai bhutta|boiled corn|corn|makka|makai|sweet corn|american corn|sweetcorn", "piece", 100, R([("corn", 100)]), {"katori": 120, "cup": 150}, after="sweet_potato")
new("grapes", "Grapes", "grapes|grape|angoor|angur|green grapes|black grapes", "katori", 100, per([53.5, 0.62, 11.81, 0.26, 1.28], 100), {"piece": 5}, after="fruit")   # E026
new("watermelon", "Watermelon", "watermelon|tarbooz|tarbuj|kalingad|water melon", "katori", 150, per([20.3, 0.6, 3.86, 0.16, 0.7], 150), {"slice": 250}, after="grapes")   # E065
new("pineapple", "Pineapple", "pineapple|ananas|ananas slices", "katori", 120, per([43.0, 0.52, 9.42, 0.16, 3.46], 120), {"slice": 60}, after="watermelon")   # E053
new("chikoo", "Chikoo / sapota", "chikoo|chiku|sapota|sapodilla|chickoo", "piece", 80, per([73.4, 0.92, 13.9, 1.26, 9.6], 80), after="pineapple")   # E060
new("pear", "Pear / nashpati", "pear|pears|nashpati|naspati|babugosha", "piece", 150, per([37.5, 0.36, 8.09, 0.27, 4.48], 150), after="chikoo")   # E051
new("muskmelon", "Muskmelon / kharbuja", "muskmelon|musk melon|kharbuja|kharbooja|cantaloupe|melon", "katori", 150, per([23.2, 0.42, 4.24, 0.35, 1.51], 150), {"slice": 150}, after="pear")   # E045
new("litchi", "Litchi, 1", "litchi|lychee|lichi|litchis|lychees", "piece", 15, per([53.8, 0.99, 11.41, 0.26, 1.34], 15), after="muskmelon")   # E035
new("custard_apple", "Custard apple / sitaphal", "custard apple|sitaphal|sharifa|seetaphal|ramphal", "piece", 100, per([98.9, 1.62, 20.38, 0.67, 5.1], 100), after="litchi")   # E016
new("plum", "Plum / aloo bukhara", "plum|plums|aloo bukhara|alubukhara", "piece", 60, per([56.9, 0.64, 12.1, 0.4, 2.07], 60), after="custard_apple")   # E054
new("peach", "Peach / aadu", "peach|peaches|aadu|aru", "piece", 130, per([40.2, 0.86, 7.82, 0.37, 2.13], 130), after="plum")   # E050
new("strawberry", "Strawberries", "strawberry|strawberries", "katori", 100, per([24.6, 0.97, 3.4, 0.56, 2.5], 100), {"piece": 12}, after="peach")   # E063
new("kiwi", "Kiwi, 1", "kiwi|kiwis|kiwi fruit", "piece", 75, per([61, 1.14, 11.7, 0.52, 3.0], 75), after="strawberry")   # USDA
new("fig", "Fig / anjeer, fresh", "fig|figs|fresh fig|anjeer fresh", "piece", 50, per([81.5, 2.03, 16.28, 0.37, 4.64], 50), after="kiwi")   # E020
new("raisins", "Raisins / kishmish", "raisins|raisin|kishmish|kismis|munakka|dry grapes", "tbsp", 10, per([305.7, 2.57, 71.29, 0.34, 3.92], 10), {"handful": 30}, after="fig")   # E057
new("jamun", "Jamun", "jamun|java plum|black plum|jambul|naval pazham", "katori", 100, [60, 0.7, 14.0, 0.2, 0.6], {"piece": 6}, after="raisins")   # NIN
upd("fruit_chaat", per([50, 0.65, 10.7, 0.27, 1.9], 150))

# ---- nuts, seeds ----
upd("peanuts", per([round(x * 1.05, 1) for x in I["peanut"]], 30), n="Peanuts, roasted")
upd("chikki", R([("peanut", 12.5), ("jaggery", 12.5)], key="chikki"))
upd("almonds", per(I["almond"], 1.2), ex={"handful": 25, "katori": 100})
upd("walnuts", per(I["walnut"], 4), ex={"handful": 25})
upd("makhana", add(per([347, 9.7, 69.9, 0.1, 5.0], 15 * .91), mix([("ghee", 1.4)])), n="Makhana, roasted, a little ghee", g=15, ex={"handful": 10})
OIL["makhana"] = 1.4
upd("peanut_butter", per([588, 25.1, 14.0, 50.4, 6.0], 16))       # USDA smooth
new("cashews", "Cashews / kaju", "cashews|cashew|kaju|cashew nuts|kaju nuts", "piece", 1.5, per(I["cashew"], 1.5), {"handful": 25}, after="walnuts")
new("pistachios", "Pistachios / pista", "pistachios|pistachio|pista|pistas", "piece", 0.7, per([539.4, 23.35, 15.82, 42.49, 10.64], 0.7), {"handful": 25}, after="cashews")   # H018
new("seeds", "Seeds (chia, flax, pumpkin, sunflower)", "seeds|chia seeds|chia|flax seeds|flaxseed|alsi|pumpkin seeds|sunflower seeds|mixed seeds|melon seeds|sabja", "tbsp", 10, [53, 2.2, 1.0, 4.2, 2.8], after="pistachios")

# ---- snacks ----
upd("biscuit", per([433, 7.4, 76, 11, 1.5], 6), n="Marie / plain tea biscuit", g=6, al="biscuit|biscuits|marie|marie gold|tea biscuit|marie biscuit|arrowroot biscuit|thin arrowroot")
new("parle_g", "Parle-G biscuit, 1", "parleg|parle|glucose biscuit|tiger biscuit|gluco biscuit", "piece", 7, per([454, 6.9, 77.3, 13.0, 1.8], 7), {"pack": 55}, after="biscuit")   # Parle-G label
new("digestive", "Digestive biscuit, 1", "digestive|digestive biscuit|mcvities digestive|nutrichoice|oats biscuit|marie digestive|digestive biscuits", "piece", 14, per([480, 7.0, 63, 21, 3.5], 14), after="parle_g")
new("cream_biscuit", "Cream biscuit (Bourbon / Oreo), 1", "bourbon|oreo|cream biscuit|cream biscuits|jim jam|hide and seek|dark fantasy|good day|bourbon biscuit|good day biscuit", "piece", 11, per([485, 5.5, 70, 20, 2.0], 11), after="digestive")
upd("cookie", drop_al=["oreo", "hide and seek", "dark fantasy"])
upd("namkeen", per([550, 13.5, 47, 35, 5], 30), n="Namkeen / farsan, packaged", drop_al=["chakna", "chivda", "aloo bhujia", "aloo bhujiya", "bhujia", "bhujiya", "bikaneri bhujia", "mixture", "sev", "khatta meetha", "navratan mixture", "moong dal namkeen"], ex={"katori": 50})
new("chivda", "Chivda / chewda, packaged (fried)", "chivda|chewda|chevda|chevdo|chiwda|chuda chivda|poha chivda|makai chivda|cornflakes chivda|cornflakes mixture|haldiram chivda|lite chivda|nylon chivda", "handful", 30, per([542, 9.0, 55, 31.6, 3.0], 30), {"katori": 50, "pack": 40}, after="namkeen")   # Haldiram's Lite Chiwda label
new("chivda_home", "Chivda, roasted / homemade (thin poha, peanuts)", "home chivda|homemade chivda|roasted chivda|roasted poha chivda|diet chivda|baked chivda|nylon poha chivda|chivda home|home chewda|homemade chewda|roasted chewda|ghar ka chivda|ghar ka chewda|homemade chevda|homemade chiwda|home chevda|homemade poha chivda|homemade poha chewda|roasted poha chewda|diet chewda", "handful", 30,
    R([("poha", 100), ("peanut", 25), ("besan", 10), ("oil", 15), ("sugar", 5)], 155 / 30, key="chivda_home"), {"katori": 50}, after="chivda")
new("aloo_bhujia", "Aloo bhujia / bhujia sev", "aloo bhujia|aloo bhujiya|bhujia|bhujiya|bikaneri bhujia|haldiram bhujia|bhujia sev|ratlami sev", "handful", 30, per([564, 9.0, 47.7, 37.5, 3.0], 30), {"katori": 50, "pack": 40}, after="chivda_home")   # Haldiram's label
new("mixture", "Mixture / navratan", "mixture|navratan mixture|navratan|chakna|madras mixture|kerala mixture|bombay mix", "handful", 30, per([534, 15.8, 45.1, 33.3, 4.0], 30), {"katori": 50, "pack": 40}, after="aloo_bhujia")   # Haldiram's Mixture label
new("sev", "Sev / gathiya", "sev|plain sev|nylon sev|gathiya|ganthia|papdi gathiya|bhavnagri gathiya|fafda gathiya", "handful", 30, per(I["sev"], 30), {"katori": 50, "tbsp": 8}, after="mixture")
new("khatta_meetha", "Khatta meetha", "khatta meetha|khatta mitha|khatta meetha mixture", "handful", 30, per([530, 9.0, 57, 29.3, 3.0], 30), {"katori": 50}, after="sev")   # Haldiram's label
new("moong_namkeen", "Moong dal namkeen", "moong dal namkeen|fried moong dal|haldiram moong dal|salted moong dal", "handful", 30,
    R([("moong_dal", 65), ("oil", 30)], 97 / 30), {"katori": 50, "pack": 40}, after="khatta_meetha")
new("khakhra", "Khakhra, 1", "khakhra|khakra|methi khakhra|masala khakhra|jeera khakhra|plain khakhra", "piece", 15, R([("atta", 13), ("oil", 1.5)], key="khakhra"), after="moong_namkeen")
new("murmura", "Murmura / puffed rice", "murmura|kurmura|puffed rice|mamra|muri|laiya|marmara|bhel murmura|murmure|murmuri|murmura chivda|murmure chivda|moori|mudhi|mandakki|pori", "katori", 15, R([("murmura", 15)]), {"cup": 15, "handful": 10}, after="khakhra")
new("banana_chips", "Banana chips", "banana chips|kele ke chips|nendran chips|kerala chips|plantain chips", "handful", 30, per([519, 2.3, 50.7, 33.6, 7.7], 30), {"pack": 50}, after="murmura")   # USDA
new("kurkure", "Kurkure", "kurkure|kurkure masala munch|cheetos|puffcorn", "pack", 30, per([555, 6.0, 57.3, 33.5, 1.5], 30), {"handful": 15}, after="banana_chips")   # Kurkure label
new("nachos", "Nachos / tortilla chips", "nachos|tortilla chips|doritos|bingo nachos|nacho chips|corn chips", "handful", 30, per([489, 7.0, 58.1, 22.9, 5.3], 30), {"pack": 50}, after="kurkure")   # USDA
upd("chips", per([553, 6.7, 52.6, 35.1, 3.0], 30), n="Potato chips (Lay's)", drop_al=["kurkure", "banana chips", "nachos", "bingo"], add_al=["lays classic salted", "potato crisps", "magic masala"])   # Lay's label
upd("popcorn", per([507, 10, 60, 26, 10], 11), n="Popcorn, salted (oil / microwave), 1 cup",
    al="popcorn|pop corn|salted popcorn|classic salted popcorn|act ii|microwave popcorn|masala popcorn|peri peri popcorn|tomato popcorn|pudina popcorn|home popcorn|chatpata popcorn|salt popcorn",
    g=11, ex={"katori": 20, "pack": 30, "tub": 60})   # Act II Classic Salted label
new("popcorn_plain", "Popcorn, air-popped, plain, 1 cup", "air popped popcorn|airpopped popcorn|plain popcorn|unsalted popcorn|popcorn without butter|popcorn no oil|oil free popcorn", "cup", 8, per([387, 12.9, 63.3, 4.5, 14.5], 8), {"katori": 15}, after="popcorn")   # USDA
new("popcorn_butter", "Popcorn, butter / movie theatre, 1 cup", "butter popcorn|buttered popcorn|magic butter popcorn|movie popcorn|theatre popcorn|movie theater popcorn|cinema popcorn|pvr popcorn|inox popcorn|multiplex popcorn", "cup", 11, per([559, 7.0, 49, 37.2, 9.0], 11), {"katori": 20, "pack": 30, "tub": 60}, after="popcorn_plain")   # Act II Magic Butter label
new("popcorn_caramel", "Popcorn, caramel, 1 cup", "caramel popcorn|caramel corn|caramel bliss|sweet popcorn|kettle corn|toffee popcorn|honey popcorn", "cup", 35, per([432, 3.8, 73.8, 12.8, 5.2], 35), {"katori": 50, "pack": 40, "tub": 120}, after="popcorn_butter")   # USDA caramel corn
new("popcorn_cheese", "Popcorn, cheese, 1 cup", "cheese popcorn|cheesy popcorn|cheddar popcorn|cheese and onion popcorn", "cup", 11, per([526, 9.3, 41.7, 33.2, 9.9], 11), {"katori": 20, "pack": 30, "tub": 60}, after="popcorn_caramel")   # USDA cheese popcorn
upd("chakli", R([("rice", 8), ("besan", 2), ("oil", 4)], key="chakli"))
upd("mathri", R([("maida", 7), ("ghee", 4)], key="mathri"))
upd("papad", per([324.1, 23.06, 51.0, 1.69, 11.93], 12))
upd("papad_fried", add(per([324.1, 23.06, 51.0, 1.69, 11.93], 12), mix([("oil", 3)])))
OIL["papad_fried"] = 3
upd("masala_papad", add(per([324.1, 23.06, 51.0, 1.69, 11.93], 12), mix([("oil", 3), ("onion", 10), ("tomato", 10)])))
OIL["masala_papad"] = 3
upd("samosa", R([("maida", 30), ("potato", 50), ("peas", 5), ("oil", 15)], key="samosa"), n="Samosa, 1", drop_al=["kachori"], add_al=["punjabi samosa", "aloo ka samosa"], ex={"plate": 200})
new("kachori", "Kachori, 1", "kachori|kachoris|khasta kachori|dal kachori|moong dal kachori|pyaz kachori|onion kachori|kachauri", "piece", 55,
    R([("maida", 25), ("moong_dal", 8), ("oil", 13)], key="kachori"), {"plate": 110}, after="samosa")
new("veg_puff", "Veg puff (bakery), 1", "veg puff|puff|aloo puff|curry puff|vegetable puff|patties|veg patties|aloo patties", "piece", 70, [260, 4.0, 25, 16, 1.5], after="kachori")
new("egg_puff", "Egg puff, 1", "egg puff|egg patties|egg puffs", "piece", 90, [330, 10.4, 25, 21, 1.5], after="veg_puff")
upd("pakora", R([("besan", 7), ("onion", 10), ("oil", 4)], key="pakora"), ex={"plate": 150})
upd("paneer_pakora", R([("paneer", 18), ("besan", 6), ("oil", 4)], key="paneer_pakora"))
upd("bread_pakora", R([("bread_white", 25), ("potato", 20), ("besan", 12), ("oil", 10)], key="bread_pakora"))
upd("dahi_vada", add(R([("urad", 13), ("oil", 4), ("curd", 60), ("sugar", 3)], key="dahi_vada"), per(I["chutney_sweet"], 10)))
upd("aloo_bonda", R([("potato", 30), ("besan", 8), ("oil", 5)], key="aloo_bonda"))
upd("vada_pav", add(R([("pav", 40), ("potato", 50), ("besan", 12), ("oil", 8)], key="vada_pav"), [28, 0.6, 1.2, 2.2, 0.6]))
upd("sabudana_vada", R([("sago", 12), ("potato", 12), ("peanut", 4), ("oil", 6)], key="sabudana_vada"))
upd("cutlet", R([("potato", 35), ("bread_white", 5), ("peas", 5), ("oil", 4)], key="cutlet"))
upd("pav_bhaji", R([("potato", 60), ("veg", 70), ("peas", 20), ("tomato", 40), ("onion", 30), ("butter", 18), ("oil", 5), ("pav", 80)], key="pav_bhaji"))
upd("bhel", add(mix([("murmura", 30), ("sev", 15), ("onion", 20), ("tomato", 20), ("peanut", 10), ("potato", 20)]), per(I["chutney_sweet"], 15)))
upd("pani_puri", [36, 0.6, 5.3, 1.3, 0.3], ex={"plate": 120})
upd("papdi_chaat", add(R([("maida", 20), ("oil", 8), ("potato", 40), ("kabuli", 8), ("curd", 50), ("sugar", 3), ("sev", 5)], key="papdi_chaat"), per(I["chutney_sweet"], 15)))
upd("spring_roll", R([("maida", 12), ("veg", 25), ("oil", 7)], key="spring_roll"))
upd("dabeli", add(R([("pav", 40), ("potato", 45), ("peanut", 10), ("sev", 5), ("butter", 4)], key="dabeli"), per(I["chutney_sweet"], 5)))
upd("misal", R([("moong_whole", 40), ("onion", 20), ("tomato", 20), ("coconut", 5), ("oil", 12), ("pav", 80)], key="misal") and add(R([("moong_whole", 40), ("onion", 20), ("tomato", 20), ("coconut", 5), ("oil", 12), ("pav", 80)]), per([534, 15.8, 45.1, 33.3, 4.0], 25)))
upd("ragda", add(R([("peas_dry", 40), ("onion", 10), ("tomato", 10), ("potato", 100), ("cornflour", 5), ("oil", 13)], key="ragda"), per(I["chutney_sweet"], 15), per(I["sev"], 5)))
upd("corn_chaat", R([("corn", 120), ("butter", 5)], key="corn_chaat"))
upd("khandvi", R([("besan", 20), ("curd", 40), ("coconut", 3), ("oil", 5)], key="khandvi"))
upd("fafda", R([("besan", 30), ("oil", 15)], key="fafda"))
upd("handvo", R([("rice", 20), ("toor", 8), ("besan", 4), ("urad", 3), ("lauki", 20), ("curd", 10), ("sesame", 2), ("oil", 8)], key="handvo"))
upd("dhokla", R([("rice", 12), ("urad", 4), ("oil", 1)], key="dhokla"), n="Dhokla, white (khatta / idada), 1 piece",
    al="dhokla|white dhokla|khatta dhokla|idada|idra|safed dhokla|rice dhokla", ex={"plate": 160})
new("khaman", "Khaman (besan dhokla), 1 piece", "khaman|khaman dhokla|nylon khaman|besan dhokla|yellow dhokla|vati dal khaman|gujarati khaman|amiri khaman", "piece", 40,
    R([("besan", 100), ("oil", 10), ("sugar", 8)], 250 / 40, key="khaman"), {"plate": 160}, after="dhokla")   # 100 g besan makes about 250 g khaman
upd("fries", per([280, 3.4, 35, 14.4, 3.5], 110), n="French fries, medium (110 g)", g=110, ex={"plate": 120})   # McDonald's India: medium 109 g, 304 kcal

# ---- noodles, pasta, pizza, momos ----
MAGGI100 = [384, 8.2, 59.6, 12.5, 2.0]            # Maggi Masala noodles label (India), per 100 g
upd("maggi", per(MAGGI100, 70), n="Maggi masala noodles, 1 pack (70 g)", al="maggi|maggie|magi|maggi noodles|masala maggi|instant noodles|minute noodles|noodles|yippee|top ramen|wai wai|plain maggi", ex={"katori": 70, "plate": 70, "cup": 70})
new("veg_maggi", "Vegetable Maggi, 1 pack + veggies + 1 tsp oil", "veg maggi|vegetable maggi|maggi with vegetables|maggi with veggies|masala veg maggi|maggi veg|vegetable noodles maggi", "pack", 70,
    add(per(MAGGI100, 70), mix([("veg", 40), ("onion", 10), ("tomato", 10), ("oil", 5)])), {"katori": 70, "plate": 70, "cup": 70}, after="maggi")
OIL["veg_maggi"] = 5
new("atta_maggi", "Maggi atta noodles, 1 pack (72.5 g)", "atta maggi|maggi atta|atta noodles|maggi atta noodles|maggi nutrilicious|nutri licious|veg atta noodles|wheat noodles|whole wheat noodles|wholewheat noodles", "pack", 72.5, [314, 7.7, 50.4, 10.3, 4.5], {"katori": 72.5, "plate": 72.5, "cup": 72.5}, after="veg_maggi")   # pack label
new("egg_maggi", "Egg Maggi (1 pack + 1 egg)", "egg maggi|maggi with egg|anda maggi|maggi egg|egg noodles maggi", "pack", 70,
    add(per(MAGGI100, 70), mix([("egg", 48), ("oil", 3)])), {"katori": 70, "plate": 70}, after="atta_maggi")
OIL["egg_maggi"] = 3
new("cheese_maggi", "Cheese Maggi (1 pack + 1 cheese slice)", "cheese maggi|maggi with cheese|cheesy maggi|cheese noodles", "pack", 70,
    add(per(MAGGI100, 70), mix([("cheese", 20)])), {"katori": 70, "plate": 70}, after="egg_maggi")
new("cup_noodles", "Cup noodles (Maggi Cuppa / Yippee cup)", "cup noodles|cuppa noodles|maggi cuppa|cup maggi|yippee cup|cup noodle|noodle cup", "cup", 70, [320, 6.5, 37, 16.5, 1.5], after="cheese_maggi")
new("hakka_noodles", "Veg hakka noodles / chowmein", "hakka noodles|veg hakka noodles|chowmein|chow mein|veg chowmein|veg noodles|schezwan noodles|chilli garlic noodles|street noodles|chinese noodles|vegetable noodles", "plate", 250,
    R([("noodles", 180), ("veg", 60), ("sauce", 8), ("oil", 10)], key="hakka_noodles"), {"katori": 150}, after="cup_noodles")
new("egg_noodles", "Egg hakka noodles", "egg noodles|egg hakka noodles|egg chowmein|egg chow mein", "plate", 300,
    R([("noodles", 180), ("egg", 48), ("veg", 60), ("sauce", 8), ("oil", 13)], key="egg_noodles"), {"katori": 150}, after="hakka_noodles")
new("pasta_plain", "Pasta, boiled, plain", "boiled pasta|plain pasta|cooked pasta|pasta boiled|pasta plain", "katori", 150, R([("pasta", 150)]), {"plate": 250}, after="pasta")
upd("pasta", R([("pasta", 170), ("tomato", 60), ("onion", 10), ("oil", 7), ("cheese", 5)], key="pasta"), n="Pasta, red sauce (arrabbiata)",
    al="pasta|red sauce pasta|arrabbiata|arrabiata|penne arrabbiata|tomato pasta|marinara pasta|penne|spaghetti|macaroni|fusilli|masala pasta|desi pasta|veg pasta|pasta red sauce", ex={"katori": 150})
new("pasta_white", "Pasta, white sauce (alfredo)", "white sauce pasta|alfredo|alfredo pasta|penne alfredo|creamy pasta|cheese pasta|pasta white sauce|bechamel pasta", "plate", 250,
    R([("pasta", 150), ("toned_milk", 80), ("butter", 8), ("maida", 6), ("veg", 30), ("cheese", 10)], key="pasta_white"), {"katori": 150}, after="pasta_plain")
new("pasta_pink", "Pasta, pink sauce", "pink sauce pasta|pink pasta|rose pasta|pasta pink sauce|mix sauce pasta|mixed sauce pasta", "plate", 250,
    R([("pasta", 160), ("tomato", 40), ("toned_milk", 40), ("butter", 5), ("oil", 4), ("cheese", 8)], key="pasta_pink"), {"katori": 150}, after="pasta_white")
new("pasta_pesto", "Pesto pasta", "pesto pasta|pasta pesto|basil pesto pasta", "plate", 220, add(mix([("pasta", 170)]), [160, 3.0, 1.5, 16, 0.6]), {"katori": 150}, after="pasta_pink")
new("aglio_olio", "Aglio olio (garlic, olive oil)", "aglio olio|aglio e olio|spaghetti aglio olio|garlic pasta", "plate", 190, R([("pasta", 170), ("oil", 12)], key="aglio_olio"), {"katori": 150}, after="pasta_pesto")
new("pasta_ww", "Whole wheat pasta, red sauce", "wholewheat pasta|wheat pasta|atta pasta|whole grain pasta|wholegrain pasta|brown pasta", "plate", 250,
    R([("pasta_ww", 170), ("tomato", 60), ("onion", 10), ("oil", 7), ("cheese", 5)], key="pasta_ww"), {"katori": 150}, after="aglio_olio")
PIZZA100 = [280, 12.0, 38, 8.5, 2.0]              # Margherita, India: Pizza Hut medium 292 kcal / 100 g, Domino's regular 265
upd("pizza", per(PIZZA100, 75), n="Pizza, Margherita / cheese, 1 medium slice",
    al="pizza|pizza slice|margherita|margherita pizza|cheese pizza|plain cheese pizza|double cheese margherita|cheese burst pizza", g=75, ex={"piece": 75})
new("veg_pizza", "Pizza, veg (farmhouse, veggie), 1 medium slice", "veg pizza|veggie pizza|farmhouse pizza|veggie supreme|onion capsicum pizza|corn pizza|mexican green wave|deluxe veggie|veg extravaganza|veggie paradise|capsicum pizza|onion pizza|mushroom pizza|sweet corn pizza|veggie delight", "slice", 90, per([254, 10.6, 33.0, 8.6, 2.4], 90), {"piece": 90}, after="pizza")   # Pizza Hut India Veggie Supreme, medium
new("paneer_pizza", "Pizza, paneer, 1 medium slice", "paneer pizza|peppy paneer|tandoori paneer pizza|paneer tikka pizza|paneer makhani pizza|paneer pizza slice", "slice", 85, per([290, 11.5, 38, 10.0, 2.0], 85), {"piece": 85}, after="veg_pizza")   # Pizza Hut tandoori paneer / Domino's peppy paneer
upd("momos", per([34.7, 1.2, 6.4, 0.5, 0.5], 600), n="Veg momos, steamed (6)", g=180, drop_al=["dumplings"], add_al=["veg dumplings", "steamed momos", "veg steamed momos", "jhol momos", "jhol momo"], ex={"piece": 30})   # per 30 g momo
new("momos_fried", "Veg momos, fried (6)", "fried momos|veg fried momos|fry momos|fried momo|crispy momos|kurkure momos|kurkure momo", "plate", 195, add(per([34.7, 1.2, 6.4, 0.5, 0.5], 600), mix([("oil", 32)])), {"piece": 32.5}, after="momos")
OIL["momos_fried"] = 32
new("paneer_momos", "Paneer momos, steamed (6)", "paneer momos|paneer momo|paneer dumplings|paneer steamed momos", "plate", 180,
    R([("maida", 48), ("paneer", 60), ("veg", 60), ("oil", 2)]), {"piece": 30}, after="momos_fried")
new("tandoori_momos", "Tandoori momos (6)", "tandoori momos|tandoori momo|afghani momos|malai momos|tandoori veg momos", "plate", 210,
    add(per([34.7, 1.2, 6.4, 0.5, 0.5], 600), mix([("curd", 18), ("oil", 12)])), {"piece": 35}, after="paneer_momos")
OIL["tandoori_momos"] = 12
upd("dimsum", n="Dim sum / dumpling, 1", add_al=["veg dim sum", "chicken dim sum", "prawn dumpling", "har gow", "jiaozi", "potstickers"])

for pid in ("pizza", "veg_pizza", "paneer_pizza", "chicken_pizza"):
    sl = byid[pid][4]
    byid[pid][6:] = [{"piece": sl, "small slice": round(sl * .77), "large slice": round(sl * 1.27), "regular pizza": round(4 * sl * .77), "medium pizza": 6 * sl, "large pizza": round(8 * sl * 1.27)}]

# ---- sandwiches, burgers, rolls ----
upd("sandwich", R([("bread_white", 50), ("butter", 8), ("cucumber", 30), ("tomato", 20), ("potato", 20)], key="sandwich") and add(R([("bread_white", 50), ("butter", 8), ("cucumber", 30), ("tomato", 20), ("potato", 20)]), [5, 0.25, 0.6, 0.2, 0.4]),
    n="Veg sandwich (2 slices, butter, chutney)", g=140, drop_al=["grilled sandwich"])
new("grilled_sandwich", "Grilled cheese sandwich", "grilled sandwich|cheese grilled sandwich|grilled cheese sandwich|veg grilled sandwich|bombay grilled sandwich|cheese sandwich|veg cheese sandwich|cheese toast|corn cheese sandwich|corn sandwich|cheese chutney sandwich", "piece", 160,
    R([("bread_white", 50), ("butter", 13), ("cheese", 20), ("cucumber", 30), ("tomato", 20), ("potato", 20)], key="grilled_sandwich"), after="sandwich")
new("paneer_sandwich", "Paneer sandwich", "paneer sandwich|paneer tikka sandwich|grilled paneer sandwich|paneer grilled sandwich", "piece", 120,
    R([("bread_white", 50), ("paneer", 40), ("butter", 5), ("cucumber", 20)], key="paneer_sandwich"), after="grilled_sandwich")
upd("veg_roll", add(R([("atta", 50), ("oil", 6), ("potato", 50), ("veg", 20), ("onion", 20), ("mayo", 5)], key="veg_roll"), [5, 0.1, 1.2, 0, 0.1]), n="Veg roll / frankie", g=160)
new("paneer_roll", "Paneer roll / kathi roll", "paneer roll|paneer frankie|paneer kathi roll|paneer tikka roll|paneer wrap", "piece", 190,
    R([("atta", 50), ("oil", 6), ("paneer", 60), ("onion", 20), ("mayo", 5)], key="paneer_roll"), after="veg_roll")
upd("egg_roll", add(R([("maida", 50), ("oil", 8), ("egg", 48), ("onion", 25)], key="egg_roll"), [10, 0.2, 2.3, 0, 0.1]), g=150)
upd("veg_burger", add_al=["mcveggie", "veg surprise", "crispy veg burger"])
new("cheese_burger", "Cheese burger (veg patty + cheese)", "cheese burger|cheeseburger|veg cheese burger|aloo tikki cheese burger", "piece", 170, [425, 13, 47.5, 20, 3.8], after="chicken_burger")

# ---- sweets ----
upd("mithai", n="Indian sweet, 1 piece (average)")
upd("mithai", drop_al=["laddoo", "ladoo", "laddu", "barfi", "burfi", "kaju katli", "peda", "sandesh"])
new("kaju_katli", "Kaju katli, 1", "kaju katli|kaju barfi|kaju katri|cashew barfi|kaju kateri", "piece", 12, R([("cashew", 5.4), ("sugar", 6), ("ghee", 0.4)], key="kaju_katli"), after="mithai")
new("besan_ladoo", "Besan ladoo, 1", "besan ladoo|besan laddu|besan ke laddu|ladoo|laddoo|laddu|ladu|atta ladoo|dry fruit ladoo|til ladoo", "piece", 40, R([("besan", 18), ("ghee", 10), ("sugar", 12)], key="besan_ladoo"), after="kaju_katli")
new("motichoor_ladoo", "Motichoor / boondi ladoo, 1", "motichoor ladoo|motichoor laddu|boondi ladoo|boondi laddu|bundi laddu|motichur ladoo", "piece", 40, R([("besan", 12), ("oil", 8), ("sugar", 18)], key="motichoor_ladoo"), after="besan_ladoo")
new("barfi", "Barfi / kalakand (milk), 1", "barfi|burfi|milk barfi|khoya barfi|mawa barfi|kalakand|milk cake|coconut barfi|nariyal barfi", "piece", 30, R([("khoa", 18), ("sugar", 10)], key="barfi"), after="motichoor_ladoo")
new("peda", "Peda, 1", "peda|pedha|mathura peda|doodh peda|kesar peda|dharwad peda", "piece", 25, R([("khoa", 18), ("sugar", 7)], key="peda"), after="barfi")
new("sandesh", "Sandesh, 1", "sandesh|sondesh|sandesh mishti|nolen gurer sandesh", "piece", 30, R([("chhena", 20), ("sugar", 8)], key="sandesh"), after="peda")
new("soan_papdi", "Soan papdi, 1", "soan papdi|son papdi|patisa|sohan papdi|soan cake", "piece", 25, [130, 1.8, 15.5, 6.8, 0.4], after="sandesh")
upd("gulab_jamun", R([("khoa", 10), ("maida", 3), ("oil", 4), ("sugar", 13)], key="gulab_jamun"))
upd("jalebi", R([("maida", 8), ("oil", 5), ("sugar", 12)], key="jalebi"))
upd("rasgulla", R([("chhena", 20), ("sugar", 13)], key="rasgulla"), n="Rasgulla, 1", drop_al=["rasmalai", "ras malai"])
new("rasmalai", "Rasmalai, 1", "rasmalai|ras malai|rasmalai piece|angoori rasmalai", "piece", 60, R([("chhena", 15), ("full_milk", 80), ("sugar", 6)], 1, key="rasmalai"), after="rasgulla")
upd("kheer", R([("toned_milk", 200), ("rice", 10), ("sugar", 15), ("almond", 3)], key="kheer"))
upd("halwa", R([("sooji", 25), ("ghee", 15), ("sugar", 25)], key="halwa"), n="Sooji halwa / sheera", drop_al=["gajar halwa", "moong dal halwa"])
new("gajar_halwa", "Gajar halwa", "gajar halwa|gajar ka halwa|carrot halwa|gajrela", "katori", 100,
    R([("toned_milk", 0)]) and [round(x * 100 / 110, 1) for x in add(mix([("full_milk", 60), ("sugar", 15), ("ghee", 7), ("khoa", 5)]), per([33.2, 0.95, 5.55, 0.47, 4.18], 100))], after="halwa")
OIL["gajar_halwa"] = 6.4; SUGAR["gajar_halwa"] = 13.6
new("moong_dal_halwa", "Moong dal halwa", "moong dal halwa|moong halwa|moong ka halwa", "katori", 100, R([("moong_dal", 25), ("ghee", 20), ("sugar", 25), ("khoa", 15)], key="moong_dal_halwa"), after="gajar_halwa")
new("atta_halwa", "Atta halwa / karah prasad", "atta halwa|aate ka halwa|karah prasad|kada prasad|wheat halwa|sheera atta", "katori", 100, R([("atta", 25), ("ghee", 25), ("sugar", 25)], key="atta_halwa"), after="moong_dal_halwa")
new("shrikhand", "Shrikhand", "shrikhand|amrakhand|kesar shrikhand|elaichi shrikhand", "katori", 100, R([("hung_curd", 75), ("sugar", 25)], key="shrikhand"), after="atta_halwa")
new("kulfi", "Kulfi, 1", "kulfi|matka kulfi|malai kulfi|kesar kulfi|pista kulfi|kulfi stick|kesar pista kulfi", "piece", 60, [138, 3.6, 15.0, 7.2, 0], after="ice_cream")
SUGAR["kulfi"] = 9
upd("ice_cream", per(I["ice_cream"], 65))

upd("plant_protein", ex={"scoop": 300})
upd("amla_juice", add_al=["amla shoot", "amla shoots", "aamla shoot", "amla shooter", "amla juice shot"])
# water, green tea and black tea each under their own name (the shared row showed "Black coffee" for a glass of water)
upd("zero", n="Black coffee, no sugar", al="black coffee|americano|black coffee no sugar|kali coffee|kaali coffee|coffee without milk")
new("water", "Water", "water|pani|paani|plain water|drinking water|warm water|hot water|jeera water|jeera pani|jeera paani|lemon water|ajwain water|saunf water|methi water|cinnamon water|dalchini water", "glass", 250, [0, 0, 0, 0, 0], {"cup": 200, "bottle": 1000}, after="zero")
new("green_tea", "Green tea, no sugar", "green tea|green tea no sugar|tulsi green tea|lemon green tea|green tea with lemon", "cup", 200, [1, 0.2, 0.2, 0, 0], after="water")
new("black_tea", "Black tea / kali chai, no milk or sugar", "black tea|kali chai|kaali chai|kali chay|kaali chay|black chai|bina doodh ki chai|bina dudh ki chai|without milk tea|tea without milk|lal chai|laal chai", "cup", 200, [2, 0.1, 0.4, 0, 0], after="green_tea")
# ---- the rest ----
upd("salad", R([("cucumber", 70), ("tomato", 50), ("onion", 30)]))
upd("soup", R([("tomato", 150), ("onion", 20), ("cornflour", 5), ("oil", 3)], key="soup"), ex={"katori": 250})
upd("chutney", n="Chutney, green or coconut, 1 tbsp", al="chutney|green chutney|coconut chutney|pudina chutney|dhaniya chutney|hari chutney|mint chutney|tomato chutney|garlic chutney|sweet chutney|imli chutney", v=[25, 0.5, 2.5, 1.5, 0.8])
new("achar", "Pickle / achar, 1 tbsp", "achar|pickle|achaar|mango pickle|aam ka achar|aam achar|lime pickle|nimbu achar|nimbu ka achar|mixed pickle|chilli pickle|lemon pickle|garlic pickle|mirchi ka achar|gongura pickle", "tbsp", 15, [45, 0.3, 1.5, 4.3, 0.6], after="chutney")
upd("peanut_chutney", R([("peanut", 7), ("oil", 0.5)]))
upd("veg_kebab", add_al=["harabhara kebab"])
new("thali", "Veg thali, home (3 roti, dal, sabzi, rice, curd, salad)", "thali|veg thali|home thali|lunch thali|dinner thali|homemade thali|gujarati thali home", "plate", 800,
    add(R([("atta", ROTI * 3)]), R([("toor", 30), ("onion", 10), ("tomato", 15), ("oil", 4)]), R([("veg", 115), ("oil", 5)]), R([("rice", 150 / 2.74)]), R([("curd", 100)]), R([("cucumber", 30), ("tomato", 20)])), after="salad")
OIL["thali"] = 9
new("poori_bhaji", "Poori bhaji (4 poori + aloo sabzi)", "poori bhaji|puri bhaji|aloo puri|aloo poori|puri sabzi|poori sabzi|poori aloo|puri aloo|poori masala", "plate", 250,
    add(R([("atta", 60), ("oil", 20)]), R([("potato", 130), ("onion", 8), ("tomato", 7), ("oil", 6)])), after="poori")
OIL["poori_bhaji"] = 26
new("pancake", "Pancake, 1", "pancake|pancakes|hotcake|hotcakes|banana pancake", "piece", 75, per([227, 6.4, 27.4, 9.7, 0.9], 75), after="waffle")   # USDA, from recipe
new("cornflakes", "Cornflakes / chocos, dry (30 g)", "cornflakes|corn flakes|kelloggs|chocos|cereal|wheat flakes|frosted flakes", "serving", 30, per([357, 7.5, 80.8, 0.4, 3.3], 30), {"katori": 25, "cup": 30}, after="muesli")   # USDA corn flakes
upd("muesli", n="Muesli, dry (no milk)", al="muesli|museli|granola muesli|fruit and nut muesli|kelloggs muesli")

# ---------- write back ----------
out = [byid[i] for i in order]
ids = [r[0] for r in out]
assert len(ids) == len(set(ids))
seen = {}
for r in out:
    for a in r[2].split("|"):
        a2 = a.strip().lower()
        if a2 in seen and seen[a2] != r[0]:
            print(f"  same name on two foods: '{a2}' → {seen[a2]} and {r[0]}", file=sys.stderr)
        seen.setdefault(a2, r[0])


def js(r):
    s = json.dumps(r[:6], ensure_ascii=False, separators=(",", ":"))
    if len(r) > 6 and r[6]:
        ex = "{" + ",".join(f"{k if re.match(r'^[a-z_]+$', k) else json.dumps(k)}:{json.dumps(v)}" for k, v in r[6].items()) + "}"
        s = s[:-1] + "," + ex + "]"
    return s


txt = open(APP, encoding="utf-8").read()
a = txt.index("const FOOD_SRC = [")
b = txt.index("\n];", a)
txt = txt[:a] + "const FOOD_SRC = [\n" + ",\n".join(js(r) for r in out) + txt[b:]
open(APP, "w", encoding="utf-8").write(txt)

# the oil and sugar maps in the food engine
f = open(FOODJS, encoding="utf-8").read()


def jsmap(name, d):
    global f
    m = re.search(r"const " + name + r" = \{([^}]*)\};", f)
    cur = dict((k.strip(), float(v)) for k, v in (p.split(":") for p in m.group(1).split(",") if p.strip()))
    cur.update(d)
    cur = {k: v for k, v in cur.items() if k in byid}
    body = ", ".join(f"{k}: {('%g' % v)}" for k, v in cur.items())
    f = f[:m.start()] + f"const {name} = {{ {body} }};" + f[m.end():]


jsmap("SUGAR", SUGAR)
jsmap("OIL", OIL)
open(FOODJS, "w", encoding="utf-8").write(f)
print(len(out), "foods")

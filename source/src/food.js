// ---------- the food engine: Sipi's own list, the Indian Nutrient Databank, your saved foods, and packaged foods online ----------
const INDB = /*INDBDATA*/;
// raw ingredients from the Indian Food Composition Tables 2017 (NIN), per 100 g edible portion:
// [code, name, names, group, [kcal, protein, carbs, fat, fibre], water %, unit, grams, other units]
const IFCT = /*IFCTDATA*/;
const GEN = { g: 1, kg: 1000, ml: 1, l: 1000, tsp: 5, tbsp: 15, katori: 150, bowl: 150, cup: 200, glass: 250, plate: 250, handful: 30, scoop: 30, slice: 30, can: 300, bottle: 500, peg: 30, pint: 330 };
const UNIT_ALIAS = { packet: "pack", packets: "pack", pack: "pack", packs: "pack", pkt: "pack", scoop: "scoop", scoops: "scoop", g: "g", gm: "g", gms: "g", gram: "g", grams: "g", gr: "g", grm: "g", kg: "kg", ml: "ml", l: "l", litre: "l", liter: "l", tsp: "tsp", tsps: "tsp", teaspoon: "tsp", teaspoons: "tsp", spoon: "tsp", spoons: "tsp", chammach: "tsp", chamach: "tsp", tbsp: "tbsp", tbsps: "tbsp", tablespoon: "tbsp", tablespoons: "tbsp", katori: "katori", katoris: "katori", kathori: "katori", vati: "katori", wati: "katori", bowl: "katori", bowls: "katori", cup: "cup", cups: "cup", mug: "cup", mugs: "cup", glass: "glass", glasses: "glass", plate: "plate", plates: "plate", handful: "handful", handfuls: "handful", mutthi: "handful", scoop: "scoop", scoops: "scoop", slice: "slice", slices: "slice", piece: "piece", pieces: "piece", pc: "piece", pcs: "piece", nos: "piece", serving: "serving", servings: "serving", portion: "serving", portions: "serving", pack: "pack", packet: "pack", packs: "pack", can: "can", cans: "can", tin: "can", tins: "can", bottle: "bottle", bottles: "bottle", peg: "peg", pegs: "peg", pint: "pint", pints: "pint", tub: "tub", tubs: "tub", gilas: "glass", gilaas: "glass", glas: "glass", tukda: "piece", tukde: "piece", tukdi: "piece", tukdiyan: "piece", tukra: "piece", tukre: "piece", gila: "glass" };
const WORDNUM = { half: 0.5, aadha: 0.5, adha: 0.5, aadhi: 0.5, quarter: 0.25, one: 1, ek: 1, a: 1, an: 1, two: 2, do: 2, three: 3, teen: 3, four: 4, char: 4, chaar: 4, five: 5, paanch: 5, six: 6, couple: 2, dedh: 1.5, dhai: 2.5 };
const SIZE = { small: 0.75, chhota: 0.75, chota: 0.75, chhoti: 0.75, choti: 0.75, chhote: 0.75, chote: 0.75, tiny: 0.5, big: 1.3, large: 1.3, bada: 1.3, badi: 1.3, bade: 1.3, jumbo: 1.5, huge: 1.5, medium: 1, mid: 1, midsize: 1, midsized: 1, "mid-size": 1, "mid-sized": 1, "medium-size": 1, "medium-sized": 1, size: 1, sized: 1 };
// filler words: never part of a food's name
const STOP = new Set("of the some with and plus my i had ate have having for at in on bit also then today breakfast lunch dinner snack snacks morning evening night after before workout ka ki ke aur se wala wali wale made style type side full just only about approx approximately around nice good great tasty yummy healthy delicious normal usual regular simple quick leftover leftovers thoda thodi bas sirf aaj subah sham shaam raat khana khaya khayi piya liya kuch basi baasi bana bani bane banaya banayi banaye banai hua hui hue".split(" "));
// words that describe a dish more than name it: used when they help, ignored when they don't
const SOFT = new Set("masala curry gravy dry thick thin spicy plain boiled roasted grilled steamed toasted baked salted crispy crunchy raw fried tossed stir sauteed cooked sabzi bhaji little less more extra mix veg chilli tadka tarka home homemade fresh hot cold salt pepper spices lemon nimbu mirch dhania coriander pudina mint jeera haldi".split(" "));
// spellings that mean the same thing
const VAR = { dahl: "dal", dhaal: "dal", khichri: "khichdi", khitchdi: "khichdi", khichadi: "khichdi", khichari: "khichdi", milkshake: "shake", pulav: "pulao", pulaw: "pulao", pilaf: "pulao", pullao: "pulao", palao: "pulao", biriyani: "biryani", briyani: "biryani", biriani: "biryani", parantha: "paratha", prantha: "paratha", chapathi: "chapati", chapatti: "chapati", chappati: "chapati", daal: "dal", dhal: "dal", dhall: "dal", sabji: "sabzi", subzi: "sabzi", subji: "sabzi", sabjee: "sabzi", subzee: "sabzi", sabzee: "sabzi", aaloo: "aloo", alu: "aloo", potato: "aloo", potatoe: "aloo", panir: "paneer", paner: "paneer", vegetable: "veg", veggie: "veg", vegetables: "veg", veggies: "veg", mixed: "mix", cheela: "chilla", chila: "chilla", channa: "chana", chickpea: "chana", chhole: "chole", choley: "chole", rajmah: "rajma", bhature: "bhatura", pakoda: "pakora", pakode: "pakora", pakodi: "pakora", pakodie: "pakora", kofte: "kofta", idly: "idli", dosai: "dosa", vadai: "vada", vade: "vada", wada: "vada", ladoo: "laddu", laddoo: "laddu", ladu: "laddu", barfi: "burfi", tamatar: "tomato", tomatoe: "tomato", pyaaz: "onion", pyaz: "onion", gobhi: "gobi", phoolgobhi: "gobi", cauliflower: "gobi", spinach: "palak", fenugreek: "methi", brinjal: "baingan", eggplant: "baingan", okra: "bhindi", ladyfinger: "bhindi", pea: "matar", peas: "matar", curd: "curd", dahi: "curd", yogurt: "curd", yoghurt: "curd", tea: "chai", omlet: "omelette", omelet: "omelette", soyabean: "soybean", soya: "soya", soy: "soya", moongphali: "peanut", mungfali: "peanut", moongfali: "peanut", groundnut: "peanut" };
Object.assign(VAR, {
  bhartha: "bharta", bharata: "bharta", bhurta: "bharta", bharit: "bharta", bharith: "bharta", chokha: "bharta", bhorta: "bharta",
  baigan: "baingan", bengan: "baingan", baingun: "baingan", baigun: "baingan", brinjal: "baingan", eggplant: "baingan", aubergine: "baingan", vangi: "baingan", vange: "baingan", vangyache: "baingan", begun: "baingan", kathirikai: "baingan", badanekai: "baingan",
  okra: "bhindi", bhendi: "bhindi", bhinda: "bhindi", vendakkai: "bhindi", bindi: "bhindi",
  ghiya: "lauki", ghia: "lauki", dudhi: "lauki", doodhi: "lauki", louki: "lauki", sorakaya: "lauki", sorakkai: "lauki", lau: "lauki",
  tori: "turai", torai: "turai", toori: "turai", turiya: "turai", tauri: "turai", gilki: "turai", dodka: "turai", beerakaya: "turai", peerkangai: "turai", nenua: "turai", turaee: "turai",
  karle: "karela", karala: "karela", kerala: "karela", pavakkai: "karela", kakarakaya: "karela", hagalkai: "karela",
  parval: "parwal", potol: "parwal", patol: "parwal",
  tindora: "kundru", tondli: "kundru", tendli: "kundru", kovakkai: "kundru", dondakaya: "kundru", kunduru: "kundru", tindli: "kundru",
  padwal: "chichinda", pudalangai: "chichinda", chachinda: "chichinda",
  pumpkin: "kaddu", kaddoo: "kaddu", kadu: "kaddu", sitaphal: "kaddu", kashiphal: "kaddu", kumda: "kaddu", bhopla: "kaddu", parangikai: "kaddu", kakharu: "kaddu", kumro: "kaddu",
  sahjan: "drumstick", saijan: "drumstick", sajna: "drumstick", sahjana: "drumstick", moringa: "drumstick", murungakkai: "drumstick", murungai: "drumstick", shevga: "drumstick", shevaga: "drumstick", munga: "drumstick", mungna: "drumstick",
  carrot: "gajar", gajjar: "gajar", radish: "mooli", muli: "mooli", mullangi: "mooli", beetroot: "chukandar", beet: "chukandar", chukunder: "chukandar", chakundar: "chukandar",
  pattagobhi: "cabbage", pattagobi: "cabbage", bandgobhi: "cabbage", bandgobi: "cabbage", kobi: "cabbage", muttaikose: "cabbage", kosu: "cabbage",
  gobhi: "gobi", cauliflower: "gobi", phoolgobi: "gobi", phoolgobhi: "gobi", fulkobi: "gobi", phulgobi: "gobi",
  capsicum: "shimla", guar: "gawar", gavar: "gawar", kothavarangai: "gawar", valor: "sem", avarakkai: "sem", sheem: "sem",
  colocasia: "arbi", arvi: "arbi", taro: "arbi", chamagadda: "arbi", alavi: "arbi",
  jackfruit: "kathal", katahal: "kathal", kathhal: "kathal", phanas: "kathal", chakka: "kathal",
  jimikand: "suran", jimikanda: "suran", yam: "suran", oal: "suran", senai: "suran", zimikand: "suran",
  shakarkand: "shakarkandi", ratalu: "shakarkandi", rataalu: "shakarkandi", plantain: "kachkela",
  mattar: "matar", mutter: "matar", peas: "matar", pea: "matar", vatana: "matar", batani: "matar",
  makka: "corn", makkai: "corn", bhutta: "corn", sweetcorn: "corn", khumb: "mushroom", kumbh: "mushroom", dhingri: "mushroom",
  fenugreek: "methi", sarso: "sarson", amaranth: "chaulai", thotakura: "chaulai", cheera: "chaulai", chauli: "chaulai", sag: "saag", keerai: "saag", dill: "suva", shepu: "suva", sowa: "suva",
  tomatoe: "tomato", tomatoes: "tomato", cucumber: "kheera", khira: "kheera", kakdi: "kheera", tamatar: "tomato", tamater: "tomato", onion: "pyaz", pyaaz: "pyaz", piyaz: "pyaz", kanda: "pyaz", dungri: "pyaz",
  channa: "chana", chane: "chana", lobiya: "lobia", chawli: "lobia", chawla: "lobia", rongi: "lobia", karamani: "lobia", alsande: "lobia",
  murgh: "chicken", murg: "chicken", machli: "fish", machhi: "fish", macchi: "fish", meen: "fish", anda: "egg", ande: "egg", anday: "egg", gosht: "mutton", lamb: "mutton", goat: "mutton", shrimp: "prawn", soy: "soya",
  subzi: "sabzi", sabji: "sabzi", subji: "sabzi", sabjee: "sabzi", sabzee: "sabzi", subjee: "sabzi", shaak: "sabzi", poriyal: "sabzi", thoran: "sabzi", palya: "sabzi", porial: "sabzi", upkari: "sabzi", currie: "curry",
  rassa: "curry", rasedar: "curry", tari: "curry", jhol: "curry", salan: "curry", kuzhambu: "curry", kulambu: "curry", gassi: "curry", kurma: "curry", korma: "curry",
  bharwan: "bharwa", bharli: "bharwa", stuffed: "bharwa", pakoda: "pakora", bhajiya: "pakora", bhajia: "pakora", bajji: "pakora", bhajji: "pakora", fritter: "pakora",
  parantha: "paratha", parotha: "paratha", prantha: "paratha", achaar: "achar", aachar: "achar", pickle: "achar", laddoo: "ladoo", laddu: "ladoo", ladu: "ladoo", burfi: "barfi", payasam: "kheer", payesh: "kheer", daal: "dal", dhal: "dal", cheela: "chilla", chila: "chilla",
});
function norm(w) {
  if (VAR[w]) return VAR[w];
  if (w.length > 4 && w.endsWith("es") && VAR[w.slice(0, -2)]) return VAR[w.slice(0, -2)];
  if (w.length > 4 && w.endsWith("s") && !w.endsWith("ss")) { const b = w.slice(0, -1); return VAR[b] || b; }
  return w;
}
// names in two or three words that mean one vegetable, legume or dish
const PHRASES = [
  ["chicken ?65", "chicken65"], ["whole ?-?wheat", "wholewheat"], ["multi ?-?grain", "multigrain"], ["half ?-?fry", "halffry"], ["parle ?-?g", "parleg"], ["medium ?-?(?:sized?)", "medium"], ["mid ?-?(?:sized?)", "mid"],
  ["(?:drum ?sticks?|moringa|sahjan|saijan|sajna|murungai|murungakkai|shevga|shevgyachi|saragva) ?(?:ke |ki |ka |chi |chya |nu |na )?(?:leaves|leaf|patte|patta|pattiyan|keerai|kirai|pala|paala|pan|bhaji)", "moringaleaf"],
  ["(?:sajne|sajna|sojne|shojne|sajina) (?:data|danta|danta chorchori)", "drumstick"],
  ["drum ?sticks?", "drumstick"], ["sahjan ki phali", "drumstick"], ["sahjan phali", "drumstick"], ["lady ?s? fingers?", "bhindi"], ["ladies fingers?", "bhindi"],
  ["bottle gourd", "lauki"], ["ridge gourd", "turai"], ["sponge gourd", "turai"], ["bitter gourd", "karela"], ["bitter melon", "karela"], ["snake gourd", "chichinda"],
  ["ash gourd", "petha"], ["white pumpkin", "petha"], ["round gourd", "tinda"], ["pointed gourd", "parwal"], ["ivy gourd", "kundru"], ["red pumpkin", "kaddu"], ["lal kaddu", "kaddu"],
  ["cluster beans?", "gawar"], ["french beans?", "beans"], ["green beans?", "beans"], ["broad beans?", "sem"], ["flat beans?", "sem"],
  ["sweet potato(?:es)?", "shakarkandi"], ["raw bananas?", "kachkela"], ["kach+h?a kela", "kachkela"], ["elephant foot yam", "suran"],
  ["bell peppers?", "shimla"], ["shimla mirchi?", "shimla"], ["green peas", "matar"], ["patta gobh?i", "cabbage"], ["band gobh?i", "cabbage"], ["phool gobh?i", "gobi"],
  ["mustard (?:greens|leaves|saag)", "sarson"], ["fenugreek leaves", "methi"], ["amaranth leaves", "chaulai"], ["colocasia leaves", "patra"], ["baby corn", "babycorn"], ["sweet corn", "corn"],
  ["kala cha?nn?a", "kalachana"], ["black cha?nn?a", "kalachana"], ["black chickpeas?", "kalachana"], ["kabuli cha?nn?a", "chole"], ["black eyed (?:peas|beans)", "lobia"],
  ["moth beans?", "matki"], ["kidney beans?", "rajma"], ["cottage cheese", "paneer"],
  ["shahi tuk(?:da|de|di|ra|re|ri)", "shahitukda"], ["home ?-?made", "homemade"],
  ["(?:maa|mummy|mumma|mom|mammi|nani|dadi)(?: (?:ke|ki|ka))? (?:haath|hath|haat)(?: (?:ka|ki|ke))?(?: (?:bana|bani|bane|banaya|banayi|banaye|banai))?(?: (?:hua|hui|hue))?", "homemade"], ["ghar (?:ka|ki|ke|pe|par|mein|me)(?: (?:bana|bani|bane|banaya|banayi|banaye|banai|wala|wali|wale))?(?: (?:hua|hui|hue))?", "homemade"],
];
const PHRASE_RE = PHRASES.map(([p, w]) => [new RegExp(`\\b${p}\\b`, "g"), w]);
const phrases = (t) => PHRASE_RE.reduce((x, [re, w]) => x.replace(re, w), t);
const normPhrase = (s) => phrases(String(s || "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ")).split(/\s+/).filter(Boolean).map(norm).join(" ");
// added sugar and cooking oil in Sipi's own dishes (grams per serving), so "no sugar" and "no oil" can take them out
const SUGAR = { shake: 15, cake: 15, ice_cream: 14, cookie: 3, nimbu_pani: 15, rusk: 1.5, chai: 5, coffee: 5, lassi: 25, mithai: 15, gulab_jamun: 13, jalebi: 12, rasgulla: 13, kheer: 15, halwa: 25, chocolate: 13, biscuit: 1.7, sugar: 4, honey: 5.7, chikki: 12.5, peanut_butter: 1, dahi_vada: 3, papdi_chaat: 3, bhel: 5, pani_puri: 1.5, puran_poli: 25, appam: 2, oats_milk: 5, kadhi: 2, paneer_butter_masala: 2, honey_chilli_potato: 10, mango_lassi: 15, cold_coffee: 15, thick_shake: 20, haldi_doodh: 5, chivda_home: 1, khaman: 1.3, kaju_katli: 6, besan_ladoo: 12, motichoor_ladoo: 18, barfi: 10, peda: 7, sandesh: 8, rasmalai: 6, gajar_halwa: 13.6, moong_dal_halwa: 25, atta_halwa: 25, shrikhand: 25, kulfi: 9, hot_chocolate: 15, meethi_churi: 15 };
const OIL = { veg_curry: 7.5, aloo_curry: 7.5, saag: 7, legume_curry: 6, misal: 12, dabeli: 4, ragda: 13, thalipeeth: 5, chicken_tikka: 5, paneer_tikka: 6, egg_roll: 8, chicken_roll: 6, veg_roll: 6, fries: 10, paneer_butter_masala: 9, pongal: 7, pasta: 7, sandwich: 8, paratha: 5, aloo_paratha: 6, pulao: 5, khichdi: 5, poha: 7, upma: 8, dosa: 5, masala_dosa: 9, besan_chilla: 5, moong_chilla: 5, dal: 4, dal_makhani: 11, rajma: 6, chole: 6, sambar: 3, kadhi: 5, moong_usal: 5, soya_curry: 5, paneer_sabzi: 5, tofu_seared: 5, tofu_bhurji: 5, omelette: 5, chicken_curry: 10, fish_curry: 10, fish_fry: 7, mutton_curry: 10, sabzi: 5, aloo_sabzi: 6, makhana: 1.4, dum_aloo: 12, malai_kofta: 10, veg_kofta: 13, chilli_paneer: 13, veg_manchurian: 13, uttapam: 5, thepla: 4, pav_bhaji: 23, biryani: 15, paneer_paratha: 6, gobi_paratha: 6, methi_paratha: 5, mooli_paratha: 6, egg_paratha: 6, butter_naan: 10, naan: 2, cheese_naan: 10, kulcha: 8, aloo_kulcha: 14, missi_roti: 3, lachha_paratha: 10, poori: 5, bhatura: 12, puran_poli: 5, bread_butter: 8, mutton_biryani: 15, egg_biryani: 12, veg_biryani: 12, paneer_biryani: 12, fried_rice: 10, egg_fried_rice: 10, chicken_fried_rice: 10, curd_rice: 2, bisi_bele_bath: 8, sabudana_khichdi: 10, rava_dosa: 7, neer_dosa: 2, paniyaram: 1.5, vada: 6, rasam: 2, chole_bhature: 30, kadhi_pakora: 11, matar_paneer: 6, manchurian_dry: 14, honey_chilli_potato: 15, fried_egg: 3, egg_curry: 8, bread_omelette: 6, french_toast: 4, butter_chicken: 15, chicken_keema: 8, chicken_seekh: 2, chicken_65: 15, chilli_chicken: 15, chicken_lollipop: 6, chicken_soup: 2, chicken_salad: 5, chicken_momos_fried: 27, chicken_noodles: 10, chicken_pasta: 8, grilled_fish: 4, fish_tikka: 1, prawn_curry: 10, prawn_fry: 8, mutton_keema: 8, kebab: 2, shami_kebab: 4, boondi_raita: 5, chivda_home: 2.9, khakhra: 1.5, chakli: 4, mathri: 4, papad_fried: 3, masala_papad: 3, samosa: 15, kachori: 13, pakora: 4, paneer_pakora: 4, bread_pakora: 10, dahi_vada: 4, aloo_bonda: 5, vada_pav: 8, sabudana_vada: 6, cutlet: 4, papdi_chaat: 8, spring_roll: 7, corn_chaat: 5, khandvi: 5, fafda: 15, handvo: 8, dhokla: 1, khaman: 1.6, veg_maggi: 5, egg_maggi: 3, hakka_noodles: 10, egg_noodles: 13, pasta_white: 8, pasta_pink: 9, aglio_olio: 12, pasta_ww: 7, momos_fried: 32, tandoori_momos: 12, grilled_sandwich: 13, paneer_sandwich: 5, paneer_roll: 6, kaju_katli: 0.4, besan_ladoo: 10, motichoor_ladoo: 8, gulab_jamun: 4, jalebi: 5, halwa: 15, gajar_halwa: 6.4, moong_dal_halwa: 20, atta_halwa: 25, soup: 3, thali: 9, poori_bhaji: 26, cabbage_paratha: 6, churi: 5, meethi_churi: 10 };
const NS = { chai: "chai_ns", coffee: "coffee_ns", lassi: "lassi_ns" };
const MODS = [
  [/(?:\b|^)(sugar\s*-?\s*free|(?:no|without|w\/o|zero|0\s*(?:g|%)?|bina|bin)\s+(?:any\s+|added\s+)?(?:sugar|cheeni|chini|shakkar|shakar)|0\s*(?:g|%)?\s*sugar|sugarless|un\s?sweetened|(?:ph|f)(?:i+|e+)k+a|(?:sugar|cheeni|chini)\s+nahi(?:\s+daali)?)\b/, "nosugar"],
  [/\b(less\s+sugar|half\s+sugar|kam\s+(?:cheeni|chini|sugar)|low\s+sugar|thodi\s+(?:cheeni|chini|sugar)|little\s+sugar)\b/, "lesssugar"],
  [/\b(no\s+oil|without\s+(?:any\s+)?oil|oil\s*-?\s*free|zero\s+oil|0\s*oil|bina\s+tel|no\s+ghee|without\s+ghee|air\s*-?\s*fried)\b/, "nooil"],
  [/\b(restaurant|dhaba|hotel|outside|ba+har\s+(?:ka|ki|ke|se|wala|wali|wale)|take\s?away|ordered|swiggy|zomato|party|shaadi|wedding|rich\s+gravy|creamy|oily|extra\s+oil|extra\s+butter)\b/, "rich"],
];
const PRI = { mine: 0, label: 0, custom: 1, off: 1, sipi: 2, indb: 3 };

let FOOD = {}, ALIAS = [], TOKS = [], WORDS = null, SINGLE = new Set(), STALE = [];
// does Sipi know this name exactly, as a food other than "id"?
function knownName(T, id) {
  const ex = ALIAS.some((x) => x.a === T.join(" ") && x.id !== id && x.src !== "mine");
  if (ex) return true;
  const ic = ingOf(T, true); if (ic) return true;
  return T.some((w) => FORMW[w]) && !!ingredientsIn(T.filter((w) => !FORMW[w]));
}
function buildIndex() {
  FOOD = {}; ALIAS = []; TOKS = []; WORDS = null;
  const add = (id, n, al, du, g, per100, extra, src, fs100, oil100) => {
    if (FOOD[id]) return;
    FOOD[id] = { id, n, du, units: { ...(extra || {}), [du]: g, g: 1 }, per: per100, src, custom: src === "custom" || src === "off" || src === "label", al: String(al).toLowerCase(), fs: fs100 || 0, oil: oil100 || 0 };
    const seen = new Set();
    for (const raw of String(al).split("|")) {
      const a = normPhrase(raw); if (!a || seen.has(a)) continue; seen.add(a);
      ALIAS.push({ a, id, src });
      TOKS.push({ id, src, t: a.split(" ").filter((w) => !STOP.has(w)) });
    }
  };
  for (const c of S.lib.foods || []) { const g = c.g || 100; add(c.id, c.n, c.a || c.n, c.du || "serving", g, Array.isArray(c.per100) && c.per100.length === 5 ? c.per100.map((x) => +x || 0) : [c.k || 0, c.p || 0, c.c || 0, c.f || 0, c.fb || 0].map((x) => (x * 100) / g), c.units || null, c.src === "off" ? (c.ok ? "label" : "off") : c.src === "label" ? "label" : "custom", ((c.fs || 0) * 100) / g, 0); if (FOOD[c.id] && c.bc) FOOD[c.id].bc = c.bc; }
  for (const [id, n, al, du, g, v, extra] of FOOD_SRC) add(id, n, al, du, g, v.map((x) => (x * 100) / g), extra, "sipi", ((SUGAR[id] || 0) * 100) / g, ((OIL[id] || 0) * 100) / g);
  for (const [code, n, al, du, g, v, extra] of INDB) add("in_" + code, n, al, du, g, v.slice(0, 5), extra, "indb", v[5], 0);
  STALE = [];
  for (const [phrase, id] of Object.entries(S.lib.alias || {})) if (FOOD[id]) {
    const a = normPhrase(phrase); if (!a) continue;
    // picked as "the closest" back when Sipi didn't know this name; now it does, so its own food wins (her own recipes always stay)
    if (!FOOD[id].custom && knownName(a.split(" "), id)) { STALE.push(phrase); continue; }
    ALIAS.push({ a, id, src: "mine" }); TOKS.push({ id, src: "mine", t: a.split(" ").filter((w) => !STOP.has(w)) });
  }
  ALIAS.sort((x, y) => y.a.length - x.a.length || PRI[x.src] - PRI[y.src]);
  if (STALE.length && typeof dropStale === "function") setTimeout(dropStale, 0); // forget them for good, once the app is up
  SINGLE = new Set(ALIAS.filter((x) => !x.a.includes(" ")).map((x) => x.a));
  const again = (x) => {
    if (!x || typeof x.fid !== "string" || FOOD[x.fid]) return;
    const p = x.fid.split(":");
    if (p[0] === "gen") { if (FOOD[p[1]]) FOOD[x.fid] = { ...FOOD[p[1]], id: x.fid, n: x.n, gen: p[1] }; }
    else if (p[0] === "mix") formFood(p[1], p[2], x.n); // codes joined by +
    else if (p[0] === "est") estFood(x.n, p[1]);
    else if (p[0] === "add") comboFood(p[1], p[2], x.n);
    else if (x.fid.startsWith("if_")) ingFood(x.fid.slice(3).replace(/_dry$/, ""), x.fid.endsWith("_dry"));
  };
  for (const d of Object.values(S.days || {})) for (const e of d.e || []) again(e);
  for (const m of S.lib.meals || []) for (const e of m.items || []) again(e);
}
const FISHY = /\b(fish|rohu|katla|catla|pomfret|paplet|salmon|surmai|seer|basa|tuna|mackerel|bangda|hilsa|ilish|tilapia|sardines?|mathi|rawas|bhetki|bekti|singhara|prawns?|shrimps?|jhinga|crabs?|squid|bombil|kingfish|trout|cod|sole|mullet|pabda|magur|tengra|anchovy|netholi|karimeen|ayala|vanjaram|machli|macchi|meen)\b/i;
const bareFish = (x) => x.id === "fish_curry" && /^(fish|machli|machhi|macchi|machi|mach|maach|meen)$/.test(x.a);
const CHURI = new Set(["churi", "meethi_churi"]), CHURIW = /^(churi|choori|chuuri|churis)$/, ROTIW = /^(rotis?|rotiyan|rotiya|chapatis?|chapattis?|chapathis?|phulkas?|polis?|fulkas?)$/;
function unitGrams(f, u) {
  let g = f.units[u] ?? GEN[u];
  if (g == null) return null;
  if (u === "katori") g *= (S.profile.katori || 150) / 150;
  if (f.id === "roti" && (u === "roti" || u === "piece")) g = S.profile.roti || 40;
  if (CHURI.has(f.id) && u === "roti") g *= (S.profile.roti || 40) / 40;
  return g;
}
// one logged item; "mods" are no sugar, less sugar, no oil, restaurant-style
function makeEntry(fid, q, u, slot, mods) {
  let f = FOOD[fid];
  mods = [...new Set((mods || []).filter(Boolean))];
  if (mods.includes("nosugar") && NS[fid] && FOOD[NS[fid]]) { fid = NS[fid]; f = FOOD[fid]; mods = mods.filter((m) => m !== "nosugar"); }
  if (!u || unitGrams(f, u) == null) u = f.du;
  const grams = q * unitGrams(f, u);
  let [k, p, c, ft, fb] = f.per.map((x) => (x * grams) / 100);
  const notes = [];
  if (mods.includes("nosugar") || mods.includes("lesssugar")) {
    const sug = ((f.fs * grams) / 100) * (mods.includes("nosugar") ? 1 : 0.5);
    if (sug > 0.2) { k -= 4 * sug; c -= sug; notes.push(mods.includes("nosugar") ? "no sugar" : "less sugar"); }
  }
  if (mods.includes("nooil")) { const o = (f.oil * grams) / 100; if (o > 0) { k -= 9 * o; ft -= o; notes.push("no oil"); } else notes.push("recipe's own oil kept"); }
  if (mods.includes("rich")) { const add = 0.05 * grams; k += 9 * add; ft += add; notes.push("restaurant-style: extra oil added"); }
  const e = { i: uid(), fid, n: f.n, q: r1(q), u, g: r0(grams), k: r0(Math.max(0, k)), p: r1(p), c: r1(Math.max(0, c)), f: r1(Math.max(0, ft)), fb: r1(fb), s: slot, src: ["off", "label", "indb", "ifct", "mix", "est"].includes(f.src) ? f.src : f.custom ? "custom" : "db" };
  if (mods.length) e.mods = mods;
  if (notes.length) e.note = notes.join(", ");
  return e;
}
function rescale(e, q) {
  if (q <= 0) return e;
  if (e.fid && FOOD[e.fid]) { const n = makeEntry(e.fid, q, e.u, e.s, e.mods); n.i = e.i; return n; }
  const m = q / (e.q || 1);
  return { ...e, q: r1(q), g: r0((e.g || 0) * m), k: r0(e.k * m), p: r1(e.p * m), c: r1(e.c * m), f: r1(e.f * m), fb: r1((e.fb || 0) * m) };
}

// ---------- reading what you typed (works offline; small typos are matched to the nearest food) ----------
const reEsc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const ALIAS_RE = new Map();
function aliasRe(a) { let r = ALIAS_RE.get(a); if (!r) { r = new RegExp(`(^|\\s)${reEsc(a)}(?=\\s)`); ALIAS_RE.set(a, r); } return r; }
function editDist(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
function fixWord(w) {
  if (w.length < 4 || STOP.has(w) || SOFT.has(w) || UNIT_ALIAS[w] || w in WORDNUM || w in SIZE || /\d/.test(w)) return null;
  if (vocab().has(w) || FLOURW.has(w) || w in PIZZA_N) return null;
  let best = null, bd = 9;
  // 4-letter words only by one changed letter ("tofo" is tofu); never into a word with another first letter
  for (const c of WORDS) { if (c.length < 4 || c[0] !== w[0] || !standalone(c) || (w.length === 4 && c.length !== 4)) continue; const dd = editDist(w, c); if (dd < bd) { bd = dd; best = c; } }
  return bd <= (w.length >= 9 ? 2 : 1) ? best : null;
}
// ---------- any sabzi or curry ----------
// vegetables, by their one name: [shown as, kind] — s starchy (potato-like), l leafy, v everything else
const VEGK = {
  aloo: ["Aloo", "s"], arbi: ["Arbi", "s"], kathal: ["Kathal", "s"], suran: ["Suran", "s"], shakarkandi: ["Shakarkandi", "s"], kachkela: ["Raw banana", "s"], corn: ["Corn", "s"],
  matar: ["Matar", "v"], bhindi: ["Bhindi", "v"], baingan: ["Baingan", "v"], lauki: ["Lauki", "v"], turai: ["Turai", "v"], tinda: ["Tinda", "v"], karela: ["Karela", "v"], parwal: ["Parwal", "v"],
  kundru: ["Kundru", "v"], chichinda: ["Chichinda", "v"], kaddu: ["Kaddu", "v"], petha: ["Petha", "v"], drumstick: ["Drumstick", "v"], moringaleaf: ["Drumstick leaves", "l"], gajar: ["Gajar", "v"], mooli: ["Mooli", "v"],
  chukandar: ["Chukandar", "v"], cabbage: ["Cabbage", "v"], gobi: ["Gobi", "v"], broccoli: ["Broccoli", "v"], shimla: ["Shimla mirch", "v"], gawar: ["Gawar", "v"],
  sem: ["Sem", "v"], bean: ["Beans", "v"], tomato: ["Tomato", "v"], pyaz: ["Pyaz", "v"], mushroom: ["Mushroom", "v"], babycorn: ["Baby corn", "v"], kheera: ["Kheera", "v"], zucchini: ["Zucchini", "v"],
  palak: ["Palak", "l"], methi: ["Methi", "l"], sarson: ["Sarson", "l"], bathua: ["Bathua", "l"], chaulai: ["Chaulai", "l"], saag: ["Saag", "l"], suva: ["Suva", "l"], patra: ["Patra", "l"],
};
const LABELW = { moringaleaf: "drumstick leaves", halffry: "half fry", wholewheat: "whole wheat", parleg: "Parle-G", chicken65: "chicken 65", babycorn: "baby corn", kachkela: "raw banana", kalachana: "kala chana" };
const RAWOK = new Set(["gajar", "kheera", "tomato", "mooli", "chukandar", "pyaz"]); // eaten raw when counted ("1 gajar")
// the protein in a dish, and what that dish is most like
const PROTK = { chicken: "chicken_curry", fish: "fish_curry", egg: "@egg curry", mutton: "mutton_curry", keema: "mutton_curry", prawn: "@prawn curry", paneer: "paneer_sabzi", tofu: "tofu_bhurji", soya: "soya_curry", chana: "chole", chole: "chole", rajma: "rajma", lobia: "legume_curry", kalachana: "legume_curry", matki: "moong_usal" };
// dish words, by kind
const DISHW = { sambar: "sambar", sambhar: "sambar", kadhi: "kadhi", kadi: "kadhi", rasam: "rasam", kootu: "gravy", koottu: "gravy", avial: "gravy", aviyal: "gravy", kurma: "gravy", korma: "gravy", stew: "gravy",
  poriyal: "dry", thoran: "dry", palya: "dry", upkari: "dry", chorchori: "dry", ghonto: "dry", sabzi: "dry", bhaji: "dry", fry: "dry", masala: "dry", sukha: "dry", sukhi: "dry", bhujia: "dry", dry: "dry", curry: "gravy", gravy: "gravy", bharta: "bharta", bharwa: "stuffed", kofta: "kofta",
  paratha: "paratha", thepla: "thepla", pakora: "pakora", tikki: "tikki", cutlet: "tikki", soup: "soup", raita: "raita", salad: "salad", chutney: "chutney", achar: "chutney", halwa: "halwa", kheer: "kheer", ladoo: "ladoo", barfi: "ladoo",
  dal: "dal", pulao: "pulao", rice: "pulao", bhat: "pulao", biryani: "pulao", khichdi: "khichdi", juice: "juice", shake: "shake", smoothie: "shake", dosa: "dosa", uttapam: "uttapam", chilla: "chilla", idli: "idli",
  sandwich: "sandwich", roll: "roll", frankie: "roll", wrap: "roll", pizza: "pizza", pasta: "pasta", momo: "momos", momos: "momos", samosa: "samosa", kachori: "samosa", chaat: "chaat", bhurji: "bhurji", tikka: "tikka", kebab: "tikka", kabab: "tikka" };
const KIND_RANK = ["sambar", "kadhi", "rasam", "bharta", "stuffed", "kofta", "paratha", "thepla", "pakora", "tikki", "soup", "raita", "salad", "chutney", "halwa", "kheer", "ladoo", "dal", "pulao", "khichdi", "juice", "shake", "dosa", "uttapam", "chilla", "idli", "sandwich", "roll", "pizza", "pasta", "momos", "samosa", "chaat", "bhurji", "tikka", "gravy", "dry"];
// what each kind of dish is like, for starchy (s), leafy (l) and other (v) vegetables
const KIND_TPL = { sambar: "sambar", kadhi: "kadhi", rasam: "in_BFP176", dry: { v: "sabzi", s: "aloo_sabzi", l: "sabzi" }, gravy: { v: "veg_curry", s: "aloo_curry", l: "saag" }, bharta: "in_ASC177", stuffed: { v: "in_ASC184", s: "aloo_sabzi", l: "in_ASC184" }, kofta: "veg_kofta",
  paratha: { v: "aloo_paratha", s: "aloo_paratha", l: "paratha" }, thepla: "thepla", pakora: "pakora", tikki: "cutlet", soup: "soup", raita: "raita", salad: "salad", chutney: "chutney", halwa: "halwa", kheer: "kheer", ladoo: "mithai",
  dal: "dal", pulao: "pulao", khichdi: "khichdi", juice: "juice", shake: "shake", dosa: "dosa", uttapam: "uttapam", chilla: "besan_chilla", idli: "idli", sandwich: "sandwich", roll: "veg_roll", pizza: "pizza", pasta: "pasta", momos: "momos", samosa: "samosa", chaat: "papdi_chaat", bhurji: "sabzi", tikka: "sabzi" };
// the same dish in Sipi's lists, if it's there under another word ("bhindi masala" is the databank's bhindi sabzi)
const KIND_WORDS = { sambar: ["sambar"], kadhi: ["kadhi"], rasam: ["rasam"], dry: ["sabzi", "fry", "masala", "bhaji"], gravy: ["curry", "masala"], bharta: ["bharta"], stuffed: ["bharwa"], paratha: ["paratha"], raita: ["raita"], halwa: ["halwa"], kheer: ["kheer"], soup: ["soup"], pakora: ["pakora"], pulao: ["pulao", "rice"], chutney: ["chutney", "achar"] };
const GENERIC_IDS = new Set(["sabzi", "aloo_sabzi", "veg_curry", "aloo_curry", "saag"]);
// "6 momos" are six momos, not six plates: a bare number counts pieces of these
const CONTAINER = new Set(["plate", "katori", "serving", "bowl", "glass", "cup"]);
// "100 g chicken" is the meat by weight, not 100 g of curry
const BARE_MEAT = { chicken: "chicken_cooked", fish: "fish_cooked", mutton: "mutton_cooked", prawn: "prawns_cooked" };
// a whole pizza by its size: slices in it, and how big each slice is next to a medium one
const PIZZA = new Set(["pizza", "veg_pizza", "paneer_pizza", "chicken_pizza"]);
const PIZZA_N = { small: 4, regular: 4, personal: 4, whole: 4, full: 4, medium: 6, large: 8, big: 8 };
const PIZZA_SZ = { small: "small", regular: "small", personal: "small", whole: "small", full: "small", medium: "medium", large: "large", big: "large" };
// the flour a bread is made of is part of the bread: "wheat roti" is one roti, not a roti and a katori of wheat
const FLOURW = new Set(["wheat", "wholewheat", "atta", "aata", "gehu", "gehun", "gehoon", "gehoo", "ghau", "chakki", "multigrain", "grain", "grains"]);
const BREADY = /\b(roti|rotis|paratha|parantha|phulka|chapati|bread|toast|pav|bun|poori|puri|bhatura|naan|kulcha|thepla|khakhra|pasta|maggi|noodles?|pizza|momos?|dumplings?|sandwich|burger|roll|wrap|biscuits?|cookies?|cake|rusk|dosa|chilla|cheela|upma|dalia|halwa|ladoo|laddu|mathri|bhakri)\b/;
const bready = (id) => !!FOOD[id] && BREADY.test(FOOD[id].al + " " + FOOD[id].n.toLowerCase());
// protein in a dish Sipi knows: "egg dosa", "chicken burrito", "paneer frankie" are the dish with that protein added
const PROT_ADD = { chicken: [60, [114, 17.3, 0, 4.4, 0]], egg: [48, [70.9, 6.4, 0, 5.1, 0]], paneer: [40, [124.8, 8, 1.6, 9.6, 0]], fish: [60, [81.8, 15.8, 0, 1.9, 0]], prawn: [60, [72.7, 15.4, 0, 0.4, 0]],
  mutton: [60, [137, 18.9, 0, 6.8, 0]], keema: [60, [137, 18.9, 0, 6.8, 0]], cheese: [20, [62, 4, 1, 4.8, 0]], tuna: [80, [92.8, 20.4, 0, 0.6, 0]], tofu: [60, [86.4, 10.4, 0.3, 5.2, 1.4]], soya: [20, [69, 10.4, 6.6, 0.1, 2.6]] };
// how many portions of protein go into one serving of each dish
const COMBO_BASE = { maggi: 1, veg_maggi: 1, atta_maggi: 1, hakka_noodles: 1, pasta: 1, pasta_white: 1, pasta_pink: 1, pasta_ww: 1, pizza: 0.3, veg_pizza: 0.3, sandwich: 0.6, grilled_sandwich: 0.6, veg_burger: 1, cheese_burger: 1, veg_roll: 1,
  fried_rice: 1, soup: 0.5, salad: 1, paratha: 1, dosa: 1, masala_dosa: 1, uttapam: 1, rava_dosa: 1, burrito: 1, taco: 0.5, quesadilla: 1, ramen: 1, pho: 1, thukpa: 1, poke_bowl: 1, buddha_bowl: 1, momos: 1, momos_fried: 1, khichdi: 1, upma: 1, poha: 1, omelette: 1, cutlet: 0.5, spring_roll: 0.5, avocado_toast: 0.5, bao: 0.5, quinoa_salad: 1, greek_salad: 1, caesar_salad: 1 };
function comboFood(dish, prot, name) {
  const d = FOOD[dish], a = PROT_ADD[prot]; if (!d || !a || !COMBO_BASE[dish]) return null;
  const id = `add:${dish}:${prot}:${normPhrase(name).replace(/ /g, "_")}`;
  if (!FOOD[id]) {
    const g = d.units[d.du], n = COMBO_BASE[dish], addG = a[0] * n, k = (g + addG) / g;
    const serving = d.per.map((x, i) => (x * g) / 100 + a[1][i] * n);
    const units = {}; for (const [u, v] of Object.entries(d.units)) units[u] = u === "g" || u === "ml" ? v : r1(v * k);
    FOOD[id] = { ...d, id, n: name, units, per: serving.map((x) => (x * 100) / (g + addG)), gen: dish, src: d.src, combo: prot };
  }
  return id;
}
// foods that come in many flavours: "kesar kulfi" is kulfi, "dark chocolate" is chocolate
// dishes a vegetable goes into rather than beside: "mushroom pizza", "palak paratha", "corn sandwich"
const CARBY = new Set(["pizza", "veg_pizza", "paneer_pizza", "pasta", "pasta_white", "pasta_pink", "pasta_ww", "sandwich", "grilled_sandwich", "hakka_noodles", "fried_rice", "maggi", "veg_maggi", "atta_maggi", "momos", "momos_fried", "paratha", "dosa", "masala_dosa", "uttapam", "rava_dosa", "veg_roll", "veg_burger", "pulao", "khichdi", "upma", "poha", "soup", "salad", "cutlet", "pakora", "samosa", "kachori", "veg_biryani", "omelette", "besan_chilla", "moong_chilla", "thepla", "idli", "dhokla", "khaman", "handvo"]);
const VARIETY = new Set(["veg_pizza", "paneer_pizza", "chicken_pizza", "hakka_noodles", "fried_rice", "veg_maggi", "atta_maggi", "momos_fried", "paneer_momos", "chicken_momos", "grilled_sandwich", "paneer_sandwich", "pasta_white", "pasta_pink", "popcorn_butter", "popcorn_caramel", "popcorn_cheese", "kurkure", "chivda", "mixture", "sev", "aloo_bhujia", "cream_biscuit", "digestive", "kachori", "khaman", "besan_ladoo", "barfi", "kulfi", "cornflakes", "veg_biryani", "egg_curry", "rasam", "naan", "cheese_burger", "veg_puff", "protein_bar", "granola_bar", "granola", "cola", "diet_cola", "kombucha", "flavoured_yogurt", "choco_milk", "cheese", "latte", "matcha_latte", "beer", "wine", "sushi", "burrito", "taco", "donut", "croissant", "bagel", "waffle", "kebab", "dimsum", "hummus", "falafel", "ramen", "acai_bowl", "poke_bowl", "buddha_bowl", "tiramisu", "kulcha", "butter_naan", "boba", "almond_milk", "oat_milk", "plant_protein", "in_ASC321", "ice_cream", "chocolate", "cake", "cookie", "biscuit", "juice", "shake", "lassi", "chips", "namkeen", "mithai", "halwa", "kheer", "pizza", "sandwich", "veg_burger", "veg_roll", "momos", "maggi", "pasta", "dosa", "paratha", "aloo_paratha", "thepla", "besan_chilla", "uttapam", "idli", "chutney", "raita", "soup", "salad", "pulao", "khichdi", "dal", "sabzi", "veg_curry", "papdi_chaat", "pakora", "cutlet", "samosa", "chakli", "mathri", "papad", "fries", "popcorn", "appam", "puttu", "thalipeeth", "chikki", "rusk", "dhokla"]);
// a word that names a food on its own: the only kind of word a typo is fixed into
const standalone = (w) => SINGLE.has(w) || !!VEGK[w] || !!PROTK[w] || !!DISHW[w] || !!FORMW[w];
function vocab() {
  if (!WORDS) WORDS = new Set([...ALIAS.flatMap((x) => x.a.split(" ")), ...Object.keys(VEGK), ...Object.keys(PROTK), ...Object.keys(DISHW), ...Object.values(VAR), ...ingIndex().flatMap((x) => x.a.split(" ")), ...Object.keys(FORMW)].filter((x) => x.length >= 3));
  return WORDS;
}
const knownWord = (w) => vocab().has(w) || !!VEGK[w] || !!PROTK[w] || !!DISHW[w];
const foodWord = (w) => SINGLE.has(w) || !!VEGK[w] || !!PROTK[w] || !!DISHW[w]; // a food by itself, not just a flavour
// staples whose names carry an assumption worth seeing ("no ghee", "1 tsp oil"), so they keep Sipi's name
const KEEP_NAME = new Set(["roti", "paratha", "rice", "brown_rice", "bread", "milk", "milk_full", "curd", "greek_yogurt", "chai", "chai_ns", "coffee", "coffee_ns", "egg", "oil", "ghee", "butter", "sugar", "honey", "zero", "paneer", "tofu", "soybean", "soya_chunks", "peanuts", "almonds", "walnuts", "oats", "dalia", "sprouts", "banana", "apple", "papaya", "orange", "guava", "mango", "pomegranate", "dates"]);
// she typed another name for this food ("gobi paratha", "lemon rice", "palak paneer"): show hers
function renamed(b, label) {
  const f = FOOD[b.id]; if (!f || KEEP_NAME.has(b.id) || f.custom || !label) return b.id;
  const prim = normPhrase(String(f.al || "").split("|")[0]).split(" ").filter((w) => !STOP.has(w));
  if (prim.join(" ") === (b.t || []).join(" ")) return b.id;
  return synth(b.id, cap(label)) || b.id;
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// the dish under her own name, with the values of what it's most like
function synth(tpl, name) {
  const t = FOOD[tpl]; if (!t) return null;
  const id = `gen:${tpl}:${normPhrase(name).replace(/ /g, "_")}`;
  if (!FOOD[id]) FOOD[id] = { ...t, id, n: name, gen: tpl };
  return id;
}
const tplOf = (spec, cat) => (typeof spec === "string" ? spec : spec ? spec[cat] || spec.v : null);

// ---------- any ingredient ----------
// Every row of the composition tables, found by any of its names (Hindi, English, regional).
// Asked only after Sipi's own list, the databank and the dish rules, so it never changes how a known dish reads.
const ING = {}; let ING_IDX = null;
function ingIndex() {
  if (ING_IDX) return ING_IDX;
  ING_IDX = [];
  for (const r of IFCT) { ING[r[0]] = r; for (const a of String(r[2]).split("|")) { const n = normPhrase(a); if (n && n.length >= 3) ING_IDX.push({ a: n, code: r[0] }); } }
  ING_IDX.sort((x, y) => y.a.length - x.a.length);
  return ING_IDX;
}
function ingOf(words, exact) {
  const idx = ingIndex(), W = words.filter((w) => w && !STOP.has(w)); if (!W.length) return null;
  const p = W.join(" "), p2 = W.filter((w) => !SOFT.has(w)).join(" ");
  for (const x of idx) if (x.a === p || (p2 && x.a === p2)) return x.code;
  if (exact) return null;
  const one = W.filter((w) => !SOFT.has(w));
  if (one.length === 1 && one[0].length >= 6) { // one slip: "quinao", "avocadoo"
    let best = null, bd = 9;
    for (const x of idx) { if (x.a.includes(" ") || x.a[0] !== one[0][0]) continue; const d = editDist(one[0], x.a); if (d < bd) { bd = d; best = x.code; } }
    if (bd <= (one[0].length >= 8 ? 2 : 1)) return best;
  }
  return null;
}
const COOKS = { C: 2.8, L: 2.5 }; // grains and pulses swell this much when cooked
// a food made from an ingredient row: grains and pulses cooked by the katori, or dry by the gram and spoon
function ingFood(code, dry) {
  const r = (ingIndex(), ING[code]); if (!r) return null;
  const [, n, al, grp, per, , du, g, extra] = r, cooks = COOKS[grp];
  const id = "if_" + code + (cooks && dry ? "_dry" : "");
  if (!FOOD[id]) {
    const units = cooks && dry ? { tbsp: 10, tsp: 3, katori: 60, cup: 90, g: 1 } : { ...(extra || {}), [du]: g, g: 1 };
    FOOD[id] = { id, n: cooks ? `${n}, ${dry ? "dry" : "cooked"}` : n, du: cooks && dry ? "tbsp" : du, units, per: per.map((x) => (cooks && !dry ? x / cooks : x)), src: "ifct", custom: false, al: String(al).toLowerCase(), fs: grp === "U" ? per[2] : 0, oil: grp === "O" ? 100 : 0 };
  }
  return id;
}

// ---------- one ingredient, made into something ----------
// "amla shot", "karela juice", "ragi ladoo", "jeera water", "amla murabba", "palak soup"
const FORMW = { juice: "juice", ras: "juice", shot: "shot", shots: "shot", sharbat: "sharbat", sherbet: "sharbat", sarbat: "sharbat", panna: "sharbat",
  smoothie: "shake", shake: "shake", milkshake: "shake", water: "water", pani: "water", infusion: "water", kadha: "water", kahwa: "water", ladoo: "ladoo", laddu: "ladoo", ladu: "ladoo",
  candy: "candy", murabba: "murabba", murraba: "murabba", powder: "powder", churna: "powder", churan: "powder", chips: "chips", wafers: "chips", malt: "porridge", kanji: "porridge", ambli: "porridge",
  porridge: "porridge", pickle: "@chutney", achar: "@chutney", achaar: "@chutney", soup: "@soup", salad: "@salad", halwa: "@halwa", kheer: "@kheer", payasam: "@kheer",
  raita: "@raita", tikki: "@cutlet" };
const FORM_U = { juice: ["glass", 200, { shot: 30, cup: 150 }], shot: ["shot", 30, { glass: 200, cup: 150 }], sharbat: ["glass", 200, { cup: 150 }], shake: ["glass", 250, { cup: 200 }],
  water: ["glass", 250, { cup: 150 }], ladoo: ["piece", 35, {}], candy: ["piece", 8, { tbsp: 10 }], murabba: ["piece", 30, { tbsp: 20 }], powder: ["tsp", 3, { tbsp: 8 }], chips: ["pack", 30, { katori: 40 }],
  porridge: ["glass", 200, { katori: 150, cup: 200 }] };
const FORM_SUGAR = { sharbat: 7, shake: 4, ladoo: 33, candy: 60, murabba: 60, porridge: 4.8 }, FORM_OIL = { ladoo: 15, chips: 35 };
// per 100 g of the made thing, from 100 g of the ingredient (x) and how much water it holds
function formPer(form, x, water) {
  const d = x.map((v) => v * (water > 20 ? 100 / (100 - water) : 1)); // dried
  const juicy = water > 50, juice = juicy ? [x[0] * 0.8, x[1] * 0.5, x[2] * 0.85, x[3] * 0.2, x[4] * 0.1] : x.map((v) => v * 0.03);
  switch (form) {
    case "juice": case "shot": return juice;
    case "sharbat": return [juice[0] * 0.3 + 28, juice[1] * 0.3, juice[2] * 0.3 + 7, juice[3] * 0.3, juice[4] * 0.3];
    case "shake": return [32 + x[0] * 0.4 + 16, 1.7 + x[1] * 0.4, 2.5 + x[2] * 0.4 + 4, 1.65 + x[3] * 0.4, x[4] * 0.4]; // 55% toned milk, 40% fruit, a little sugar
    case "water": return x.map((v) => v * 0.02);
    case "ladoo": return [d[0] * 0.5 + 269, d[1] * 0.5, d[2] * 0.5 + 33, d[3] * 0.5 + 15, d[4] * 0.5]; // half the ingredient, ghee and jaggery
    case "candy": case "murabba": return [300, 0.5, 74, 0.2, 2];
    case "powder": return d;
    case "chips": return [d[0] * 0.6 + 315, d[1] * 0.6, d[2] * 0.6, d[3] * 0.6 + 35, d[4] * 0.6];
    case "porridge": return [x[0] * 0.12 + 19, x[1] * 0.12, x[2] * 0.12 + 4.8, x[3] * 0.12, x[4] * 0.12];
  }
  return null;
}
// made from one or more ingredients in equal parts ("amla ginger shot", "amla aloe vera juice")
function formFood(form, codes, name) {
  ingIndex(); const rs = String(codes).split("+").map((c) => ING[c]).filter(Boolean);
  if (!rs.length || !FORM_U[form]) return null;
  const pers = rs.map((r) => formPer(form, r[4], r[5])); if (pers.some((x) => !x)) return null;
  const per = pers[0].map((_, i) => pers.reduce((a, x) => a + x[i], 0) / pers.length);
  const [du, g, extra] = FORM_U[form], id = `mix:${form}:${rs.map((r) => r[0]).join("+")}:${normPhrase(name).replace(/ /g, "_")}`;
  if (!FOOD[id]) FOOD[id] = { id, n: name, du, units: { ...extra, [du]: g, g: 1, ml: 1 }, per, src: "mix", custom: false, al: "", fs: FORM_SUGAR[form] || 0, oil: FORM_OIL[form] || 0, base: rs.map((r) => r[1]).join(", ") };
  return id;
}
// the ingredients named in some words, longest names first; the words left over may only be a brand or a flavour, never another food
function ingredientsIn(words) {
  const W = words.filter((w) => w && !STOP.has(w)); if (!W.length) return null;
  const whole = ingOf(W); if (whole) return [whole];
  const codes = [], used = W.map(() => false);
  for (let n = Math.min(3, W.length); n >= 1; n--) for (let i = 0; i + n <= W.length; i++) {
    if (used.slice(i, i + n).some(Boolean)) continue;
    const c = ingOf(W.slice(i, i + n), true);
    if (c) { if (!codes.includes(c)) codes.push(c); for (let k = i; k < i + n; k++) used[k] = true; }
  }
  if (!codes.length || W.some((w, i) => !used[i] && foodWord(w))) return null;
  return codes.slice(0, 3);
}
function formRule(T, label) {
  const fw = T.filter((w) => FORMW[w]); if (!fw.length) return null;
  const key = fw.find((w) => FORMW[w] === "shot") || fw[fw.length - 1], f = FORMW[key];
  const rest = T.filter((w) => !FORMW[w]); if (!rest.length) return null;
  const codes = ingredientsIn(rest); if (!codes) return null;
  // one ingredient Sipi's lists already have in this form ("awla juice", "kapiva amla juice" are amla juice): the same numbers, under her name
  if (codes.length === 1) {
    const base = normPhrase(String(ING[codes[0]][2]).split("|")[0]).split(" ");
    for (const w of [key, ...fw]) { const k = bestFood([...base, w]); if (k && k.extra === 0 && !GENERIC_IDS.has(k.id)) return synth(k.id, cap(label)); }
  }
  if (f[0] === "@") {
    // "paneer salad", "egg soup": the dish with that protein in it
    const pw = rest.length === 1 && PROT_ADD[rest[0]] ? rest[0] : null;
    if (pw && COMBO_BASE[f.slice(1)]) { const c = comboFood(f.slice(1), pw, cap(label)); if (c) return c; }
    return synth(f.slice(1), cap(label));
  }
  return formFood(f, codes.join("+"), cap(label));
}

// ---------- anything else ----------
// Whatever she names still goes in, under her own words, as a rough estimate for its kind of food.
// She can set the real numbers once; then it is one of her foods.
const EST = {
  drink: ["glass", 200, [40, 0.5, 9, 0.5, 0.3], /\b(juice|shot|tea|chai|coffee|latte|cappuccino|espresso|soda|drink|sharbat|sherbet|water|milk|shake|smoothie|kombucha|lemonade|cola|beer|wine|kadha|kahwa|brew|tonic|lassi|chaas|mocktail|cocktail|frappe|squash)\b/],
  sweet: ["piece", 40, [400, 6, 55, 18, 1], /\b(cake|ladoo|laddu|barfi|burfi|sweet|mithai|dessert|pastry|pudding|halwa|kheer|payasam|ice ?cream|kulfi|chocolate|candy|toffee|cookie|brownie|pie|tart|jamun|rasgulla|peda|modak|mousse|custard|jalebi|sandesh|donut|doughnut|muffin|waffle|pancake|crepe)\b/],
  snack: ["serving", 30, [520, 8, 55, 30, 4], /\b(chips|namkeen|pakod\w*|pakor\w*|bhajji|bhajia|fries|fried|crispy|bhujia|mixture|chivda|farsan|nachos|puff|samosa|kachori|vada|tikki|cutlet|crackers?|wafers?|sev)\b/],
  bread: ["piece", 50, [280, 8, 50, 6, 4], /\b(roti|naan|nan|paratha|parotta|bread|bun|pav|kulcha|bhakri|puri|poori|loaf|bagel|toast|sandwich|wrap|roll|pita|tortilla|croissant|thepla|chapati|chapathi|dosa|uttapam|chilla|cheela)\b/],
  rice: ["katori", 150, [140, 3, 25, 3, 1.5], /\b(rice|bhaat|bhat|chawal|pulao|pulav|biryani|khichdi|khichri|risotto|paella|noodles|pasta|ramen|chowmein|spaghetti|macaroni|upma|poha)\b/],
  curry: ["katori", 150, [100, 3, 8, 6, 2], /\b(curry|sabzi|sabji|subzi|masala|gravy|dal|daal|kadhi|stew|korma|kurma|bhaji|kofta|sambar|rasam|usal)\b/],
  dish: ["serving", 150, [130, 4.5, 16, 5, 2], null],
};
function estEntry(u, slot) {
  const id = estFood(u.nm || u.w), f = FOOD[id];
  const q = u.q != null ? u.q * (u.mult || 1) : u.mult || 1;
  return makeEntry(id, q, u.u && unitGrams(f, u.u) != null ? u.u : f.du, slot, u.mods);
}
function estFood(name, cat) {
  name = cap(String(name || "").trim() || "Food");
  if (!EST[cat]) cat = (Object.entries(EST).find(([, v]) => v[3] && v[3].test(name.toLowerCase())) || ["dish"])[0];
  const [du, g, per] = EST[cat], id = `est:${cat}:${normPhrase(name).replace(/ /g, "_")}`;
  if (!FOOD[id]) FOOD[id] = { id, n: name, du, units: { [du]: g, g: 1, ml: 1, katori: g, serving: g }, per, src: "est", custom: false, al: "", fs: 0, oil: 0, est: cat };
  return id;
}
function dishRule(T, label, q, unit) {
  const dishes = T.filter((w) => DISHW[w]);
  const rest = T.filter((w) => !DISHW[w] && (!SOFT.has(w) || VEGK[w]));
  if (!rest.length) return null;
  const vegs = rest.filter((w) => VEGK[w]), prots = rest.filter((w) => PROTK[w]), other = rest.filter((w) => !VEGK[w] && !PROTK[w]);
  if (other.some(foodWord)) return null; // "masala oats": oats is a food of its own
  const kind = KIND_RANK.find((k) => dishes.some((w) => DISHW[w] === k)) || null;
  let tpl = null, name = cap(label);
  if (prots.length) {
    // "chicken sukka", "egg masala", "methi chicken": the protein decides; "rajma chawal" stays two foods
    if (!kind && !vegs.length) return null;
    if (kind && !["dry", "gravy", "bharta", "tikka", "bhurji", "stuffed"].includes(kind)) return null;
    const p = prots[0];
    const saucy = T.some((w) => DISHW[w] === "gravy" || w === "masala");
    if (kind === "tikka" && !saucy) tpl = { chicken: "chicken_tikka", paneer: "paneer_tikka", fish: "fish_fry" }[p];
    else if (kind === "tikka" && p === "paneer") tpl = "paneer_butter_masala";
    else if (kind === "bhurji") tpl = { egg: "omelette", paneer: "paneer_sabzi", tofu: "tofu_bhurji", soya: "soya_curry" }[p];
    else if (p === "fish" && T.includes("fry")) tpl = "fish_fry";
    if (!tpl) { tpl = PROTK[p]; if (tpl[0] === "@") { const b = bestFood(tpl.slice(1).split(" ")); tpl = b && b.extra === 0 ? b.id : null; } }
  } else if (vegs.length) {
    const cat = vegs.some((v) => VEGK[v][1] === "s") ? "s" : vegs.every((v) => VEGK[v][1] === "l") ? "l" : "v";
    if (!kind) {
      if (other.length) return null;
      if (vegs.length === 1) {
        // one vegetable on its own: raw when counted ("1 gajar"), a sabzi when it comes in a katori
        if (RAWOK.has(vegs[0]) && (unit === "piece" || (q != null && !unit))) return synth("raw_veg", `${cap(label)} (raw)`);
        const ex = bestFood(T);
        if (ex && ex.extra === 0 && GENERIC_IDS.has(ex.id) && !["sabzi", "aloo_sabzi"].includes(ex.id)) return synth(ex.id, cap(label)); // "saag"
        if (!label.includes(" ")) name = `${cap(label)} sabzi`;
      }
      tpl = cat === "s" ? "aloo_sabzi" : "sabzi";
    } else {
      if (kind === "pulao" && T.includes("fried") && FOOD.fried_rice) tpl = "fried_rice";
      // the databank may have this exact vegetable dish under a sister word
      if (!tpl) for (const w of KIND_WORDS[kind] || []) { const b = bestFood([...vegs, w]); if (b && b.extra === 0 && !GENERIC_IDS.has(b.id)) { tpl = b.id; break; } }
      tpl = tpl || tplOf(KIND_TPL[kind], cat);
    }
  } else {
    // a vegetable Sipi doesn't know, with a dish word ("kantola sabzi"): a typical dish of that kind
    if (!kind || !other.length) return null;
    tpl = tplOf(KIND_TPL[kind], "v");
  }
  return tpl && FOOD[tpl] ? synth(tpl, name) : null;
}
// the single food whose name holds every word typed (fewest extra words wins; your own, then Sipi's, then the databank)
function bestFood(T) {
  if (!T.length) return null;
  let best = null, second = null;
  for (const e of TOKS) {
    if (!T.every((t) => e.t.includes(t))) continue;
    const extra = e.t.length - T.length, rank = extra * 10 + PRI[e.src];
    if (!best || rank < best.rank) { if (best && best.id !== e.id) second = best; best = { id: e.id, extra, rank, t: e.t }; }
    else if (e.id !== best.id && (!second || rank < second.rank)) second = { id: e.id, extra, rank };
  }
  if (best) best.second = second;
  return best;
}
const sure = (b, n) => !!b && (b.extra === 0 || (n >= 2 && b.extra <= 2 && (!b.second || b.second.rank - b.rank >= 1)));
function matchWords(words) {
  const s0 = " " + words.join(" ") + " "; let s = s0;
  const found = [];
  for (const { a, id } of ALIAS) {
    if (!s.includes(a)) continue;
    const re = aliasRe(a);
    if (!re.test(s)) continue;
    if (!found.some((x) => x.id === id)) found.push({ id, a, pos: s0.search(re) });
    s = s.replace(re, " ");
  }
  found.sort((x, y) => x.pos - y.pos);
  const left = s.split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w) && !SOFT.has(w) && !/^[\d./-]+$/.test(w));
  return { found, left };
}
function parseText(text, slot) {
  let t = " " + text.toLowerCase().replace(/½/g, " 0.5 ").replace(/¼/g, " 0.25 ").replace(/¾/g, " 0.75 ").replace(/[()]/g, " ") + " ";
  t = phrases(t.replace(/'s\b/g, "s").replace(/['’]/g, " "));
  t = t.replace(/(chai|tea|coffee) with milk/g, "$1").replace(/(\d+(?:\.\d+)?)\s+and\s+(?:a\s+)?half/g, (m, a) => String(+a + 0.5)).replace(/\bone and (?:a )?half\b/g, "1.5").replace(/\btwo and (?:a )?half\b/g, "2.5");
  const chunks = t.split(/,|;|\+|&|\n|\band\b|\bwith\b|\baur\b|\bthen\b|\bplus\b/).map((x) => x.trim()).filter(Boolean);
  // "amla and ginger shot", "apple, beetroot and carrot juice": one drink of several ingredients
  for (let i = chunks.length - 2; i >= 0; i--) {
    const a = normPhrase(chunks[i]).split(" "), b = normPhrase(chunks[i + 1]).split(" ");
    if (/\d/.test(chunks[i]) || a.length > 3 || !ingOf(a, true)) continue;
    const bi = b.filter((w) => !FORMW[w] && !/^\d/.test(w) && !UNIT_ALIAS[w]);
    if (b.some((w) => ["juice", "shot", "sharbat", "shake", "water"].includes(FORMW[w])) && bi.length && ingredientsIn(bi)) chunks.splice(i, 2, chunks[i] + " " + chunks[i + 1]);
  }
  const items = [], unknown = [], notes = [];
  let prev = null; // where the last chunk's items start, so "chai, sugar free" reaches back to the chai
  for (let raw of chunks) {
    const mods = [];
    for (const [re, m] of MODS) if (re.test(raw)) { mods.push(m); raw = raw.replace(new RegExp(re.source, "g"), " "); }
    const start = items.length;
    const toks = raw.replace(/(\d)([a-z])/g, "$1 $2").replace(/[^a-z0-9./\s-]/g, " ").split(/\s+/).filter(Boolean);
    const segs = []; let cur = { w: [], q: null };
    for (const tk of toks) {
      const digit = /^\d+(\.\d+)?(\/\d+)?$/.test(tk);
      const word = !digit && tk in WORDNUM && tk !== "a" && tk !== "an";
      if (digit || word) {
        const v = digit ? (tk.includes("/") ? +tk.split("/")[0] / (+tk.split("/")[1] || 1) : parseFloat(tk)) : WORDNUM[tk];
        if (cur.q != null) { segs.push(cur); cur = { w: [], q: null }; }
        cur.q = v;
      } else cur.w.push(tk);
    }
    segs.push(cur);
    // "churi 2 roti": the rotis are how much churi, not rotis on the side
    for (let i = segs.length - 2; i >= 0; i--) {
      const a = segs[i], b = segs[i + 1];
      if (a.q == null && a.w.some((w) => CHURIW.test(w)) && b.q != null && b.w.length && b.w.every((w) => ROTIW.test(w) || STOP.has(w))) segs.splice(i, 2, { q: b.q, w: [...b.w, ...a.w] });
    }
    let sugarOnly = null;
    for (const sg of segs) {
      let unit = null, mult = 1; const words = [], raws = [];
      for (const w of sg.w) { if (UNIT_ALIAS[w]) { if (!unit) unit = UNIT_ALIAS[w]; continue; } if (w in SIZE) { mult *= SIZE[w]; continue; } if (w in WORDNUM) continue; words.push(norm(w)); raws.push(w); }
      const pizzaW = sg.w.find((w) => PIZZA_N[w]);
      if (!words.length) continue;
      const fixed = words.map((w) => fixWord(w) || w);
      fixed.forEach((w, i) => { if (w !== words[i]) notes.push(`read "${words[i]}" as "${w}"`); });
      const T = fixed.filter((w) => !STOP.has(w) && w.length > 1);
      // her own words for the dish's name ("lauki ki sabzi"), with any typo fixed
      const label = fixed.map((w, i) => (w !== words[i] ? w : raws[i])).map((w) => LABELW[w] || w).filter((w, i) => !STOP.has(fixed[i]) || ["ka", "ki", "ke", "aur", "wala", "wali", "wale"].includes(fixed[i])).join(" ").replace(/^(ka|ki|ke|aur) | (ka|ki|ke|aur)$/g, "").trim();
      const add = (id, first) => {
        const f = FOOD[id]; let q = first && sg.q != null ? sg.q : 1, mm = mult;
        let u = first ? unit : null;
        if (u === "piece" && !f.units.piece) u = f.du;
        if (u && unitGrams(f, u) == null) u = null;
        const base = f.gen || f.id;
        // "2 roti ki churi": churi counted by the rotis that went into it
        if (first && !u && sg.q != null && CHURI.has(base) && raws.some((w) => ROTIW.test(w))) u = "roti";
        // a whole pizza by its size: "1 medium pizza" is six medium slices, "a regular pizza" four smaller ones
        if (first && PIZZA.has(base) && pizzaW) {
          const sz = PIZZA_SZ[pizzaW];
          if (!u) { u = sz === "small" ? "regular pizza" : sz + " pizza"; mm = 1; }
          else if (u === "slice" || u === "piece") { if (sz !== "medium") u = sz + " slice"; mm = 1; }
        }
        // "6 momos", "3 chicken tikka": a bare count of things that come by the plate is pieces
        if (first && !u && sg.q != null && sg.q >= 2 && f.units.piece && CONTAINER.has(f.du)) u = "piece";
        if (!u && q > 10 && !["piece", "roti", "egg", "slice"].includes(f.du)) u = "g";
        items.push(makeEntry(id, q * mm, u || f.du, slot, mods));
      };
      // her own spelling of words Sipi couldn't place, for naming them
      const rawOf = (ws) => { const used = new Set(); return ws.map((w) => { const i = fixed.findIndex((x, k) => x === w && !used.has(k)); if (i < 0) return w; used.add(i); return raws[i]; }).join(" "); };
      const unk = (w, first, nm) => ({ t: (first && sg.q != null ? sg.q + " " : "") + (first && unit ? unit + " " : "") + w, w, nm: nm || rawOf(w.split(" ")), q: first ? sg.q : null, u: first ? unit : null, mult: first ? mult : 1, mods });
      if (!T.length) continue;
      // "100 g chicken", "200 g fish": the meat itself, cooked, by weight
      if ((unit === "g" || unit === "kg") && T.length === 1 && BARE_MEAT[T[0]] && FOOD[BARE_MEAT[T[0]]]) { add(BARE_MEAT[T[0]], true); continue; }
      // 0. a vegetable (or protein) with a dish word, under her name: "drumstick curry", "lauki ki sabzi", "gajar matar", "chicken sukka"
      let b = bestFood(T);
      if (!(b && b.extra === 0 && !GENERIC_IDS.has(b.id))) {
        const fm = formRule(T, label); if (fm) { add(fm, true); continue; }
        if (!T.some((w) => VEGK[w] || PROTK[w] || DISHW[w])) { const ic = ingOf(T); if (ic) { const id = ingFood(ic, ["g", "kg", "tbsp", "tsp", "scoop"].includes(unit) || /\b(dry|raw|uncooked|flour|atta)\b/.test(raws.join(" "))); if (!unit && sg.q != null && FOOD[id].units.piece) unit = "piece"; add(id, true); continue; } }
        const g = dishRule(T, label, sg.q, unit); if (g) { add(g, true); continue; }
      }
      // 1. the whole phrase names one food ("veg pulav", "paneer butter masala")
      if (!sure(b, T.length)) { const T2 = T.filter((w) => !SOFT.has(w)); b = T2.length && T2.length < T.length && sure(bestFood(T2), T2.length) ? bestFood(T2) : null; }
      // "dal chawal" is two foods, not a databank porridge that happens to mention both
      if (b && b.extra > 0) { const mm = matchWords(fixed); if (mm.found.filter((x) => x.a.split(" ").some((w) => !SOFT.has(w))).length >= 2 && !mm.left.length) b = null; }
      if (b) { if (b.id === "sugar" && sg.q == null) sugarOnly = items.length; add(b.extra === 0 ? renamed(b, label) : b.id, true); continue; }
      // 2. several foods in one breath ("roti dal")
      const m = matchWords(fixed);
      // "2 egg omelette" is one omelette made of 2 eggs, not eggs plus an omelette
      if (m.found.some((x) => x.id === "omelette") && m.found.some((x) => x.id === "egg")) {
        m.found = m.found.filter((x) => x.id !== "egg");
        if (sg.q != null) { sg.q = sg.q / 2; unit = null; }
      }
      // "2 roti ki meethi churi" is churi made of 2 rotis, not rotis plus churi
      if (m.found.some((x) => CHURI.has(x.id)) && m.found.some((x) => x.id === "roti")) m.found = m.found.filter((x) => x.id !== "roti");
      // "rohu fish", "salmon fish", "basa machli": the fish word only says what it is
      if (m.found.some(bareFish)) {
        const other = m.found.some((x) => !bareFish(x) && FISHY.test(FOOD[x.id].n + " " + (FOOD[x.id].al || "")));
        const ic = !other && m.left.length ? ingOf(m.left) : null;
        if (other || (ic && ING[ic] && ING[ic][3] === "H")) m.found = m.found.filter((x) => !bareFish(x));
      }
      // the flour or size of a bread is part of it, never a food of its own: "chakki atta roti", "1 whole pizza"
      if (m.found.length && m.left.length) {
        if (m.found.some((x) => bready(x.id))) m.left = m.left.filter((w) => !FLOURW.has(w));
        if (m.found.some((x) => PIZZA.has(x.id))) m.left = m.left.filter((w) => !PIZZA_N[w]);
      }
      // protein in a dish: "egg dosa", "chicken burrito", "paneer frankie" are that dish with the protein added
      if (m.found.length === 2 && !m.left.length) {
        const pi = m.found.findIndex((x) => PROT_ADD[x.a]), dish = m.found[1 - pi];
        if (pi >= 0 && dish && COMBO_BASE[dish.id] && !PROT_ADD[dish.a]) { const c = comboFood(dish.id, m.found[pi].a, cap(label)); if (c) { add(c, true); continue; } }
      }
      // a flavour or brand Sipi doesn't know, before a food that comes in many kinds: "kesar kulfi", "dark chocolate"
      const after = m.found.length === 1 ? (" " + fixed.join(" ") + " ").slice(m.found[0].pos + m.found[0].a.length + 1).split(/\s+/).filter((w) => w && !STOP.has(w)) : ["x"];
      if (m.found.length === 1 && m.left.length && VARIETY.has(m.found[0].id) && !after.length && m.left.every((w) => !foodWord(w) || (VEGK[w] && CARBY.has(m.found[0].id)))) {
        const g = synth(m.found[0].id, cap(label)); if (g) { add(g, true); continue; }
      }
      m.found.forEach((fd, k) => add(fd.id, k === 0));
      if (m.left.length) {
        const lb = bestFood(m.left);
        if (sure(lb, m.left.length)) add(lb.id, !m.found.length);
        else {
          // any ingredient by any of its names: "amla", "chia seeds", "quinoa", "kulthi"; grains by the gram or spoon are dry
          const ic = ingOf(m.left), dry = ["g", "kg", "tbsp", "tsp", "scoop"].includes(unit) || /\b(dry|raw|uncooked|flour|atta)\b/.test(raws.join(" "));
          if (ic) { const id = ingFood(ic, dry); if (!unit && sg.q != null && !m.found.length && FOOD[id].units.piece) unit = "piece"; add(id, !m.found.length); }
          else unknown.push(unk(m.left.join(" "), !m.found.length, rawOf(m.left)));
        }
      } else if (!m.found.length && (sg.q != null || unit || !items.length)) unknown.push(unk(T.join(" "), true)); // "1 katori curry" names no dish: ask which one ("with thick gravy" just describes the last one)
    }
    if (start === items.length && mods.length && prev != null) {
      // a chunk that only says "sugar free", "no oil" or "restaurant" changes the foods just before it
      for (let i = prev; i < items.length; i++) { const e = items[i]; items[i] = makeEntry(e.fid, e.q, e.u, slot, [...(e.mods || []), ...mods]); }
      continue;
    }
    // "chai with sugar": chai already has a spoon in it; "chai with 2 tsp sugar": count it as plain chai plus the sugar
    if (prev != null && start < items.length && items.slice(start).every((e) => e.fid === "sugar")) {
      const drinks = items.slice(prev, start).filter((e) => NS[e.fid]);
      if (drinks.length) {
        if (sugarOnly === start && items.length - start === 1) items.splice(start, 1);
        else for (let i = prev; i < start; i++) if (NS[items[i].fid]) { const e = items[i]; items[i] = makeEntry(NS[e.fid], e.q, e.u, slot, e.mods); }
        continue;
      }
    }
    if (mods.includes("nosugar")) for (let i = items.length - 1; i >= start; i--) if (items[i].fid === "sugar" || items[i].fid === "honey") items.splice(i, 1);
    prev = start < items.length ? start : prev;
  }
  return { items, unknown, notes: [...new Set(notes)] };
}
// the food list search: every word you type counts, close spellings too
function searchFoods(q, limit) {
  const T = normPhrase(q).split(" ").filter((w) => w && !STOP.has(w));
  if (!T.length) return ["tofu_seared", "soya_curry", "soybean", "soybean_roasted", "sprouts", "moong_chilla", "peanuts", "dal"].map((id) => FOOD[id]).filter(Boolean);
  const best = new Map();
  for (const e of TOKS) {
    let sc = 0;
    for (const w of T) {
      if (e.t.includes(w)) sc += 3;
      else if (w.length >= 3 && e.t.some((x) => x.startsWith(w))) sc += 2;
      else if (w.length >= 4 && e.t.some((x) => x.length >= 3 && editDist(w, x) <= (w.length >= 7 ? 2 : 1))) sc += 1;
    }
    if (!sc) continue;
    sc = sc * 10 - Math.max(0, e.t.length - T.length) - PRI[e.src] * 0.6;
    if (!best.has(e.id) || sc > best.get(e.id)) best.set(e.id, sc);
  }
  const out = [...best.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit || 10).map(([id]) => FOOD[id]);
  // raw ingredients from the composition tables, after Sipi's own foods
  const seen = new Set();
  for (const x of ingIndex()) {
    if (out.length >= (limit || 10)) break;
    const xt = x.a.split(" ");
    if (seen.has(x.code) || !T.every((w) => xt.includes(w) || (w.length >= 3 && xt.some((y) => y.startsWith(w))))) continue;
    seen.add(x.code); const id = ingFood(x.code, false); if (id && !out.includes(FOOD[id])) out.push(FOOD[id]);
  }
  return out;
}
// packaged foods (brands, packets) from Open Food Facts, when you're online
const onlineCache = new Map();
async function searchOnline(q) {
  q = q.trim(); if (!q) return [];
  if (onlineCache.has(q)) return onlineCache.get(q);
  const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=20&fields=code,product_name,product_name_en,brands,nutriments,serving_quantity,countries_tags`;
  const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch(url, { signal: ctl.signal }); if (!r.ok) throw new Error("http " + r.status);
    const j = await r.json();
    const out = (j.products || []).map((p) => {
      const n = p.nutriments || {}, kcal = +(n["energy-kcal_100g"] ?? (n.energy_100g != null ? n.energy_100g / 4.184 : NaN));
      const P = +(n.proteins_100g ?? NaN), C = +(n.carbohydrates_100g ?? 0), F = +(n.fat_100g ?? 0), fb = +(n.fiber_100g ?? 0), su = +(n.sugars_100g ?? 0);
      const name = (p.product_name_en || p.product_name || "").trim();
      if (!name || !(kcal >= 0) || !(P >= 0) || kcal > 950) return null;
      const calc = 4 * P + 4 * C + 9 * F; if (kcal > 30 && Math.abs(calc - kcal) / kcal > 0.35) return null;
      const sq = +p.serving_quantity;
      return { code: String(p.code || "").replace(/\D/g, "") || uid(), name, brand: (p.brands || "").split(",")[0].trim(), per: [kcal, P, C, F, fb], fs: su, sq: sq > 0 && sq < 1000 ? sq : null, india: (p.countries_tags || []).includes("en:india") };
    }).filter(Boolean).sort((a, b) => b.india - a.india).slice(0, 6);
    onlineCache.set(q, out); return out;
  } finally { clearTimeout(timer); }
}
// what a dish is, from Wikipedia, and the closest dishes in the food list
const wikiCache = new Map();
const FOODY = /\b(dish|dishes|food|cuisine|snack|sweet|dessert|curry|bread|flatbread|drink|beverage|rice|vegetables?|recipe|cooked|fried|baked|steamed|meal|breakfast|street|confection|porridge|soup|stew|pancake|crepe|dumpling|chutney|pickle|salad|lentils?|gravy|fritter|cake|biscuit|noodles?)\b/i;
const GENERIC = new Set("mixture curry pancake cake bread roll soup salad snack sweet dish gravy fry sauce bean green leaf leave stew flour dough ball batter mash spice oil water".split(" "));
function suggestFrom(text, skip) {
  // the first sentence says what the dish is; use the second only if the first names nothing
  for (const sen of (text.match(/[^.!?]+[.!?]?/g) || [text]).slice(0, 2)) {
    const words = normPhrase(sen).split(" ").filter((w) => w && !skip.has(w)), ids = [];
    for (const x of matchWords(words).found) {
      if (GENERIC.has(x.a) || /^(oil|ghee|butter|salt|sugar|water|zero|chilli|lemon|jeera)$/.test(x.id) || ids.includes(x.id)) continue;
      ids.push(x.id); if (ids.length >= 3) break;
    }
    if (ids.length) return ids;
  }
  return [];
}
async function searchWiki(q) {
  q = q.trim(); if (!q) return null;
  if (wikiCache.has(q)) return wikiCache.get(q);
  const url = `https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&generator=search&gsrlimit=4&gsrsearch=${encodeURIComponent(q)}&prop=extracts&exintro=1&explaintext=1&exsentences=3`;
  const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch(url, { signal: ctl.signal }); if (!r.ok) throw new Error("http " + r.status);
    const j = await r.json();
    const pages = Object.values((j.query && j.query.pages) || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
    const qt = normPhrase(q).split(" ").filter((w) => w && !STOP.has(w));
    const near = (a, b) => a === b || (a.length >= 4 && b.length >= 4 && editDist(a, b) <= (a.length >= 7 ? 2 : 1));
    const bare = (x) => String(x || "").replace(/\s*\([^()]*\)/g, "").replace(/\s*\([^()]*\)/g, "").replace(/\s+/g, " ").trim(); // drop "(Gujarati: …)", "(dish)"
    const hit = qt.length ? pages.find((p) => { const tt = normPhrase(bare(p.title)).split(" "); return qt.filter((w) => tt.some((t) => near(w, t))).length >= Math.ceil(qt.length / 2) && FOODY.test(p.extract || ""); }) : null;
    let out = null;
    if (hit) {
      const title = bare(hit.title), text = bare(hit.extract).replace(/\s+([,.;])/g, "$1");
      const first = (text.match(/^.+?[.!?](?=\s|$)/) || [text])[0];
      out = { title, text: first.length > 230 ? first.slice(0, 227) + "…" : first, url: "https://en.wikipedia.org/wiki/" + encodeURIComponent(hit.title.replace(/ /g, "_")), ids: suggestFrom(text, new Set([...qt, ...normPhrase(title).split(" ")])) };
    }
    wikiCache.set(q, out); return out;
  } finally { clearTimeout(timer); }
}
// turn an online product into one of your foods, so it works offline from then on
function saveOnlineFood(o, typed) {
  const id = "off_" + o.code, g = o.sq || 100, m = g / 100;
  if (!(S.lib.foods || []).some((x) => x.id === id)) {
    const n = [o.name, o.brand].filter(Boolean).join(" · ").slice(0, 70);
    S.lib.foods = [...(S.lib.foods || []), { id, src: "off", n, a: [o.name, typed].filter(Boolean).join("|").toLowerCase(), du: "serving", g: r1(g), k: r0(o.per[0] * m), p: r1(o.per[1] * m), c: r1(o.per[2] * m), f: r1(o.per[3] * m), fb: r1(o.per[4] * m), fs: r1(o.fs * m) }];
  }
  return id;
}
// remember what a name you typed means
function rememberName(typed, id) {
  const a = normPhrase(typed); if (!a || !FOOD[id]) return false;
  if (TOKS.some((e) => e.id === id && e.t.join(" ") === a)) return false;
  S.lib.alias = { ...(S.lib.alias || {}), [a]: id };
  return true;
}

// ---------- barcodes ----------
// a GTIN check digit catches a mistyped number (scanned numbers are already checked by the scanner)
function bcValid(code) {
  if (!/^\d{8}$|^\d{12,14}$/.test(code)) return false;
  if (code.length === 8) return true; // EAN-8 or a short UPC-E: let the database decide
  const d = code.split("").map(Number), check = d.pop();
  const sum = d.reverse().reduce((a, x, i) => a + x * (i % 2 === 0 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === check;
}
const bcVariants = (code) => [code, ...(code.length === 12 ? ["0" + code] : []), ...(code.length === 13 && code[0] === "0" ? [code.slice(1)] : [])];
function savedByBarcode(code) {
  const v = bcVariants(code);
  return (S.lib.foods || []).find((f) => v.includes(f.bc) || v.some((c) => f.id === "off_" + c)) || null;
}
const bcCache = new Map();
// the label values for one barcode, from Open Food Facts; null when no product has that number
async function lookupBarcode(code) {
  if (bcCache.has(code)) return bcCache.get(code);
  const F = "code,product_name,product_name_en,brands,nutriments,serving_quantity,serving_size,product_quantity,quantity,image_front_small_url";
  let out = null;
  for (const c of bcVariants(code)) {
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 10000);
    try {
      const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${c}.json?fields=${F}`, { signal: ctl.signal });
      if (r.status === 404) continue;
      if (!r.ok) throw new Error("http " + r.status);
      const j = await r.json();
      if (j.status === 1 && j.product) { out = readProduct(j.product, code); break; }
    } finally { clearTimeout(timer); }
  }
  bcCache.set(code, out); return out;
}
function readProduct(p, code) {
  const n = p.nutriments || {}, val = (v) => (v === "" || v == null || !isFinite(+v) ? null : +v);
  const sq = val(p.serving_quantity), pq = val(p.product_quantity);
  const pick = (suf) => ({ k: val(n["energy-kcal" + suf]) ?? (val(n["energy" + suf]) != null ? val(n["energy" + suf]) / 4.184 : null), p: val(n["proteins" + suf]), c: val(n["carbohydrates" + suf]), f: val(n["fat" + suf]), fb: val(n["fiber" + suf]), fs: val(n["added-sugars" + suf]) });
  let per = pick("_100g");
  if (per.k == null && sq > 0) { const s = pick("_serving"); if (s.k != null) per = Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v == null ? null : (v * 100) / sq])); }
  const r = (x) => (x == null ? null : Math.round(x * 100) / 100);
  return { code, name: (p.product_name_en || p.product_name || "").trim(), brand: (p.brands || "").split(",")[0].trim(), qty: (p.quantity || "").trim(), img: p.image_front_small_url || "", sq: sq > 0 && sq < 2000 ? r(sq) : null, pq: pq > 0 && pq < 10000 ? r(pq) : null, per: { k: per.k == null ? null : Math.round(per.k), p: r(per.p), c: r(per.c), f: r(per.f), fb: r(per.fb), fs: r(per.fs) } };
}
// things on a label that can't all be true, so they're worth a second look
function labelWarnings(per) {
  const w = [];
  if (per.k == null || per.p == null || per.c == null || per.f == null) w.push("Some numbers are missing.");
  else {
    if (per.p + per.c + per.f > 101) w.push("Protein, carbs and fat add up to more than 100 g per 100 g.");
    const calc = 4 * per.p + 4 * per.c + 9 * per.f;
    if (per.k > 40 && Math.abs(calc - per.k) / per.k > 0.2) w.push(`The calories don't match the protein, carbs and fat (they add up to about ${Math.round(calc)} kcal).`);
    if (per.k > 950) w.push("More than 950 kcal per 100 g isn't possible for food.");
  }
  return w;
}
// keep a packet as one of her foods, under its barcode; label values are per 100 g
function saveBarcodeFood(code, info, per, ok) {
  const old = savedByBarcode(code), id = old ? old.id : "off_" + code;
  const units = {}; if (info.sq) units.serving = info.sq; if (info.pq) units.pack = info.pq;
  const du = info.sq ? "serving" : info.pq ? "pack" : "serving", g = units[du] || 100, m = g / 100;
  if (!units[du]) units[du] = g;
  const name = (info.name || "Packet " + code).slice(0, 70), brand = (info.brand || "").slice(0, 40);
  const n = brand && !name.toLowerCase().includes(brand.toLowerCase()) ? `${name} · ${brand}` : name;
  const r2 = (x) => Math.round((+x || 0) * 100) / 100;
  const food = { id, src: ok ? "label" : "off", ok: !!ok, bc: code, img: (info.img || "").slice(0, 300), per100: [per.k, per.p, per.c, per.f, per.fb].map(r2), n, a: [name, brand && `${brand} ${name}`].filter(Boolean).join("|").toLowerCase(), du, g: r1(g), units, k: r0(per.k * m), p: r1(per.p * m), c: r1((per.c || 0) * m), f: r1((per.f || 0) * m), fb: r1((per.fb || 0) * m), fs: r1((per.fs || 0) * m) };
  S.lib.foods = [...(S.lib.foods || []).filter((x) => x.id !== id), food];
  return id;
}

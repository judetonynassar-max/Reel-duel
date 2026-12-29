/* Judosville expanded furniture catalog: 200 unique items per category (12 categories = 2,400 items).
   Compact data-driven generator with curated silhouettes, themed palettes, and multi-part 3D models.
   IDs match /^[a-z][a-z0-9_]{1,15}$/ for profile save validation. */

const P = (name, a, b, c, priceMul = 1, opt = {}) => ({ n: name, a, b, c, pm: priceMul, o: opt });

/* 10 curated palettes per category */
const PAL = {
  bd: [
    P("Cloud", "#f6f4ef", "#dbe6f5", "#c8a98a", 1),
    P("Blush", "#f8c9d4", "#fff4f6", "#d4a46a", 1.05),
    P("Sage", "#9db8a0", "#eef3ed", "#b89068", 1.05),
    P("Walnut", "#6e472f", "#e8dcc8", "#c89b3c", 1.15),
    P("Lavender", "#b8a2f0", "#f4f0ff", "#ffd27a", 1.1),
    P("Coastal", "#5c9ec9", "#f4f8fb", "#e3c898", 1.1),
    P("Velvet Plum", "#5b3266", "#edd9f2", "#e8be5a", 1.25, { r: .85 }),
    P("Scandi", "#d8c3a5", "#ffffff", "#8b9aa8", 1),
    P("Rosewood", "#7a3340", "#f7ece8", "#d8aa58", 1.2),
    P("Midnight", "#242947", "#dce2f5", "#f0c85c", 1.3, { m: .15 }),
  ],
  bt: [
    P("Porcelain", "#f5f7f8", "#d7e7f2", "#b9c4cf", 1, { r: .25 }),
    P("Spa Sage", "#9ab5a3", "#f1f6f2", "#d1ab66", 1.1),
    P("Terrazzo", "#eadfce", "#c98b6b", "#7d9c99", 1.15),
    P("Seafoam", "#7cd4cf", "#eefbfa", "#c8b38a", 1.05),
    P("Blush Tile", "#f2b8c6", "#fff5f7", "#d9b05a", 1.1),
    P("Marble", "#eceae5", "#cfd2d6", "#d4af37", 1.3, { r: .2, m: .1 }),
    P("Slate", "#4c5460", "#dfe5ec", "#c8c2b4", 1.2, { r: .35 }),
    P("Nordic", "#d9c2a3", "#f7f5f0", "#7e95a3", 1.05),
    P("Cobalt", "#2d5ca8", "#edf3fc", "#e5c158", 1.2),
    P("Obsidian", "#23252c", "#e8e3d8", "#d4af37", 1.35, { r: .2, m: .2 }),
  ],
  fn: [
    P("Oak", "#b8824e", "#f1e5d1", "#6e472f", 1),
    P("Birch", "#dcc49e", "#faf6ef", "#9c7c57", .95),
    P("Walnut", "#6e472f", "#e3d6c4", "#b89045", 1.1),
    P("Teak", "#9c5e34", "#f0e2ca", "#424a46", 1.1),
    P("Cream", "#f2ebdd", "#d6ccb8", "#a87e52", 1),
    P("Olive", "#6f8259", "#efe9d8", "#8d6846", 1.05),
    P("Terracotta", "#c46b4c", "#f6e7dc", "#5a4234", 1.05),
    P("Denim", "#4e6d99", "#eff2f7", "#8a6240", 1.05),
    P("Charcoal", "#3b3e45", "#d9dbe0", "#b8945e", 1.15),
    P("Honey", "#d49c52", "#fff5df", "#5c3d24", 1.05),
  ],
  fc: [
    P("Gilded", "#e5bd4b", "#fff6d6", "#231e30", 1.2, { m: .65, r: .25 }),
    P("Royal", "#5a2b91", "#f4e6ff", "#f5c542", 1.3, { m: .2 }),
    P("Pearl", "#f6f2eb", "#dfd6c7", "#d9b44a", 1.2, { r: .2 }),
    P("Emerald", "#1c6b4d", "#e4f5ed", "#f0c850", 1.25, { m: .15 }),
    P("Ruby", "#9e1f3a", "#fce6eb", "#f0c850", 1.3),
    P("Sapphire", "#1d458a", "#e4eefc", "#e6c35a", 1.25),
    P("Rose Gold", "#e0a193", "#fff0ec", "#c47d6e", 1.25, { m: .55, r: .28 }),
    P("Onyx", "#1b1c24", "#d9dce6", "#f0c54a", 1.4, { r: .2, m: .25 }),
    P("Ivory", "#fffaf0", "#d4b483", "#8f6838", 1.15),
    P("Diamond", "#d9f0ff", "#ffffff", "#7fb9e8", 1.5, { r: .12, m: .3 }),
  ],
  xm: [
    P("Holly", "#c92a2a", "#2b7a4b", "#ffd23f", 1),
    P("Pine", "#1f5f3c", "#e8eef2", "#d93b3b", 1),
    P("Candy", "#e84855", "#ffffff", "#ff99b8", 1.05),
    P("Snow", "#edf4f8", "#b9d9eb", "#c9a24b", 1.1, { r: .25 }),
    P("Gold Star", "#e8b93a", "#1f5939", "#fff4c9", 1.2, { m: .5, r: .3 }),
    P("Frost", "#7ec8e3", "#f4fbff", "#c9d4df", 1.1, { r: .2 }),
    P("Ginger", "#a86434", "#f8e8d0", "#e63946", 1.05),
    P("Berry", "#7d1d3f", "#f6e7ec", "#e0b34c", 1.15),
    P("Cocoa", "#5c3824", "#f4eadc", "#4d9e6a", 1),
    P("Alpine", "#3c6e5c", "#dce3e8", "#c87a3b", 1.1),
  ],
  dc: [
    P("Brass", "#d4a83b", "#1e2736", "#f2e6cc", 1.15, { m: .55, r: .28 }),
    P("Jade", "#1f7a68", "#f3ead8", "#d9af45", 1.2),
    P("Gatsby", "#1b1d28", "#e5c158", "#f6efe0", 1.25, { r: .22 }),
    P("Coral", "#e07268", "#fff0ea", "#d8ab4a", 1.1),
    P("Blush", "#eab6ba", "#faf1ef", "#d4a83b", 1.1),
    P("Navy", "#1f3257", "#eef1f6", "#e0ba54", 1.2),
    P("Champagne", "#ead8b5", "#fff9ee", "#b88d3a", 1.15, { m: .25 }),
    P("Peacock", "#1a5c78", "#2d9e8f", "#e8c154", 1.2),
    P("Plum", "#5c2751", "#f4eaf2", "#dfba55", 1.2),
    P("Opal", "#e8eef2", "#b8d0d9", "#d4a83b", 1.15, { r: .2 }),
  ],
  mx: [
    P("Carnival", "#ff4f8b", "#ffd23f", "#29d3b5", 1.1),
    P("Jungle", "#2e8b57", "#f29e4c", "#542344", 1.1),
    P("Sunset", "#ff6b35", "#ffbe0b", "#8338ec", 1.15),
    P("Velvet", "#8a2be2", "#ff70a6", "#ffd166", 1.2),
    P("Citrus", "#f4d35e", "#ee964b", "#0d3b66", 1.05),
    P("Boho Pop", "#e07a5f", "#3d405b", "#81b29a", 1.05),
    P("Disco", "#d63af5", "#00bbf9", "#fee440", 1.25, { m: .3, r: .2 }),
    P("Peony", "#ff6fae", "#2ec4b6", "#1a1423", 1.1),
    P("Mosaic", "#2a9d8f", "#e9c46a", "#e76f51", 1.15),
    P("Candy Pop", "#ff8fab", "#90e0ef", "#ffd166", 1.1),
  ],
  ne: [
    P("Hot Pink", "#ff2d95", "#1c1236", "#18e6ff", 1.1, { glow: "#ff2d95" }),
    P("Laser Cyan", "#00e5ff", "#15122d", "#ff3ea5", 1.1, { glow: "#00c8e8" }),
    P("Arcade", "#8b2dff", "#1a1033", "#ffd93d", 1.15, { glow: "#7a2bff" }),
    P("Synthwave", "#ff5e6c", "#241345", "#ffcf3a", 1.15, { glow: "#ff4f6a" }),
    P("Acid Lime", "#7dff2b", "#141f18", "#ff2d95", 1.1, { glow: "#5be01a" }),
    P("Vapor", "#ff77c8", "#2d2a5f", "#5ef2d6", 1.15, { glow: "#ff66be" }),
    P("Tangerine", "#ff7b1c", "#1e1226", "#29e3ff", 1.1, { glow: "#ff6a00" }),
    P("Cobalt", "#2979ff", "#111633", "#ffea00", 1.1, { glow: "#2068f0" }),
    P("Magenta", "#e040fb", "#19102e", "#00f5d4", 1.2, { glow: "#cc20f0" }),
    P("Electric", "#ffe600", "#1b1433", "#ff2d95", 1.15, { glow: "#d9c200" }),
  ],
  ft: [
    P("Aero", "#d8eef8", "#50b6ff", "#1e2738", 1.1, { r: .2, m: .25 }),
    P("Chrome", "#c4ccd6", "#eef3f8", "#18e6ff", 1.25, { m: .7, r: .18, glow: "#0eaed0" }),
    P("Matrix", "#1a2b22", "#35f27a", "#9aa8a0", 1.15, { glow: "#24d464" }),
    P("Ice Pop", "#bfe9ff", "#ff8fc3", "#f6faff", 1.1, { r: .2 }),
    P("Holo", "#b79cff", "#7cf0ff", "#ff9be4", 1.25, { r: .18, m: .3, glow: "#6ccae8" }),
    P("Silver", "#b8c0cb", "#2a3040", "#ffd23f", 1.15, { m: .6, r: .22 }),
    P("Orbit", "#2e3a59", "#e8eef7", "#ff6b35", 1.15, { r: .25 }),
    P("Glow", "#f0f4ff", "#6b4ef0", "#29e3ff", 1.2, { glow: "#4d35d8" }),
    P("Plasma", "#2b1c4f", "#ff4f8b", "#5ef2d6", 1.25, { glow: "#ff3578" }),
    P("Glass", "#d6f5ff", "#eefaff", "#3a4559", 1.2, { r: .1, m: .2 }),
  ],
  el: [
    P("Graphite", "#2a2d36", "#586070", "#4fb6ff", 1.05, { m: .25, r: .3 }),
    P("Studio White", "#f2f4f7", "#cbd2dc", "#5be37d", 1, { r: .25 }),
    P("Titanium", "#8b929e", "#20242c", "#ffd23f", 1.2, { m: .55, r: .25 }),
    P("RGB Black", "#191b24", "#2e3245", "#ff2d95", 1.2, { glow: "#ff2d95" }),
    P("Mint Tech", "#8ce6cb", "#f2fbf8", "#203038", 1.05),
    P("Retro Cream", "#efe5ce", "#7c6a56", "#e05a3a", 1.1),
    P("Cobalt Pro", "#2b5cb8", "#1a2030", "#7cf0ff", 1.15, { glow: "#1e9ed0" }),
    P("Coral Mini", "#ff847c", "#fff3f2", "#2f323b", 1.05),
    P("Silver", "#bfc6d1", "#3a404c", "#3d8bff", 1.15, { m: .5, r: .25 }),
    P("Gold Edition", "#d9b04a", "#1c1c24", "#ffffff", 1.35, { m: .6, r: .22 }),
  ],
  kt: [
    P("Bistro", "#f4f1ea", "#a8713a", "#2a2d34", 1),
    P("Sage", "#8fa98f", "#f6f5f0", "#d1a75c", 1.05),
    P("Espresso", "#593825", "#e8d8c4", "#c89b3c", 1.1),
    P("Cherry", "#c43843", "#fff4f2", "#c8cdd6", 1.1),
    P("Navy", "#243b6b", "#f3f5f8", "#d9b04a", 1.15),
    P("Lemon", "#f2d65e", "#ffffff", "#8b6342", 1.05),
    P("Terrazzo", "#e8dccb", "#c47d5e", "#5b7d75", 1.1),
    P("Stainless", "#bcc4ce", "#2d323c", "#e8eaed", 1.2, { m: .55, r: .25 }),
    P("Mint Diner", "#7ad1c1", "#fffdf7", "#ff6b6b", 1.1),
    P("Marble", "#eeebe6", "#9a9ea6", "#d4af37", 1.25, { r: .2 }),
  ],
  lv: [
    P("Warm Oak", "#b58250", "#f4ede1", "#5c7a62", 1),
    P("Boucle", "#f2ede4", "#c8b39a", "#52463a", 1.1),
    P("Caramel", "#a86238", "#f6efe4", "#3d4652", 1.1),
    P("Forest", "#2f5f48", "#e8e3d6", "#cfa64a", 1.15),
    P("Slate", "#4e5666", "#e4e7ed", "#c49a5c", 1.1),
    P("Terracotta", "#c96e4b", "#f7ece4", "#47594f", 1.05),
    P("Denim", "#466899", "#edf2f7", "#d9b478", 1.05),
    P("Plum", "#6b3e6e", "#f5edf6", "#e0b858", 1.15),
    P("Mocha", "#6e4e3a", "#efe4d5", "#8a9b8e", 1.05),
    P("Linen", "#e3d6c1", "#faf7f2", "#6b5a49", 1),
  ],
};

/* 20 curated silhouettes per category: [label, modelType, basePrice, walkRadius] */
const ARCH = {
  bd: [
    ["platform bed", "bed", 900, 1.1],
    ["canopy bed", "canopy", 1800, 1.2],
    ["bunk bed", "bunk", 1500, .95],
    ["daybed", "sofa", 850, .95],
    ["headboard bed", "bed", 1100, 1.15],
    ["nightstand", "night", 240, .35],
    ["tall dresser", "dresser", 650, .65],
    ["wide dresser", "dresser", 750, .8],
    ["vanity desk", "vanity", 780, .65],
    ["mirror wardrobe", "robe", 1250, .75],
    ["linen chest", "ottoman", 420, .55],
    ["bed bench", "ottoman", 480, .7],
    ["study desk", "desk", 680, .75],
    ["full mirror", "mirror", 520, .4],
    ["bedside lamp", "lamp", 220, .3],
    ["plush rug", "rug", 340, 0],
    ["wall shelf", "shelf", 460, .55],
    ["accent chair", "chair", 490, .55],
    ["blanket basket", "hamper", 210, .35],
    ["reading lamp", "lamp", 280, .3],
  ],
  bt: [
    ["clawfoot tub", "tub", 1600, 1],
    ["soaking tub", "tub", 1450, 1],
    ["corner spa tub", "tub", 2100, 1.1],
    ["rain shower", "shower", 1300, .65],
    ["steam cabin", "shower", 1800, .7],
    ["smart toilet", "toilet", 620, .42],
    ["classic toilet", "toilet", 380, .4],
    ["bidet", "toilet", 460, .4],
    ["pedestal sink", "sink", 520, .48],
    ["double vanity", "doubleSink", 1150, .85],
    ["vessel sink", "sink", 640, .5],
    ["linen cabinet", "cabinet", 720, .55],
    ["towel warmer", "towel", 360, .38],
    ["towel rack", "towel", 240, .38],
    ["bath hamper", "hamper", 190, .32],
    ["bath mat", "rug", 120, 0],
    ["vanity mirror", "mirror", 390, .42],
    ["bath stool", "stool", 180, .3],
    ["apothecary shelf", "shelf", 420, .5],
    ["privacy screen", "screen", 540, .55],
  ],
  fn: [
    ["dining chair", "chair", 220, .38],
    ["lounge chair", "chair", 480, .55],
    ["loveseat", "sofa", 780, .95],
    ["coffee table", "table", 420, .6],
    ["side table", "night", 210, .32],
    ["dining table", "table", 760, 1],
    ["console table", "dresser", 540, .65],
    ["bookcase", "shelf", 620, .6],
    ["credenza", "dresser", 740, .75],
    ["bar stool", "stool", 240, .32],
    ["ottoman", "ottoman", 320, .45],
    ["accent rug", "rug", 310, 0],
    ["floor lamp", "lamp", 260, .3],
    ["potted plant", "plant", 220, .35],
    ["writing desk", "desk", 640, .72],
    ["wardrobe", "robe", 900, .72],
    ["display cabinet", "cabinet", 780, .6],
    ["folding screen", "screen", 480, .55],
    ["wall mirror", "mirror", 340, .4],
    ["coat bench", "ottoman", 420, .68],
  ],
  fc: [
    ["crown throne", "sofa", 18000, .85],
    ["grand piano", "piano", 14000, 1.2],
    ["fountain", "fountain", 11000, 1],
    ["gallery statue", "statue", 9500, .6],
    ["jewel vanity", "vanity", 7200, .7],
    ["salon sofa", "sofa", 8400, 1.15],
    ["royal canopy bed", "canopy", 12500, 1.2],
    ["banquet table", "table", 9800, 1.1],
    ["display arch", "arch", 8600, .75],
    ["luxury bar", "bar", 10500, 1.1],
    ["palace mirror", "mirror", 6400, .48],
    ["grand clock", "clock", 8800, .48],
    ["marble fireplace", "fireplace", 9200, .9],
    ["chandelier stand", "lamp", 6800, .4],
    ["velvet ottoman", "ottoman", 5400, .6],
    ["vip lounge tub", "tub", 15000, 1.1],
    ["estate wardrobe", "robe", 8200, .78],
    ["collector shelf", "shelf", 7400, .65],
    ["palace rug", "rug", 5800, 0],
    ["gold planter", "plant", 4900, .42],
  ],
  xm: [
    ["holiday tree", "tree", 720, .7],
    ["mini pine tree", "tree", 360, .48],
    ["gift stack", "gift", 240, .45],
    ["giant present", "gift", 340, .5],
    ["hearth fireplace", "fireplace", 1400, .9],
    ["wreath stand", "mirror", 280, .38],
    ["festive sofa", "sofa", 950, 1.1],
    ["cocoa bar", "bar", 1100, .95],
    ["cookie table", "table", 520, .65],
    ["festive rug", "rug", 340, 0],
    ["lantern pole", "lamp", 320, .32],
    ["toy shelf", "shelf", 640, .58],
    ["winter chair", "chair", 460, .5],
    ["gift bench", "ottoman", 490, .65],
    ["holiday arch", "arch", 880, .75],
    ["winter statue", "statue", 620, .5],
    ["cocoa cart", "coffee", 560, .52],
    ["stocking cabinet", "cabinet", 680, .58],
    ["pine planter", "plant", 300, .4],
    ["festive clock", "clock", 580, .42],
  ],
  dc: [
    ["barrel chair", "chair", 720, .52],
    ["fan lamp", "lamp", 780, .36],
    ["sunburst mirror", "mirror", 1400, .5],
    ["cocktail bar", "bar", 2600, 1.1],
    ["fluted sofa", "sofa", 1900, 1.15],
    ["marble table", "table", 920, .78],
    ["gold cabinet", "cabinet", 1350, .68],
    ["jazz console", "dresser", 1150, .75],
    ["velvet ottoman", "ottoman", 680, .52],
    ["deco arch", "arch", 1500, .7],
    ["deco fireplace", "fireplace", 1800, .9],
    ["geo rug", "rug", 580, 0],
    ["step bookcase", "shelf", 1100, .62],
    ["deco vanity", "vanity", 1300, .68],
    ["parlor stool", "stool", 420, .34],
    ["deco clock", "clock", 980, .42],
    ["deco screen", "screen", 860, .55],
    ["pedestal urn", "statue", 740, .42],
    ["parlor desk", "desk", 1200, .72],
    ["palm stand", "plant", 540, .4],
  ],
  mx: [
    ["bold sofa", "sofa", 1400, 1.15],
    ["statement chair", "chair", 680, .55],
    ["gallery shelf", "shelf", 960, .65],
    ["pattern rug", "rug", 520, 0],
    ["art pedestal", "statue", 760, .45],
    ["color cabinet", "cabinet", 1100, .65],
    ["layered bed", "bed", 1500, 1.15],
    ["sculpted table", "table", 820, .72],
    ["bar cart", "bar", 980, .7],
    ["drama lamp", "lamp", 580, .38],
    ["arched mirror", "mirror", 840, .46],
    ["mix ottoman", "ottoman", 540, .5],
    ["motif screen", "screen", 740, .55],
    ["drama fireplace", "fireplace", 1600, .9],
    ["tall planter", "plant", 440, .4],
    ["playful desk", "desk", 890, .72],
    ["curio chest", "dresser", 920, .7],
    ["bold vanity", "vanity", 1050, .66],
    ["disco stool", "stool", 380, .34],
    ["feature arch", "arch", 1250, .72],
  ],
  ne: [
    ["neon arcade", "arcade", 1600, .55],
    ["glow sofa", "sofa", 1250, 1.1],
    ["synth desk", "pc", 1850, .85],
    ["laser lamp", "lamp", 520, .36],
    ["grid rug", "rug", 420, 0],
    ["neon mirror", "mirror", 680, .44],
    ["glow chair", "chair", 560, .52],
    ["boom tower", "speaker", 640, .38],
    ["retro tv unit", "tv", 1150, .82],
    ["console deck", "console", 1450, .78],
    ["neon bar", "bar", 1700, 1.05],
    ["glow table", "table", 680, .65],
    ["disco cabinet", "cabinet", 880, .62],
    ["synth bench", "ottoman", 540, .62],
    ["neon arch", "arch", 1200, .72],
    ["neon planter", "plant", 390, .38],
    ["laser shelf", "shelf", 740, .6],
    ["retro clock", "clock", 560, .4],
    ["glow stool", "stool", 360, .32],
    ["neon screen", "screen", 680, .52],
  ],
  ft: [
    ["holo pod", "pod", 1800, .75],
    ["aero chair", "chair", 620, .52],
    ["chrome sofa", "sofa", 1400, 1.1],
    ["orbit table", "table", 780, .68],
    ["cyber desk", "pc", 2100, .85],
    ["holo screen", "tv", 1550, .85],
    ["pulse lamp", "lamp", 560, .36],
    ["metal cabinet", "cabinet", 960, .62],
    ["future bed", "bed", 1700, 1.15],
    ["chrome shelf", "shelf", 820, .6],
    ["pod ottoman", "ottoman", 490, .5],
    ["cyber arch", "arch", 1350, .74],
    ["prism mirror", "mirror", 760, .44],
    ["future clock", "clock", 680, .42],
    ["orb planter", "plant", 440, .38],
    ["grid rug", "rug", 460, 0],
    ["chrome bar", "bar", 1650, 1],
    ["sonic tower", "speaker", 740, .38],
    ["hover stool", "stool", 390, .32],
    ["plasma panel", "screen", 840, .52],
  ],
  el: [
    ["smart TV unit", "tv", 1250, .85],
    ["cinema wall", "tv", 2400, 1],
    ["gaming PC rig", "pc", 2100, .88],
    ["console hub", "console", 1500, .8],
    ["speaker tower", "speaker", 480, .38],
    ["soundbar unit", "tv", 980, .75],
    ["studio desk", "pc", 1450, .8],
    ["arcade cabinet", "arcade", 1700, .58],
    ["media cabinet", "dresser", 820, .72],
    ["DJ deck stand", "bar", 1950, .95],
    ["ring light rig", "lamp", 420, .34],
    ["smart fridge", "fridge", 1350, .62],
    ["espresso tech", "coffee", 680, .48],
    ["smart mirror", "mirror", 890, .46],
    ["tech shelf", "shelf", 680, .58],
    ["charger table", "night", 360, .36],
    ["subwoofer cube", "speaker", 390, .36],
    ["stream chair", "chair", 640, .52],
    ["led tower", "lamp", 340, .32],
    ["display pod", "pod", 1200, .65],
  ],
  kt: [
    ["chef island", "island", 1600, 1.05],
    ["range stove", "stove", 950, .65],
    ["double fridge", "fridge", 1300, .66],
    ["espresso bar", "coffee", 620, .5],
    ["kitchen sink", "sink", 720, .62],
    ["pantry cupboard", "cabinet", 880, .58],
    ["dining table", "table", 1250, 1],
    ["bistro chair", "chair", 260, .38],
    ["bar stool", "stool", 240, .32],
    ["prep counter", "dresser", 740, .72],
    ["wine bar", "bar", 1350, .9],
    ["spice shelf", "shelf", 440, .5],
    ["coffee station", "coffee", 540, .48],
    ["breakfast bench", "ottoman", 520, .68],
    ["kitchen rug", "rug", 260, 0],
    ["herb planter", "plant", 240, .34],
    ["bakers rack", "shelf", 580, .56],
    ["tea cabinet", "cabinet", 720, .56],
    ["serving cart", "night", 420, .42],
    ["kitchen clock", "clock", 320, .36],
  ],
  lv: [
    ["cloud sofa", "sofa", 1350, 1.15],
    ["corner sofa", "sofa", 1650, 1.2],
    ["armchair", "chair", 620, .56],
    ["coffee table", "table", 480, .65],
    ["side table", "night", 240, .34],
    ["media console", "tv", 1150, .85],
    ["fireplace", "fireplace", 1550, .9],
    ["tall bookcase", "shelf", 740, .62],
    ["entry bench", "ottoman", 460, .65],
    ["floor lamp", "lamp", 310, .32],
    ["area rug", "rug", 380, 0],
    ["indoor tree", "plant", 490, .45],
    ["credenza", "dresser", 820, .75],
    ["lounge mirror", "mirror", 520, .44],
    ["grand clock", "clock", 860, .42],
    ["bar cabinet", "bar", 1150, .88],
    ["pouf ottoman", "ottoman", 310, .42],
    ["accent screen", "screen", 560, .55],
    ["display cabinet", "cabinet", 880, .62],
    ["reading desk", "desk", 690, .72],
  ],
};

/* Prefix -> [tabTag (null for furn/fancy), fancy(0/1)] */
const META = [
  ["bd", "bd", 0],
  ["bt", "bt", 0],
  ["fn", null, 0],
  ["fc", null, 1],
  ["xm", "xm", 0],
  ["dc", "deco", 0],
  ["mx", "max", 0],
  ["ne", "neon", 0],
  ["ft", "fut", 0],
  ["el", "el", 0],
  ["kt", "kt", 0],
  ["lv", "lv", 0],
];

const SPEC = new Map();
export const CATALOG_ITEMS = [];

for (const [pref, tab, fancy] of META) {
  const pals = PAL[pref];
  const archs = ARCH[pref];
  let idx = 1;
  for (let ai = 0; ai < archs.length; ai++) {
    const [label, kind, baseP, rad] = archs[ai];
    for (let pi = 0; pi < pals.length; pi++) {
      const p = pals[pi];
      const id = pref + String(idx++).padStart(3, "0");
      const name = p.n + " " + label;
      const price = Math.max(80, Math.round((baseP * p.pm + (pi % 3) * 20) / 10) * 10);
      const entry = tab ? [id, name, price, rad, fancy, tab] : [id, name, price, rad, fancy];
      CATALOG_ITEMS.push(entry);
      SPEC.set(id, { label, kind, a: p.a, b: p.b, c: p.c, o: p.o || {}, v: ai * 3 + pi });
    }
  }
}

export const catalogSwatch = id => {
  const s = SPEC.get(id);
  return s ? [s.a, s.b, s.c] : null;
};

export function catalogModels(T) {
  const MC = {};
  const M = (c, o) => {
    const k = c + (o ? JSON.stringify(o) : "");
    return MC[k] || (MC[k] = new T.MeshStandardMaterial(Object.assign({ color: new T.Color(c), roughness: .72 }, o || {})));
  };
  const B = (g, w, h, d, c, x, y, z, o) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), M(c, o));
    m.position.set(x, y, z); g.add(m); return m;
  };
  const Cy = (g, rt, rb, h, c, x, y, z, o, s = 14) => {
    const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, s), M(c, o));
    m.position.set(x, y, z); g.add(m); return m;
  };
  const S = (g, r, c, x, y, z, o, sc) => {
    const m = new T.Mesh(new T.SphereGeometry(r, 12, 10), M(c, o));
    m.position.set(x, y, z); if (sc) m.scale.set(...sc); g.add(m); return m;
  };
  const legs = (g, w, d, h, c) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz]) => B(g, .07, h, .07, c, sx * w, h / 2, sz * d));

  return id => {
    const sp = SPEC.get(id);
    if (!sp) return null;
    const g = new T.Group();
    const { label, kind, a, b, c, o, v } = sp;
    const matA = {};
    if (o.r != null) matA.roughness = o.r;
    if (o.m != null) matA.metalness = o.m;
    const glowO = o.glow ? { emissive: o.glow, emissiveIntensity: .9 } : matA;
    const GLS = { transparent: true, opacity: .38, roughness: .08 };

    switch (kind) {
      case "bed":
        B(g, 1.8, .3, 2.2, a, 0, .15, 0, matA);
        B(g, 1.7, .22, 2.05, b, 0, .4, 0);
        B(g, 1.72, .09, 1.15, c, 0, .55, .42);
        B(g, .62, .16, .4, "#ffffff", -.42, .57, -.74);
        B(g, .62, .16, .4, "#ffffff", .42, .57, -.74);
        B(g, 1.86, 1.05 + (v % 3) * .12, .12, a, 0, .56, -1.08, matA);
        break;
      case "canopy":
        B(g, 1.9, .3, 2.25, a, 0, .15, 0, matA);
        B(g, 1.78, .22, 2.1, b, 0, .4, 0);
        B(g, 1.8, .1, 1.2, c, 0, .55, .4);
        [[-.9, -1.06], [.9, -1.06], [-.9, 1.06], [.9, 1.06]].forEach(([x, z]) => B(g, .08, 2.1, .08, c, x, 1.05, z, matA));
        B(g, 1.92, .08, .08, c, 0, 2.1, -1.06, matA); B(g, 1.92, .08, .08, c, 0, 2.1, 1.06, matA);
        B(g, .08, .08, 2.18, c, -.9, 2.1, 0, matA); B(g, .08, .08, 2.18, c, .9, 2.1, 0, matA);
        B(g, 1.8, .04, 1.8, b, 0, 2.08, 0, { transparent: true, opacity: .65 });
        B(g, .6, .15, .38, "#ffffff", -.42, .57, -.74); B(g, .6, .15, .38, "#ffffff", .42, .57, -.74);
        break;
      case "bunk":
        [[-.62, -1], [.62, -1], [-.62, 1], [.62, 1]].forEach(([x, z]) => B(g, .09, 1.95, .09, a, x, .97, z, matA));
        [.32, 1.28].forEach((y, i) => {
          B(g, 1.28, .18, 2.02, a, 0, y, 0, matA);
          B(g, 1.18, .14, 1.9, b, 0, y + .15, 0);
          B(g, 1.2, .06, 1.0, c, 0, y + .24, .4);
          B(g, .8, .14, .34, "#ffffff", 0, y + .26, -.72);
          if (i) B(g, 1.28, .18, .05, a, 0, y + .38, .98);
        });
        B(g, .05, 1.3, .05, c, .68, .85, .5); B(g, .05, 1.3, .05, c, .68, .85, .85);
        break;
      case "night":
        legs(g, .24, .2, .18, c);
        B(g, .62, .48, .5, a, 0, .42, 0, matA);
        B(g, .56, .18, .04, b, 0, .5, .26); B(g, .56, .18, .04, b, 0, .28, .26);
        S(g, .035, c, 0, .5, .3); S(g, .035, c, 0, .28, .3);
        break;
      case "dresser":
        legs(g, .6, .22, .12, c);
        B(g, 1.38, .88, .54, a, 0, .56, 0, matA);
        B(g, 1.44, .06, .58, c, 0, 1.02, 0, matA);
        for (let r = 0; r < 3; r++) {
          const y = .3 + r * .26;
          B(g, .58, .2, .04, b, -.33, y, .28); B(g, .58, .2, .04, b, .33, y, .28);
          B(g, .16, .03, .04, c, -.33, y, .31); B(g, .16, .03, .04, c, .33, y, .31);
        }
        break;
      case "vanity":
        legs(g, .54, .24, .7, c);
        B(g, 1.24, .12, .58, a, 0, .74, 0, matA);
        B(g, .82, .72, .06, c, 0, 1.18, -.24, matA);
        B(g, .7, .6, .03, "#d6eefc", 0, 1.18, -.2, glowO);
        Cy(g, .24, .24, .08, b, 0, .44, .56); Cy(g, .04, .04, .42, c, 0, .21, .56);
        break;
      case "robe":
        B(g, 1.3, 2.0, .62, a, 0, 1.0, 0, matA);
        B(g, 1.36, .08, .66, c, 0, 2.02, 0, matA);
        B(g, .58, 1.8, .04, b, -.31, .98, .32); B(g, .58, 1.8, .04, b, .31, .98, .32);
        B(g, .04, .34, .05, c, -.07, 1.0, .35); B(g, .04, .34, .05, c, .07, 1.0, .35);
        break;
      case "desk":
        legs(g, .62, .3, .72, c);
        B(g, 1.38, .08, .72, a, 0, .75, 0, matA);
        B(g, .4, .32, .58, b, .42, .54, 0);
        B(g, .44, .06, .44, b, 0, .46, .68);
        B(g, .44, .48, .06, a, 0, .72, .88, matA);
        legs(g, .18, .18, .44, c);
        break;
      case "ottoman":
        legs(g, .48, .22, .14, c);
        B(g, 1.15, .36, .58, a, 0, .32, 0, matA);
        B(g, 1.1, .08, .54, b, 0, .52, 0);
        break;
      case "mirror":
        B(g, .76, 1.56, .07, c, 0, .92, 0, matA);
        B(g, .64, 1.44, .03, "#d6efff", 0, .92, .04, { roughness: .06, metalness: .65 });
        B(g, .86, .08, .28, a, 0, .06, .08, matA);
        break;
      case "tub":
        B(g, 1.72, .6, .92, a, 0, .32, 0, matA);
        B(g, 1.5, .08, .7, "#6fd6ff", 0, .6, 0, { roughness: .1 });
        for(const side of [-1,1]){
          B(g,1.78,.08,.14,b,0,.64,side*.42);
          B(g,.14,.08,.7,b,side*.82,.64,0);
        }
        [[-.72, -.34], [.72, -.34], [-.72, .34], [.72, .34]].forEach(([x, z]) => S(g, .08, c, x, .06, z));
        Cy(g, .04, .04, .34, c, -.78, .76, 0);
        break;
      case "shower":
        B(g, 1.05, .1, 1.05, b, 0, .05, 0);
        B(g, 1.05, 2.0, .06, a, 0, 1.05, -.5, matA);
        B(g, .05, 2.0, 1.02, "#cceeff", -.5, 1.05, 0, GLS);
        B(g, 1.02, 2.0, .05, "#cceeff", 0, 1.05, .5, GLS);
        Cy(g, .03, .03, 1.6, c, 0, 1.05, -.43);
        Cy(g, .16, .08, .06, c, 0, 1.88, -.32);
        break;
      case "toilet":
        B(g, .56, .68, .26, a, 0, .58, -.28, matA);
        Cy(g, .3, .22, .42, a, 0, .24, .12, matA);
        Cy(g, .31, .31, .06, b, 0, .46, .12);
        B(g, .12, .04, .08, c, 0, .94, -.28);
        break;
      case "sink":
        Cy(g, .16, .2, .74, b, 0, .37, -.04);
        B(g, .76, .2, .56, a, 0, .82, 0, matA);
        B(g, .54, .04, .36, "#a8e0ff", 0, .92, 0, { roughness: .1 });
        Cy(g, .03, .03, .24, c, 0, 1.02, -.2);
        B(g, .7, .64, .05, c, 0, 1.48, -.26);
        B(g, .6, .54, .03, "#d8f0ff", 0, 1.48, -.22, { roughness: .05, metalness: .6 });
        break;
      case "doubleSink":
        B(g, 1.65, .78, .62, a, 0, .42, 0, matA);
        B(g, 1.72, .08, .68, b, 0, .84, 0);
        [-.46, .46].forEach(x => {
          B(g, .46, .04, .34, "#a8e0ff", x, .89, 0, { roughness: .1 });
          Cy(g, .03, .03, .22, c, x, 1.0, -.22);
          B(g, .56, .62, .04, c, x, 1.44, -.27);
          B(g, .48, .54, .02, "#d8f0ff", x, 1.44, -.24, { roughness: .05, metalness: .6 });
        });
        break;
      case "cabinet":
        B(g, .96, 1.75, .52, a, 0, .88, 0, matA);
        B(g, 1.02, .07, .58, c, 0, 1.78, 0, matA);
        B(g, .42, .72, .04, b, -.23, 1.24, .27); B(g, .42, .72, .04, b, .23, 1.24, .27);
        B(g, .88, .64, .04, b, 0, .46, .27);
        S(g, .03, c, -.06, 1.24, .3); S(g, .03, c, .06, 1.24, .3);
        break;
      case "towel":
        [-.36, .36].forEach(x => B(g, .05, 1.25, .05, c, x, .62, 0, matA));
        [.5, .9, 1.18].forEach(y => B(g, .76, .04, .05, c, 0, y, 0, matA));
        B(g, .3, .45, .06, a, -.16, .95, .05); B(g, .26, .42, .06, b, .18, .92, .05);
        break;
      case "hamper":
        Cy(g, .34, .26, .66, a, 0, .33, 0, matA);
        Cy(g, .35, .35, .06, c, 0, .68, 0);
        B(g, .3, .12, .24, b, .03, .72, 0);
        break;
      case "stool":
        Cy(g, .24, .24, .08, a, 0, .5, 0, matA);
        legs(g, .15, .15, .48, c);
        break;
      case "screen":
        [-.48, 0, .48].forEach((x, i) => {
          const pn = B(g, .46, 1.72, .05, i === 1 ? b : a, x, .86, i === 1 ? -.1 : .06, matA);
          pn.rotation.y = i === 0 ? .25 : i === 2 ? -.25 : 0;
          B(g, .36, .5, .06, c, x, 1.25, i === 1 ? -.1 : .06);
        });
        break;
      case "rug":
        B(g, 2.2, .035, 1.5, a, 0, .018, 0, matA);
        B(g, 1.9, .042, 1.2, b, 0, .021, 0);
        B(g, 1.2, .046, .7, c, 0, .023, 0);
        break;
      case "sofa":
        legs(g, .9, .34, .12, c);
        B(g, 2.05, .42, .88, a, 0, .32, 0, matA);
        B(g, 2.05, .56, .22, a, 0, .74, -.34, matA);
        B(g, .2, .56, .88, a, -.95, .48, 0, matA); B(g, .2, .56, .88, a, .95, .48, 0, matA);
        [-.55, 0, .55].forEach(x => B(g, .54, .14, .68, b, x, .56, .06));
        S(g, .16, c, -.7, .74, -.16, null, [1, .9, .45]); S(g, .16, c, .7, .74, -.16, null, [1, .9, .45]);
        break;
      case "chair":
        legs(g, .26, .24, .42, c);
        B(g, .62, .12, .58, a, 0, .46, 0, matA);
        B(g, .62, .58, .12, a, 0, .78, -.25, matA);
        B(g, .5, .08, .44, b, 0, .54, .03);
        break;
      case "table":
        legs(g, .68, .42, .68, c);
        B(g, 1.6, .09, 1.0, a, 0, .72, 0, matA);
        B(g, .42, .06, .3, b, 0, .79, 0);
        break;
      case "shelf":
        B(g, 1.25, 1.85, .4, a, 0, .92, 0, matA);
        [.35, .78, 1.22, 1.65].forEach((y, i) => {
          B(g, 1.15, .04, .36, c, 0, y, .05);
          B(g, .18, .28, .22, i % 2 ? b : c, -.32 + (i % 3) * .28, y + .16, .04);
          B(g, .14, .24, .2, a, .26 - (i % 2) * .22, y + .14, .04);
        });
        break;
      case "lamp":
        Cy(g, .24, .28, .08, c, 0, .04, 0);
        Cy(g, .035, .04, 1.48, c, 0, .78, 0);
        Cy(g, .24, .38, .42, a, 0, 1.56, 0, glowO);
        break;
      case "plant":
        Cy(g, .26, .2, .42, c, 0, .21, 0, matA);
        Cy(g, .05, .07, .65, "#6b472b", 0, .68, 0);
        S(g, .34, a, 0, 1.18, 0, matA); S(g, .24, b, -.2, 1.02, .12); S(g, .24, b, .22, 1.06, -.1);
        break;
      case "tv":
        B(g, 1.82, .52, .48, a, 0, .26, 0, matA);
        B(g, 1.68, .96, .07, "#111218", 0, 1.08, 0);
        B(g, 1.56, .84, .02, c, 0, 1.08, .04, glowO);
        break;
      case "console":
        B(g, 1.72, .58, .5, a, 0, .29, 0, matA);
        B(g, 1.55, .86, .06, "#111218", 0, 1.16, -.06);
        B(g, 1.42, .74, .02, c, 0, 1.16, -.02, glowO);
        B(g, .44, .1, .28, b, -.45, .64, .06); B(g, .22, .06, .14, c, .34, .63, .1);
        break;
      case "pc":
        legs(g, .76, .32, .72, c);
        B(g, 1.7, .08, .76, a, 0, .75, 0, matA);
        B(g, .62, .38, .04, "#111", -.24, 1.05, -.16); B(g, .56, .32, .02, c, -.24, 1.05, -.13, glowO);
        B(g, .32, .58, .52, b, .56, 1.06, 0); B(g, .03, .42, .32, c, .73, 1.06, 0, glowO);
        B(g, .48, .03, .16, "#222", -.18, .8, .2);
        break;
      case "speaker":
        B(g, .52, 1.38, .48, a, 0, .69, 0, matA);
        [.44, .92].forEach((y, i) => {
          Cy(g, i ? .13 : .18, i ? .13 : .18, .05, b, 0, y, .24).rotation.x = Math.PI / 2;
          Cy(g, .06, .06, .06, c, 0, y, .26, glowO).rotation.x = Math.PI / 2;
        });
        break;
      case "fridge":
        B(g, 1.02, 2.02, .76, a, 0, 1.01, 0, matA);
        B(g, .96, .04, .04, c, 0, 1.32, .39); B(g, .05, .48, .06, b, .36, 1.62, .4); B(g, .05, .42, .06, b, .36, .92, .4);
        break;
      case "stove":
        B(g, .96, .9, .72, a, 0, .45, 0, matA);
        B(g, .98, .05, .74, "#222", 0, .92, 0);
        [[-.22, -.16], [.22, -.16], [-.22, .16], [.22, .16]].forEach(([x, z]) => Cy(g, .11, .11, .03, c, x, .96, z));
        B(g, .72, .44, .04, "#1e1e26", 0, .42, .36); B(g, .6, .04, .04, b, 0, .7, .38);
        break;
      case "island":
        B(g, 2.05, .9, .86, a, 0, .45, 0, matA);
        B(g, 2.18, .08, .98, b, 0, .94, 0);
        [-.6, 0, .6].forEach(x => { Cy(g, .04, .04, .62, c, x, .32, .86); Cy(g, .16, .16, .08, b, x, .66, .86); });
        break;
      case "coffee":
        legs(g, .4, .24, .68, c);
        B(g, .96, .07, .6, a, 0, .7, 0, matA);
        B(g, .34, .42, .32, b, -.16, .94, 0);
        Cy(g, .06, .05, .12, "#fff", .22, .79, .1); Cy(g, .06, .05, .12, c, .34, .79, -.05);
        break;
      case "bar":
        B(g, 1.9, 1.0, .62, a, 0, .5, 0, matA);
        B(g, 2.02, .09, .74, b, 0, 1.04, 0);
        [-.55, 0, .55].forEach(x => { Cy(g, .06, .06, .28, c, x, 1.22, -.06); });
        break;
      case "fireplace":
        B(g, 1.82, 1.32, .6, a, 0, .66, 0, matA);
        B(g, 1.0, .72, .08, "#18141c", 0, .46, .29);
        B(g, 2.0, .1, .72, b, 0, 1.36, 0);
        Cy(g, .02, .22, .48, "#ff9a3c", 0, .36, .22, { emissive: "#ff6a00", emissiveIntensity: .95 });
        break;
      case "statue":
        B(g, .62, .74, .62, b, 0, .37, 0);
        Cy(g, .2, .26, .68, a, 0, 1.08, 0, matA);
        S(g, .22, c, 0, 1.56, 0, glowO);
        break;
      case "tree":
        Cy(g, .22, .28, .3, "#6b4226", 0, .15, 0);
        Cy(g, .04, .68, .9, a, 0, .74, 0, matA);
        Cy(g, .04, .52, .78, a, 0, 1.22, 0, matA);
        Cy(g, .04, .34, .62, a, 0, 1.62, 0, matA);
        S(g, .12, c, 0, 1.98, 0, glowO);
        [[-.3, .7, .35], [.28, .92, .3], [-.2, 1.32, .24], [.2, 1.45, .18]].forEach(([x, y, z]) => S(g, .07, b, x, y, z));
        break;
      case "gift":
        B(g, .72, .64, .72, a, 0, .32, 0, matA);
        B(g, .76, .68, .12, c, 0, .34, 0); B(g, .12, .68, .76, c, 0, .34, 0);
        B(g, .44, .38, .44, b, .42, .19, .26); B(g, .1, .42, .48, c, .42, .2, .26);
        break;
      case "fountain":
        Cy(g, .88, .96, .34, a, 0, .17, 0, matA);
        Cy(g, .76, .76, .06, "#6fd6ff", 0, .36, 0, { roughness: .1 });
        Cy(g, .18, .24, .72, b, 0, .68, 0);
        Cy(g, .46, .24, .18, a, 0, 1.06, 0, matA);
        S(g, .14, "#a8ecff", 0, 1.28, 0, { emissive: "#55bfff", emissiveIntensity: .6 });
        break;
      case "arch":
        B(g, .2, 1.85, .24, a, -.68, .92, 0, matA); B(g, .2, 1.85, .24, a, .68, .92, 0, matA);
        B(g, 1.56, .22, .28, c, 0, 1.9, 0, glowO);
        B(g, 1.16, .1, .2, b, 0, 1.72, 0);
        break;
      case "piano":
        B(g, 1.64, .4, 1.15, a, 0, .92, -.12, matA);
        B(g, 1.5, .06, .26, "#fff", 0, 1.04, .54);
        for (let i = 0; i < 9; i++) B(g, .05, .05, .14, "#111", -.6 + i * .15, 1.08, .49);
        [[-.64, .34], [.64, .34], [0, -.58]].forEach(([x, z]) => B(g, .1, .76, .1, c, x, .38, z));
        B(g, .9, .46, .34, b, 0, .23, .92);
        break;
      case "arcade":
        B(g, .84, 1.82, .72, a, 0, .91, 0, matA);
        B(g, .66, .52, .03, c, 0, 1.32, .37, glowO);
        B(g, .86, .12, .38, b, 0, 1.0, .42);
        [[-.18, c], [0, "#ffd23f"], [.18, "#5be37d"]].forEach(([x, col]) => Cy(g, .04, .04, .04, col, x, 1.08, .46));
        break;
      case "pod":
        Cy(g, .62, .72, .22, c, 0, .11, 0, matA);
        S(g, .62, b, 0, .96, 0, GLS, [1, 1.25, .9]);
        B(g, .88, .12, .68, a, 0, .58, .08, matA);
        break;
      case "clock":
        B(g, .56, 1.98, .42, a, 0, .99, 0, matA);
        B(g, .64, .12, .48, c, 0, 2.02, 0, matA);
        Cy(g, .2, .2, .04, "#fff", 0, 1.62, .22).rotation.x = Math.PI / 2;
        B(g, .03, .14, .03, "#111", 0, 1.66, .25); B(g, .11, .03, .03, "#111", .05, 1.62, .25);
        S(g, .08, b, 0, .72, .22);
        break;
      default:
        B(g, .9, .7, .7, a, 0, .35, 0, matA);
        B(g, .82, .12, .62, b, 0, .74, 0);
    }
    // Related products share a frame but differ in proportions and fittings.
    switch(label){
      case "headboard bed":
        for(let i=-2;i<=2;i++)B(g,.33,.88,.14,b,i*.35,1,-1);
        break;
      case "tall dresser": g.scale.set(.74,1.4,1);break;
      case "linen chest": B(g,1.18,.1,.62,c,0,.6,0);B(g,.15,.14,.04,c,0,.5,.3);break;
      case "bedside lamp": g.scale.set(.82,.52,.82);break;
      case "soaking tub": g.scale.set(.91,1.28,1.08);break;
      case "corner spa tub":
        g.scale.x=.85;g.scale.z=1.5;
        for(const x of [-.56,.56])B(g,.34,.12,.21,c,x,.72,-.4);
        break;
      case "steam cabin": B(g,1.08,.1,1.08,a,0,2.08,0);B(g,.3,.5,.8,b,-.3,.25,0);break;
      case "bidet": g.children[0].visible=false;g.children[3].visible=false;Cy(g,.04,.04,.25,c,0,.54,-.14);break;
      case "smart toilet": B(g,.14,.1,.38,c,.31,.48,.06);g.scale.y=.86;break;
      case "vessel sink": Cy(g,.32,.21,.18,b,0,1,0);Cy(g,.28,.28,.01,"#a8e0ff",0,1.09,0);break;
      case "towel warmer": for(let i=1;i<=5;i++)B(g,.74,.035,.05,c,0,.11*i,0);break;
      case "lounge chair":g.scale.set(1.25,.86,1.24);break;
      case "coffee table":g.scale.set(.85,.62,.86);break;
      case "console table":g.scale.set(1.16,.8,.65);break;
      case "coat bench":B(g,1.15,1.22,.1,c,0,1.02,-.25);break;
      case "crown throne":g.scale.x=.64;B(g,1.94,1.32,.2,c,0,1.22,-.35);break;
      case "mini pine tree":g.scale.setScalar(.58);break;
      case "giant present":g.scale.setScalar(1.35);break;
      case "cinema wall":g.scale.set(1.42,1.25,1);break;
      case "soundbar unit":B(g,1.5,.12,.14,b,0,.59,.16);break;
      case "studio desk":g.scale.x=1.25;break;
      case "subwoofer cube":g.scale.set(1.28,.5,1.28);break;
      case "ring light rig":
        g.children[2].visible=false;
        for(let i=0;i<24;i++)S(g,.055,a,.34*Math.cos(i*Math.PI/12),1.82+.34*Math.sin(i*Math.PI/12),0,glowO);
        break;
      case "coffee station":g.scale.set(.72,.9,.9);break;
      case "tea cabinet":g.scale.set(.82,.66,1);break;
      case "spice shelf":g.scale.set(.72,.6,.74);break;
      case "corner sofa":B(g,.8,.42,.85,a,.64,.32,.84);B(g,.8,.1,.85,b,.64,.57,.84);break;
      case "pouf ottoman":g.scale.set(.58,1.1,1.15);break;
    }
    return g;
  };
}

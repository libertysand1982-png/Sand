// Les Braises de Brumeval — moteur : monde isométrique, dialogues, combats au tour par tour.
{
'use strict';
const $ = id => document.getElementById(id);
const cv = $('cv'), ctx = cv.getContext('2d');
let VW = 640, VH = 360, ZOOM = 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

FOES.grizzle = { name: 'Grizzle', sprite: 'goblin', hp: 95, atk: 13, def: 4, xp: 40, gold: 30, skills: ['steal'], scale: 1.2, tint: '#ffcf6b' };

// ------------------------------------------------------------------ assets
// décor : [empreinte en cases, décalage vertical, bloquant, décalque au sol]
const ENV = {
  tree1: [1, 10, 1], tree2: [1, 8, 1], tree3: [1, 8, 1], moss1: [1, 10, 1], moss2: [1, 8, 1], autumn1: [1, 10, 1], autumn2: [1, 8, 1],
  fruit1: [1, 10, 1], flower1: [1, 10, 1], broken1: [1, 6, 1], broken3: [1, 6, 0], burned1: [1, 10, 1], burned2: [1, 8, 1],
  ruins1: [2, 20, 1], ruins2: [1, 12, 1], ruins3: [1, 10, 1], ruins4: [1, 10, 1], ruins5: [1, 8, 1], cave: [2, 22, 1],
  bones: [2, 0, 0, 1], statue: [1, 10, 1], statue_deer: [1, 10, 1], mush_or: [1, 4, 0], mush_bl: [1, 6, 0], fern1: [1, 10, 1], fern2: [1, 8, 1],
  orock1: [1, 8, 1], orock3: [1, 6, 0], rock1: [1, 8, 1], rock2: [1, 8, 1], rock4: [1, 8, 1], rock6: [1, 4, 0],
  house1: [2, 24, 1], house2: [3, 40, 1], house3: [3, 40, 1], house4: [3, 40, 1], tent1: [1, 12, 1], tent2: [1, 12, 1], tent3: [1, 12, 1],
  cart: [1, 6, 1], lamp: [1, 4, 1], well: [1, 10, 1], barrow: [1, 6, 1], logs: [1, 4, 1], anvil: [1, 4, 1], stump: [1, 3, 0], chair: [1, 4, 0],
  barrel: [1, 4, 1], crate: [1, 4, 1], grass_a: [1, 0, 0, 1], grass_b: [1, 0, 0, 1], grass_c: [1, 0, 0, 1], bush_s: [1, 0, 0, 1], bush_l: [1, 0, 0, 1],
  // nouvelles terres
  burned3: [1, 8, 1], broken5: [1, 3, 0], moss3: [1, 8, 1], fern3: [1, 8, 1], oval1: [1, 8, 1], oval2: [1, 8, 1], pine1: [1, 18, 1], pine2: [1, 8, 1],
  palm1: [1, 16, 1], palm2: [1, 16, 1], snowtree1: [1, 18, 1], snowtree2: [1, 8, 1], snowpine1: [1, 18, 1], snowpine2: [1, 8, 1],
  snowbush1: [1, 6, 1], snowbush2: [1, 3, 0], snowrock1: [1, 8, 1], snowrock3: [1, 4, 1], rock5: [1, 8, 1], rock8: [1, 6, 1], orock2: [1, 8, 1], orock4: [1, 4, 0], wrock: [1, 6, 1],
  sruins1: [2, 18, 1], sruins2: [2, 12, 1], sruins3: [1, 10, 1], nruins1: [2, 20, 1], nruins2: [2, 14, 1], nruins3: [1, 10, 1],
  wruins1: [2, 16, 1], wruins2: [1, 12, 1], wruins3: [1, 8, 1], yurt1: [2, 22, 1], yurt2: [2, 22, 1], pyramid1: [1, 4, 1], pyramid2: [1, 4, 1],
  waystone: [1, 8, 1], statue_old: [1, 16, 1], statue_fox: [1, 10, 1], cave2: [2, 14, 1], cave3: [2, 14, 1],
  dbones: [2, 0, 0, 1], dwing: [2, 0, 0, 1], mush_bl2: [1, 6, 0], mush_or2: [1, 4, 0],
};
const IMG = {}, BOX = {};
function fileList() {
  const s = new Set();
  for (const k in SPRITES) for (const a in SPRITES[k].anims) s.add(SPRITES[k].anims[a][0]);
  for (const k in FX) s.add(FX[k][0]);
  for (let i = 1; i <= 8; i++) s.add('fx/fire_' + i);
  ['castle', 'church', 'compass', 'fence', 'flag', 'graveyard', 'houses', 'houseViking', 'rocks', 'rocksMountain', 'rocksTall', 'runis'].forEach(x => s.add('map/' + x));
  ['bg/forest', 'bg/dusk', 'bg/meadow', 'bg/night', 'bg/plains', 'bg/aurora', 'bg/rocks', 'ground/grass', 'ground/grass2', 'ground/trail', 'ground/water', 'ground/earth', 'fx/icons', 'env/chest', 'env/chest_open'].forEach(x => s.add(x));
  Object.keys(ENV).forEach(x => s.add('env/' + x));
  Object.keys(FTS).forEach(x => s.add('fts/' + x));
  return [...s];
}
function loadAll(onp) {
  const list = fileList(); let done = 0;
  return Promise.all(list.map(f => new Promise(res => {
    const im = new Image();
    im.onload = () => { IMG[f] = im; onp(++done / list.length); res(); };
    im.onerror = () => { console.warn('asset manquant', f); onp(++done / list.length); res(); };
    im.src = 'assets/' + f + '.png';
  })));
}
function bbox(img, sx = 0, sy = 0, w = img.width, h = img.height) {
  try {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, sx, sy, w, h, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    if (x1 < 0) throw 0;
    return { x0, y0, x1, y1, cx: (x0 + x1 + 1) / 2, cy: (y0 + y1 + 1) / 2, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  } catch (e) { return { x0: 0, y0: 0, x1: w - 1, y1: h - 1, cx: w / 2, cy: h / 2, w, h }; }
}
function computeBoxes() {
  for (const k in SPRITES) {
    const sp = SPRITES[k], img = IMG[sp.anims.idle[0]]; if (!img) continue;
    BOX['s:' + k] = bbox(img, 0, sp.dirs || sp.dir8 ? sp.fh * 2 : 0, sp.fw, sp.fh);
    // 8 directions : ancre fixe au centre de la case, à hauteur des pieds (l'ombre peinte ne la décale pas)
    if (sp.dir8) Object.assign(BOX['s:' + k], { cx: sp.fw / 2, y1: sp.foot - 1 });
  }
  for (const k in ENV) { const img = IMG['env/' + k]; if (img) BOX['e:' + k] = bbox(img); }
}

// ------------------------------------------------------------------ dessin de sprites
const TMP = document.createElement('canvas'), tg = TMP.getContext('2d');
function animOf(key, anim) { const sp = SPRITES[key]; return sp.anims[anim] || sp.anims.idle; }
function animDur(key, anim) { const a = animOf(key, anim); return a[1] / a[2] * 1000; }
function drawChar(g, key, anim, t, x, y, flip, scale = 1, o = {}) {
  const sp = SPRITES[key], a = animOf(key, anim), img = IMG[a[0]], b = BOX['s:' + key];
  if (!img || !b) return;
  let f = Math.floor(t * a[2]); f = o.hold ? Math.min(f, a[1] - 1) : f % a[1];
  let src = img, sx = f * sp.fw, sy = 0;
  // planches directionnelles : la rangée remplace le miroir (0 face, 1 dos, 2 gauche, 3 droite)
  if (sp.dirs) { sy = (o.row ?? (flip ? 2 : 3)) * sp.fh; flip = false; }
  else if (sp.dir8) { sy = (o.row ?? (flip ? 3 : 1)) * sp.fh; flip = false; }
  if (o.tint || o.flash) {
    TMP.width = sp.fw; TMP.height = sp.fh;
    tg.drawImage(img, sx, sy, sp.fw, sp.fh, 0, 0, sp.fw, sp.fh);
    tg.globalCompositeOperation = 'source-atop';
    if (o.tint) { tg.globalAlpha = .38; tg.fillStyle = o.tint; tg.fillRect(0, 0, sp.fw, sp.fh); }
    if (o.flash) { tg.globalAlpha = clamp(o.flash, 0, 1); tg.fillStyle = '#fff'; tg.fillRect(0, 0, sp.fw, sp.fh); }
    tg.globalAlpha = 1; tg.globalCompositeOperation = 'source-over';
    src = TMP; sx = 0; sy = 0;
  }
  g.save();
  g.globalAlpha = o.alpha ?? 1;
  g.translate(Math.round(x), Math.round(y));
  if (flip) g.scale(-1, 1);
  g.drawImage(src, sx, sy, sp.fw, sp.fh, Math.round(-b.cx * scale), Math.round(-(b.y1 + 1) * scale), sp.fw * scale, sp.fh * scale);
  g.restore();
}
function drawFx(g, key, frame, x, y, scale = 1, flip = false, alpha = 1) {
  const [file, w, h, n] = FX[key], img = IMG[file]; if (!img) return;
  frame = clamp(Math.floor(frame), 0, n - 1);
  g.save(); g.globalAlpha = alpha; g.translate(Math.round(x), Math.round(y)); if (flip) g.scale(-1, 1);
  g.drawImage(img, frame * w, 0, w, h, -w * scale / 2, -h * scale / 2, w * scale, h * scale);
  g.restore();
}
function drawPortrait(canvas, key) {
  const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = '#1b2547'; g.fillRect(0, 0, canvas.width, canvas.height);
  if (!key) return;
  const sp = SPRITES[key], b = BOX['s:' + key], img = IMG[sp.anims.idle[0]]; if (!img || !b) return;
  const side = Math.max(22, Math.min(b.w + 6, b.h * .62));
  const cx = b.cx, cy = b.y0 + side * .42 + (sp.dirs || sp.dir8 ? sp.fh * 2 : 0);
  g.drawImage(img, cx - side / 2, cy - side / 2, side, side, 0, 0, canvas.width, canvas.height);
}

// ------------------------------------------------------------------ monde
// 112 × 112 cases. La vallée de Brumeval occupe le coin nord-ouest (0-47) ; au-delà s'ouvrent quatre régions.
const N = 112, HW = 32, HH = 16, CLIFF = 46, S32 = 32;
const T = new Uint8Array(N * N), BL = new Uint8Array(N * N), OCC = new Uint8Array(N * N), PATHM = new Uint8Array(N * N), BIO = new Uint8Array(N * N);
// sols : 0 vide, 1 herbe, 2 sentier, 3 eau, 4 terre, 5 pont scellé, 6 jacinthes, 7 cendre, 8 vase, 9 neige, 10 lave
const I = (x, y) => y * N + x, inb = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
const rng = mulberry(1337);
const NZ = Array.from({ length: 64 * 64 }, () => rng());
function vnoise(x, y, s = 6) {
  const gx = x / s + 3.3, gy = y / s + 7.1, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
  const v = (i, j) => NZ[((j & 63) * 64) + (i & 63)], sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(v(x0, y0), v(x0 + 1, y0), sx), lerp(v(x0, y0 + 1), v(x0 + 1, y0 + 1), sx), sy);
}
// hasard déterministe par case : le sol d'un bloc est identique à chaque reconstruction
function hash(x, y, k = 0) { let h = (x * 374761393 + y * 668265263 + k * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function segDist(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy; let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0; t = clamp(t, 0, 1); return Math.hypot(px - ax - t * dx, py - ay - t * dy); }
function polyDist(px, py, pts) { let m = 1e9; for (let i = 0; i < pts.length - 1; i++) m = Math.min(m, segDist(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1])); return m; }

const B_VALLEY = 0, B_PLAINS = 1, B_TOWN = 2, B_ASH = 3, B_SWAMP = 4, B_SNOW = 5;
const BIOMES = [
  { name: 'Brumeval', lvl: 0, bg: 'forest', song: 'map' },
  { name: 'Plaines de Valbrune', lvl: 7, bg: 'plains', song: 'map' },
  { name: 'Valbrune', lvl: 0, bg: 'plains', song: 'map' },
  { name: 'Terres de Cendre', lvl: 10, bg: 'ash', song: 'fort' },
  { name: 'Marais de Morteaux', lvl: 9, bg: 'swamp', song: 'wild' },
  { name: 'Pics de Givre', lvl: 13, bg: 'snow', song: 'wild' },
];
const TOWN = [58.5, 58.5], NOMAD = [70.5, 88.5];
const NEST = [100.5, 9.5], GORGON = [10.5, 103.5], THRONE = [101.5, 101.5];
function biomeOf(x, y) {
  const wx = x + (vnoise(x + 40, y, 9) - .5) * 9, wy = y + (vnoise(x, y + 40, 9) - .5) * 9;
  if (Math.hypot(x + .5 - TOWN[0], y + .5 - TOWN[1]) < 7.5) return B_TOWN;
  if (wx < 49 && wy < 49) return B_VALLEY;
  if (wx + wy >= 138 && wx >= 58 && wy >= 60) return B_SNOW;
  if (wy < 47) return B_ASH;
  if (wx < 47) return B_SWAMP;
  return B_PLAINS;
}
const ROUTES = [
  [[37, 44], [37, 40], [36, 34], [30, 30], [25, 25], [19, 19], [13, 13], [8, 8], [6.5, 6.5]],
  [[36, 34], [40, 29], [42, 23]],
  [[30, 30], [23, 32], [16, 33.5]],
  [[13, 13], [17, 9], [21.5, 6.5]],
  [[42, 23], [41.5, 17], [40, 12.5]],
  // routes du monde ouvert
  [[37, 44], [41, 48.5], [47, 52], [53, 56], [TOWN[0], TOWN[1]]],
  [[TOWN[0], TOWN[1]], [62, 50], [66, 40], [72, 30], [82, 22], [91, 15], [97.5, 11]],
  [[TOWN[0], TOWN[1]], [50, 64], [40, 70], [31, 78], [22, 88], [15, 97], [12, 101]],
  [[TOWN[0], TOWN[1]], [66, 66], [74, 73], [82, 80], [90, 88], [96, 95], [99.5, 99.5]],
  [[42, 23], [50, 23], [58, 25], [66, 28]],
  [[23, 32], [21, 40], [21, 48], [24, 58], [27, 66]],
];
const RIVER = [[-2, 32], [5, 27], [11, 22], [16, 16.5], [21, 11], [26, 6], [32, -2]];
const LAVA_RIVER = [[52, 36], [58, 33], [63, 26], [70, 20], [76, 12], [79, 4], [80, -2]];
const VILLAGE = [36.5, 37.5], MEADOW = [41.5, 24.5], CAMP = [15.5, 33.5], FORT = [39.5, 9.5];
const iso = (u, v) => ({ x: (u - v) * HW + N * HW, y: (u + v) * HH });
const tileOf = (x, y) => (inb(Math.floor(x), Math.floor(y)) ? T[I(Math.floor(x), Math.floor(y))] : 0);
let BRIDGE = { x: 16, y: 16 };
const OBJ = [];
// pierres de passage : voyage rapide entre celles que tu as éveillées
const WAYSTONES = [
  { id: 'brumeval', name: 'Brumeval', x: 41, y: 45 },
  { id: 'valbrune', name: 'Valbrune', x: 62, y: 61 },
  { id: 'cendre', name: 'Terres de Cendre', x: 79, y: 26 },
  { id: 'marais', name: 'Marais de Morteaux', x: 28, y: 79 },
  { id: 'givre', name: 'Pics de Givre', x: 83, y: 84 },
];
function walkTile(x, y) {
  if (!inb(x, y)) return false;
  const t = T[I(x, y)];
  if (t === 0 || t === 3 || t === 10 || BL[I(x, y)]) return false;
  if (t === 5 && !S.flags.barrierOpen) return false;
  return true;
}
const BASE_OF = [1, 1, 1, 7, 8, 9];
function genWorld() {
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const d = Math.min(x, y, N - 1 - x, N - 1 - y), b = biomeOf(x, y);
    BIO[I(x, y)] = b;
    T[I(x, y)] = d < 0.6 + vnoise(x, y, 5) * 2.6 ? 0 : BASE_OF[b];
  }
  const circ = (cx, cy, r, type, only) => {
    for (let y = Math.max(0, Math.floor(cy - r - 2)); y < Math.min(N, cy + r + 2); y++) for (let x = Math.max(0, Math.floor(cx - r - 2)); x < Math.min(N, cx + r + 2); x++)
      if (T[I(x, y)] !== 0 && (!only || only(T[I(x, y)])) && Math.hypot(x + .5 - cx, y + .5 - cy) < r + (vnoise(x, y, 4) - .5) * 2.2) T[I(x, y)] = type;
  };
  // vallée de Brumeval
  circ(MEADOW[0], MEADOW[1], 5.5, 6);
  circ(11, 11, 10, 4); circ(5, 5, 5, 4); circ(CAMP[0], CAMP[1], 3.2, 4); circ(FORT[0], FORT[1], 4.6, 4);
  // détails des régions
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = I(x, y), b = BIO[i]; if (!T[i]) continue;
    if (b === B_PLAINS && vnoise(x + 9, y + 3, 4) > .66) T[i] = 6;
    if (b === B_ASH) { if (vnoise(x, y + 17, 4) > .63) T[i] = 4; if (vnoise(x + 31, y, 3.5) > .74) T[i] = 10; }
    if (b === B_SWAMP) { if (vnoise(x + 13, y + 5, 3) > .62) T[i] = 3; else if (vnoise(x, y + 21, 4) > .6) T[i] = 1; }
    if (b === B_SNOW) { if (vnoise(x + 5, y + 29, 5) > .72) T[i] = 3; else if (vnoise(x + 41, y + 3, 4) > .7) T[i] = 4; }
  }
  circ(NEST[0], NEST[1], 6, 10, t => t !== 0); circ(NEST[0], NEST[1], 3.6, 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = I(x, y); if (!T[i]) continue;
    if (polyDist(x + .5, y + .5, RIVER) < 1.25 + (vnoise(x, y, 3) - .5) * .8) T[i] = 3;
    if (polyDist(x + .5, y + .5, LAVA_RIVER) < 1.1 + (vnoise(x, y, 3) - .5) * .8) T[i] = 10;
  }
  let bx = 0, by = 0, bn = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (T[I(x, y)] === 0) continue;
    let p = false;
    for (const r of ROUTES) if (polyDist(x + .5, y + .5, r) < 1.05 + (vnoise(x + 20, y, 3) - .5) * .6) p = true;
    if (Math.hypot(x + .5 - VILLAGE[0], y + .5 - VILLAGE[1]) < 3.4 + (vnoise(x, y, 3) - .5)) p = true;
    if (Math.hypot(x + .5 - TOWN[0], y + .5 - TOWN[1]) < 3.6 + (vnoise(x, y, 3) - .5)) p = true;
    if (!p) continue;
    const i = I(x, y); PATHM[i] = 1;
    if (T[i] === 3 && BIO[i] === B_VALLEY && x + y < 40) { T[i] = 5; bx += x + .5; by += y + .5; bn++; }
    else T[i] = 2;
  }
  if (bn) BRIDGE = { x: bx / bn, y: by / bn };
  // les lieux importants restent au sec
  const dry = (cx, cy, r) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if (inb(x, y) && T[I(x, y)] && (T[I(x, y)] === 3 || T[I(x, y)] === 10) && Math.hypot(x + .5 - cx, y + .5 - cy) <= r) T[I(x, y)] = BASE_OF[BIO[I(x, y)]]; };
  for (const w of WAYSTONES) dry(w.x + .5, w.y + .5, 2.2);
  for (const c of CHESTS) dry(c.x, c.y, 1.2);
  for (const f of MAPFOES) if (f.lvl) dry(f.x, f.y, 1.6);
  for (const n of NPCS) dry(n.x, n.y, 1.5);
  dry(GORGON[0], GORGON[1], 3); dry(THRONE[0], THRONE[1], 3); dry(NOMAD[0], NOMAD[1], 4);

  // décor placé à la main
  const P = (n, x, y, o) => put(n, x, y, o);
  const F = { force: true };
  // Brumeval, rebâti avec le Fantasy tileset : quatre maisons assemblées pièce par pièce, puits, étals, torches, moulin
  PF('hs_a', 39, 33, 3, 2, F); PF('hs_b', 40, 38, 2, 3, F); PF('hs_c', 31, 37, 2, 2, F); PF('hs_d', 32, 41, 3, 2, F);
  PF('well', 36, 37, 1, 1, F); PF('stall', 34, 35, 1, 1, F); PF('stall2', 32, 33, 1, 1, F);
  PF('torch', 33, 39, 1, 1, F); PF('torch', 39, 36, 1, 1, F); PF('torch', 38, 41, 1, 1, F); PF('torch', 35, 34, 1, 1, F);
  PF('barrels', 38, 37); PF('barrel', 30, 36); PF('crate', 38, 33); PF('crate2', 43, 36); PF('barrel2', 43, 37); PF('jars', 42, 35);
  PF('cart', 30, 39); PF('anvil', 42, 41); PF('logs', 29, 38); PF('barrow', 39, 42); PF('bucket', 37, 38, 1, 1, F); PF('banner', 37, 35, 1, 1, F);
  PF('hay', 29, 40); PF('hay2', 44, 39); PF('hay3', 42, 33); PF('sign', 35, 31);
  PF('mill', 45, 36, 2, 2);
  for (const [n, x, y] of [['oak', 44, 33], ['fern', 29, 41], ['oak2', 33, 30], ['autumn', 41, 31], ['pine', 28, 35], ['pine2', 45, 41], ['oak3', 30, 44],
    ['bush', 44, 43], ['fern2', 43, 30], ['oak', 28, 32], ['pine', 37, 29], ['autumn', 46, 33], ['oak2', 27, 39], ['bush', 36, 45], ['weeds', 31, 35], ['weeds', 41, 43], ['rock', 46, 39]]) PF(n, x, y);
  P('mush_or', 43, 23); P('mush_or', 39, 22); P('mush_bl', 43, 27); P('mush_or', 40, 27); P('mush_bl', 38, 24); P('fruit1', 38, 20); P('flower1', 44, 19);
  P('tent3', 14, 32); P('logs', 17, 31); P('stump', 13, 34); P('barrow', 17, 35); P('crate', 13, 31); P('barrel', 14, 35);
  P('ruins1', 5, 13); P('ruins2', 15, 8); P('ruins3', 9, 5); P('ruins4', 17, 12); P('ruins5', 5, 9); P('ruins2', 11, 16); P('ruins4', 10, 19);
  P('rock4', 12, 4); P('rock1', 4, 17); P('rock2', 19, 9); P('bones', 10, 7); P('statue_deer', 8, 16);
  P('burned1', 8, 10); P('burned2', 13, 6); P('broken1', 6, 16); P('burned1', 4, 8); P('burned2', 8, 4); P('burned1', 11, 4);
  P('cave', 4, 4); P('statue', 22, 5); P('fern1', 24, 4); P('fern2', 20, 4);
  P('tent3', 36, 7, F); P('tent1', 42, 7, F); P('tent3', 43, 11, F); P('tent2', 35, 11, F);
  P('logs', 38, 6); P('logs', 41, 5); P('anvil', 37, 9); P('barrel', 42, 9); P('barrel', 36, 13); P('crate', 43, 13); P('crate', 37, 5);
  P('bones', 40, 11); P('burned1', 34, 8); P('burned2', 44, 8); P('burned1', 39, 4); P('broken1', 34, 13); P('broken1', 45, 12);
  P('stump', 41, 14); P('rock2', 35, 5); P('orock1', 44, 5); P('lamp', 38, 12); P('lamp', 41, 8);
  // Valbrune, la ville-carrefour
  P('well', 58, 58, F);
  for (const [n, x, y] of [['house2', 60, 51], ['house4', 64, 55], ['house1', 53, 52], ['house3', 50, 57], ['house2', 63, 60], ['house1', 56, 63], ['house4', 52, 61],
    ['tent1', 55, 56], ['tent2', 61, 56], ['tent3', 57, 61], ['cart', 54, 58], ['barrel', 62, 57], ['crate', 62, 58], ['barrel', 54, 55], ['anvil', 60, 61],
    ['lamp', 56, 55], ['lamp', 61, 59], ['lamp', 55, 60], ['lamp', 59, 54], ['logs', 64, 59], ['barrow', 51, 60], ['flower1', 57, 54], ['fruit1', 65, 62], ['fruit1', 52, 55]]) P(n, x, y);
  // pierres de passage
  for (const w of WAYSTONES) P('waystone', w.x, w.y, F);
  // nid d'Ignavar
  P('dbones', 97, 12); P('dwing', 103, 6); P('rock8', 96, 7); P('rock8', 104, 12); P('burned3', 98, 5); P('pyramid2', 105, 9); P('sruins1', 102, 13);
  P('sruins2', 72, 18); P('sruins3', 86, 34); P('sruins1', 64, 8); P('statue_old', 88, 26); P('cave2', 107, 30);
  // antre de Morgwen
  P('wruins1', 7, 100, F); P('wruins2', 13, 106, F); P('wruins3', 14, 99); P('wruins1', 5, 106, F); P('statue_fox', 17, 103); P('wrock', 9, 97);
  P('wruins2', 30, 90); P('wruins3', 40, 66); P('wruins1', 18, 72); P('cave3', 4, 88);
  // trône de Grondar et camp nomade
  P('nruins1', 98, 104, F); P('nruins2', 104, 98, F); P('nruins3', 97, 98); P('nruins3', 105, 104); P('snowrock1', 101, 96); P('statue_old', 95, 101);
  P('nruins2', 78, 70); P('nruins3', 90, 82); P('nruins1', 70, 100);
  P('yurt1', 68, 86, F); P('yurt2', 72, 85, F); P('yurt1', 69, 90, F); P('logs', 71, 89); P('barrel', 73, 89); P('lamp', 70, 87);

  // végétation : vallée (comme avant), puis une table par région
  const reserved = [[37.5, 43, 2.5], [VILLAGE[0], VILLAGE[1], 9.5], [MEADOW[0], MEADOW[1], 6], [CAMP[0], CAMP[1], 3.5], [BRIDGE.x, BRIDGE.y, 3],
    [27.5, 22.5, 1.8], [21.5, 28.5, 1.8], [30.5, 25.5, 1.8], [22.5, 5.5, 2], [6.6, 6.6, 2.5], [14.3, 14.3, 2], [FORT[0], FORT[1], 6],
    [TOWN[0], TOWN[1], 8.5], [NOMAD[0], NOMAD[1], 4], [NEST[0], NEST[1], 4], [GORGON[0], GORGON[1], 4], [THRONE[0], THRONE[1], 4],
    ...WAYSTONES.map(w => [w.x + .5, w.y + .5, 2]), ...CHESTS.map(c => [c.x, c.y, 1.4]), ...NPCS.map(n => [n.x, n.y, 1.4]),
    ...MAPFOES.map(m => [m.x, m.y, 1.6]), ...FAUNA.map(a => [a.hx, a.hy, 1.2])];
  const free = (x, y, pad) => {
    for (const [cx, cy, r] of reserved) if (Math.abs(x + .5 - cx) < r + 1 && Math.hypot(x + .5 - cx, y + .5 - cy) < r) return false;
    for (const r of ROUTES) if (polyDist(x + .5, y + .5, r) < pad) return false;
    return true;
  };
  const R = mulberry(99), pkR = a => a[Math.floor(R() * a.length)];
  const forest = ['tree1', 'moss1', 'tree1', 'autumn1', 'moss2', 'tree2', 'tree3', 'autumn2', 'fern1', 'moss1'];
  for (let y = 2; y < 46; y++) for (let x = 2; x < 46; x++) {
    const t = T[I(x, y)]; if ((t !== 1 && t !== 4) || BIO[I(x, y)] !== B_VALLEY) continue;
    if (!free(x, y, 2.1)) continue;
    const inForest = Math.hypot(x + .5 - 25, y + .5 - 27) < 10.5 + (vnoise(x, y, 4) - .5) * 4;
    const north = x + y < 31;
    const r = R();
    if (north) { if (r < .1) put(pkR(['rock1', 'rock2', 'rock4', 'broken3', 'burned2', 'rock6', 'orock3']), x, y); }
    else if (inForest) { if (r < .42) put(forest[Math.floor(R() * forest.length)], x, y); else if (r < .47) put(pkR(['rock4', 'orock1', 'mush_bl', 'broken3']), x, y); }
    else if (r < .07) put(pkR(['tree1', 'tree2', 'moss2', 'fruit1', 'rock6', 'autumn2']), x, y);
  }
  const SCAT = {
    [B_PLAINS]: [.1, ['tree1', 'tree2', 'fruit1', 'flower1', 'pine1', 'pine2', 'oval1', 'rock5', 'orock4', 'moss2', 'autumn1', 'tree1', 'pine2']],
    [B_ASH]: [.1, ['burned1', 'burned2', 'burned3', 'broken1', 'broken3', 'rock8', 'rock8', 'rock4', 'orock3', 'pyramid1', 'pyramid2', 'rock6', 'burned3']],
    [B_SWAMP]: [.2, ['moss1', 'moss2', 'moss3', 'oval1', 'oval2', 'fern3', 'fern1', 'broken5', 'mush_bl', 'mush_bl2', 'tree2', 'moss3', 'oval2', 'orock2']],
    [B_SNOW]: [.17, ['snowtree1', 'snowtree2', 'snowpine1', 'snowpine2', 'snowpine1', 'snowbush1', 'snowbush2', 'snowrock1', 'snowrock3', 'snowpine2', 'pine2']],
  };
  const R2 = mulberry(4242);
  for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) {
    const i = I(x, y), sc = SCAT[BIO[i]]; if (!sc) continue;
    const t = T[i]; if (t === 0 || t === 2 || t === 3 || t === 10) continue;
    const dens = sc[0] * (.25 + vnoise(x + 7, y + 77, 5) * 1.5);
    if (R2() > dens) continue;
    if (!free(x, y, 1.7)) continue;
    put(sc[1][Math.floor(R2() * sc[1].length)], x, y);
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (T[I(x, y)] === 3) WATER.push([x, y]); else if (T[I(x, y)] === 10) LAVA.push([x, y]); }
}
function put(n, tx, ty, opt = {}) {
  const d = ENV[n]; if (!d) return false;
  const f = d[0];
  for (let y = ty; y < ty + f; y++) for (let x = tx; x < tx + f; x++) {
    if (!inb(x, y)) return false;
    const t = T[I(x, y)];
    if (t === 0 || t === 3 || t === 5 || t === 10 || OCC[I(x, y)]) return false;
    if (d[2] && PATHM[I(x, y)] && !opt.force) return false;
  }
  const o = { n, tx, ty, f, oy: opt.oy ?? d[1], block: d[2], decal: d[3], u: tx + f / 2, v: ty + f / 2 };
  o.depth = o.u + o.v;
  for (let y = ty; y < ty + f; y++) for (let x = tx; x < tx + f; x++) { OCC[I(x, y)] = 1; if (o.block) BL[I(x, y)] = 1; }
  OBJ.push(o);
  return true;
}
// pièce du Fantasy tileset sur fu × fv cases ; les maisons s'ancrent au sommet de leur première case, le reste au centre
const inVillage = (x, y) => Math.hypot(x + .5 - VILLAGE[0], y + .5 - VILLAGE[1]) < 8.3 + (vnoise(x + 9, y + 31, 3) - .5) * 2.4;
const FTS_SOFT = new Set(['fern', 'fern2', 'weeds']);
function PF(n, tx, ty, fu = 1, fv = 1, opt = {}) {
  if (!FTS[n]) return false;
  for (let y = ty; y < ty + fv; y++) for (let x = tx; x < tx + fu; x++) {
    if (!inb(x, y)) return false;
    const t = T[I(x, y)];
    if (t === 0 || t === 3 || t === 5 || t === 10 || OCC[I(x, y)]) return false;
    if (PATHM[I(x, y)] && !opt.force) return false;
  }
  const o = { n, fts: true, house: n.startsWith('hs_'), tx, ty, fu, fv, block: !FTS_SOFT.has(n), u: tx + fu / 2, v: ty + fv / 2 };
  o.depth = o.u + o.v;
  for (let y = ty; y < ty + fv; y++) for (let x = tx; x < tx + fu; x++) { OCC[I(x, y)] = 1; if (o.block) BL[I(x, y)] = 1; }
  OBJ.push(o);
  return true;
}

// rendu du sol : par blocs de 16 × 16 cases, peints vus de dessus puis projetés en isométrique, construits à la demande
const CH = 16, NCH = Math.ceil(N / CH), PADT = 2, MARG = 40;
const CW = CH * HW * 2 + MARG * 2, CHH = CH * HH * 2 + CLIFF + MARG * 2;
const CHUNKS = new Map();
const WATER = [], LAVA = [], TEX = {};
const TINTS = [[11, 11, 520, 'rgba(40,70,140,.28)'], [5, 5, 300, 'rgba(70,20,90,.5)'], [FORT[0], FORT[1], 230, 'rgba(120,40,20,.32)'],
  [NEST[0], NEST[1], 360, 'rgba(170,40,10,.35)'], [GORGON[0], GORGON[1], 340, 'rgba(20,70,50,.42)'], [THRONE[0], THRONE[1], 340, 'rgba(60,90,160,.3)'],
  [30, 85, 900, 'rgba(25,45,20,.22)'], [85, 22, 900, 'rgba(90,30,10,.16)']];
function makeTextures() {
  const rec = (src, f) => {
    const im = IMG['ground/' + src]; if (!im) return null;
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    try {
      const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
      for (let i = 0; i < p.length; i += 4) { const o = f(p[i] * .3 + p[i + 1] * .55 + p[i + 2] * .15); p[i] = o[0]; p[i + 1] = o[1]; p[i + 2] = o[2]; }
      g.putImageData(d, 0, 0);
    } catch (e) { }
    return c;
  };
  for (const k of ['grass', 'grass2', 'trail', 'water', 'earth']) TEX[k] = IMG['ground/' + k];
  TEX.ash = rec('earth', l => [50 + l * .42, 46 + l * .38, 48 + l * .36]);
  TEX.mud = rec('grass', l => [40 + l * .36, 50 + l * .36, 28 + l * .2]);
  TEX.snow = rec('grass', l => [176 + l * .3, 188 + l * .26, 206 + l * .18]);
  TEX.lava = rec('water', l => [120 + l * .55, 22 + l * .62, 8 + l * .12]);
  TEX.ice = rec('water', l => [118 + l * .42, 168 + l * .3, 198 + l * .22]);
}
const MASK = document.createElement('canvas'), UNDER = document.createElement('canvas');
function buildChunk(cx, cy) {
  const u0 = cx * CH, v0 = cy * CH, P = PADT, span = CH + 2 * P, W = span * S32, tx0 = u0 - P, ty0 = v0 - P;
  const top = document.createElement('canvas'); top.width = top.height = W;
  const g = top.getContext('2d');
  MASK.width = MASK.height = W; UNDER.width = UNDER.height = W;
  const tAt = (x, y) => inb(x, y) ? T[I(x, y)] : 0, bAt = (x, y) => inb(x, y) ? BIO[I(x, y)] : 0;
  const layer = (test, tex, radius, under) => {
    const mg = MASK.getContext('2d'); mg.globalCompositeOperation = 'source-over'; mg.clearRect(0, 0, W, W); mg.fillStyle = '#000';
    let any = false;
    for (let y = 0; y < span; y++) for (let x = 0; x < span; x++) {
      const wx = tx0 + x, wy = ty0 + y, t = tAt(wx, wy);
      if (!test(t, bAt(wx, wy))) continue; any = true;
      if (radius === 0) mg.fillRect(x * S32, y * S32, S32, S32);
      else { mg.beginPath(); mg.arc(x * S32 + 16 + (hash(wx, wy, 1) - .5) * 6, y * S32 + 16 + (hash(wx, wy, 2) - .5) * 6, radius * (.9 + hash(wx, wy, 3) * .25), 0, 7); mg.fill(); }
    }
    if (!any) return;
    if (under) {
      const ug = UNDER.getContext('2d'); ug.globalCompositeOperation = 'source-over'; ug.clearRect(0, 0, W, W); ug.drawImage(MASK, 0, 0);
      ug.globalCompositeOperation = 'source-in'; ug.fillStyle = under; ug.fillRect(0, 0, W, W);
      g.save(); g.globalAlpha = .9; for (const [dx, dy] of [[-4, 0], [4, 0], [0, -4], [0, 4]]) g.drawImage(UNDER, dx, dy); g.restore();
    }
    mg.globalCompositeOperation = 'source-in';
    const im = TEX[tex];
    if (im) { const pt = mg.createPattern(im, 'repeat'); try { pt.setTransform(new DOMMatrix([1, 0, 0, 1, -((tx0 * S32) % im.width), -((ty0 * S32) % im.height)])); } catch (e) { } mg.fillStyle = pt; }
    else mg.fillStyle = '#4a6a3a';
    mg.fillRect(0, 0, W, W);
    g.drawImage(MASK, 0, 0);
  };
  layer((t, b) => t !== 0 && b < 3, 'grass', 0);
  layer((t, b) => t !== 0 && b === B_ASH, 'ash', 0);
  layer((t, b) => t !== 0 && b === B_SWAMP, 'mud', 0);
  layer((t, b) => t !== 0 && b === B_SNOW, 'snow', 0);
  layer(t => t === 7, 'ash', 24);
  layer(t => t === 8, 'mud', 24);
  layer(t => t === 9, 'snow', 24);
  layer((t, b) => t === 1 && b >= 3, 'grass', 24);
  layer(t => t === 6, 'grass2', 24);
  layer(t => t === 4, 'earth', 24);
  layer(t => t === 2 || t === 5, 'trail', 22);
  layer((t, b) => t === 3 && b !== B_SNOW, 'water', 23, '#4d3b26');
  layer((t, b) => t === 3 && b === B_SNOW, 'ice', 23, '#7d8ea0');
  layer(t => t === 10, 'lava', 23, '#2a1712');
  // planches du pont
  for (let y = 0; y < span; y++) for (let x = 0; x < span; x++) if (tAt(tx0 + x, ty0 + y) === 5) {
    g.fillStyle = '#7d5232'; g.fillRect(x * S32, y * S32, S32, S32);
    g.fillStyle = '#5a3920'; for (let k = 0; k < S32; k += 6) g.fillRect(x * S32, y * S32 + k, S32, 1);
    g.fillStyle = '#9a6a42'; for (let k = 3; k < S32; k += 6) g.fillRect(x * S32 + (k % 12), y * S32 + k, S32 - 6, 1);
  }
  // projection isométrique du seul bloc (les marges servent à raccorder les bords)
  const c = document.createElement('canvas'); c.width = CW; c.height = CHH;
  const ig = c.getContext('2d'); ig.imageSmoothingEnabled = false;
  const X0 = (u0 - v0 - CH) * HW + N * HW - MARG, Y0 = (u0 + v0) * HH - MARG;
  const project = (cg) => { cg.setTransform(1, .5, -1, .5, CH * HW + MARG, MARG - P * S32); const e = S32 / 2; cg.drawImage(top, P * S32 - e, P * S32 - e, CH * S32 + 2 * e, CH * S32 + 2 * e, P * S32 - e, P * S32 - e, CH * S32 + 2 * e, CH * S32 + 2 * e); cg.setTransform(1, 0, 0, 1, 0, 0); };
  let edge = false;
  for (let y = v0; y < v0 + CH && !edge; y++) for (let x = u0; x < u0 + CH; x++) if (!tAt(x, y)) { edge = true; break; }
  if (edge) {
    const sil = color => { const s = document.createElement('canvas'); s.width = CW; s.height = CHH; const sg = s.getContext('2d'); sg.imageSmoothingEnabled = false; project(sg); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = color; sg.fillRect(0, 0, CW, CHH); return s; };
    const s1 = sil('#7b5735'), s2 = sil('#3f2b1f');
    for (let i = CLIFF; i > 0; i--) { ig.globalAlpha = i > 26 ? clamp((CLIFF - i) / (CLIFF - 26), 0, 1) : 1; ig.drawImage(i > 13 ? s2 : s1, 0, i); }
    ig.globalAlpha = 1;
  }
  project(ig);
  // teintes d'ambiance
  ig.globalCompositeOperation = 'source-atop';
  const ccx = X0 + CW / 2, ccy = Y0 + CHH / 2;
  for (const [u, v, r, col] of TINTS) {
    const p = iso(u, v); if (Math.hypot(p.x - ccx, p.y - ccy) > r + CW) continue;
    const gr = ig.createRadialGradient(p.x - X0, p.y - Y0, 10, p.x - X0, p.y - Y0, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    ig.fillStyle = gr; ig.fillRect(0, 0, CW, CHH);
  }
  ig.globalCompositeOperation = 'source-over';
  // sol du Fantasy tileset autour de Brumeval : herbe touffue, place pavée, chemins de terre (bord irrégulier)
  const ftsTile = (n, x, y) => { const a = FTS[n], im = IMG['fts/' + n]; if (!a || !im) return; const p = iso(x, y); ig.drawImage(im, Math.round(p.x - X0 - a[0]), Math.round(p.y - Y0 - a[1])); };
  for (let s = u0 + v0; s < u0 + v0 + 2 * CH; s++) for (let x = u0; x < u0 + CH; x++) {
    const y = s - x; if (y < v0 || y >= v0 + CH || !inVillage(x, y)) continue;
    const t = T[I(x, y)], h = hash(x, y, 11), d = Math.hypot(x + .5 - VILLAGE[0], y + .5 - VILLAGE[1]);
    if (t === 2 && d < 4.2) ftsTile('g_cob' + (1 + Math.floor(h * 4)), x, y);
    else if (t === 4) ftsTile('g_dirt' + (1 + Math.floor(h * 4)), x, y);
    else if (t === 1 || t === 6) { ftsTile('g_grass' + (1 + Math.floor(h * 4)), x, y); if (hash(x, y, 12) < .35) ftsTile('g_tuft' + (1 + Math.floor(hash(x, y, 13) * 6)), x, y); }
  }
  // décalques au sol
  const decal = (n, u, v) => { const im = IMG['env/' + n], b = BOX['e:' + n]; if (!im || !b) return; const p = iso(u, v); ig.drawImage(im, Math.round(p.x - X0 - b.cx), Math.round(p.y - Y0 - b.cy)); };
  for (let y = ty0; y < ty0 + span; y++) for (let x = tx0; x < tx0 + span; x++) {
    if (!inb(x, y)) continue;
    const t = T[I(x, y)];
    if ((t === 1 || t === 6) && !OCC[I(x, y)] && !inVillage(x, y)) {
      if (hash(x, y, 4) < .4) decal(['grass_a', 'grass_b', 'grass_c'][Math.floor(hash(x, y, 5) * 3)], x + hash(x, y, 6), y + hash(x, y, 7));
      if (t === 1 && hash(x, y, 8) < .05) decal(hash(x, y, 9) < .5 ? 'bush_s' : 'bush_l', x + .5, y + .5);
    }
  }
  for (const o of OBJ) if (o.decal && o.tx >= tx0 - 2 && o.tx < tx0 + span + 2 && o.ty >= ty0 - 2 && o.ty < ty0 + span + 2) decal(o.n, o.u, o.v);
  return { c, X0, Y0, used: 0 };
}
function getChunk(cx, cy, now) {
  const k = cy * NCH + cx;
  let ch = CHUNKS.get(k);
  if (!ch) {
    ch = buildChunk(cx, cy); CHUNKS.set(k, ch);
    if (CHUNKS.size > 22) { let old = null, ot = 1e18; for (const [kk, v] of CHUNKS) if (v.used < ot && kk !== k) { ot = v.used; old = kk; } if (old !== null) CHUNKS.delete(old); }
  }
  ch.used = now;
  return ch;
}
const chunkBox = (cx, cy) => ({ x: (cx * CH - cy * CH - CH) * HW + N * HW - MARG, y: (cx * CH + cy * CH) * HH - MARG });
function drawGround(camx, camy, now) {
  let built = 0;
  for (let s = 0; s <= 2 * (NCH - 1); s++) for (let cx = 0; cx < NCH; cx++) {
    const cy = s - cx; if (cy < 0 || cy >= NCH) continue;
    const b = chunkBox(cx, cy);
    if (b.x - camx > VW || b.x + CW - camx < 0 || b.y - camy > VH || b.y + CHH - camy < 0) continue;
    const ch = getChunk(cx, cy, now); built++;
    ctx.drawImage(ch.c, Math.round(b.x - camx), Math.round(b.y - camy));
  }
  // pré-construit un bloc voisin par image, pour que la marche reste fluide
  const pcx = Math.floor(player.x / CH), pcy = Math.floor(player.y / CH);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const cx = pcx + dx, cy = pcy + dy; if (cx < 0 || cy < 0 || cx >= NCH || cy >= NCH) continue;
    if (!CHUNKS.has(cy * NCH + cx)) { getChunk(cx, cy, now - 1); return; }
  }
}

// carte : vue d'ensemble (tuiles colorées), brouillard par cases de 4 × 4
const MINI_COL = { 1: '#4d7a3a', 2: '#b0976a', 3: '#3a6fb0', 4: '#7a5c3c', 5: '#8a5a32', 6: '#5c7d55', 7: '#5d5552', 8: '#4b4b2f', 9: '#dfe8f2', 10: '#e0602a' };
const FOGC = 4, NF = N / FOGC;
let MINI = null, MINIF = null, miniDirty = true;
function buildMini() {
  MINI = document.createElement('canvas'); MINI.width = MINI.height = N;
  const g = MINI.getContext('2d'), d = g.createImageData(N, N);
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const cols = {}; for (const k in MINI_COL) cols[k] = hex(MINI_COL[k]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const t = T[I(x, y)], o = (y * N + x) * 4;
    if (!t) { d.data[o + 3] = 0; continue; }
    let c = cols[t] || [80, 80, 80];
    if (BL[I(x, y)]) c = c.map(v => v * .62);
    if (BIO[I(x, y)] === B_SNOW && t === 3) c = [150, 190, 220];
    d.data[o] = c[0]; d.data[o + 1] = c[1]; d.data[o + 2] = c[2]; d.data[o + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  MINIF = document.createElement('canvas'); MINIF.width = MINIF.height = N;
}
let SEEN = new Uint8Array(NF * NF);
function reveal(x, y, r = 9) {
  let ch = false;
  for (let fy = Math.max(0, Math.floor((y - r) / FOGC)); fy <= Math.min(NF - 1, Math.floor((y + r) / FOGC)); fy++)
    for (let fx = Math.max(0, Math.floor((x - r) / FOGC)); fx <= Math.min(NF - 1, Math.floor((x + r) / FOGC)); fx++)
      if (!SEEN[fy * NF + fx] && Math.hypot(fx * FOGC + 2 - x, fy * FOGC + 2 - y) < r + 2) { SEEN[fy * NF + fx] = 1; ch = true; }
  if (ch) miniDirty = true;
}
const seenAt = (x, y) => { const fx = Math.floor(x / FOGC), fy = Math.floor(y / FOGC); return fx >= 0 && fy >= 0 && fx < NF && fy < NF && SEEN[fy * NF + fx]; };
function fogMini() {
  if (!miniDirty || !MINI) return;
  miniDirty = false;
  const g = MINIF.getContext('2d'); g.clearRect(0, 0, N, N); g.drawImage(MINI, 0, 0);
  g.fillStyle = '#0b0f20';
  for (let fy = 0; fy < NF; fy++) for (let fx = 0; fx < NF; fx++) if (!SEEN[fy * NF + fx]) g.fillRect(fx * FOGC, fy * FOGC, FOGC, FOGC);
}
// dessine la carte isométrique : s = taille d'une case en pixels écran (largeur 2s, hauteur s)
function drawIsoMap(g, s, ox, oy) {
  fogMini();
  g.save(); g.imageSmoothingEnabled = false;
  g.setTransform(s, s / 2, -s, s / 2, ox + N * s, oy); g.drawImage(MINIF, 0, 0);
  g.restore();
}
const mapPt = (u, v, s, ox, oy) => ({ x: ox + (u - v) * s + N * s, y: oy + (u + v) * s / 2 });

// ------------------------------------------------------------------ état
const SAVE_KEY = 'braises-brumeval-v1';
let S = null;
const EMPTY_EQUIP = () => ({ weapon: null, head: null, armor: null, feet: null, charm: null });
const DERIVED = ['crit', 'critd', 'leech', 'regen', 'gold', 'mf', 'thorns', 'burn'];
const BAG_MAX = 30;
function newState(hero) {
  const h = HEROES[hero];
  return { v: 2, hero, lvl: 1, xp: 0, base: { ...h.base }, stats: { ...h.base }, hp: h.base.hp, mp: h.base.mp, gold: 30,
    items: { potion: 2, ether: 1, ember: 0 }, pos: { x: 37.5, y: 42.5 }, flags: {}, defeated: [], killed: {}, opened: [], seen: '', t0: Date.now(),
    inv: [], equip: EMPTY_EQUIP(), talents: {}, uid: 1 };
}
// stats = base (niveaux, statue) + équipement + talents
function recalcStats() {
  const st = { ...S.base }; for (const k of DERIVED) st[k] = 0;
  for (const sl in S.equip) { const it = itemOf(S.equip[sl]); if (it && clsOk(it)) for (const [k, v] of Object.entries(it.bonus)) st[k] = (st[k] || 0) + v; }
  const pct = {};
  for (const n of talentNodes()) {
    const r = S.talents[n.id] || 0; if (!r) continue;
    if (n.add) for (const [k, v] of Object.entries(n.add)) st[k] = (st[k] || 0) + v * r;
    if (n.pct) for (const [k, v] of Object.entries(n.pct)) pct[k] = (pct[k] || 0) + v * r;
  }
  for (const [k, v] of Object.entries(pct)) st[k] = st[k] * (1 + v);
  for (const k in st) st[k] = Math.round(st[k]);
  st.hp = Math.max(1, st.hp); st.mp = Math.max(0, st.mp); st.crit = Math.min(st.crit, 60);
  S.stats = st;
  S.hp = clamp(S.hp, 1, st.hp); S.mp = clamp(S.mp, 0, st.mp);
}

// ------------------------------------------------------------------ talents
const TREE = () => TALENTS[S.hero];
const talentNodes = () => TREE().flatMap(b => b.nodes);
const tRank = id => S.talents[id] || 0;
function hook(name) { let v = 0; for (const n of talentNodes()) { const r = S.talents[n.id]; if (r && n.hook && n.hook[name]) v += n.hook[name] * r; } return v; }
const spentIn = bi => TREE()[bi].nodes.reduce((a, n) => a + (S.talents[n.id] || 0), 0);
const pointsLeft = () => Math.max(0, S.lvl - 1) - Object.values(S.talents).reduce((a, b) => a + b, 0);
const tierOpen = (bi, ti) => spentIn(bi) >= ti * 2;
function learn(bi, ti) {
  const n = TREE()[bi].nodes[ti];
  if (pointsLeft() <= 0 || tRank(n.id) >= n.max || !tierOpen(bi, ti)) return false;
  const oh = S.stats.hp, om = S.stats.mp;
  S.talents[n.id] = tRank(n.id) + 1; recalcStats();
  if (S.stats.hp > oh) S.hp += S.stats.hp - oh; if (S.stats.mp > om) S.mp += S.stats.mp - om;
  recalcStats(); sfx('lvl'); hud(); save(); return true;
}
const respecCost = () => 40 * S.lvl;
function talentDesc(n, r) {
  const k = Math.max(1, r);
  return n.d.replace('{v2}', (n.per2 || 0) * k).replace(/\{v\}/g, n.base ? n.base + n.per * k : (n.per || 0) * k);
}

// ------------------------------------------------------------------ objets et butin
const itemOf = uid => uid ? S.inv.find(i => i.uid === uid) || null : null;
const clsOk = it => !it.cls || it.cls.includes(S.hero);
const isEquipped = it => S.equip[it.slot] === it.uid;
const bagCount = () => S.inv.filter(i => !isEquipped(i)).length;
const sellValue = it => Math.round((6 + it.ilvl * 4) * RARITY[it.rar].price * .5);
const statLine = (k, v) => `${STAT_FR[k] || k} ${v > 0 ? '+' : ''}${v}${STAT_PCT[k] ? ' %' : ''}`;
const bonusText = b => Object.entries(b).map(([k, v]) => statLine(k, v)).join(', ');
function equipItem(uid) {
  const it = itemOf(uid); if (!it || !clsOk(it)) return;
  const oh = S.stats.hp, om = S.stats.mp;
  S.equip[it.slot] = S.equip[it.slot] === uid ? null : uid;
  recalcStats();
  // un bonus de PV/PM max se voit tout de suite
  if (S.stats.hp > oh) S.hp = Math.min(S.stats.hp, S.hp + S.stats.hp - oh);
  if (S.stats.mp > om) S.mp = Math.min(S.stats.mp, S.mp + S.stats.mp - om);
  sfx('blip'); hud();
}
function addItem(it) {
  it.uid = S.uid++;
  if (bagCount() >= BAG_MAX) { const g = sellValue(it); S.gold += g; toast(`Sac plein : ${it.name} revendu ${g} or`); return null; }
  S.inv.push(it);
  if (!S.equip[it.slot] && clsOk(it)) equipItem(it.uid);
  return it;
}
function dropItem(uid) { const it = itemOf(uid); if (!it) return; if (isEquipped(it)) S.equip[it.slot] = null; S.inv = S.inv.filter(i => i.uid !== uid); recalcStats(); }
function fixedItem(id) {
  const e = EQUIP[id];
  return { base: id, icon: e.icon || id, name: e.name, type: SLOTS[e.slot], slot: e.slot, rar: e.rar || (e.price >= 130 ? 'magic' : 'common'),
    ilvl: e.ilvl || clamp(Math.round((e.price || 120) / 25), 1, 10), bonus: { ...e.bonus }, cls: e.cls, fixed: id };
}
function giveGear(id, quiet) {
  if (!EQUIP[id] || S.inv.some(i => i.fixed === id)) return null;
  const it = addItem(fixedItem(id));
  if (!quiet) { toast('Équipement : ' + EQUIP[id].name); sfx('coin'); }
  save(); return it;
}
function rollRarity(bonus = 0, min = 'common') {
  const mf = 1 + ((S.stats.mf || 0) + bonus) / 100, mi = RAR_ORDER.indexOf(min);
  const w = RAR_ORDER.map((r, i) => i < mi ? 0 : RARITY[r].w * (i >= 2 ? mf : 1));
  const tot = w.reduce((a, b) => a + b, 0); if (tot <= 0) return min;
  let x = Math.random() * tot;
  for (let i = 0; i < w.length; i++) { x -= w[i]; if (x <= 0) return RAR_ORDER[i]; }
  return min;
}
function genItem(ilvl, opt = {}) {
  ilvl = clamp(Math.round(ilvl), 1, 20);
  const mine = S.hero === 'knight' ? 'k' : 'c';
  let pool = BASES.filter(b => b[3] <= ilvl && (!opt.slot || b[2] === opt.slot));
  const own = pool.filter(b => !b[4] || b[4] === mine);
  if (own.length && Math.random() < .88) pool = own;
  const top = pool.filter(b => b[3] >= ilvl - 6); if (top.length) pool = top;
  const [id, bname, slot, , cl, main] = pick(pool);
  const rar = opt.rar || rollRarity(opt.mf || 0, opt.min || 'common'), R = RARITY[rar], m = R.mult;
  const bonus = {};
  const add = (k, v) => { v = Math.round(v); if (v) bonus[k] = (bonus[k] || 0) + v; };
  if (slot === 'weapon') { add(main, (3 + ilvl * 1.2) * m); if (main === 'mag') add('mp', ilvl * 1.2 * m); }
  else if (slot === 'head') { add('def', (1 + ilvl * .4) * m); if (main === 'def') add('hp', (3 + ilvl * 2) * m); else add(main, (main === 'mp' ? 4 + ilvl * 1.6 : 1 + ilvl * .35) * m); }
  else if (slot === 'armor') { add('def', (2 + ilvl * .65) * m * (cl === 'k' ? 1.25 : 1)); if (main !== 'def') add(main, (main === 'hp' ? 4 + ilvl * 2 : 1 + ilvl * .35) * m); }
  else if (slot === 'feet') { add('def', (1 + ilvl * .3) * m); if (main === 'atk') add('atk', (1 + ilvl * .3) * m); else add('hp', (2 + ilvl * 1.5) * m); }
  else add(main, ({ hp: 5 + ilvl * 3, atk: 1 + ilvl * .5, mag: 1 + ilvl * .5, def: 1 + ilvl * .4, mp: 4 + ilvl * 2 })[main] * m);
  const n = rar === 'magic' ? 1 + (Math.random() < .5 ? 1 : 0) : R.affixes;
  const ap = AFFIXES.filter(a => a[4].includes(slot)), mods = [];
  for (let k = 0; k < n && ap.length; k++) {
    const a = ap.splice(Math.floor(Math.random() * ap.length), 1)[0];
    add(a[0], Math.max(1, (a[2] + a[3] * ilvl) * rnd(.7, 1.15) * (rar === 'legend' ? 1.3 : rar === 'epic' ? 1.15 : 1))); mods.push(a);
  }
  let name = bname;
  if (rar === 'magic') name = bname + ' ' + mods[0][1];
  else if (rar !== 'common') { const b2 = pick(NAME_B); name = pick(NAME_A) + (/^[AEIOUÉ]/.test(b2) ? " d'" : ' de ') + b2; }
  return { base: id, icon: id, name, type: bname, slot, rar, ilvl, bonus, cls: cl === 'k' ? ['knight'] : cl === 'c' ? ['fire', 'wand'] : null };
}
const rarCol = it => RARITY[it.rar].color;
const itemIcon = (it, big) => `<img class="gi${big ? ' big' : ''}" src="assets/gear/${it.icon}.png" alt="" style="border-color:${rarCol(it)}">`;
const gearIcon = id => `<img class="gi" src="assets/gear/${(EQUIP[id] && EQUIP[id].icon) || id}.png" alt="">`;
// différence avec la pièce portée au même emplacement
function compareHtml(it) {
  const cur = itemOf(S.equip[it.slot]);
  if (!cur || cur.uid === it.uid) return '';
  const keys = new Set([...Object.keys(it.bonus), ...Object.keys(cur.bonus)]), out = [];
  for (const k of keys) { const d = (it.bonus[k] || 0) - (cur.bonus[k] || 0); if (d) out.push(`<span style="color:${d > 0 ? 'var(--xp)' : 'var(--hp)'}">${esc(statLine(k, d))}</span>`); }
  return `<div class="cmp"><small class="mute">Comparé à ${esc(cur.name)} :</small><br>${out.join(' · ') || '<small class="mute">identique</small>'}</div>`;
}
function itemCard(it) {
  return `<div class="slot">${itemIcon(it, true)}<span><b style="color:${rarCol(it)}">${esc(it.name)}</b><br><small class="mute">${RARITY[it.rar].name} · ${it.type && it.type !== SLOTS[it.slot] ? esc(it.type) + " · " : ""}${SLOTS[it.slot]} · niv. ${it.ilvl}</small><br>
    <small>${Object.entries(it.bonus).map(([k, v]) => esc(statLine(k, v))).join('<br>')}</small>${clsOk(it) ? '' : '<br><small style="color:var(--hp)">Pas pour ta classe</small>'}</span></div>`;
}

function save() { try { if (!S || !S.hero) return; S.seen = Array.from(SEEN).join(''); localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { } }
function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); return s && s.hero ? s : null; } catch (e) { return null; } }
// anciennes sauvegardes : stats avec équipement intégré, liste d'identifiants, trois emplacements
function migrate(s) {
  if (s.v === 2) { s.killed = s.killed || {}; s.opened = s.opened || []; s.talents = s.talents || {}; return s; }
  s.base = { ...s.stats };
  const oldEq = s.equip || {}, old = s.gear || [];
  for (const sl in oldEq) { const id = oldEq[sl]; if (id && EQUIP[id]) for (const [k, v] of Object.entries(EQUIP[id].bonus)) s.base[k] -= v; }
  s.inv = []; s.uid = 1; s.equip = EMPTY_EQUIP(); s.talents = {}; s.killed = {}; s.opened = []; s.seen = s.seen || '';
  for (const id of old) {
    if (!EQUIP[id]) continue;
    const it = fixedItem(id); it.uid = s.uid++; s.inv.push(it);
    if (Object.values(oldEq).includes(id)) s.equip[it.slot] = it.uid;
  }
  delete s.gear; s.v = 2;
  return s;
}
const H = () => HEROES[S.hero];

// ------------------------------------------------------------------ entités de la carte
const player = { x: 37.5, y: 42.5, anim: 'idle', t: 0, flip: false, path: [], goal: null };
const NPCS = [
  { id: 'ysolde', sprite: 'vil1', x: 35.4, y: 38.7, name: 'Ysolde', flip: true },
  { id: 'bors', sprite: 'vil2', x: 34.5, y: 32.4, name: 'Capitaine Bors', flip: false },
  { id: 'tobin', sprite: 'vil3', x: 33.5, y: 35.4, name: 'Tobin' },
  { id: 'grizzle', sprite: 'goblin', x: 15.6, y: 33.9, name: 'Grizzle', flip: true, cond: () => S.flags.grizzle !== 'killed' && !RT.enc.has('grizzle') },
  // Valbrune
  { id: 'aubrac', sprite: 'knight3', x: 56.6, y: 58.6, name: 'Sire Aubrac', flip: false },
  { id: 'hilda', sprite: 'merchant', x: 61.4, y: 58.2, name: 'Hilda', flip: true, tint: '#7fb0ff' },
  { id: 'oswine', sprite: 'mage', x: 59.2, y: 60.8, name: 'Oswine', flip: true, tint: '#c890ff' },
  // camp nomade des Pics de Givre
  { id: 'ilka', sprite: 'guard', x: 71.5, y: 88.2, name: 'Ilka la nomade', flip: true, tint: '#d8ecff' },
];
const SPOTS = [
  { id: 'well', x: 36.5, y: 37.5, label: 'Boire au puits', r: 1.6 },
  { id: 'well2', x: 58.5, y: 58.5, label: 'Boire à la fontaine', r: 1.6 },
  { id: 'statue', x: 22.5, y: 5.5, label: 'Examiner la statue', r: 1.7 },
  { id: 'barrier', x: 16, y: 16, label: 'Examiner le sceau', r: 2.4, cond: () => !S.flags.barrierOpen },
  ...WAYSTONES.map(w => ({ id: 'ws:' + w.id, x: w.x + .5, y: w.y + .5, label: 'Toucher la pierre de passage', r: 1.8 })),
];
// coffres : butin unique, niveau d'objet = lvl
const CHESTS = [
  { id: 'c1', x: 5.5, y: 21.5, lvl: 5 }, { id: 'c2', x: 45.5, y: 4.5, lvl: 7 }, { id: 'c3', x: 27.5, y: 45.5, lvl: 3 }, { id: 'c4', x: 10.5, y: 38.5, lvl: 3 }, { id: 'c5', x: 46.5, y: 30.5, lvl: 4 },
  { id: 'c6', x: 52.5, y: 45.5, lvl: 8 }, { id: 'c7', x: 71.5, y: 57.5, lvl: 9 }, { id: 'c8', x: 56.5, y: 72.5, lvl: 9 }, { id: 'c9', x: 67.5, y: 46.5, lvl: 9 },
  { id: 'c10', x: 62.5, y: 16.5, lvl: 11 }, { id: 'c11', x: 75.5, y: 37.5, lvl: 11 }, { id: 'c12', x: 88.5, y: 8.5, lvl: 12 }, { id: 'c13', x: 105.5, y: 25.5, lvl: 13 }, { id: 'c14', x: 94.5, y: 40.5, lvl: 12 }, { id: 'c15', x: 62.5, y: 9.5, lvl: 12 },
  { id: 'c16', x: 6.5, y: 58.5, lvl: 10 }, { id: 'c17', x: 38.5, y: 86.5, lvl: 11 }, { id: 'c18', x: 18.5, y: 94.5, lvl: 12 }, { id: 'c19', x: 42.5, y: 104.5, lvl: 11 }, { id: 'c20', x: 26.5, y: 62.5, lvl: 10 },
  { id: 'c21', x: 105.5, y: 70.5, lvl: 14 }, { id: 'c22', x: 76.5, y: 104.5, lvl: 15 }, { id: 'c23', x: 94.5, y: 78.5, lvl: 14 }, { id: 'c24', x: 66.5, y: 78.5, lvl: 13 }, { id: 'c25', x: 104.5, y: 106.5, lvl: 16 },
];
// groupes de monstres. lvl : niveau de la zone (renforce le groupe) ; ceux des nouvelles terres réapparaissent après un moment
const MAPFOES = [
  { id: 'm1', x: 41.5, y: 25.5, group: ['mush', 'mush'] },
  { id: 'm2', x: 43.5, y: 21.5, group: ['mush', 'mush', 'mush'] },
  { id: 'g1', x: 27.5, y: 22.5, group: ['goblin'] },
  { id: 'g2', x: 21.5, y: 28.5, group: ['goblin', 'mush'] },
  { id: 'g3', x: 30.5, y: 25.5, group: ['goblin', 'goblin'] },
  { id: 'b1', x: 26.5, y: 35.5, group: ['boar'] },
  { id: 'b2', x: 22.5, y: 37.5, group: ['boar', 'boar'], drop: 'ranger-boots' },
  { id: 'o1', x: 40.5, y: 15.5, group: ['orc', 'orc'], drop: 'runed-bracers' },
  { id: 'o2', x: 36.5, y: 10.5, group: ['shaman', 'orc'], drop: 'shadow-wand' },
  { id: 'o3', x: 42.5, y: 12.5, group: ['berserk', 'shaman'], drop: 'runed-axe' },
  { id: 'gorrak', x: 39.5, y: 7.5, group: ['gorrak', 'orc', 'shaman'], fixed: true, drop: 'war-cleaver' },
  { id: 'b3', x: 39.5, y: 30.5, group: ['boar', 'mush'] },
  { id: 's1', x: 9.5, y: 13.5, group: ['skel', 'eye'] },
  { id: 's2', x: 15.5, y: 6.5, group: ['eye', 'eye'] },
  { id: 's3', x: 7.5, y: 10.5, group: ['skel', 'skel'] },
  { id: 'captain', x: 14.3, y: 14.3, group: ['captain', 'eye'], fixed: true },
  { id: 'malkar', x: 6.7, y: 6.7, group: ['malkar'], fixed: true },
  // plaines de Valbrune
  { id: 'pl1', x: 51.5, y: 49.5, group: ['boar', 'boar'], lvl: 7 },
  { id: 'pl2', x: 67.5, y: 51.5, group: ['orc', 'berserk'], lvl: 8 },
  { id: 'pl3', x: 47.5, y: 62.5, group: ['goblin', 'goblin', 'shaman'], lvl: 8 },
  { id: 'pl4', x: 70.5, y: 62.5, group: ['boar', 'orc'], lvl: 9 },
  { id: 'pl5', x: 60.5, y: 70.5, group: ['lizard'], lvl: 8 },
  { id: 'pl6', x: 74.5, y: 50.5, group: ['wisp', 'orc'], lvl: 9 },
  // Terres de Cendre
  { id: 'as1', x: 66.5, y: 36.5, group: ['wisp', 'wisp'], lvl: 10 },
  { id: 'as2', x: 74.5, y: 24.5, group: ['drake'], lvl: 11 },
  { id: 'as3', x: 84.5, y: 30.5, group: ['demon'], lvl: 12 },
  { id: 'as4', x: 60.5, y: 13.5, group: ['wisp', 'drake'], lvl: 11 },
  { id: 'as5', x: 90.5, y: 18.5, group: ['jinn', 'wisp'], lvl: 12 },
  { id: 'as6', x: 80.5, y: 10.5, group: ['drake', 'drake'], lvl: 12 },
  { id: 'as7', x: 96.5, y: 28.5, group: ['demon', 'jinn'], lvl: 13 },
  { id: 'as8', x: 72.5, y: 42.5, group: ['jinn'], lvl: 11 },
  { id: 'as9', x: 104.5, y: 18.5, group: ['demon', 'drake'], lvl: 13 },
  { id: 'ignavar', x: NEST[0], y: NEST[1], group: ['ignavar'], fixed: true, lvl: 15, drop: 'ignavar-heart' },
  // Marais de Morteaux
  { id: 'sw1', x: 36.5, y: 62.5, group: ['plant', 'plant'], lvl: 9 },
  { id: 'sw2', x: 28.5, y: 70.5, group: ['lizard', 'lizard'], lvl: 9 },
  { id: 'sw3', x: 16.5, y: 62.5, group: ['naga'], lvl: 10 },
  { id: 'sw4', x: 46.5, y: 81.5, group: ['plant', 'lizard'], lvl: 10 },
  { id: 'sw5', x: 20.5, y: 84.5, group: ['naga', 'plant'], lvl: 11 },
  { id: 'sw6', x: 34.5, y: 94.5, group: ['lizard', 'lizard', 'naga'], lvl: 11 },
  { id: 'sw7', x: 8.5, y: 76.5, group: ['naga', 'naga'], lvl: 12 },
  { id: 'sw8', x: 22.5, y: 100.5, group: ['lizard', 'naga'], lvl: 12 },
  { id: 'morgwen', x: GORGON[0], y: GORGON[1], group: ['morgwen', 'naga'], fixed: true, lvl: 13, drop: 'gorgon-gaze' },
  // Pics de Givre
  { id: 'sn1', x: 75.5, y: 73.5, group: ['revenant'], lvl: 13 },
  { id: 'sn2', x: 80.5, y: 74.5, group: ['troll'], lvl: 13 },
  { id: 'sn3', x: 92.5, y: 74.5, group: ['revenant', 'revenant'], lvl: 14 },
  { id: 'sn4', x: 76.5, y: 80.5, group: ['troll', 'revenant'], lvl: 14 },
  { id: 'sn5', x: 98.5, y: 84.5, group: ['troll', 'troll'], lvl: 15 },
  { id: 'sn6', x: 86.5, y: 96.5, group: ['revenant', 'troll'], lvl: 15 },
  { id: 'sn7', x: 64.5, y: 96.5, group: ['troll'], lvl: 14 },
  { id: 'sn8', x: 104.5, y: 90.5, group: ['troll', 'revenant', 'revenant'], lvl: 16 },
  { id: 'grondar', x: THRONE[0], y: THRONE[1], group: ['grondar', 'troll'], fixed: true, lvl: 16, drop: 'troll-stride' },
].map(f => ({ ...f, hx: f.x, hy: f.y, tx: f.x, ty: f.y, anim: 'idle', t: Math.random(), flip: true, cool: 0, wait: Math.random() * 2, respawn: !!f.lvl && !f.fixed,
  sprite: FOES[f.group[0]].sprite, scale: FOES[f.group[0]].mapScale || FOES[f.group[0]].scale || 1, tint: FOES[f.group[0]].tint }));
const RESPAWN_MS = 180000;
function foeActive(f) {
  if (S.defeated.includes(f.id)) return false;
  const k = S.killed[f.id]; if (!k) return true;
  if (Date.now() - k < RESPAWN_MS || Math.hypot(player.x - f.hx, player.y - f.hy) < 14) return false;
  delete S.killed[f.id]; f.x = f.hx; f.y = f.hy; f.cool = 0; return true;
}

// faune : animaux paisibles qui se promènent et fuient le joueur
const FAUNA_KINDS = {
  deer: { walk: .8, run: 3.4, fear: 3.3, roam: 2.6, scale: 1.4 },
  fox: { walk: 1.0, run: 3.3, fear: 2.6, roam: 3.2, scale: 1.15 },
  hare: { walk: .7, run: 3.8, fear: 2.1, roam: 2.0, scale: 1 },
};
const FAUNA = [
  ['deer', 41.5, 27.5], ['deer', 44.5, 24.5], ['deer', 27.5, 39.5], ['deer', 24.5, 31.5],
  ['fox', 31.5, 30.5], ['fox', 19.5, 36.5], ['fox', 27.5, 19.5],
  ['hare', 30.5, 43.5], ['hare', 25.5, 40.5], ['hare', 31.5, 41.5], ['hare', 38.5, 21.5], ['hare', 45.5, 27.5], ['hare', 35.5, 30.5],
  ['deer', 54.5, 66.5], ['deer', 68.5, 57.5], ['fox', 64.5, 67.5], ['hare', 50.5, 54.5], ['hare', 66.5, 48.5], ['fox', 46.5, 57.5], ['hare', 72.5, 60.5],
  ['fox', 76.5, 91.5], ['hare', 88.5, 79.5], ['deer', 94.5, 90.5], ['hare', 66.5, 92.5],
].map(([sprite, x, y], i) => ({ sprite, x, y, hx: x, hy: y, tx: x, ty: y, anim: 'idle', t: Math.random() * 3, row: 2 + (i % 2), wait: rnd(0, 3), fleeing: 0 }));
function faceRow(vx, vy, row) {
  const sx = vx - vy, sy = (vx + vy) / 2;
  if (Math.abs(sx) < .01 && Math.abs(sy) < .01) return row;
  return Math.abs(sx) > Math.abs(sy) * 1.1 ? (sx < 0 ? 2 : 3) : (sy > 0 ? 0 : 1);
}
function updateFauna(dt) {
  for (const a of FAUNA) {
    const k = FAUNA_KINDS[a.sprite];
    const pd = Math.hypot(player.x - a.x, player.y - a.y);
    let vx = 0, vy = 0, spd = 0, anim = 'idle';
    if (pd < k.fear) a.fleeing = 1.6;
    if (a.fleeing > 0) {
      a.fleeing -= dt;
      vx = a.x - player.x; vy = a.y - player.y;
      // s'il est trop loin de chez lui, il fuit en biais vers son foyer
      if (Math.hypot(a.x - a.hx, a.y - a.hy) > 7) { vx += (a.hx - a.x) * .6; vy += (a.hy - a.y) * .6; }
      spd = k.run; anim = 'run';
      if (a.fleeing <= 0) { a.tx = a.x; a.ty = a.y; a.wait = rnd(1, 3); }
    } else {
      a.wait -= dt;
      if (a.wait <= 0) {
        const far = Math.hypot(a.x - a.hx, a.y - a.hy) > k.roam;
        a.tx = far ? a.hx + rnd(-1, 1) : a.hx + rnd(-k.roam, k.roam); a.ty = far ? a.hy + rnd(-1, 1) : a.hy + rnd(-k.roam, k.roam);
        a.wait = rnd(3, 7);
      }
      vx = a.tx - a.x; vy = a.ty - a.y;
      if (Math.hypot(vx, vy) > .12) { spd = k.walk; anim = 'walk'; }
    }
    const l = Math.hypot(vx, vy);
    if (spd && l > .01) {
      const ok = moveEnt(a, vx / l * spd * dt, vy / l * spd * dt);
      if (!ok) { a.tx = a.x; a.ty = a.y; if (a.fleeing > 0) { const ang = rnd(0, 6.28); moveEnt(a, Math.cos(ang) * spd * dt, Math.sin(ang) * spd * dt); } else anim = 'idle'; }
      a.row = faceRow(vx, vy, a.row);
    }
    if (a.anim !== anim) { a.anim = anim; a.t = 0; }
  }
}

// ------------------------------------------------------------------ chemin (A* avec tas binaire)
function nearestWalk(x, y) {
  if (walkTile(x, y)) return [x, y];
  for (let r = 1; r < 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (walkTile(x + dx, y + dy)) return [x + dx, y + dy];
  return null;
}
function findPath(sx, sy, tx, ty) {
  const goal = nearestWalk(tx, ty); if (!goal) return [];
  [tx, ty] = goal;
  if (sx === tx && sy === ty) return [[tx, ty]];
  const g = new Float32Array(N * N).fill(1e9), came = new Int32Array(N * N).fill(-1), closed = new Uint8Array(N * N);
  const hp = [], hi = [];
  const push = (f, i) => { hp.push(f); hi.push(i); let c = hp.length - 1; while (c) { const p = (c - 1) >> 1; if (hp[p] <= hp[c]) break; [hp[p], hp[c]] = [hp[c], hp[p]]; [hi[p], hi[c]] = [hi[c], hi[p]]; c = p; } };
  const pop = () => {
    const top = hi[0], lf = hp.pop(), li = hi.pop();
    if (hp.length) { hp[0] = lf; hi[0] = li; let c = 0; for (;;) { const l = 2 * c + 1, r = l + 1; let m = c; if (l < hp.length && hp[l] < hp[m]) m = l; if (r < hp.length && hp[r] < hp[m]) m = r; if (m === c) break; [hp[m], hp[c]] = [hp[c], hp[m]]; [hi[m], hi[c]] = [hi[c], hi[m]]; c = m; } }
    return top;
  };
  const h = (x, y) => { const dx = Math.abs(x - tx), dy = Math.abs(y - ty); return Math.max(dx, dy) + .414 * Math.min(dx, dy); };
  g[I(sx, sy)] = 0; push(0, I(sx, sy));
  let it = 0;
  while (hp.length && it++ < N * N * 8) {
    const ci = pop(), x = ci % N, y = (ci / N) | 0;
    if (x === tx && y === ty) break;
    if (closed[ci]) continue; closed[ci] = 1;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy;
      if (!walkTile(nx, ny)) continue;
      if (dx && dy && (!walkTile(x + dx, y) || !walkTile(x, y + dy))) continue;
      const ni = I(nx, ny), ng = g[ci] + (dx && dy ? 1.414 : 1);
      if (ng < g[ni]) { g[ni] = ng; came[ni] = ci; push(ng + h(nx, ny), ni); }
    }
  }
  if (came[I(tx, ty)] < 0) return [];
  const path = []; let c = I(tx, ty);
  while (c !== I(sx, sy) && c >= 0) { path.push([c % N, Math.floor(c / N)]); c = came[c]; }
  return path.reverse();
}

// ------------------------------------------------------------------ audio
// Bruitages enregistrés (assets/sfx, listés dans sfx.json) quand ils sont là ; sinon, sons synthétisés.
let AC = null, SOUND = true;
function ac() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } if (AC) loadSamples(AC); }
  if (AC && AC.state === 'suspended') AC.resume().catch(() => { });
  return AC;
}
const SAMPLE_FILES = {
  hit: ['impactPunch_heavy_000', 'impactPunch_heavy_001', 'impactPunch_heavy_002'],
  hurt: ['impactPunch_medium_000', 'impactPunch_medium_001', 'impactPunch_medium_002'],
  clang: ['impactMetal_heavy_000', 'impactMetal_heavy_001'],
  slash: ['knifeSlice', 'knifeSlice2'],
  coin: ['handleCoins', 'handleCoins2'],
  blip: ['click_002', 'click_003'],
  page: ['bookFlip1', 'bookFlip2'],
  step: ['footstep_grass_000', 'footstep_grass_001', 'footstep_grass_002', 'footstep_grass_003', 'footstep_grass_004'],
};
const SAMPLE_VOL = { hit: .5, hurt: .45, clang: .4, slash: .35, coin: .45, blip: .35, page: .3, step: .16 };
const SAMPLES = {};
function loadSamples(a) {
  fetch('assets/sfx/sfx.json').then(r => r.ok ? r.json() : null).then(have => {
    if (!Array.isArray(have)) return;
    for (const [k, files] of Object.entries(SAMPLE_FILES)) for (const n of files) {
      if (!have.includes(n)) continue;
      fetch(`assets/sfx/${n}.ogg`).then(r => r.arrayBuffer())
        .then(b => new Promise((ok, ko) => a.decodeAudioData(b, ok, ko)))
        .then(buf => { (SAMPLES[k] = SAMPLES[k] || []).push(buf); }).catch(() => { });
    }
  }).catch(() => { });
}
function sample(k) {
  const list = SAMPLES[k], a = SOUND && list && list.length && ac(); if (!a) return false;
  const s = a.createBufferSource(), g = a.createGain();
  s.buffer = list[Math.floor(Math.random() * list.length)]; s.playbackRate.value = .94 + Math.random() * .12;
  g.gain.value = SAMPLE_VOL[k] || .4;
  s.connect(g).connect(a.destination); s.start(); return true;
}
function tone(f, dur, type = 'square', vol = .06, slide = 0, delay = 0) {
  const a = SOUND && ac(); if (!a) return;
  const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.linearRampToValueAtTime(Math.max(30, f + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
}
function hiss(dur, vol = .15, freq = 1500, delay = 0) {
  const a = SOUND && ac(); if (!a) return;
  const t = a.currentTime + delay, len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
  s.connect(f).connect(g).connect(a.destination); s.start(t);
}
const SFX = {
  blip: () => tone(880, .05, 'square', .03),
  hit: () => { hiss(.12, .22, 1800); tone(140, .1, 'square', .05, -60); },
  slash: () => { hiss(.16, .2, 4000); },
  fire: () => { hiss(.4, .22, 700); tone(220, .35, 'sawtooth', .03, -150); },
  magic: () => [660, 990, 1320].forEach((f, i) => tone(f, .14, 'triangle', .05, 0, i * .05)),
  heal: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .2, 'sine', .07, 0, i * .07)),
  hurt: () => { tone(200, .18, 'square', .06, -90); hiss(.1, .12, 900); },
  lvl: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .16, 'square', .04, 0, i * .08)),
  win: () => [392, 523, 659, 784].forEach((f, i) => tone(f, .22, 'triangle', .07, 0, i * .11)),
  seal: () => { [1200, 900, 600, 300].forEach((f, i) => tone(f, .2, 'triangle', .06, 0, i * .07)); hiss(.5, .15, 2500, .2); },
  coin: () => { tone(988, .07, 'square', .04); tone(1319, .12, 'square', .04, 0, .07); },
};
const sfx = n => { try { if (sample(n)) return; SFX[n] && SFX[n](); } catch (e) { } };
// Musique : pistes enregistrées (assets/music, listées dans music.json) quand elles sont là ; sinon, musique synthétisée.
const MUSIC = { song: null, want: null, step: 0, next: 0, timer: 0, el: null, key: null };
const TRACKS = { title: 'heros_passing', map: 'Main_theme_prison_loopable', fort: 'Riot_theme', battle: 'Battle_theme_prison', boss: 'Prisoners_escape_theme', end: 'Alternative_theme_prison' };
const SYNTH_OF = { map: 'map', fort: 'map', battle: 'battle', boss: 'boss' };
const TRACK_VOL = .35;
let HAVE_TRACKS = null; // null tant que music.json n'a pas répondu
fetch('assets/music/music.json').then(r => r.ok ? r.json() : []).catch(() => []).then(l => {
  HAVE_TRACKS = Array.isArray(l) ? l : []; music(MUSIC.want, true);
});
function music(name, force) {
  if (name === MUSIC.want && !force) return;
  MUSIC.want = name;
  const file = name && SOUND && HAVE_TRACKS && HAVE_TRACKS.includes(TRACKS[name]) ? TRACKS[name] : null;
  if (file) { synth(null); playTrack(file); return; }
  fadeTrack();
  synth(SOUND && HAVE_TRACKS ? SYNTH_OF[name] || null : null);
}
function playTrack(file) {
  if (MUSIC.key === file && MUSIC.el) { if (MUSIC.el.paused) MUSIC.el.play().catch(() => { }); return; }
  fadeTrack();
  const el = new Audio(`assets/music/${file}.mp3`);
  el.loop = true; el.volume = 0; el.preload = 'auto';
  MUSIC.el = el; MUSIC.key = file;
  el.play().catch(() => { }); // refusé tant que le joueur n'a pas cliqué : on réessaie au premier geste
  ramp(el, TRACK_VOL, 1.2);
}
function fadeTrack() {
  const el = MUSIC.el; if (!el) return;
  MUSIC.el = null; MUSIC.key = null;
  ramp(el, 0, .8, () => { el.pause(); el.removeAttribute('src'); el.load(); });
}
function ramp(el, to, secs, done) {
  const from = el.volume, t0 = performance.now();
  const id = setInterval(() => {
    const k = Math.min(1, (performance.now() - t0) / (secs * 1000));
    el.volume = Math.max(0, Math.min(1, from + (to - from) * k));
    if (k >= 1) { clearInterval(id); if (done) done(); }
  }, 50);
}
const retryTrack = () => { if (SOUND && MUSIC.el && MUSIC.el.paused) MUSIC.el.play().catch(() => { }); };
addEventListener('pointerdown', retryTrack, true); addEventListener('keydown', retryTrack, true);
const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);
const SONGS = {
  map: { bpm: 92, chords: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]] },
  battle: { bpm: 152, chords: [[57, 60, 64], [57, 60, 64], [53, 57, 60], [55, 59, 62]] },
  boss: { bpm: 140, chords: [[50, 53, 57], [49, 53, 56], [46, 50, 53], [45, 49, 52]] },
};
function synth(name) {
  if (name === MUSIC.song && MUSIC.timer) return;
  MUSIC.song = name; MUSIC.step = 0;
  clearInterval(MUSIC.timer); MUSIC.timer = 0;
  if (!name) return;
  MUSIC.timer = setInterval(() => {
    const a = SOUND && AC; if (!a || a.state !== 'running') return;
    const s = SONGS[MUSIC.song]; if (!s) return;
    const spb = 60 / s.bpm / 2;
    if (MUSIC.next < a.currentTime) MUSIC.next = a.currentTime + .05;
    while (MUSIC.next < a.currentTime + .25) {
      const st = MUSIC.step, ch = s.chords[Math.floor(st / 8) % s.chords.length], d = MUSIC.next - a.currentTime;
      if (MUSIC.song === 'map') {
        tone(NOTE(ch[st % 3] + 12 + (st % 8 === 7 ? 7 : 0)), spb * 1.6, 'triangle', .018, 0, d);
        if (st % 8 === 0) tone(NOTE(ch[0] - 12), spb * 7, 'sine', .035, 0, d);
      } else {
        tone(NOTE(ch[0] - 12 + (st % 2 ? 12 : 0)), spb * .9, 'square', .016, 0, d);
        if (st % 4 === 2 || st % 8 === 7) tone(NOTE(ch[(st >> 1) % 3] + 12), spb * 1.2, 'triangle', .022, 0, d);
        if (st % 4 === 0) hiss(.05, .05, 6000, d);
      }
      MUSIC.step++; MUSIC.next += spb;
    }
  }, 60);
}

// ------------------------------------------------------------------ interface
let mode = 'load', scene = 'none';
const ui = { hud: $('hud'), prompt: $('prompt'), toast: $('toast'), dlg: $('dlg'), modal: $('modal'), mbox: $('mbox'), bar: $('skillbar'), touch: $('touch') };
const show = (el, on) => el.classList.toggle('hide', !on);
let toastT = 0;
function toast(msg) { ui.toast.textContent = msg; show(ui.toast, true); ui.toast.style.opacity = 1; toastT = 2.4; }
// grand ruban : nom de zone, ou boss (rouge) au début du combat
function banner(text, red) {
  const el = $('area'); el.textContent = text; el.className = 'ribbon' + (red ? ' red' : '');
  void el.offsetWidth; el.classList.add('show');
}
function pct(a, b) { return clamp(a / b * 100, 0, 100) + '%'; }
function hud() {
  if (!S) return;
  $('hudname').textContent = `${H().name} · Niv. ${S.lvl}`;
  $('hudhp').style.width = pct(S.hp, S.stats.hp); $('hudhpt').textContent = `PV ${S.hp}/${S.stats.hp}`;
  $('hudmp').style.width = pct(S.mp, S.stats.mp); $('hudmpt').textContent = `PM ${S.mp}/${S.stats.mp}`;
  const lo = XP_TABLE[S.lvl], hi = XP_TABLE[S.lvl + 1];
  $('hudxp').style.width = hi ? pct(S.xp - lo, hi - lo) : '100%'; $('hudxpt').textContent = hi ? `XP ${S.xp}/${hi} · ${S.gold} or` : `XP max · ${S.gold} or`;
  $('questt').textContent = objective();
  const pts = pointsLeft();
  $('bTal').textContent = pts ? `Talents (${pts})` : 'Talents'; $('bTal').classList.toggle('gold', pts > 0);
  $('hudst').style.width = pct(PC.stam, STAM_MAX);
}
// barre de techniques : touches 1 à 9, recharge visible, objets F / R / G
let barSig = '';
function skillBar() {
  if (!S || !ui.bar) return;
  const list = heroSkills().slice(1), it = S.items;
  const sig = S.hero + S.lvl + list.map(s => s.id).join() + [it.potion, it.ether, it.ember].join() + COARSE;
  if (sig !== barSig) {
    barSig = sig;
    const short = n => n.length > 12 ? n.split(' ').filter(w => w.length > 2).map(w => w.slice(0, 5)).slice(0, 2).join(' ') : n;
    ui.bar.innerHTML = list.map((s, i) => `<button class="sk" data-sk="${i}" title="${esc(s.name)} · ${s.cost} PM · ${esc(s.desc)}"><b>${i + 1}</b><span>${esc(short(s.name))}</span><em>${s.cost}</em><i></i></button>`).join('')
      + [['potion', 'F', 'Potion'], ['ether', 'R', 'Éther'], ['ember', 'G', 'Braise']].map(([k, key, n]) => `<button class="sk it" data-it="${k}" title="${esc(ITEMS[k].name)} · ${esc(itemDesc(k))}"><b>${key}</b><span>${n}</span><em>×${it[k] || 0}</em><i></i></button>`).join('');
  }
  const btns = ui.bar.children;
  list.forEach((s, i) => {
    const b = btns[i]; if (!b) return;
    const cd = PC.cds[s.id] || 0, lock = s.lvl > S.lvl;
    b.classList.toggle('off', lock || S.mp < s.cost); b.classList.toggle('lock', lock);
    b.lastChild.style.height = cd > 0 ? clamp(cd / skillCd(s) * 100, 0, 100) + '%' : '0';
  });
  for (let k = 0; k < 3; k++) { const b = btns[list.length + k]; if (b) { b.classList.toggle('off', !it[['potion', 'ether', 'ember'][k]]); b.lastChild.style.height = PC.potT > 0 ? clamp(PC.potT / 1.2 * 100, 0, 100) + '%' : '0'; } }
}
ui.bar.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || mode !== 'map') return;
  b.blur();
  if (b.dataset.sk) castSkill(heroSkills().slice(1)[+b.dataset.sk]); else useConsumable(b.dataset.it);
});
// boutons tactiles : frapper, technique, roulade, garde
ui.touch.addEventListener('pointerdown', e => {
  const b = e.target.closest('button'); if (!b || mode !== 'map') return;
  e.preventDefault(); ac();
  const k = b.dataset.t;
  if (k === 'atk') heroBasic(); else if (k === 'sk') castSkill(heroSkills().slice(1)[0]); else if (k === 'roll') heroRoll(); else if (k === 'pot') useConsumable('potion');
  else if (k === 'block') { keys.add('block'); const up = () => { keys.delete('block'); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); }; addEventListener('pointerup', up); addEventListener('pointercancel', up); }
});
const SCOURGES = ['ignavar', 'morgwen', 'grondar'];
function objective() {
  const f = S.flags;
  let o;
  if (!f.metYsolde) o = 'Parle à Ysolde, près du puits de Brumeval.';
  else if (!f.key) o = 'Obtiens la clé de rune de Grizzle, au camp gobelin (ouest de la forêt).';
  else if (!f.barrierOpen) o = 'Brise le sceau qui bloque le pont, au nord de la forêt.';
  else if (!f.captainDone) o = "Traverse les Ruines d'Azur.";
  else if (!f.bossDone) o = 'Affronte Malkar devant son antre, tout au nord.';
  else if (!f.scourge) o = 'Le monde s\'ouvre : rejoins Valbrune, au sud-est, et parle à Sire Aubrac.';
  else if (f.scourge === 'done') o = 'Brumeval et Valbrune sont en paix. Le monde est à toi.';
  else o = '';
  if (f.scourge === 'given') {
    const n = SCOURGES.filter(b => S.defeated.includes(b)).length;
    const where = { ignavar: 'Ignavar (est)', morgwen: 'Morgwen (sud-ouest)', grondar: 'Grondar (sud-est)' };
    o += (o ? ' · ' : '') + (n === 3 ? 'Les Trois Fléaux sont tombés : retourne voir Sire Aubrac.' : `Les Trois Fléaux ${n}/3 : ${SCOURGES.filter(b => !S.defeated.includes(b)).map(b => where[b]).join(', ')}`);
  }
  if (f.mush === 'given') o += ` · Bonus : pré aux champignons ${['m1', 'm2'].filter(i => S.defeated.includes(i)).length}/2`;
  if (f.orcQuest === 'given') o += f.orcFate ? ' · Bonus : retourne voir Bors' : ' · Bonus : le fort de Gorrak (nord-est)';
  if (!f.bossDone && !f.scourge && !f.ws_valbrune && S.lvl >= 5) o += ' · Exploration : Valbrune, au sud-est';
  return o;
}
// --- dialogues
const SPK = { ysolde: ['Ysolde', 'mage'], bors: ['Capitaine Bors', 'guard'], tobin: ['Tobin le colporteur', 'merchant'], grizzle: ['Grizzle', 'goblin'],
  captain: ['Capitaine des Os', 'skel'], malkar: ['Malkar', 'wiz'], gorrak: ['Gorrak le Rouge', 'berserk'], narr: ['', null],
  aubrac: ['Sire Aubrac', 'knight3'], hilda: ['Hilda la marchande', 'merchant'], oswine: ['Oswine la tisseuse', 'mage'], ilka: ['Ilka la nomade', 'guard'],
  ignavar: ['Ignavar', 'dragon'], morgwen: ['Morgwen', 'medusa'], grondar: ['Grondar', 'trollking'] };
let DLG = null;
function talk(lines) {
  return new Promise(res => {
    DLG = { lines, i: 0, res, full: false, shown: 0, prev: mode };
    mode = 'dialog'; show(ui.dlg, true); show(ui.prompt, false);
    sample('page');
    dlgLine();
  });
}
function dlgLine() {
  const L = DLG.lines[DLG.i];
  const [who, text, choices] = L;
  const sp = who === 'me' ? [H().name, H().sprite] : SPK[who] || ['', null];
  $('dwho').textContent = sp[0];
  ui.dlg.classList.toggle('noport', !sp[1]);
  if (sp[1]) drawPortrait($('dport'), sp[1]);
  DLG.text = text; DLG.shown = 0; DLG.full = false; DLG.choices = choices;
  $('dtxt').textContent = ''; $('dch').innerHTML = '';
  $('dtxt').style.fontStyle = who === 'narr' ? 'italic' : 'normal';
}
function dlgShowChoices() {
  const c = DLG.choices;
  if (!c) { $('dch').innerHTML = '<span class="more">▼</span>'; return; }
  $('dch').innerHTML = c.map((x, i) => `<button class="btn" data-v="${i}">${i + 1}. ${esc(x[0])}</button>`).join('');
  const b = $('dch').querySelector('button'); if (b) b.focus({ preventScroll: true });
}
function dlgAdvance() {
  if (!DLG) return;
  if (!DLG.full) { DLG.shown = DLG.text.length; DLG.full = true; $('dtxt').textContent = DLG.text; dlgShowChoices(); return; }
  if (DLG.choices) return;
  dlgNext(undefined);
}
function dlgNext(val) {
  sfx('blip');
  DLG.i++;
  if (DLG.i >= DLG.lines.length || val !== undefined) {
    const d = DLG; DLG = null; show(ui.dlg, false);
    mode = d.prev === 'dialog' ? 'map' : d.prev;
    d.res(val);
  } else dlgLine();
}
$('dch').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !DLG) return; e.stopPropagation(); dlgNext(DLG.choices[+b.dataset.v][1]); });
ui.dlg.addEventListener('click', () => dlgAdvance());
function updateDialog(dt) {
  if (!DLG || DLG.full) return;
  DLG.shown = Math.min(DLG.text.length, DLG.shown + dt * 55);
  $('dtxt').textContent = DLG.text.slice(0, Math.floor(DLG.shown));
  if (DLG.shown >= DLG.text.length) { DLG.full = true; $('dtxt').textContent = DLG.text; dlgShowChoices(); }
}

// --- fenêtres
function modal(html, onClick, cls) {
  ui.mbox.className = 'px' + (cls ? ' ' + cls : '');
  ui.mbox.innerHTML = html; show(ui.modal, true); show(ui.prompt, false);
  const prev = mode === 'modal' ? 'map' : mode; mode = 'modal';
  return new Promise(res => {
    const close = v => { show(ui.modal, false); ui.mbox.onclick = null; mode = prev; res(v); };
    ui.mbox.onclick = e => { const b = e.target.closest('[data-close]'); if (b) return close(b.dataset.close); if (onClick) onClick(e); };
    const f = ui.mbox.querySelector('button:not([disabled])'); if (f) f.focus({ preventScroll: true });
  });
}
let bagSel = null;
function statRows() {
  const st = S.stats, rows = [['PV', `${S.hp} / ${st.hp}`], ['PM', `${S.mp} / ${st.mp}`], ['Force', st.atk], ['Magie', st.mag], ['Défense', st.def], ['Critique', (8 + st.crit) + ' %']];
  for (const k of ['critd', 'leech', 'regen', 'gold', 'mf', 'thorns', 'burn']) if (st[k]) rows.push([STAT_FR[k], '+' + st[k] + (k === 'regen' ? '' : ' %')]);
  return `<div class="stgrid">${rows.map(([a, b]) => `<span>${esc(a)}</span><b>${esc(b)}</b>`).join('')}</div>`;
}
function bagHtml() {
  const items = Object.entries(S.items).filter(([, n]) => n > 0);
  const sel = itemOf(bagSel);
  const spare = S.inv.filter(i => !isEquipped(i)).sort((a, b) => RAR_ORDER.indexOf(b.rar) - RAR_ORDER.indexOf(a.rar) || b.ilvl - a.ilvl);
  const pts = pointsLeft();
  return `<h2>Sac de ${esc(H().name)}</h2><p class="mute">${esc(H().title)} · Niveau ${S.lvl} · ${S.gold} or${pts ? ` · <b style="color:var(--gold)">${pts} point${pts > 1 ? 's' : ''} de talent (T)</b>` : ''}</p>
  ${statRows()}
  <h3>Équipé</h3><div class="eqgrid">${Object.entries(SLOTS).map(([sl, lab]) => { const it = itemOf(S.equip[sl]); return `<button class="btn slot${it && it.uid === bagSel ? ' on' : ''}" ${it ? `data-sel="${it.uid}"` : 'disabled'}>${it ? itemIcon(it) : '<span class="gi empty"></span>'}<span><small class="mute">${lab}</small><br><b style="color:${it ? rarCol(it) : 'inherit'}">${it ? esc(it.name) : '—'}</b></span></button>`; }).join('')}</div>
  ${sel ? `<div class="detail">${itemCard(sel)}${compareHtml(sel)}<div class="row">${clsOk(sel) ? `<button class="btn gold" data-eq="${sel.uid}">${isEquipped(sel) ? 'Retirer' : 'Équiper'}</button>` : ''}<button class="btn" data-drop="${sel.uid}">Jeter</button></div></div>` : ''}
  <h3>Sac <small class="mute">${spare.length}/${BAG_MAX} · touche une pièce pour la comparer</small></h3>
  ${spare.length ? `<div class="inv">${spare.map(it => `<button class="icb${it.uid === bagSel ? ' on' : ''}" data-sel="${it.uid}" title="${esc(it.name)}" aria-label="${esc(it.name)}">${itemIcon(it)}${clsOk(it) ? (compareUp(it) ? '<i class="up">▲</i>' : '') : '<i class="x">✕</i>'}</button>`).join('')}</div>` : '<p class="mute">Aucune pièce de rechange. Les coffres et les ennemis en laissent tomber.</p>'}
  <h3>Objets</h3><div class="grid">${items.length ? items.map(([k, n]) => `<button class="btn" data-use="${k}" ${k === 'ember' ? 'disabled' : ''}>${esc(ITEMS[k].name)} ×${n} <span class="cost">${k === 'ember' ? 'combat' : 'Utiliser'}</span><br><small>${esc(itemDesc(k))}</small></button>`).join('') : '<p class="mute">Aucun objet.</p>'}</div>
  <h3>Compétences</h3><div class="grid">${heroSkills().map(s => `<div>${s.lvl <= S.lvl ? '' : '🔒 '}<b>${esc(s.name)}</b> <span class="cost">${s.cost ? s.cost + ' PM' : ''}</span><br><small>${s.lvl <= S.lvl ? esc(s.desc) : 'Niveau ' + s.lvl}</small></div>`).join('')}</div>
  <div class="row"><button class="btn" data-close="title">Écran titre</button><button class="btn gold" data-close="ok">Fermer</button></div>`;
}
// la pièce ferait-elle mieux que celle portée ? (somme grossière des stats principales)
function compareUp(it) {
  const cur = itemOf(S.equip[it.slot]); if (!cur) return true;
  const score = b => (b.atk || 0) * (S.hero === 'knight' ? 3 : .5) + (b.mag || 0) * (S.hero === 'knight' ? .5 : 3) + (b.def || 0) * 2 + (b.hp || 0) * .3 + (b.mp || 0) * .3
    + (b.crit || 0) * 2 + (b.critd || 0) * .4 + (b.leech || 0) * 2 + (b.regen || 0) * 3 + (b.thorns || 0) * .4 + (b.burn || 0) * (S.hero === 'fire' ? .5 : .1);
  return score(it.bonus) > score(cur.bonus) * 1.05;
}
async function openBag() {
  if (mode !== 'map') return;
  const r = await modal(bagHtml(), e => {
    const s = e.target.closest('[data-sel]');
    if (s) { bagSel = +s.dataset.sel === bagSel ? null : +s.dataset.sel; sfx('blip'); ui.mbox.innerHTML = bagHtml(); return; }
    const g = e.target.closest('[data-eq]');
    if (g) { equipItem(+g.dataset.eq); save(); ui.mbox.innerHTML = bagHtml(); return; }
    const d = e.target.closest('[data-drop]');
    if (d) { dropItem(+d.dataset.drop); bagSel = null; sfx('blip'); hud(); save(); ui.mbox.innerHTML = bagHtml(); return; }
    const b = e.target.closest('[data-use]'); if (!b) return;
    useItemOutside(b.dataset.use); ui.mbox.innerHTML = bagHtml();
  }, 'wide');
  bagSel = null;
  if (r === 'title') { save(); toTitle(); }
}
function useItemOutside(k) {
  if (!S.items[k]) return;
  if (k === 'potion') { if (S.hp >= S.stats.hp) return toast('PV déjà au maximum.'); S.hp = Math.min(S.stats.hp, S.hp + potionHeal()); }
  else if (k === 'ether') { if (S.mp >= S.stats.mp) return toast('PM déjà au maximum.'); S.mp = Math.min(S.stats.mp, S.mp + 30); }
  else return;
  S.items[k]--; sfx('heal'); hud();
}
// les potions suivent la progression : 60 PV, plus 6 % des PV max
const potionHeal = () => 60 + Math.round(S.stats.hp * .06);
const emberDmg = () => 45 + S.lvl * 4;
const itemDesc = k => k === 'potion' ? `Rend ${potionHeal()} PV.` : k === 'ember' ? `Inflige ${emberDmg()} dégâts à tous les ennemis.` : ITEMS[k].desc;

// --- boutiques : Tobin (Brumeval), Hilda (Valbrune), Ilka (camp nomade)
const SHOPS = { tobin: 'Étal de Tobin', hilda: 'Comptoir de Hilda', ilka: "Réserves d'Ilka" };
function stock() {
  if (!S.shop || S.shop.lvl !== S.lvl) {
    const il = Math.max(7, S.lvl);
    S.shop = { lvl: S.lvl, items: Array.from({ length: 6 }, (_, i) => genItem(il + (i % 3 === 0 ? 1 : 0), { min: i < 2 ? 'rare' : 'magic', mf: -(S.stats.mf || 0) })) };
  }
  return S.shop.items;
}
const stockPrice = it => sellValue(it) * 4;
function shopHtml(k) {
  const disc = k === 'tobin' ? S.flags.discount || 0 : 0;
  const spare = S.inv.filter(i => !isEquipped(i)), commons = spare.filter(i => i.rar === 'common');
  let gear = '';
  if (k === 'tobin') {
    const list = Object.entries(EQUIP).filter(([, e]) => e.price && (!e.cls || e.cls.includes(S.hero)));
    gear = list.map(([id, e]) => {
      const p = Math.round(e.price * (1 - disc)), own = S.inv.some(i => i.fixed === id);
      return `<button class="btn gearb" data-gear="${id}" ${own || S.gold < p ? 'disabled' : ''}>${gearIcon(id)}<span>${esc(e.name)} <span class="cost" style="color:var(--gold)">${own ? 'possédé' : p + ' or'}</span><br><small>${SLOTS[e.slot]} · ${esc(bonusText(e.bonus))}</small></span></button>`;
    }).join('');
  } else if (k === 'hilda') {
    gear = stock().map((it, i) => it ? `<button class="btn gearb" data-stock="${i}" ${S.gold < stockPrice(it) ? 'disabled' : ''}>${itemIcon(it)}<span><b style="color:${rarCol(it)}">${esc(it.name)}</b> <span class="cost" style="color:var(--gold)">${stockPrice(it)} or</span><br><small>${SLOTS[it.slot]} · niv. ${it.ilvl} · ${esc(bonusText(it.bonus))}</small></span></button>` : '').join('') || '<p class="mute">Hilda attend un nouvel arrivage (reviens au niveau suivant).</p>';
  }
  return `<h2>${SHOPS[k]}</h2><p class="mute">Ta bourse : <b style="color:var(--gold)">${S.gold} or</b>${disc ? ` · remise ${Math.round(disc * 100)} %` : ''}</p>
  <h3>Consommables</h3><div class="grid">${Object.entries(ITEMS).map(([id, it]) => { const p = Math.round(it.price * (1 - disc)); return `<button class="btn" data-buy="${id}" ${S.gold < p ? 'disabled' : ''}>${esc(it.name)} <span class="cost" style="color:var(--gold)">${p} or</span><br><small>${esc(itemDesc(id))} · tu en as ${S.items[id] || 0}</small></button>`; }).join('')}</div>
  ${gear ? `<h3>Équipement</h3><div class="grid">${gear}</div>` : ''}
  ${spare.length ? `<h3>Revendre <small class="mute">les pièces de ton sac</small></h3>${commons.length > 1 ? `<div class="row"><button class="btn" data-sellall="1">Vendre les ${commons.length} pièces communes (+${commons.reduce((a, i) => a + sellValue(i), 0)} or)</button></div>` : ''}
    <div class="grid">${spare.map(it => `<button class="btn gearb" data-sell="${it.uid}">${itemIcon(it)}<span><b style="color:${rarCol(it)}">${esc(it.name)}</b> <span class="cost" style="color:var(--gold)">+${sellValue(it)} or</span><br><small>${clsOk(it) ? esc(bonusText(it.bonus)) : 'Pas pour ta classe'}</small></span></button>`).join('')}</div>` : ''}
  <div class="row"><button class="btn gold" data-close="ok">Fermer</button></div>`;
}
function openShop(k = 'tobin') {
  const disc = () => k === 'tobin' ? S.flags.discount || 0 : 0;
  const redraw = () => { hud(); save(); ui.mbox.innerHTML = shopHtml(k); };
  return modal(shopHtml(k), e => {
    const sa = e.target.closest('[data-sellall]');
    if (sa) { for (const it of S.inv.filter(i => !isEquipped(i) && i.rar === 'common')) { S.gold += sellValue(it); dropItem(it.uid); } sfx('coin'); return redraw(); }
    const sb = e.target.closest('[data-sell]');
    if (sb) { const it = itemOf(+sb.dataset.sell); if (!it || isEquipped(it)) return; S.gold += sellValue(it); dropItem(it.uid); sfx('coin'); return redraw(); }
    const st = e.target.closest('[data-stock]');
    if (st) {
      const i = +st.dataset.stock, it = stock()[i]; if (!it || S.gold < stockPrice(it)) return;
      if (bagCount() >= BAG_MAX) return toast('Ton sac est plein.');
      S.gold -= stockPrice(it); S.shop.items[i] = null; addItem({ ...it }); sfx('coin'); toast(it.name + ' acheté'); return redraw();
    }
    const gb = e.target.closest('[data-gear]');
    if (gb) {
      const id = gb.dataset.gear, p = Math.round(EQUIP[id].price * (1 - disc()));
      if (S.gold < p || S.inv.some(i => i.fixed === id)) return;
      if (bagCount() >= BAG_MAX) return toast('Ton sac est plein.');
      S.gold -= p; giveGear(id, true); sfx('coin'); toast(EQUIP[id].name + ' acheté'); return redraw();
    }
    const b = e.target.closest('[data-buy]'); if (!b) return;
    const id = b.dataset.buy, p = Math.round(ITEMS[id].price * (1 - disc()));
    if (S.gold < p) return;
    S.gold -= p; S.items[id] = (S.items[id] || 0) + 1; sfx('coin'); redraw();
  }, 'wide');
}

// --- talents
const HERO_IDX = { knight: 0, fire: 1, wand: 2 };
function talentsHtml() {
  const tree = TREE(), pts = pointsLeft(), ci = HERO_IDX[S.hero];
  return `<h2>Talents de ${esc(H().name)}</h2><p class="mute">Points disponibles : <b style="color:var(--gold)">${pts}</b> · un point par niveau à partir du niveau 2. Chaque palier s'ouvre après 2 points de plus dans sa branche.</p>
  <div class="tree">${tree.map((b, bi) => `<div class="br"><h3 style="color:${b.color}">${esc(b.name)} <small class="mute">${spentIn(bi)} pt${spentIn(bi) > 1 ? 's' : ''}</small></h3>${b.nodes.map((n, ti) => {
    const r = tRank(n.id), open = tierOpen(bi, ti), can = pts > 0 && open && r < n.max;
    return `<button class="btn tal${r ? ' has' : ''}${open ? '' : ' lock'}${can ? ' can' : ''}" data-b="${bi}" data-t="${ti}" ${can ? '' : 'aria-disabled="true"'}>
      <span class="ti" style="background-position:-${(ci * 15 + bi * 5 + ti) * 32}px 0"></span>
      <span><b>${esc(n.name)}</b> <span class="cost">${r}/${n.max}</span><br><small>${esc(talentDesc(n, r))}</small>${open ? '' : `<br><small class="mute">Requiert ${ti * 2} points en ${esc(b.name)}</small>`}</span></button>`;
  }).join('')}</div>`).join('')}</div>
  <div class="row"><button class="btn gold" data-close="ok">Fermer</button></div>`;
}
async function openTalents() {
  if (mode !== 'map') return;
  await modal(talentsHtml(), e => {
    const b = e.target.closest('[data-b]'); if (!b) return;
    if (learn(+b.dataset.b, +b.dataset.t)) { const n = TREE()[+b.dataset.b].nodes[+b.dataset.t]; toast(n.name + (n.skill ? ' : nouvelle technique !' : ' appris')); ui.mbox.innerHTML = talentsHtml(); }
  }, 'wide');
}

// --- carte du monde : parchemin peint, encre et icônes, façon carte de campagne
const WM = { s: 5, ox: 40, oy: 46, base: null, comp: null, dirty: true, hover: null };
WM.w = 2 * N * WM.s + WM.ox * 2; WM.h = N * WM.s + WM.oy * 2;
const PARCH = new Image(); PARCH.onload = () => { WM.base = null; WM.dirty = true; miniDirty = true; }; PARCH.src = 'assets/map/parchment.jpg';
const INK = '#2b2118';
const wmPt = (u, v) => mapPt(u, v, WM.s, WM.ox, WM.oy);
const MAP_LABELS = [['Brumeval', VILLAGE[0], VILLAGE[1] + 4, 1], ['Valbrune', TOWN[0] + 1, TOWN[1] + 5.5, 1], ['Terres de Cendre', 84, 24, 2], ['Marais de Morteaux', 24, 84, 2], ['Pics de Givre', 88, 86, 2],
  ['Plaines de Valbrune', 80, 46, 2], ['Bois Murmurant', 28, 30, 2], ['Fort de Gorrak', FORT[0], FORT[1] + 3.2, 0], ['Camp gobelin', CAMP[0], CAMP[1] + 3, 0], ["Ruines d'Azur", 20, 21.5, 0],
  ['Antre de Malkar', 6.5, 9.8, 0], ["Nid d'Ignavar", NEST[0], NEST[1] + 3.5, 0], ['Jardin de Morgwen', GORGON[0], GORGON[1] + 3.5, 0], ['Trône de Grondar', THRONE[0], THRONE[1] + 3.5, 0], ['Camp nomade', NOMAD[0], NOMAD[1] + 2.8, 0]];
const LANDMARKS = [['houses', VILLAGE[0] - .5, VILLAGE[1] - .5, 30], ['church', VILLAGE[0] + 1.8, VILLAGE[1] - 1.5, 34], ['castle', TOWN[0], TOWN[1], 46], ['fence', FORT[0], FORT[1], 34], ['flag', FORT[0] + .6, FORT[1] - .8, 26],
  ['houseViking', CAMP[0], CAMP[1], 26], ['runis', 20, 19, 30], ['graveyard', 6.5, 6.5, 34], ['rocksTall', NEST[0], NEST[1], 36], ['runis', GORGON[0], GORGON[1], 32], ['rocksTall', THRONE[0], THRONE[1], 34], ['flag', THRONE[0] + .8, THRONE[1] - 1, 22], ['houseViking', NOMAD[0], NOMAD[1], 24]];
const TILE_INK = { 1: [154, 168, 106], 2: [176, 146, 96], 3: [111, 151, 160], 4: [150, 120, 84], 5: [140, 100, 60], 6: [140, 160, 120], 7: [138, 118, 104], 8: [124, 134, 92], 9: [233, 230, 220], 10: [200, 100, 58] };
const BIO_TINT = [[0, -6, -10], [18, 10, -6], [10, 4, -8], [-6, -12, -14], [-10, -2, -14], [0, 0, 0]];
const TREE_KIND = n => /pine|snowtree/.test(n) ? 'pine' : /burned|broken/.test(n) ? 'dead' : /^(tree|moss|autumn|fruit|flower|oval|palm|fern)/.test(n) ? 'tree' : /rock|orock|wrock/.test(n) ? 'rock' : null;
function inkTree(g, x, y, kind, bio) {
  g.lineWidth = 1; g.strokeStyle = INK;
  if (kind === 'pine') {
    g.fillStyle = bio === B_SNOW ? '#8aa092' : '#5d7a4c';
    g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 4, y); g.lineTo(x - 4, y); g.closePath(); g.fill(); g.stroke();
    if (bio === B_SNOW) { g.fillStyle = '#f4f1e8'; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 1.8, y - 5); g.lineTo(x - 1.8, y - 5); g.closePath(); g.fill(); }
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 2); g.stroke();
  } else if (kind === 'dead') {
    g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x, y - 7); g.moveTo(x, y - 4); g.lineTo(x - 3, y - 7); g.moveTo(x, y - 3); g.lineTo(x + 3, y - 6); g.stroke();
  } else {
    g.fillStyle = bio === B_SWAMP ? '#63703f' : bio === B_PLAINS ? '#7f9452' : '#62824a';
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 2.5); g.stroke();
    g.beginPath(); g.arc(x, y - 3.5, 3.6, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,250,220,.35)'; g.beginPath(); g.arc(x - 1.2, y - 4.6, 1.2, 0, 7); g.fill();
  }
}
function inkIcon(g, n, u, v, h) {
  const im = IMG['map/' + n]; if (!im) return;
  h *= 1.45; const p = wmPt(u, v), w = im.width * h / im.height;
  g.drawImage(im, Math.round(p.x - w / 2), Math.round(p.y - h * .8), w, h);
}
// fond peint, construit une seule fois
function buildWorldMap() {
  const c = document.createElement('canvas'); c.width = WM.w; c.height = WM.h;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = true;
  if (PARCH.complete && PARCH.naturalWidth) g.drawImage(PARCH, 0, 0, WM.w, WM.h); else { g.fillStyle = '#e3d1a6'; g.fillRect(0, 0, WM.w, WM.h); }
  // couleurs des cases (lavis) et masque des terres
  const tc = document.createElement('canvas'); tc.width = tc.height = N;
  const mk = document.createElement('canvas'); mk.width = mk.height = N;
  const tg = tc.getContext('2d'), mg = mk.getContext('2d'), td = tg.createImageData(N, N), md = mg.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = I(x, y), t = T[i], o = i * 4; if (!t) continue;
    let col = TILE_INK[t] || [150, 150, 120];
    if (BIO[i] === B_SNOW && t === 3) col = [176, 200, 214];
    const bt = t === 3 || t === 10 ? [0, 0, 0] : BIO_TINT[BIO[i]], nz = (hash(x, y, 9) - .5) * 14;
    td.data[o] = clamp(col[0] + bt[0] + nz, 0, 255); td.data[o + 1] = clamp(col[1] + bt[1] + nz, 0, 255); td.data[o + 2] = clamp(col[2] + bt[2] + nz, 0, 255); td.data[o + 3] = 255;
    md.data[o] = 43; md.data[o + 1] = 33; md.data[o + 2] = 24; md.data[o + 3] = 255;
  }
  tg.putImageData(td, 0, 0); mg.putImageData(md, 0, 0);
  const iso2 = () => g.setTransform(WM.s, WM.s / 2, -WM.s, WM.s / 2, WM.ox + N * WM.s, WM.oy);
  // contour à l'encre : le masque sombre décalé tout autour, puis les terres par-dessus
  g.save(); g.globalAlpha = .85;
  for (const [dx, dy] of [[-2, 0], [2, 0], [0, -1.5], [0, 1.5], [-1.4, -1], [1.4, 1], [-1.4, 1], [1.4, -1]]) { g.setTransform(WM.s, WM.s / 2, -WM.s, WM.s / 2, WM.ox + N * WM.s + dx, WM.oy + dy); g.drawImage(mk, 0, 0); }
  g.restore();
  g.save(); iso2(); g.globalAlpha = .82; g.drawImage(tc, 0, 0); g.restore();
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .3; if (PARCH.naturalWidth) g.drawImage(PARCH, 0, 0, WM.w, WM.h); g.restore();
  // routes en pointillés
  g.save(); g.setLineDash([5, 4]); g.lineCap = 'round'; g.strokeStyle = 'rgba(92,62,34,.85)'; g.lineWidth = 1.6;
  for (const r of ROUTES) { g.beginPath(); r.forEach(([u, v], i) => { const p = wmPt(u, v); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }); g.stroke(); }
  g.restore();
  // forêts, rochers et montagnes à l'encre (espacés pour rester lisibles)
  const used = [];
  const free = (x, y, r) => { for (const [a, b] of used) if (Math.abs(a - x) < r && Math.abs(b - y) < r * .7) return false; used.push([x, y]); return true; };
  for (const [n, u, v, h] of LANDMARKS) { const p = wmPt(u, v); used.push([p.x, p.y], [p.x - 12, p.y], [p.x + 12, p.y], [p.x, p.y - 12]); }
  const objs = OBJ.filter(o => !o.decal).sort((a, b) => a.depth - b.depth);
  for (const o of objs) {
    const k = TREE_KIND(o.n); if (!k) continue;
    const p = wmPt(o.u, o.v), b = BIO[I(o.tx, o.ty)];
    if (k === 'rock') { if (b === B_SNOW || b === B_ASH) { if (free(p.x, p.y, 18)) inkIcon(g, b === B_SNOW && hash(o.tx, o.ty) < .5 ? 'rocksMountain' : 'rocks', o.u, o.v, b === B_SNOW ? 20 : 14); } continue; }
    if (free(p.x, p.y, 7)) inkTree(g, p.x, p.y, b === B_SNOW && k === 'tree' ? 'pine' : b === B_ASH ? 'dead' : k, b);
  }
  // chaînes de montagnes au bord des Pics de Givre et des Terres de Cendre
  for (let y = 2; y < N - 2; y += 2) for (let x = 2; x < N - 2; x += 2) {
    const b = BIO[I(x, y)]; if (b !== B_SNOW && b !== B_ASH) continue;
    const edge = Math.min(x, y, N - 1 - x, N - 1 - y);
    if (edge > 6 || !T[I(x, y)] || hash(x, y, 3) > .55) continue;
    const p = wmPt(x + .5, y + .5); if (free(p.x, p.y, 16)) inkIcon(g, b === B_SNOW ? 'rocksMountain' : 'rocksTall', x + .5, y + .5, b === B_SNOW ? 24 : 20);
  }
  for (const [n, u, v, h] of LANDMARKS) inkIcon(g, n, u, v, h);
  // rose des vents et cartouche
  const cp = IMG['map/compass']; if (cp) g.drawImage(cp, WM.w - 132, WM.h - 132, 96, 96);
  g.font = '28px "IM Fell English SC", Georgia, serif'; g.textAlign = 'left';
  g.fillStyle = 'rgba(43,33,24,.85)'; g.fillText('Royaume de Brumeval', 30, 42);
  g.strokeStyle = 'rgba(43,33,24,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(30, 50); g.lineTo(290, 50); g.stroke();
  // bord assombri du parchemin
  const vg = g.createRadialGradient(WM.w / 2, WM.h / 2, WM.h * .4, WM.w / 2, WM.h / 2, WM.w * .62); vg.addColorStop(0, 'rgba(60,35,10,0)'); vg.addColorStop(1, 'rgba(60,35,10,.35)');
  g.fillStyle = vg; g.fillRect(0, 0, WM.w, WM.h);
  WM.base = c; WM.dirty = true;
}
// brouillard : le parchemin vierge recouvre ce qui n'a pas été exploré
function worldMapComp() {
  if (!WM.base) buildWorldMap();
  if (!WM.dirty && WM.comp) return WM.comp;
  WM.dirty = false;
  const c = WM.comp || document.createElement('canvas'); c.width = WM.w; c.height = WM.h; WM.comp = c;
  const g = c.getContext('2d'); g.drawImage(WM.base, 0, 0);
  const fm = document.createElement('canvas'); fm.width = fm.height = NF;
  const fg = fm.getContext('2d'), fd = fg.createImageData(NF, NF);
  for (let i = 0; i < NF * NF; i++) if (!SEEN[i]) fd.data[i * 4 + 3] = 255;
  fg.putImageData(fd, 0, 0);
  const fog = document.createElement('canvas'); fog.width = WM.w; fog.height = WM.h;
  const og = fog.getContext('2d'); og.imageSmoothingEnabled = true;
  og.save(); og.filter = 'blur(7px)'; const k = WM.s * FOGC;
  og.setTransform(k, k / 2, -k, k / 2, WM.ox + N * WM.s, WM.oy); og.drawImage(fm, 0, 0); og.restore();
  og.globalCompositeOperation = 'source-in';
  if (PARCH.naturalWidth) og.drawImage(PARCH, 0, 0, WM.w, WM.h); else { og.fillStyle = '#e3d1a6'; og.fillRect(0, 0, WM.w, WM.h); }
  og.globalCompositeOperation = 'source-atop'; og.fillStyle = 'rgba(120,90,50,.08)'; og.fillRect(0, 0, WM.w, WM.h);
  g.drawImage(fog, 0, 0);
  return c;
}
// marqueurs vivants : pierres, fléaux, coffres, bandes ennemies, le héros
function drawMarkers(g, s, ox, oy, big) {
  const P = (u, v) => mapPt(u, v, s, ox, oy), k = s / WM.s, U = big ? WM.ui || 1 : 1;
  g.save(); g.textAlign = 'center';
  if (big) for (const [t, u, v, sz] of MAP_LABELS) if (seenAt(u, v)) {
    const p = P(u, v);
    g.font = `${Math.round([13, 19, 22][sz] * U)}px "IM Fell English SC", Georgia, serif`;
    g.lineWidth = 3 * U; g.strokeStyle = 'rgba(236,222,186,.8)'; g.strokeText(t, p.x, p.y); g.fillStyle = sz === 2 ? 'rgba(70,40,20,.85)' : INK; g.fillText(t, p.x, p.y);
  }
  for (const w of WAYSTONES) {
    if (!seenAt(w.x, w.y)) continue;
    const p = P(w.x + .5, w.y + .5), on = S.flags['ws_' + w.id], r = big ? 6 * U : Math.max(3, 6 * k);
    g.fillStyle = on ? '#3f8fb8' : '#8f8a7a'; g.strokeStyle = INK; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(p.x, p.y - r); g.lineTo(p.x + r * .7, p.y); g.lineTo(p.x, p.y + r); g.lineTo(p.x - r * .7, p.y); g.closePath(); g.fill(); g.stroke();
  }
  for (const f of MAPFOES) {
    if (!seenAt(f.hx, f.hy)) continue;
    const dead = S.defeated.includes(f.id), p = P(f.hx, f.hy);
    if (f.fixed) {
      const r = big ? 7 * U : Math.max(3.5, 7 * k);
      g.strokeStyle = dead ? '#6f6a5a' : '#8c1d18'; g.lineWidth = big ? 2.2 * U : 1.5;
      g.beginPath(); g.moveTo(p.x - r, p.y - r); g.lineTo(p.x + r, p.y + r); g.moveTo(p.x + r, p.y - r); g.lineTo(p.x - r, p.y + r); g.stroke();
      if (!dead) { g.fillStyle = '#8c1d18'; g.beginPath(); g.arc(p.x, p.y, r * .45, 0, 7); g.fill(); }
    } else if (f.on && Math.hypot(player.x - f.x, player.y - f.y) < 16) {
      // bande ennemie repérée : petit fanion rouge
      const q = P(f.x, f.y), h = big ? 12 * U : 8;
      g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x, q.y - h); g.stroke();
      g.fillStyle = (f.lvl || 1) - S.lvl >= 3 ? '#8c1d18' : '#b4552a'; g.beginPath(); g.moveTo(q.x, q.y - h); g.lineTo(q.x + h * .6, q.y - h * .75); g.lineTo(q.x, q.y - h * .5); g.closePath(); g.fill();
    }
  }
  if (big) for (const c of CHESTS) if (seenAt(c.x, c.y) && !S.opened.includes(c.id)) { const p = P(c.x, c.y); g.fillStyle = '#b8862e'; g.strokeStyle = INK; g.lineWidth = 1; g.fillRect(Math.round(p.x) - 3, Math.round(p.y) - 2, 6, 4); g.strokeRect(Math.round(p.x) - 3.5, Math.round(p.y) - 2.5, 7, 5); }
  // le héros : écu à sa couleur
  const p = P(player.x, player.y), r = big ? 8 * U : 5, pulse = 1 + Math.sin(TIME * 5) * .12;
  if (big && player.path.length) { g.save(); g.setLineDash([3, 3]); g.strokeStyle = 'rgba(140,29,24,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(p.x, p.y); for (const [u, v] of player.path) { const q = P(u + .5, v + .5); g.lineTo(q.x, q.y); } g.stroke(); g.restore(); }
  g.translate(p.x, p.y - r * .3); g.scale(pulse, pulse);
  g.fillStyle = '#9b2a1f'; g.strokeStyle = INK; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(-r * .8, -r); g.lineTo(r * .8, -r); g.lineTo(r * .8, 0); g.quadraticCurveTo(r * .8, r * .8, 0, r * 1.2); g.quadraticCurveTo(-r * .8, r * .8, -r * .8, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = H().color; g.fillRect(-1, -r * .7, 2, r * 1.3); g.fillRect(-r * .45, -r * .25, r * .9, 2);
  g.restore();
}
function mapHtml() {
  const ws = WAYSTONES.filter(w => S.flags['ws_' + w.id]);
  return `<div class="wmap"><canvas id="bigmap" width="${WM.w}" height="${WM.h}"></canvas>
  <div class="mapctl"><button class="btn" data-mz="1" title="Zoomer">+</button><button class="btn" data-mz="-1" title="Dézoomer">−</button><button class="btn" data-mz="0" title="Centrer sur toi">◎</button></div></div>
  <p class="mute" id="maphint">Molette ou deux doigts : zoom · glisser : déplacer · clic sur un lieu exploré : marche forcée. ◆ pierre de passage · ✕ fléau ou chef · fanion : bande ennemie proche.</p>
  <div class="row">${ws.map(w => `<button class="btn" data-ws="${w.id}">◆ ${esc(w.name)}</button>`).join('') || '<span class="mute">Aucune pierre éveillée : touche-en une pour l\'éveiller.</span>'}</div>
  <div class="row"><button class="btn gold" data-close="ok">Fermer</button></div>`;
}
// vue de la grande carte : zoom z, coin haut-gauche (vx, vy) en pixels du parchemin
const MV = { z: 1, vx: 0, vy: 0 };
function mapClamp() {
  MV.z = clamp(MV.z, 1, 3.5);
  MV.vx = clamp(MV.vx, 0, WM.w - WM.w / MV.z); MV.vy = clamp(MV.vy, 0, WM.h - WM.h / MV.z);
}
function mapZoom(f, cx = WM.w / 2, cy = WM.h / 2) {
  const px = MV.vx + cx / MV.z, py = MV.vy + cy / MV.z;
  MV.z *= f; mapClamp();
  MV.vx = px - cx / MV.z; MV.vy = py - cy / MV.z; mapClamp();
}
function mapCenter(u, v, z) {
  if (z) MV.z = z;
  const p = wmPt(u, v); MV.vx = p.x - WM.w / 2 / MV.z; MV.vy = p.y - WM.h / 2 / MV.z; mapClamp();
}
function drawBigMap() {
  const c = $('bigmap'); if (!c) return;
  const g = c.getContext('2d'), z = MV.z; g.imageSmoothingEnabled = true;
  { const r = c.getBoundingClientRect(); WM.ui = r.width ? clamp(c.width / r.width * .6, 1, 2.4) : 1; }
  g.fillStyle = '#d9c497'; g.fillRect(0, 0, c.width, c.height);
  g.drawImage(worldMapComp(), MV.vx, MV.vy, WM.w / z, WM.h / z, 0, 0, WM.w, WM.h);
  const s = WM.s * z, ox = (WM.ox - MV.vx) * z, oy = (WM.oy - MV.vy) * z;
  drawMarkers(g, s, ox, oy, true);
  const h = WM.hover; if (!h) return;
  const p = mapPt(h.u, h.v, s, ox, oy);
  g.strokeStyle = h.ok ? 'rgba(140,29,24,.9)' : 'rgba(80,70,60,.6)'; g.lineWidth = 1.5;
  g.lineWidth = 1.5 * WM.ui; g.beginPath(); g.ellipse(p.x, p.y, 9 * WM.ui, 5 * WM.ui, 0, 0, 7); g.stroke();
  // infobulle : nom du lieu, danger des bandes proches
  if (!inb(Math.floor(h.u), Math.floor(h.v)) || !T[I(Math.floor(h.u), Math.floor(h.v))]) return;
  let t = h.ok ? areaAt(h.u, h.v) : 'Terres inexplorées', sub = '';
  if (h.ok) {
    const lv = MAPFOES.filter(f => !f.fixed && seenAt(f.hx, f.hy) && Math.hypot(f.hx - h.u, f.hy - h.v) < 12).map(f => f.lvl || FOES[f.group[0]].lv || 1);
    const boss = MAPFOES.find(f => f.fixed && !S.defeated.includes(f.id) && seenAt(f.hx, f.hy) && Math.hypot(f.hx - h.u, f.hy - h.v) < 3);
    if (boss) sub = '✕ ' + FOES[boss.group[0]].name + ' · niv. ' + (boss.lvl || FOES[boss.group[0]].lv || 1);
    else if (lv.length) { const a = Math.min(...lv), b = Math.max(...lv); sub = 'Ennemis niv. ' + (a === b ? a : a + '-' + b); }
    else if (Math.hypot(h.u - TOWN[0], h.v - TOWN[1]) < 8 || Math.hypot(h.u - VILLAGE[0], h.v - VILLAGE[1]) < 7) sub = 'Lieu sûr';
  }
  g.save(); const u = WM.ui; g.font = Math.round(18 * u) + 'px "IM Fell English SC", Georgia, serif';
  const w = Math.max(g.measureText(t).width, sub ? g.measureText(sub).width * .8 : 0) + 18 * u, hh = (sub ? 44 : 28) * u;
  let x = p.x + 14 * u, y = p.y - hh - 8 * u; if (x + w > c.width - 4) x = p.x - w - 14 * u; if (y < 4) y = p.y + 12 * u; x = Math.max(4, x);
  g.fillStyle = 'rgba(240,226,190,.94)'; g.strokeStyle = INK; g.lineWidth = 1.5 * u;
  g.fillRect(x, y, w, hh); g.strokeRect(x + .5, y + .5, w - 1, hh - 1);
  g.fillStyle = INK; g.textAlign = 'left'; g.fillText(t, x + 9 * u, y + 20 * u);
  if (sub) {
    g.font = Math.round(14 * u) + 'px "IM Fell English SC", Georgia, serif';
    const lv = +(sub.match(/niv\. (\d+)/) || [])[1];
    g.fillStyle = lv && lv - S.lvl >= 3 ? '#8c1d18' : lv && lv - S.lvl >= 1 ? '#8a5a1a' : '#3d5a2a';
    g.fillText(sub, x + 9 * u, y + 37 * u);
  }
  g.restore();
}
function mapXY(e) {
  const c = $('bigmap'), r = c.getBoundingClientRect();
  return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height];
}
function mapEvt(e) {
  const [x0, y0] = mapXY(e), x = MV.vx + x0 / MV.z, y = MV.vy + y0 / MV.z;
  const a = (x - WM.ox) / WM.s - N, b = (y - WM.oy) * 2 / WM.s;
  const u = (a + b) / 2, v = (b - a) / 2;
  return { u, v, ok: inb(Math.floor(u), Math.floor(v)) && !!seenAt(u, v) && T[I(Math.floor(u), Math.floor(v))] > 0 };
}
async function openMap() {
  if (mode !== 'map') return;
  let raf = 0; const loop = () => { drawBigMap(); raf = requestAnimationFrame(loop); };
  let dragged = false, lastType = 'mouse', tapAt = null;
  const pr = modal(mapHtml(), e => {
    const b = e.target.closest('[data-ws]'); if (b) { travel(b.dataset.ws); ui.mbox.querySelector('[data-close]').click(); return; }
    const zb = e.target.closest('[data-mz]');
    if (zb) { const k = +zb.dataset.mz; if (k) mapZoom(k > 0 ? 1.5 : 1 / 1.5); else mapCenter(player.x, player.y, Math.max(MV.z, 2)); return; }
    if (e.target.id !== 'bigmap') return;
    if (dragged) { dragged = false; return; }
    const m = mapEvt(e); if (!m.ok) { $('maphint').textContent = 'Cette région n\'a pas encore été explorée.'; return; }
    if (lastType !== 'mouse' && (!tapAt || Math.hypot(m.u - tapAt.u, m.v - tapAt.v) > 2.5)) { tapAt = m; WM.hover = m; $('maphint').textContent = 'Touche encore ce lieu pour t\'y rendre.'; return; }
    if (RT.calm < 1) { $('maphint').textContent = 'Impossible de voyager en plein combat.'; return; }
    const path = findPath(Math.floor(player.x), Math.floor(player.y), Math.floor(m.u), Math.floor(m.v));
    if (!path.length) { $('maphint').textContent = 'Aucun chemin connu jusque-là.'; return; }
    player.path = path; player.fast = true; pendingSpot = null; sfx('page');
    toast('En route : ' + areaAt(m.u, m.v));
    ui.mbox.querySelector('[data-close]').click();
  }, 'wide map');
  const c = $('bigmap');
  // petit écran : on ouvre déjà zoomé sur le héros
  if (c.getBoundingClientRect().width < 700) mapCenter(player.x, player.y, 2.4); else mapCenter(player.x, player.y, 1);
  const pts = new Map(); let pinch = 0, moved = 0;
  c.onwheel = e => { e.preventDefault(); const [x, y] = mapXY(e); mapZoom(e.deltaY < 0 ? 1.2 : 1 / 1.2, x, y); };
  c.onpointerdown = e => { lastType = e.pointerType; c.setPointerCapture(e.pointerId); pts.set(e.pointerId, mapXY(e)); moved = 0; dragged = false; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } };
  c.onpointermove = e => {
    const p = mapXY(e);
    if (pts.has(e.pointerId)) {
      const q = pts.get(e.pointerId); pts.set(e.pointerId, p);
      if (pts.size === 2) {
        const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch) mapZoom(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        pinch = d; dragged = true;
      } else {
        moved += Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]);
        if (moved > 8) { dragged = true; MV.vx -= (p[0] - q[0]) / MV.z; MV.vy -= (p[1] - q[1]) / MV.z; mapClamp(); }
      }
      WM.hover = null;
    } else { WM.hover = mapEvt(e); c.style.cursor = WM.hover.ok ? 'pointer' : 'default'; }
  };
  c.onpointerup = c.onpointercancel = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; if (e.pointerType !== 'mouse') WM.hover = dragged ? null : mapEvt(e); };
  c.onpointerleave = e => { if (e.pointerType === 'mouse') WM.hover = null; };
  loop();
  await pr; cancelAnimationFrame(raf); WM.hover = null;
}
function travel(id) {
  const w = WAYSTONES.find(x => x.id === id); if (!w || !S.flags['ws_' + id]) return;
  const t = nearestWalk(w.x, w.y + 2) || [w.x, w.y + 1];
  resetCombat();
  player.x = t[0] + .5; player.y = t[1] + .5; player.path = []; pendingSpot = null;
  const p = iso(player.x, player.y); camX = p.x - VW / 2; camY = p.y - VH / 2;
  for (const f of MAPFOES) f.cool = Math.max(f.cool, 2.5);
  sfx('seal'); toast('Voyage : ' + w.name); reveal(player.x, player.y); save();
}
// mini-carte : un morceau du même parchemin, centré sur le héros
function drawMini() {
  const c = $('mini'); if (!c || !S) return;
  if (miniDirty) { miniDirty = false; WM.dirty = true; }
  const g = c.getContext('2d'), W = c.width, Hh = c.height, k = .8;
  const comp = worldMapComp(), p = wmPt(player.x, player.y);
  const sx = p.x - W / 2 / k, sy = p.y - Hh / 2 / k;
  g.imageSmoothingEnabled = true;
  g.fillStyle = '#d9c497'; g.fillRect(0, 0, W, Hh);
  g.drawImage(comp, sx, sy, W / k, Hh / k, 0, 0, W, Hh);
  drawMarkers(g, WM.s * k, (WM.ox - sx) * k, (WM.oy - sy) * k, false);
}

// ------------------------------------------------------------------ histoire
const WHY = {
  knight: "Parce que tu as tenu la porte nord seul pendant le siège. Le village s'en souvient.",
  fire: "Parce que seule une enfant des Braises peut porter la Flamme sans se consumer.",
  wand: "Parce que tu parles aux esprits… et aux gobelins, m'a-t-on dit. Ce talent-là pourrait nous éviter un bain de sang.",
};
const ME_WHY = { knight: 'Alors je ne décevrai pas le village.', fire: 'Je la ramènerai. Promis.', wand: "Les gobelins sont plus bavards qu'on ne le croit." };
async function talkYsolde() {
  const f = S.flags;
  if (!f.metYsolde) {
    await talk([
      ['ysolde', `Te voilà enfin, ${H().name}. Le conseil m'avait prévenue de ton arrivée.`],
      ['ysolde', 'Cette nuit, Malkar a volé la Flamme-Cœur au sanctuaire. Sans elle, la brume dévore nos champs un peu plus chaque jour.'],
      ['ysolde', "Il s'est terré dans son antre, au nord, au-delà des Ruines d'Azur. Et il a scellé le pont d'une rune."],
    ]);
    const r = await talk([['ysolde', 'Tu as des questions ?', [['Comment briser la rune ?', 'how'], ['Pourquoi moi ?', 'why']]]]);
    if (r === 'why') await talk([['ysolde', WHY[S.hero]], ['me', ME_WHY[S.hero]]]);
    await talk([
      ['ysolde', "Les gobelins du camp, à l'ouest de la forêt, ont pillé une clé de rune dans les ruines. Leur chef, Grizzle, ne s'en sépare jamais."],
      ['ysolde', "Par la lame ou par la parole, à toi de voir. Prends ces potions. Et si tu es blessé, l'eau du puits te soignera."],
    ]);
    S.items.potion += 2; f.metYsolde = 1; toast('+2 Potions'); sfx('coin'); save(); hud();
    return;
  }
  let t;
  if (!f.key) t = "Le camp de Grizzle est à l'ouest. Prends le chemin qui bifurque au cœur de la forêt.";
  else if (!f.barrierOpen) t = 'Tu as la clé ! Approche-toi du sceau, sur le pont au nord de la forêt.';
  else if (!f.captainDone) t = "Les Ruines d'Azur sont gardées par les morts. Méfie-toi de leur capitaine.";
  else t = 'Malkar t\'attend devant son antre. Que la Flamme te garde.';
  await talk([['ysolde', t]]);
}
async function talkBors() {
  const f = S.flags;
  if (f.mush === 'given' && S.defeated.includes('m1') && S.defeated.includes('m2')) {
    await talk([['bors', 'Le pré est calme ! Le meunier va enfin pouvoir se rasseoir. Tiens, tu l\'as bien mérité.']]);
    S.items.potion += 2; S.items.ether += 1; S.gold += 50; f.mush = 'done'; toast('+2 Potions, +1 Éther, +50 or'); sfx('coin'); save(); hud();
    return;
  }
  if (f.orcFate && f.orcQuest !== 'done' && f.mush) {
    await talk([['bors', f.orcFate === 'pact' ? 'Un pacte avec les orcs ?! Tobin est revenu avec toute sa marchandise. Je n\'y croyais pas.' : 'Le fort de Gorrak est vide ! Les caravanes vont enfin circuler.'],
      ['bors', 'Le conseil m\'a confié ceci pour toi. La cape royale de Brumeval. Peu de gens l\'ont portée.']]);
    f.orcQuest = 'done'; S.gold += 80; giveGear('royal-cape', true); toast('+80 or, Cape royale de Brumeval'); sfx('lvl'); save(); hud();
    return;
  }
  if (f.mush && f.metYsolde && !f.orcQuest) {
    const r = await talk([
      ['bors', 'Encore une chose. Des orcs ont dressé un fort au nord-est, au-delà du pré aux champignons.'],
      ['bors', "Leur chef, Gorrak le Rouge, pille les caravanes de Tobin. Sans caravanes, pas de potions.", [['J\'irai voir ce Gorrak.', 'y'], ['Plus tard.', 'n']]],
    ]);
    if (r === 'y') { f.orcQuest = 'given'; hud(); await talk([['bors', 'Suis le chemin qui monte au nord depuis le pré. Et méfie-toi de leurs chamanes : ils soignent leurs guerriers.']]); }
    else await talk([['bors', 'Ne tarde pas trop. Tobin commence à manquer de tout.']]);
    return;
  }
  if (f.mush === 'given') return talk([['bors', "Il reste des champignons enragés dans le pré, à l'est du village."]]);
  if (f.orcQuest === 'given') return talk([['bors', 'Le fort de Gorrak est au nord-est, au-delà du pré. Par la hache ou par la parole, règle ça.']]);
  if (f.mush === 'done') return talk([['bors', 'Grâce à toi, les vaches dorment tranquilles. Bonne route.']]);
  const r = await talk([
    ['bors', "Halte… Ah, c'est toi. Tu tombes bien."],
    ['bors', "Les champignons du pré, à l'est, sont devenus enragés. Ils ont mordu trois vaches et le meunier !", [['Je m\'en occupe.', 'y'], ['Pas le temps.', 'n']]],
  ]);
  if (r === 'y') {
    f.mush = 'given'; hud();
    await talk([['bors', 'Deux groupes rôdent dans le pré. Reviens me voir quand ce sera fait.'],
      ['bors', "Un conseil : en combat, tes techniques coûtent des PM. Tu en regagnes un peu à chaque tour, et l'éther en rend beaucoup."]]);
  } else await talk([['bors', 'Comme tu voudras. Ma proposition tient toujours.']]);
}
async function talkTobin() {
  const opts = [['Voir la marchandise', 'shop']];
  if (!S.flags.haggled) opts.push(['Négocier les prix', 'haggle']);
  opts.push(['Au revoir', 'bye']);
  const r = await talk([['tobin', 'Tobin, colporteur ! Potions, éther, pierres de braise… tout pour rentrer vivant.', opts]]);
  if (r === 'haggle') {
    S.flags.haggled = 1;
    const H3 = {
      knight: [['me', "Un prix d'ami pour un garde du village ?"], ['tobin', 'Pour la garde… allez, 10 % de remise.'], .1],
      fire: [['me', '*fait danser une flamme au bout de ses doigts*'], ['tobin', "D'accord, d'accord ! 15 %, mais éloigne ça de mes tentures !"], .15],
      wand: [['me', 'Je connais une vieille légende sur un colporteur honnête…'], ['tobin', "Ha ! Tu m'as eu. Pour une belle histoire, 20 % de remise."], .2],
    }[S.hero];
    await talk([H3[0], H3[1]]); S.flags.discount = H3[2];
    return openShop();
  }
  if (r === 'shop') return openShop();
}
function giveKey(msg) { S.flags.key = 1; toast(msg || 'Clé de rune obtenue'); sfx('coin'); hud(); save(); }
async function talkGrizzle() {
  const f = S.flags;
  if (f.grizzle === 'spared') return talk([['grizzle', 'Grizzle tient parole. Va taper le sorcier ! Et vise le bâton !']]);
  if (f.grizzle === 'scared') return talk([['grizzle', 'Pas brûler ! Grizzle a déjà donné la clé !']]);
  const special = {
    knight: ['[Honneur] Ma parole de chevalier : ton camp sera épargné.', 'special'],
    fire: ['[Menace] Tu sens cette odeur de roussi ?', 'special'],
    wand: ['[Gobelin] Krak-tuu, Grizzle. Je viens en ami.', 'special'],
  }[S.hero];
  let r = await talk([['grizzle', 'Hé ! Pas un pas de plus, grand-pattes ! Grizzle a une clé, et Grizzle la garde !',
    [['Donne-moi cette clé. Tout de suite.', 'force'], ['Pourquoi gardes-tu une clé de Malkar ?', 'why'], special]]]);
  if (r === 'why') r = await talk([['grizzle', 'Malkar ? Le sorcier brûle nos arbres pour ses rituels ! Les gobelins le détestent plus que vous !',
    [["Alors aide-moi à l'arrêter.", 'ally'], ['Assez parlé. La clé.', 'force']]]]);
  const weakness = [['grizzle', 'Et écoute bien : quand Malkar lève son bâton, son bouclier faiblit. Frappe à ce moment-là !']];
  if (r === 'ally' || (r === 'special' && S.hero === 'knight')) {
    await talk([['grizzle', r === 'ally' ? 'Hmm… Un grand-pattes qui veut taper Malkar ? Grizzle aime ça. Prends la clé.' : "Un grand-pattes qui jure… Grizzle n'a jamais vu ça. Bon. Prends la clé."], ...weakness]);
    f.grizzle = 'spared'; f.weakness = 1; giveKey();
  } else if (r === 'special' && S.hero === 'wand') {
    await talk([['grizzle', 'Tu parles gobelin ?! Krak-tuu, frère ! Grizzle te donne la clé… et une pierre de braise, pour le sorcier.'], ...weakness]);
    f.grizzle = 'spared'; f.weakness = 1; S.items.ember++; giveKey('Clé de rune + Pierre de braise');
  } else if (r === 'special') {
    await talk([['grizzle', 'Non non non ! Pas la tente ! Prends-la, la clé, prends-la !'], ['narr', 'Grizzle te lance la clé et file se cacher derrière un tonneau.']]);
    f.grizzle = 'scared'; giveKey();
  } else {
    await talk([['grizzle', 'Alors viens la prendre ! Les gars, à l\'attaque !']]);
    startBattle(['grizzle', 'goblin'], { id: 'grizzle', bg: 'forest', onWin: () => { f.grizzle = 'killed'; giveKey('Clé de rune récupérée sur Grizzle'); } });
  }
}
async function useSpot(id) {
  const f = S.flags;
  if (id === 'well' || id === 'well2') {
    S.hp = S.stats.hp; S.mp = S.stats.mp; f.rest = id === 'well2' ? 'valbrune' : 'brumeval'; save(); hud(); sfx('heal');
    return talk([['narr', id === 'well' ? "L'eau claire du puits t'apaise. PV et PM restaurés. Partie sauvegardée." : "L'eau de la fontaine de Valbrune est glacée et pure. PV et PM restaurés. Partie sauvegardée."]]);
  }
  if (id.startsWith('ws:')) {
    const w = WAYSTONES.find(x => 'ws:' + x.id === id);
    if (!f['ws_' + w.id]) {
      f['ws_' + w.id] = 1; sfx('seal'); save(); hud();
      await talk([['narr', `La pierre s'éveille sous ta main : ses runes s'allument d'un bleu vif. (${w.name})`], ['narr', 'Tu peux désormais y revenir depuis la carte (touche C) ou depuis toute autre pierre éveillée.']]);
    }
    const list = WAYSTONES.filter(x => f['ws_' + x.id] && x.id !== w.id);
    if (!list.length) return;
    const r = await talk([['narr', 'Les runes attendent une destination.', [...list.slice(0, 3).map(x => [x.name, x.id]), ['Rester ici', 'stay']]]]);
    if (r && r !== 'stay') travel(r);
    return;
  }
  if (id.startsWith('chest:')) return openChest(CHESTS.find(c => 'chest:' + c.id === id));
  if (id === 'barrier') {
    if (!f.key) return talk([['narr', 'Une rune violette barre le pont. Elle pulse comme un cœur qui bat. Il te faut une clé de rune.']]);
    await talk([['narr', 'La clé de rune se met à luire… Le sceau se fissure, puis vole en éclats !']]);
    f.barrierOpen = 1; sfx('seal'); toast("Le pont est ouvert"); save(); hud();
    return;
  }
  if (id === 'statue') {
    if (f.statue === 'pray') return talk([['narr', 'La statue semble veiller sur toi.']]);
    if (f.statue === 'gem') return talk([['narr', "Les mains de pierre sont vides. On dirait qu'elle te regarde."]]);
    const r = await talk([['narr', 'Une statue de la Mère-Forêt, couverte de mousse. Dans ses mains de pierre brille une gemme rouge.',
      [['Prier en silence', 'pray'], ['Prendre la gemme', 'gem'], ['Partir', 'no']]]]);
    if (r === 'pray') {
      S.base.hp += 20; S.base.def += 3; recalcStats(); S.hp = S.stats.hp; S.mp = S.stats.mp; f.statue = 'pray'; sfx('heal');
      await talk([['narr', "Une douce chaleur t'envahit. La Mère te bénit : +20 PV max, +3 Défense, et tes forces reviennent."]]);
    } else if (r === 'gem') {
      S.gold += 150; f.statue = 'gem'; sfx('coin');
      await talk([['narr', "La gemme se détache avec un craquement. Elle est tiède… presque vivante. (+150 or)"], ['narr', 'Un frisson te parcourt l\'échine.']]);
    }
    save(); hud();
  }
}
async function meetCaptain(mf) {
  const r = await talk([
    ['captain', "Qui ose fouler les Ruines d'Azur ? Le maître Malkar m'a confié ces pierres."],
    ['captain', 'Repars d\'où tu viens… ou rejoins mes os.', [["Écarte-toi, sac d'os.", 'a'], ['Ton maître t\'a abandonné ici, capitaine.', 'b']]],
  ]);
  if (r === 'b') await talk([['captain', '…Silence ! Je SERS !']]);
  startBattle(['captain', 'eye'], { id: 'captain', bg: 'ruins', noFlee: false, boss: true,
    onWin: async () => { S.flags.captainDone = 1; await talk([['narr', "Le capitaine s'effondre en poussière. Une lueur bleue s'élève de ses os, puis se dissipe dans la brume."]]); hud(); },
    onRetreat: () => { player.x = BRIDGE.x + 1.5; player.y = BRIDGE.y + 1.5; } });
}
function orcPeace(msg) {
  S.flags.orcFate = 'pact';
  for (const id of ['o1', 'o2', 'o3', 'gorrak']) if (!S.defeated.includes(id)) S.defeated.push(id);
  toast(msg || 'Pacte conclu avec les orcs'); save(); hud();
}
async function meetGorrak(mf) {
  const f = S.flags;
  const special = {
    knight: ["[Duel] Un duel d'honneur, toi et moi. Sans tes guerriers.", 'duel'],
    fire: ['[Menace] Ta palissade est en bois, Gorrak. Moi, je suis en feu.', 'fire'],
    wand: ["[Orc] Lok'tar, chef. Je viens parler, pas tuer.", 'speak'],
  }[S.hero];
  const opts = [["Tes orcs pillent les caravanes. Ça s'arrête aujourd'hui.", 'fight'], ['Pourquoi attaquer les caravanes ?', 'why'], special];
  let r = await talk([
    ['narr', 'Un orc immense, à la peau rouge sang, se lève de son trône de rondins. Sa hache fait la taille d\'une porte.'],
    ['gorrak', 'GRAH ! Un petit humain dans le fort de Gorrak ? Tu viens mourir, ou tu viens payer ?', opts],
  ]);
  if (r === 'why') {
    const o2 = [['Je vais arrêter Malkar. Laissez les caravanes tranquilles.', 'promise'], ['Assez parlé. En garde !', 'fight']];
    if (S.gold >= 100) o2.splice(1, 0, ['[100 or] Prends ça, et laisse passer Tobin.', 'pay']);
    r = await talk([['gorrak', 'Le sorcier Malkar a brûlé nos terres du nord. Les orcs ont faim. Les caravanes ont du pain. Simple.', o2]]);
    if (r === 'promise') r = f.bossDone ? 'promised' : 'prove';
  }
  if (r === 'promised') {
    await talk([['gorrak', 'Malkar… mort ? Par toi ? HAR ! Alors la forêt repoussera au nord.'], ['gorrak', 'Gorrak garde sa parole. Plus de caravanes. Et prends ça : une lame pour un chef.']]);
    orcPeace(); giveGear('war-cleaver'); return;
  }
  if (r === 'pay') {
    S.gold -= 100; sfx('coin');
    await talk([['gorrak', 'De l\'or ! Gorrak achète du pain, pas besoin de caravanes. Marché conclu, petit humain.']]);
    orcPeace(); hud(); return;
  }
  if (r === 'speak') {
    await talk([['gorrak', "Un humain qui parle la langue des clans ?! Lok'tar, chaman."], ['gorrak', 'Gorrak écoute. Tu arrêtes le sorcier, Gorrak laisse les caravanes. Prends ces brassards : ils protègent ceux qui parlent vrai.']]);
    orcPeace(); giveGear('runed-bracers'); return;
  }
  const onWin = async () => {
    f.orcFate = 'beaten';
    for (const id of ['o1', 'o2', 'o3']) if (!S.defeated.includes(id)) S.defeated.push(id);
    await talk([['narr', 'Gorrak pose un genou à terre. Autour de lui, les orcs baissent leurs armes et quittent le fort en silence.']]); hud();
  };
  const back = () => { player.x = FORT[0] + .5; player.y = FORT[1] + 6; player.path = []; };
  if (r === 'duel' || r === 'prove') {
    await talk([['gorrak', r === 'duel' ? 'Un duel ? HAR ! Gorrak aime ce petit humain. Personne n\'intervient !' : 'Des promesses… Prouve ta force d\'abord. Toi contre Gorrak, seul à seul !']]);
    startBattle(['gorrak'], { id: 'gorrak', bg: 'fort', boss: true, noFlee: false, onWin: async () => {
      await talk([['gorrak', 'Grrr… Tu frappes fort, petit humain. Gorrak respecte la force. Les caravanes passeront.']]);
      orcPeace('Gorrak respecte ta force'); }, onRetreat: back });
    return;
  }
  if (r === 'fire') await talk([['gorrak', 'HAR ! Les orcs n\'ont pas peur du feu !'], ['narr', 'Pourtant, tu vois deux guerriers reculer d\'un pas. Ils entrent au combat déjà roussis.']]);
  else await talk([['gorrak', 'Alors viens ! Guerriers, au fendoir !']]);
  startBattle(mf.group, { id: 'gorrak', bg: 'fort', boss: true, burnAll: r === 'fire', onWin, onRetreat: back });
}
async function meetMalkar() {
  const who = { knight: 'un chevalier en ferraille', fire: 'une apprentie des Braises', wand: 'un vagabond à bâton' }[S.hero];
  const opts = [['Rends la Flamme, Malkar.', 'a'], ['Tu aurais pu la partager au lieu de la voler.', 'b']];
  if (S.flags.statue === 'gem') opts.push(["[Gemme] Moi aussi, j'ai pris ce qui brillait.", 'c']);
  const r = await talk([
    ['malkar', `Tiens, tiens. Brumeval m'envoie ${who} pour reprendre la Flamme ?`],
    ['malkar', "Sais-tu seulement ce qu'elle est ? Une source de pouvoir gâchée à chauffer des fours à pain !", opts],
  ]);
  await talk([['malkar', r === 'a' ? 'Viens donc la chercher !' : r === 'b' ? 'Partager ? Avec des paysans ? Assez de sermons !'
    : "Ha ! Tu me ressembles plus que tu ne le crois… Mais il n'y aura qu'un seul maître de la Flamme !"]]);
  const pre = [];
  if (S.flags.weakness) pre.push(['narr', 'Tu te souviens du conseil de Grizzle. Malkar lève son bâton… tu vises l\'orbe. Son bouclier se fissure !']);
  if (pre.length) await talk(pre);
  startBattle(['malkar'], { id: 'malkar', bg: 'lair', noFlee: true, boss: true, weak: !!S.flags.weakness, onWin: ending,
    onRetreat: () => { player.x = 9.5; player.y = 9.5; } });
}
async function ending() {
  S.flags.bossDone = 1; save();
  const f = S.flags;
  const lines = [['narr', "Malkar s'effondre. La Flamme-Cœur s'échappe de son bâton et vient se blottir au creux de tes mains. Chaude. Vivante."],
    ['narr', 'Autour de toi, la brume se retire lentement, comme une marée qui reflue.']];
  if (f.grizzle === 'spared') lines.push(['narr', 'Le lendemain, les gobelins de Grizzle aident à replanter la forêt brûlée. Brumeval n\'avait jamais vu ça.']);
  else if (f.grizzle === 'killed') lines.push(['narr', 'Au camp gobelin, plus rien ne bouge. La paix a eu un prix.']);
  else lines.push(['narr', 'On raconte que Grizzle ne s\'approche plus jamais d\'un feu de camp.']);
  if (f.orcFate === 'pact') lines.push(['narr', 'Au nord-est, les orcs de Gorrak escortent désormais les caravanes de Tobin. Contre un peu de pain.']);
  else if (f.orcFate === 'beaten') lines.push(['narr', 'Le fort de Gorrak tombe peu à peu en ruine. Les caravanes passent sans crainte.']);
  if (f.statue === 'pray') lines.push(['narr', 'Sur le chemin du retour, la statue de la Mère semble te sourire.']);
  if (f.statue === 'gem') lines.push(['narr', 'Mais la gemme rouge pèse dans ta poche. Parfois, la nuit, elle murmure avec la voix de Malkar…']);
  await talk(lines);
  const title = f.statue === 'gem' ? 'Les Braises du doute' : (f.grizzle === 'spared' && f.statue === 'pray') ? "L'Aube de Brumeval" : 'Le Retour de la Flamme';
  const mins = Math.max(1, Math.round((Date.now() - S.t0) / 60000));
  music('end');
  const r2 = await modal(`<h2>Fin : ${esc(title)}</h2><p>${esc(H().name)}, ${esc(H().title.toLowerCase())}, a ramené la Flamme-Cœur à Brumeval.</p>
    <table><tr><td>Niveau atteint</td><td>${S.lvl}</td></tr><tr><td>Or</td><td>${S.gold}</td></tr><tr><td>Grizzle</td><td>${{ spared: 'allié', scared: 'effrayé', killed: 'vaincu' }[f.grizzle] || '—'}</td></tr>
    <tr><td>Statue de la Mère</td><td>${{ pray: 'bénédiction', gem: 'gemme volée' }[f.statue] || 'ignorée'}</td></tr><tr><td>Pré aux champignons</td><td>${f.mush === 'done' ? 'nettoyé' : 'non'}</td></tr><tr><td>Durée</td><td>${mins} min</td></tr></table>
    <p class="mute">Trois héros, plusieurs fins : rejoue avec un autre personnage pour découvrir d'autres choix.</p>
    <p>Mais le monde ne s'arrête pas à la vallée. Au sud-est, la ville de Valbrune cherche des héros contre les <b>Trois Fléaux</b>.</p>
    <div class="row"><button class="btn gold" data-close="more">Continuer l'aventure</button><button class="btn" data-close="again">Nouvelle partie</button></div>`);
  if (r2 === 'again') { try { localStorage.removeItem(SAVE_KEY); } catch (e) { } S = null; toTitle(); return; }
  player.x = 36.5; player.y = 39.5; player.path = [];
  const p = iso(player.x, player.y); camX = p.x - VW / 2; camY = p.y - VH / 2;
  music(mapSong()); save(); hud();
  await talk([['ysolde', 'La vallée te doit tout. Mais on raconte qu\'au-delà des collines, à Valbrune, trois fléaux menacent les routes.'],
    ['ysolde', 'Suis le chemin au sud-est. Sire Aubrac, le prévôt de la ville, saura quoi faire d\'un héros comme toi.']]);
}

// ------------------------------------------------------------------ Valbrune et monde ouvert
async function talkAubrac() {
  const f = S.flags;
  if (f.scourge === 'done') return talk([['aubrac', 'Les routes sont sûres grâce à toi. Valbrune ne l\'oubliera pas.']]);
  if (f.scourge === 'given') {
    const left = SCOURGES.filter(b => !S.defeated.includes(b));
    if (left.length) return talk([['aubrac', `Il reste ${left.length} fléau${left.length > 1 ? 'x' : ''} : ${left.map(b => ({ ignavar: 'Ignavar, au fond des Terres de Cendre (est)', morgwen: 'Morgwen, dans les Marais de Morteaux (sud-ouest)', grondar: 'Grondar, sur les Pics de Givre (sud-est)' })[b]).join(' ; ')}.`],
      ['aubrac', 'Ne t\'y risque pas trop tôt : là-bas, même les bêtes ordinaires sont redoutables.']]);
    await talk([['aubrac', 'Les trois ! Tu as abattu les trois fléaux ?! Valbrune te doit sa survie.'],
      ['aubrac', 'Voici la plus belle pièce de notre armurerie, forgée pour un champion. Et une bourse, pour la route.']]);
    f.scourge = 'done'; S.gold += 1000; giveGear(S.hero === 'knight' ? 'dawn-blade' : 'scourge-staff', true); sfx('lvl');
    toast(`+1000 or, ${EQUIP[S.hero === 'knight' ? 'dawn-blade' : 'scourge-staff'].name}`); save(); hud(); return;
  }
  const r = await talk([
    ['aubrac', `Halte, voyageur. Je suis Aubrac, prévôt de Valbrune. ${f.bossDone ? 'Ainsi, c\'est toi qui as vaincu Malkar ? La rumeur court vite.' : 'Tu viens de la vallée de Brumeval ? Courageux, avec cette brume.'}`],
    ['aubrac', 'Trois monstres terrorisent nos routes : Ignavar, un dragon ancien, dans les Terres de Cendre. Morgwen, la reine gorgone des marais. Et Grondar, roi des trolls, sur les pics gelés.'],
    ['aubrac', 'Abats-les, et je te remettrai une arme digne d\'une légende.', [['J\'accepte.', 'y'], ['Je dois d\'abord m\'aguerrir.', 'n']]],
  ]);
  if (r === 'y') {
    f.scourge = 'given'; hud(); save();
    await talk([['aubrac', 'Bien. Touche les pierres de passage que tu croiseras : elles te ramèneront ici en un instant.'],
      ['aubrac', 'Hilda, au comptoir, vend de quoi t\'équiper. Et Oswine t\'aidera à affûter tes talents.']]);
  } else await talk([['aubrac', 'Sage décision. Les plaines autour de la ville sont un bon terrain d\'entraînement.']]);
}
async function talkHilda() {
  const r = await talk([['hilda', 'Bienvenue au comptoir ! Des armes, des armures, et des potions qui ne sentent pas trop le marécage.', [['Voir la marchandise', 'shop'], ['Au revoir', 'bye']]]]);
  if (r === 'shop') return openShop('hilda');
}
async function talkOswine() {
  const cost = respecCost(), spent = Object.values(S.talents).reduce((a, b) => a + b, 0);
  const opts = [['Comment fonctionnent les talents ?', 'how']];
  if (spent) opts.push([`Oublier mes talents (${cost} or)`, 'reset']);
  opts.push(['Au revoir', 'bye']);
  const r = await talk([['oswine', 'Je tisse les fils du destin… et ceux des talents. Que veux-tu savoir ?', opts]]);
  if (r === 'how') return talk([['oswine', 'Chaque niveau te donne un point de talent. Trois branches s\'offrent à toi, et chacune s\'ouvre palier par palier.'],
    ['oswine', 'Au bout de chaque branche dort une technique ou un pouvoir unique. Ouvre ton arbre avec la touche T.']]);
  if (r === 'reset') {
    if (S.gold < cost) return talk([['oswine', `Il me faut ${cost} or pour dénouer ces fils-là.`]]);
    const c = await talk([['oswine', `Tous tes points te seront rendus, contre ${cost} or. Es-tu sûr ?`, [['Oui, recommence tout', 'y'], ['Non', 'n']]]]);
    if (c !== 'y') return;
    S.gold -= cost; S.talents = {}; recalcStats(); sfx('seal'); save(); hud();
    return talk([['oswine', 'Voilà. Tes fils sont libres. Tisse-les mieux cette fois.']]);
  }
}
async function talkIlka() {
  const r = await talk([['ilka', 'Un visage du sud ! Assieds-toi près du feu. Le roi troll Grondar a chassé mon clan de ses terres, plus haut sur les pics.',
    [['Que vends-tu ?', 'shop'], ['Parle-moi de Grondar.', 'lore'], ['Au revoir', 'bye']]]]);
  if (r === 'shop') return openShop('ilka');
  if (r === 'lore') return talk([['ilka', 'Il trône au sud-est, au milieu de vieilles ruines. Quand il rugit, ses coups redoublent. Garde des potions pour ce moment-là.']]);
}
const BOSS_TALK = {
  ignavar: [['narr', 'Une chaleur écrasante. Sur un lit d\'os calcinés, un dragon ancien ouvre un œil d\'ambre.'], ['ignavar', 'Un moucheron de la vallée… Viens donc nourrir mes flammes.']],
  morgwen: [['narr', 'Des statues d\'aventuriers figés dans la vase. Une silhouette ondule entre les ruines noyées.'], ['morgwen', 'Ne me regarde pas dans les yeux, petit voyageur… Ou fais-le, et rejoins mon jardin de pierre.']],
  grondar: [['narr', 'Le sol tremble. Un troll gigantesque se lève d\'un trône de glace et de pierre.'], ['grondar', 'GRONDAR EST ROI DES PICS ! Petite chose venir mourir dans la neige ?']],
};
const BOSS_BG = { ignavar: 'ash', morgwen: 'swamp', grondar: 'snow' };
async function meetScourge(mf) {
  const r = await talk([...BOSS_TALK[mf.id].slice(0, -1), [...BOSS_TALK[mf.id].slice(-1)[0], [['Au combat !', 'go'], ['Battre en retraite', 'no']]]]);
  if (r !== 'go') { mf.cool = 4; player.x += (player.x < mf.x ? -1.5 : 1.5); player.y += 1.5; if (!canStand(player.x, player.y)) { player.x = mf.x; player.y = mf.y + 3; } return; }
  startBattle(mf.group, { id: mf.id, bg: BOSS_BG[mf.id], boss: true, lvl: mf.lvl, mapFoe: mf,
    onWin: async () => { S.flags[mf.id] = 1; await talk([['narr', `${FOES[mf.group[0]].name} s'effondre. ${S.flags.scourge === 'given' ? 'Sire Aubrac voudra l\'apprendre.' : 'On en parlera longtemps à Valbrune.'}`]]); hud(); },
    onRetreat: () => { player.x = mf.x; player.y = mf.y + 3.5; player.path = []; } });
}
async function openChest(c) {
  if (!c || S.opened.includes(c.id)) return;
  S.opened.push(c.id); sfx('coin');
  const gold = Math.round((15 + c.lvl * 9) * rnd(.8, 1.3) * (1 + (S.stats.gold || 0) / 100));
  S.gold += gold;
  const n = 1 + (Math.random() < .45 ? 1 : 0), got = [];
  for (let i = 0; i < n; i++) { const it = addItem(genItem(c.lvl + rnd(-1, 1), { min: i === 0 ? 'magic' : 'common', mf: 25 })); if (it) got.push(it); }
  const extra = pick(['potion', 'potion', 'ether', 'ember']); S.items[extra] = (S.items[extra] || 0) + 1;
  save(); hud();
  await modal(`<h2 class="ribbon">Coffre</h2><p>+${gold} or · +1 ${esc(ITEMS[extra].name)}</p>${got.map(it => `<div class="loot">${itemCard(it)}<small class="mute">${isEquipped(it) ? 'Équipé automatiquement' : compareUp(it) ? 'Mieux que ta pièce actuelle ? Compare dans ton sac (I).' : 'Rangé dans ton sac'}</small></div>`).join('')}
    <div class="row"><button class="btn gold" data-close="ok">Continuer</button></div>`);
}

// ------------------------------------------------------------------ carte : logique
const keys = new Set();
const COARSE = matchMedia('(pointer:coarse)').matches;
let camX = 0, camY = 0, areaName = '', pendingSpot = null, stepT = 0, revealT = 0;
const bioAt = (x, y) => inb(Math.floor(x), Math.floor(y)) ? BIO[I(Math.floor(x), Math.floor(y))] : B_VALLEY;
const mapSong = () => {
  if (areaName === 'Fort de Gorrak') return 'fort';
  return S ? BIOMES[bioAt(player.x, player.y)].song : 'map';
};
function nearestInteract() {
  let best = null, bd = 1e9;
  for (const n of NPCS) { if (n.cond && !n.cond()) continue; const d = Math.hypot(n.x - player.x, n.y - player.y); if (d < 1.5 && d < bd) { bd = d; best = { kind: 'npc', o: n, label: 'Parler à ' + n.name }; } }
  for (const s of SPOTS) { if (s.cond && !s.cond()) continue; const d = Math.hypot(s.x - player.x, s.y - player.y); if (d < s.r && d < bd) { bd = d; best = { kind: 'spot', o: s, label: s.label }; } }
  for (const c of CHESTS) { if (S.opened.includes(c.id)) continue; const d = Math.hypot(c.x - player.x, c.y - player.y); if (d < 1.5 && d < bd) { bd = d; best = { kind: 'spot', o: c.spot, label: 'Ouvrir le coffre' }; } }
  return best;
}
async function interact(t) {
  if (!t) return;
  player.path = []; player.anim = 'idle';
  if (t.kind === 'npc') {
    const n = t.o;
    n.flip = player.x - player.y < n.x - n.y;
    const fn = { ysolde: talkYsolde, bors: talkBors, tobin: talkTobin, grizzle: talkGrizzle, aubrac: talkAubrac, hilda: talkHilda, oswine: talkOswine, ilka: talkIlka }[n.id];
    if (fn) await fn();
  } else await useSpot(t.o.id);
}
function areaAt(x, y) {
  const b = bioAt(x, y);
  if (b === B_VALLEY) {
    if (Math.hypot(x - VILLAGE[0], y - VILLAGE[1]) < 7.5) return 'Brumeval';
    if (Math.hypot(x - MEADOW[0], y - MEADOW[1]) < 6.5) return 'Pré aux champignons';
    if (Math.hypot(x - CAMP[0], y - CAMP[1]) < 5) return 'Camp gobelin';
    if (Math.hypot(x - FORT[0], y - FORT[1]) < 6.5) return 'Fort de Gorrak';
    if (x + y < 15) return 'Antre de Malkar';
    if (x + y < 31) return "Ruines d'Azur";
    return 'Bois Murmurant';
  }
  if (Math.hypot(x - NEST[0], y - NEST[1]) < 8) return "Nid d'Ignavar";
  if (Math.hypot(x - GORGON[0], y - GORGON[1]) < 8) return 'Jardin de Morgwen';
  if (Math.hypot(x - THRONE[0], y - THRONE[1]) < 8) return 'Trône de Grondar';
  if (Math.hypot(x - NOMAD[0], y - NOMAD[1]) < 5) return 'Camp nomade';
  return BIOMES[b].name;
}
function areaBanner(an) {
  const b = BIOMES[bioAt(player.x, player.y)];
  banner(an + (b.lvl && an === b.name ? ` · niv. ${b.lvl}+` : ''));
}
function canStand(x, y) {
  const r = .22;
  return walkTile(Math.floor(x - r), Math.floor(y - r)) && walkTile(Math.floor(x + r), Math.floor(y - r)) && walkTile(Math.floor(x - r), Math.floor(y + r)) && walkTile(Math.floor(x + r), Math.floor(y + r));
}
function moveEnt(e, dx, dy) {
  let moved = false;
  if (dx && canStand(e.x + dx, e.y)) { e.x += dx; moved = true; }
  if (dy && canStand(e.x, e.y + dy)) { e.y += dy; moved = true; }
  return moved;
}
function updateMap(dt0) {
  let dt = dt0;
  if (RT.stop > 0) { RT.stop -= dt0; dt = dt0 * .1; }
  let ix = 0, iy = 0;
  if (keys.has('up')) { ix -= 1; iy -= 1; }
  if (keys.has('down')) { ix += 1; iy += 1; }
  if (keys.has('left')) { ix -= 1; iy += 1; }
  if (keys.has('right')) { ix += 1; iy -= 1; }
  if (PC.joy && (PC.joy.dx || PC.joy.dy)) { const jx = PC.joy.dx, jy = PC.joy.dy; ix += jx + jy; iy += jy - jx; }
  const il = Math.hypot(ix, iy); if (il) { ix /= il; iy /= il; }
  const moving = updPlayer(dt, ix, iy);
  S.pos.x = player.x; S.pos.y = player.y;
  stepT -= dt; if (moving && stepT <= 0) { sample('step'); stepT = PC.st === 'block' ? .6 : .32; }
  revealT -= dt; if (revealT <= 0) { reveal(player.x, player.y); revealT = .4; }
  const an = areaAt(player.x, player.y);
  if (an !== areaName) { if (areaName) areaBanner(an); areaName = an; if (!RT.boss) music(mapSong()); }
  updateFauna(dt);
  if (updEncounters(dt)) return;
  updShots(dt);
  const near = PC.st === 'dead' ? null : nearestInteract();
  if (near && mode === 'map') { ui.prompt.textContent = (COARSE ? 'Touche · ' : 'E · ') + near.label; show(ui.prompt, true); }
  else show(ui.prompt, false);
}

// ------------------------------------------------------------------ carte : rendu
function drawShadow(x, y, w) { ctx.fillStyle = 'rgba(10,12,25,.35)'; ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y), w, w * .42, 0, 0, 7); ctx.fill(); }
// zones d'attaque annoncées au sol (polygones calculés dans le repère du monde puis projetés)
function drawTele(cx, cy) {
  for (const t of RT.tele) {
    const ox = t.fixed || !t.follow ? t.x : t.follow.x, oy = t.fixed || !t.follow ? t.y : t.follow.y, k = clamp(t.t / t.dur, 0, 1), col = t.col || '255,60,40';
    const poly = (r) => {
      const pts = [];
      if (t.k === 'circle') for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; pts.push([ox + Math.cos(a) * r, oy + Math.sin(a) * r]); }
      else if (t.k === 'arc') { pts.push([ox, oy]); for (let i = 0; i <= 14; i++) { const a = t.ang - t.spread + i / 14 * t.spread * 2; pts.push([ox + Math.cos(a) * r, oy + Math.sin(a) * r]); } }
      else { const c = Math.cos(t.ang), s = Math.sin(t.ang), w = t.w / 2; pts.push([ox - s * w, oy + c * w], [ox + c * r - s * w, oy + s * r + c * w], [ox + c * r + s * w, oy + s * r - c * w], [ox + s * w, oy - c * w]); }
      ctx.beginPath(); pts.forEach(([u, v], i) => { const q = iso(u, v); i ? ctx.lineTo(q.x - cx, q.y - cy) : ctx.moveTo(q.x - cx, q.y - cy); }); ctx.closePath();
    };
    poly(t.r); ctx.fillStyle = `rgba(${col},.12)`; ctx.fill(); ctx.strokeStyle = `rgba(${col},.7)`; ctx.lineWidth = 1; ctx.stroke();
    poly(t.k === 'line' ? t.r * k : t.r * (.15 + .85 * k)); ctx.fillStyle = `rgba(${col},${.18 + .25 * k})`; ctx.fill();
  }
}
function drawBar(x, y, w, v, col) {
  ctx.fillStyle = '#05070f'; ctx.fillRect(Math.round(x - w / 2 - 1), Math.round(y - 1), w + 2, 4);
  ctx.fillStyle = col; ctx.fillRect(Math.round(x - w / 2), Math.round(y), Math.max(0, Math.round(w * v)), 2);
}
// pièces du Fantasy tileset : une grande pièce passe devant le héros tant qu'il n'est pas sorti de son emprise par l'avant
function boxDepth(o) {
  const pd = player.x + player.y, front = player.x >= o.tx + o.fu || player.y >= o.ty + o.fv;
  return front ? Math.min(o.depth, pd - .01) : Math.max(o.depth, pd + .01);
}
function drawFts(o, time, cx, cy, lamps) {
  const a = FTS[o.n], im = IMG['fts/' + o.n]; if (!a || !im) return;
  const q = o.house ? iso(o.tx, o.ty) : iso(o.tx + o.fu / 2, o.ty + o.fv / 2);
  const x = Math.round(q.x - cx), y = Math.round(q.y - cy);
  if (o.n === 'torch') {
    const p = FTS.post, pi = IMG['fts/post']; if (pi) ctx.drawImage(pi, x - p[0], y - p[1]);
    const f = Math.floor(time * 12 + o.tx * 3) % a[2];
    ctx.drawImage(im, f * a[3], 0, a[3], im.height, x - a[0], y - a[1], a[3], im.height);
    lamps.push([x, y - a[1] + im.height * .55]);
  } else if (a[2] > 1) {
    const f = Math.floor(time * 10) % a[2];
    ctx.drawImage(im, f * a[3], 0, a[3], im.height, x - a[0], y - a[1], a[3], im.height);
  } else ctx.drawImage(im, x - a[0], y - a[1]);
}
function drawMap(time) {
  const p = iso(player.x, player.y);
  const tx = p.x - VW / 2, ty = p.y - VH / 2 - 8;
  camX = lerp(camX, tx, .15); camY = lerp(camY, ty, .15);
  if (Math.abs(camX - tx) > 400 || Math.abs(camY - ty) > 400) { camX = tx; camY = ty; }
  let sx0 = 0, sy0 = 0;
  if (RT.shake > .3 && !REDUCED) { sx0 = Math.round(rnd(-RT.shake, RT.shake)); sy0 = Math.round(rnd(-RT.shake, RT.shake) * .6); }
  RT.shake *= .86;
  const cx = Math.round(camX) + sx0, cy = Math.round(camY) + sy0;
  const gr = ctx.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, '#141a3a'); gr.addColorStop(1, '#0a0d1c');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH);
  // étoiles
  ctx.fillStyle = '#c9d2ff';
  for (let i = 0; i < 60; i++) { const sx = ((i * 97.3 - cx * .2) % VW + VW) % VW, sy = ((i * 53.7 - cy * .2) % VH + VH) % VH; if ((i + Math.floor(time * 2)) % 9) ctx.fillRect(Math.round(sx), Math.round(sy), 1, 1); }
  drawGround(cx, cy, time);
  const inView = (u, v, m = 160) => { const q = iso(u, v); return q.x - cx > -m && q.x - cx < VW + m && q.y - cy > -m && q.y - cy < VH + m * 1.5; };
  // reflets de l'eau, bouillonnement de la lave
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 0; i < WATER.length; i += 2) {
    const [wx, wy] = WATER[i]; if (!inView(wx, wy, 20)) continue;
    const ph = (time * .8 + wx * .37 + wy * .61) % 3;
    if (ph < .5) { const q = iso(wx + .3 + ph * .3, wy + .5); ctx.fillRect(Math.round(q.x - cx), Math.round(q.y - cy), 3, 1); }
  }
  for (let i = 0; i < LAVA.length; i++) {
    const [wx, wy] = LAVA[i]; if (!inView(wx, wy, 20)) continue;
    const ph = (time * 1.3 + wx * .53 + wy * .29) % 2.2;
    if (ph < .6) { const q = iso(wx + .5, wy + .5); ctx.fillStyle = `rgba(255,${200 + (i % 50)},90,${.8 - ph})`; ctx.fillRect(Math.round(q.x - cx - 1), Math.round(q.y - cy - ph * 6), 2, 2); }
  }
  drawTele(cx, cy);
  // butin au sol : un faisceau de la couleur de sa rareté
  for (const l of RT.loot) {
    if (!inView(l.x, l.y, 40)) continue;
    const q = iso(l.x, l.y), x = Math.round(q.x - cx), y = Math.round(q.y - cy), col = l.it ? rarCol(l.it) : '#7fe08a';
    const g2 = ctx.createLinearGradient(0, y - 46, 0, y); g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(1, col);
    ctx.globalAlpha = .55 + Math.sin(time * 4 + l.x) * .15; ctx.fillStyle = g2; ctx.fillRect(x - 1, y - 46, 3, 46); ctx.globalAlpha = 1;
    ctx.fillStyle = '#05070f'; ctx.fillRect(x - 4, y - 4, 8, 6); ctx.fillStyle = col; ctx.fillRect(x - 3, y - 3, 6, 4);
    if (Math.hypot(player.x - l.x, player.y - l.y) < 3.5) {
      const name = l.it ? l.it.name : 'Potion';
      ctx.font = '8px "Pixelify Sans",sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#05070f'; ctx.fillText(name, x + 1, y - 49); ctx.fillStyle = col; ctx.fillText(name, x, y - 50);
    }
  }
  // liste triée
  const L = [];
  for (const o of OBJ) if (!o.decal && inView(o.u, o.v)) L.push({ d: o.fts && (o.fu > 1 || o.fv > 1) ? boxDepth(o) : o.depth, o, k: 'obj' });
  for (const n of NPCS) if ((!n.cond || n.cond()) && inView(n.x, n.y)) L.push({ d: n.x + n.y, o: n, k: 'npc' });
  for (const f of MAPFOES) if (f.on && !f.enc && inView(f.x, f.y)) L.push({ d: f.x + f.y, o: f, k: 'foe' });
  for (const a of RT.actors) if (inView(a.x, a.y)) L.push({ d: a.x + a.y, o: a, k: 'act' });
  for (const a of FAUNA) if (inView(a.x, a.y)) L.push({ d: a.x + a.y, o: a, k: 'fauna' });
  for (const c of CHESTS) if (inView(c.x, c.y)) L.push({ d: c.x + c.y, o: c, k: 'chest' });
  L.push({ d: player.x + player.y, o: player, k: 'pl' });
  if (!S.flags.barrierOpen) L.push({ d: BRIDGE.x + BRIDGE.y + .5, k: 'bar' });
  L.sort((a, b) => a.d - b.d);
  const lamps = [], runes = [], hkey = H().sprite, hs = scaleOf(hkey);
  for (const it of L) {
    if (it.k === 'obj') {
      if (it.o.fts) { drawFts(it.o, time, cx, cy, lamps); continue; }
      const o = it.o, im = IMG['env/' + o.n], b = BOX['e:' + o.n]; if (!im || !b) continue;
      const q = iso(o.u, o.v);
      ctx.drawImage(im, Math.round(q.x - b.cx - cx), Math.round(q.y + o.oy - (b.y1 + 1) - cy));
      if (o.n === 'lamp') lamps.push([q.x - cx, q.y + o.oy - b.h + 6 - cy]);
      if (o.n === 'waystone') runes.push([q.x - cx, q.y + o.oy - b.h * .6 - cy, WAYSTONES.find(w => w.x === o.tx && w.y === o.ty)]);
    } else if (it.k === 'chest') {
      const c = it.o, open = S.opened.includes(c.id), im = IMG[open ? 'env/chest_open' : 'env/chest']; if (!im) continue;
      const q = iso(c.x, c.y);
      ctx.drawImage(im, Math.round(q.x - im.width / 2 - cx), Math.round(q.y - im.height + 8 - cy));
      if (!open && Math.floor(time * 2 + c.x) % 4 === 0) { ctx.fillStyle = '#fff6c8'; ctx.fillRect(Math.round(q.x - cx + 8), Math.round(q.y - cy - 24), 1, 3); ctx.fillRect(Math.round(q.x - cx + 7), Math.round(q.y - cy - 23), 3, 1); }
    } else if (it.k === 'bar') {
      const q = iso(BRIDGE.x, BRIDGE.y);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g2 = ctx.createRadialGradient(q.x - cx, q.y - cy - 20, 4, q.x - cx, q.y - cy - 20, 70); g2.addColorStop(0, 'rgba(150,80,255,.45)'); g2.addColorStop(1, 'rgba(150,80,255,0)');
      ctx.fillStyle = g2; ctx.fillRect(q.x - cx - 80, q.y - cy - 100, 160, 160); ctx.restore();
      drawFx(ctx, 'sigil', time * 8 % 8, q.x - cx, q.y - cy - 22 + Math.sin(time * 2) * 3, 1.1);
    } else if (it.k === 'fauna') {
      const e = it.o, q = iso(e.x, e.y);
      drawChar(ctx, e.sprite, e.anim, time + e.t, q.x - cx, q.y - cy, false, FAUNA_KINDS[e.sprite].scale * CS * 1.15, { row: e.row });
    } else if (it.k === 'act') {
      const a = it.o, q = iso(a.x, a.y), x = q.x - cx, y = q.y - cy, b = BOX['s:' + a.sprite];
      const fly = a.fly ? -10 + Math.sin(time * 4 + a.x) * 2 : 0;
      if (!SPRITES[a.sprite].dirs && !(a.dead && a.deadT > 1.2)) drawShadow(x, y, Math.max(5, (b?.w || 30) * a.ds * .32));
      const warn = a.st === 'wind' && Math.floor(time * 14) % 2;
      drawChar(ctx, a.sprite, a.anim, a.t, x, y + fly, !!a.flip, a.ds, { tint: a.status.burn ? '#ff7a2a' : a.status.stun ? '#ffe08a' : a.tint, flash: Math.max(a.flash, warn ? .35 : 0), hold: a.dead, alpha: a.dead ? clamp(1.8 - a.deadT, 0, 1) : 1, row: a.row });
      if (!a.dead) {
        const top = Math.round(y + fly - a.hgt - 5);
        if (a.st === 'wind') { ctx.fillStyle = '#ff5a3a'; ctx.font = '10px "Pixelify Sans",sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!', Math.round(x), top - 4); }
        if (!a.boss && (a.aggro || a.hurtT > 0)) {
          drawBar(x, top, 22, a.hp / a.max, '#e5484d');
          if (Math.hypot(player.x - a.x, player.y - a.y) < 5) { ctx.font = '7px "Pixelify Sans",sans-serif'; ctx.textAlign = 'center'; const gap = a.lvl - S.lvl; ctx.fillStyle = '#05070f'; ctx.fillText('Niv. ' + a.lvl, Math.round(x) + 1, top - 2); ctx.fillStyle = gap >= 3 ? '#ff6b6b' : gap >= 1 ? '#ffd36b' : '#cfe3ff'; ctx.fillText('Niv. ' + a.lvl, Math.round(x), top - 3); }
        }
        if (a.status.stun) for (let i = 0; i < 3; i++) { const ang = time * 6 + i * 2.1; ctx.fillStyle = '#ffe08a'; ctx.fillRect(Math.round(x + Math.cos(ang) * 6), Math.round(top + 2 + Math.sin(ang) * 2), 2, 2); }
      }
    } else if (it.k === 'pl') {
      const q = iso(player.x, player.y), x = q.x - cx, y = q.y - cy;
      for (const g of RT.ghosts) { const gq = iso(g.x, g.y); drawChar(ctx, hkey, g.anim, g.t, gq.x - cx, gq.y - cy, g.flip, hs, { alpha: g.a, tint: '#8fb8ff' }); }
      if (!SPRITES[hkey].dir8) drawShadow(x, y, 7);
      const free = player.anim === 'idle' || player.anim === 'walk';
      const rolling = PC.st === 'roll';
      drawChar(ctx, hkey, player.anim, free ? time : player.t, x, y, !!player.flip, hs, { row: player.row, flash: player.flash, hold: PC.st === 'dead', alpha: rolling && !isKnight() ? .55 : 1, tint: PC.status.guard ? '#7fb8ff' : PC.status.poison ? '#b07aff' : null });
      if (PC.status.guard) { ctx.strokeStyle = `rgba(140,200,255,${.35 + Math.sin(time * 5) * .15})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y - 14), 13, 20, 0, 0, 7); ctx.stroke(); }
    } else {
      const e = it.o, q = iso(e.x, e.y);
      const key = e.sprite, sc = it.k === 'foe' ? e.scale * CS : scaleOf(key);
      if (!SPRITES[key].dirs && !SPRITES[key].dir8) drawShadow(q.x - cx, q.y - cy, Math.max(5, (BOX['s:' + key]?.w || 30) * sc * .32));
      const fly = key === 'eye' || key === 'wisp' || key === 'jinn' ? -10 + Math.sin(time * 4 + e.x) * 2 : 0;
      const blink = it.k === 'foe' && e.cool > 0 && Math.floor(time * 10) % 2;
      drawChar(ctx, key, e.anim || 'idle', time + (e.t || 0), q.x - cx, q.y - cy + fly, !!e.flip, sc, { tint: e.tint, alpha: blink ? .45 : 1, row: it.k === 'npc' && SPRITES[key].dir8 ? npcRow(e) : e.row });
      if (it.k === 'foe') {
        const top = Math.round(q.y - cy - BOX['s:' + key].h * sc - 6 + fly);
        ctx.font = '8px "Pixelify Sans",sans-serif'; ctx.textAlign = 'center';
        if (FOES[e.group[0]].boss) { ctx.fillStyle = '#ff5a5a'; ctx.fillText('!', Math.round(q.x - cx), top + Math.round(Math.sin(time * 5) * 2)); }
        else if (e.lvl && Math.hypot(player.x - e.x, player.y - e.y) < 6) {
          const gap = e.lvl - S.lvl;
          ctx.fillStyle = '#05070f'; ctx.fillText('Niv. ' + e.lvl, Math.round(q.x - cx) + 1, top + 1);
          ctx.fillStyle = gap >= 3 ? '#ff6b6b' : gap >= 1 ? '#ffd36b' : '#cfe3ff'; ctx.fillText('Niv. ' + e.lvl, Math.round(q.x - cx), top);
        }
      }
    }
  }
  // projectiles, effets, chiffres
  for (const s of RT.shots) {
    const q = iso(s.x, s.y), d = FX[s.key], travel = s.key === 'fireball' ? [1, 5] : [0, 4];
    drawFx(ctx, s.key, travel[0] + Math.floor(s.t * d[4]) % (travel[1] - travel[0] + 1), q.x - cx, q.y - cy - s.h, s.scale, s.vx - s.vy < 0);
  }
  for (const f of RT.fx) {
    f.t += FDT;
    if (f.k === 'meteor') {
      const k = Math.min(1, f.t / f.dur), q = iso(f.x, f.y), x = lerp(q.x + 140, q.x, k) - cx, y = lerp(q.y - 260, q.y, k) - cy;
      const im = IMG['fx/fire_' + (1 + Math.floor(f.t * 14) % 8)];
      if (im) { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(260, -140) - Math.PI); const s = .2; ctx.drawImage(im, -im.width * s * .2, -im.height * s / 2, im.width * s, im.height * s); ctx.restore(); }
      f.done = k >= 1; continue;
    }
    const q = iso(f.x, f.y), fr = f.from + f.t * f.fps;
    drawFx(ctx, f.key, fr, q.x - cx, q.y - cy - f.h, f.scale, f.flip);
    f.done = fr >= f.n;
  }
  RT.fx = RT.fx.filter(f => !f.done);
  ctx.textAlign = 'center';
  for (const pp of RT.pops) {
    pp.t += FDT;
    const k = pp.t / 1.1, q = iso(pp.x, pp.y), x = Math.round(q.x - cx), y = Math.round(q.y - cy - pp.h - k * 16);
    ctx.globalAlpha = clamp(1.6 - k * 1.6, 0, 1); ctx.font = `${pp.big ? 11 : 9}px "Pixelify Sans",sans-serif`;
    ctx.fillStyle = '#05070f'; ctx.fillText(pp.text, x + 1, y + 1); ctx.fillStyle = pp.color; ctx.fillText(pp.text, x, y);
    ctx.globalAlpha = 1; pp.done = k >= 1;
  }
  RT.pops = RT.pops.filter(pp => !pp.done);
  // lumières
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [lx, ly] of lamps) { const r = 34 + Math.sin(time * 9 + lx) * 2; const g3 = ctx.createRadialGradient(lx, ly, 1, lx, ly, r); g3.addColorStop(0, 'rgba(255,190,90,.5)'); g3.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = g3; ctx.fillRect(lx - r, ly - r, r * 2, r * 2); }
  for (const [lx, ly, w] of runes) { if (!w || !S.flags['ws_' + w.id]) continue; const r = 26 + Math.sin(time * 3) * 3; const g3 = ctx.createRadialGradient(lx, ly, 1, lx, ly, r); g3.addColorStop(0, 'rgba(90,200,255,.55)'); g3.addColorStop(1, 'rgba(60,140,255,0)'); ctx.fillStyle = g3; ctx.fillRect(lx - r, ly - r, r * 2, r * 2); }
  const bio = bioAt(player.x, player.y);
  // lucioles (vallée, plaines, marais)
  if (bio <= B_TOWN || bio === B_SWAMP) for (let i = 0; i < 40; i++) {
    const u = (i * 7.3) % N, v = (i * 13.1 + 5) % N;
    if (!inView(u, v, 40)) continue;
    const q = iso(u + Math.sin(time * .5 + i) * 1.2, v + Math.cos(time * .4 + i * 2) * 1.2), a = (Math.sin(time * 2 + i) + 1) / 2;
    ctx.fillStyle = bio === B_SWAMP ? `rgba(160,255,140,${a * .8})` : `rgba(255,230,120,${a * .8})`; ctx.fillRect(Math.round(q.x - cx), Math.round(q.y - cy - 20 - Math.sin(time + i) * 6), 2, 2);
  }
  ctx.restore();
  // météo de la région : braises, neige, brume
  if (!REDUCED) {
    if (bio === B_ASH) for (let i = 0; i < 40; i++) { const x = (i * 97 + time * (8 + i % 5) * 3) % (VW + 20), y = VH - ((time * (14 + i % 7) * 2 + i * 53) % (VH + 20)); ctx.fillStyle = `rgba(255,${120 + (i * 7) % 90},40,${.5 + (i % 3) * .15})`; ctx.fillRect(Math.round(x), Math.round(y), 1 + (i % 2), 1 + (i % 2)); }
    if (bio === B_SNOW) for (let i = 0; i < 70; i++) { const x = (i * 83 + Math.sin(time + i) * 14 + time * 10) % (VW + 20), y = (time * (16 + i % 9) * 1.6 + i * 41) % (VH + 20); ctx.fillStyle = `rgba(255,255,255,${.55 + (i % 3) * .15})`; ctx.fillRect(Math.round(x), Math.round(y), 1 + (i % 3 === 0), 1 + (i % 3 === 0)); }
  }
  const mist = bio === B_SWAMP ? 'rgba(160,210,170,.13)' : bio === B_ASH ? 'rgba(80,60,60,.12)' : bio === B_SNOW ? 'rgba(230,240,255,.12)' : 'rgba(210,220,255,.09)';
  for (let i = 0; i < 3; i++) {
    const mx = ((time * (8 + i * 5) + i * 300) % (VW + 400)) - 200, my = VH * (.25 + i * .28);
    const g4 = ctx.createRadialGradient(mx, my, 10, mx, my, 220); g4.addColorStop(0, mist); g4.addColorStop(1, 'rgba(210,220,255,0)');
    ctx.fillStyle = g4; ctx.fillRect(mx - 220, my - 220, 440, 440);
  }
  const vg = ctx.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * .35, VW / 2, VH / 2, Math.max(VW, VH) * .75);
  vg.addColorStop(0, 'rgba(5,7,15,0)'); vg.addColorStop(1, 'rgba(5,7,15,.6)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, VW, VH);
  // barre du boss
  const boss = RT.actors.find(a => a.boss && a.aggro && !a.dead);
  if (boss) {
    const w = Math.min(320, VW * .55), x = VW / 2, y = 18;
    ctx.font = '10px "Pixelify Sans",sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#05070f'; ctx.fillText(boss.name, x + 1, y - 3); ctx.fillStyle = '#ffd9b0'; ctx.fillText(boss.name, x, y - 4);
    ctx.fillStyle = '#05070f'; ctx.fillRect(Math.round(x - w / 2 - 2), y, w + 4, 8);
    ctx.fillStyle = '#5a1418'; ctx.fillRect(Math.round(x - w / 2), y + 2, w, 4);
    ctx.fillStyle = '#e5484d'; ctx.fillRect(Math.round(x - w / 2), y + 2, Math.round(w * boss.hp / boss.max), 4);
  }
  // manette tactile
  if (PC.joy) {
    const j = PC.joy;
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(j.x0, j.y0, 26, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(j.x0 + j.dx * 22, j.y0 + j.dy * 22, 10, 0, 7); ctx.fill();
  }
}

// ------------------------------------------------------------------ combat en temps réel
// Les monstres vivent sur la carte : on les affronte directement, à l'épée, au bouclier, à la roulade et aux sorts.
const CS = .62; // échelle des personnages sur la carte
const scaleOf = key => SPRITES[key].ms ?? CS;
const RT = { enc: new Map(), actors: [], fx: [], pops: [], shots: [], tele: [], loot: [], timers: [], ghosts: [], shake: 0, stop: 0, start: null, calm: 99, pactT: 3, deadT: 0, dead: false, boss: false };
const PC = { st: 'free', t: 0, dur: 0, combo: 0, comboT: 0, queued: false, stam: 100, stamT: 0, aim: { x: .7071, y: .7071 }, cds: {}, status: {}, used: {}, potT: 0, blockT: 0, inv: 0, input: [0, 0], mpAcc: 0, hpAcc: 0, ghostT: 0, joy: null };
const STAM_MAX = 100;
const RANGED = { shaman: 1, malkar: 1, wisp: 1, jinn: 1, naga: 1, morgwen: 1, eye: 1 };
const KN_ANIM = { shield: 'block', rampart: 'guard', whirl: 'atk3', judgment: 'atk2', steelstorm: 'atk3', rally: 'atk' };
const BASIC = { id: 'basic', mult: 1, kind: 'atk' }, BASIC_M = { id: 'bolt', mult: .55, kind: 'mag' };
const angDiff = (a, b) => { const d = Math.abs(a - b) % (Math.PI * 2); return d > Math.PI ? Math.PI * 2 - d : d; };
const isKnight = () => S.hero === 'knight';
const alive = () => RT.actors.filter(a => !a.dead);
const anOr = (f, a, b = 'atk') => SPRITES[f.sprite].anims[a] ? a : b;
function heroSkills() { return [...H().skills, ...talentNodes().filter(n => n.skill && tRank(n.id)).map(n => n.skill)]; }
const skillCd = s => Math.max(1.5, s.cost * .35);

// un groupe placé plus haut que le niveau naturel de ses monstres est renforcé
function makeFoe(k, lvl) {
  const d = FOES[k], dl = lvl && d.lv ? Math.max(0, lvl - d.lv) : 0;
  const hp = Math.round(d.hp * (1 + .2 * dl)), ma = 1 + .13 * dl;
  return { k, name: d.name, lvl: (d.lv || 1) + dl, sprite: d.sprite, hp, max: hp, atk: Math.round(d.atk * ma), mag: Math.round((d.mag || d.atk) * ma), def: Math.round(d.def + dl),
    xp: Math.round(d.xp * (1 + .18 * dl)), gold: Math.round(d.gold * (1 + .15 * dl)), ai: d.ai, onceAi: d.once, arcane: d.arcane, burns: d.burns,
    tint: d.tint, boss: d.boss, status: {}, used: {}, anim: 'idle', t: Math.random(), flash: 0, dead: false };
}
function makeActor(k, lvl, x, y, enc) {
  const a = makeFoe(k, lvl), d = FOES[k];
  const ds = (d.mapScale || d.scale || 1) * CS, b = BOX['s:' + a.sprite] || { w: 40, h: 40 };
  // en temps réel le héros frappe bien plus souvent qu'au tour par tour : les monstres ont plus de PV
  a.max = a.hp = Math.round(a.hp * (a.boss ? 2.4 : 2.2));
  return Object.assign(a, { x, y, hx: x, hy: y, tx: x, ty: y, enc, ds, rad: clamp(b.w * ds / 70, .25, 1.2), hgt: b.h * ds,
    ranged: !!RANGED[k], fly: !!d.fly || a.sprite === 'jinn', spd: k === 'boar' ? 2.7 : d.fly ? 2.2 : a.boss ? 2.1 : 1.9,
    st: 'idle', stT: 0, cd: rnd(.6, 1.4), wait: rnd(0, 2), aggro: false, flip: true, row: 2, rate: 1, kx: 0, ky: 0, deadT: 0, hurtT: 0 });
}
function setA(a, an, rate = 1) { a.anim = an; a.t = 0; a.rate = rate; }
const animDone = (key, e) => { const a = animOf(key, e.anim); return e.t * a[2] >= a[1]; };

// --- rencontres : un groupe de monstres réveillé autour d'un point
function spawnEnc(id, group, opts, cx, cy, mf) {
  const enc = { id, opts, mf, actors: [], aggro: false, cool: mf ? mf.cool : 0, boss: !!opts.boss || group.some(k => FOES[k].boss), hx: cx, hy: cy, lx: cx, ly: cy };
  group.forEach((k, i) => {
    const ang = i / group.length * 6.28 + .6, rr = i ? 1.2 : 0;
    let x = cx + Math.cos(ang) * rr, y = cy + Math.sin(ang) * rr;
    if (!canStand(x, y)) { x = cx; y = cy; }
    const a = makeActor(k, opts.lvl, x, y, enc);
    if (opts.weak) { a.def = 3; a.hp = Math.round(a.max * .85); }
    if (opts.burnAll) { a.status.burn = { t: 3, tick: 1 }; a.hp = Math.round(a.hp * .9); }
    enc.actors.push(a); RT.actors.push(a);
  });
  RT.enc.set(id, enc); if (mf) mf.enc = enc;
  return enc;
}
function despawnEnc(enc) {
  RT.enc.delete(enc.id);
  RT.actors = RT.actors.filter(a => a.enc !== enc);
  RT.tele = RT.tele.filter(t => !t.follow || t.follow.enc !== enc);
  if (enc.mf) { enc.mf.enc = null; enc.mf.x = enc.mf.hx; enc.mf.y = enc.mf.hy; enc.mf.cool = Math.max(enc.mf.cool, 3); }
}
function aggroEnc(enc) {
  if (enc.aggro) return;
  enc.aggro = true;
  for (const a of enc.actors) { a.aggro = true; a.st = 'chase'; a.cd = rnd(.5, 1.3); }
  if (!RT.start) RT.start = { x: player.x, y: player.y, hp: S.hp, mp: S.mp, items: { ...S.items } };
}
// API des scènes de l'histoire : le groupe apparaît là où il attend et attaque aussitôt
function startBattle(group, opts) {
  const old = RT.enc.get(opts.id); if (old) despawnEnc(old);
  const mf = opts.mapFoe || MAPFOES.find(m => m.id === opts.id), npc = NPCS.find(n => n.id === opts.id);
  const c = mf ? [mf.x, mf.y] : npc ? [npc.x, npc.y] : [player.x + 1.5, player.y];
  if (mf) mf.cool = 0;
  const enc = spawnEnc(opts.id, group, opts, c[0], c[1], mf);
  aggroEnc(enc);
  if (enc.boss) banner(enc.actors[0].name, true);
  show(ui.prompt, false);
  return enc;
}
function encWon(enc) {
  RT.enc.delete(enc.id);
  const opts = enc.opts, mf = enc.mf;
  // butin : pièce fixe éventuelle, puis objets générés au niveau des monstres, posés au sol
  const drop = opts.drop || (mf && mf.drop), got = [];
  if (drop && EQUIP[drop] && !S.inv.some(i => i.fixed === drop)) got.push(fixedItem(drop));
  const lv = Math.max(...enc.actors.map(f => f.lvl || 1));
  let n = Math.random() < .3 + .12 * enc.actors.length ? 1 : 0;
  if (enc.boss) n += 2;
  for (let i = 0; i < n; i++) got.push(genItem(lv + rnd(-1, 1.2), { min: enc.boss && i < 2 ? 'rare' : 'common' }));
  got.forEach((it, i) => dropLoot(enc.lx, enc.ly, { it }, i));
  if (Math.random() < .18) dropLoot(enc.lx, enc.ly, { potion: 1 }, got.length);
  if (mf) { mf.enc = null; if (mf.respawn) S.killed[mf.id] = Date.now(); else if (!S.defeated.includes(mf.id)) S.defeated.push(mf.id); mf.on = false; }
  else if (!S.defeated.includes(opts.id)) S.defeated.push(opts.id);
  if (enc.boss) { banner('Victoire !'); sfx('win'); }
  hud(); save();
  if (opts.onWin) setTimeout(() => { if (S) opts.onWin(); }, enc.boss ? 1400 : 250);
}
function resetCombat() {
  for (const e of [...RT.enc.values()]) despawnEnc(e);
  RT.shots = []; RT.tele = []; RT.timers = []; RT.fx = []; RT.ghosts = [];
  for (const f of MAPFOES) f.cool = Math.max(f.cool, 3);
}
function dropLoot(x, y, o, i = 0) {
  const ang = i * 2.1 + rnd(0, 1), r = i ? .7 + i * .15 : .2;
  let lx = x + Math.cos(ang) * r, ly = y + Math.sin(ang) * r;
  if (!canStand(lx, ly)) { lx = x; ly = y; }
  RT.loot.push({ x: lx, y: ly, t: 0, ...o });
}
function pickLoot(l) {
  l.done = true;
  if (l.it) {
    const it = addItem(l.it);
    if (it) { popAt(player.x, player.y, 46, it.name, rarCol(it)); toast((isEquipped(it) ? 'Équipé : ' : 'Butin : ') + it.name); }
    sfx('coin');
  } else if (l.potion) { S.items.potion = (S.items.potion || 0) + 1; popAt(player.x, player.y, 46, '+1 Potion', '#7fe08a'); sfx('coin'); }
  save(); hud();
}

// --- effets dans le monde
function fxAt(key, x, y, h, scale = .5, flip = false, fps, from = 0) { const d = FX[key]; RT.fx.push({ key, x, y, h, t: 0, fps: fps || d[4], n: d[3], from, scale, flip }); }
function popAt(x, y, h, text, color = '#fff', big = false) { RT.pops.push({ x, y, h, text, color, t: 0, big }); }
const popP = (text, color, big) => popAt(player.x, player.y, 40 + (RT.pops.filter(p => p.t < .3).length % 3) * 10, text, color, big);
const popA = (a, text, color, big) => popAt(a.x, a.y, a.hgt + 8 + (a.fly ? 12 : 0), text, color, big);
const later = (t, fn) => RT.timers.push({ t, fn });
const screenFlip = (dx, dy) => dx - dy < 0;
// rangée d'une planche à 8 directions (0 est, puis sens horaire à l'écran) pour un déplacement (dx, dy) dans le monde
const dirRow = (dx, dy) => ((Math.round(Math.atan2((dx + dy) * .5, dx - dy) / (Math.PI / 4)) % 8) + 8) % 8;
// un villageois se tourne vers le héros quand il approche
const npcRow = e => Math.hypot(player.x - e.x, player.y - e.y) < 4.5 ? dirRow(player.x - e.x, player.y - e.y) : (e.flip ? 3 : 1);

// --- héros : visée, coups, sorts
function setAim(dx, dy) {
  const l = Math.hypot(dx, dy); if (l < .01) return;
  PC.aim = { x: dx / l, y: dy / l };
  if (Math.abs(dx - dy) > .01) player.flip = screenFlip(dx, dy);
  player.row = dirRow(dx, dy);
}
function nearestFoe(range, from = player) {
  let best = null, bd = range;
  for (const a of RT.actors) if (!a.dead) { const d = Math.hypot(a.x - from.x, a.y - from.y) - a.rad; if (d < bd) { bd = d; best = a; } }
  return best;
}
function aimAt(range) { const t = nearestFoe(range); if (t) setAim(t.x - player.x, t.y - player.y); return t; }
function heroAnim(an, rate = 1) { player.anim = an; player.t = 0; player.rate = rate; }
const canAct = () => PC.st === 'free' || PC.st === 'block';
function slashFx(scale, flipV) { fxAt('slashH', player.x + PC.aim.x * .8, player.y + PC.aim.y * .8, 16, scale, player.flip !== !!flipV); }
function heroMelee(range, arc, s, att, factor = 1, o = {}) {
  const aa = Math.atan2(PC.aim.y, PC.aim.x); let n = 0;
  for (const a of RT.actors) {
    if (a.dead) continue;
    const dx = a.x - player.x, dy = a.y - player.y, d = Math.hypot(dx, dy) - a.rad;
    if (d > range || (d > .35 && angDiff(Math.atan2(dy, dx), aa) > arc)) continue;
    strikeRT(a, s, att, factor, o); n++;
  }
  if (n) sfx('hit');
  return n;
}
function heroBasic(tp) {
  if (!S || PC.st === 'dead') return;
  if ((PC.st === 'atk' || PC.st === 'cast') && PC.t > PC.dur * .3) { PC.queued = true; PC.qtp = tp; return; }
  if (!canAct()) return;
  player.path = []; pendingSpot = null;
  if (tp) setAim(tp.x - player.x, tp.y - player.y); else aimAt(isKnight() ? 3 : 9);
  if (isKnight()) {
    const stage = PC.comboT > 0 ? (PC.combo + 1) % 3 : 0; PC.combo = stage;
    const an = ['atk', 'atk2', 'atk3'][stage], dur = animDur('knight', an) / 1000;
    Object.assign(PC, { st: 'atk', t: 0, dur, hitAt: dur * .4, hit: false, lunge: stage === 2 ? 2.6 : 1.6, queued: false,
      onHit: () => { sfx('slash'); slashFx(stage === 2 ? .5 : .42, stage === 1); heroMelee(1.3 + (stage === 2 ? .3 : 0), stage === 2 ? 1.5 : 1.15, BASIC, heroAtk(), [.45, .5, .85][stage], { kb: stage === 2 ? 3 : 1, heavy: stage === 2 }); } });
    heroAnim(an);
  } else {
    const key = H().sprite, ad = animDur(key, 'atk') / 1000, dur = Math.min(.5, ad);
    const tgt = nearestFoe(10);
    Object.assign(PC, { st: 'cast', t: 0, dur, fireAt: dur * .55, fired: false, lunge: 0, queued: false,
      fire: () => heroShot({ key: S.hero === 'fire' ? 'fireball' : 'arcane', s: BASIC_M, att: S.stats.mag, speed: 10, scale: .3, tgt }) });
    heroAnim('atk', ad / dur);
  }
}
function heroShot(o) {
  const dx = PC.aim.x, dy = PC.aim.y;
  RT.shots.push({ own: 'hero', key: o.key, x: player.x + dx * .45, y: player.y + dy * .45, vx: dx * o.speed, vy: dy * o.speed, speed: o.speed, life: (o.range || 10) / o.speed,
    scale: o.scale || .35, h: 22, s: o.s, att: o.att, factor: o.factor || 1, onHit: o.onHit, tgt: o.tgt, t: 0 });
  sfx(o.key === 'fireball' ? 'fire' : 'magic');
}
function heroRoll() {
  const ok = canAct() || (PC.st === 'atk' && PC.t > PC.hitAt) || (PC.st === 'cast' && PC.fired) || (PC.st === 'hurt' && PC.dur < .5 && PC.t > .1);
  if (!S || !ok || PC.st === 'dead') return;
  if (PC.stam < 22) { popP('Épuisé', '#ffd36b'); return; }
  PC.stam -= 28; PC.stamT = .7;
  let [dx, dy] = PC.input; if (!dx && !dy) { dx = PC.aim.x; dy = PC.aim.y; }
  const l = Math.hypot(dx, dy); PC.rdir = { x: dx / l, y: dy / l }; setAim(dx, dy);
  PC.st = 'roll'; PC.t = 0; PC.queued = false; player.path = []; pendingSpot = null;
  if (isKnight()) { PC.dur = .45; PC.rspd = 3.4 / .45; heroAnim('roll'); fxAt('dust', player.x - PC.rdir.x * .3, player.y - PC.rdir.y * .3, 6, .7, player.flip); }
  else { PC.dur = .26; PC.rspd = 3 / .26; heroAnim('walk', 2.4); fxAt('puff', player.x, player.y, 14, .35); }
  PC.inv = PC.dur * .85;
  sample('step') || tone(320, .08, 'triangle', .03, -120);
}
function heroAtk() { return Math.round(S.stats.atk * (PC.status.rally ? 1.3 : 1)); }
// dégâts du héros : critique et bonus de talents
function heroDmg(att, mult, def, pierce, f, kind) {
  let d = att * mult * 2 - (pierce ? 0 : def);
  d = Math.max(2, d) * rnd(.9, 1.1);
  if (f && f.hp < f.max * .3 && hook('execute')) d *= 1 + hook('execute');
  if (kind === 'mag' && hook('overheat') && S.mp > S.stats.mp * .5) d *= 1 + hook('overheat');
  const crit = Math.random() < .08 + (S.stats.crit || 0) / 100; if (crit) d *= 1.5 + (S.stats.critd || 0) / 100;
  return { d: Math.round(d), crit };
}
function hurtActor(a, d, crit, color, heavy) {
  if (a.dead) return;
  a.hp = Math.max(0, a.hp - d); a.flash = 1; a.hurtT = 3;
  if (crit) fxAt('crit', a.x, a.y, a.hgt * .5, .45);
  popA(a, (crit ? 'Critique ! ' : '') + d, color || (crit ? '#ffd54a' : '#fff'), crit);
  if (!a.aggro) aggroEnc(a.enc);
  if (a.hp <= 0) return killActor(a);
  // les coups lourds interrompent la préparation des monstres ordinaires
  if (!a.boss && (a.st !== 'wind' && a.st !== 'dash' || heavy)) { if (a.st === 'wind') { a.st = 'rec'; a.stT = .35; } setA(a, 'hurt'); }
}
function killActor(a) {
  a.dead = true; a.deadT = 0; setA(a, 'dead');
  const gold = Math.round(a.gold * (1 + (S.stats.gold || 0) / 100));
  S.xp += a.xp; S.gold += gold;
  popAt(a.x, a.y, a.hgt + 22, `+${a.xp} XP · +${gold} or`, '#ffe08a');
  if (hook('siphon')) { S.mp = Math.min(S.stats.mp, S.mp + hook('siphon')); popP(`+${hook('siphon')} PM`, '#8fb8ff'); }
  if (a.status.burn && hook('spread')) for (const o of alive()) if (!o.status.burn && Math.hypot(o.x - a.x, o.y - a.y) < 4) { o.status.burn = { t: 3, tick: 1 }; popA(o, 'Brûlure', '#ff9a4d'); }
  RT.tele = RT.tele.filter(t => t.follow !== a);
  const enc = a.enc; enc.lx = a.x; enc.ly = a.y;
  for (const u of levelUps()) { banner(`Niveau ${S.lvl} !`); toast(u); sfx('lvl'); popP(`Niveau ${S.lvl} !`, '#7fd36b', true); fxAt('spikes', player.x, player.y, 18, 1.2); }
  if (enc.actors.every(o => o.dead) && RT.enc.get(enc.id) === enc) encWon(enc);
  hud();
}
// une frappe du héros sur un ennemi, avec ses effets
function strikeRT(a, s, att, factor = 1, o = {}) {
  if (a.dead) return 0;
  let mult = (s.mult || 1) * factor;
  if (s.combust && a.status.burn) mult *= 2 + hook('combustUp');
  const r = heroDmg(att, mult, a.def * (a.status.guard ? 2 : 1), s.pierce, a, s.kind);
  if (o.kb && !a.boss) { const dx = a.x - player.x, dy = a.y - player.y, l = Math.hypot(dx, dy) || 1; a.kx = dx / l * o.kb; a.ky = dy / l * o.kb; }
  hurtActor(a, r.d, r.crit, o.color, o.heavy || mult >= 1.5);
  if (S.stats.leech) S.hp = Math.min(S.stats.hp, S.hp + Math.max(1, Math.round(r.d * S.stats.leech / 100)));
  const burnCh = s.burn ? s.burn + hook('burnChance') : 0;
  if (!a.dead && burnCh && Math.random() < burnCh) { a.status.burn = { t: s.id === 'firewall' ? 4 : 3, tick: 1 }; popA(a, 'Brûlure', '#ff9a4d'); }
  if (!a.dead && s.kind === 'atk' && hook('bleed') && Math.random() < hook('bleed')) { a.status.bleed = { t: 3, tick: 1 }; popA(a, 'Saignement', '#ff5a6a'); }
  const stun = s.stun ? s.stun + (s.id === 'shield' ? hook('stunUp') : 0) : 0;
  if (!a.dead && stun && Math.random() < (a.boss ? stun * .4 : stun)) { a.status.stun = a.boss ? .8 : 1.6; a.st = 'chase'; RT.tele = RT.tele.filter(t => t.follow !== a); popA(a, 'Étourdi', '#ffd54a'); }
  RT.stop = Math.max(RT.stop, r.crit ? .07 : .035); RT.shake = Math.max(RT.shake, r.crit ? 4 : 2);
  return r.d;
}
// --- techniques
function castSkill(s) {
  if (!S || !s || PC.st === 'dead') return;
  if (s.lvl > S.lvl) { toast(`${s.name} : niveau ${s.lvl} requis`); return; }
  if (PC.cds[s.id] > 0) return;
  if (!canAct()) { if ((PC.st === 'atk' || PC.st === 'cast') && PC.t > PC.dur * .5) PC.queuedSkill = s; return; }
  if (S.mp < s.cost) { popP('PM insuffisants', '#8fb8ff'); sfx('blip'); return; }
  S.mp -= s.cost; PC.cds[s.id] = skillCd(s); PC.queued = false;
  player.path = []; pendingSpot = null;
  const tgt = PC.mouseAim ? null : aimAt(s.kind === 'atk' ? 3.2 : 10);
  if (PC.mouseAim) { setAim(PC.mouseAim.x - player.x, PC.mouseAim.y - player.y); PC.mouseAim = null; }
  const key = H().sprite, st = S.stats;
  let an = isKnight() ? KN_ANIM[s.id] || 'atk' : SPRITES[key].anims[s.anim] ? s.anim : 'atk';
  const full = animDur(key, an) / 1000, lock = Math.min(full, s.kind === 'atk' ? .5 : .75);
  let fire = () => { }, fireAt = lock * .55, lunge = 0;
  if (s.kind === 'guard') {
    fire = () => {
      const up = s.regen ? hook('barrierUp') : hook('guardUp');
      PC.status.guard = { t: (s.turns + (s.regen ? 0 : Math.round(hook('guardUp') * 10))) * 2.5, pct: Math.min(.85, (s.pct || .6) + up), regen: !!s.regen, tick: 2.5 };
      sfx('magic'); fxAt('sigil', player.x, player.y, 18, 1); popP(s.regen ? 'Barrière' : 'Rempart', '#9fd0ff');
    };
    fireAt = .1;
  } else if (s.kind === 'buff') {
    fire = () => { const h = Math.round(st.hp * .3); S.hp = Math.min(st.hp, S.hp + h); PC.status.rally = { t: 8 }; sfx('lvl'); fxAt('spikes', player.x, player.y, 16, 1.1); popP(`+${h} · Force +30 %`, '#ffd36b'); };
  } else if (s.kind === 'heal') {
    fire = () => {
      sfx('heal'); fxAt('hearts', player.x, player.y, 30, 1);
      const amt = Math.round((s.pct ? st.hp * s.pct : st.mag * 1.6 + 18) * (1 + hook('healUp')));
      S.hp = Math.min(st.hp, S.hp + amt); delete PC.status.poison; delete PC.status.stun;
      if (hook('healMana')) S.mp = Math.min(st.mp, S.mp + hook('healMana'));
      if (s.barrier) { PC.status.guard = { t: s.barrier * 2.5, pct: Math.min(.85, .4 + hook('barrierUp')), regen: true, tick: 2.5 }; fxAt('sigil', player.x, player.y, 18, 1); }
      popP('+' + amt, '#7fe08a');
    };
  } else if (s.kind === 'atk') {
    const att = heroAtk();
    if (s.hits) {
      fire = () => {
        for (let k = 0; k < s.hits; k++) later(k * .16, () => {
          const f = pick(alive().filter(a => Math.hypot(a.x - player.x, a.y - player.y) < 3.4)); if (!f) return;
          setAim(f.x - player.x, f.y - player.y); heroAnim(k % 2 ? 'atk2' : 'atk', 1.6); sfx('slash');
          fxAt('slashH', f.x, f.y, f.hgt * .5, .45, k % 2 === 1); strikeRT(f, s, heroAtk(), 1, { kb: 1 }); sfx('hit');
        });
      };
      fireAt = .05;
    } else if (s.all) {
      fire = () => { sfx('slash'); for (let k = 0; k < 4; k++) fxAt('slashH', player.x + Math.cos(k * 1.57) * .9, player.y + Math.sin(k * 1.57) * .9, 14, .45, k % 2 === 0); heroMelee(1.9, Math.PI, s, att, 1, { kb: 3, heavy: true }); RT.shake = 5; };
    } else {
      lunge = s.id === 'shield' ? 4 : 1.5;
      fire = () => {
        if (s.id === 'shield') { fxAt('blockflash', player.x + PC.aim.x * .6, player.y + PC.aim.y * .6, 18, .7, player.flip); sample('clang') || sfx('hit'); }
        else { sfx('slash'); slashFx(.6); }
        if (s.fx) { fxAt(s.fx, player.x + PC.aim.x * 1.3, player.y + PC.aim.y * 1.3, 10, 1.1); RT.shake = 6; }
        heroMelee(s.id === 'judgment' ? 1.9 : 1.4, 1.2, s, att, 1, { kb: s.id === 'shield' ? 5.5 : 3, heavy: true });
      };
      if (s.id === 'shield') { PC.stam = Math.max(0, PC.stam - 15); PC.stamT = .5; }
    }
  } else { // magie
    const att = st.mag;
    if (s.meteor) {
      const c = tgt ? { x: tgt.x, y: tgt.y } : { x: player.x + PC.aim.x * 3.5, y: player.y + PC.aim.y * 3.5 };
      fire = () => {
        RT.tele.push({ k: 'circle', x: c.x, y: c.y, r: 2.3, t: 0, dur: .75, col: '255,170,60' });
        RT.fx.push({ k: 'meteor', x: c.x, y: c.y, t: 0, dur: .75 }); sfx('fire');
        later(.75, () => { RT.shake = 9; fxAt('puff', c.x, c.y, 10, 1.4); for (const a of alive()) if (Math.hypot(a.x - c.x, a.y - c.y) < 2.3 + a.rad) strikeRT(a, s, att, 1, { kb: 3, heavy: true }); sfx('hit'); });
      };
    } else if (s.all && s.anim === 'jet') {
      fire = () => {
        sfx('fire'); const aa = Math.atan2(PC.aim.y, PC.aim.x);
        for (let k = -2; k <= 2; k++) { const ang = aa + k * .25; RT.shots.push({ own: 'vis', key: 'fireball', x: player.x, y: player.y, vx: Math.cos(ang) * 8, vy: Math.sin(ang) * 8, life: .5, scale: .4, h: 18, t: 0 }); }
        later(.18, () => { for (const a of alive()) { const dx = a.x - player.x, dy = a.y - player.y; if (Math.hypot(dx, dy) - a.rad < 4.2 && angDiff(Math.atan2(dy, dx), aa) < .75) { strikeRT(a, s, att); fxAt('puff', a.x, a.y, a.hgt * .4, .6); } } RT.shake = 4; });
      };
    } else if (s.all) { // étoile filante : toutes les cibles proches
      fire = () => {
        alive().filter(a => Math.hypot(a.x - player.x, a.y - player.y) < 8).forEach((a, i) => later(i * .12, () => { if (a.dead) return; fxAt('arcane', a.x, a.y, a.hgt * .5, .55, false, 16, 4); strikeRT(a, s, att); sfx('magic'); }));
        if (s.healSelf) { S.hp = Math.min(st.hp, S.hp + s.healSelf); popP('+' + s.healSelf, '#7fe08a'); fxAt('hearts', player.x, player.y, 30, .9); }
      };
    } else if (s.hits) {
      fire = () => { for (let k = 0; k < s.hits; k++) later(k * .14, () => { const f = pick(alive().filter(a => Math.hypot(a.x - player.x, a.y - player.y) < 9)); if (!f) return; setAim(f.x - player.x, f.y - player.y); heroShot({ key: s.proj || 'arcane', s, att, speed: 13, scale: .32, tgt: f }); }); };
    } else {
      const big = s.id === 'sphere';
      fire = () => {
        heroShot({ key: s.proj || (s.id === 'sphere' ? 'arcane' : 'fireball'), s, att, speed: big ? 6.5 : 10, scale: big ? .55 : .4, tgt,
          onHit: a => {
            const sp = s.id === 'fireball' ? hook('splash') : s.id === 'sphere' ? hook('sphereSplash') : 0;
            if (sp) for (const o of alive()) if (o !== a && Math.hypot(o.x - a.x, o.y - a.y) < 2) { strikeRT(o, { ...s, burn: 0, stun: 0, combust: false }, att, sp); fxAt('puff', o.x, o.y, o.hgt * .4, .6); }
          } });
        if (s.id === 'arrow' && hook('doubleArrow')) later(.14, () => heroShot({ key: 'arcane', s, att, speed: 10, scale: .32, factor: hook('doubleArrow'), tgt }));
      };
    }
  }
  Object.assign(PC, { st: 'cast', t: 0, dur: lock, fireAt, fired: false, fire, lunge });
  heroAnim(an, isKnight() || full <= lock ? 1 : full / lock);
  hud();
}
function useConsumable(k) {
  if (!S || PC.st === 'dead' || !S.items[k] || PC.potT > 0) return;
  if (k === 'potion') { if (S.hp >= S.stats.hp) return; const h = potionHeal(); S.hp = Math.min(S.stats.hp, S.hp + h); sfx('heal'); fxAt('hearts', player.x, player.y, 30, .9); popP('+' + h, '#7fe08a'); }
  else if (k === 'ether') { if (S.mp >= S.stats.mp) return; S.mp = Math.min(S.stats.mp, S.mp + 30); sfx('magic'); fxAt('sigil', player.x, player.y, 18, .9); popP('+30 PM', '#8fb8ff'); }
  else if (k === 'ember') {
    const near = alive().filter(a => Math.hypot(a.x - player.x, a.y - player.y) < 7); if (!near.length) { toast('Aucun ennemi à portée.'); return; }
    sfx('fire'); RT.shake = 6;
    for (const a of near) { fxAt('puff', a.x, a.y, a.hgt * .4, 1); hurtActor(a, emberDmg(), false, '#ff9a4d', true); }
  }
  S.items[k]--; PC.potT = 1.2; hud();
}

// --- le héros est touché
function heroHitRT(raw, o = {}) {
  if (PC.st === 'dead' || PC.inv > 0) return 0;
  raw *= .8; // en temps réel, les coups pleuvent plus souvent qu'au tour par tour
  const src = o.src;
  if (hook('dodge') && Math.random() < hook('dodge')) { popP('Esquive !', '#9fd0ff'); sfx('blip'); return 0; }
  let d = Math.max(1, raw - (o.pierce ? 0 : S.stats.def * .9)) * rnd(.9, 1.1), blocked = false;
  // garde au bouclier : seulement face à l'attaque
  if (PC.st === 'block' && src && angDiff(Math.atan2(src.y - player.y, src.x - player.x), Math.atan2(PC.aim.y, PC.aim.x)) < 1.75) {
    fxAt('blockflash', player.x + PC.aim.x * .4, player.y + PC.aim.y * .4, 18, .6, player.flip);
    if (!sample('clang')) sfx('hit');
    if (PC.blockT < .3) {
      popP('Parade !', '#ffe08a', true); RT.stop = .1; RT.shake = 3; PC.stam = Math.min(STAM_MAX, PC.stam + 15);
      if (o.melee && src.hp !== undefined && !src.dead) { src.status.stun = src.boss ? .9 : 1.6; src.st = 'chase'; setA(src, 'hurt'); popA(src, 'Étourdi', '#ffd54a'); }
      return 0;
    }
    d *= .25; blocked = true; PC.stam -= 18; PC.stamT = .8;
    if (PC.stam <= 0) { PC.stam = 0; Object.assign(PC, { st: 'hurt', t: 0, dur: .7 }); heroAnim('hurt'); popP('Garde brisée', '#ff9a6b'); }
  }
  if (PC.status.guard) d *= 1 - PC.status.guard.pct;
  d = Math.round(d);
  S.hp = Math.max(0, S.hp - d);
  popP('-' + d, '#ff6b6b'); player.flash = 1; RT.shake = Math.max(RT.shake, blocked ? 2 : 5);
  if (!blocked && !(PC.status.guard && sample('clang'))) sfx('hurt');
  if (S.hp <= 0 && hook('cheatDeath') && !PC.used.cheat) {
    PC.used.cheat = 1; S.hp = 1; PC.status.guard = { t: 5, pct: .6, tick: 2.5 }; popP('Dernier rempart !', '#9fd0ff', true); fxAt('sigil', player.x, player.y, 18, 1);
  } else if (S.hp <= 0 && hook('revive') && !PC.used.revive) {
    PC.used.revive = 1; S.hp = Math.round(S.stats.hp * hook('revive')); popP('Renaissance !', '#ffb25a', true); fxAt('puff', player.x, player.y, 20, 1.4); sfx('fire');
  }
  if (S.hp > 0 && S.hp < S.stats.hp * .3 && hook('secondWind') && !PC.used.wind) {
    PC.used.wind = 1; const h = Math.round(S.stats.hp * hook('secondWind')); S.hp = Math.min(S.stats.hp, S.hp + h); popP('Second souffle +' + h, '#7fe08a');
  }
  if (S.hp <= 0) { heroDie(); hud(); return d; }
  if (!blocked) {
    if (o.burn && Math.random() < o.burn) { PC.status.poison = { t: 3, tick: 1, label: 'Brûlure' }; popP('Brûlure', '#ff9a4d'); }
    if (o.poison && Math.random() < o.poison) { PC.status.poison = { t: 3, tick: 1, label: o.plabel || 'Empoisonné' }; popP(o.plabel || 'Poison', '#c58bff'); }
    if (o.stun && Math.random() < o.stun && !PC.status.guard) { Object.assign(PC, { st: 'hurt', t: 0, dur: 1.1 }); heroAnim('hurt', .5); popP(o.slabel || 'Étourdi', '#ffd54a'); }
    else if (PC.st === 'free') { Object.assign(PC, { st: 'hurt', t: 0, dur: .25 }); heroAnim('hurt'); }
  }
  // réactions : épines, aura ardente, riposte
  if (d > 0 && src && o.melee && src.hp !== undefined && !src.dead) {
    if (S.stats.thorns) hurtActor(src, Math.max(1, Math.round(d * S.stats.thorns / 100)), false, '#c9f27a');
    if (!src.dead && hook('aura') && Math.random() < hook('aura')) { src.status.burn = { t: 3, tick: 1 }; popA(src, 'Brûlure', '#ff9a4d'); }
    if (!src.dead && hook('riposte') && Math.random() < hook('riposte')) {
      setAim(src.x - player.x, src.y - player.y); heroAnim('atk', 1.5); sfx('slash'); fxAt('slashH', src.x, src.y, src.hgt * .5, .45);
      strikeRT(src, { mult: .8, kind: 'atk' }, heroAtk()); popP('Riposte !', '#9fc3ff');
    }
  }
  hud();
  return d;
}
function heroDie() {
  PC.st = 'dead'; PC.t = 0; heroAnim('dead'); player.path = []; RT.deadT = 0; RT.dead = false; RT.tele = [];
}
async function defeatRT() {
  const home = S.flags.rest === 'valbrune' ? 'Valbrune' : 'Brumeval';
  const r = await modal(`<h2 class="ribbon red">Tu es tombé…</h2><p>La brume se referme sur toi. Mais l'histoire n'est pas finie.</p>
    <div class="row"><button class="btn gold" data-close="retry">Réessayer (avant le combat)</button><button class="btn" data-close="well">Revenir à ${home} (-50 % d'or)</button></div>`);
  const st = RT.start || { x: player.x, y: player.y, hp: S.stats.hp, mp: S.stats.mp, items: { ...S.items } };
  resetCombat();
  Object.assign(PC, { st: 'free', t: 0, status: {}, used: {}, stam: STAM_MAX, cds: {}, queued: false });
  heroAnim('idle');
  if (r === 'retry') { S.hp = Math.max(st.hp, Math.round(S.stats.hp * .5)); S.mp = st.mp; S.items = { ...st.items }; player.x = st.x; player.y = st.y; }
  else {
    S.gold = Math.floor(S.gold / 2); S.hp = S.stats.hp; S.mp = S.stats.mp;
    if (home === 'Valbrune') { player.x = 58.5; player.y = 60.2; } else { player.x = 36.5; player.y = 39.5; }
    toast(home === 'Valbrune' ? 'Les gardes de Valbrune t\'ont ramené en ville' : 'Ysolde t\'a ramené au village');
  }
  RT.start = null; player.path = [];
  camX = iso(player.x, player.y).x - VW / 2; camY = iso(player.x, player.y).y - VH / 2;
  RT.boss = false; music(mapSong()); hud(); save();
}
function levelUps() {
  const out = [];
  while (S.lvl < XP_TABLE.length - 1 && S.xp >= XP_TABLE[S.lvl + 1]) {
    S.lvl++;
    const g = H().grow;
    for (const k in g) S.base[k] += g[k];
    recalcStats(); S.hp = S.stats.hp; S.mp = S.stats.mp;
    const learned = H().skills.filter(s => s.lvl === S.lvl).map(s => s.name);
    out.push(`Niveau ${S.lvl} ! +1 point de talent (T)` + (learned.length ? ` · Nouvelle technique : ${learned.join(', ')}` : ''));
  }
  return out;
}

// --- monstres : choix de l'action, préparation visible, frappe
function pickAct(f) {
  const r = Math.random();
  let act = 'atk';
  if (f.k === 'mush' && r < .3) act = 'spores';
  if ((f.k === 'goblin' || f.k === 'grizzle') && r < .22 && S.gold > 0) act = 'steal';
  if (f.k === 'eye') act = 'gaze';
  if (f.k === 'skel' && r < .2 && !f.status.guard) act = 'guard';
  if (f.k === 'boar' && r < .4) act = 'charge';
  if (f.k === 'orc' && r < .3) act = 'cleave';
  if (f.k === 'berserk' && r < .3) act = 'frenzy';
  if (f.k === 'gorrak') act = (!f.used.warcry && f.hp < f.max * .5) ? 'warcry' : r < .35 ? 'frenzy' : r < .55 ? 'cleave' : 'atk';
  if (f.k === 'shaman') {
    const hurt = f.enc.actors.filter(o => !o.dead && o.hp < o.max * .55).sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
    act = hurt && r < .5 && !f.used.mendT ? 'mend' : r < .55 ? 'hex' : 'bolt';
    if (act === 'mend') f.mendT = hurt;
  }
  if (f.k === 'captain') act = r < .3 ? 'bonecrush' : r < .42 && !f.status.guard ? 'guard' : 'atk';
  if (f.k === 'malkar') act = (!f.used.ritual && f.hp < f.max * .4) ? 'ritual' : r < .35 ? 'inferno' : r < .6 ? 'chains' : 'bolt';
  if (f.ai) {
    let x = Math.random(); act = 'atk';
    for (const [a, c] of f.ai) { if (x < c) { act = a; break; } x -= c; }
    if (f.onceAi) for (const [a, th] of f.onceAi) if (!f.used[a] && f.hp < f.max * th) act = a;
    if (act === 'guard' && f.status.guard) act = 'atk';
    if (f.ranged && act === 'atk') act = 'bolt';
  }
  if (f.ranged && act === 'atk') act = 'bolt';
  return act;
}
const WIND = { atk: .5, cleave: .7, charge: .65, frenzy: .45, spores: .6, steal: .45, gaze: .5, bonecrush: .8, hex: .75, chains: .75, breath: .85, bolt: .45, inferno: .7, petrify: .55, guard: .35, ritual: .6, warcry: .6, mend: .5 };
const SPELL = { bolt: 1, inferno: 1, petrify: 1, gaze: 1, hex: 1, chains: 1, breath: 1, ritual: 1, mend: 1, guard: 1, spores: 0 };
function windup(f, d) {
  const act = pickAct(f); f.act = act; f.st = 'wind';
  f.stT = (WIND[act] || .5) * (f.boss ? .9 : 1);
  f.dir = { x: (player.x - f.x) / (d || 1), y: (player.y - f.y) / (d || 1) };
  f.mark = { x: player.x, y: player.y };
  const an = act === 'cleave' || act === 'warcry' ? anOr(f, 'atk2') : act === 'mend' ? anOr(f, 'heal', anOr(f, 'cast')) : act === 'charge' ? 'idle' : SPELL[act] ? anOr(f, 'cast') : 'atk';
  const dur = animDur(f.sprite, an) / 1000;
  setA(f, an, act === 'charge' ? 1 : clamp(dur * .55 / f.stT, .3, 1.6));
  const reach = f.rad + .75, ang = Math.atan2(f.dir.y, f.dir.x), T = (o) => RT.tele.push({ t: 0, dur: f.stT, follow: f, ...o });
  if (act === 'atk' || act === 'steal' || act === 'frenzy') T({ k: 'arc', r: reach, ang, spread: .95 });
  else if (act === 'cleave') T({ k: 'arc', r: reach * 1.3, ang, spread: 1.4 });
  else if (act === 'charge') T({ k: 'line', r: 4.6, ang, w: .55 + f.rad });
  else if (act === 'spores') T({ k: 'circle', r: 2.1 });
  else if (act === 'breath') T({ k: 'arc', r: 4.3, ang, spread: .62 });
  else if (act === 'bonecrush') T({ k: 'circle', x: f.mark.x, y: f.mark.y, r: 1.4, fixed: true });
  else if (act === 'hex' || act === 'chains') T({ k: 'circle', x: f.mark.x, y: f.mark.y, r: 1.15, fixed: true, col: '190,110,255' });
  else if (act === 'bolt' || act === 'inferno' || act === 'petrify' || act === 'gaze') f.flash = .6;
}
function strikeAct(f) {
  const act = f.act, reach = f.rad + .75;
  f.st = 'rec'; f.stT = .45; f.rate = 1;
  const pd = Math.hypot(player.x - f.x, player.y - f.y), fa = Math.atan2(f.dir.y, f.dir.x);
  const inArc = (r, spread) => pd <= r + .3 && (pd < .5 || angDiff(Math.atan2(player.y - f.y, player.x - f.x), fa) <= spread);
  const hit = (mult, o = {}) => heroHitRT(f.atk * 1.8 * mult, { src: f, melee: true, ...o });
  const slash = big => fxAt('slashF', f.x + f.dir.x * reach * .8, f.y + f.dir.y * reach * .8, 16, big ? .55 : .42, screenFlip(f.dir.x, f.dir.y));
  switch (act) {
    case 'guard': f.status.guard = 4; fxAt('sigil', f.x, f.y, 16, .9); sfx('magic'); popA(f, 'Défense +', '#9fd0ff'); break;
    case 'ritual': { f.used.ritual = 1; fxAt('sigil', f.x, f.y, 20, 1.5); sfx('heal'); const h = Math.round(f.max * .2); f.hp = Math.min(f.max, f.hp + h); popA(f, '+' + h, '#7fe08a'); break; }
    case 'warcry': f.used.warcry = 1; f.atk = Math.round(f.atk * 1.3); f.mag = Math.round(f.mag * 1.3); RT.shake = 6; sfx('hurt'); fxAt('spikes', f.x, f.y, 14, 1.4); popA(f, 'Rage ! Attaque +30 %', '#ff7a5a', true); break;
    case 'mend': { const t = f.mendT && !f.mendT.dead ? f.mendT : f; f.used.mendT = 1; later(4, () => { f.used.mendT = 0; }); fxAt('hearts', t.x, t.y, t.hgt * .6, .9); sfx('heal'); const h = Math.round(t.max * .3); t.hp = Math.min(t.max, t.hp + h); popA(t, '+' + h, '#7fe08a'); break; }
    case 'bolt': case 'inferno': case 'petrify': case 'gaze': {
      const key = f.arcane || act === 'petrify' || act === 'gaze' ? 'arcane' : 'fireball', sp = act === 'inferno' ? 5.5 : 6.8;
      const dx = player.x - f.x, dy = player.y - f.y, l = Math.hypot(dx, dy) || 1;
      const o = act === 'inferno' ? { burn: .4 } : act === 'petrify' ? { stun: .35, slabel: 'Pétrifié !' } : act === 'gaze' ? { pierce: true } : f.burns ? { burn: .35 } : {};
      RT.shots.push({ own: 'foe', key, x: f.x + dx / l * f.rad, y: f.y + dy / l * f.rad, vx: dx / l * sp, vy: dy / l * sp, life: 9 / sp, scale: act === 'inferno' ? .6 : .38, h: f.fly ? 30 : 20, t: 0,
        dmg: (act === 'gaze' ? f.atk : f.mag) * 1.8 * (act === 'inferno' ? 1.3 : act === 'petrify' ? .9 : 1), src: f, o });
      sfx(key === 'fireball' ? 'fire' : 'magic'); break;
    }
    case 'breath': {
      sfx('fire'); RT.shake = 5;
      for (let k = -2; k <= 2; k++) { const a = fa + k * .22; RT.shots.push({ own: 'vis', key: 'fireball', x: f.x, y: f.y, vx: Math.cos(a) * 8, vy: Math.sin(a) * 8, life: .5, scale: .55, h: 18, t: 0 }); }
      if (inArc(4.3, .62)) heroHitRT(f.mag * 1.8 * 1.3, { src: f, burn: .35 });
      break;
    }
    case 'hex': case 'chains':
      fxAt('roots', f.mark.x, f.mark.y, 14, 1); sfx('hit');
      if (Math.hypot(player.x - f.mark.x, player.y - f.mark.y) < 1.3) heroHitRT(f.mag * (act === 'hex' ? 1.6 : 1.26), act === 'hex' ? { src: f, poison: .35, plabel: 'Maudit' } : { src: f, stun: .35, slabel: 'Entravé !' });
      break;
    case 'bonecrush':
      fxAt('spikes', f.mark.x, f.mark.y, 10, 1.2); RT.shake = 6; sfx('hit');
      if (Math.hypot(player.x - f.mark.x, player.y - f.mark.y) < 1.5) hit(1.5, { melee: false });
      break;
    case 'spores':
      fxAt('puff', f.x, f.y, 12, 1.4);
      if (pd < 2.2) hit(.6, { melee: false, poison: .6 });
      break;
    case 'charge': f.st = 'dash'; f.stT = .55; f.hitDone = false; setA(f, anOr(f, 'run', 'walk'), 1.6); sfx('step'); break;
    case 'frenzy':
      slash(); sfx('slash'); if (inArc(reach, 1)) hit(.75);
      f.st = 'seq'; f.stT = .75;
      later(.32, () => { if (f.dead || f.status.stun) return; setA(f, anOr(f, 'atk2')); slash(true); sfx('slash'); const p2 = Math.hypot(player.x - f.x, player.y - f.y); if (p2 <= reach + .4) heroHitRT(f.atk * 1.8 * .75, { src: f, melee: true }); });
      break;
    case 'steal': {
      slash(); sfx('slash');
      if (inArc(reach, .95) && hit(.8) > 0) { const g = Math.min(S.gold, Math.round(rnd(5, 12))); S.gold -= g; if (g) popA(f, `-${g} or`, '#f4c95d'); }
      break;
    }
    default: {
      const cl = act === 'cleave';
      slash(cl); sfx('slash');
      if (inArc(reach * (cl ? 1.3 : 1), cl ? 1.4 : .95)) hit(cl ? 1.35 : 1);
      if (cl) RT.shake = Math.max(RT.shake, 3);
    }
  }
}
function wander(f, dt) {
  f.wait -= dt;
  if (f.wait <= 0) { f.tx = f.hx + rnd(-1.6, 1.6); f.ty = f.hy + rnd(-1.6, 1.6); f.wait = rnd(2, 4); }
  const vx = f.tx - f.x, vy = f.ty - f.y, l = Math.hypot(vx, vy);
  let m = false;
  if (l > .1) { m = moveEnt(f, vx / l * .9 * dt, vy / l * .9 * dt); if (Math.abs(vx - vy) > .05) f.flip = screenFlip(vx, vy); f.row = faceRow(vx, vy, f.row ?? 2); }
  if (!m) { f.tx = f.x; f.ty = f.y; }
  const want = m ? 'walk' : 'idle';
  if (f.anim !== want && (f.anim === 'idle' || f.anim === 'walk' || animDone(f.sprite, f))) setA(f, want);
}
function tickFoeStatus(a, dt) {
  const burnD = Math.max(3, Math.round(S.stats.mag * .45 * (1 + (S.stats.burn || 0) / 100))), bleedD = Math.max(3, Math.round(S.stats.atk * .4));
  for (const [k, dmg, col] of [['burn', burnD, '#ff9a4d'], ['bleed', bleedD, '#ff5a6a']]) {
    const s = a.status[k]; if (!s) continue;
    s.t -= dt; s.tick -= dt;
    if (s.tick <= 0) { s.tick += 1; hurtActor(a, dmg, false, col); if (k === 'burn') fxAt('puff', a.x, a.y, a.hgt * .4, .45); if (a.dead) return; }
    if (s.t <= 0) delete a.status[k];
  }
  if (a.status.guard && (a.status.guard -= dt) <= 0) delete a.status.guard;
}
function updActor(a, dt) {
  a.t += dt * (a.rate || 1); a.flash = Math.max(0, a.flash - dt * 4); a.hurtT -= dt;
  if (a.dead) { a.deadT += dt; return; }
  tickFoeStatus(a, dt); if (a.dead) return;
  if (a.kx || a.ky) { moveEnt(a, a.kx * dt, a.ky * dt); const k = Math.pow(.004, dt); a.kx *= k; a.ky *= k; if (Math.hypot(a.kx, a.ky) < .15) a.kx = a.ky = 0; }
  if (a.status.stun) {
    if ((a.status.stun -= dt) <= 0) { delete a.status.stun; a.st = 'chase'; a.cd = rnd(.3, .8); }
    else { if (a.anim !== 'hurt' || animDone(a.sprite, a)) { if (a.anim !== 'idle') setA(a, 'idle', .5); } return; }
  }
  const dx = player.x - a.x, dy = player.y - a.y, d = Math.hypot(dx, dy), enc = a.enc;
  if (!a.aggro) {
    if (PC.st !== 'dead' && enc.cool <= 0 && d < (a.boss ? 7 : a.fly ? 6 : 5.5)) aggroEnc(enc);
    else { wander(a, dt); return; }
  }
  if (PC.st === 'dead') { if (a.st !== 'idle') { a.st = 'idle'; setA(a, 'idle'); } return; }
  const face = () => { if (Math.abs(dx - dy) > .05) a.flip = screenFlip(dx, dy); a.row = faceRow(dx, dy, a.row); };
  switch (a.st) {
    case 'idle': case 'chase': {
      a.cd -= dt;
      const reach = a.rad + .75, want = a.ranged ? 4.2 : Math.max(reach * .8, a.rad + .5);
      let vx = 0, vy = 0;
      if (d > want) { vx = dx / d; vy = dy / d; }
      else if (a.ranged && d < 2.4) { vx = -dx / d; vy = -dy / d; }
      for (const o of RT.actors) if (o !== a && !o.dead) { const ox = a.x - o.x, oy = a.y - o.y, od = Math.hypot(ox, oy); if (od < a.rad + o.rad + .25) { const k = od > .01 ? 1 / od : 0; vx += (k ? ox * k : rnd(-1, 1)) * .9; vy += (k ? oy * k : rnd(-1, 1)) * .9; } }
      if (d < a.rad + .4 && d > .01) { vx -= dx / d * 1.2; vy -= dy / d * 1.2; }
      const l = Math.hypot(vx, vy); let m = false;
      if (l > .05) m = moveEnt(a, vx / l * a.spd * dt, vy / l * a.spd * dt);
      face();
      const wantA = m ? 'walk' : 'idle';
      if (a.anim !== wantA && (a.anim === 'idle' || a.anim === 'walk' || animDone(a.sprite, a))) setA(a, wantA);
      if (a.cd <= 0 && d < (a.ranged ? 8 : reach + .55)) {
        // deux attaquants au plus en même temps (les boss ne font pas la queue)
        if (!a.boss && RT.actors.filter(o => o.aggro && !o.dead && (o.st === 'wind' || o.st === 'dash')).length >= 2) a.cd = .3; else windup(a, d);
      }
      break;
    }
    case 'wind': a.stT -= dt; if (a.stT <= 0) strikeAct(a); break;
    case 'dash': {
      a.stT -= dt;
      const m = moveEnt(a, a.dir.x * 7.5 * dt, a.dir.y * 7.5 * dt);
      if (!a.hitDone && d < a.rad + .55) { a.hitDone = true; RT.shake = 7; if (heroHitRT(a.atk * 1.8 * 1.4, { src: a, melee: true, stun: .25, slabel: 'Renversé !' }) > 0 && !a.boss) { /* rien */ } }
      if (a.stT <= 0 || !m) { a.st = 'rec'; a.stT = .6; setA(a, 'idle'); }
      break;
    }
    case 'seq': a.stT -= dt; if (a.stT <= 0) { a.st = 'rec'; a.stT = .3; } break;
    case 'rec': a.stT -= dt; if (a.stT <= 0) { a.st = 'chase'; a.cd = a.boss ? rnd(.7, 1.4) : rnd(1.4, 2.6); } break;
  }
}

// --- boucle de combat (appelée par updateMap)
function updPlayer(dt, ix, iy) {
  player.t += dt * (player.rate || 1); player.flash = Math.max(0, (player.flash || 0) - dt * 4);
  PC.t += dt; PC.comboT -= dt; PC.potT -= dt; PC.inv -= dt; PC.input = [ix, iy];
  for (const k in PC.cds) if ((PC.cds[k] -= dt) <= 0) delete PC.cds[k];
  if (PC.stamT > 0) PC.stamT -= dt; else PC.stam = Math.min(STAM_MAX, PC.stam + 40 * dt);
  const fight = RT.calm < 1;
  // régénération : lente en combat, rapide au calme
  PC.mpAcc += (3 + (S.stats.regen || 0)) * (fight ? .4 : 1.2) * dt;
  if (PC.mpAcc >= 1) { const n = Math.floor(PC.mpAcc); PC.mpAcc -= n; S.mp = Math.min(S.stats.mp, S.mp + n); }
  if (RT.calm > 3 && PC.st !== 'dead' && S.hp < S.stats.hp) { PC.hpAcc += S.stats.hp * .025 * dt; if (PC.hpAcc >= 1) { const n = Math.floor(PC.hpAcc); PC.hpAcc -= n; S.hp = Math.min(S.stats.hp, S.hp + n); } }
  const ps = PC.status;
  if (ps.guard) { ps.guard.t -= dt; if (ps.guard.regen && (ps.guard.tick -= dt) <= 0) { ps.guard.tick += 2.5; const r = Math.round(S.stats.hp * .06); S.hp = Math.min(S.stats.hp, S.hp + r); popP('+' + r, '#7fe08a'); } if (ps.guard.t <= 0) delete ps.guard; }
  if (ps.rally && (ps.rally.t -= dt) <= 0) delete ps.rally;
  if (ps.poison) { ps.poison.t -= dt; if ((ps.poison.tick -= dt) <= 0) { ps.poison.tick += 1; const d = Math.max(2, Math.round(S.stats.hp * .04)); S.hp = Math.max(1, S.hp - d); popP('-' + d, '#c58bff'); } if (ps.poison.t <= 0) delete ps.poison; }
  if (hook('spiritPact') && fight && (RT.pactT -= dt) <= 0) {
    RT.pactT = 3;
    const f = nearestFoe(8);
    if (f && Math.random() < hook('spiritPact')) { fxAt('sigil', f.x, f.y, f.hgt * .5, .8); sfx('magic'); const r = heroDmg(S.stats.mag, .8, f.def, false, f, 'mag'); hurtActor(f, r.d, r.crit, '#9fe0ff'); }
  }
  if (PC.st === 'dead') { RT.deadT += dt; if (RT.deadT > 1.6 && !RT.dead) { RT.dead = true; defeatRT(); } return false; }
  if (player.fast && (RT.calm < 1 || !player.path.length)) { if (player.path.length) { player.path = []; toast('Embuscade ! La marche est interrompue.'); } player.fast = false; }
  let moving = false;
  const mv = (vx, vy, sp) => { if (moveEnt(player, vx * sp * dt, vy * sp * dt)) moving = true; };
  switch (PC.st) {
    case 'free': case 'block': {
      const want = keys.has('block') && isKnight() && PC.stam > 3;
      if (PC.st === 'free' && want) { PC.st = 'block'; PC.blockT = 0; player.path = []; aimAt(5); heroAnim('guard'); }
      else if (PC.st === 'block' && !want) PC.st = 'free';
      if (PC.st === 'block') { PC.blockT += dt; const t = nearestFoe(5); if (t) setAim(t.x - player.x, t.y - player.y); }
      const sp = PC.st === 'block' ? 1.3 : player.fast ? 5.6 : 3.6;
      if (ix || iy) {
        player.path = []; player.fast = false; pendingSpot = null; mv(ix, iy, sp);
        if (PC.st === 'free') setAim(ix, iy);
      } else if (player.path.length) {
        const [tx, ty] = player.path[0], gx = tx + .5, gy = ty + .5;
        const dx = gx - player.x, dy = gy - player.y, d = Math.hypot(dx, dy);
        if (d < .08) player.path.shift();
        else {
          const k = Math.min(sp * dt, d) / d;
          if (!moveEnt(player, dx * k, dy * k)) { player.x = gx; player.y = gy; player.path.shift(); }
          moving = true; setAim(dx, dy);
        }
        if (!player.path.length && pendingSpot) { const p = pendingSpot; pendingSpot = null; const t = nearestInteract(); if (t && t.o === p.o) interact(t); }
      }
      if (PC.st === 'free') {
        if (PC.queuedSkill) { const s = PC.queuedSkill; PC.queuedSkill = null; castSkill(s); }
        else if (PC.queued) { PC.queued = false; heroBasic(PC.qtp); }
      }
      if (PC.st === 'free') { const w = moving ? 'walk' : 'idle'; if (player.anim !== w && (player.anim === 'idle' || player.anim === 'walk' || player.anim === 'guard' || moving || animDone(H().sprite, player))) heroAnim(w); }
      else if (PC.st === 'block' && player.anim !== 'guard') heroAnim('guard');
      break;
    }
    case 'atk':
      if (PC.t < PC.hitAt) mv(PC.aim.x, PC.aim.y, PC.lunge);
      if (!PC.hit && PC.t >= PC.hitAt) { PC.hit = true; PC.onHit(); }
      if (PC.t >= PC.dur) { PC.st = 'free'; PC.comboT = .4; }
      break;
    case 'cast':
      if (PC.lunge && PC.t < PC.fireAt) mv(PC.aim.x, PC.aim.y, PC.lunge);
      if (!PC.fired && PC.t >= PC.fireAt) { PC.fired = true; PC.fire(); }
      if (PC.t >= PC.dur) PC.st = 'free';
      break;
    case 'roll':
      mv(PC.rdir.x, PC.rdir.y, PC.rspd * (PC.t < PC.dur * .8 ? 1 : .4));
      if (!isKnight() && (PC.ghostT -= dt) <= 0) { PC.ghostT = .035; RT.ghosts.push({ x: player.x, y: player.y, anim: player.anim, t: player.t, flip: player.flip, a: .5 }); }
      if (PC.t >= PC.dur) { PC.st = 'free'; heroAnim('idle'); }
      break;
    case 'hurt': if (PC.t >= PC.dur) { PC.st = 'free'; heroAnim('idle'); } break;
  }
  return moving || PC.st === 'roll';
}
function updEncounters(dt) {
  for (const f of MAPFOES) {
    f.on = foeActive(f);
    if (!f.on) { if (f.enc && !f.enc.aggro) despawnEnc(f.enc); continue; }
    f.cool = Math.max(0, f.cool - dt);
    if (f.enc) continue;
    const d = Math.hypot(player.x - f.x, player.y - f.y);
    if (d > 26) continue;
    if (f.fixed) {
      f.flip = screenFlip(player.x - f.x, player.y - f.y);
      const reach = { malkar: 2.8, gorrak: 2.6, ignavar: 3.4, grondar: 2.8, morgwen: 2.6 }[f.id] || 2.2;
      if (d < reach && f.cool <= 0 && mode === 'map' && PC.st !== 'dead') {
        f.cool = 2; PC.st = 'free'; heroAnim('idle'); player.path = [];
        if (f.id === 'captain') { meetCaptain(f); return true; }
        if (f.id === 'gorrak') { meetGorrak(f); return true; }
        if (f.id === 'malkar') { meetMalkar(); return true; }
        if (BOSS_TALK[f.id]) { meetScourge(f); return true; }
      }
      continue;
    }
    if (d < 15) spawnEnc(f.id, f.group, { id: f.id, lvl: f.lvl, mapFoe: f }, f.x, f.y, f);
    else wander(f, dt);
  }
  let fight = false, boss = false;
  for (const enc of [...RT.enc.values()]) {
    enc.cool = Math.max(0, enc.cool - dt);
    const live = enc.actors.filter(a => !a.dead);
    const cx = live.length ? live[0].x : enc.hx, cy = live.length ? live[0].y : enc.hy;
    const dHome = Math.hypot(player.x - enc.hx, player.y - enc.hy), dNear = Math.hypot(player.x - cx, player.y - cy);
    if (!enc.aggro) { if (dHome > 20) despawnEnc(enc); continue; }
    if (dHome > (enc.boss ? 15 : 17) && dNear > 6) { despawnEnc(enc); toast('Les ennemis abandonnent la poursuite'); continue; }
    fight = true; if (enc.boss) boss = true;
  }
  for (const a of RT.actors) updActor(a, dt);
  RT.actors = RT.actors.filter(a => !(a.dead && a.deadT > 2.4));
  RT.calm = fight ? 0 : RT.calm + dt;
  if (RT.calm > 6 && RT.start) { RT.start = null; PC.used = {}; }
  if (boss !== RT.boss) { RT.boss = boss; music(boss ? 'boss' : mapSong()); }
  return false;
}
function updShots(dt) {
  for (const s of RT.shots) {
    s.t += dt;
    if (s.own === 'hero' && s.tgt && !s.tgt.dead) {
      const dx = s.tgt.x - s.x, dy = s.tgt.y - s.y, l = Math.hypot(dx, dy) || 1, k = Math.min(1, dt * 7);
      s.vx = lerp(s.vx, dx / l * s.speed, k); s.vy = lerp(s.vy, dy / l * s.speed, k);
    }
    s.x += s.vx * dt; s.y += s.vy * dt;
    const imp = () => { s.done = true; if (s.own !== 'vis') fxAt(s.key, s.x, s.y, s.h, s.scale, s.vx - s.vy < 0, null, s.key === 'fireball' ? 6 : 5); };
    if (s.t > s.life) { imp(); continue; }
    if (s.own === 'hero') {
      for (const a of RT.actors) if (!a.dead && Math.hypot(a.x - s.x, a.y - s.y) < a.rad + .25) { imp(); strikeRT(a, s.s, s.att, s.factor, { kb: 1 }); if (s.onHit) s.onHit(a); sfx('hit'); break; }
    } else if (s.own === 'foe' && PC.inv <= 0 && PC.st !== 'dead' && Math.hypot(player.x - s.x, player.y - s.y) < .42) { imp(); heroHitRT(s.dmg, { src: s.src, ...s.o }); }
  }
  RT.shots = RT.shots.filter(s => !s.done);
  for (const t of RT.tele) { t.t += dt; if (t.t >= t.dur || (t.follow && (t.follow.dead || t.follow.st !== 'wind'))) t.done = true; }
  RT.tele = RT.tele.filter(t => !t.done);
  for (const tm of RT.timers) { tm.t -= dt; if (tm.t <= 0) { tm.done = true; try { tm.fn(); } catch (e) { console.error(e); } } }
  RT.timers = RT.timers.filter(t => !t.done);
  for (const l of RT.loot) { l.t += dt; if (l.t > .5 && Math.hypot(player.x - l.x, player.y - l.y) < .9) pickLoot(l); }
  RT.loot = RT.loot.filter(l => !l.done);
  for (const g of RT.ghosts) g.a -= dt * 2.2;
  RT.ghosts = RT.ghosts.filter(g => g.a > 0);
}


// ------------------------------------------------------------------ écrans
function toTitle() {
  scene = 'none'; mode = 'title'; music('title');
  [ui.hud, ui.bar, ui.touch, ui.dlg, ui.prompt, $('select')].forEach(e => show(e, false));
  if (S) resetCombat();
  show($('title'), true);
  show($('bCont'), !!loadSave());
}
function statBar(label, v, max) { return `<div class="stat"><span>${label}</span><div class="bar"><i style="width:${clamp(v / max * 100, 4, 100)}%"></i></div></div>`; }
const selAnims = [];
function toSelect() {
  mode = 'select'; show($('title'), false); show($('select'), true);
  $('cards').innerHTML = Object.entries(HEROES).map(([k, h]) => `<div class="card px">
    <canvas width="240" height="140" data-hero="${k}"></canvas>
    <h3>${esc(h.name)}</h3><div class="role">${esc(h.title)}</div><p>${esc(h.desc)}</p>
    ${statBar('PV', h.base.hp, 130)}${statBar('PM', h.base.mp, 75)}${statBar('Force', h.base.atk, 17)}${statBar('Magie', h.base.mag, 18)}${statBar('Défense', h.base.def, 10)}
    <ul>${h.skills.slice(1).map(s => `<li>${esc(s.name)}${s.lvl > 1 ? ` <small>(niv. ${s.lvl})</small>` : ''}</li>`).join('')}</ul>
    <button class="btn gold" data-pick="${k}">Jouer ${esc(h.name)}</button></div>`).join('');
  selAnims.length = 0;
  $('cards').querySelectorAll('canvas').forEach(c => selAnims.push({ c, k: c.dataset.hero, anim: 'idle', t: 0, next: 2 + Math.random() * 2 }));
}
$('cards').addEventListener('click', e => {
  const b = e.target.closest('[data-pick]'); if (!b || mode !== 'select') return;
  b.blur(); ac(); sfx('lvl'); newGame(b.dataset.pick);
});
function drawSelect(dt) {
  for (const s of selAnims) {
    const g = s.c.getContext('2d'); g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, s.c.width, s.c.height);
    s.t += dt; s.next -= dt;
    const key = HEROES[s.k].sprite;
    if (s.next <= 0 && s.anim === 'idle') { s.anim = key === 'knight' ? pick(['atk3', 'roll', 'atk2']) : pick(['atk', key === 'fire' ? 'jet' : 'sphere']); s.t = 0; }
    if (s.anim !== 'idle' && s.t > animDur(key, s.anim) / 1000) { s.anim = 'idle'; s.t = 0; s.next = 2.5 + Math.random() * 2; }
    drawChar(g, key, s.anim, s.t, 70, 128, false, SPRITES[key].dir8 ? 2.2 : 2, { row: 2 });
  }
}
async function newGame(hero) {
  S = newState(hero); SEEN.fill(0); miniDirty = true; S.shop = null;
  player.x = S.pos.x; player.y = S.pos.y; player.path = [];
  for (const f of MAPFOES) { f.x = f.hx; f.y = f.hy; f.cool = 0; }
  reveal(player.x, player.y, 12);
  enterMap();
  await talk([['narr', "Brumeval, à l'aube. La brume n'a jamais été aussi épaisse. On dit qu'elle a déjà avalé deux fermes."],
    ['narr', 'Ysolde, la gardienne de l\'orage, t\'attend près du puits du village.']]);
}
function continueGame(saved) {
  S = migrate(saved);
  recalcStats();
  SEEN.fill(0); const sv = S.seen || ''; for (let i = 0; i < SEEN.length && i < sv.length; i++) SEEN[i] = sv.charCodeAt(i) === 49 ? 1 : 0; miniDirty = true;
  // ancienne sauvegarde : la vallée déjà parcourue est révélée
  if (!sv) for (let fy = 0; fy < NF; fy++) for (let fx = 0; fx < NF; fx++) if (BIO[I(fx * FOGC + 2, fy * FOGC + 2)] === B_VALLEY) SEEN[fy * NF + fx] = 1;
  player.x = S.pos.x; player.y = S.pos.y; player.path = [];
  if (!canStand(player.x, player.y)) { player.x = 36.5; player.y = 39.5; }
  for (const f of MAPFOES) { f.x = f.hx; f.y = f.hy; f.cool = 2; }
  enterMap();
  toast('Partie reprise');
}
function enterMap() {
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  show($('title'), false); show($('select'), false);
  scene = 'map'; mode = 'map'; areaName = '';
  const p = iso(player.x, player.y); camX = p.x - VW / 2; camY = p.y - VH / 2;
  resetCombat(); RT.loot = []; RT.pops = []; RT.start = null; RT.calm = 99; RT.boss = false; RT.dead = false;
  Object.assign(PC, { st: 'free', t: 0, status: {}, used: {}, cds: {}, stam: STAM_MAX, queued: false, queuedSkill: null, joy: null }); player.anim = 'idle'; barSig = '';
  show(ui.hud, true); show(ui.bar, true); show(ui.touch, COARSE); ui.touch.classList.toggle('noguard', !isKnight()); drawPortrait($('hudport'), H().sprite); reveal(player.x, player.y, 12); hud(); skillBar();
  music(mapSong());
}

// ------------------------------------------------------------------ entrées
const KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', KeyL: 'block' };
const skillList = () => heroSkills().slice(1);
addEventListener('keydown', e => {
  const k = KEYMAP[e.code];
  if (mode === 'map' && k) { keys.add(k); e.preventDefault(); return; }
  const act = e.code === 'KeyE' || e.code === 'Enter' || e.code === 'NumpadEnter';
  if (mode === 'dialog') {
    if (DLG && DLG.full && DLG.choices && /^Digit[1-4]$/.test(e.code)) { const i = +e.code.slice(5) - 1; if (DLG.choices[i]) dlgNext(DLG.choices[i][1]); e.preventDefault(); return; }
    if ((act || e.code === 'Space') && !(DLG && DLG.full && DLG.choices)) { e.preventDefault(); dlgAdvance(); }
    return;
  }
  if (mode === 'map') {
    if (act) { e.preventDefault(); if (!e.repeat) interact(nearestInteract()); }
    else if (e.code === 'KeyJ') heroBasic();
    else if (e.code === 'KeyK') { if (!e.repeat) castSkill(skillList()[0]); }
    else if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') { e.preventDefault(); if (!e.repeat) heroRoll(); }
    else if (/^Digit[1-9]$/.test(e.code)) { if (!e.repeat) castSkill(skillList()[+e.code.slice(5) - 1]); }
    else if (e.code === 'KeyF') useConsumable('potion');
    else if (e.code === 'KeyR') useConsumable('ether');
    else if (e.code === 'KeyG') useConsumable('ember');
    else if (e.repeat) return;
    else if (e.code === 'KeyI') openBag();
    else if (e.code === 'KeyT') openTalents();
    else if (e.code === 'KeyC') openMap();
    else if (e.code === 'KeyM') toggleSound();
  }
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) keys.delete(k); });
addEventListener('blur', () => { keys.clear(); PC.joy = null; });
function toScreen(ev) { const r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) * VW / r.width, y: (ev.clientY - r.top) * VH / r.height }; }
function toWorld(p) { const wx = p.x + Math.round(camX), wy = p.y + Math.round(camY), a = (wx - N * HW) / HW, c = wy / HH; return { x: (a + c) / 2, y: (c - a) / 2, wx, wy }; }
// ennemi sous le pointeur ?
function foeAtScreen(w) {
  for (const a of RT.actors) {
    if (a.dead) continue;
    const q = iso(a.x, a.y);
    if (Math.abs(w.wx - q.x) < Math.max(10, a.rad * 30) && w.wy < q.y + 6 && w.wy > q.y - a.hgt - 6) return a;
  }
  return null;
}
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', ev => {
  ac();
  const p = toScreen(ev);
  if (mode === 'dialog') { dlgAdvance(); return; }
  if (mode !== 'map' || !S) return;
  const w = toWorld(p), mouse = ev.pointerType === 'mouse';
  // manette virtuelle : moitié gauche de l'écran tactile
  if (!mouse && p.x < VW * .42 && p.y > VH * .3) { PC.joy = { id: ev.pointerId, x0: p.x, y0: p.y, dx: 0, dy: 0 }; cv.setPointerCapture?.(ev.pointerId); return; }
  const foe = foeAtScreen(w);
  if (ev.button === 2) { PC.mouseAim = { x: w.x, y: w.y }; castSkill(skillList()[0]); return; }
  // à la souris, un clic frappe vers le pointeur quand un combat est engagé
  if (foe || (mouse && RT.calm < 1 && nearestFoe(9))) { heroBasic({ x: foe ? foe.x : w.x, y: foe ? foe.y : w.y }); return; }
  for (const n of NPCS) {
    if (n.cond && !n.cond()) continue;
    const q = iso(n.x, n.y), b = BOX['s:' + n.sprite], sc = scaleOf(n.sprite);
    if (b && Math.abs(w.wx - q.x) < 12 && w.wy < q.y + 6 && w.wy > q.y - b.h * sc - 4) return goTo(n.x, n.y, { kind: 'npc', o: n });
  }
  const u = w.x, v = w.y;
  for (const s of SPOTS) if ((!s.cond || s.cond()) && Math.hypot(u - s.x, v - s.y) < 1.3) return goTo(s.x, s.y, { kind: 'spot', o: s });
  for (const c of CHESTS) if (!S.opened.includes(c.id) && Math.hypot(u - c.x, v - c.y) < 1.1) return goTo(c.x, c.y + 1, { kind: 'spot', o: c.spot });
  if (canAct()) goTo(u, v, null);
});
cv.addEventListener('pointermove', ev => {
  const j = PC.joy; if (!j || ev.pointerId !== j.id) return;
  const p = toScreen(ev), dx = p.x - j.x0, dy = p.y - j.y0, l = Math.hypot(dx, dy);
  j.dx = l > 4 ? dx / Math.max(l, 22) : 0; j.dy = l > 4 ? dy / Math.max(l, 22) : 0;
});
const joyEnd = ev => { if (PC.joy && ev.pointerId === PC.joy.id) PC.joy = null; };
cv.addEventListener('pointerup', joyEnd); cv.addEventListener('pointercancel', joyEnd);
function goTo(u, v, target) {
  const near = nearestInteract();
  if (target && near && near.o === target.o) { interact(near); return; }
  const path = findPath(Math.floor(player.x), Math.floor(player.y), Math.floor(u), Math.floor(v));
  player.path = path; player.fast = false; pendingSpot = target;
  if (!path.length && target) { const t = nearestInteract(); if (t) interact(t); }
}
function toggleSound() { SOUND = !SOUND; $('bSnd').textContent = SOUND ? 'Son' : 'Muet'; if (SOUND) ac(); music(MUSIC.want, true); }
$('bSnd').addEventListener('click', e => { e.currentTarget.blur(); toggleSound(); });
$('bBag').addEventListener('click', e => { e.currentTarget.blur(); openBag(); });
$('bTal').addEventListener('click', e => { e.currentTarget.blur(); openTalents(); });
$('bMap').addEventListener('click', e => { e.currentTarget.blur(); openMap(); });
$('mini').addEventListener('click', () => openMap());
$('bNew').addEventListener('click', e => { if (mode !== 'title') return; e.currentTarget.blur(); ac(); sfx('blip'); toSelect(); });
$('bCont').addEventListener('click', e => { if (mode !== 'title') return; e.currentTarget.blur(); ac(); const s = loadSave(); if (s) continueGame(s); });

// ------------------------------------------------------------------ boucle
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
function resize() {
  const w = innerWidth, h = innerHeight;
  ZOOM = w < 600 ? 1 : w < 1700 ? 2 : 3;
  if (h / ZOOM < 300 && ZOOM > 1) ZOOM--;
  VW = Math.ceil(w / ZOOM); VH = Math.ceil(h / ZOOM);
  cv.width = VW; cv.height = VH;
  ctx.imageSmoothingEnabled = false;

}
addEventListener('resize', resize);
let last = performance.now(), TIME = 0, FDT = 0, miniT = 0, hudT = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; TIME += dt; FDT = dt;
  try {
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) show(ui.toast, false); else if (toastT < .5) ui.toast.style.opacity = toastT * 2; }
    updateDialog(dt);
    if (mode === 'select') drawSelect(dt);
    if (scene === 'map' && S) {
      if (mode === 'map') updateMap(dt);
      else if (PC.st !== 'dead' && player.anim !== 'idle') { player.anim = 'idle'; PC.st = 'free'; keys.clear(); }
      drawMap(TIME);
      miniT -= dt; if (miniT <= 0) { drawMini(); miniT = .2; }
      hudT -= dt; if (hudT <= 0) { hudT = .12; hud(); skillBar(); }
    }
    else { ctx.fillStyle = '#0e1326'; ctx.fillRect(0, 0, VW, VH); }
  } catch (err) { console.error(err); }
  requestAnimationFrame(frame);
}

// snapshot pour les rechargements à chaud
window.claude?.hot?.snapshot?.(() => (S ? { S } : {}));

async function boot(data) {
  resize();
  requestAnimationFrame(frame);
  await loadAll(p => { $('lbar').style.width = Math.round(p * 100) + '%'; $('lt').textContent = Math.round(p * 100) + ' %'; });
  computeBoxes();
  S = { flags: {} };
  genWorld();
  makeTextures(); buildMini();
  // coffres : case bloquée, et chaque monstre posé sur une case praticable
  S = { flags: { barrierOpen: 1 } };
  for (const c of CHESTS) { c.spot = { id: 'chest:' + c.id, x: c.x, y: c.y }; const w = nearestWalk(Math.floor(c.x), Math.floor(c.y)); if (w) { c.x = w[0] + .5; c.y = w[1] + .5; c.spot.x = c.x; c.spot.y = c.y; } BL[I(Math.floor(c.x), Math.floor(c.y))] = 1; }
  for (const f of MAPFOES) if (!f.fixed && !canStand(f.hx, f.hy)) { const w = nearestWalk(Math.floor(f.hx), Math.floor(f.hy)); if (w) { f.hx = f.x = f.tx = w[0] + .5; f.hy = f.y = f.ty = w[1] + .5; } else console.warn('monstre bloqué', f.id); }
  for (const n of NPCS) if (!canStand(n.x, n.y)) console.warn('PNJ bloqué', n.id);
  const bar = SPOTS.find(s => s.id === 'barrier'); bar.x = BRIDGE.x; bar.y = BRIDGE.y;
  S = null;
  // vérification : tout est atteignable une fois le pont ouvert
  if (location.hash === '#debug') {
    S = { flags: { barrierOpen: 1 } };
    for (const [n, x, y] of [['ysolde', 35, 38], ['grizzle', 15, 33], ['statue', 22, 6], ['malkar', 7, 7], ['m2', 43, 21], ['gorrak', 39, 8], ['o1', 40, 15], ['o2', 36, 10], ['o3', 42, 12], ['b1', 26, 35], ['b2', 22, 37], ['b3', 39, 30]]) if (!findPath(37, 42, x, y).length) console.warn('injoignable', n);
    const far = (n, x, y) => { const p = findPath(37, 42, Math.floor(x), Math.floor(y)); const e = p[p.length - 1]; if (!p.length || Math.hypot(e[0] + .5 - x, e[1] + .5 - y) > 2.5) console.warn('injoignable', n, x, y); };
    for (const f of MAPFOES) far(f.id, f.hx, f.hy);
    for (const c of CHESTS) far(c.id, c.x, c.y);
    for (const w of WAYSTONES) far('ws:' + w.id, w.x + .5, w.y + 1.5);
    for (const n of NPCS) far(n.id, n.x, n.y);
    S = null;
    if (location.hash === '#debug') window.__G = { player, NPCS, MAPFOES, FAUNA, CHESTS, WAYSTONES, travel, genItem, addItem, recalcStats, openTalents, openMap, openBag, openShop, BIO, T, I, set S(v) { S = v; }, tp: (x, y) => { player.x = x; player.y = y; player.path = []; }, walkOK: (x, y) => { const s0 = S; S = { flags: { barrierOpen: 1 } }; const r = walkTile(x, y); S = s0; return r; }, findPath, walkTile, nearestInteract, startBattle, get S() { return S; }, get mode() { return mode; }, RT, PC, heroBasic, castSkill, heroRoll, spawnEnc, keys, newGame, heroSkills, useConsumable, revealAll: () => { SEEN.fill(1); miniDirty = true; WM.dirty = true; }, WM, step: (dt, n) => { for (let i = 0; i < n && mode === 'map'; i++) { TIME += dt; FDT = dt; updateMap(dt); } drawMap(TIME); }, MUSIC };
  }
  show($('loading'), false);
  if (data && data.S && data.S.hero) continueGame(data.S);
  else toTitle();
}
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
}

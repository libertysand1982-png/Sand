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
};
const IMG = {}, BOX = {};
function fileList() {
  const s = new Set();
  for (const k in SPRITES) for (const a in SPRITES[k].anims) s.add(SPRITES[k].anims[a][0]);
  for (const k in FX) s.add(FX[k][0]);
  for (let i = 1; i <= 8; i++) s.add('fx/fire_' + i);
  ['bg/forest', 'bg/dusk', 'bg/meadow', 'bg/night', 'ground/grass', 'ground/grass2', 'ground/trail', 'ground/water', 'ground/earth', 'fx/icons'].forEach(x => s.add(x));
  Object.keys(ENV).forEach(x => s.add('env/' + x));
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
  for (const k in SPRITES) { const sp = SPRITES[k], img = IMG[sp.anims.idle[0]]; if (img) BOX['s:' + k] = bbox(img, 0, sp.dirs ? sp.fh * 2 : 0, sp.fw, sp.fh); }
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
  const cx = b.cx, cy = b.y0 + side * .42;
  g.drawImage(img, cx - side / 2, cy - side / 2, side, side, 0, 0, canvas.width, canvas.height);
}

// ------------------------------------------------------------------ monde
const N = 48, HW = 32, HH = 16, CLIFF = 46, S32 = 32;
const T = new Uint8Array(N * N), BL = new Uint8Array(N * N), OCC = new Uint8Array(N * N), PATHM = new Uint8Array(N * N);
const I = (x, y) => y * N + x, inb = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
const rng = mulberry(1337);
const NZ = Array.from({ length: 64 * 64 }, () => rng());
function vnoise(x, y, s = 6) {
  const gx = x / s + 3.3, gy = y / s + 7.1, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
  const v = (i, j) => NZ[((j & 63) * 64) + (i & 63)], sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(v(x0, y0), v(x0 + 1, y0), sx), lerp(v(x0, y0 + 1), v(x0 + 1, y0 + 1), sx), sy);
}
function segDist(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy; let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0; t = clamp(t, 0, 1); return Math.hypot(px - ax - t * dx, py - ay - t * dy); }
function polyDist(px, py, pts) { let m = 1e9; for (let i = 0; i < pts.length - 1; i++) m = Math.min(m, segDist(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1])); return m; }
const ROUTES = [
  [[37, 44], [37, 40], [36, 34], [30, 30], [25, 25], [19, 19], [13, 13], [8, 8], [6.5, 6.5]],
  [[36, 34], [40, 29], [42, 23]],
  [[30, 30], [23, 32], [16, 33.5]],
  [[13, 13], [17, 9], [21.5, 6.5]],
  [[42, 23], [41.5, 17], [40, 12.5]],
];
const RIVER = [[-2, 32], [5, 27], [11, 22], [16, 16.5], [21, 11], [26, 6], [32, -2]];
const VILLAGE = [36.5, 37.5], MEADOW = [41.5, 24.5], CAMP = [15.5, 33.5], FORT = [39.5, 9.5];
const iso = (u, v) => ({ x: (u - v) * HW + N * HW, y: (u + v) * HH });
const tileOf = (x, y) => (inb(Math.floor(x), Math.floor(y)) ? T[I(Math.floor(x), Math.floor(y))] : 0);
let BRIDGE = { x: 16, y: 16 };
const OBJ = [];
function walkTile(x, y) {
  if (!inb(x, y)) return false;
  const t = T[I(x, y)];
  if (t === 0 || t === 3 || BL[I(x, y)]) return false;
  if (t === 5 && !S.flags.barrierOpen) return false;
  return true;
}
function genWorld() {
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const d = Math.min(x, y, N - 1 - x, N - 1 - y);
    T[I(x, y)] = d < 0.6 + vnoise(x, y, 5) * 2.6 ? 0 : 1;
  }
  const circ = (cx, cy, r, type) => {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
      if (T[I(x, y)] !== 0 && Math.hypot(x + .5 - cx, y + .5 - cy) < r + (vnoise(x, y, 4) - .5) * 2.2) T[I(x, y)] = type;
  };
  circ(MEADOW[0], MEADOW[1], 5.5, 6);
  circ(11, 11, 10, 4); circ(5, 5, 5, 4); circ(CAMP[0], CAMP[1], 3.2, 4); circ(FORT[0], FORT[1], 4.6, 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
    if (T[I(x, y)] !== 0 && polyDist(x + .5, y + .5, RIVER) < 1.25 + (vnoise(x, y, 3) - .5) * .8) T[I(x, y)] = 3;
  let bx = 0, by = 0, bn = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (T[I(x, y)] === 0) continue;
    let p = false;
    for (const r of ROUTES) if (polyDist(x + .5, y + .5, r) < 1.05 + (vnoise(x + 20, y, 3) - .5) * .6) p = true;
    if (Math.hypot(x + .5 - VILLAGE[0], y + .5 - VILLAGE[1]) < 3.4 + (vnoise(x, y, 3) - .5)) p = true;
    if (p) { PATHM[I(x, y)] = 1; if (T[I(x, y)] === 3) { T[I(x, y)] = 5; bx += x + .5; by += y + .5; bn++; } else T[I(x, y)] = 2; }
  }
  if (bn) BRIDGE = { x: bx / bn, y: by / bn };

  // décor placé à la main
  const P = (n, x, y, o) => put(n, x, y, o);
  const F = { force: true };
  P('house2', 39, 33, F); P('house4', 40, 38, F); P('house1', 31, 37, F); P('house3', 32, 41, F);
  P('well', 36, 37, F); P('tent1', 34, 35, F); P('tent2', 32, 33, F);
  P('lamp', 33, 39); P('lamp', 39, 36); P('lamp', 38, 41);
  P('barrel', 38, 37); P('barrel', 30, 36); P('crate', 38, 33); P('crate', 43, 36); P('barrel', 43, 37);
  P('cart', 30, 39); P('anvil', 42, 41); P('logs', 29, 38); P('barrow', 39, 42);
  P('fruit1', 44, 33); P('flower1', 29, 41); P('fruit1', 33, 30); P('flower1', 41, 31);
  // pré aux champignons
  P('mush_or', 43, 23); P('mush_or', 39, 22); P('mush_bl', 43, 27); P('mush_or', 40, 27); P('mush_bl', 38, 24); P('fruit1', 38, 20); P('flower1', 44, 19);
  // camp gobelin
  P('tent3', 14, 32); P('logs', 17, 31); P('stump', 13, 34); P('barrow', 17, 35); P('crate', 13, 31); P('barrel', 14, 35);
  // ruines et antre
  P('ruins1', 5, 13); P('ruins2', 15, 8); P('ruins3', 9, 5); P('ruins4', 17, 12); P('ruins5', 5, 9); P('ruins2', 11, 16); P('ruins4', 10, 19);
  P('rock4', 12, 4); P('rock1', 4, 17); P('rock2', 19, 9); P('bones', 10, 7); P('statue_deer', 8, 16);
  P('burned1', 8, 10); P('burned2', 13, 6); P('broken1', 6, 16); P('burned1', 4, 8); P('burned2', 8, 4); P('burned1', 11, 4);
  P('cave', 4, 4); P('statue', 22, 5); P('fern1', 24, 4); P('fern2', 20, 4);
  // fort orque de Gorrak
  P('tent3', 36, 7, F); P('tent1', 42, 7, F); P('tent3', 43, 11, F); P('tent2', 35, 11, F);
  P('logs', 38, 6); P('logs', 41, 5); P('anvil', 37, 9); P('barrel', 42, 9); P('barrel', 36, 13); P('crate', 43, 13); P('crate', 37, 5);
  P('bones', 40, 11); P('burned1', 34, 8); P('burned2', 44, 8); P('burned1', 39, 4); P('broken1', 34, 13); P('broken1', 45, 12);
  P('stump', 41, 14); P('rock2', 35, 5); P('orock1', 44, 5); P('lamp', 38, 12); P('lamp', 41, 8);

  // forêt
  const reserved = [[37.5, 43, 2.5], [VILLAGE[0], VILLAGE[1], 6.5], [MEADOW[0], MEADOW[1], 6], [CAMP[0], CAMP[1], 3.5], [BRIDGE.x, BRIDGE.y, 3],
    [27.5, 22.5, 1.8], [21.5, 28.5, 1.8], [30.5, 25.5, 1.8], [22.5, 5.5, 2], [6.6, 6.6, 2.5], [14.3, 14.3, 2], [FORT[0], FORT[1], 6],
    ...MAPFOES.map(m => [m.x, m.y, 1.6]), ...FAUNA.map(a => [a.hx, a.hy, 1.2])];
  const free = (x, y, pad) => {
    for (const [cx, cy, r] of reserved) if (Math.hypot(x + .5 - cx, y + .5 - cy) < r) return false;
    for (const r of ROUTES) if (polyDist(x + .5, y + .5, r) < pad) return false;
    return true;
  };
  const R = mulberry(99);
  const forest = ['tree1', 'moss1', 'tree1', 'autumn1', 'moss2', 'tree2', 'tree3', 'autumn2', 'fern1', 'moss1'];
  for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) {
    const t = T[I(x, y)]; if (t !== 1 && t !== 4) continue;
    if (!free(x, y, 2.1)) continue;
    const inForest = Math.hypot(x + .5 - 25, y + .5 - 27) < 10.5 + (vnoise(x, y, 4) - .5) * 4;
    const north = x + y < 31;
    const r = R();
    if (north) { if (r < .1) put(pick(['rock1', 'rock2', 'rock4', 'broken3', 'burned2', 'rock6', 'orock3']), x, y); }
    else if (inForest) { if (r < .42) put(forest[Math.floor(R() * forest.length)], x, y); else if (r < .47) put(pick(['rock4', 'orock1', 'mush_bl', 'broken3']), x, y); }
    else if (r < .07) put(pick(['tree1', 'tree2', 'moss2', 'fruit1', 'rock6', 'autumn2']), x, y);
  }
}
function put(n, tx, ty, opt = {}) {
  const d = ENV[n]; if (!d) return false;
  const f = d[0];
  for (let y = ty; y < ty + f; y++) for (let x = tx; x < tx + f; x++) {
    if (!inb(x, y)) return false;
    const t = T[I(x, y)];
    if (t === 0 || t === 3 || t === 5 || OCC[I(x, y)]) return false;
    if (d[2] && PATHM[I(x, y)] && !opt.force) return false;
  }
  const o = { n, tx, ty, f, oy: opt.oy ?? d[1], block: d[2], decal: d[3], u: tx + f / 2, v: ty + f / 2 };
  o.depth = o.u + o.v;
  for (let y = ty; y < ty + f; y++) for (let x = tx; x < tx + f; x++) { OCC[I(x, y)] = 1; if (o.block) BL[I(x, y)] = 1; }
  OBJ.push(o);
  return true;
}

// rendu du sol : on peint une carte vue de dessus puis on la projette en isométrique
let GROUND = null, WATER = [];
function buildGround() {
  const W = N * S32;
  const top = document.createElement('canvas'); top.width = top.height = W;
  const g = top.getContext('2d');
  const R = mulberry(5);
  const layer = (test, tex, radius, under) => {
    const m = document.createElement('canvas'); m.width = m.height = W;
    const mg = m.getContext('2d'); mg.fillStyle = '#000';
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (!test(T[I(x, y)])) continue;
      if (radius === 0) mg.fillRect(x * S32, y * S32, S32, S32);
      else { mg.beginPath(); mg.arc(x * S32 + 16 + rnd(-3, 3), y * S32 + 16 + rnd(-3, 3), radius * (0.9 + R() * .25), 0, 7); mg.fill(); }
    }
    if (under) { const u = document.createElement('canvas'); u.width = u.height = W; const ug = u.getContext('2d'); ug.drawImage(m, 0, 0); ug.globalCompositeOperation = 'source-in'; ug.fillStyle = under; ug.fillRect(0, 0, W, W); g.save(); g.globalAlpha = .9; for (const [dx, dy] of [[-4, 0], [4, 0], [0, -4], [0, 4]]) g.drawImage(u, dx, dy); g.restore(); }
    mg.globalCompositeOperation = 'source-in';
    if (typeof tex === 'string' && IMG['ground/' + tex]) { mg.fillStyle = mg.createPattern(IMG['ground/' + tex], 'repeat'); }
    else mg.fillStyle = tex;
    mg.fillRect(0, 0, W, W);
    g.drawImage(m, 0, 0);
  };
  layer(t => t !== 0, 'grass', 0);
  layer(t => t === 6, 'grass2', 24);
  layer(t => t === 4, 'earth', 24);
  layer(t => t === 2 || t === 5, 'trail', 22);
  layer(t => t === 3, 'water', 23, '#4d3b26');
  // planches du pont
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (T[I(x, y)] === 5) {
    g.fillStyle = '#7d5232'; g.fillRect(x * S32, y * S32, S32, S32);
    g.fillStyle = '#5a3920'; for (let k = 0; k < S32; k += 6) g.fillRect(x * S32, y * S32 + k, S32, 1);
    g.fillStyle = '#9a6a42'; for (let k = 3; k < S32; k += 6) g.fillRect(x * S32 + (k % 12), y * S32 + k, S32 - 6, 1);
  }
  // projection isométrique
  const IW = N * HW * 2, IH = N * HH * 2 + CLIFF;
  const isoC = document.createElement('canvas'); isoC.width = IW; isoC.height = IH;
  const ig = isoC.getContext('2d'); ig.imageSmoothingEnabled = false;
  const sil = (color) => {
    const c = document.createElement('canvas'); c.width = IW; c.height = IH;
    const cg = c.getContext('2d'); cg.imageSmoothingEnabled = false;
    cg.setTransform(1, .5, -1, .5, N * HW, 0); cg.drawImage(top, 0, 0); cg.setTransform(1, 0, 0, 1, 0, 0);
    cg.globalCompositeOperation = 'source-in'; cg.fillStyle = color; cg.fillRect(0, 0, IW, IH);
    return c;
  };
  const s1 = sil('#7b5735'), s2 = sil('#3f2b1f');
  for (let i = CLIFF; i > 0; i--) {
    ig.globalAlpha = i > 26 ? clamp((CLIFF - i) / (CLIFF - 26), 0, 1) : 1;
    ig.drawImage(i > 13 ? s2 : s1, 0, i);
  }
  ig.globalAlpha = 1;
  ig.setTransform(1, .5, -1, .5, N * HW, 0); ig.drawImage(top, 0, 0); ig.setTransform(1, 0, 0, 1, 0, 0);
  // teintes d'ambiance
  ig.globalCompositeOperation = 'source-atop';
  const tint = (u, v, r, col) => { const p = iso(u, v); const gr = ig.createRadialGradient(p.x, p.y, 10, p.x, p.y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); ig.fillStyle = gr; ig.fillRect(0, 0, IW, IH); };
  tint(11, 11, 520, 'rgba(40,70,140,.28)');
  tint(5, 5, 300, 'rgba(70,20,90,.5)');
  tint(FORT[0], FORT[1], 230, 'rgba(120,40,20,.32)');
  ig.globalCompositeOperation = 'source-over';
  // décalques au sol
  const decal = (n, u, v) => { const im = IMG['env/' + n], b = BOX['e:' + n]; if (!im || !b) return; const p = iso(u, v); ig.drawImage(im, Math.round(p.x - b.cx), Math.round(p.y - b.cy)); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const t = T[I(x, y)];
    if ((t === 1 || t === 6) && !OCC[I(x, y)]) {
      if (R() < .4) decal(pick(['grass_a', 'grass_b', 'grass_c']), x + R(), y + R());
      if (t === 1 && R() < .05) decal(pick(['bush_s', 'bush_l']), x + .5, y + .5);
    }
    if (t === 3) WATER.push([x, y]);
  }
  for (const o of OBJ) if (o.decal) decal(o.n, o.u, o.v);
  GROUND = isoC;
}

// ------------------------------------------------------------------ état
const SAVE_KEY = 'braises-brumeval-v1';
let S = null;
function newState(hero) {
  const h = HEROES[hero];
  return { hero, lvl: 1, xp: 0, stats: { ...h.base }, hp: h.base.hp, mp: h.base.mp, gold: 30,
    items: { potion: 2, ether: 1, ember: 0 }, pos: { x: 37.5, y: 42.5 }, flags: {}, defeated: [], t0: Date.now(),
    gear: [], equip: { weapon: null, armor: null, charm: null } };
}

// ------------------------------------------------------------------ équipement
// les bonus sont ajoutés directement aux stats, donc les formules de combat n'ont pas à changer
const canWear = id => { const e = EQUIP[id]; return !e.cls || e.cls.includes(S.hero); };
const bonusText = b => Object.entries(b).map(([k, v]) => `${STAT_FR[k]} ${v > 0 ? '+' : ''}${v}`).join(', ');
function applyGear(id, sign) {
  for (const [k, v] of Object.entries(EQUIP[id].bonus)) S.stats[k] += v * sign;
  S.hp = clamp(S.hp, 1, S.stats.hp); S.mp = clamp(S.mp, 0, S.stats.mp);
}
function equipGear(id) {
  const e = EQUIP[id]; if (!e || !S.gear.includes(id) || !canWear(id)) return;
  const cur = S.equip[e.slot];
  if (cur) applyGear(cur, -1);
  if (cur === id) { S.equip[e.slot] = null; hud(); return; }
  S.equip[e.slot] = id; applyGear(id, 1);
  // un bonus de PV/PM max se voit tout de suite
  if (e.bonus.hp > 0) S.hp = Math.min(S.stats.hp, S.hp + e.bonus.hp);
  if (e.bonus.mp > 0) S.mp = Math.min(S.stats.mp, S.mp + e.bonus.mp);
  sfx('blip'); hud();
}
function giveGear(id, quiet) {
  if (!EQUIP[id] || S.gear.includes(id)) return false;
  S.gear.push(id);
  if (!S.equip[EQUIP[id].slot] && canWear(id)) equipGear(id);
  if (!quiet) { toast('Équipement : ' + EQUIP[id].name); sfx('coin'); }
  save(); return true;
}
const gearIcon = id => `<img class="gi" src="assets/gear/${id}.png" alt="">`;
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { } }
function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); return s && s.hero ? s : null; } catch (e) { return null; } }
const H = () => HEROES[S.hero];

// ------------------------------------------------------------------ entités de la carte
const player = { x: 37.5, y: 42.5, anim: 'idle', t: 0, flip: false, path: [], goal: null };
const NPCS = [
  { id: 'ysolde', sprite: 'mage', x: 35.4, y: 38.7, name: 'Ysolde', flip: true },
  { id: 'bors', sprite: 'guard', x: 34.5, y: 32.4, name: 'Capitaine Bors', flip: false },
  { id: 'tobin', sprite: 'merchant', x: 33.5, y: 35.4, name: 'Tobin' },
  { id: 'grizzle', sprite: 'goblin', x: 15.6, y: 33.9, name: 'Grizzle', flip: true, cond: () => S.flags.grizzle !== 'killed' },
];
const SPOTS = [
  { id: 'well', x: 36.5, y: 37.5, label: 'Boire au puits', r: 1.6 },
  { id: 'statue', x: 22.5, y: 5.5, label: 'Examiner la statue', r: 1.7 },
  { id: 'barrier', x: 16, y: 16, label: 'Examiner le sceau', r: 2.4, cond: () => !S.flags.barrierOpen },
];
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
].map(f => ({ ...f, hx: f.x, hy: f.y, tx: f.x, ty: f.y, anim: 'idle', t: Math.random(), flip: true, cool: 0, wait: Math.random() * 2, sprite: FOES[f.group[0]].sprite, scale: FOES[f.group[0]].mapScale || FOES[f.group[0]].scale || 1, tint: FOES[f.group[0]].tint }));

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

// ------------------------------------------------------------------ chemin (A*)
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
  const open = [[sx, sy, 0]]; g[I(sx, sy)] = 0;
  const h = (x, y) => Math.hypot(x - tx, y - ty);
  let it = 0;
  while (open.length && it++ < 4000) {
    let bi = 0; for (let i = 1; i < open.length; i++) if (open[i][2] < open[bi][2]) bi = i;
    const [x, y] = open.splice(bi, 1)[0];
    if (x === tx && y === ty) break;
    if (closed[I(x, y)]) continue; closed[I(x, y)] = 1;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy;
      if (!walkTile(nx, ny)) continue;
      if (dx && dy && (!walkTile(x + dx, y) || !walkTile(x, y + dy))) continue;
      const ng = g[I(x, y)] + (dx && dy ? 1.414 : 1);
      if (ng < g[I(nx, ny)]) { g[I(nx, ny)] = ng; came[I(nx, ny)] = I(x, y); open.push([nx, ny, ng + h(nx, ny)]); }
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
const ui = { hud: $('hud'), prompt: $('prompt'), toast: $('toast'), dlg: $('dlg'), battle: $('battle'), blog: $('blog'), modal: $('modal'), mbox: $('mbox') };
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
}
function objective() {
  const f = S.flags;
  let o;
  if (!f.metYsolde) o = 'Parle à Ysolde, près du puits de Brumeval.';
  else if (!f.key) o = 'Obtiens la clé de rune de Grizzle, au camp gobelin (ouest de la forêt).';
  else if (!f.barrierOpen) o = 'Brise le sceau qui bloque le pont, au nord de la forêt.';
  else if (!f.captainDone) o = "Traverse les Ruines d'Azur.";
  else if (!f.bossDone) o = 'Affronte Malkar devant son antre, tout au nord.';
  else o = 'La Flamme-Cœur est sauvée.';
  if (f.mush === 'given') o += ` · Bonus : pré aux champignons ${['m1', 'm2'].filter(i => S.defeated.includes(i)).length}/2`;
  if (f.orcQuest === 'given') o += f.orcFate ? ' · Bonus : retourne voir Bors' : ' · Bonus : le fort de Gorrak (nord-est)';
  return o;
}

// --- dialogues
const SPK = { ysolde: ['Ysolde', 'mage'], bors: ['Capitaine Bors', 'guard'], tobin: ['Tobin le colporteur', 'merchant'], grizzle: ['Grizzle', 'goblin'],
  captain: ['Capitaine des Os', 'skel'], malkar: ['Malkar', 'wiz'], gorrak: ['Gorrak le Rouge', 'berserk'], narr: ['', null] };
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
function modal(html, onClick) {
  ui.mbox.innerHTML = html; show(ui.modal, true); show(ui.prompt, false);
  const prev = mode === 'modal' ? 'map' : mode; mode = 'modal';
  return new Promise(res => {
    const close = v => { show(ui.modal, false); ui.mbox.onclick = null; mode = prev; res(v); };
    ui.mbox.onclick = e => { const b = e.target.closest('[data-close]'); if (b) return close(b.dataset.close); if (onClick) onClick(e); };
    const f = ui.mbox.querySelector('button:not([disabled])'); if (f) f.focus({ preventScroll: true });
  });
}
function bagHtml() {
  const st = S.stats;
  const items = Object.entries(S.items).filter(([, n]) => n > 0);
  return `<h2>Sac de ${esc(H().name)}</h2><p class="mute">${esc(H().title)} · Niveau ${S.lvl} · ${S.gold} or</p>
  <table><tr><td>PV</td><td>${S.hp} / ${st.hp}</td></tr><tr><td>PM</td><td>${S.mp} / ${st.mp}</td></tr><tr><td>Force</td><td>${st.atk}</td></tr><tr><td>Magie</td><td>${st.mag}</td></tr><tr><td>Défense</td><td>${st.def}</td></tr></table>
  <h3>Objets</h3><div class="grid">${items.length ? items.map(([k, n]) => `<button class="btn" data-use="${k}" ${k === 'ember' ? 'disabled' : ''}>${esc(ITEMS[k].name)} ×${n} <span class="cost">${k === 'ember' ? 'combat' : 'Utiliser'}</span><br><small>${esc(ITEMS[k].desc)}</small></button>`).join('') : '<p class="mute">Ton sac est vide.</p>'}</div>
  <h3>Équipement</h3><div class="grid">${Object.entries(SLOTS).map(([sl, lab]) => { const id = S.equip[sl]; return `<div class="slot">${id ? gearIcon(id) : '<span class="gi empty"></span>'}<span><small class="mute">${lab}</small><br><b>${id ? esc(EQUIP[id].name) : '—'}</b>${id ? `<br><small>${esc(bonusText(EQUIP[id].bonus))}</small>` : ''}</span></div>`; }).join('')}</div>
  ${S.gear.length ? `<p class="mute">Touche une pièce pour l'équiper ou la retirer.</p><div class="grid">${S.gear.map(id => { const e = EQUIP[id], on = S.equip[e.slot] === id, ok = canWear(id); return `<button class="btn gearb${on ? ' on' : ''}" data-eq="${id}" ${ok ? '' : 'disabled'}>${gearIcon(id)}<span>${esc(e.name)}${on ? ' <span class="cost">porté</span>' : ''}<br><small>${ok ? esc(bonusText(e.bonus)) : 'Pas pour ta classe'}</small></span></button>`; }).join('')}</div>` : '<p class="mute">Aucune pièce d\'équipement. Tobin en vend, et certains ennemis en gardent sur eux.</p>'}
  <h3>Compétences</h3><div class="grid">${H().skills.map(s => `<div>${s.lvl <= S.lvl ? '' : '🔒 '}<b>${esc(s.name)}</b> <span class="cost">${s.cost ? s.cost + ' PM' : ''}</span><br><small>${s.lvl <= S.lvl ? esc(s.desc) : 'Niveau ' + s.lvl}</small></div>`).join('')}</div>
  <div class="row"><button class="btn" data-close="title">Écran titre</button><button class="btn gold" data-close="ok">Fermer</button></div>`;
}
async function openBag() {
  if (mode !== 'map') return;
  const r = await modal(bagHtml(), e => {
    const g = e.target.closest('[data-eq]');
    if (g) { equipGear(g.dataset.eq); save(); ui.mbox.innerHTML = bagHtml(); return; }
    const b = e.target.closest('[data-use]'); if (!b) return;
    useItemOutside(b.dataset.use); ui.mbox.innerHTML = bagHtml();
  });
  if (r === 'title') { save(); toTitle(); }
}
function useItemOutside(k) {
  if (!S.items[k]) return;
  if (k === 'potion') { if (S.hp >= S.stats.hp) return toast('PV déjà au maximum.'); S.hp = Math.min(S.stats.hp, S.hp + 60); }
  else if (k === 'ether') { if (S.mp >= S.stats.mp) return toast('PM déjà au maximum.'); S.mp = Math.min(S.stats.mp, S.mp + 30); }
  else return;
  S.items[k]--; sfx('heal'); hud();
}
function shopHtml() {
  const disc = S.flags.discount || 0;
  return `<h2>Étal de Tobin</h2><p class="mute">Ta bourse : <b style="color:var(--gold)">${S.gold} or</b>${disc ? ` · remise ${Math.round(disc * 100)} %` : ''}</p>
  <h3>Consommables</h3><div class="grid">${Object.entries(ITEMS).map(([k, it]) => { const p = Math.round(it.price * (1 - disc)); return `<button class="btn" data-buy="${k}" ${S.gold < p ? 'disabled' : ''}>${esc(it.name)} <span class="cost" style="color:var(--gold)">${p} or</span><br><small>${esc(it.desc)} · tu en as ${S.items[k] || 0}</small></button>`; }).join('')}</div>
  <h3>Équipement</h3><div class="grid">${Object.entries(EQUIP).filter(([id, e]) => e.price && canWear(id)).map(([id, e]) => {
    const p = Math.round(e.price * (1 - disc)), own = S.gear.includes(id);
    return `<button class="btn gearb" data-gear="${id}" ${own || S.gold < p ? 'disabled' : ''}>${gearIcon(id)}<span>${esc(e.name)} <span class="cost" style="color:var(--gold)">${own ? 'possédé' : p + ' or'}</span><br><small>${SLOTS[e.slot]} · ${esc(bonusText(e.bonus))}</small></span></button>`;
  }).join('')}</div>
  ${sellable().length ? `<h3>Revendre</h3><div class="grid">${sellable().map(id => `<button class="btn gearb" data-sell="${id}">${gearIcon(id)}<span>${esc(EQUIP[id].name)} <span class="cost" style="color:var(--gold)">+${sellPrice(id)} or</span><br><small>${canWear(id) ? esc(bonusText(EQUIP[id].bonus)) : 'Pas pour ta classe'}</small></span></button>`).join('')}</div>` : ''}
  <div class="row"><button class="btn gold" data-close="ok">Fermer</button></div>`;
}
const sellable = () => S.gear.filter(id => S.equip[EQUIP[id].slot] !== id);
const sellPrice = id => Math.round((EQUIP[id].price || 120) * .4);
function openShop() {
  return modal(shopHtml(), e => {
    const sb = e.target.closest('[data-sell]');
    if (sb) { const id = sb.dataset.sell; if (!sellable().includes(id)) return; S.gold += sellPrice(id); S.gear = S.gear.filter(x => x !== id); sfx('coin'); hud(); save(); ui.mbox.innerHTML = shopHtml(); return; }
    const gb = e.target.closest('[data-gear]');
    if (gb) {
      const id = gb.dataset.gear, p = Math.round(EQUIP[id].price * (1 - (S.flags.discount || 0)));
      if (S.gold < p || S.gear.includes(id)) return;
      S.gold -= p; giveGear(id, true); sfx('coin'); toast(EQUIP[id].name + ' achetée'); hud(); ui.mbox.innerHTML = shopHtml(); return;
    }
    const b = e.target.closest('[data-buy]'); if (!b) return;
    const k = b.dataset.buy, p = Math.round(ITEMS[k].price * (1 - (S.flags.discount || 0)));
    if (S.gold < p) return;
    S.gold -= p; S.items[k] = (S.items[k] || 0) + 1; sfx('coin'); hud(); ui.mbox.innerHTML = shopHtml();
  });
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
  if (id === 'well') {
    S.hp = S.stats.hp; S.mp = S.stats.mp; save(); hud(); sfx('heal');
    return talk([['narr', "L'eau claire du puits t'apaise. PV et PM restaurés. Partie sauvegardée."]]);
  }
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
      S.stats.hp += 20; S.stats.def += 3; S.hp = S.stats.hp; S.mp = S.stats.mp; f.statue = 'pray'; sfx('heal');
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
  await modal(`<h2>Fin : ${esc(title)}</h2><p>${esc(H().name)}, ${esc(H().title.toLowerCase())}, a ramené la Flamme-Cœur à Brumeval.</p>
    <table><tr><td>Niveau atteint</td><td>${S.lvl}</td></tr><tr><td>Or</td><td>${S.gold}</td></tr><tr><td>Grizzle</td><td>${{ spared: 'allié', scared: 'effrayé', killed: 'vaincu' }[f.grizzle] || '—'}</td></tr>
    <tr><td>Statue de la Mère</td><td>${{ pray: 'bénédiction', gem: 'gemme volée' }[f.statue] || 'ignorée'}</td></tr><tr><td>Pré aux champignons</td><td>${f.mush === 'done' ? 'nettoyé' : 'non'}</td></tr><tr><td>Durée</td><td>${mins} min</td></tr></table>
    <p class="mute">Trois héros, plusieurs fins : rejoue avec un autre personnage pour découvrir d'autres choix.</p>
    <div class="row"><button class="btn gold" data-close="again">Rejouer</button></div>`);
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { }
  S = null; toTitle();
}

// ------------------------------------------------------------------ carte : logique
const keys = new Set();
const COARSE = matchMedia('(pointer:coarse)').matches;
let camX = 0, camY = 0, areaName = '', pendingSpot = null, stepT = 0;
const mapSong = () => areaName === 'Fort de Gorrak' ? 'fort' : 'map';
function nearestInteract() {
  let best = null, bd = 1e9;
  for (const n of NPCS) { if (n.cond && !n.cond()) continue; const d = Math.hypot(n.x - player.x, n.y - player.y); if (d < 1.5 && d < bd) { bd = d; best = { kind: 'npc', o: n, label: 'Parler à ' + n.name }; } }
  for (const s of SPOTS) { if (s.cond && !s.cond()) continue; const d = Math.hypot(s.x - player.x, s.y - player.y); if (d < s.r && d < bd) { bd = d; best = { kind: 'spot', o: s, label: s.label }; } }
  return best;
}
async function interact(t) {
  if (!t) return;
  player.path = []; player.anim = 'idle';
  if (t.kind === 'npc') {
    const n = t.o;
    n.flip = player.x - player.y < n.x - n.y;
    if (n.id === 'ysolde') await talkYsolde();
    else if (n.id === 'bors') await talkBors();
    else if (n.id === 'tobin') await talkTobin();
    else if (n.id === 'grizzle') await talkGrizzle();
  } else await useSpot(t.o.id);
}
function areaAt(x, y) {
  if (Math.hypot(x - VILLAGE[0], y - VILLAGE[1]) < 7.5) return 'Brumeval';
  if (Math.hypot(x - MEADOW[0], y - MEADOW[1]) < 6.5) return 'Pré aux champignons';
  if (Math.hypot(x - CAMP[0], y - CAMP[1]) < 5) return 'Camp gobelin';
  if (Math.hypot(x - FORT[0], y - FORT[1]) < 6.5) return 'Fort de Gorrak';
  if (x + y < 15) return 'Antre de Malkar';
  if (x + y < 31) return "Ruines d'Azur";
  return 'Bois Murmurant';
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
function updateMap(dt) {
  let ix = 0, iy = 0;
  if (keys.has('up')) { ix -= 1; iy -= 1; }
  if (keys.has('down')) { ix += 1; iy += 1; }
  if (keys.has('left')) { ix -= 1; iy += 1; }
  if (keys.has('right')) { ix += 1; iy -= 1; }
  const sp = 3.6 * dt;
  let moving = false;
  if (ix || iy) {
    player.path = []; pendingSpot = null;
    const l = Math.hypot(ix, iy); ix /= l; iy /= l;
    moving = moveEnt(player, ix * sp, iy * sp);
    player.flip = (ix - iy) < -0.01 ? true : (ix - iy) > 0.01 ? false : player.flip;
  } else if (player.path.length) {
    const [tx, ty] = player.path[0], gx = tx + .5, gy = ty + .5;
    const dx = gx - player.x, dy = gy - player.y, d = Math.hypot(dx, dy);
    if (d < .08) player.path.shift();
    else {
      const k = Math.min(sp, d) / d;
      if (!moveEnt(player, dx * k, dy * k)) { player.x = gx; player.y = gy; player.path.shift(); }
      moving = true;
      if (Math.abs(dx - dy) > .01) player.flip = (dx - dy) < 0;
    }
    if (!player.path.length && pendingSpot) { const p = pendingSpot; pendingSpot = null; const t = nearestInteract(); if (t && t.o === p.o) interact(t); }
  }
  const want = moving ? 'walk' : 'idle';
  if (player.anim !== want) { player.anim = want; player.t = 0; }
  S.pos.x = player.x; S.pos.y = player.y;
  stepT -= dt; if (moving && stepT <= 0) { sample('step'); stepT = .36; }

  const an = areaAt(player.x, player.y);
  if (an !== areaName) { if (areaName) banner(an); areaName = an; music(mapSong()); }
  updateFauna(dt);

  // monstres de la carte
  for (const f of MAPFOES) {
    if (S.defeated.includes(f.id)) continue;
    f.cool = Math.max(0, f.cool - dt);
    const d = Math.hypot(player.x - f.x, player.y - f.y);
    if (f.fixed) {
      f.flip = player.x - player.y < f.x - f.y;
      if (d < (f.id === 'malkar' ? 2.8 : f.id === 'gorrak' ? 2.6 : 2.2) && f.cool <= 0 && mode === 'map') {
        f.cool = 2;
        if (f.id === 'captain') { meetCaptain(f); return; }
        if (f.id === 'gorrak') { meetGorrak(f); return; }
        if (f.id === 'malkar') { meetMalkar(); return; }
      }
      continue;
    }
    let vx = 0, vy = 0, spd = 0;
    if (d < 3.4 && f.cool <= 0 && Math.hypot(f.x - f.hx, f.y - f.hy) < 6) { vx = player.x - f.x; vy = player.y - f.y; spd = 2.3; }
    else {
      f.wait -= dt;
      if (f.wait <= 0) { f.tx = f.hx + rnd(-1.6, 1.6); f.ty = f.hy + rnd(-1.6, 1.6); f.wait = rnd(2, 4); }
      vx = f.tx - f.x; vy = f.ty - f.y; spd = Math.hypot(vx, vy) > .1 ? .9 : 0;
    }
    const l = Math.hypot(vx, vy);
    let m = false;
    if (spd && l > .05) { m = moveEnt(f, vx / l * spd * dt, vy / l * spd * dt); if (Math.abs(vx - vy) > .05) f.flip = (vx - vy) < 0; f.row = faceRow(vx, vy, f.row ?? 2); }
    const want2 = m ? (spd > 2 && SPRITES[f.sprite].anims.run ? 'run' : 'walk') : 'idle';
    if (f.anim !== want2) { f.anim = want2; f.t = 0; }
    if (d < .75 && f.cool <= 0 && mode === 'map') {
      startBattle(f.group, { id: f.id, bg: f.id[0] === 'm' ? 'meadow' : f.id[0] === 's' ? 'ruins' : f.id[0] === 'o' ? 'fort' : 'forest', mapFoe: f });
      return;
    }
  }
  const near = nearestInteract();
  if (near && mode === 'map') { ui.prompt.textContent = (COARSE ? 'Touche · ' : 'E · ') + near.label; show(ui.prompt, true); }
  else show(ui.prompt, false);
}

// ------------------------------------------------------------------ carte : rendu
function drawShadow(x, y, w) { ctx.fillStyle = 'rgba(10,12,25,.35)'; ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y), w, w * .42, 0, 0, 7); ctx.fill(); }
function drawMap(time) {
  const p = iso(player.x, player.y);
  const tx = p.x - VW / 2, ty = p.y - VH / 2 - 12;
  camX = lerp(camX, tx, .15); camY = lerp(camY, ty, .15);
  if (Math.abs(camX - tx) > 400 || Math.abs(camY - ty) > 400) { camX = tx; camY = ty; }
  const cx = Math.round(camX), cy = Math.round(camY);
  const gr = ctx.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, '#141a3a'); gr.addColorStop(1, '#0a0d1c');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH);
  // étoiles
  ctx.fillStyle = '#c9d2ff';
  for (let i = 0; i < 60; i++) { const sx = ((i * 97.3 - cx * .2) % VW + VW) % VW, sy = ((i * 53.7 - cy * .2) % VH + VH) % VH; if ((i + Math.floor(time * 2)) % 9) ctx.fillRect(Math.round(sx), Math.round(sy), 1, 1); }
  if (GROUND) ctx.drawImage(GROUND, -cx, -cy);
  // reflets de l'eau
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 0; i < WATER.length; i += 2) {
    const [wx, wy] = WATER[i], ph = (time * .8 + wx * .37 + wy * .61) % 3;
    if (ph < .5) { const q = iso(wx + .3 + ph * .3, wy + .5); ctx.fillRect(Math.round(q.x - cx), Math.round(q.y - cy), 3, 1); }
  }
  // liste triée
  const L = [];
  const inView = (u, v, m = 160) => { const q = iso(u, v); return q.x - cx > -m && q.x - cx < VW + m && q.y - cy > -m && q.y - cy < VH + m * 1.5; };
  for (const o of OBJ) if (!o.decal && inView(o.u, o.v)) L.push({ d: o.depth, o, k: 'obj' });
  for (const n of NPCS) if ((!n.cond || n.cond()) && inView(n.x, n.y)) L.push({ d: n.x + n.y, o: n, k: 'npc' });
  for (const f of MAPFOES) if (!S.defeated.includes(f.id) && inView(f.x, f.y)) L.push({ d: f.x + f.y, o: f, k: 'foe' });
  for (const a of FAUNA) if (inView(a.x, a.y)) L.push({ d: a.x + a.y, o: a, k: 'fauna' });
  L.push({ d: player.x + player.y, o: player, k: 'pl' });
  if (!S.flags.barrierOpen) L.push({ d: BRIDGE.x + BRIDGE.y + .5, k: 'bar' });
  L.sort((a, b) => a.d - b.d);
  const lamps = [];
  for (const it of L) {
    if (it.k === 'obj') {
      const o = it.o, im = IMG['env/' + o.n], b = BOX['e:' + o.n]; if (!im || !b) continue;
      const q = iso(o.u, o.v);
      ctx.drawImage(im, Math.round(q.x - b.cx - cx), Math.round(q.y + o.oy - (b.y1 + 1) - cy));
      if (o.n === 'lamp') lamps.push([q.x - cx, q.y + o.oy - b.h + 6 - cy]);
    } else if (it.k === 'bar') {
      const q = iso(BRIDGE.x, BRIDGE.y);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g2 = ctx.createRadialGradient(q.x - cx, q.y - cy - 20, 4, q.x - cx, q.y - cy - 20, 70); g2.addColorStop(0, 'rgba(150,80,255,.45)'); g2.addColorStop(1, 'rgba(150,80,255,0)');
      ctx.fillStyle = g2; ctx.fillRect(q.x - cx - 80, q.y - cy - 100, 160, 160); ctx.restore();
      drawFx(ctx, 'sigil', time * 8 % 8, q.x - cx, q.y - cy - 22 + Math.sin(time * 2) * 3, 1.1);
    } else if (it.k === 'fauna') {
      const e = it.o, q = iso(e.x, e.y);
      drawChar(ctx, e.sprite, e.anim, time + e.t, q.x - cx, q.y - cy, false, FAUNA_KINDS[e.sprite].scale, { row: e.row });
    } else {
      const e = it.o, q = iso(e.x, e.y);
      const sc = it.k === 'foe' ? e.scale : 1;
      const key = it.k === 'pl' ? H().sprite : e.sprite;
      if (!SPRITES[key].dirs) drawShadow(q.x - cx, q.y - cy, 9 * sc);
      const fly = key === 'eye' ? -14 + Math.sin(time * 4 + e.x) * 2 : 0;
      const blink = it.k === 'foe' && e.cool > 0 && Math.floor(time * 10) % 2;
      drawChar(ctx, key, e.anim || 'idle', time + (e.t || 0), q.x - cx, q.y - cy + fly, !!e.flip, sc, { tint: e.tint, alpha: blink ? .45 : 1, row: e.row });
      if (it.k === 'foe' && FOES[e.group[0]].boss) { ctx.fillStyle = '#ff5a5a'; ctx.font = '8px "Pixelify Sans",sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!', Math.round(q.x - cx), Math.round(q.y - cy - BOX['s:' + key].h * sc - 6 + Math.sin(time * 5) * 2)); }
    }
  }
  // lumières
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [lx, ly] of lamps) { const r = 34 + Math.sin(time * 9 + lx) * 2; const g3 = ctx.createRadialGradient(lx, ly, 1, lx, ly, r); g3.addColorStop(0, 'rgba(255,190,90,.5)'); g3.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = g3; ctx.fillRect(lx - r, ly - r, r * 2, r * 2); }
  // lucioles
  for (let i = 0; i < 26; i++) {
    const u = (i * 7.3) % N, v = (i * 13.1 + 5) % N, q = iso(u + Math.sin(time * .5 + i) * 1.2, v + Math.cos(time * .4 + i * 2) * 1.2);
    const a = (Math.sin(time * 2 + i) + 1) / 2;
    ctx.fillStyle = `rgba(255,230,120,${a * .8})`; ctx.fillRect(Math.round(q.x - cx), Math.round(q.y - cy - 20 - Math.sin(time + i) * 6), 2, 2);
  }
  ctx.restore();
  // brume
  for (let i = 0; i < 3; i++) {
    const mx = ((time * (8 + i * 5) + i * 300) % (VW + 400)) - 200, my = VH * (.25 + i * .28);
    const g4 = ctx.createRadialGradient(mx, my, 10, mx, my, 220); g4.addColorStop(0, 'rgba(210,220,255,.09)'); g4.addColorStop(1, 'rgba(210,220,255,0)');
    ctx.fillStyle = g4; ctx.fillRect(mx - 220, my - 220, 440, 440);
  }
  const vg = ctx.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * .35, VW / 2, VH / 2, Math.max(VW, VH) * .75);
  vg.addColorStop(0, 'rgba(5,7,15,0)'); vg.addColorStop(1, 'rgba(5,7,15,.6)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, VW, VH);
}

// ------------------------------------------------------------------ combat
let B = null;
const BGS = { meadow: 'bg/meadow', forest: 'bg/forest', ruins: 'bg/dusk', lair: 'bg/night', fort: 'bg/night' };
const TINT = { meadow: null, forest: null, ruins: 'rgba(30,50,120,.28)', lair: 'rgba(60,10,70,.5)', fort: 'rgba(190,60,15,.36)' };
function makeFoe(k) {
  const d = FOES[k];
  return { k, name: d.name, sprite: d.sprite, hp: d.hp, max: d.hp, atk: d.atk, mag: d.mag || d.atk, def: d.def, xp: d.xp, gold: d.gold, skills: d.skills, scale: d.scale || 1, tint: d.tint, boss: d.boss,
    status: {}, used: {}, anim: 'idle', t: Math.random(), once: false, then: 'idle', flash: 0, x: 0, y: 0, dead: false };
}
function startBattle(group, opts) {
  if (scene === 'battle') return;
  show(ui.prompt, false); player.path = []; keys.clear();
  const foes = group.map(makeFoe);
  if (opts.weak) for (const f of foes) { f.def = 3; f.hp = Math.round(f.max * .85); }
  if (opts.burnAll) for (const f of foes) { f.status.burn = { turns: 3 }; f.hp = Math.round(f.hp * .9); }
  B = { foes, hero: { anim: 'idle', t: 0, once: false, then: 'idle', flash: 0, x: 0, y: 0, status: {}, dead: false },
    fx: [], opts, busy: true, view: 'main', pending: null, shake: 0, over: false, start: { hp: S.hp, mp: S.mp, items: { ...S.items } } };
  scene = 'battle'; mode = 'battle';
  show(ui.hud, false); show(ui.battle, true);
  music(opts.boss ? 'boss' : 'battle');
  layoutBattle(true);
  const names = foes.map(f => f.name).join(', ');
  blog(opts.boss ? `${foes[0].name} te barre la route !` : `Combat : ${names}`);
  if (opts.boss) banner(foes[0].name, true);
  bParty();
  setTimeout(() => { B && heroTurnStart(); }, 900);
}
let BS = 2, GROUND_Y = 200;
function layoutBattle(init) {
  if (!B) return;
  const uiH = ui.battle.offsetHeight * (VH / (cv.clientHeight || VH));
  BS = VW < 520 ? 1.5 : 2;
  GROUND_Y = Math.round(clamp(VH - uiH - 18, VH * .45, VH * .86));
  if (init || !B.hero.moving) { B.hero.x = Math.round(VW * .24); B.hero.y = GROUND_Y; }
  const n = B.foes.length;
  const xs = n === 1 ? [.73] : n === 2 ? [.66, .84] : [.56, .72, .88];
  B.foes.forEach((f, i) => { if (!f.moving) { f.x = Math.round(VW * xs[i]); f.y = GROUND_Y - (n === 3 && i === 1 ? 10 : 0); } f.hx = Math.round(VW * xs[i]); });
}
function blog(t) { ui.blog.textContent = t; show(ui.blog, true); }
function setAnim(e, a, once = true, then = 'idle') { e.anim = a; e.t = 0; e.once = once; e.then = then; }
function heroSkills() { return H().skills; }
function bParty() {
  if (!B) return;
  const st = B.hero.status, tags = [];
  if (st.guard) tags.push(`Protégé (${st.guard.turns})`); if (st.poison) tags.push(`Empoisonné (${st.poison.turns})`); if (st.stun) tags.push('Entravé');
  $('bparty').innerHTML = `<div class="nm">${esc(H().name)} · Niv. ${S.lvl}</div>
    <div class="gbar"><i style="width:${pct(S.hp, S.stats.hp)}"></i><b>PV ${S.hp}/${S.stats.hp}</b></div>
    <div class="gbar mp"><i style="width:${pct(S.mp, S.stats.mp)}"></i><b>PM ${S.mp}/${S.stats.mp}</b></div>
    <div class="st">${tags.join(' · ') || '&nbsp;'}</div>`;
}
function bMenu() {
  const m = $('bmenu');
  if (!B || B.busy || B.over) { m.innerHTML = `<p class="hint">${B && B.over ? '' : 'Au tour des ennemis…'}</p><p class="hint mobile-hp">${esc(H().name)} · PV ${S.hp}/${S.stats.hp} · PM ${S.mp}/${S.stats.mp}</p>`; return; }
  const v = B.view;
  const hpLine = `<p class="hint">${esc(H().name)} · PV ${S.hp}/${S.stats.hp} · PM ${S.mp}/${S.stats.mp}</p>`;
  if (v === 'main') {
    m.innerHTML = `${hpLine}<button class="btn" data-a="attack">Attaquer</button><button class="btn" data-a="skills">Techniques</button>
      <button class="btn" data-a="items">Objets</button><button class="btn" data-a="flee" ${B.opts.noFlee ? 'disabled' : ''}>Fuir</button>`;
  } else if (v === 'skills') {
    m.innerHTML = heroSkills().slice(1).map((s, i) => {
      const locked = s.lvl > S.lvl, poor = S.mp < s.cost;
      return `<button class="btn full" data-a="skill" data-i="${i + 1}" ${locked || poor ? 'disabled' : ''}>${esc(locked ? 'Verrouillé' : s.name)}<span class="cost">${locked ? 'Niv. ' + s.lvl : s.cost + ' PM'}</span><br><small>${esc(locked ? '' : s.desc)}</small></button>`;
    }).join('') + '<button class="btn full" data-a="back">Retour</button>';
  } else if (v === 'items') {
    const it = Object.entries(S.items).filter(([, n]) => n > 0);
    m.innerHTML = (it.length ? it.map(([k, n]) => `<button class="btn full" data-a="item" data-k="${k}">${esc(ITEMS[k].name)} ×${n}<br><small>${esc(ITEMS[k].desc)}</small></button>`).join('') : '<p class="hint">Aucun objet.</p>') + '<button class="btn full" data-a="back">Retour</button>';
  } else if (v === 'target') {
    m.innerHTML = '<p class="hint">Choisis une cible (ou touche-la).</p>' + B.foes.map((f, i) => f.dead ? '' : `<button class="btn full" data-a="tgt" data-i="${i}">${esc(f.name)}<span class="cost" style="color:var(--hp)">${f.hp} PV</span></button>`).join('') + '<button class="btn full" data-a="back">Retour</button>';
  }
  const f = m.querySelector('button:not([disabled])'); if (f && !matchMedia('(pointer:coarse)').matches) f.focus({ preventScroll: true });
}
$('bmenu').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !B || B.busy) return;
  sfx('blip');
  const a = b.dataset.a;
  if (a === 'attack') chooseSkill(heroSkills()[0]);
  else if (a === 'skills' || a === 'items') { B.view = a; bMenu(); }
  else if (a === 'back') { B.view = 'main'; B.pending = null; bMenu(); }
  else if (a === 'skill') chooseSkill(heroSkills()[+b.dataset.i]);
  else if (a === 'item') useItem(b.dataset.k);
  else if (a === 'tgt') { const s = B.pending; B.pending = null; heroAct(s, B.foes[+b.dataset.i]); }
  else if (a === 'flee') flee();
});
const alive = () => B.foes.filter(f => !f.dead);
function chooseSkill(s) {
  if (S.mp < s.cost) return;
  const needT = (s.kind === 'atk' || s.kind === 'mag') && !s.all;
  if (needT && alive().length > 1) { B.pending = s; B.view = 'target'; bMenu(); return; }
  heroAct(s, alive()[0]);
}
function fxAnim(key, x, y, scale = 1, fps, flip = false) { const d = FX[key]; B.fx.push({ k: 'anim', key, x, y, t: 0, fps: fps || d[4], n: d[3], scale, flip }); return d[3] / (fps || d[4]) * 1000; }
function pop(x, y, text, color = '#fff', big = false) { B.fx.push({ k: 'pop', x, y, text, color, t: 0, big }); }
function proj(key, x0, y0, x1, y1, dur, scale = 1) {
  return new Promise(res => B.fx.push({ k: 'proj', key, x0, y0, x1, y1, t: 0, dur: dur / 1000, scale, res }));
}
function meteor(x1, y1) { return new Promise(res => B.fx.push({ k: 'meteor', x0: x1 + VW * .35, y0: -60, x1, y1, t: 0, dur: .7, res })); }
const topOf = e => e.y - (BOX['s:' + e.sprite]?.h || 40) * BS * (e.scale || 1);
function heroTop() { return B.hero.y - (BOX['s:' + H().sprite]?.h || 40) * BS; }
function moveTo(e, x, ms) {
  const x0 = e.x, t0 = performance.now(); e.moving = true;
  return new Promise(res => { const step = () => { if (!B) return res(); const k = Math.min(1, (performance.now() - t0) / ms); e.x = lerp(x0, x, k * (2 - k)); if (k < 1) requestAnimationFrame(step); else { e.moving = false; res(); } }; step(); });
}
function dmgCalc(att, mult, def, pierce) {
  let d = att * mult * 2 - (pierce ? 0 : def);
  d = Math.max(2, d) * rnd(.9, 1.1);
  const crit = Math.random() < .08; if (crit) d *= 1.5;
  return { d: Math.round(d), crit };
}
const midOf = f => (f.y + topOf(f)) / 2;
const heroMid = () => (B.hero.y + heroTop()) / 2;
function hurtFoe(f, d, crit, color) {
  f.hp = Math.max(0, f.hp - d); f.flash = 1;
  if (crit) fxAnim('crit', f.x, midOf(f), BS * .6);
  pop(f.x, topOf(f) - 4, (crit ? 'Critique ! ' : '') + d, color || (crit ? '#ffd54a' : '#fff'), crit);
  if (f.hp <= 0) { f.dead = true; setAnim(f, 'dead', true, null); }
  else setAnim(f, 'hurt');
}
async function heroAct(s, tgt) {
  B.busy = true; B.view = 'main'; bMenu();
  const hero = B.hero, st = S.stats;
  S.mp -= s.cost; bParty();
  blog(`${H().name} : ${s.name}`);
  if (s.kind === 'guard') {
    setAnim(hero, s.anim, s.anim !== 'guard', 'idle'); if (s.anim === 'guard') { hero.anim = 'guard'; hero.once = false; }
    sfx('magic'); fxAnim('sigil', hero.x, hero.y - 30, 1.4);
    hero.status.guard = { turns: s.turns, pct: s.pct || .6, regen: !!s.regen };
    pop(hero.x, heroTop() - 4, s.regen ? 'Barrière' : 'Rempart', '#9fd0ff');
    await wait(900); if (s.anim === 'guard') setAnim(hero, 'idle', false);
  } else if (s.kind === 'heal') {
    setAnim(hero, s.anim); await wait(350);
    sfx('heal'); fxAnim('hearts', hero.x, hero.y - 40, 1.4);
    const amt = Math.round(st.mag * 1.6 + 18);
    S.hp = Math.min(st.hp, S.hp + amt); delete hero.status.poison; delete hero.status.stun;
    pop(hero.x, heroTop() - 4, '+' + amt, '#7fe08a'); bParty();
    await wait(700);
  } else {
    const targets = s.all ? alive() : [tgt];
    const att = s.kind === 'atk' ? st.atk : st.mag;
    const apply = (f) => {
      if (f.dead) return;
      let mult = s.mult;
      if (s.combust && f.status.burn) mult *= 2;
      const r = dmgCalc(att, mult, f.def * (f.status.guard ? 2 : 1), s.pierce);
      hurtFoe(f, r.d, r.crit);
      if (!f.dead && s.burn && Math.random() < s.burn) { f.status.burn = { turns: 3 }; pop(f.x, topOf(f) - 18, 'Brûlure', '#ff9a4d'); }
      if (!f.dead && s.stun && Math.random() < s.stun && !f.boss) { f.status.stun = 1; pop(f.x, topOf(f) - 18, 'Étourdi', '#ffd54a'); }
      if (!f.dead && s.stun && f.boss && Math.random() < s.stun * .4) { f.status.stun = 1; pop(f.x, topOf(f) - 18, 'Étourdi', '#ffd54a'); }
    };
    if (s.kind === 'atk') {
      const t0 = s.all ? targets[Math.floor(targets.length / 2)] : tgt;
      setAnim(hero, 'walk', false); await moveTo(hero, t0.x - 46 * BS, 320);
      setAnim(hero, s.anim); const dur = animDur(H().sprite, s.anim);
      await wait(dur * .55); sfx('slash'); B.shake = 4;
      targets.forEach(f => fxAnim('slashH', f.x, midOf(f), BS * .55 * Math.max(.8, Math.min(1.4, f.scale))));
      if (s.fx) fxAnim(s.fx, t0.x, t0.y - 20, 1.6);
      targets.forEach(apply); sfx('hit');
      await wait(dur * .45 + 120);
      hero.flip = true; setAnim(hero, 'walk', false); await moveTo(hero, B.hero.homeX || Math.round(VW * .24), 300); hero.flip = false; setAnim(hero, 'idle', false);
    } else {
      setAnim(hero, s.anim);
      const dur = animDur(H().sprite, s.anim);
      const hx = hero.x + 30 * BS, hy = hero.y - 26 * BS;
      if (s.meteor) {
        await wait(dur * .6); sfx('fire');
        await Promise.all(targets.map((f, i) => wait(i * 140).then(() => meteor(f.x, f.y - 20))));
        B.shake = 8; targets.forEach(f => fxAnim('puff', f.x, f.y - 20, 1.3)); targets.forEach(apply);
      } else if (s.anim === 'jet') {
        await wait(dur * .3); sfx('fire');
        await Promise.all(targets.map((f, i) => wait(i * 90).then(() => proj('fireball', hx, hy + 8, f.x, f.y - 22 * BS * f.scale, 360, BS * .8))));
        targets.forEach(apply); B.shake = 4;
        await wait(dur * .3);
      } else {
        await wait(dur * .55);
        const key = s.proj || 'arcane';
        sfx(key === 'fireball' ? 'fire' : 'magic');
        await Promise.all(targets.map(f => proj(key, hx, hy, f.x, f.y - 22 * BS * f.scale, 380, BS * .8)));
        targets.forEach(apply); sfx('hit'); B.shake = 3;
      }
      if (s.healSelf) { S.hp = Math.min(st.hp, S.hp + s.healSelf); pop(hero.x, heroTop() - 4, '+' + s.healSelf, '#7fe08a'); fxAnim('hearts', hero.x, hero.y - 40, 1.2); }
      await wait(500);
    }
  }
  bParty();
  await afterHero();
}
async function useItem(k) {
  if (!S.items[k]) return;
  B.busy = true; B.view = 'main'; bMenu();
  const hero = B.hero;
  S.items[k]--;
  blog(`${H().name} utilise ${ITEMS[k].name}`);
  if (k === 'potion') { S.hp = Math.min(S.stats.hp, S.hp + 60); sfx('heal'); fxAnim('hearts', hero.x, hero.y - 40, 1.3); pop(hero.x, heroTop() - 4, '+60', '#7fe08a'); }
  else if (k === 'ether') { S.mp = Math.min(S.stats.mp, S.mp + 30); sfx('magic'); fxAnim('sigil', hero.x, hero.y - 30, 1.2); pop(hero.x, heroTop() - 4, '+30 PM', '#8fb8ff'); }
  else if (k === 'ember') {
    sfx('fire');
    await Promise.all(alive().map(f => proj('fireball', hero.x + 20, hero.y - 40, f.x, f.y - 30, 420, BS * .8)));
    for (const f of alive()) { hurtFoe(f, 45, false, '#ff9a4d'); fxAnim('puff', f.x, f.y - 20, 1.2); }
    B.shake = 5;
  }
  bParty(); await wait(800);
  await afterHero();
}
async function flee() {
  if (B.opts.noFlee) return;
  B.busy = true; bMenu();
  if (Math.random() < .7 || B.opts.boss) {
    if (B.opts.boss && Math.random() < .3) { blog('Impossible de fuir !'); await wait(800); return foesTurn(); }
    blog('Tu prends la fuite !'); sfx('blip');
    B.hero.flip = true; setAnim(B.hero, 'walk', false); await moveTo(B.hero, -60, 500);
    endBattle('flee');
  } else { blog('La fuite échoue !'); await wait(800); await foesTurn(); }
}
async function afterHero() {
  if (!alive().length) return victory();
  await foesTurn();
}
async function foesTurn() {
  for (const f of B.foes) {
    if (f.dead || !B || B.over) continue;
    await foeAct(f);
    bParty();
    if (S.hp <= 0) return defeat();
  }
  // fin de manche : effets
  for (const f of alive()) {
    if (f.status.burn) {
      const d = Math.max(3, Math.round(S.stats.mag * .45)); hurtFoe(f, d, false, '#ff9a4d'); fxAnim('puff', f.x, f.y - 18, .8);
      if (--f.status.burn.turns <= 0) delete f.status.burn;
    }
    if (f.status.guard && --f.status.guard <= 0) delete f.status.guard;
  }
  const hs = B.hero.status;
  if (hs.poison) { const d = Math.max(2, Math.round(S.stats.hp * .05)); S.hp = Math.max(1, S.hp - d); pop(B.hero.x, heroTop() - 4, '-' + d, '#c58bff'); if (--hs.poison.turns <= 0) delete hs.poison; }
  if (hs.guard) { if (hs.guard.regen) { const r = Math.round(S.stats.hp * .06); S.hp = Math.min(S.stats.hp, S.hp + r); pop(B.hero.x, heroTop() - 18, '+' + r, '#7fe08a'); } if (--hs.guard.turns <= 0) delete hs.guard; }
  bParty();
  await wait(350);
  if (!alive().length) return victory();
  heroTurnStart();
}
async function heroTurnStart() {
  if (!B || B.over) return;
  const regen = 3;
  S.mp = Math.min(S.stats.mp, S.mp + regen);
  bParty();
  if (B.hero.status.stun) {
    delete B.hero.status.stun; blog(`${H().name} perd son tour !`); await wait(1000); return foesTurn();
  }
  B.busy = false; B.view = 'main'; blog(`À toi, ${H().name}.`); bMenu();
}
function heroHit(raw, o = {}) {
  const hs = B.hero.status;
  let d = Math.max(1, raw - (o.pierce ? 0 : S.stats.def * .9)) * rnd(.9, 1.1);
  if (hs.guard) d *= 1 - hs.guard.pct;
  d = Math.round(d);
  S.hp = Math.max(0, S.hp - d);
  pop(B.hero.x, heroTop() - 4, '-' + d, '#ff6b6b');
  B.hero.flash = 1; B.shake = 5; sfx(hs.guard && sample('clang') ? '' : 'hurt');
  if (S.hp > 0 && B.hero.anim !== 'guard') setAnim(B.hero, 'hurt');
  bParty();
  return d;
}
async function foeAct(f) {
  if (f.status.stun) { delete f.status.stun; pop(f.x, topOf(f) - 4, 'Étourdi', '#ffd54a'); await wait(650); return; }
  const r = Math.random();
  let act = 'atk';
  if (f.k === 'mush' && r < .3) act = 'spores';
  if ((f.k === 'goblin' || f.k === 'grizzle') && r < .22 && S.gold > 0) act = 'steal';
  if (f.k === 'eye' && r < .3) act = 'gaze';
  if (f.k === 'skel' && r < .2 && !f.status.guard) act = 'guard';
  if (f.k === 'boar' && r < .35) act = 'charge';
  if (f.k === 'orc' && r < .3) act = 'cleave';
  if (f.k === 'berserk' && r < .3) act = 'frenzy';
  if (f.k === 'gorrak') act = (!f.used.warcry && f.hp < f.max * .5) ? 'warcry' : r < .35 ? 'frenzy' : 'atk';
  if (f.k === 'shaman') {
    const hurt = B.foes.filter(o => !o.dead && o.hp < o.max * .55).sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
    act = hurt && r < .7 ? 'mend' : r < .6 ? 'hex' : 'atk';
    if (act === 'mend') f.mendT = hurt;
  }
  if (f.k === 'captain') act = r < .3 ? 'bonecrush' : r < .42 && !f.status.guard ? 'guard' : 'atk';
  if (f.k === 'malkar') act = (!f.used.ritual && f.hp < f.max * .4) ? 'ritual' : r < .38 ? 'inferno' : r < .62 ? 'chains' : 'bolt';
  const hero = B.hero;
  const names = { spores: 'Spores toxiques', steal: 'Vol à la tire', gaze: 'Regard perçant', guard: 'Garde osseuse', bonecrush: 'Broie-os', inferno: 'Brasier infernal', chains: 'Chaînes de ronces', ritual: 'Rituel de sang', bolt: 'Trait de feu', charge: 'Charge furieuse', cleave: 'Fendoir', frenzy: 'Frénésie', warcry: 'Cri de guerre', hex: 'Maléfice', mend: 'Onguent tribal', atk: f.k === 'boar' ? 'Coup de boutoir' : 'Attaque' };
  blog(`${f.name} : ${names[act]}`);
  if (act === 'guard') { f.status.guard = 2; fxAnim('sigil', f.x, f.y - 30, 1.2); sfx('magic'); pop(f.x, topOf(f) - 4, 'Défense +', '#9fd0ff'); await wait(800); return; }
  if (act === 'ritual') {
    f.used.ritual = 1; setAnim(f, 'atk'); fxAnim('sigil', f.x, f.y - 40, 2); sfx('heal');
    const h = Math.round(f.max * .2); f.hp = Math.min(f.max, f.hp + h); pop(f.x, topOf(f) - 4, '+' + h, '#7fe08a'); await wait(1100); return;
  }
  if (act === 'warcry') {
    f.used.warcry = 1; f.atk = Math.round(f.atk * 1.3); setAnim(f, 'atk2'); B.shake = 6; sfx('hurt');
    fxAnim('spikes', f.x, f.y - 20, 2); pop(f.x, topOf(f) - 4, 'Rage ! Attaque +30 %', '#ff7a5a'); await wait(1100); return;
  }
  if (act === 'mend') {
    const t = f.mendT && !f.mendT.dead ? f.mendT : f;
    setAnim(f, 'heal'); sfx('heal'); await wait(animDur('shaman', 'heal') * .5);
    fxAnim('hearts', t.x, t.y - 30, 1.3);
    const h = Math.round(t.max * .3); t.hp = Math.min(t.max, t.hp + h); pop(t.x, topOf(t) - 4, '+' + h, '#7fe08a');
    await wait(700); return;
  }
  if (act === 'hex') {
    setAnim(f, 'cast'); await wait(animDur('shaman', 'cast') * .55);
    sfx('magic'); fxAnim('roots', hero.x, hero.y - 22, 1.4); await wait(350);
    heroHit(f.mag * 1.6);
    if (Math.random() < .35) { hero.status.poison = { turns: 3 }; pop(hero.x, heroTop() - 18, 'Maudit', '#9be35a'); }
    await wait(500); return;
  }
  if (f.k === 'malkar') {
    setAnim(f, 'atk'); const dur = animDur('wiz', 'atk'); await wait(dur * .45);
    if (act === 'chains') {
      fxAnim('roots', hero.x, hero.y - 22, 1.5); sfx('hit'); await wait(400);
      heroHit(f.mag * 1.8 * .7);
      if (Math.random() < .35) { hero.status.stun = 1; pop(hero.x, heroTop() - 18, 'Entravé !', '#c58bff'); }
    } else {
      sfx('fire');
      await proj('fireball', f.x - 30 * BS, f.y - 30 * BS, hero.x, hero.y - 22 * BS, 420, BS * (act === 'inferno' ? 1.2 : .8));
      heroHit(f.mag * 1.8 * (act === 'inferno' ? 1.3 : 1.0));
      if (act === 'inferno' && Math.random() < .4) { hero.status.poison = { turns: 3 }; pop(hero.x, heroTop() - 18, 'Brûlure', '#ff9a4d'); }
    }
    await wait(500); return;
  }
  // monstres de corps à corps
  const flies = f.k === 'eye';
  const charging = act === 'charge';
  setAnim(f, charging ? 'run' : 'walk', false); await moveTo(f, hero.x + (charging ? 30 : 44) * BS, charging ? 220 : 320);
  const swing = act === 'cleave' ? 'atk2' : 'atk';
  setAnim(f, swing); const dur = animDur(f.sprite, swing);
  await wait(dur * .62);
  let mult = 1, o = {};
  if (charging) { mult = 1.4; B.shake = 7; if (Math.random() < .25 && !hero.status.guard) { hero.status.stun = 1; pop(hero.x, heroTop() - 18, 'Renversé !', '#ffd54a'); } }
  if (act === 'cleave') { mult = 1.35; B.shake = 5; }
  if (act === 'frenzy') {
    mult = .75; sfx('slash'); fxAnim('slashF', B.hero.x, heroMid(), BS * .5, null, true); heroHit(f.atk * 1.8 * mult); await wait(320);
    setAnim(f, 'atk2'); await wait(animDur(f.sprite, 'atk2') * .6);
  }
  if (act === 'spores') { mult = .6; fxAnim('puff', hero.x, hero.y - 30, 1); }
  if (act === 'gaze') { o.pierce = true; }
  if (act === 'bonecrush') { mult = 1.5; fxAnim('spikes', hero.x, hero.y - 22, 1.5); }
  if (act === 'steal') mult = .8;
  sfx('slash');
  if (act !== 'spores' && act !== 'gaze') fxAnim('slashF', B.hero.x, heroMid(), BS * (charging || act === 'cleave' ? .62 : .5), null, true);
  heroHit(f.atk * 1.8 * mult, o);
  if (act === 'spores' && Math.random() < .6) { hero.status.poison = { turns: 3 }; pop(hero.x, heroTop() - 18, 'Poison', '#c58bff'); }
  if (act === 'steal') { const g = Math.min(S.gold, Math.round(rnd(5, 12))); S.gold -= g; if (g) pop(f.x, topOf(f) - 18, `-${g} or`, '#f4c95d'); }
  await wait(dur * .38 + 80);
  f.flip = false; setAnim(f, 'walk', false); await moveTo(f, f.hx, 300); f.flip = true; setAnim(f, 'idle', false);
  if (flies) await wait(50);
}
function levelUps() {
  const out = [];
  while (S.lvl < XP_TABLE.length - 1 && S.xp >= XP_TABLE[S.lvl + 1]) {
    S.lvl++;
    const g = H().grow;
    for (const k in g) S.stats[k] += g[k];
    S.hp = S.stats.hp; S.mp = S.stats.mp;
    const learned = H().skills.filter(s => s.lvl === S.lvl).map(s => s.name);
    out.push(`Niveau ${S.lvl} ! PV +${g.hp}, PM +${g.mp}, Force +${g.atk}, Magie +${g.mag}, Défense +${g.def}` + (learned.length ? ` · Nouvelle technique : ${learned.join(', ')}` : ''));
  }
  return out;
}
async function victory() {
  if (B.over) return; B.over = true; bMenu();
  await wait(900);
  const xp = B.foes.reduce((a, f) => a + f.xp, 0), gold = B.foes.reduce((a, f) => a + f.gold, 0);
  S.xp += xp; S.gold += gold;
  const ups = levelUps();
  sfx(ups.length ? 'lvl' : 'win');
  blog('Victoire !');
  const opts = B.opts;
  if (opts.id === 'malkar') { endBattle('win'); return; }
  const mf = MAPFOES.find(m => m.id === opts.id), drop = opts.drop || (mf && mf.drop);
  let loot = '';
  if (drop && giveGear(drop, true)) loot = `<p class="slot" style="justify-content:center">${gearIcon(drop)}<span>Butin : <b style="color:var(--gold)">${esc(EQUIP[drop].name)}</b><br><small>${canWear(drop) ? esc(bonusText(EQUIP[drop].bonus)) + (S.equip[EQUIP[drop].slot] === drop ? ' · équipé' : ' · dans ton sac') : 'Pas pour ta classe : Tobin te la rachètera'}</small></span></p>`;
  await modal(`<h2 class="ribbon">Victoire !</h2><p>+${xp} XP · +${gold} or</p>${loot}${ups.map(u => `<p style="color:var(--xp)">${esc(u)}</p>`).join('')}<div class="row"><button class="btn gold" data-close="ok">Continuer</button></div>`);
  endBattle('win');
}
async function defeat() {
  if (B.over) return; B.over = true; bMenu();
  setAnim(B.hero, 'dead', true, null);
  await wait(1300);
  const r = await modal(`<h2 class="ribbon red">Tu es tombé…</h2><p>La brume se referme sur toi. Mais l'histoire n'est pas finie.</p>
    <div class="row"><button class="btn gold" data-close="retry">Réessayer le combat</button><button class="btn" data-close="well">Revenir au puits (-50 % d'or)</button></div>`);
  const opts = B.opts, group = B.foes.map(f => f.k), start = B.start;
  if (r === 'retry') {
    S.hp = start.hp; S.mp = start.mp; S.items = { ...start.items };
    endBattle('retry', true);
    startBattle(group, opts);
  } else {
    S.gold = Math.floor(S.gold / 2); S.hp = S.stats.hp; S.mp = S.stats.mp;
    endBattle('lose');
    player.x = 36.5; player.y = 39.5; player.path = [];
    camX = iso(player.x, player.y).x - VW / 2; camY = iso(player.x, player.y).y - VH / 2;
    toast('Ysolde t\'a ramené au village');
  }
}
function endBattle(result, silent) {
  const opts = B.opts;
  B = null; scene = 'map'; mode = 'map';
  show(ui.battle, false); show(ui.blog, false); show(ui.hud, true);
  if (!silent) music(mapSong());
  const mf = MAPFOES.find(m => m.id === opts.id);
  if (result === 'win') {
    if (!S.defeated.includes(opts.id)) S.defeated.push(opts.id);
    if (opts.onWin) opts.onWin();
  } else if (mf) {
    mf.cool = 3.5; mf.x = mf.hx; mf.y = mf.hy;
    if (opts.onRetreat && result !== 'retry') opts.onRetreat();
  } else if (opts.onRetreat && result !== 'retry') opts.onRetreat();
  if (S.hp <= 0) S.hp = 1;
  hud(); save();
}
function drawBattle(time, dt) {
  const bgk = B.opts.bg || 'forest', img = IMG[BGS[bgk]];
  ctx.save();
  if (B.shake > .2 && !REDUCED) { ctx.translate(Math.round(rnd(-B.shake, B.shake)), Math.round(rnd(-B.shake, B.shake))); }
  B.shake *= .85;
  if (img) {
    const s = Math.max(VW / img.width, (GROUND_Y + 40) / img.height * 1.0);
    const w = img.width * s, h = img.height * s;
    ctx.imageSmoothingEnabled = s < 1;
    ctx.drawImage(img, Math.round((VW - w) / 2), Math.round(GROUND_Y + 30 - h), Math.ceil(w), Math.ceil(h));
    ctx.imageSmoothingEnabled = false;
  }
  ctx.fillStyle = '#2e4a2a'; ctx.fillRect(0, GROUND_Y + 28, VW, VH);
  if (TINT[bgk]) { ctx.fillStyle = TINT[bgk]; ctx.fillRect(-10, -10, VW + 20, VH + 20); }
  const gr = ctx.createLinearGradient(0, GROUND_Y - 30, 0, VH); gr.addColorStop(0, 'rgba(8,10,20,0)'); gr.addColorStop(1, 'rgba(8,10,20,.75)');
  ctx.fillStyle = gr; ctx.fillRect(0, GROUND_Y - 30, VW, VH);
  // personnages
  const hero = B.hero;
  hero.homeX = Math.round(VW * .24);
  const step = e => { e.t += dt; e.flash = Math.max(0, (e.flash || 0) - dt * 4); };
  step(hero); B.foes.forEach(step);
  const ents = [...B.foes.map(f => ({ e: f, foe: true })), { e: hero, foe: false }].sort((a, b) => a.e.y - b.e.y);
  for (const { e, foe } of ents) {
    const key = foe ? e.sprite : H().sprite, sc = BS * (e.scale || 1);
    const a = animOf(key, e.anim);
    if (e.once && e.t * a[2] >= a[1]) { if (e.then) { e.anim = e.then; e.t = 0; e.once = false; } }
    const hold = e.once && !e.then;
    if (!SPRITES[key].dirs) drawShadow(e.x, e.y + 2, 12 * sc);
    const fly = key === 'eye' ? -22 * BS + Math.sin(time * 4 + e.x) * 3 : 0;
    drawChar(ctx, key, e.anim, e.t, e.x, e.y + fly, foe ? (e.flip !== false) : !!e.flip, sc, { tint: e.tint, flash: e.flash, hold, alpha: foe && e.dead ? clamp(1 - (e.t - .6), 0, 1) : 1 });
    if (foe && !e.dead) {
      const top = topOf(e) + fly - 10, w = 44;
      ctx.fillStyle = '#05070f'; ctx.fillRect(Math.round(e.x - w / 2 - 1), Math.round(top - 1), w + 2, 6);
      ctx.fillStyle = '#e5484d'; ctx.fillRect(Math.round(e.x - w / 2), Math.round(top), Math.round(w * e.hp / e.max), 4);
      ctx.fillStyle = '#fff'; ctx.font = '8px "Pixelify Sans",sans-serif'; ctx.textAlign = 'center';
      const tag = (e.status.burn ? ' 🔥' : '') + (e.status.stun ? ' ✦' : '');
      ctx.fillText(e.name + tag, Math.round(e.x), Math.round(top - 4));
      if (B.view === 'target' && !B.busy) { ctx.fillStyle = '#f4c95d'; const by = top - 16 + Math.sin(time * 6) * 2; ctx.beginPath(); ctx.moveTo(e.x - 5, by - 6); ctx.lineTo(e.x + 5, by - 6); ctx.lineTo(e.x, by); ctx.fill(); }
    }
  }
  // effets
  for (const f of B.fx) {
    f.t += dt;
    if (f.k === 'anim') { drawFx(ctx, f.key, f.t * f.fps, f.x, f.y, f.scale, f.flip); f.done = f.t * f.fps >= f.n; }
    else if (f.k === 'pop') {
      const k = f.t / 1.1;
      ctx.globalAlpha = clamp(1.6 - k * 1.6, 0, 1); ctx.font = `${f.big ? 13 : 10}px "Pixelify Sans",sans-serif`; ctx.textAlign = 'center';
      ctx.fillStyle = '#05070f'; ctx.fillText(f.text, Math.round(f.x) + 1, Math.round(f.y - k * 18) + 1);
      ctx.fillStyle = f.color; ctx.fillText(f.text, Math.round(f.x), Math.round(f.y - k * 18));
      ctx.globalAlpha = 1; f.done = k >= 1;
    } else if (f.k === 'proj') {
      const k = Math.min(1, f.t / f.dur), x = lerp(f.x0, f.x1, k), y = lerp(f.y0, f.y1, k) - Math.sin(k * Math.PI) * 18;
      const d = FX[f.key], travel = f.key === 'fireball' ? [1, 5] : [0, 4];
      const fr = travel[0] + Math.floor(f.t * d[4]) % (travel[1] - travel[0] + 1);
      drawFx(ctx, f.key, fr, x, y, f.scale, f.x1 < f.x0);
      if (k >= 1 && !f.done) {
        f.done = true; f.res();
        const imp = f.key === 'fireball' ? 6 : 5;
        B.fx.push({ k: 'imp', key: f.key, x: f.x1, y: f.y1, t: 0, from: imp, n: d[3], fps: d[4], scale: f.scale, flip: f.x1 < f.x0 });
      }
    } else if (f.k === 'imp') { const fr = f.from + f.t * f.fps; drawFx(ctx, f.key, fr, f.x, f.y, f.scale, f.flip); f.done = fr >= f.n; }
    else if (f.k === 'meteor') {
      const k = Math.min(1, f.t / f.dur), x = lerp(f.x0, f.x1, k), y = lerp(f.y0, f.y1, k);
      const im = IMG['fx/fire_' + (1 + Math.floor(f.t * 14) % 8)];
      if (im) { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(f.y1 - f.y0, f.x1 - f.x0) - Math.PI); const s = .22 * BS; ctx.drawImage(im, -im.width * s * .2, -im.height * s / 2, im.width * s, im.height * s); ctx.restore(); }
      if (k >= 1 && !f.done) { f.done = true; f.res(); }
    }
  }
  B.fx = B.fx.filter(f => !f.done);
  ctx.restore();
}

// ------------------------------------------------------------------ écrans
function toTitle() {
  scene = 'none'; mode = 'title'; music('title');
  [ui.hud, ui.battle, ui.blog, ui.dlg, ui.prompt, $('select')].forEach(e => show(e, false));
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
    if (s.next <= 0 && s.anim === 'idle') { s.anim = pick(['atk', key === 'knight' ? 'atk2' : key === 'fire' ? 'jet' : 'sphere']); s.t = 0; }
    if (s.anim !== 'idle' && s.t > animDur(key, s.anim) / 1000) { s.anim = 'idle'; s.t = 0; s.next = 2.5 + Math.random() * 2; }
    drawChar(g, key, s.anim, s.t, 70, 128, false, 2);
  }
}
async function newGame(hero) {
  S = newState(hero);
  player.x = S.pos.x; player.y = S.pos.y; player.path = [];
  for (const f of MAPFOES) { f.x = f.hx; f.y = f.hy; f.cool = 0; }
  enterMap();
  await talk([['narr', "Brumeval, à l'aube. La brume n'a jamais été aussi épaisse. On dit qu'elle a déjà avalé deux fermes."],
    ['narr', 'Ysolde, la gardienne de l\'orage, t\'attend près du puits du village.']]);
}
function continueGame(saved) {
  S = saved;
  S.gear = S.gear || []; S.equip = S.equip || { weapon: null, armor: null, charm: null };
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
  show(ui.hud, true); drawPortrait($('hudport'), H().sprite); hud();
  music(mapSong());
}

// ------------------------------------------------------------------ entrées
const KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
addEventListener('keydown', e => {
  const k = KEYMAP[e.code];
  if (mode === 'map' && k) { keys.add(k); e.preventDefault(); return; }
  const act = e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter';
  if (mode === 'dialog') {
    if (DLG && DLG.full && DLG.choices && /^Digit[1-4]$/.test(e.code)) { const i = +e.code.slice(5) - 1; if (DLG.choices[i]) dlgNext(DLG.choices[i][1]); e.preventDefault(); return; }
    if (act && !(DLG && DLG.full && DLG.choices)) { e.preventDefault(); dlgAdvance(); }
    return;
  }
  if (mode === 'map') {
    if (act) { e.preventDefault(); interact(nearestInteract()); }
    else if (e.code === 'KeyI') openBag();
    else if (e.code === 'KeyM') toggleSound();
  }
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) keys.delete(k); });
addEventListener('blur', () => keys.clear());
function toScreen(ev) { const r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) * VW / r.width, y: (ev.clientY - r.top) * VH / r.height }; }
cv.addEventListener('pointerdown', ev => {
  ac();
  const p = toScreen(ev);
  if (mode === 'dialog') { dlgAdvance(); return; }
  if (mode === 'battle' && B && !B.busy && (B.view === 'target' || B.view === 'main')) {
    for (const [i, f] of B.foes.entries()) {
      if (f.dead) continue;
      const top = topOf(f);
      if (Math.abs(p.x - f.x) < 26 * BS * .6 && p.y > top - 10 && p.y < f.y + 6) {
        if (B.view === 'target' && B.pending) { const s = B.pending; B.pending = null; heroAct(s, f); }
        else if (B.view === 'main') heroAct(heroSkills()[0], f);
        return;
      }
    }
    return;
  }
  if (mode !== 'map') return;
  const wx = p.x + Math.round(camX), wy = p.y + Math.round(camY);
  // clic sur un personnage ?
  for (const n of NPCS) {
    if (n.cond && !n.cond()) continue;
    const q = iso(n.x, n.y), b = BOX['s:' + n.sprite];
    if (b && Math.abs(wx - q.x) < 14 && wy < q.y + 6 && wy > q.y - b.h - 4) return goTo(n.x, n.y, { kind: 'npc', o: n });
  }
  const a = (wx - N * HW) / HW, c = wy / HH;
  const u = (a + c) / 2, v = (c - a) / 2;
  for (const s of SPOTS) if ((!s.cond || s.cond()) && Math.hypot(u - s.x, v - s.y) < 1.3) return goTo(s.x, s.y, { kind: 'spot', o: s });
  goTo(u, v, null);
});
function goTo(u, v, target) {
  const near = nearestInteract();
  if (target && near && near.o === target.o) { interact(near); return; }
  const path = findPath(Math.floor(player.x), Math.floor(player.y), Math.floor(u), Math.floor(v));
  player.path = path; pendingSpot = target;
  if (!path.length && target) { const t = nearestInteract(); if (t) interact(t); }
}
function toggleSound() { SOUND = !SOUND; $('bSnd').textContent = SOUND ? 'Son' : 'Muet'; if (SOUND) ac(); music(MUSIC.want, true); }
$('bSnd').addEventListener('click', e => { e.currentTarget.blur(); toggleSound(); });
$('bBag').addEventListener('click', e => { e.currentTarget.blur(); openBag(); });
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
  if (B) layoutBattle(false);
}
addEventListener('resize', resize);
let last = performance.now(), TIME = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; TIME += dt;
  try {
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) show(ui.toast, false); else if (toastT < .5) ui.toast.style.opacity = toastT * 2; }
    updateDialog(dt);
    if (mode === 'select') drawSelect(dt);
    if (scene === 'map' && S) {
      if (mode === 'map') updateMap(dt);
      else if (player.anim !== 'idle') { player.anim = 'idle'; }
      drawMap(TIME);
    } else if (scene === 'battle' && B) { layoutBattle(false); drawBattle(TIME, dt); }
    else { ctx.fillStyle = '#0e1326'; ctx.fillRect(0, 0, VW, VH); }
  } catch (err) { console.error(err); }
  requestAnimationFrame(frame);
}

// snapshot pour les rechargements à chaud
window.claude?.hot?.snapshot?.(() => (S && scene !== 'battle' ? { S } : {}));

async function boot(data) {
  resize();
  requestAnimationFrame(frame);
  await loadAll(p => { $('lbar').style.width = Math.round(p * 100) + '%'; $('lt').textContent = Math.round(p * 100) + ' %'; });
  computeBoxes();
  S = { flags: {} };
  genWorld();
  buildGround();
  const bar = SPOTS.find(s => s.id === 'barrier'); bar.x = BRIDGE.x; bar.y = BRIDGE.y;
  S = null;
  // vérification : tout est atteignable une fois le pont ouvert
  if (location.hash === '#debug') {
    S = { flags: { barrierOpen: 1 } };
    for (const [n, x, y] of [['ysolde', 35, 38], ['grizzle', 15, 33], ['statue', 22, 6], ['malkar', 7, 7], ['m2', 43, 21], ['gorrak', 39, 8], ['o1', 40, 15], ['o2', 36, 10], ['o3', 42, 12], ['b1', 26, 35], ['b2', 22, 37], ['b3', 39, 30]]) if (!findPath(37, 42, x, y).length) console.warn('injoignable', n);
    S = null;
    if (location.hash === '#debug') window.__G = { player, NPCS, MAPFOES, FAUNA, walkOK: (x, y) => { const s0 = S; S = { flags: { barrierOpen: 1 } }; const r = walkTile(x, y); S = s0; return r; }, findPath, walkTile, nearestInteract, startBattle, get S() { return S; }, get mode() { return mode; }, get B() { return B; }, MUSIC };
  }
  show($('loading'), false);
  if (data && data.S && data.S.hero) continueGame(data.S);
  else toTitle();
}
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
}

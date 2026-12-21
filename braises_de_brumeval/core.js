// Cœur : outils, chargement, dessin des sprites, sons, statistiques, butin, sauvegarde.
'use strict';
const $ = s => document.querySelector(s);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const irnd = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
// bruit de valeur lissé
const NZ = (() => { const r = mulberry(1337); return Array.from({ length: 256 * 256 }, () => r()); })();
function vnoise(x, y) {
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const g = (i, j) => NZ[((j & 255) << 8) | (i & 255)];
  return lerp(lerp(g(x0, y0), g(x0 + 1, y0), sx), lerp(g(x0, y0 + 1), g(x0 + 1, y0 + 1), sx), sy);
}
const fbm = (x, y, o = 4) => { let a = 0, f = 1, w = .5, n = 0; for (let i = 0; i < o; i++) { a += vnoise(x * f, y * f) * w; n += w; f *= 2.03; w *= .5; } return a / n; };

// ------------------------------------------------------------------ chargement
const IMG = {}, BOX = {};
function fileList() {
  const s = new Set();
  for (const k in SPR) for (const a in SPR[k].anims) s.add(SPR[k].anims[a][0]);
  for (const k in FX) s.add(FX[k][0]);
  for (const k in FTS) s.add('fts/' + k);
  for (const k in FX2) s.add('fx2/' + k);
  ['ui/icons', 'bg/forest', 'bg/dusk', 'bg/night'].forEach(x => s.add(x));
  return [...s];
}
function loadAll(onp) {
  const list = fileList(); let done = 0;
  return Promise.all(list.map(f => new Promise(res => {
    const im = new Image();
    im.onload = () => { IMG[f] = im; onp(++done / list.length); res(); };
    im.onerror = () => { console.warn('image manquante', f); onp(++done / list.length); res(); };
    im.src = 'assets/' + f + '.png';
  })));
}
function computeBoxes() {
  for (const k in SPR) { const sp = SPR[k]; BOX[k] = { cx: sp.fw / 2, y1: sp.foot - 1 }; }
}

// ------------------------------------------------------------------ sprites à 8 directions
// rangées : 0 est, 1 sud-est, 2 sud, 3 sud-ouest, 4 ouest, 5 nord-ouest, 6 nord, 7 nord-est (sens horaire à l'écran)
const dirRow = (dx, dy) => ((Math.round(Math.atan2((dx + dy) * .5, dx - dy) / (Math.PI / 4)) % 8) + 8) % 8;
const rowScreen = (sx, sy) => ((Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) % 8) + 8) % 8;
const TMP = document.createElement('canvas'), tg = TMP.getContext('2d');
function animOf(key, anim) { const sp = SPR[key]; return sp.anims[anim] || sp.anims.idle; }
function animDur(key, anim) { const a = animOf(key, anim); return a[1] / a[2]; }
function drawChar(g, key, anim, t, x, y, row, scale = 1, o = {}) {
  const sp = SPR[key], a = animOf(key, anim), img = IMG[a[0]], b = BOX[key];
  if (!img || !b) return;
  let f = Math.floor(t * a[2]); f = o.hold ? Math.min(f, a[1] - 1) : f % a[1];
  if (o.frame != null) f = o.frame;
  if (o.prog != null) f = Math.min(a[1] - 1, Math.floor(o.prog * a[1]));
  let src = img, sx = f * sp.fw, sy = (row ?? 2) * sp.fh;
  if (o.tint || o.flash) {
    TMP.width = sp.fw; TMP.height = sp.fh;
    tg.drawImage(img, sx, sy, sp.fw, sp.fh, 0, 0, sp.fw, sp.fh);
    tg.globalCompositeOperation = 'source-atop';
    if (o.tint) { tg.globalAlpha = o.tintA ?? .35; tg.fillStyle = o.tint; tg.fillRect(0, 0, sp.fw, sp.fh); }
    if (o.flash) { tg.globalAlpha = clamp(o.flash, 0, 1); tg.fillStyle = o.flashCol || '#fff'; tg.fillRect(0, 0, sp.fw, sp.fh); }
    tg.globalAlpha = 1; tg.globalCompositeOperation = 'source-over';
    src = TMP; sx = 0; sy = 0;
  }
  const s = scale * (sp.ms ?? 1);
  g.save(); g.globalAlpha = o.alpha ?? 1;
  g.drawImage(src, sx, sy, sp.fw, sp.fh, Math.round(x - b.cx * s), Math.round(y - (b.y1 + 1) * s), sp.fw * s, sp.fh * s);
  g.restore();
}
// effets du pack (bandes horizontales) ; mode 'c' centré, 'a' ancré
function drawFx2(g, key, t, x, y, o = {}) {
  const d = FX2[key], im = IMG['fx2/' + key]; if (!d || !im) return;
  const n = d[2], fw = d[3], fh = im.height;
  let f = Math.floor(t * (o.fps || 24)); if (o.loop) f %= n; else if (f >= n) return;
  const s = o.scale || 1, sy = o.squash || 1;
  g.save(); g.globalAlpha = o.alpha ?? 1; if (o.add) g.globalCompositeOperation = 'lighter';
  let src = im, sx = f * fw;
  if (o.tint) {
    TMP.width = fw; TMP.height = fh; tg.clearRect(0, 0, fw, fh); tg.drawImage(im, sx, 0, fw, fh, 0, 0, fw, fh);
    tg.globalCompositeOperation = 'source-atop'; tg.globalAlpha = o.tintA ?? .75; tg.fillStyle = o.tint; tg.fillRect(0, 0, fw, fh); tg.globalAlpha = 1; tg.globalCompositeOperation = 'source-over';
    src = TMP; sx = 0;
  }
  g.translate(Math.round(x), Math.round(y)); if (o.rot) g.rotate(o.rot);
  const ax = o.anchor ? d[0] : fw / 2, ay = o.anchor ? d[1] : fh / 2;
  g.drawImage(src, sx, 0, fw, fh, -ax * s, -ay * s * sy, fw * s, fh * s * sy);
  g.restore();
}
function drawFx(g, key, frame, x, y, scale = 1, flip = false, alpha = 1) {
  const [file, w, h, n] = FX[key], img = IMG[file]; if (!img) return;
  frame = clamp(Math.floor(frame), 0, n - 1);
  g.save(); g.globalAlpha = alpha; g.translate(Math.round(x), Math.round(y)); if (flip) g.scale(-1, 1);
  g.drawImage(img, frame * w, 0, w, h, -w * scale / 2, -h * scale / 2, w * scale, h * scale);
  g.restore();
}
function drawPiece(g, n, x, y, s = 1, alpha = 1) {
  const a = FTS[n], im = IMG['fts/' + n]; if (!a || !im) return;
  g.globalAlpha = alpha;
  if (a[2] > 1) { const f = Math.floor(performance.now() / 90) % a[2]; g.drawImage(im, f * a[3], 0, a[3], im.height, x - a[0] * s, y - a[1] * s, a[3] * s, im.height * s); }
  else g.drawImage(im, x - a[0] * s, y - a[1] * s, im.width * s, im.height * s);
  g.globalAlpha = 1;
}
// icône de l'atlas (48 px, 16 colonnes) dans un canvas ou comme style CSS
function iconCss(id) { const i = ICON[id] ?? 0; return `background-position:${-(i % 16) * 48}px ${-Math.floor(i / 16) * 48}px`; }

// ------------------------------------------------------------------ sons
let AC = null;
const SND = {}, SND_N = {};
const OPTS = { sound: true, music: true, vol: .8 };
function ac() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } if (AC) loadSounds(); }
  if (AC && AC.state === 'suspended') AC.resume().catch(() => { });
  return AC;
}
function loadSounds() {
  fetch('assets/snd/snd.json').then(r => r.json()).then(j => {
    for (const k in j) { SND_N[k] = j[k]; for (let i = 1; i <= j[k]; i++) fetch(`assets/snd/${k}${i}.mp3`).then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b)).then(buf => { (SND[k] = SND[k] || []).push(buf); }).catch(() => { }); }
  }).catch(() => { });
}
const SVOL = { swing: .5, whoosh: .5, flesh: .55, armor: .5, crit: .6, stab: .5, phurt: .6, death: .45, bow: .55, fire: .5, boom: .55, ice: .5, icehit: .5, zap: .5, bolt: .45, block: .6, click: .35, coin: .5, pickup: .5, levelup: .6, drink: .55, skel: .45, gob: .45, zombie: .4, buff: .5, debuff: .45, bless: .5, rune: .5, gate: .5, achieve: .6, quest: .6, accept: .5, equip: .5, inv: .4, laugh: .45 };
let lastSnd = {};
function sfx(k, vol = 1, rate = 1) {
  if (!OPTS.sound || !AC || !SND[k] || !SND[k].length) return;
  const now = performance.now(); if (lastSnd[k] && now - lastSnd[k] < 45) return; lastSnd[k] = now;
  const s = AC.createBufferSource(), g = AC.createGain();
  s.buffer = pick(SND[k]); s.playbackRate.value = rate * rnd(.94, 1.06);
  g.gain.value = (SVOL[k] ?? .5) * vol * OPTS.vol;
  s.connect(g).connect(AC.destination); s.start();
}
// musique et ambiance : éléments <audio> en boucle, fondu entre pistes
const MUS = { cur: null, key: null, amb: null, ambKey: null };
function music(key) {
  if (MUS.key === key) return; MUS.key = key;
  const old = MUS.cur; if (old) fadeOut(old);
  if (!key || !OPTS.music) { MUS.cur = null; return; }
  const a = new Audio('assets/music2/' + key + '.mp3'); a.loop = true; a.volume = 0; MUS.cur = a;
  a.play().then(() => fadeIn(a, .42 * OPTS.vol)).catch(() => { });
}
function ambience(key) {
  if (MUS.ambKey === key) return; MUS.ambKey = key;
  if (MUS.amb) fadeOut(MUS.amb);
  if (!key || !OPTS.sound) { MUS.amb = null; return; }
  const a = new Audio('assets/snd/' + key + '1.mp3'); a.loop = true; a.volume = 0; MUS.amb = a;
  a.play().then(() => fadeIn(a, .25 * OPTS.vol)).catch(() => { });
}
function fadeIn(a, v) { const t0 = performance.now(); const f = () => { const k = Math.min(1, (performance.now() - t0) / 1500); a.volume = v * k; if (k < 1) requestAnimationFrame(f); }; f(); }
function fadeOut(a) { const v0 = a.volume, t0 = performance.now(); const f = () => { const k = Math.min(1, (performance.now() - t0) / 1200); a.volume = v0 * (1 - k); if (k < 1) requestAnimationFrame(f); else a.pause(); }; f(); }

// ------------------------------------------------------------------ état et sauvegarde
const SAVE_KEY = 'braises-brumeval-v2';
let S = null;
function newState(name, cls, attrs, por) {
  const c = CLASSES[cls], a = { ...attrs };
  for (const k in c.bonus) a[k] += c.bonus[k];
  const st = {
    v: 2, name, cls, por: por || c.por, base: a, pts: 0, lvl: 1, xp: 0, gold: 40, flasks: 3, bag: [], eq: {}, pos: { x: 905, y: 1165 },
    dead: {}, bosses: {}, qs: {}, chron: [], ach: {}, met: {}, flags: {}, titles: [], title: null, kills: {}, fog: null, seen: {}, time: 0, deaths: 0, uid: 1,
  };
  S = st;
  // équipement de départ
  equipNew(genItem(1, 0, 'weapon')); equipNew(genItem(1, 0, 'chest')); equipNew(genItem(1, 0, 'feet'));
  return st;
}
function equipNew(it) { S.eq[it.slot] = it; }
function save() { if (!S) return; if (typeof WM !== 'undefined' && WM.seen) S.fog = fogEncode(WM.seen); try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { } }
function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); return s && s.v === 2 ? s : null; } catch (e) { return null; } }

// ------------------------------------------------------------------ statistiques dérivées
let P = null; // statistiques calculées du héros
function gearSum() {
  const g = {}; let armor = 0, wmin = 0, wmax = 0; const uniq = new Set();
  for (const k in S.eq) {
    const it = S.eq[k]; if (!it) continue;
    for (const a in it.aff) g[a] = (g[a] || 0) + it.aff[a];
    if (it.armor) armor += it.armor;
    if (it.dmg) { wmin = it.dmg[0]; wmax = it.dmg[1]; }
    if (it.uniq) uniq.add(it.uniq);
  }
  return { g, armor, wmin, wmax, uniq };
}
function calcStats() {
  const c = CLASSES[S.cls], { g, armor, wmin, wmax, uniq } = gearSum();
  const at = {}; for (const [k] of ATTRS) at[k] = S.base[k] + (g[k] || 0);
  const m = k => amod(at[k]);
  let hp = c.hp + at.con * 2.5 + (S.lvl - 1) * (c.hpLvl + clamp(amod(S.base.con), 0, 4) * 2) + (g.hp || 0);
  if (uniq.has('malkar')) hp *= .9;
  const main = at[c.main];
  const res = c.res === 'mana' ? 60 + at.int * 4 + at.sag * 2 + (S.lvl - 1) * 7 : 100;
  P = {
    at, cls: c, uniq,
    hpMax: Math.round(hp), resMax: Math.round(res),
    stamMax: 100 + m('dex') * 6 + (g.stam || 0),
    wmin: wmin || 3, wmax: wmax || 5,
    power: 1 + main * .045, // multiplicateur de l'attribut principal
    dmgMul: 1 + (g.dmg || 0) / 100 + (uniq.has('malkar') ? .25 : 0),
    crit: 5 + Math.max(0, m('dex')) * 1.5 + (g.crit || 0), critd: 150 + (g.critd || 0),
    armor: Math.round((armor + (g.armor || 0)) * c.armorMul) + Math.max(0, m("con")) * 2,
    regen: (g.regen || 0), leech: (g.leech || 0) / 100,
    cdr: Math.min(.4, (g.cdr || 0) / 100), speed: 1 + (g.speed || 0) / 100,
    resgen: 1 + (g.resgen || 0) / 100 + Math.max(0, m('sag')) * .06,
    magicRes: Math.max(0, m('sag')) * 3 + (S.flags?.blessed ? 10 : 0),
    price: Math.max(.7, 1 - m('cha') * .04), goldFind: 1 + Math.max(0, m('cha')) * .08,
    flaskMax: 3 + (uniq.has('couronne') ? 1 : 0) + (S.flaskBonus || 0),
    reduce: uniq.has('cuirasse') ? .12 : 0,
  };
  return P;
}
// réduction d'armure face à un ennemi de niveau l
const armorCut = (armor, l) => armor / (armor + 40 + 14 * l);

// ------------------------------------------------------------------ butin
function rollRarity(lvl, bonus = 1, min = 0) {
  const r = Math.random() * 1000, odds = RARITY_ODDS.map((o, i) => i ? o * bonus * (1 + lvl * .04) : 0);
  let rar = 0, acc = 0;
  for (let i = 4; i >= 1; i--) { acc += odds[i]; if (r < acc) { rar = i; break; } }
  return Math.max(rar, min);
}
function slotFor(slot) { return slot === 'weapon' ? CLASSES[S.cls].weapon : slot; }
function genItem(lvl, rar, slot, forceUnique) {
  slot = slot || pick(['weapon', 'weapon', 'head', 'chest', 'hands', 'feet', 'ring', 'amulet']);
  lvl = clamp(lvl, 1, 12);
  if (rar === 4) {
    const pool = UNIQUES.filter(u => (u.slot === slot || forceUnique) && (!u.cls || u.cls === S.cls) && (!forceUnique || u.key === forceUnique));
    const u = forceUnique ? UNIQUES.find(x => x.key === forceUnique) : pick(pool.length ? pool : UNIQUES.filter(x => !x.cls || x.cls === S.cls));
    if (u) return uniqueItem(u, lvl);
  }
  const kind = slotFor(slot), tier = clamp(Math.floor((lvl - 1) / 2.2), 0, 4);
  const [i0, i1] = SLOT_ICONS[kind];
  const it = { id: S ? S.uid++ : 0, slot, kind, lvl, rar, aff: {}, icon: 'e' + Math.min(i1, i0 + Math.floor((i1 - i0 + 1) * (tier + Math.random()) / 5)) };
  const base = BASES[kind][tier];
  const q = 1 + rar * .12;
  if (slot === 'weapon') { const b = (3.4 + lvl * 1.6) * q; it.dmg = [Math.round(b * .8), Math.round(b * 1.25)]; if (kind === 'staff') it.dmg = it.dmg.map(v => Math.round(v * .9)); }
  else if (['head', 'chest', 'hands', 'feet'].includes(slot)) it.armor = Math.round((slot === 'chest' ? 6 : 3) * (1 + lvl * .55) * q);
  // affixes
  const n = rar === 1 ? irnd(1, 2) : RARITY[rar].aff;
  const keys = AFFIXES.map(a => a[0]).filter(k => !(k === 'armor' && it.armor === undefined && slot !== 'ring' && slot !== 'amulet'));
  const pref = { warrior: ['for', 'con'], mage: ['int', 'sag'], archer: ['dex', 'sag'] }[S ? S.cls : 'warrior'];
  for (let i = 0; i < n; i++) {
    let k = Math.random() < .35 ? pick(pref) : pick(keys); let guard = 0;
    while (it.aff[k] !== undefined && guard++ < 10) k = pick(keys);
    const A = AFFIXES.find(a => a[0] === k);
    let v = A[2] * (lvl + 2) * rnd(.7, 1.2) * (1 + rar * .18);
    v = A[3] === 10 ? Math.round(v * 10) / 10 : Math.max(1, Math.round(v));
    it.aff[k] = v;
  }
  // nom
  if (rar <= 1) { const k = Object.keys(it.aff)[0]; it.name = base + (rar === 1 && k ? ' ' + SUFFIX[k] : ''); }
  else it.name = pick(RARE_NAMES) + ' ' + pick(RARE_OF);
  it.base = base;
  it.price = Math.round((8 + lvl * 6) * (1 + rar * rar * .9));
  return it;
}
function uniqueItem(u, lvl) {
  const it = genItem(Math.max(lvl, 6), 3, u.slot);
  it.rar = 4; it.uniq = u.key; it.name = u.name; it.text = u.text; it.icon = 'e' + u.icon;
  for (const k in u.aff) it.aff[k] = (it.aff[k] || 0) + Math.round(u.aff[k] * (1 + lvl * .06));
  it.price *= 2;
  return it;
}
function affText(k, v) { const A = AFFIXES.find(a => a[0] === k); if (!A) return ''; return A[1].startsWith('%') ? `+${v}${A[1]}` : `+${v} ${A[1]}`; }

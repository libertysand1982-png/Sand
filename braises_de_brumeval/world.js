// Carte du Val de Brumeval : peinte une fois (terrain, rivière, routes, forêts, montagnes), voyage libre, brouillard, groupes ennemis.
'use strict';
const WM = { cv: null, fog: null, fogG: null, block: null, cost: null, cam: { x: 870, y: 1120, z: 1 }, zoomT: 1.15, path: [], hover: null, groups: [], t: 0, leaveTown: 0, clouds: [], drop: null, anim: 0 };
const GS = 16, GW = Math.ceil(MAPW / GS), GH = Math.ceil(MAPH / GS); // grille de déplacement et de brouillard

function segDist(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy; const t = l ? clamp(((px - ax) * dx + (py - ay) * dy) / l, 0, 1) : 0; return Math.hypot(px - ax - t * dx, py - ay - t * dy); }
function polyDist(px, py, pts) { let d = 1e9; for (let i = 0; i < pts.length - 1; i++) d = Math.min(d, segDist(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1])); return d; }
// courbe lissée (Catmull-Rom) pour les rivières et routes
function smooth(pts, n = 8) { const o = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push([.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), .5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } } o.push(pts[pts.length - 1]); return o; }
const RIV = smooth(RIVER), RDS = ROADS.map(r => smooth(r, 6));

// relief : bord montagneux, collines au nord, cuvette au centre
function height(x, y) {
  const nx = x / MAPW, ny = y / MAPH;
  const edge = Math.min(nx, 1 - nx, ny * 1.15, (1 - ny) * 1.6);
  let h = fbm(x / 260, y / 260, 5) * .55 + (1 - clamp(edge * 4.2, 0, 1)) * .75;
  h += Math.max(0, .26 - ny) * .9 * fbm(x / 120 + 9, y / 120, 3); // contreforts du nord
  return h;
}
function forestAt(x, y) { let f = 0; for (const F of FORESTS) { const d = Math.hypot(x - F.x, y - F.y) / F.r; f = Math.max(f, 1 - d); } return f + (fbm(x / 90 + 40, y / 90, 3) - .5) * .7; }
function marshAt(x, y) { return 1 - Math.hypot(x - MARSH.x, (y - MARSH.y) * 1.2) / MARSH.r + (fbm(x / 70, y / 70 + 20, 3) - .5) * .6; }
function lakeAt(x, y) { return Math.hypot((x - LAKE.x) / LAKE.rx, (y - LAKE.y) / LAKE.ry) + (fbm(x / 40, y / 40, 2) - .5) * .35; }
const MOUNT = .78;

function buildWorld() {
  const W = MAPW, H = MAPH, Q = 4, w = W / Q | 0, h = H / Q | 0;
  // terrain de base, peint à 1/4 puis agrandi en douceur
  const base = document.createElement('canvas'); base.width = w; base.height = h;
  const bg = base.getContext('2d'), id = bg.createImageData(w, h), D = id.data;
  const HM = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) HM[j * w + i] = height(i * Q, j * Q);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = i * Q, y = j * Q, k = j * w + i, hh = HM[k];
    const sh = (HM[k] - HM[Math.max(0, j - 1) * w + Math.max(0, i - 1)]) * 9; // éclairage du nord-ouest
    const n = fbm(x / 35, y / 35, 3), n2 = vnoise(x / 9, y / 9);
    let r, g, b;
    // prairie
    r = 104 + n * 40 - 10; g = 118 + n * 34; b = 62 + n * 16;
    // champs dorés au sud-est du village
    const fd = 1 - Math.hypot(x - FIELDS.x, y - FIELDS.y) / FIELDS.r;
    if (fd > 0) { const st = ((x * .7 + y * .3) / 22 | 0) % 3; const c = [[170, 150, 80], [150, 140, 70], [128, 132, 66]][st]; const a = clamp(fd * 3, 0, 1); r = lerp(r, c[0], a); g = lerp(g, c[1], a); b = lerp(b, c[2], a); }
    // forêts : sous-bois sombre
    const f = forestAt(x, y); if (f > .12) { const a = clamp((f - .12) * 3, 0, 1); r = lerp(r, 52, a); g = lerp(g, 74, a); b = lerp(b, 40, a); }
    // marais
    const m = marshAt(x, y); if (m > 0) { const a = clamp(m * 2.5, 0, 1); r = lerp(r, 86, a); g = lerp(g, 92, a); b = lerp(b, 58, a); if (n2 > .62 && m > .25) { r = 58; g = 74; b = 70; } }
    // terre maudite autour de la tour
    const cu = 1 - Math.hypot(x - 1180, (y - 300) * 1.3) / 380; if (cu > 0) { const a = clamp(cu * 1.6, 0, .85); r = lerp(r, 84, a); g = lerp(g, 74, a); b = lerp(b, 88, a); }
    // montagnes
    if (hh > MOUNT - .12) { const a = clamp((hh - MOUNT + .12) / .14, 0, 1); r = lerp(r, 118 + n * 30, a); g = lerp(g, 108 + n * 26, a); b = lerp(b, 94 + n * 22, a); if (hh > MOUNT + .2) { const s = clamp((hh - MOUNT - .2) * 6, 0, 1); r = lerp(r, 226, s); g = lerp(g, 228, s); b = lerp(b, 232, s); } }
    // ombrage du relief
    const L = clamp(1 + sh * (hh > MOUNT - .12 ? 2.6 : 1), .55, 1.45);
    r *= L; g *= L; b *= L;
    // grain
    const gr = (n2 - .5) * 14; D[k * 4] = r + gr; D[k * 4 + 1] = g + gr; D[k * 4 + 2] = b + gr; D[k * 4 + 3] = 255;
  }
  bg.putImageData(id, 0, 0);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(base, 0, 0, W, H);
  // lac
  g.save(); const lk = g.createRadialGradient(LAKE.x, LAKE.y, 10, LAKE.x, LAKE.y, LAKE.rx * 1.1);
  lk.addColorStop(0, '#2c4d63'); lk.addColorStop(.8, '#3f6c7e'); lk.addColorStop(1, '#6f9a8f');
  g.fillStyle = lk; g.beginPath();
  for (let a = 0; a < Math.PI * 2; a += .05) { const rr = 1 + (fbm(Math.cos(a) * 3 + 5, Math.sin(a) * 3 + 5, 2) - .5) * .5; g.lineTo(LAKE.x + Math.cos(a) * LAKE.rx * rr, LAKE.y + Math.sin(a) * LAKE.ry * rr); }
  g.closePath(); g.strokeStyle = '#c8b98a88'; g.lineWidth = 5; g.stroke(); g.fill(); g.restore();
  // rivière : rive claire, eau sombre, reflets
  const stroke = (pts, w, col, dash) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.lineWidth = w; g.strokeStyle = col; g.setLineDash(dash || []); g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); g.setLineDash([]); };
  stroke(RIV, 30, '#b6a77866'); stroke(RIV, 22, '#3a5f73'); stroke(RIV, 12, '#4f7f8f'); stroke(RIV, 3, '#9cc3c055', [18, 30]);
  // marais : flaques
  const R = mulberry(7);
  for (let i = 0; i < 260; i++) { const x = MARSH.x + (R() - .5) * MARSH.r * 2.2, y = MARSH.y + (R() - .5) * MARSH.r * 1.8; if (marshAt(x, y) < .15) continue; g.fillStyle = R() < .5 ? '#33504e' : '#3d5a52'; g.beginPath(); g.ellipse(x, y, 6 + R() * 16, 3 + R() * 7, 0, 0, 7); g.fill(); g.strokeStyle = '#6f7a4a'; g.lineWidth = 1; for (let k = 0; k < 3; k++) { const rx = x + (R() - .5) * 24; g.beginPath(); g.moveTo(rx, y + 4); g.lineTo(rx + (R() - .5) * 3, y - 6 - R() * 5); g.stroke(); } }
  // routes : terre battue bordée
  for (const r of RDS) { stroke(r, 11, '#5a4a3277'); stroke(r, 7, '#a88d5f'); stroke(r, 2, '#c8ad7a88', [6, 9]); }
  // ponts
  for (const r of RDS) for (let i = 0; i < r.length - 1; i++) { const [x, y] = r[i]; if (polyDist(x, y, RIV) < 9) { g.save(); g.translate(x, y); g.rotate(Math.atan2(r[i + 1][1] - y, r[i + 1][0] - x)); g.fillStyle = '#6e4e2e'; g.fillRect(-20, -9, 40, 18); g.fillStyle = '#8d6a40'; for (let k = -18; k < 20; k += 5) g.fillRect(k, -9, 3, 18); g.fillStyle = '#3e2a18'; g.fillRect(-20, -11, 40, 3); g.fillRect(-20, 8, 40, 3); g.restore(); i += 4; } }
  // grille de blocage (eau, montagnes) et de coût (forêt, marais, routes)
  WM.block = new Uint8Array(GW * GH); WM.cost = new Float32Array(GW * GH);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const x = i * GS + GS / 2, y = j * GS + GS / 2, k = j * GW + i;
    let road = 1e9; for (const r of RDS) road = Math.min(road, polyDist(x, y, r));
    const water = polyDist(x, y, RIV) < 13 || lakeAt(x, y) < 1;
    const mount = height(x, y) > MOUNT;
    WM.block[k] = (water && road > 10) || (mount && road > 14) ? 1 : 0;
    WM.cost[k] = road < 10 ? 1.3 : marshAt(x, y) > .1 ? .6 : forestAt(x, y) > .2 ? .75 : 1;
  }
  // montagnes peintes : crêtes et sommets enneigés
  const peaks = [];
  for (let i = 0; i < 900; i++) { const x = R() * W, y = R() * H, hh = height(x, y); if (hh > MOUNT + .02) peaks.push([x, y, hh]); }
  peaks.sort((a, b) => a[1] - b[1]);
  for (const [x, y, hh] of peaks) {
    const s = 22 + (hh - MOUNT) * 70 + R() * 10, sk = R() * .4 - .2;
    g.fillStyle = '#5d5448'; g.beginPath(); g.moveTo(x - s, y + s * .35); g.lineTo(x + sk * s, y - s * .9); g.lineTo(x + s, y + s * .35); g.closePath(); g.fill();
    g.fillStyle = '#8a7f6c'; g.beginPath(); g.moveTo(x - s, y + s * .35); g.lineTo(x + sk * s, y - s * .9); g.lineTo(x + sk * s - s * .15, y + s * .35); g.closePath(); g.fill();
    if (hh > MOUNT + .14) { g.fillStyle = '#e8ecef'; g.beginPath(); g.moveTo(x + sk * s, y - s * .9); g.lineTo(x + sk * s - s * .32, y - s * .45); g.lineTo(x + sk * s - s * .1, y - s * .52); g.lineTo(x + sk * s + s * .05, y - s * .4); g.lineTo(x + sk * s + s * .3, y - s * .5); g.closePath(); g.fill(); }
    g.strokeStyle = '#2e2922aa'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - s, y + s * .35); g.lineTo(x + sk * s, y - s * .9); g.lineTo(x + s, y + s * .35); g.stroke();
  }
  // arbres du Fantasy tileset en miniature, rangés du fond vers l'avant
  const trees = [];
  for (let i = 0; i < 5200; i++) {
    const x = R() * W, y = R() * H; const f = forestAt(x, y), m = marshAt(x, y);
    if (WM.block[(y / GS | 0) * GW + (x / GS | 0)]) continue;
    let road = 1e9; for (const r of RDS) road = Math.min(road, polyDist(x, y, r)); if (road < 16) continue;
    if (PLACES.some(p => Math.hypot(x - p.x, y - p.y) < (p.kind === 'town' ? 95 : 55))) continue;
    if (f > .2 && R() < f * 1.4) trees.push([x, y, y < 520 ? pick(['pine', 'pine2', 'oak3']) : pick(['oak', 'oak2', 'oak3', 'pine', 'autumn'])]);
    else if (m > .2 && R() < .25) trees.push([x, y, pick(['deadtree', 'deadtree2', 'weeds'])]);
    else if (R() < .02 && height(x, y) < MOUNT - .05) trees.push([x, y, pick(['oak', 'bush', 'rock', 'autumn', 'bush'])]);
    else if (height(x, y) > MOUNT - .1 && height(x, y) < MOUNT && R() < .3) trees.push([x, y, pick(['pine', 'pine2', 'rock'])]);
  }
  trees.sort((a, b) => a[1] - b[1]);
  for (const [x, y, n] of trees) { g.fillStyle = '#0003'; g.beginPath(); g.ellipse(x + 3, y + 1, 9, 3.5, 0, 0, 7); g.fill(); drawPiece(g, n, x, y, n.startsWith('pine') ? .42 : .38); }
  // vignettes des lieux
  const town = [['hs_a', -60, 6, .85], ['hs_b', 40, -30, .8], ['hs_c', 26, 34, .8], ['hs_d', -100, -36, .7], ['well', 0, 14, .8]];
  for (const P of PLACES) {
    g.save();
    if (P.kind === 'town') { g.fillStyle = '#8c7a5a'; g.beginPath(); g.ellipse(P.x, P.y + 4, 92, 46, 0, 0, 7); g.globalAlpha = .55; g.fill(); g.globalAlpha = 1; for (const [n, dx, dy, s] of town.sort((a, b) => a[2] - b[2])) drawPiece(g, n, P.x + dx, P.y + dy, s); drawPiece(g, 'mill', P.x + 100, P.y - 12, .45); }
    else if (P.id === 'moulin') { drawPiece(g, 'hs_c', P.x - 16, P.y - 6, .45); drawPiece(g, 'hay', P.x + 24, P.y + 10, .45); drawPiece(g, 'barrow', P.x - 10, P.y + 18, .45); }
    else if (P.id === 'camp') { for (const [dx, dy] of [[-30, -6], [18, -18], [26, 16], [-12, 20]]) drawPiece(g, 'tent', P.x + dx, P.y + dy, .6); drawPiece(g, 'firepit', P.x, P.y + 2, .7); drawPiece(g, 'banner', P.x + 4, P.y - 22, .5); }
    else if (P.id === 'ruines') { drawPiece(g, 'ruin', P.x - 20, P.y - 10, .6); drawPiece(g, 'pillar', P.x + 30, P.y + 6, .6); drawPiece(g, 'statue2', P.x - 4, P.y + 16, .55); drawPiece(g, 'bigrock', P.x + 40, P.y - 20, .5); }
    else if (P.id === 'crypte') { drawPiece(g, 'statue', P.x, P.y, .6); drawPiece(g, 'pillar', P.x - 22, P.y + 4, .55); drawPiece(g, 'pillar', P.x + 22, P.y + 4, .55); }
    else if (P.id === 'tour') { g.fillStyle = '#2a1d3a'; g.globalAlpha = .4; g.beginPath(); g.ellipse(P.x, P.y + 6, 60, 22, 0, 0, 7); g.fill(); g.globalAlpha = 1; drawPiece(g, 'tower', P.x, P.y + 10, .48); }
    else if (P.kind === 'gate') { drawPiece(g, 'bigrock', P.x - 12, P.y, .7); drawPiece(g, 'bigrock', P.x + 14, P.y + 4, .6); drawPiece(g, 'fence', P.x, P.y + 10, .6); }
    g.restore();
  }
  // bord de parchemin
  const vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .4, W / 2, H / 2, Math.max(W, H) * .72);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(30,18,6,.65)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  WM.cv = cv;
  // brouillard : parchemin vierge (1 pixel = 8 pixels de carte), effacé en douceur là où le héros est passé
  const FW = W / 8 | 0, FH = H / 8 | 0;
  WM.fog = document.createElement('canvas'); WM.fog.width = FW; WM.fog.height = FH; WM.fogG = WM.fog.getContext('2d');
  const pb = document.createElement('canvas'); pb.width = FW; pb.height = FH; const pg = pb.getContext('2d'), pid = pg.createImageData(FW, FH);
  for (let j = 0; j < FH; j++) for (let i = 0; i < FW; i++) { const n = fbm(i / 9, j / 9, 4), m = vnoise(i / 2.5, j / 2.5), k = (j * FW + i) * 4; pid.data[k] = 58 + n * 46 + m * 10; pid.data[k + 1] = 46 + n * 36 + m * 8; pid.data[k + 2] = 30 + n * 22 + m * 5; pid.data[k + 3] = 255; }
  pg.putImageData(pid, 0, 0); WM.fogBase = pb;
  for (let i = 0; i < 14; i++) WM.clouds.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(90, 220), v: rnd(6, 14) });
}
// brouillard de guerre
function fogInit() {
  const fg = WM.fogG; fg.globalCompositeOperation = 'source-over'; fg.drawImage(WM.fogBase, 0, 0);
  if (!S.fog) S.fog = '';
  const seen = fogDecode(S.fog); WM.seen = seen;
  // masque des cases vues, flouté puis retiré du parchemin
  const mk = document.createElement('canvas'); mk.width = GW; mk.height = GH; const mg = mk.getContext('2d'), id = mg.createImageData(GW, GH);
  for (let k = 0; k < GW * GH; k++) if (seen[k]) { id.data[k * 4 + 3] = 255; }
  mg.putImageData(id, 0, 0);
  fg.globalCompositeOperation = 'destination-out'; fg.filter = 'blur(3px)'; fg.drawImage(mk, 0, 0, WM.fog.width, WM.fog.height); fg.filter = 'none';
  fg.globalCompositeOperation = 'source-over';
}
function fogDecode(s) { const a = new Uint8Array(GW * GH); let k = 0; for (const part of s.split(',')) { if (!part) continue; const [v, n] = part.split(':'); for (let i = 0; i < +n; i++) a[k++] = +v; } return a; }
function fogEncode(a) { const o = []; let cur = a[0], n = 0; for (let k = 0; k < a.length; k++) { if (a[k] === cur) n++; else { o.push(cur + ':' + n); cur = a[k]; n = 1; } } o.push(cur + ':' + n); return o.join(','); }
function reveal(x, y, r) {
  const fg = WM.fogG; let ch = false;
  const i0 = Math.max(0, (x - r) / GS | 0), i1 = Math.min(GW - 1, (x + r) / GS | 0), j0 = Math.max(0, (y - r) / GS | 0), j1 = Math.min(GH - 1, (y + r) / GS | 0);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * GW + i; if (!WM.seen[k] && Math.hypot(i * GS + 8 - x, j * GS + 8 - y) < r * .85) { WM.seen[k] = 1; ch = true; } }
  if (ch) {
    WM.fogDirty = true;
    const fx = x / 8, fy = y / 8, fr = r / 8, gr = fg.createRadialGradient(fx, fy, fr * .55, fx, fy, fr);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    fg.globalCompositeOperation = 'destination-out'; fg.fillStyle = gr; fg.fillRect(fx - fr, fy - fr, fr * 2, fr * 2); fg.globalCompositeOperation = 'source-over';
  }
}

// ------------------------------------------------------------------ groupes ennemis sur la carte
function spawnGroups() {
  WM.groups = GROUPS.filter(G => !S.dead[G.id]).map(G => ({ ...G, hx: G.x, hy: G.y, tx: G.x, ty: G.y, wait: rnd(0, 3), chase: 0, row: 1, sprite: FOES[G.comp[0]].sprite }));
}
function blockedAt(x, y) { if (x < 0 || y < 0 || x >= MAPW || y >= MAPH) return true; return WM.block[(y / GS | 0) * GW + (x / GS | 0)] === 1; }
function costAt(x, y) { return WM.cost[(clamp(y, 0, MAPH - 1) / GS | 0) * GW + (clamp(x, 0, MAPW - 1) / GS | 0)] || 1; }
// A* sur la grille
function findPath(sx, sy, tx, ty) {
  const si = clamp(sx / GS | 0, 0, GW - 1), sj = clamp(sy / GS | 0, 0, GH - 1); let ti = clamp(tx / GS | 0, 0, GW - 1), tj = clamp(ty / GS | 0, 0, GH - 1);
  if (WM.block[tj * GW + ti]) { // cible bloquée : case libre la plus proche
    let best = null, bd = 1e9; for (let r = 1; r < 8 && !best; r++) for (let j = tj - r; j <= tj + r; j++) for (let i = ti - r; i <= ti + r; i++) { if (i < 0 || j < 0 || i >= GW || j >= GH || WM.block[j * GW + i]) continue; const d = Math.hypot(i - ti, j - tj); if (d < bd) { bd = d; best = [i, j]; } }
    if (!best) return []; [ti, tj] = best;
  }
  const N = GW * GH, gS = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
  const open = [[0, sj * GW + si]]; gS[sj * GW + si] = 0; const goal = tj * GW + ti;
  const push = (f, k) => { open.push([f, k]); let i = open.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (open[p][0] <= open[i][0]) break; [open[p], open[i]] = [open[i], open[p]]; i = p; } };
  const pop = () => { const top = open[0], last = open.pop(); if (open.length) { open[0] = last; let i = 0; for (; ;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < open.length && open[l][0] < open[m][0]) m = l; if (r < open.length && open[r][0] < open[m][0]) m = r; if (m === i) break; [open[m], open[i]] = [open[i], open[m]]; i = m; } } return top; };
  let it = 0;
  while (open.length && it++ < 40000) {
    const [, k] = pop(); if (closed[k]) continue; closed[k] = 1; if (k === goal) break;
    const i = k % GW, j = k / GW | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue; const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= GW || nj >= GH) continue;
      const nk = nj * GW + ni; if (WM.block[nk] || closed[nk]) continue;
      if (di && dj && (WM.block[j * GW + ni] || WM.block[nj * GW + i])) continue;
      const ng = gS[k] + (di && dj ? 1.414 : 1) / WM.cost[nk];
      if (ng < gS[nk]) { gS[nk] = ng; from[nk] = k; push(ng + Math.hypot(ni - ti, nj - tj) / 1.3, nk); }
    }
  }
  if (from[goal] < 0) return [];
  const path = []; for (let k = goal; k >= 0 && k !== sj * GW + si; k = from[k]) path.push([(k % GW) * GS + GS / 2, (k / GW | 0) * GS + GS / 2]);
  path.reverse(); if (path.length) path[path.length - 1] = [tx, ty].map((v, i) => WM.block[tj * GW + ti] ? path[path.length - 1][i] : v);
  // lissage : on saute les points en ligne droite
  const out = []; let a = [sx, sy];
  for (let i = 0; i < path.length; i++) { const nxt = path[i + 1]; if (nxt && lineFree(a[0], a[1], nxt[0], nxt[1])) continue; out.push(path[i]); a = path[i]; }
  return out;
}
function lineFree(ax, ay, bx, by) { const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d / 6); for (let i = 1; i <= n; i++) { const x = lerp(ax, bx, i / n), y = lerp(ay, by, i / n); if (blockedAt(x, y) || Math.abs(costAt(x, y) - costAt(ax, ay)) > .3) return false; } return true; }

// ------------------------------------------------------------------ mise à jour de la carte
const WP = { x: 905, y: 1165, row: 1, moving: false, t: 0 };
function mapEnter() {
  MODE = 'map'; delete S.inVil; WP.x = S.pos.x; WP.y = S.pos.y; WM.path = [];
  $('#combatHud').classList.add('hidden'); $('#bossBar').classList.add('hidden'); $('#buffs').innerHTML = ''; $('#fightMsg').style.opacity = 0;
  ['#hudTop', '#hudRight', '#questTrack'].forEach(s => $(s).classList.remove('hidden')); $('#vilHint').classList.add('hidden'); cv.style.cursor = '';
  spawnGroups(); fogInit(); reveal(WP.x, WP.y, 250);
  music('world'); ambience('amb_forest'); updHud();
}
function mapUpdate(dt) {
  WM.t += dt; WP.t += dt; S.time += dt;
  if (WM.leaveTown > 0) WM.leaveTown -= dt;
  const st = P;
  // régénération lente hors combat, jusqu'à la moitié des PV
  if (S.hp < st.hpMax * .5) S.hp = Math.min(st.hpMax * .5, S.hp + st.hpMax * .01 * dt);
  // déplacement : clavier ou chemin
  let mx = 0, my = 0;
  if (KEY.KeyW || KEY.KeyZ || KEY.ArrowUp) my--; if (KEY.KeyS || KEY.ArrowDown) my++;
  if (KEY.KeyA || KEY.KeyQ || KEY.ArrowLeft) mx--; if (KEY.KeyD || KEY.ArrowRight) mx++;
  if (mx || my) WM.path = [];
  else if (WM.path.length) { const [tx, ty] = WM.path[0]; const d = Math.hypot(tx - WP.x, ty - WP.y); if (d < 4) WM.path.shift(); else { mx = (tx - WP.x) / d; my = (ty - WP.y) / d; } }
  WP.moving = !!(mx || my);
  if (WP.moving) {
    const l = Math.hypot(mx, my); mx /= l; my /= l;
    const sp = 105 * costAt(WP.x, WP.y) * st.speed * dt;
    const nx = WP.x + mx * sp, ny = WP.y + my * sp;
    if (!blockedAt(nx, ny)) { WP.x = nx; WP.y = ny; } else if (!blockedAt(nx, WP.y)) WP.x = nx; else if (!blockedAt(WP.x, ny)) WP.y = ny; else WM.path = [];
    WP.row = rowScreen(mx, my);
    reveal(WP.x, WP.y, 250);
  }
  S.pos.x = WP.x; S.pos.y = WP.y;
  if (WM.goTown && Math.hypot(WP.x - PLACES[0].x, WP.y - PLACES[0].y) < 38) { WM.goTown = false; WM.path = []; save(); villageEnter('brumeval'); return; }
  // braises perdues (or laissé à la mort)
  if (S.drop && Math.hypot(WP.x - S.drop.x, WP.y - S.drop.y) < 18) { S.gold += S.drop.gold; toast(`Braises retrouvées : +${S.drop.gold} or`, true); sfx('coin'); S.drop = null; save(); updHud(); }
  // lieux
  for (const p of PLACES) {
    const d = Math.hypot(WP.x - p.x, WP.y - p.y);
    if (d < 34 && !p._in) { p._in = true; onPlace(p); } else if (d > 52) p._in = false;
  }
  // groupes ennemis
  const safe = Math.hypot(WP.x - 820, WP.y - 1080) < 130 || WM.leaveTown > 0;
  for (const G of WM.groups) {
    const d = Math.hypot(WP.x - G.x, WP.y - G.y);
    const aggro = !safe && d < 120 && Math.hypot(G.x - G.hx, G.y - G.hy) < 340;
    let tx, ty, spd;
    if (aggro) { G.chase = Math.min(1, G.chase + dt * 2); tx = WP.x; ty = WP.y; spd = 82 + G.lvl * 1.5; }
    else {
      G.chase = Math.max(0, G.chase - dt); spd = 32;
      G.wait -= dt; if (G.wait <= 0) { G.wait = rnd(2, 5); let k = 0; do { G.tx = G.hx + rnd(-70, 70); G.ty = G.hy + rnd(-70, 70); } while (blockedAt(G.tx, G.ty) && k++ < 10); }
      tx = G.tx; ty = G.ty;
    }
    const dx = tx - G.x, dy = ty - G.y, dd = Math.hypot(dx, dy);
    if (dd > 3) { const nx = G.x + dx / dd * spd * dt, ny = G.y + dy / dd * spd * dt; if (!blockedAt(nx, ny)) { G.x = nx; G.y = ny; } G.row = rowScreen(dx, dy); G.mv = true; } else G.mv = false;
    if (d < 20 && !safe && !UI.open && !UI.over) { startBattle({ group: G }); return; }
  }
  // nuages
  for (const c of WM.clouds) { c.x += c.v * dt; if (c.x - c.r > MAPW) { c.x = -c.r; c.y = rnd(0, MAPH); } }
  if (WM.fogDirty && WM.t % 2 < dt) { S.fog = fogEncode(WM.seen); WM.fogDirty = false; }
  // caméra
  WM.cam.z = lerp(WM.cam.z, WM.zoomT, .12);
  WM.cam.x = lerp(WM.cam.x, WP.x, .1); WM.cam.y = lerp(WM.cam.y, WP.y, .1);
}
function onPlace(p) {
  if (p.kind === 'town') { const end = WM.path[WM.path.length - 1]; if (end && Math.hypot(end[0] - p.x, end[1] - p.y) > 50) { zoneBanner(p.name, 'Cliquez sur le village pour y entrer'); return; } WM.path = []; S.pos = { x: WP.x, y: WP.y }; villageEnter('brumeval'); return; }
  // première découverte : une page du grimoire et un peu d'expérience
  if (!S.seen[p.id]) {
    S.seen[p.id] = 1; const xp = Math.round(xpNeed(S.lvl) * .06);
    gainXp(xp); toast(`Lieu découvert : <b>${esc(p.name)}</b> · +${xp} XP`, true); sfx('rune', .6);
    chron(`${S.name} découvrit ${PLACE_ART[p.id] || ''}${p.name}. ${p.desc}`, 'place', true); checkAch();
  }
  qVisit(p.id);
  zoneBanner(p.name, p.kind === 'lair' ? (S.bosses[p.boss] ? 'Gardien vaincu' : `Repaire de niveau ${p.lvl}`) : p.desc);
  const qf = qFightAt(p.id);
  if (qf) {
    WM.path = []; const Q = QUESTS[qf.id];
    return overlay(`<h2>${esc(Q.name)}</h2><p>${esc(qf.o.txt)}.</p><p>Des ennemis de niveau ${qf.o.lvl} rôdent ici.</p><p class="hint">Fioles : ${S.flasks} / ${P.flaskMax} · PV : ${Math.round(S.hp)} / ${P.hpMax}</p>`,
      [['Combattre', () => startBattle({ group: { id: 'q_' + qf.id, comp: qf.o.comp, lvl: qf.o.lvl, biome: qf.o.biome, hx: p.x, hy: p.y, x: p.x, y: p.y }, quest: qf.id })], ['Plus tard', () => { }]]);
  }
  if (p.kind === 'lair' && !S.bosses[p.boss]) {
    WM.path = [];
    if (p.need && S.lvl < p.need) return overlay(`<h2>${esc(p.name)}</h2><p>${esc(p.desc)}</p><p style="color:#ff8a7a">Le sceau vous repousse. Revenez au niveau ${p.need}.</p>`, [['Reculer', () => { }]]);
    const F = FOES[p.boss];
    overlay(`<h2>${esc(p.name)}</h2><p>${esc(p.desc)}</p><p>Vous allez affronter <b style="color:#ffd7a0">${esc(F.name)}</b>, niveau ${p.lvl}.${S.lvl < p.lvl ? ` <span style="color:#ff8a7a">Vous n'êtes que niveau ${S.lvl}.</span>` : ''}</p><p class="hint">Fioles : ${S.flasks} / ${P.flaskMax} · PV : ${Math.round(S.hp)} / ${P.hpMax}</p>`,
      [['Affronter', () => startBattle({ lair: p })], ['Reculer', () => { }]]);
  }
  if (p.kind === 'gate') {
    WM.path = [];
    const open = p.id === 'col' && S.bosses.malkar;
    overlay(`<h2>${esc(p.name)}</h2><p>${open ? 'La brume s\'est retirée du col. Au-delà, des terres que personne n\'a vues depuis sept ans… La suite de l\'aventure arrive bientôt.' : esc(p.desc)}</p>`, [['Faire demi-tour', () => { }]]);
  }
}

// ------------------------------------------------------------------ dessin de la carte
function mapDraw(g, VW, VH) {
  const z = WM.cam.z, cx = WM.cam.x - VW / 2 / z, cy = WM.cam.y - VH / 2 / z;
  WM.view = { cx, cy, z };
  g.fillStyle = '#120d08'; g.fillRect(0, 0, VW, VH);
  g.save(); g.scale(z, z); g.translate(-cx, -cy);
  g.imageSmoothingEnabled = z < 1.3;
  g.drawImage(WM.cv, 0, 0);
  // reflets de l'eau
  g.fillStyle = 'rgba(220,240,240,.35)';
  for (let i = 0; i < RIV.length; i += 2) { const p = RIV[i], ph = (WM.t * .6 + i * .37) % 2; if (ph < .6) g.fillRect(p[0] + Math.sin(i) * 5, p[1] + ph * 6 - 2, 5, 1.2); }
  // ombres de nuages
  g.fillStyle = 'rgba(20,25,30,.13)'; for (const c of WM.clouds) { g.beginPath(); g.ellipse(c.x, c.y, c.r, c.r * .55, 0, 0, 7); g.fill(); }
  // malédiction : brume violette autour de la tour
  const T = PLACES.find(p => p.id === 'tour'), pulse = .5 + Math.sin(WM.t * .8) * .15;
  const mg = g.createRadialGradient(T.x, T.y, 10, T.x, T.y, 300); mg.addColorStop(0, `rgba(110,60,170,${.32 * pulse})`); mg.addColorStop(1, 'rgba(60,30,90,0)'); g.fillStyle = mg; g.fillRect(T.x - 300, T.y - 300, 600, 600);
  // chemin prévu
  if (WM.path.length) { g.strokeStyle = 'rgba(255,230,160,.85)'; g.setLineDash([3, 6]); g.lineWidth = 2 / z + 1; g.beginPath(); g.moveTo(WP.x, WP.y); for (const p of WM.path) g.lineTo(p[0], p[1]); g.stroke(); g.setLineDash([]); const e = WM.path[WM.path.length - 1]; g.strokeStyle = '#ffe6a0'; g.beginPath(); g.arc(e[0], e[1], 5 + Math.sin(WM.t * 6), 0, 7); g.stroke(); }
  // braises perdues
  if (S.drop) { const f = .6 + Math.sin(WM.t * 5) * .3; const rg = g.createRadialGradient(S.drop.x, S.drop.y, 1, S.drop.x, S.drop.y, 16); rg.addColorStop(0, `rgba(255,190,80,${f})`); rg.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = rg; g.fillRect(S.drop.x - 16, S.drop.y - 16, 32, 32); }
  // jetons : groupes et héros, triés par profondeur
  const toks = WM.groups.map(G => ({ y: G.y, G })); toks.push({ y: WP.y, hero: true }); toks.sort((a, b) => a.y - b.y);
  for (const o of toks) {
    if (o.hero) {
      g.fillStyle = '#0006'; g.beginPath(); g.ellipse(WP.x, WP.y, 14, 5, 0, 0, 7); g.fill();
      g.strokeStyle = '#e2b85c'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(WP.x, WP.y, 17, 7, 0, 0, 7); g.stroke();
      drawChar(g, CLASSES[S.cls].sprite, WP.moving ? 'run' : 'idle', WP.t, WP.x, WP.y + 2, WP.row, 1.05);
    } else {
      const G = o.G; if (WM.seen && !WM.seen[(G.y / GS | 0) * GW + (G.x / GS | 0)]) continue;
      const diff = G.lvl - S.lvl, col = diff >= 3 ? '#ff3b2f' : diff >= 1 ? '#ff9a3c' : diff >= -1 ? '#f4d35e' : diff >= -3 ? '#7fd36b' : '#9a9a9a';
      g.fillStyle = '#0006'; g.beginPath(); g.ellipse(G.x, G.y, 10, 4, 0, 0, 7); g.fill();
      g.strokeStyle = G.chase > .5 ? '#ff4030' : '#a02a1e'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(G.x, G.y, 16, 7, 0, 0, 7); g.stroke();
      drawChar(g, G.sprite, G.mv ? 'run' : 'idle', WM.t + G.hx, G.x, G.y + 2, G.row, .95, FOES[G.comp[0]].tint ? { tint: FOES[G.comp[0]].tint } : {});
      // médaillon de niveau
      g.fillStyle = '#140d08'; g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath(); g.arc(G.x + 13, G.y - 58, 8, 0, 7); g.fill(); g.stroke();
      g.fillStyle = col; g.font = '600 10px "Alegreya Sans",sans-serif'; g.textAlign = 'center'; g.fillText(G.lvl, G.x + 13, G.y - 54.5);
      if (G.comp.length > 1) { g.fillStyle = '#e8dcc0'; g.font = '9px "Alegreya Sans",sans-serif'; g.fillText('×' + G.comp.length, G.x - 13, G.y - 50); }
      if (G.chase > .5) { g.fillStyle = '#ff4030'; g.font = '700 14px serif'; g.fillText('!', G.x, G.y - 70); }
    }
  }
  // brouillard
  g.imageSmoothingEnabled = true; g.globalAlpha = .9; g.drawImage(WM.fog, 0, 0, MAPW, MAPH); g.globalAlpha = 1;
  // noms des lieux
  g.textAlign = 'center';
  for (const p of PLACES) {
    if (!WM.seen[(p.y / GS | 0) * GW + (p.x / GS | 0)]) continue;
    const big = p.kind === 'town' || p.kind === 'zone';
    g.font = `${big ? 22 : 16}px "IM Fell English SC",Georgia,serif`;
    const y = p.y + (p.kind === 'zone' ? 0 : p.kind === 'town' ? 78 : 44);
    g.lineWidth = 4; g.strokeStyle = '#1a1208d0'; g.strokeText(p.name, p.x, y);
    g.fillStyle = p.kind === 'lair' ? (S.bosses[p.boss] ? '#a9a08c' : '#ffcf8a') : p.kind === 'gate' ? '#c9c0d8' : '#f3e6c4'; g.fillText(p.name, p.x, y);
    if (p.kind === 'lair') { g.font = '12px "Alegreya Sans",sans-serif'; g.lineWidth = 3; const s = S.bosses[p.boss] ? 'vaincu' : 'niveau ' + p.lvl + (p.need ? ' · scellé' : ''); g.strokeText(s, p.x, y + 14); g.fillStyle = '#d8c9a9'; g.fillText(s, p.x, y + 14); }
  }
  g.restore();
  // rose des vents et cadre
  compass(g, VW - 70, VH - 70);
  g.strokeStyle = '#5d4a32'; g.lineWidth = 6; g.strokeRect(3, 3, VW - 6, VH - 6); g.strokeStyle = '#e2b85c55'; g.lineWidth = 1; g.strokeRect(9, 9, VW - 18, VH - 18);
}
function compass(g, x, y) {
  g.save(); g.translate(x, y); g.globalAlpha = .85;
  g.fillStyle = '#1a1208aa'; g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill(); g.strokeStyle = '#8c6d3f'; g.lineWidth = 1.5; g.stroke();
  for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.fillStyle = i === 3 ? '#e2b85c' : '#b3a385'; g.beginPath(); g.moveTo(0, -30); g.lineTo(6, 0); g.lineTo(-6, 0); g.closePath(); g.fill(); }
  g.fillStyle = '#f7dc95'; g.font = '14px "IM Fell English SC",serif'; g.textAlign = 'center'; g.fillText('N', 0, -36);
  g.restore();
}
function mapScreenToWorld(sx, sy) { const v = WM.view; return { x: v.cx + sx / v.z, y: v.cy + sy / v.z }; }
function mapHover(sx, sy) {
  const w = mapScreenToWorld(sx, sy), tip = $('#maptip');
  let html = null;
  for (const p of PLACES) if (Math.hypot(w.x - p.x, w.y - p.y) < 40 && WM.seen[(p.y / GS | 0) * GW + (p.x / GS | 0)]) html = `<h4>${esc(p.name)}</h4>${esc(p.desc)}`;
  for (const G of WM.groups) if (Math.hypot(w.x - G.x, w.y - (G.y - 20)) < 28 && WM.seen[(G.y / GS | 0) * GW + (G.x / GS | 0)]) {
    const cnt = {}; G.comp.forEach(c => cnt[c] = (cnt[c] || 0) + 1);
    html = `<h4>Groupe de niveau ${G.lvl}</h4>${Object.entries(cnt).map(([k, n]) => `${n} × ${FOES[k].name}`).join('<br>')}` + (G.lvl - S.lvl >= 2 ? '<div style="color:#ff8a7a;margin-top:4px">Très dangereux</div>' : '');
  }
  if (html) { tip.innerHTML = html; tip.classList.remove('hidden'); tip.style.left = Math.min(sx + 18, innerWidth - 290) + 'px'; tip.style.top = (sy + 14) + 'px'; }
  else tip.classList.add('hidden');
}
function mapClick(sx, sy) { const w = mapScreenToWorld(sx, sy); const T = PLACES[0]; WM.goTown = Math.hypot(w.x - T.x, w.y - T.y) < 60; WM.path = findPath(WP.x, WP.y, w.x, w.y); if (WM.path.length) sfx('click', .4); }

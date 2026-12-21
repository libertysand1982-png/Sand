// Villages où l'on marche : bâtiments du Fantasy tileset, villageois, lumières du soir.
'use strict';
const VIL = { id: null, t: 0, ground: null, OX: 0, OY: 0, objs: [], npcs: [], cam: { x: 0, y: 0 }, H: null, target: null, goTalk: null, near: null, barks: [], parts: [], hover: null };

// maisons : [pièce, u0, v0, largeur, profondeur] (ancrées au sommet de leur première case)
// accessoires : [pièce, u, v, rayon de collision, options]
const VILLAGE_DEF = {
  brumeval: {
    name: 'Brumeval', sub: 'Dernier village libre du Val', seed: 77, R: 12.2, start: [9.3, 9.3],
    houses: [['inn', -7, -6, 4, 2, 'Auberge du Chaudron'], ['chapel', 1, -9, 2, 3, 'Chapelle de la Flamme'], ['hs_b', 5, -5, 2, 3, 'Échoppe de Tobin'], ['hs_d', -10, 0, 3, 2, 'Forge de Bors'],
      ['hs_c', -10, -4, 2, 2, 'Maison de Liane'], ['hwood', -4, 6, 3, 2, 'Maison du meunier'], ['hs_a', -3, -10, 3, 2]],
    paths: [[[0, 0], [20, 20], 1.05], [[-1, -1], [-5.5, -3.7]], [[0, -1], [1.5, -5.7]], [[1, 0], [5.5, -1.7]], [[-1, 0], [-6.4, 1.1]], [[-6.4, 1.1], [-7.6, -3.2]], [[2.5, 2.5], [-1.5, 8.3]], [[-1.4, -3.8], [-1.5, -7.7]], [[7, 7], [8.4, 3.6]]],
    props: [
      ['fountain', 0, 0, 1.05], ['brazier', 2.0, -2.4, .45, { fire: 1 }],
      ['torch', -3.5, 2.6, .22, { torch: 1 }], ['torch', 2.6, 4.3, .22, { torch: 1 }], ['torch', 4.3, 2.6, .22, { torch: 1 }], ['torch', -3.3, -3.0, .22, { torch: 1 }], ['torch', 0.4, -4.4, .22, { torch: 1 }], ['torch', 6.9, 9.0, .22, { torch: 1 }], ['torch', 9.0, 6.9, .22, { torch: 1 }],
      ['banner2', -2.4, -1.2, .2], ['banner2', -1.2, 2.6, .2], ['bench', -1.9, 3.5, .4], ['bench2', -3.8, 0.8, .4],
      // auberge
      ['table', -2.4, -3.3, .45], ['barrels', -7.0, -3.4, .4], ['hsign', -4.3, -3.6, .2], ['barrel', -3.6, -4.4, .25], ['crate', -7.6, -2.6, .3],
      // chapelle
      ['angel', 4.3, -7.2, .45], ['lantern', 0.3, -5.9, .2], ['flow2', 3.7, -5.6, 0], ['flow3', 0.4, -7.0, 0], ['flow1', 4.6, -6.0, 0],
      // échoppe de Tobin
      ['mstall', 4.6, 0.1, .6], ['mstall2', 6.9, -0.9, .6], ['veg', 5.6, 0.9, .3], ['crate2', 7.8, -1.6, .35], ['jars', 3.6, -2.4, .3],
      // forge de Bors
      ['anvil', -6.2, 0.9, .35], ['rack', -6.3, 2.9, .35], ['shields', -7.7, 3.2, .3], ['barrels', -6.6, -0.5, .4], ['firepit', -7.0, 2.1, .35, { fire: 1 }], ['logs', -8.8, 3.1, .45],
      // jardin de Liane
      ['flow1', -8.6, -1.3, 0], ['flow2', -9.4, -1.6, 0], ['flow3', -8.0, -0.9, 0], ['flow1', -10.5, -1.2, 0], ['bucket', -8.1, -1.9, .2], ['jars', -10.6, -2.3, .3], ['veg', -9.0, -0.6, .3],
      // meunier
      ['rwell', -2.6, 3.7, .55], ['haypile', -4.7, 8.6, .5], ['haypile2', -0.2, 9.4, .5], ['cart', 1.6, 9.8, .6], ['barrow', -2.6, 9.1, .35], ['hay', 1.3, 8.5, .4],
      // camp de Kael
      ['bigtent', 9.2, 3.2, .95], ['firepit', 7.6, 4.3, .35, { fire: 1 }], ['logs', 9.9, 1.4, .45], ['rack', 8.6, 1.2, .35],
      // entrée
      ['watch', 6.1, 9.9, .75], ['watch', 9.9, 6.1, .75], ['board', 5.1, 8.4, .3], ['banner3', 8.5, 10.9, .2], ['banner3', 10.9, 8.5, .2], ['crate', 4.4, 9.4, .3],
      // divers
      ['shrub', -5.4, 5.0, .4], ['shrub', 3.4, 6.6, .4], ['shrub', 6.4, -3.6, .4], ['flow2', 2.2, 6.0, 0], ['flow3', -4.8, 4.0, 0], ['flow1', 5.0, 4.8, 0], ['flow2', -2.6, -6.6, 0], ['flow3', -6.4, -7.0, 0],
      ['hedge', -1.0, 10.8, .5], ['hedge2', -3.2, 10.7, .5], ['hedge', -7.4, 7.8, .5], ['hedge2', 10.6, -1.4, .5], ['hedge', 9.8, -3.8, .5], ['oak2', -6.8, 5.6, .45], ['autumn', 3.6, 7.6, .45], ['oak3', 8.2, -4.6, .45],
    ],
  },
};

function buildVillage(id) {
  const D = VILLAGE_DEF[id], R = mulberry(D.seed);
  const W = 3400, H = 1800, OX = 1700, OY = 880;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  g.fillStyle = '#1d2a14'; g.fillRect(0, 0, W, H);
  const tile = (n, u, v) => { const a = FTS[n], im = IMG['fts/' + n]; if (a && im) g.drawImage(im, Math.round(OX + isoX(u, v) - a[0]), Math.round(OY + isoY(u, v) - a[1])); };
  const k4 = (u, v, s) => 1 + clamp(Math.floor(fbm((u + s * 13) / 3.2, (v - s * 7) / 3.2, 2) * 4.4 - .7), 0, 3);
  const pathD = (u, v) => { let d = 9; for (const [a, b, w] of D.paths) d = Math.min(d, segDist(u, v, a[0], a[1], b[0], b[1]) / (w || .72)); return d; };
  for (let s = -50; s <= 50; s++) for (let u = -26; u <= 26; u++) {
    const v = s - u; if (v < -26 || v > 26) continue;
    const cu = u + .5, cv2 = v + .5, d = Math.hypot(cu, cv2); if (d > 25) continue;
    const n = fbm((u + 40) / 4, (v + 40) / 4, 3);
    let t = 'g_grass' + k4(u, v, 1);
    if (d < 4.3 + (n - .5) * 1.2) t = 'g_cob' + k4(u, v, 3);
    else if (pathD(cu, cv2) < 1) t = 'g_dirt' + k4(u, v, 2);
    tile(t, u, v);
    if (t.startsWith('g_grass') && hash(u, v, 7) < (d > D.R ? .55 : .22)) tile('g_tuft' + (1 + Math.floor(hash(u, v, 8) * 6)), u, v);
  }
  // lumière du soir et bord sombre
  g.globalCompositeOperation = 'multiply'; g.fillStyle = '#e0cfb4'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  g.save(); g.translate(OX, OY); g.scale(1, .5);
  const rr = D.R * 45.25, vg = g.createRadialGradient(0, 0, rr * .9, 0, 0, rr * 1.5);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(.5, 'rgba(0,0,0,.4)'); vg.addColorStop(1, 'rgba(0,0,0,.9)');
  g.fillStyle = vg; g.fillRect(-W, -H * 2, W * 2, H * 4); g.restore();
  VIL.ground = cv; VIL.OX = OX; VIL.OY = OY; VIL.def = D; VIL.id = id;
  // objets
  const O = [];
  for (const [n, u0, v0, w, h, label] of D.houses) O.push({ n, house: true, u0, v0, w, h, u: u0 + w / 2, v: v0 + h / 2, d: u0 + v0 + (w + h) / 2, label });
  for (const [n, u, v, r, o] of D.props) O.push({ n, u, v, r, d: u + v, ...(o || {}) });
  // couronne d'arbres autour du village, ouverte sur la route
  for (let layer = 0; layer < 3; layer++) for (let a = 0; a < Math.PI * 2; a += .16 + R() * .12) {
    const da = Math.abs(((a - Math.PI / 4 + Math.PI) % (Math.PI * 2)) - Math.PI); if (da < .2 + layer * .04) continue;
    const r = D.R + 1 + layer * 1.6 + R() * 1.2, u = Math.cos(a) * r, v = Math.sin(a) * r;
    const front = u + v > 6; const n = front ? pick(['bush', 'shrub', 'fern', 'rock', 'hedge']) : pick(['oak', 'oak2', 'oak3', 'autumn', 'pine', 'pine2', 'pine']);
    if (front && layer > 0 && R() < .6) continue;
    O.push({ n, u, v, r: 0, d: u + v, ring: true });
  }
  // fleurs et touffes semées dans l'herbe
  for (let i = 0; i < 70; i++) {
    const u = (R() - .5) * 22, v = (R() - .5) * 22; if (Math.hypot(u, v) > D.R - .5 || Math.hypot(u, v) < 4.8 || pathD(u, v) < 1.3) continue;
    if (O.some(o => o.house ? (u > o.u0 - .6 && u < o.u0 + o.w + .6 && v > o.v0 - .6 && v < o.v0 + o.h + .6) : Math.hypot(o.u - u, o.v - v) < .9)) continue;
    O.push({ n: pick(['flow1', 'flow2', 'flow3', 'grassb', 'grassb2', 'weeds', 'fern2']), u, v, r: 0, d: u + v - .3 });
  }
  VIL.objs = O;
}

// ------------------------------------------------------------------ entrer, sortir
function villageEnter(id) {
  if (VIL.id !== id || !VIL.ground) buildVillage(id);
  closePanels(); overlayOff(); tipOff();
  MODE = 'village'; S.inVil = id; VIL.t = 0; VIL.target = null; VIL.goTalk = null; VIL.barks = []; VIL.parts = [];
  const D = VIL.def;
  VIL.H = { x: D.start[0], y: D.start[1], fx: -.7, fy: -.7, moving: false, t: 0, stuck: 0 };
  VIL.cam.x = isoX(VIL.H.x, VIL.H.y); VIL.cam.y = isoY(VIL.H.x, VIL.H.y) - 30;
  refreshNpcs(); for (const k in NPCS) porImg(NPCS[k].por);
  $('#combatHud').classList.add('hidden'); $('#bossBar').classList.add('hidden'); $('#maptip').classList.add('hidden');
  ['#hudTop', '#hudRight', '#questTrack', '#vilHint'].forEach(s => $(s).classList.remove('hidden'));
  music('town'); ambience('amb_town'); updHud();
  zoneBanner(D.name, D.sub);
  if (!S.seen.brumeval_in) { S.seen.brumeval_in = 1; setTimeout(() => toast('Approchez-vous d\'un villageois et appuyez sur <b>E</b> (ou cliquez dessus) pour lui parler.'), 1200); }
  save();
}
function villageExit() {
  dlgClose(); $('#vilHint').classList.add('hidden');
  S.pos = { x: PLACES[0].x + 70, y: PLACES[0].y + 70 }; delete S.inVil;
  mapEnter(); WM.leaveTown = 2; save();
}
function refreshNpcs() {
  const old = {}; for (const n of VIL.npcs) old[n.id] = n;
  VIL.npcs = [];
  for (const id in NPCS) {
    const N = NPCS[id]; if (N.cond && !N.cond()) continue;
    const o = old[id] || { id, x: N.at[0], y: N.at[1], fx: -N.at[0] || .7, fy: -N.at[1] || .7, t: Math.random() * 3, bark: rnd(4, 12) };
    VIL.npcs.push(o);
  }
}

// ------------------------------------------------------------------ mise à jour
function vilCollide(o) {
  const r = .3;
  for (const b of VIL.objs) {
    if (b.house) {
      const x0 = b.u0 - r, x1 = b.u0 + b.w + r, y0 = b.v0 - r, y1 = b.v0 + b.h + r;
      if (o.x > x0 && o.x < x1 && o.y > y0 && o.y < y1) { const dl = o.x - x0, dr = x1 - o.x, dt = o.y - y0, db = y1 - o.y, m = Math.min(dl, dr, dt, db); if (m === dl) o.x = x0; else if (m === dr) o.x = x1; else if (m === dt) o.y = y0; else o.y = y1; }
    } else if (b.r) { const dx = o.x - b.u, dy = o.y - b.v, d = Math.hypot(dx, dy), m = b.r + r; if (d < m && d > 0) { o.x = b.u + dx / d * m; o.y = b.v + dy / d * m; } }
  }
  for (const n of VIL.npcs) { const dx = o.x - n.x, dy = o.y - n.y, d = Math.hypot(dx, dy); if (d < .55 && d > 0) { o.x = n.x + dx / d * .55; o.y = n.y + dy / d * .55; } }
  const D = VIL.def, d = Math.hypot(o.x, o.y), road = Math.abs(o.x - o.y) < 1.6;
  if (!road && d > D.R) { o.x *= D.R / d; o.y *= D.R / d; }
}
function villageUpdate(dt) {
  const H = VIL.H; VIL.t += dt; H.t += dt; S.time += dt;
  if (Math.floor(VIL.t) !== Math.floor(VIL.t - dt)) refreshNpcs();
  let mx = 0, my = 0;
  if (KEY.KeyW || KEY.KeyZ || KEY.ArrowUp) my--; if (KEY.KeyS || KEY.ArrowDown) my++;
  if (KEY.KeyA || KEY.KeyQ || KEY.ArrowLeft) mx--; if (KEY.KeyD || KEY.ArrowRight) mx++;
  let wu = 0, wv = 0;
  if (mx || my) { [wu, wv] = norm(mx / HW * 16 + my, my - mx / HW * 16); VIL.target = null; VIL.goTalk = null; }
  else if (VIL.target) {
    const dx = VIL.target.x - H.x, dy = VIL.target.y - H.y, d = Math.hypot(dx, dy);
    if (d < .15 || (VIL.goTalk && d < 1.1)) { VIL.target = null; if (VIL.goTalk) { const n = VIL.goTalk; VIL.goTalk = null; faceTo(n); talkTo(n.id); } }
    else { wu = dx / d; wv = dy / d; }
  }
  H.moving = !!(wu || wv);
  if (H.moving) {
    const sp = 3.3 * P.speed * dt, ox = H.x, oy = H.y;
    H.x += wu * sp; H.y += wv * sp; H.fx = wu; H.fy = wv;
    vilCollide(H);
    if (VIL.target) { if (Math.hypot(H.x - ox, H.y - oy) < sp * .2) { H.stuck += dt; if (H.stuck > .35) { VIL.target = null; VIL.goTalk = null; } } else H.stuck = 0; }
  }
  // sortie par la route du sud
  if ((H.x + H.y) / 2 > VIL.def.R - .6 && Math.abs(H.x - H.y) < 1.8) { villageExit(); return; }
  // villageois : se tournent vers le héros, lancent une phrase quand on passe
  let near = null, nd = 1.9;
  for (const n of VIL.npcs) {
    n.t += dt; const dx = H.x - n.x, dy = H.y - n.y, d = Math.hypot(dx, dy);
    if (d < 4.5) { n.fx = lerp(n.fx, dx / d, .08); n.fy = lerp(n.fy, dy / d, .08); }
    if (d < nd) { nd = d; near = n; }
    n.bark -= dt;
    if (n.bark < 0 && d < 3 && d > 1.2 && !UI.open) { const N = NPCS[n.id]; if (N.barks) { VIL.barks.push({ n, txt: pick(N.barks), t: 0 }); } n.bark = rnd(14, 26); }
  }
  VIL.near = near;
  if ((PRESS.KeyE || PRESS.Enter) && near && !UI.open) { faceTo(near); talkTo(near.id); }
  for (const b of VIL.barks) b.t += dt; VIL.barks = VIL.barks.filter(b => b.t < 3.2);
  // lucioles et braises
  if (VIL.parts.length < 40 && Math.random() < dt * 14) VIL.parts.push({ x: H.x + rnd(-9, 9), y: H.y + rnd(-9, 9), z: rnd(-60, -10), t: 0, l: rnd(3, 6), ph: rnd(0, 6) });
  for (const p of VIL.parts) { p.t += dt; p.x += Math.sin(p.t + p.ph) * dt * .3; p.z -= dt * 3; }
  VIL.parts = VIL.parts.filter(p => p.t < p.l);
}
function faceTo(n) { const H = VIL.H, dx = H.x - n.x, dy = H.y - n.y, d = Math.hypot(dx, dy) || 1; n.fx = dx / d; n.fy = dy / d; H.fx = -n.fx; H.fy = -n.fy; }
function vilScreenToWorld(sx, sy) { const X = (sx - VW / 2) / AR.Z + VIL.cam.x, Y = (sy - VH / 2) / AR.Z + VIL.cam.y; return { x: (X / HW + Y / HH) / 2, y: (Y / HH - X / HW) / 2 }; }
function npcAtScreen(sx, sy) {
  let best = null, bd = 1e9;
  for (const n of VIL.npcs) {
    const px = (isoX(n.x, n.y) - VIL.cam.x) * AR.Z + VW / 2, py = (isoY(n.x, n.y) - VIL.cam.y) * AR.Z + VH / 2;
    const dx = sx - px, dy = sy - (py - 30 * AR.Z), d = Math.hypot(dx * 1.6, dy);
    if (d < 40 * AR.Z && d < bd) { bd = d; best = n; }
  }
  return best;
}
function villageClick(sx, sy) {
  const n = npcAtScreen(sx, sy);
  if (n) { const H = VIL.H; if (Math.hypot(H.x - n.x, H.y - n.y) < 1.8) { faceTo(n); talkTo(n.id); } else { VIL.target = { x: n.x, y: n.y }; VIL.goTalk = n; } return; }
  const w = vilScreenToWorld(sx, sy); VIL.target = w; VIL.goTalk = null; VIL.H.stuck = 0;
}
function villageHover(sx, sy) { VIL.hover = npcAtScreen(sx, sy); cv.style.cursor = VIL.hover ? 'pointer' : ''; }

// ------------------------------------------------------------------ dessin
function villageDraw(g) {
  const H = VIL.H, Z = AR.Z;
  const tx = isoX(H.x, H.y), ty = isoY(H.x, H.y) - 30;
  VIL.cam.x = lerp(VIL.cam.x, tx, .1); VIL.cam.y = lerp(VIL.cam.y, ty, .1);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#121a0c'; g.fillRect(0, 0, VW, VH);
  g.setTransform(Z, 0, 0, Z, Math.round(VW / 2 - VIL.cam.x * Z), Math.round(VH / 2 - VIL.cam.y * Z));
  g.imageSmoothingEnabled = false;
  g.drawImage(VIL.ground, -VIL.OX, -VIL.OY);
  if (VIL.target && !VIL.goTalk) { const k = (VIL.t * 2) % 1; ellipse(g, VIL.target.x, VIL.target.y, .25 + k * .2, null, `rgba(247,220,149,${.8 - k * .7})`, 2); }
  // tri par profondeur ; les maisons se placent devant ou derrière le héros selon le côté
  const hd = H.x + H.y, front = b => H.x >= b.u0 + b.w || H.y >= b.v0 + b.h;
  const list = [];
  for (const o of VIL.objs) list.push({ d: o.house ? (front(o) ? Math.min(o.d, hd - .01) : Math.max(o.d, hd + .01)) : o.d, o });
  for (const n of VIL.npcs) list.push({ d: n.x + n.y, npc: n });
  list.push({ d: hd, hero: true });
  list.sort((a, b) => a.d - b.d);
  const lamps = [];
  for (const it of list) {
    if (it.o) {
      const o = it.o;
      if (o.house) {
        const x = isoX(o.u0, o.v0), y = isoY(o.u0, o.v0), a = FTS[o.n], im = IMG['fts/' + o.n];
        let al = 1;
        if (im && !front(o)) { const hx = isoX(H.x, H.y), hy = isoY(H.x, H.y); if (hx > x - a[0] && hx < x - a[0] + im.width && hy - 40 > y - a[1] && hy - 60 < y - a[1] + im.height) al = .5; }
        drawPiece(g, o.n, x, y, 1, al);
        const fx = isoX(o.u0 + o.w, o.v0 + o.h); lamps.push([fx - 20, isoY(o.u0 + o.w * .6, o.v0 + o.h) - 30, 46, .5]);
        continue;
      }
      const x = isoX(o.u, o.v), y = isoY(o.u, o.v);
      if (o.torch) {
        const p = FTS.post, pi = IMG['fts/post']; if (pi) g.drawImage(pi, x - p[0], y - p[1]);
        const a = FTS.torch, im = IMG['fts/torch']; if (im) { const f = Math.floor(VIL.t * 12 + o.u * 3) % a[2]; g.drawImage(im, f * a[3], 0, a[3], im.height, x - a[0], y - a[1], a[3], im.height); }
        lamps.push([x, y - a[1] + 18, 120, 1]); continue;
      }
      drawPiece(g, o.n, x, y, 1, 1);
      if (o.fire) { const f = FTS.torch, im = IMG['fts/torch']; if (im) { const fr = Math.floor(VIL.t * 12 + o.v) % f[2]; g.drawImage(im, fr * f[3], 0, f[3], im.height, x - f[0] * 1.2, y - 44, f[3] * 1.2, im.height * 1.2); } lamps.push([x, y - 20, 150, 1]); }
    } else if (it.npc) drawNpc(g, it.npc);
    else drawVilHero(g);
  }
  // lucioles
  g.globalCompositeOperation = 'lighter';
  for (const p of VIL.parts) { const a = Math.sin(p.t / p.l * Math.PI) * (.5 + Math.sin(p.t * 6 + p.ph) * .5); g.fillStyle = `rgba(220,255,140,${a * .9})`; g.fillRect(isoX(p.x, p.y), isoY(p.x, p.y) + p.z, 2, 2); }
  g.globalCompositeOperation = 'source-over';
  // marqueurs de quête et noms
  g.textAlign = 'center';
  for (const n of VIL.npcs) {
    const N = NPCS[n.id], x = isoX(n.x, n.y), y = isoY(n.x, n.y) - 62 * (N.scale || 1), m = npcMark(n.id);
    if (m) { const by = y - 10 + Math.sin(VIL.t * 3 + n.x) * 3; g.font = '700 22px "IM Fell English SC",serif'; g.lineWidth = 4; g.strokeStyle = '#000'; g.strokeText(m === '!!' ? '!' : m, x, by); g.fillStyle = m === '?' ? '#ffe27a' : m === '!!' ? '#ffb347' : '#f7dc95'; g.fillText(m === '!!' ? '!' : m, x, by); }
    if (VIL.near === n || VIL.hover === n) { g.font = '600 11px "Alegreya Sans",sans-serif'; g.lineWidth = 3; g.strokeStyle = '#000c'; g.strokeText(N.name, x, y + 8); g.fillStyle = '#f3e6c4'; g.fillText(N.name, x, y + 8); }
  }
  // bulles
  for (const b of VIL.barks) {
    const N = NPCS[b.n.id], x = isoX(b.n.x, b.n.y), y = isoY(b.n.x, b.n.y) - 78 * (N.scale || 1) - (npcMark(b.n.id) ? 18 : 0), al = clamp(Math.min(b.t * 4, (3.2 - b.t) * 3), 0, 1);
    g.font = 'italic 11px "Alegreya Sans",sans-serif'; const w = g.measureText(b.txt).width + 14;
    g.globalAlpha = al; g.fillStyle = '#1a130ddd'; g.strokeStyle = '#a3835a'; g.lineWidth = 1;
    g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, y - 16, w, 20, 6) : g.rect(x - w / 2, y - 16, w, 20); g.fill(); g.stroke();
    g.fillStyle = '#eadcc0'; g.fillText(b.txt, x, y - 2); g.globalAlpha = 1;
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  // soir : voile bleuté puis lumières chaudes
  g.fillStyle = 'rgba(24,18,52,.26)'; g.fillRect(0, 0, VW, VH);
  g.globalCompositeOperation = 'lighter';
  for (const [x, y, r, k] of lamps) {
    const p = { x: (x - VIL.cam.x) * Z + VW / 2, y: (y - VIL.cam.y) * Z + VH / 2 }, rr = r * Z * (1 + Math.sin(VIL.t * 8 + x) * .05 * k);
    if (p.x < -rr || p.y < -rr || p.x > VW + rr || p.y > VH + rr) continue;
    const gr = g.createRadialGradient(p.x, p.y, 2, p.x, p.y, rr); gr.addColorStop(0, `rgba(255,160,70,${.3 * k})`); gr.addColorStop(1, 'rgba(255,110,30,0)'); g.fillStyle = gr; g.fillRect(p.x - rr, p.y - rr, rr * 2, rr * 2);
  }
  g.globalCompositeOperation = 'source-over';
  const vg = g.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * .4, VW / 2, VH / 2, Math.max(VW, VH) * .78);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = vg; g.fillRect(0, 0, VW, VH);
  // invite
  const n = VIL.near;
  const hint = n && !UI.open ? `<kbd>E</kbd> Parler à <b>${esc(NPCS[n.id].name)}</b>` : '<kbd>ZQSD</kbd> ou clic : marcher · <kbd>E</kbd> : parler · la route du sud mène à la carte';
  if (hint !== VIL.hint) { VIL.hint = hint; $('#vilHint').innerHTML = hint; }
}
function drawNpc(g, n) {
  const N = NPCS[n.id], x = isoX(n.x, n.y), y = isoY(n.x, n.y);
  shadow(g, x, y, 12 * (N.scale || 1));
  drawChar(g, N.spr, 'idle', n.t, x, y, dirRow(n.fx, n.fy), N.scale || 1, N.tint ? { tint: N.tint, tintA: N.tintA } : {});
}
function drawVilHero(g) {
  const H = VIL.H, x = isoX(H.x, H.y), y = isoY(H.x, H.y);
  shadow(g, x, y, 14);
  drawChar(g, CLASSES[S.cls].sprite, H.moving ? 'run' : 'idle', H.t, x, y, dirRow(H.fx, H.fy), 1);
}

// Combats en instance : arène isométrique, héros, techniques, ennemis à télégraphes, boss à phases.
'use strict';
const HW = 32, HH = 16, RA = 8; // demi-tuile, rayon de l'arène (cases)
const isoX = (u, v) => (u - v) * HW, isoY = (u, v) => (u + v) * HH;
const AR = { t: 0, foes: [], proj: [], zones: [], fx: [], nums: [], parts: [], decor: [], traps: [], rings: [], cam: { x: 0, y: 0 }, shake: 0, stop: 0, slow: 1, end: 0, Z: 1.6 };
let HERO = null;
const BIOME = {
  plaine: { bg: '#2c3a1c', tint: '#f2ecd8', amb: 'amb_forest', tall: ['oak', 'oak2', 'autumn', 'oak3'], low: ['bush', 'rock', 'hay', 'logs', 'fern'], obst: ['rock', 'bush', 'hay2', 'logs'], part: 'dust' },
  foret: { bg: '#1c2914', tint: '#b9cdb0', amb: 'amb_forest', tall: ['oak', 'oak2', 'oak3', 'pine', 'pine2', 'autumn'], low: ['bush', 'fern', 'fern2', 'rock', 'weeds'], obst: ['oak3', 'rock', 'bush', 'logs'], part: 'leaves' },
  camp: { bg: '#2e2619', tint: '#f0d2a8', amb: 'fire_loop', tall: ['tent', 'tent', 'oak', 'banner', 'cart', 'stall2'], low: ['barrels', 'crate', 'crate2', 'logs', 'barrel'], obst: ['barrels', 'crate', 'firepit', 'cart'], part: 'embers' },
  ruines: { bg: '#24221e', tint: '#cfc8c0', amb: 'amb_night', tall: ['ruin', 'pillar', 'statue2', 'deadtree', 'pine'], low: ['bigrock', 'rock', 'weeds', 'fern'], obst: ['pillar', 'bigrock', 'statue2'], part: 'dust' },
  marais: { bg: '#1b2219', tint: '#a9bba0', amb: 'amb_night', tall: ['deadtree', 'deadtree2', 'pine2', 'deadtree'], low: ['weeds', 'fern', 'fern2', 'rock'], obst: ['deadtree', 'rock', 'weeds'], part: 'mist' },
  tour: { bg: '#1c1724', tint: '#a898c4', amb: 'amb_dungeon', tall: ['pillar', 'statue2', 'deadtree', 'pillar'], low: ['bigrock', 'rock', 'weeds'], obst: ['pillar', 'statue2', 'bigrock'], part: 'motes' },
};

// ------------------------------------------------------------------ construction de l'arène
function buildArena(biome, seed) {
  const B = BIOME[biome], R = mulberry(seed);
  const W = 1800, H = 980, OX = 900, OY = 480;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  g.fillStyle = B.bg; g.fillRect(0, 0, W, H);
  const tile = (n, u, v) => { const a = FTS[n], im = IMG['fts/' + n]; if (a && im) g.drawImage(im, Math.round(OX + isoX(u, v) - a[0]), Math.round(OY + isoY(u, v) - a[1])); };
  const k4 = (u, v, s) => 1 + clamp(Math.floor(fbm((u + s * 13) / 3.2, (v - s * 7) / 3.2, 2) * 4.4 - .7), 0, 3);
  for (let s = -30; s <= 30; s++) for (let u = -15; u <= 15; u++) {
    const v = s - u; if (v < -15 || v > 15) continue;
    const d = Math.hypot(u + .5, v + .5); if (d > 14.5) continue;
    const n = fbm((u + 40) / 5, (v + 40) / 5, 3), h = hash(u, v, seed);
    let t = 'g_grass' + k4(u, v, 1);
    const path = v >= -1 && v <= 0;
    if (biome === 'plaine' && path) t = 'g_dirt' + k4(u, v, 2);
    if (biome === 'camp' && (d < 4.6 + n * 2 || path)) t = 'g_dirt' + k4(u, v, 2);
    if (biome === 'ruines' && ((d < 5.5 && h > .15) || (d < 8 && h > .6))) t = 'g_cob' + k4(u, v, 3);
    if (biome === 'marais' && n < .36) t = 'g_dirt' + k4(u, v, 2);
    if (biome === 'tour') t = d < 9 && h > .08 ? 'g_cob' + k4(u, v, 3) : 'g_dirt' + k4(u, v, 2);
    tile(t, u, v);
    if (t.startsWith('g_grass') && hash(u, v, 7) < (biome === 'foret' ? .5 : .28)) tile('g_tuft' + (1 + Math.floor(hash(u, v, 8) * 6)), u, v);
  }
  // flaques du marais
  if (biome === 'marais') for (let i = 0; i < 14; i++) { const u = (R() - .5) * 18, v = (R() - .5) * 18; if (Math.hypot(u, v) < 2.5) continue; g.fillStyle = R() < .5 ? '#1f3434cc' : '#263c36cc'; g.beginPath(); g.ellipse(OX + isoX(u, v), OY + isoY(u, v), 30 + R() * 50, 12 + R() * 18, 0, 0, 7); g.fill(); g.strokeStyle = '#5a6a4466'; g.lineWidth = 2; g.stroke(); }
  // teinte et bord sombre
  g.globalCompositeOperation = 'multiply'; g.fillStyle = B.tint; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  g.save(); g.translate(OX, OY); g.scale(1, .5);
  const rr = RA * 45.25, vg = g.createRadialGradient(0, 0, rr * .82, 0, 0, rr * 1.55);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(.45, 'rgba(0,0,0,.45)'); vg.addColorStop(1, 'rgba(0,0,0,.92)');
  g.fillStyle = vg; g.fillRect(-W, -H * 2, W * 2, H * 4); g.restore();
  AR.ground = cv; AR.OX = OX; AR.OY = OY;
  // décor : couronne d'arbres et de pièces, obstacles intérieurs
  AR.decor = [];
  for (let layer = 0; layer < 3; layer++) for (let a = 0; a < Math.PI * 2; a += .2 + R() * .14) {
    const r = RA + 1.1 + layer * 1.5 + R() * 1.1, u = Math.cos(a) * r, v = Math.sin(a) * r;
    const front = u + v > 3; const n = front ? pick(B.low) : pick(B.tall);
    if (front && layer > 0 && R() < .5) continue;
    AR.decor.push({ n, u, v, r: 0, s: n === 'ruin' ? 1 : 1, house: n === 'ruin' });
  }
  if (biome === 'tour') AR.decor.push({ n: 'tower', u: -11, v: -11, r: 0, house: true });
  if (biome === 'camp') AR.decor.push({ n: 'firepit', u: -2.5, v: 2.2, r: .7, fire: true });
  let tries = 0, placed = 0;
  while (placed < 4 && tries++ < 60) {
    const a = R() * Math.PI * 2, r = 3 + R() * 3.6, u = Math.cos(a) * r, v = Math.sin(a) * r;
    if (Math.hypot(u - 3.5, v - 3.5) < 2.5 || Math.hypot(u + 3, v + 3) < 2.2) continue;
    if (AR.decor.some(o => o.r && Math.hypot(o.u - u, o.v - v) < 2.5)) continue;
    AR.decor.push({ n: pick(B.obst), u, v, r: .6 }); placed++;
  }
  AR.decor.forEach(o => o.d = o.house ? o.u + o.v + 3 : o.u + o.v);
  AR.biome = biome; AR.B = B;
}

// ------------------------------------------------------------------ début et fin du combat
function startBattle(src) {
  closePanels(); overlayOff(); tipOff();
  MODE = 'arena'; AR.src = src; AR.t = 0; AR.end = 0; AR.foes = []; AR.proj = []; AR.zones = []; AR.fx = []; AR.nums = []; AR.parts = []; AR.traps = []; AR.rings = []; AR.loot = null; AR.boss = null; AR.killed = []; AR.stop = 0; AR.hurt = 0;
  const lair = src.lair, G = src.group;
  const biome = lair ? lair.biome : G.biome, lvl = lair ? lair.lvl : G.lvl;
  AR.lvl = lvl;
  buildArena(biome, (lair ? lair.x : G.hx) | 0);
  const st = calcStats();
  HERO = {
    x: 2.9, y: 2.9, r: .32, fx: -.7, fy: -.7, ax: -.7, ay: -.7, row: 5, hp: clamp(S.hp ?? st.hpMax, 1, st.hpMax), shield: 0, shieldT: 0,
    res: S.cls === 'mana' ? st.resMax : CLASSES[S.cls].res === 'mana' ? st.resMax : CLASSES[S.cls].res === 'focus' ? 60 : 0, stam: st.stamMax,
    stamDelay: 0, act: null, combo: 0, comboT: 0, inv: 0, stag: 0, stagAnim: 'hurt', guard: false, guardT: 0, buffs: {}, cds: {}, moving: false, t: 0, lagHp: 1, hitT: 0, dead: false, arrows: 0, rageIdle: 0, charge: 0,
  };
  if (CLASSES[S.cls].res === 'mana') HERO.res = st.resMax;
  // ennemis
  const spawn = (key, l, i, n) => {
    const F = FOES[key], a = -Math.PI * .75 + (i - (n - 1) / 2) * .55, r = F.boss ? 3.6 : 3.4 + (i % 2) * .7;
    const f = { key, F, lvl: l, x: Math.cos(a) * r, y: Math.sin(a) * r, r: .34 * (F.scale || 1), hpMax: Math.round(foeHp(l) * F.hp), state: 'idle', st: rnd(.15, .45), cd: rnd(.4, 1.2), fx: .7, fy: .7, row: 1, poise: 0, stun: 0, frozen: 0, slow: 0, root: 0, dots: [], vuln: 0, mark: 0, flash: 0, t: rnd(0, 3), lag: 1, combo: 0, ang: rnd(0, 6.28), id: Math.random(), shove: { x: 0, y: 0 } };
    f.hp = f.hpMax; f.row = dirRow(HERO.x - f.x, HERO.y - f.y);
    AR.foes.push(f); S.met[key] = 1; return f;
  };
  if (lair) {
    const b = spawn(lair.boss, lvl, 0, 1); AR.boss = b; b.phase = 1;
    if (lair.boss === 'malkar' && S.flags.malkarWeak) { b.hpMax = Math.round(b.hpMax * .85); b.hp = b.hpMax; }
    const esc = { varek: ['bandit', 'bandit'], champion: ['skel', 'skel'], matron: ['ghoul', 'ghoul'], malkar: [] }[lair.boss];
    esc.forEach((k, i) => { const f = spawn(k, lvl - 1, i === 0 ? -1.4 : 1.4, 1); f.x += i ? 1.5 : -1.5; });
    $('#bossBar').classList.remove('hidden'); $('#bossName').textContent = `${b.F.name} · niveau ${lvl}`;
    music('boss');
  } else { G.comp.forEach((k, i) => spawn(k, lvl, i, G.comp.length)); $('#bossBar').classList.add('hidden'); music('battle'); }
  ambience(BIOME[biome].amb);
  ['#questTrack', '#maptip'].forEach(s => $(s).classList.add('hidden'));
  $('#combatHud').classList.remove('hidden');
  buildHotbar();
  const n = lair ? FOES[lair.boss].name : G.comp.length > 1 ? `${G.comp.length} ennemis` : FOES[G.comp[0]].name;
  fightMsg(lair ? n : 'Combat !', 1.4);
  sfx(lair ? 'gate' : 'whoosh');
}
function fightMsg(txt, dur = 1.6, col) { const m = $('#fightMsg'); m.textContent = txt; m.style.color = col || ''; m.style.opacity = 1; clearTimeout(m._t); m._t = setTimeout(() => m.style.opacity = 0, dur * 1000); }

function endBattle(win) {
  if (AR.end) return; AR.end = win ? 1 : -1; AR.endT = 0;
  S.hp = Math.max(1, Math.round(HERO.hp));
  if (win) {
    fightMsg(AR.boss ? 'Gardien vaincu' : 'Victoire', 2, '#f7dc95'); sfx(AR.boss ? 'achieve' : 'quest');
  } else { fightMsg('VOUS ÊTES MORT', 3, '#c8402c'); sfx('death', 1, .7); music(null); }
}
function battleResult() {
  const win = AR.end > 0, src = AR.src;
  if (win) {
    // butin et expérience
    let xp = 0, gold = 0; const items = [];
    const odds = AR.boss ? 1.8 : 1;
    for (const f of AR.killed) {
      const diff = f.lvl - S.lvl, pen = diff < -2 ? .3 : diff > 0 ? 1 + diff * .15 : 1;
      xp += Math.round(16 * Math.pow(f.lvl, 1.3) * f.F.xp * pen);
      gold += Math.round(rnd(3, 8) * f.lvl * (f.F.boss ? 6 : 1) * P.goldFind);
      if (!f.minion && !f.F.boss && Math.random() < .2) items.push(genItem(f.lvl, rollRarity(f.lvl, odds)));
      S.kills[f.key] = (S.kills[f.key] || 0) + 1;
      S.met[f.key] = 1; qKill(f.key, AR.biome);
    }
    if (AR.boss) {
      const b = AR.boss, key = b.key;
      const n = key === 'malkar' ? 3 : 2;
      for (let i = 0; i < n; i++) items.push(genItem(b.lvl + 1, rollRarity(b.lvl, 3, i === 0 ? (key === 'malkar' ? 3 : 2) : 1)));
      const legend = { varek: ['cuirasse', .15], champion: ['couronne', .15], matron: ['ombre', .15], malkar: ['malkar', .35] }[key];
      if (Math.random() < legend[1]) items.push(genItem(b.lvl + 1, 4, null, legend[0]));
      else if (key === 'malkar' && Math.random() < .5) items.push(genItem(b.lvl + 1, 4));
      S.bosses[key] = 1; S.flasks = Math.min(P.flaskMax, S.flasks + 1);
      qBoss(key); chron(`${S.name} vainquit ${b.F.name}${AR.hurt ? '' : ' sans recevoir la moindre blessure'}.`, 'boss', true); if (!AR.hurt) S.flags.flawless = 1;
    }
    if (src.group) S.dead[src.group.id] = 1;
    S.gold += gold;
    const lv0 = S.lvl; gainXp(xp);
    items.forEach(addItem); save();
    const final = AR.boss && AR.boss.key === 'malkar';
    if (src.quest) { qFightWon(src.quest); }
    if (HERO.hp < P.hpMax * .1) S.flags.edge = 1;
    if (items.some(i => i.rar >= 4)) { S.flags.legend = 1; items.filter(i => i.rar >= 4).forEach(i => chron(`${S.name} trouva ${i.name}, un objet de légende.`, 'ach', true)); }
    checkAch(); save();
    const lootHtml = items.length ? `<div class="loot">${items.map((it, i) => `<div class="cell r${it.rar}" data-l="${i}"><div class="ic" style="${iconCss(it.icon)}"></div></div>`).join('')}</div>` : '<p class="hint">Aucun objet cette fois.</p>';
    const box = overlay(`<h2>${final ? 'La malédiction est levée' : AR.boss ? esc(AR.boss.F.name) + ' est tombé' : 'Victoire'}</h2>
      ${final ? `<p>La brume se déchire au-dessus du Val. Malkar n'est plus que cendres, et le Col du Nord s'ouvre devant ${esc(S.name)}. Le reste du monde vous attend… (prochaine région bientôt)</p>` : ''}
      <p>+${fmt(xp)} XP · +${fmt(gold)} or${S.lvl > lv0 ? ` · <b style="color:var(--gold2)">niveau ${S.lvl} !</b>` : ''}</p>${lootHtml}
      ${items.some(i => i.rar >= 3) ? '<p style="color:var(--c3)">Un objet d\'exception !</p>' : ''}`, [['Continuer', () => { mapEnter(); if (S.lvl > lv0) toast('Point d\'attribut à répartir : touche C', true); }]]);
    box.querySelectorAll('[data-l]').forEach(el => { const it = items[+el.dataset.l]; el.onmousemove = e => tipAt(e, itemTip(it, { cmp: 1 })); el.onmouseleave = tipOff; });
    if (items.some(i => i.rar >= 3)) sfx('achieve');
  } else {
    S.deaths++; if (S.deaths === 1) chron(`${S.name} tomba pour la première fois, et se réveilla au coin du feu de Brumeval. Le Val ne pardonne rien.`, 'death', true);
    const lost = Math.floor(S.gold * .5);
    S.gold -= lost; S.drop = lost > 0 ? { x: S.pos.x, y: S.pos.y, gold: lost } : null;
    S.hp = P.hpMax; S.flasks = P.flaskMax; S.dead = {}; S.pos = { x: 905, y: 1165 }; save();
    overlay(`<h2 style="color:#c8402c">Vous êtes mort</h2><p>Vous vous réveillez au coin du feu de Brumeval.</p><p>${lost ? `Vous avez laissé <b style="color:var(--gold2)">${fmt(lost)} or</b> sur les lieux de votre mort. Retournez-y pour les récupérer… si vous ne mourez pas avant.` : ''}</p><p class="hint">Les ennemis du Val sont revenus.</p>`, [['Se relever', () => villageEnter('brumeval')]]);
  }
}
function gainXp(n) {
  if (S.lvl >= LEVEL_CAP) return;
  S.xp += n;
  while (S.lvl < LEVEL_CAP && S.xp >= xpNeed(S.lvl)) {
    S.xp -= xpNeed(S.lvl); S.lvl++; S.pts++;
    calcStats(); S.hp = P.hpMax; sfx('levelup');
    toast(`Niveau ${S.lvl} !`, true);
    const nw = [CLASSES[S.cls].lmb, CLASSES[S.cls].rmb, ...CLASSES[S.cls].skills].filter(k => SKILLS[k].lvl === S.lvl);
    nw.forEach(k => toast(`Nouvelle technique : <b>${SKILLS[k].name}</b>`));
    if (S.lvl === 5) chron(`Au fil des combats, ${S.name} devint un ${CLASSES[S.cls].name.toLowerCase()} redouté du Val.`, 'lvl', true);
    if (S.lvl >= LEVEL_CAP) { S.xp = 0; toast('Le sceau de la Tour de Malkar faiblit…', true); chron(`${S.name} atteignit enfin la force nécessaire pour briser le sceau de la tour.`, 'lvl', true); }
  }
  qLevel(); checkAch(); updHud();
}

// ------------------------------------------------------------------ barre de sorts
function heroSkills() { const c = CLASSES[S.cls]; return [c.lmb, c.rmb, ...c.skills]; }
function buildHotbar() {
  const keys = ['CG', 'CD', '1', '2', '3', '4', '5', '6'];
  const hb = $('#hotbar'); hb.innerHTML = '';
  heroSkills().forEach((k, i) => {
    const sk = SKILLS[k], d = document.createElement('div'); d.className = 'slot' + (i === 2 ? ' gap' : ''); d.dataset.k = k;
    d.innerHTML = `<div class="ic" style="${iconCss(k)}"></div><div class="cd"></div><div class="cdt"></div><span class="key">${keys[i]}</span>${sk.cost ? `<span class="cost">${sk.cost}</span>` : ''}`;
    d.onmousemove = e => tipAt(e, `<div class="tn" style="color:var(--gold2)">${sk.name}</div><div class="tb">${keys[i] === 'CG' ? 'Clic gauche' : keys[i] === 'CD' ? 'Clic droit' : 'Touche ' + keys[i]}${sk.cost ? ' · ' + sk.cost + ' ' + CLASSES[S.cls].resName : ''}${sk.cd ? ' · recharge ' + sk.cd + ' s' : ''} · niveau ${sk.lvl}</div><div style="margin-top:4px">${sk.desc}</div>`);
    d.onmouseleave = tipOff; hb.appendChild(d);
  });
  const fl = document.createElement('div'); fl.className = 'slot gap'; fl.dataset.k = 'flask';
  fl.innerHTML = `<div class="ic" style="${iconCss('potion')}"></div><div class="cd"></div><div class="cdt" id="flaskN"></div><span class="key">R</span>`;
  fl.onmousemove = e => tipAt(e, '<div class="tn" style="color:#ff8a7a">Fiole de soin</div><div>Rend 45 % des PV. Vous ralentit pendant que vous buvez. Rechargée à l\'auberge.</div>'); fl.onmouseleave = tipOff;
  const ro = document.createElement('div'); ro.className = 'slot'; ro.dataset.k = 'roll';
  ro.innerHTML = `<div class="ic" style="${iconCss('roll')}"></div><span class="key">Esp</span><span class="cost" style="color:#9ad86b">${P.uniq.has('ombre') ? 15 : 25}</span>`;
  ro.onmousemove = e => tipAt(e, '<div class="tn" style="color:var(--gold2)">Roulade</div><div>Invulnérable pendant la roulade. Coûte de l\'endurance.</div>'); ro.onmouseleave = tipOff;
  hb.append(fl, ro);
  AR.slots = [...hb.children];
}
function updCombatHud() {
  const H = HERO, st = P;
  const hp = clamp(H.hp / st.hpMax, 0, 1); H.lagHp = H.lagHp > hp ? Math.max(hp, H.lagHp - .5 * (1 / 60)) : hp;
  $('#hpBar').style.width = hp * 100 + '%'; $('#hpLag').style.width = H.lagHp * 100 + '%';
  $('#shBar').style.width = clamp(H.shield / st.hpMax, 0, 1) * 100 + '%';
  $('#hpTxt').textContent = `${Math.ceil(H.hp)} / ${st.hpMax}`;
  const c = CLASSES[S.cls], rmax = c.res === 'mana' ? st.resMax : 100;
  $('#rsBar').style.width = clamp(H.res / rmax, 0, 1) * 100 + '%'; $('#rsBar').style.background = c.resCol;
  $('#rsTxt').textContent = `${c.resName} ${Math.floor(H.res)} / ${rmax}`;
  $('#stBar').style.width = clamp(H.stam / st.stamMax, 0, 1) * 100 + '%';
  for (const s of AR.slots) {
    const k = s.dataset.k;
    if (k === 'flask') { $('#flaskN').textContent = S.flasks; s.classList.toggle('nores', S.flasks <= 0); continue; }
    if (k === 'roll') { s.classList.toggle('nores', H.stam < (st.uniq.has('ombre') ? 15 : 25)); continue; }
    const sk = SKILLS[k]; s.classList.toggle('locked', S.lvl < sk.lvl);
    s.classList.toggle('nores', sk.cost > H.res && !(k === 'a_aimed'));
    const cd = H.cds[k] || 0, full = sk.cd * (1 - st.cdr);
    s.querySelector('.cd').style.setProperty('--a', (cd > 0 ? cd / full * 360 : 0) + 'deg');
    s.querySelector('.cdt').textContent = cd > 0 ? (cd < 1.5 ? cd.toFixed(1) : Math.ceil(cd)) : S.lvl < sk.lvl ? 'niv ' + sk.lvl : '';
  }
  // boss
  if (AR.boss) { const b = AR.boss, r = b.hp / b.hpMax; b.lag = b.lag > r ? Math.max(r, b.lag - .25 / 60) : r; $('#bossHp').style.width = r * 100 + '%'; $('#bossLag').style.width = b.lag * 100 + '%'; $('#bossPo').style.width = clamp(b.poise / b.F.poise, 0, 1) * 100 + '%'; }
  const bf = []; const B = H.buffs;
  if (B.cry > 0) bf.push('Cri de guerre ' + B.cry.toFixed(0) + ' s'); if (H.shield > 0) bf.push('Barrière ' + Math.ceil(H.shield)); if (B.storm > 0) bf.push('Tempête ' + B.storm.toFixed(0) + ' s');
  if (H.stam <= 0) bf.push('<span style="color:#ff8a7a">Épuisé</span>');
  $('#buffs').innerHTML = bf.map(x => `<div>${x}</div>`).join('');
}

// ------------------------------------------------------------------ outils de combat
function inArc(ox, oy, fx, fy, tx, ty, range, arc, tr = 0) { const dx = tx - ox, dy = ty - oy, d = Math.hypot(dx, dy); if (d > range + tr) return false; if (arc >= 360 || d < .35) return true; return Math.acos(clamp((dx * fx + dy * fy) / d, -1, 1)) <= arc / 2 * Math.PI / 180; }
function norm(x, y) { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; }
function keepIn(o, r = RA) {
  const d = Math.hypot(o.x, o.y); if (d > r - o.r) { o.x *= (r - o.r) / d; o.y *= (r - o.r) / d; }
  for (const b of AR.decor) if (b.r) { const dx = o.x - b.u, dy = o.y - b.v, dd = Math.hypot(dx, dy), m = b.r + o.r; if (dd < m && dd > 0) { o.x = b.u + dx / dd * m; o.y = b.v + dy / dd * m; } }
}
function addFx(o) { o.t = 0; AR.fx.push(o); return o; }
function num(x, y, txt, col, big) { AR.nums.push({ x, y, z: 0, txt, col, big, t: 0, dx: rnd(-.3, .3) }); }
function shake(a) { if (!REDUCED) AR.shake = Math.max(AR.shake, a); }
function hitstop(s) { AR.stop = Math.max(AR.stop, s); }
function sparks(x, y, col, n = 8, z = -26) { for (let i = 0; i < n; i++) AR.parts.push({ x, y, z, vx: rnd(-90, 90), vy: rnd(-140, -30), col, t: 0, l: rnd(.25, .5), s: rnd(1.5, 3) }); }
function spendRes(n) { if (HERO.res < n) return false; HERO.res -= n; return true; }
function useStam(n) { if (HERO.stam <= 0) return false; HERO.stam -= n; HERO.stamDelay = .75; return true; }
function cdOf(k) { return SKILLS[k].cd * (1 - P.cdr) * (k === 'm_frost' && P.uniq.has('hiver') ? .5 : 1); }

// dégâts du héros vers un ennemi
function heroHit(f, mult, o = {}) {
  if (f.dead) return 0;
  const st = P, H = HERO;
  let dmg = rnd(st.wmin, st.wmax) * st.power * st.dmgMul * mult;
  if (H.buffs.cry > 0) dmg *= 1.25;
  if (f.vuln > 0) dmg *= 1.3; if (f.mark > 0) dmg *= 1.35;
  if (f.stun > 0 && f.parried) { dmg *= 1.6; f.parried = 0; o.crit = true; }
  let crit = o.crit || Math.random() * 100 < st.crit + (o.critBonus || 0);
  if (crit) dmg *= st.critd / 100;
  // bouclier des squelettes : de face, hors attaque
  if (f.F.shield && !o.magic && !o.pierce && f.state !== 'wind' && f.state !== 'swing' && f.stun <= 0 && f.frozen <= 0) {
    const [dx, dy] = norm(H.x - f.x, H.y - f.y);
    if (dx * f.fx + dy * f.fy > .45) { dmg *= 1 - f.F.shield; sfx('block', .7); sparks(f.x, f.y, '#ffe9a0', 6); num(f.x, f.y, 'Bloqué', '#c9c9c9'); o.blocked = true; }
  }
  dmg = Math.max(1, Math.round(dmg));
  f.hp -= dmg; f.flash = .12; f.lastHit = AR.t; H.lastRage = AR.t;
  num(f.x, f.y, (crit ? dmg + ' !' : dmg), crit ? '#ffd34a' : o.magic ? '#a9c8ff' : '#fff', crit);
  if (crit) { addFx({ k: 'old', key: 'crit', x: f.x, y: f.y, z: -30, fps: 24, n: 10, s: .7 }); hitstop(.07); shake(5); }
  else if (!o.dot) hitstop(.035);
  if (!o.dot && !o.blocked) sparks(f.x, f.y, o.magic ? '#a9d4ff' : '#c83a2a', 6);
  // posture
  if (!o.dot && !o.blocked) { f.poise += o.poise ?? 12; f.poiseT = 2; if (f.poise >= f.F.poise) { f.poise = 0; staggerFoe(f, o.stun || .85); } }
  if (o.stun && !f.F.boss) f.stun = Math.max(f.stun, o.stun);
  if (o.kb && !f.F.boss) { const [dx, dy] = norm(f.x - H.x, f.y - H.y); f.shove.x += dx * o.kb * 7; f.shove.y += dy * o.kb * 7; }
  // ressources et effets d'objets
  if (st.leech && !o.dot) H.hp = Math.min(st.hpMax, H.hp + dmg * st.leech);
  if (st.uniq.has('croc') && crit) { f.dots.push({ k: 'bleed', t: 4, dps: dmg * .15 }); H.hp = Math.min(st.hpMax, H.hp + st.hpMax * .03); }
  if (st.uniq.has('flamme') && !o.dot && Math.random() < .5) addDot(f, 'burn', 3, .4);
  if (f.mark > 0 && !o.dot) H.res = Math.min(100, H.res + 10);
  if (f.hp <= 0) killFoe(f);
  return dmg;
}
function addDot(f, k, t, mult) { const d = rnd(P.wmin, P.wmax) * P.power * P.dmgMul * mult / t; const ex = f.dots.find(x => x.k === k); if (ex) { ex.t = t; ex.dps = Math.max(ex.dps, d); } else f.dots.push({ k, t, dps: d, tick: 0 }); }
function staggerFoe(f, t) { if (f.F.boss) t *= .6; f.state = 'stag'; f.st = 0; f.stagT = t; f.atk = null; sfx('armor', .6); }
function killFoe(f) {
  f.dead = true; f.deadT = 0; f.state = 'dead'; f.atk = null; AR.killed.push(f);
  sfx('death', .8); sfx(f.F.sfx === 'skel' ? 'skel' : f.F.sfx === 'gob' ? 'gob' : 'zombie', .5);
  addFx({ k: 'fx2', key: 'fx_smoke', x: f.x, y: f.y, z: -20, fps: 20, s: f.F.scale || 1, alpha: .7 });
  if (CLASSES[S.cls].res === 'rage') HERO.res = Math.min(100, HERO.res + 10);
  if (f === AR.boss) { shake(14); hitstop(.25); AR.slowT = 1.2; for (const m of AR.foes) if (!m.dead && m.minion) { m.hp = 0; killFoe(m); } }
  if (AR.foes.every(x => x.dead)) endBattle(true);
}
// dégâts d'un ennemi vers le héros
function hurtHero(raw, src, o = {}) {
  const H = HERO, st = P; if (H.dead || AR.end) return;
  if (H.inv > 0 || (H.act && H.act.iframe && H.act.t > H.act.iframe[0] && H.act.t < H.act.iframe[1])) { if (!o.quiet) num(H.x, H.y, 'Esquive', '#9ad86b'); return; }
  let dmg = raw;
  const lv = src ? src.lvl : AR.lvl;
  dmg *= o.magic ? (1 - st.magicRes / 100) * (1 - armorCut(st.armor, lv) * .5) : 1 - armorCut(st.armor, lv);
  dmg *= 1 - st.reduce;
  // garde du guerrier
  if (H.guard && src && !o.unblock) {
    const [dx, dy] = norm(src.x - H.x, src.y - H.y);
    if (dx * H.fx + dy * H.fy > .3) {
      if (AR.t - H.guardT < .2 && !src.F.boss) { // parade
        sfx('block', 1, 1.2); sfx('crit', .6); num(H.x, H.y, 'Parade !', '#f7dc95', true); addFx({ k: 'old', key: 'blockflash', x: H.x + dx * .4, y: H.y + dy * .4, z: -30, fps: 22, n: 5, s: 1.4 });
        src.stun = 1.4; src.parried = 1; src.state = 'stag'; src.st = 0; src.stagT = 1.4; src.atk = null; hitstop(.12); shake(6); H.res = Math.min(100, H.res + 15); return;
      }
      if (AR.t - H.guardT < .2 && src.F.boss) { dmg *= .1; num(H.x, H.y, 'Parade', '#f7dc95'); src.poise += 40; }
      const blocked = dmg * .75; dmg -= blocked;
      H.stam -= blocked * 1.4 + 6; H.stamDelay = .9; sfx('block', .8); addFx({ k: 'old', key: 'blockflash', x: H.x + dx * .4, y: H.y + dy * .4, z: -30, fps: 22, n: 5 });
      if (H.res !== undefined) H.res = Math.min(100, H.res + 4);
      if (H.stam <= 0) { H.stam = 0; H.guard = false; staggerHero(1.1, 'hurt'); num(H.x, H.y, 'Garde brisée', '#ff8a7a', true); dmg += blocked * .5; }
      else { const [px, py] = norm(H.x - src.x, H.y - src.y); H.x += px * .2; H.y += py * .2; }
    }
  }
  // barrière
  if (H.shield > 0) { const a = Math.min(H.shield, dmg); H.shield -= a; dmg -= a; if (a > 0) sparks(H.x, H.y, '#9fd3ff', 5); }
  dmg = Math.round(dmg);
  if (dmg <= 0) return;
  H.hp -= dmg; H.hitT = .25; H.inv = .3; if (dmg > 0) AR.hurt = 1;
  num(H.x, H.y, '-' + dmg, '#ff5a4a', dmg > st.hpMax * .2);
  sfx('phurt', .8); sfx(src && src.F.sfx === 'armor' ? 'armor' : 'flesh', .6); shake(o.heavy ? 9 : 5); hitstop(o.heavy ? .09 : .05);
  sparks(H.x, H.y, '#b5281c', 9);
  if (CLASSES[S.cls].res === 'rage') H.res = Math.min(100, H.res + 5);
  if (st.uniq.has('cuirasse') && src && !o.magic && !o.ranged) { src.hp -= Math.round(dmg * .3); src.flash = .1; if (src.hp <= 0) killFoe(src); }
  if (H.hp <= 0) { H.hp = 0; H.dead = true; H.act = null; H.deadT = 0; endBattle(false); return; }
  if (!(H.act && H.act.hyper)) staggerHero(o.heavy ? .8 : .24, 'hurt', o.heavy && src ? norm(H.x - src.x, H.y - src.y) : null);
}
function staggerHero(t, anim, push) { const H = HERO; H.act = null; H.guard = false; H.stag = t; H.stagMax = t; H.stagAnim = anim; if (push) { H.push = { x: push[0] * 6, y: push[1] * 6, t: .2 }; } }

// ------------------------------------------------------------------ actions du héros
// act : { k, dur, t, anim, hits:[[temps, fonction]], move (multiplicateur), face, iframe:[a,b], hyper, cancel (après ce temps, la roulade annule) }
function doAct(a) { const H = HERO; a.t = 0; a.fired = 0; H.act = a; if (a.face !== false) { H.fx = H.ax; H.fy = H.ay; } return a; }
function meleeSweep(range, arc, mult, o = {}) {
  const H = HERO; let n = 0;
  for (const f of AR.foes) if (!f.dead && inArc(H.x, H.y, H.fx, H.fy, f.x, f.y, range, arc, f.r)) { heroHit(f, mult, o); n++; }
  return n;
}
function heroProj(o) { const H = HERO; AR.proj.push({ x: H.x + H.fx * .4, y: H.y + H.fy * .4, z: -30, vx: H.fx * o.spd, vy: H.fy * o.spd, life: o.life || 1.2, from: 'hero', hit: new Set(), ...o }); }
function aimPoint(max) { const H = HERO, d = Math.min(max, Math.hypot(MOUSEW.x - H.x, MOUSEW.y - H.y)); const p = { x: H.x + H.ax * d, y: H.y + H.ay * d }; const r = Math.hypot(p.x, p.y); if (r > RA - .4) { p.x *= (RA - .4) / r; p.y *= (RA - .4) / r; } return p; }
function nearestFoe(x, y, max = 99, excl) { let b = null, bd = max; for (const f of AR.foes) { if (f.dead || (excl && excl.has(f))) continue; const d = Math.hypot(f.x - x, f.y - y); if (d < bd) { bd = d; b = f; } } return b; }

function trySkill(k) {
  const H = HERO, sk = SKILLS[k], st = P; if (!sk || H.dead || AR.end) return false;
  if (S.lvl < sk.lvl) return false;
  if ((H.cds[k] || 0) > 0) return false;
  if (H.stag > 0) return false;
  if (H.act && !(H.act.cancel != null && H.act.t >= H.act.cancel) && !(k === 'm_blink' && H.act.k !== 'roll')) return false;
  if (sk.stam && H.stam <= 0) { num(H.x, H.y, 'Épuisé', '#ff8a7a'); return false; }
  if (sk.cost && H.res < sk.cost && k !== 'a_aimed') { num(H.x, H.y, CLASSES[S.cls].resName + ' insuffisante', '#9cc7ff'); return false; }
  const ok = SKILL_FN[k](H, st);
  if (ok === false) return false;
  if (sk.cost && k !== 'a_aimed') H.res -= sk.cost;
  if (sk.cd && k !== 'a_aimed') H.cds[k] = cdOf(k);
  const slot = AR.slots?.find(s => s.dataset.k === k); if (slot) { slot.classList.add('flash'); setTimeout(() => slot.classList.remove('flash'), 150); }
  return true;
}
const WAN = { warrior: ['atk1', 'atk2', 'atk3'], mage: ['atk1', 'atk2', 'atk3'], archer: ['atk1', 'atk2', 'atk1'] };
const SKILL_FN = {
  // ---------- guerrier
  w_basic(H) {
    const step = H.comboT > 0 || (H.act && H.act.k === 'w_basic') ? (H.combo + 1) % 3 : 0; H.combo = step; H.comboT = 0;
    const cost = step === 2 ? 16 : 11; if (!useStam(cost)) return false;
    const D = [[.44, .2], [.44, .2], [.62, .33]][step];
    sfx('swing', .8, step === 2 ? .85 : 1);
    doAct({ k: 'w_basic', anim: ['atk1', 'atk2', 'atk3'][step], dur: D[0], move: .25, cancel: D[1] + .08, lunge: .35,
      hits: [[D[1], () => { const n = meleeSweep(step === 2 ? 1.95 : 1.75, step === 2 ? 170 : 130, [1, 1.05, 1.5][step], { poise: [14, 14, 40][step], kb: step === 2 ? .8 : 0 }); if (n) { H.res = Math.min(100, H.res + 8 + (n - 1) * 3); sfx('flesh', .7); } }]],
      end: () => { H.comboT = .45; } });
  },
  w_guard() { return false; }, // géré par le clic droit maintenu
  w_brutal(H) {
    if (!useStam(14)) return false; sfx('whoosh', 1, .8);
    doAct({ k: 'w_brutal', anim: 'atk3', dur: .8, move: .1, cancel: .55, lunge: .5,
      hits: [[.46, () => { if (meleeSweep(1.95, 100, 2.4, { poise: 90, stun: 1 })) { sfx('crit', .8); shake(8); } addFx({ k: 'fx2', key: 'fx_sparks', x: H.x + H.fx * 1.2, y: H.y + H.fy * 1.2, z: -10, fps: 24, s: 1.1 }); }]] });
  },
  w_whirl(H) {
    if (!useStam(18)) return false; sfx('whoosh', 1, 1.1);
    doAct({ k: 'w_whirl', anim: 'spec', dur: .75, move: .55, face: false, cancel: .62,
      hits: [[.22, () => { meleeSweep(2.25, 360, .8, { poise: 25, kb: .9 }); addFx({ k: 'swirl', x: H.x, y: H.y, r: 2.2, dur: .25 }); sfx('swing', .8); }], [.5, () => { meleeSweep(2.25, 360, .8, { poise: 25, kb: 1.2 }); addFx({ k: 'swirl', x: H.x, y: H.y, r: 2.2, dur: .25 }); sfx('swing', .8, 1.2); }]] });
  },
  w_charge(H) {
    const p = aimPoint(6), d = Math.hypot(p.x - H.x, p.y - H.y); if (d < 1) return false;
    sfx('whoosh', 1, .7); const hitSet = new Set();
    doAct({ k: 'w_charge', anim: 'run', animFps: 26, dur: Math.max(.2, d / 16), hyper: true, iframe: [0, 9], dash: { vx: H.ax * 16, vy: H.ay * 16 },
      tick: () => { for (const f of AR.foes) if (!f.dead && !hitSet.has(f) && Math.hypot(f.x - H.x, f.y - H.y) < f.r + .7) { hitSet.add(f); heroHit(f, 1.3, { poise: 60, stun: 1.2 }); shake(7); sfx('armor', 1); H.act.t = H.act.dur; } },
      start: () => addFx({ k: 'fx2', key: 'fx_dash', x: H.x, y: H.y, z: -18, fps: 30, rot: Math.atan2(isoY(H.ax, H.ay), isoX(H.ax, H.ay)), s: .9 }) });
  },
  w_cry(H) { H.res = Math.min(100, H.res + 40); H.buffs.cry = 8; sfx('buff'); addFx({ k: 'fx2', key: 'fx_pillar', x: H.x, y: H.y, z: 0, fps: 22, s: 1.3, anchor: 1, tint: '#ff6a3a', add: 1 }); doAct({ k: 'w_cry', anim: 'spec', dur: .5, move: 0, face: false }); shake(4); },
  w_sunder(H) {
    if (!useStam(14)) return false; sfx('whoosh', 1, .9);
    doAct({ k: 'w_sunder', anim: 'atk2', dur: .62, move: .15, cancel: .45, lunge: .4,
      hits: [[.32, () => { for (const f of AR.foes) if (!f.dead && inArc(H.x, H.y, H.fx, H.fy, f.x, f.y, 1.85, 100, f.r)) { heroHit(f, 1.6, { pierce: 1, poise: 40 }); f.vuln = 8; num(f.x, f.y - .4, 'Armure brisée', '#ffb070'); } sfx('crit', .7); }]] });
  },
  w_wrath(H) {
    const p = aimPoint(5); sfx('whoosh', 1, .6);
    doAct({ k: 'w_wrath', anim: 'atk3', dur: .9, move: 0, hyper: true, iframe: [0, .55], dash: { vx: (p.x - H.x) / .45, vy: (p.y - H.y) / .45, until: .45 }, jump: .45,
      hits: [[.5, () => { for (const f of AR.foes) if (!f.dead && Math.hypot(f.x - H.x, f.y - H.y) < 2.8 + f.r) heroHit(f, 4, { poise: 150, stun: 1.5, kb: 1 }); addFx({ k: 'fx2', key: 'fx_aoe', x: H.x, y: H.y, z: 0, fps: 24, s: 1.5, anchor: 1, tint: '#ff7a2a', add: 1 }); shake(16); hitstop(.12); sfx('boom', 1, .8); }]] });
  },
  // ---------- mage
  m_basic(H) {
    if (!useStam(8)) return false;
    doAct({ k: 'm_basic', anim: 'atk1', dur: .46, move: .5, cancel: .3, hits: [[.24, () => { heroProj({ kind: 'arcane', spd: 13, mult: 1, poise: 9, r: .3, magic: 1, onHit: () => { H.res = Math.min(P.resMax, H.res + 3); } }); sfx('bolt', .6); }]] });
  },
  m_blink(H) {
    const p = aimPoint(3.5); const o = { x: p.x, y: p.y, r: H.r }; keepIn(o);
    addFx({ k: 'fx2', key: 'fx_smoke', x: H.x, y: H.y, z: -20, fps: 26, tint: '#7aa8ff', alpha: .8 });
    H.x = o.x; H.y = o.y; H.inv = .25; sfx('rune', .8);
    addFx({ k: 'fx2', key: 'fx_smoke', x: H.x, y: H.y, z: -20, fps: 26, tint: '#7aa8ff', alpha: .8 });
    H.act = null;
  },
  m_fireball(H) {
    doAct({ k: 'm_fireball', anim: 'atk3', dur: .62, move: .3, cancel: .45, hits: [[.38, () => { sfx('fire', .8); heroProj({ kind: 'fire', spd: 10, mult: 0, r: .35, magic: 1, life: 1.4, boom: { r: 1.7, mult: 2.2, poise: 35, burn: .3 } }); }]] });
  },
  m_frost(H) {
    doAct({ k: 'm_frost', anim: 'spec', dur: .55, move: 0, face: false, hits: [[.3, () => {
      sfx('ice', 1); addFx({ k: 'fx2', key: 'fx_aoe', x: H.x, y: H.y, z: 0, fps: 26, s: 1.5, anchor: 1, tint: '#8fd8ff', add: 1 });
      for (const f of AR.foes) if (!f.dead && Math.hypot(f.x - H.x, f.y - H.y) < 2.7 + f.r) { heroHit(f, 1.2, { magic: 1, poise: 20 }); if (f.F.boss) f.slow = 2.5; else { f.frozen = 2.5; f.atk = null; f.state = 'chase'; } sfx('icehit', .5); }
    }]] });
  },
  m_barrier(H) { H.shield = P.hpMax * .35; H.shieldT = 8; sfx('bless'); addFx({ k: 'old', key: 'sigil', x: H.x, y: H.y, z: -6, fps: 12, n: 8, s: 1.2 }); },
  m_chain(H) {
    const p = aimPoint(9), t0 = nearestFoe(p.x, p.y, 3.5) || nearestFoe(H.x, H.y, 8); if (!t0) { num(H.x, H.y, 'Aucune cible', '#9cc7ff'); return false; }
    doAct({ k: 'm_chain', anim: 'atk2', dur: .5, move: .2, cancel: .35, hits: [[.26, () => {
      sfx('zap', 1); const hit = new Set(); let cur = t0, from = { x: H.x, y: H.y }, m = 1.6; const pts = [[H.x, H.y]];
      for (let i = 0; i < 5 && cur; i++) { hit.add(cur); pts.push([cur.x, cur.y]); heroHit(cur, m, { magic: 1, poise: 18 }); addFx({ k: 'fx2', key: 'fx_pillar', x: cur.x, y: cur.y, z: 0, fps: 30, s: .7, anchor: 1, tint: '#b8d8ff', add: 1 }); from = cur; m *= .85; cur = nearestFoe(from.x, from.y, 4, hit); }
      addFx({ k: 'bolt', pts, dur: .25 });
    }]] });
  },
  m_meteor(H) {
    const p = aimPoint(9);
    doAct({ k: 'm_meteor', anim: 'spec', dur: .6, move: 0, hits: [[.35, () => { sfx('fire', 1, .8); AR.zones.push({ from: 'hero', x: p.x, y: p.y, r: 2.2, t: 0, wind: 1, kind: 'meteor', mult: 4.2 }); }]] });
  },
  m_storm(H) { H.buffs.storm = 5; H.stormT = 0; sfx('zap', 1, .8); doAct({ k: 'm_storm', anim: 'spec', dur: .5, move: 0, face: false }); },
  // ---------- archer
  a_basic(H, st) {
    if (!useStam(7)) return false;
    doAct({ k: 'a_basic', anim: 'atk1', dur: .42, move: .45, cancel: .3, hits: [[.25, () => {
      sfx('bow', .7); H.arrows++;
      const split = st.uniq.has('vent') && H.arrows % 4 === 0;
      for (const da of split ? [-.18, 0, .18] : [0]) { const c = Math.cos(da), s = Math.sin(da); heroProj({ kind: 'arrow', spd: 17, mult: 1, poise: 8, r: .25, vx: (H.fx * c - H.fy * s) * 17, vy: (H.fx * s + H.fy * c) * 17, onHit: () => { H.res = Math.min(100, H.res + 5); } }); }
    }]] });
  },
  a_aimed() { return false; }, // clic droit maintenu
  a_volley(H) {
    doAct({ k: 'a_volley', anim: 'atk2', dur: .55, move: .2, cancel: .4, hits: [[.3, () => { sfx('bow', 1, .9); for (let i = -2; i <= 2; i++) { const a = i * .17, c = Math.cos(a), s = Math.sin(a); heroProj({ kind: 'arrow', spd: 16, mult: .9, poise: 10, r: .25, vx: (H.fx * c - H.fy * s) * 16, vy: (H.fx * s + H.fy * c) * 16 }); } }]] });
  },
  a_poison(H) {
    doAct({ k: 'a_poison', anim: 'atk1', dur: .45, move: .3, cancel: .32, hits: [[.25, () => { sfx('bow', .8); heroProj({ kind: 'arrow', poison: 1, spd: 17, mult: .6, poise: 8, r: .25, onHit: f => { addDot(f, 'poison', 6, 2.4); f.slow = Math.max(f.slow, 6); } }); }]] });
  },
  a_leap(H) {
    const [bx, by] = norm(-H.ax, -H.ay); sfx('whoosh', .8, 1.3);
    doAct({ k: 'a_leap', anim: 'roll', dur: .4, iframe: [0, .4], face: false, dash: { vx: bx * 10, vy: by * 10 }, jump: .4 });
  },
  a_trap(H) {
    const p = aimPoint(4.5); AR.traps.push({ x: p.x, y: p.y, t: 0, armed: .5 }); sfx('equip', .8);
    doAct({ k: 'a_trap', anim: 'spec', dur: .4, move: 0 });
  },
  a_mark(H) {
    const p = aimPoint(10), f = nearestFoe(p.x, p.y, 3) || nearestFoe(H.x, H.y, 10); if (!f) { num(H.x, H.y, 'Aucune cible', '#9cc7ff'); return false; }
    f.mark = 10; sfx('debuff', .8); addFx({ k: 'old', key: 'sigil', x: f.x, y: f.y, z: -4, fps: 14, n: 8, s: .9 });
  },
  a_rain(H) {
    const p = aimPoint(9);
    doAct({ k: 'a_rain', anim: 'atk2', dur: .5, move: 0, hits: [[.28, () => { sfx('bow', 1, .8); AR.zones.push({ from: 'hero', x: p.x, y: p.y, r: 2.5, t: 0, wind: 0, kind: 'rain', life: 4, tick: 0 }); }]] });
  },
};

// ------------------------------------------------------------------ mise à jour du héros
function heroUpdate(dt) {
  const H = HERO, st = P, c = CLASSES[S.cls]; H.t += dt;
  if (H.dead) { H.deadT += dt; return; }
  // visée : de la poitrine du héros vers la souris (à l'écran), convertie en direction du sol
  const hs = worldToScreen(H.x, H.y); const sx = MOUSE.x - hs.x, sy = MOUSE.y - (hs.y - 26 * AR.Z);
  const du = (sx / HW + sy / HH) / 2, dv = (sy / HH - sx / HW) / 2; [H.ax, H.ay] = norm(du, dv);
  // ressources
  H.stamDelay -= dt; if (H.stamDelay <= 0 && !(H.act && H.act.k === 'roll')) H.stam = Math.min(st.stamMax, H.stam + (H.guard ? 16 : 42) * dt);
  if (c.res === 'mana') H.res = Math.min(st.resMax, H.res + st.resMax * .022 * st.resgen * dt);
  else if (c.res === 'focus') H.res = Math.min(100, H.res + 6 * st.resgen * dt);
  else { H.rageIdle = (H.rageIdle || 0) + dt; }
  if (st.regen) H.hp = Math.min(st.hpMax, H.hp + st.regen * dt);
  for (const k in H.cds) if (H.cds[k] > 0) H.cds[k] -= dt;
  for (const k in H.buffs) H.buffs[k] -= dt;
  if (H.shieldT > 0) { H.shieldT -= dt; if (H.shieldT <= 0) H.shield = 0; }
  H.inv -= dt; H.hitT -= dt; H.comboT -= dt;
  // tempête arcanique
  if (H.buffs.storm > 0) { H.stormT -= dt; if (H.stormT <= 0) { H.stormT = .5; const f = nearestFoe(H.x + rnd(-2, 2), H.y + rnd(-2, 2), 6); if (f) { heroHit(f, 1, { magic: 1, poise: 12 }); addFx({ k: 'fx2', key: 'fx_pillar', x: f.x, y: f.y, z: 0, fps: 30, s: .8, anchor: 1, tint: '#c8b0ff', add: 1 }); sfx('zap', .5); } } }
  // poussée (coup lourd)
  if (H.push && H.push.t > 0) { H.push.t -= dt; H.x += H.push.x * dt; H.y += H.push.y * dt; keepIn(H); }
  if (H.stag > 0) { H.stag -= dt; const light = H.stagMax < .5 && H.stagMax - H.stag > .1; if (!(light && PRESS.Space && H.stam > 0)) return; H.stag = 0; }
  // entrées
  let mx = 0, my = 0; // direction à l'écran
  if (KEY.KeyW || KEY.KeyZ || KEY.ArrowUp) my--; if (KEY.KeyS || KEY.ArrowDown) my++;
  if (KEY.KeyA || KEY.KeyQ || KEY.ArrowLeft) mx--; if (KEY.KeyD || KEY.ArrowRight) mx++;
  let wu = 0, wv = 0; if (mx || my) { [wu, wv] = norm(mx / HW * 16 + my, my - mx / HW * 16); }
  // roulade
  if (PRESS.Space) {
    const cost = st.uniq.has('ombre') ? 15 : 25;
    const canCancel = !H.act || (H.act.cancel != null && H.act.t >= H.act.cancel) || H.act.k === 'drink' && H.act.t > .65;
    if (canCancel && H.stam > 0 && !(H.act && H.act.k === 'roll')) {
      const [rx, ry] = wu || wv ? [wu, wv] : [H.ax, H.ay]; H.stam -= cost; H.stamDelay = .8; H.guard = false;
      const long = st.uniq.has('ombre') ? 1.15 : 1;
      doAct({ k: 'roll', anim: 'roll', dur: .5 * long, iframe: [.04, .38 * long], face: false, dash: { vx: rx * 7.4, vy: ry * 7.4 } });
      H.fx = rx; H.fy = ry; sfx('whoosh', .5, 1.4); addFx({ k: 'old', key: 'dust', x: H.x, y: H.y, z: -6, fps: 16, n: 5, s: 1.2 });
    }
  }
  // fiole
  if (PRESS.KeyR && !H.act) {
    if (S.flasks <= 0) num(H.x, H.y, 'Plus de fiole', '#ff8a7a');
    else { S.flasks--; sfx('drink'); doAct({ k: 'drink', anim: 'idle', dur: 1, move: .3, face: false, hits: [[.65, () => { const h = P.hpMax * (.45 + (S.flaskPow || 0)); H.hp = Math.min(P.hpMax, H.hp + h); num(H.x, H.y, '+' + Math.round(h), '#7dff8a', true); addFx({ k: 'fx2', key: 'fx_level', x: H.x, y: H.y, z: 0, fps: 24, anchor: 1, tint: '#ff6a5a', add: 1, s: .9 }); }]] }); }
  }
  // garde / tir visé (clic droit maintenu)
  if (c.rmb === 'w_guard') {
    const want = MOUSE.r && !H.act && H.stam > 0;
    if (want && !H.guard) { H.guard = true; H.guardT = AR.t; H.fx = H.ax; H.fy = H.ay; }
    if (!want) H.guard = false;
    if (H.guard) { H.fx = H.ax; H.fy = H.ay; }
  }
  if (c.rmb === 'a_aimed') {
    if (MOUSE.r && !H.act && !H.aiming && (H.cds.a_aimed || 0) <= 0 && H.res >= 25) { H.aiming = true; H.charge = 0; sfx('equip', .4, 1.5); }
    if (H.aiming) { H.charge = Math.min(1.2, H.charge + dt); H.fx = H.ax; H.fy = H.ay; if (!MOUSE.r || H.act) { H.aiming = false; if (!H.act) { const ch = H.charge / 1.2; H.res -= 25; H.cds.a_aimed = cdOf('a_aimed'); sfx('bow', 1, .75); doAct({ k: 'a_aimed', anim: 'atk2', dur: .35, move: .3, cancel: .2, hits: [[.05, () => heroProj({ kind: 'arrow', big: 1, spd: 22, mult: 1.2 + 2 * ch, poise: 25 + 40 * ch, r: .3, pierce: 1, crit: ch >= 1, life: 1.4 })]] }); } } }
  } else if (c.rmb !== 'w_guard' && PRESSM.r) trySkill(c.rmb);
  // attaque de base (maintenue) et techniques
  if (MOUSE.l && !H.guard && !H.aiming) trySkill(c.lmb);
  for (let i = 0; i < 6; i++) if (PRESS['Digit' + (i + 1)]) trySkill(c.skills[i]);
  // action en cours
  const A = H.act;
  if (A) {
    const t0 = A.t; A.t += dt;
    if (A.start && !A.started) { A.started = 1; A.start(); }
    if (A.dash && (!A.dash.until || A.t <= A.dash.until)) { H.x += A.dash.vx * dt; H.y += A.dash.vy * dt; keepIn(H); }
    if (A.lunge && t0 < (A.hits?.[0]?.[0] ?? 0) && A.t >= (A.hits[0][0] - .1)) { const l = A.lunge * Math.min(1, dt / .1) * 2; H.x += H.fx * l * .5; H.y += H.fy * l * .5; keepIn(H); }
    if (A.tick) A.tick();
    if (A.hits) for (const [ht, fn] of A.hits) if (t0 < ht && A.t >= ht) fn();
    if (A.t >= A.dur) { H.act = null; A.end && A.end(); }
    const mv = A.move ?? 0;
    if (mv && (wu || wv)) { const sp = c.speed * st.speed * mv * dt; H.x += wu * sp; H.y += wv * sp; keepIn(H); }
    H.moving = false;
  } else {
    const slowM = H.guard ? .45 : H.aiming ? .4 : 1;
    if (wu || wv) { const sp = c.speed * st.speed * slowM * dt; H.x += wu * sp; H.y += wv * sp; keepIn(H); H.moving = true; if (!H.guard && !H.aiming) { H.fx = wu; H.fy = wv; } }
    else H.moving = false;
    if (!H.moving && !H.guard && !H.aiming) { H.fx = lerp(H.fx, H.ax, .2); H.fy = lerp(H.fy, H.ay, .2); }
  }
  // la rage retombe hors des coups
  if (c.res === 'rage' && AR.t - (H.lastRage || 0) > 4) H.res = Math.max(0, H.res - 2.5 * dt);
  // les ennemis ne se chevauchent pas avec le héros
  for (const f of AR.foes) if (!f.dead) { const dx = H.x - f.x, dy = H.y - f.y, d = Math.hypot(dx, dy), m = H.r + f.r; if (d < m && d > 0) { const p = (m - d) * .5; H.x += dx / d * p; H.y += dy / d * p; f.x -= dx / d * p; f.y -= dy / d * p; } }
  keepIn(H);
}

// ------------------------------------------------------------------ IA des ennemis
function foeUpdate(f, dt) {
  f.t += dt; f.flash -= dt;
  if (f.dead) { f.deadT += dt; return; }
  const H = HERO, F = f.F;
  // états
  for (const k of ['stun', 'frozen', 'slow', 'root', 'vuln', 'mark']) if (f[k] > 0) f[k] -= dt;
  if (f.poiseT > 0) f.poiseT -= dt; else f.poise = Math.max(0, f.poise - F.poise * .3 * dt);
  // dégâts sur la durée : un tic toutes les demi-secondes
  for (let i = f.dots.length - 1; i >= 0; i--) {
    const d = f.dots[i]; d.t -= dt; d.tick = (d.tick || 0) - dt;
    if (d.tick <= 0) { d.tick = .5; const v = Math.max(1, Math.round(d.dps * .5 * (f.vuln > 0 ? 1.3 : 1) * (f.mark > 0 ? 1.35 : 1))); f.hp -= v; num(f.x, f.y, v, d.k === 'poison' ? '#8fe36b' : d.k === 'bleed' ? '#ff5a4a' : '#ffa040'); }
    if (d.t <= 0) f.dots.splice(i, 1);
  }
  if (f.hp <= 0 && !f.dead) { killFoe(f); return; }
  // poussée
  if (f.shove.x || f.shove.y) { f.x += f.shove.x * dt; f.y += f.shove.y * dt; f.shove.x *= .85; f.shove.y *= .85; if (Math.abs(f.shove.x) + Math.abs(f.shove.y) < .05) f.shove.x = f.shove.y = 0; keepIn(f); }
  if (f.frozen > 0) return;
  if (f.stun > 0 && f.state !== 'stag') { f.state = 'stun'; f.atk = null; return; }
  if (H.dead) { f.state = 'idle'; return; }
  const dx = H.x - f.x, dy = H.y - f.y, d = Math.hypot(dx, dy), [nx, ny] = norm(dx, dy);
  const spd = F.speed * (f.slow > 0 ? .55 : 1) * (f.phase === 2 ? 1.15 : 1) * (f.root > 0 ? 0 : 1);
  // boss : phase 2
  if (F.boss && f.phase === 1 && f.hp < f.hpMax * .5) { f.phase = 2; fightMsg(F.final ? 'Malkar se déchaîne !' : `${F.name} enrage !`, 1.6, '#ff8a5a'); sfx('laugh', 1, .7); shake(8); addFx({ k: 'fx2', key: 'fx_pillar', x: f.x, y: f.y, z: 0, fps: 20, s: 1.8, anchor: 1, tint: '#ff4020', add: 1 }); f.cd = .4; }
  const turn = (tx, ty, k = 8) => { const [ax, ay] = norm(lerp(f.fx, tx, Math.min(1, k * dt)), lerp(f.fy, ty, Math.min(1, k * dt))); f.fx = ax; f.fy = ay; };
  switch (f.state) {
    case 'idle': f.st -= dt; turn(nx, ny); if (f.st <= 0) f.state = 'chase'; break;
    case 'stag': f.st += dt; if (f.st >= f.stagT) { f.state = 'chase'; f.cd = Math.max(f.cd, .3); } break;
    case 'stun': if (f.stun <= 0) { f.state = 'chase'; } break;
    case 'recover': f.st -= dt; if (f.st <= 0) f.state = 'chase'; break;
    case 'chase': {
      f.cd -= dt;
      if (!f.next) f.next = chooseAtk(f, d);
      const atk = f.next;
      if (F.ai === 'caster') {
        // garder ses distances, tourner autour du héros
        const want = F.final ? 4.5 : 5; let mvx = 0, mvy = 0;
        if (d < want - 1.2) { mvx = -nx; mvy = -ny; } else if (d > want + 1.5) { mvx = nx; mvy = ny; }
        const side = Math.sin(f.t * .7 + f.id * 9) > 0 ? 1 : -1; mvx += -ny * side * .6; mvy += nx * side * .6;
        if (F.final && d < 2.2 && f.cd < 1.5 && (f.tpCd || 0) <= 0) { bossTeleport(f); f.tpCd = 5; }
        f.tpCd = (f.tpCd || 0) - dt;
        const [a, b] = norm(mvx, mvy); f.x += a * spd * .8 * dt; f.y += b * spd * .8 * dt; f.mv = true; turn(nx, ny);
        if (f.cd <= 0 && atk) startWind(f, atk);
      } else {
        // corps à corps : on encercle le héros
        const ring = atk ? Math.max(.9, (atk.range || 1.4) * .8) : 1.6;
        const tok = AR.foes.filter(o => !o.dead && (o.state === 'wind' || o.state === 'swing') && !o.F.boss).length;
        const ang = Math.atan2(f.y - H.y, f.x - H.x) + Math.sin(f.t * .5 + f.id * 7) * .3;
        let tx = H.x + Math.cos(ang) * ring, ty = H.y + Math.sin(ang) * ring;
        if (f.cd > .2 || (tok >= 2 && !F.boss)) { tx = H.x + Math.cos(ang) * (ring + 1.4); ty = H.y + Math.sin(ang) * (ring + 1.4); }
        const ddx = tx - f.x, ddy = ty - f.y, dd = Math.hypot(ddx, ddy);
        if (dd > .15) { f.x += ddx / dd * spd * dt; f.y += ddy / dd * spd * dt; f.mv = true; } else f.mv = false;
        turn(nx, ny);
        if (f.cd <= 0 && atk && d <= (atk.range || 1.4) + .3 && (tok < 2 || F.boss)) startWind(f, atk);
        else if (f.cd <= 0 && atk && (atk.zone || atk.charge || atk.call || atk.leap) && (tok < 2 || F.boss)) startWind(f, atk);
      }
      break;
    }
    case 'wind': {
      f.st += dt; const A = f.atk, w = A.wind * (f.phase === 2 ? .82 : 1);
      if (f.st < w * .65 && !A.zone && !A.ring) turn(nx, ny, 10);
      if (A.zone && !A.self && f.st < w * .5) { for (const z of f.tele || []) if (z.follow) { z.x = lerp(z.x, H.x, .08); z.y = lerp(z.y, H.y, .08); } }
      if (f.st >= w) strike(f);
      break;
    }
    case 'swing': {
      f.st += dt; const A = f.atk;
      if (f.dash) { f.x += f.dash.vx * dt; f.y += f.dash.vy * dt; keepIn(f);
        if (A.charge && !f.dashHit && Math.hypot(H.x - f.x, H.y - f.y) < f.r + H.r + .3) { f.dashHit = 1; hurtHero(foeDmg(f.lvl) * F.dmg * A.dmg, f, { heavy: 1 }); } }
      if (f.st >= f.swingT) {
        f.dash = null;
        if (!A.charge && !A.zone && !A.ring && !A.bolt && !A.call) { if (inArc(f.x, f.y, f.fx, f.fy, H.x, H.y, (A.range || 1.4) * (F.scale || 1) * .95, A.arc || 100, H.r)) hurtHero(foeDmg(f.lvl) * F.dmg * A.dmg, f, { heavy: A.heavy || A.kb > 1.5 }); sfx('swing', .6, .9); }
        if (f.combo > 0) { f.combo--; startWind(f, A, .5); }
        else { f.state = 'recover'; f.st = A.heavy ? 1 : F.boss ? .55 : .7; f.cd = rnd(F.boss ? .5 : 1, F.boss ? 1.4 : 2.4) * (f.phase === 2 ? .7 : 1); f.atk = null; }
      }
      break;
    }
  }
  keepIn(f);
  // séparation entre ennemis
  for (const o of AR.foes) if (o !== f && !o.dead) { const ex = f.x - o.x, ey = f.y - o.y, e = Math.hypot(ex, ey), m = f.r + o.r; if (e < m && e > 0) { f.x += ex / e * (m - e) * .5; f.y += ey / e * (m - e) * .5; } }
  f.row = dirRow(f.fx, f.fy);
}
function chooseAtk(f, d) {
  const F = f.F, list = F.atks;
  if (F.ai === 'caster') {
    if (F.final) { const r = Math.random(); const alive = AR.foes.filter(o => !o.dead && o.minion).length;
      if (r < .3 && alive < 2 && AR.t - (f.lastCall ?? -99) > 14) { f.lastCall = AR.t; return list[3]; } if (r < .45) return list[2]; if (r < .72) return list[1]; return list[0]; }
    return Math.random() < .35 ? list[1] : list[0];
  }
  if (F.boss) {
    const call = list.find(a => a.call), alive = AR.foes.filter(o => !o.dead && o.minion).length;
    if (call && f.phase === 2 && alive < 2 && AR.t - (f.lastCall ?? -99) > 12 && Math.random() < .3) { f.lastCall = AR.t; return call; }
    const far = list.filter(a => a.charge || a.leap || (a.zone && a.self && d < 2.6));
    if (d > 3 && far.length && Math.random() < .55) return pick(far.filter(a => !a.self).length ? far.filter(a => !a.self) : far);
    const near = list.filter(a => !a.call && !a.charge && !a.leap);
    return pick(near);
  }
  if (d > 2.2) { const l = list.find(a => a.lunge && a.range >= 2); if (l && Math.random() < .5) return l; }
  return list[Math.random() < .7 ? 0 : list.length - 1];
}
function startWind(f, A, scale = 1) {
  const H = HERO;
  f.state = 'wind'; f.st = A.wind * (1 - scale); f.atk = A; f.tele = []; f.next = null;
  if (scale === 1 && A.combo) f.combo = A.combo;
  const W = A.wind * (f.phase === 2 ? .82 : 1);
  if (A.zone) {
    const n = A.multi ? (f.phase === 2 ? A.multi + 2 : A.multi) : 1;
    for (let i = 0; i < n; i++) {
      const x = A.self ? f.x : i === 0 ? H.x : H.x + rnd(-3, 3), y = A.self ? f.y : i === 0 ? H.y : H.y + rnd(-3, 3);
      const z = { from: 'foe', src: f, x, y, r: A.zone, t: 0, wind: W + (A.leap ? .2 : 0), kind: 'blast', dmg: foeDmg(f.lvl) * f.F.dmg * A.dmg, magic: f.F.ai === 'caster', follow: !A.self && i === 0 && !A.leap };
      AR.zones.push(z); f.tele.push(z);
    }
    if (A.leap) { f.tele[0].follow = false; f.leapTo = { x: f.tele[0].x, y: f.tele[0].y }; }
  }
  if (A.ring) AR.zones.push({ from: 'foe', src: f, x: f.x, y: f.y, r: 9, t: 0, wind: W, kind: 'ringwarn' });
  if (A.charge) { const [cx, cy] = norm(H.x - f.x, H.y - f.y); f.fx = cx; f.fy = cy; }
  sfx(f.F.sfx, .45, 1.1);
}
function strike(f) {
  const A = f.atk, H = HERO, F = f.F;
  f.state = 'swing'; f.st = 0; f.swingT = .16;
  if (A.lunge) { f.dash = { vx: f.fx * A.lunge / .16, vy: f.fy * A.lunge / .16 }; }
  if (A.charge) { f.swingT = .5; f.dashHit = 0; f.dash = { vx: f.fx * 14, vy: f.fy * 14 }; addFx({ k: 'fx2', key: 'fx_dash', x: f.x, y: f.y, z: -18, fps: 30, rot: Math.atan2(isoY(f.fx, f.fy), isoX(f.fx, f.fy)), s: 1.1, tint: '#ff4020' }); sfx('whoosh', 1, .7); }
  if (A.leap && f.leapTo) { f.swingT = .25; const lx = f.leapTo.x - f.x, ly = f.leapTo.y - f.y; f.dash = { vx: lx / .2, vy: ly / .2 }; f.jump = .2; }
  if (A.bolt) {
    const n = F.final ? (f.phase === 2 ? 5 : 3) : 1;
    for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * .22, c = Math.cos(a), s = Math.sin(a); const [ax, ay] = norm(H.x - f.x, H.y - f.y); AR.proj.push({ from: 'foe', src: f, kind: 'shadow', x: f.x + ax * .5, y: f.y + ay * .5, z: -34, vx: (ax * c - ay * s) * (F.final ? 6.5 : 7.5), vy: (ax * s + ay * c) * (F.final ? 6.5 : 7.5), r: .32, life: 2.2, dmg: foeDmg(f.lvl) * F.dmg * A.dmg }); }
    sfx('bolt', .7, .8);
  }
  if (A.ring) AR.rings.push({ src: f, x: f.x, y: f.y, r: .3, spd: 6.5, hit: false, dmg: foeDmg(f.lvl) * F.dmg * A.dmg });
  if (A.call) {
    const n = 2; for (let i = 0; i < n; i++) { const a = rnd(0, 6.28); const m = { key: A.call, F: FOES[A.call], lvl: Math.max(1, f.lvl - 2), x: f.x + Math.cos(a) * 1.8, y: f.y + Math.sin(a) * 1.8, r: .34, state: 'idle', st: .6, cd: 1, fx: 1, fy: 0, row: 1, poise: 0, stun: 0, frozen: 0, slow: 0, root: 0, dots: [], vuln: 0, mark: 0, flash: 0, t: 0, lag: 1, combo: 0, id: Math.random(), shove: { x: 0, y: 0 }, minion: true };
      m.hpMax = m.hp = Math.round(foeHp(m.lvl) * m.F.hp * .7); keepIn(m); AR.foes.push(m); addFx({ k: 'fx2', key: 'fx_smoke', x: m.x, y: m.y, z: -20, fps: 18, tint: '#7a5cff', alpha: .8 }); }
    sfx('rune', .8, .7);
  }
}
function bossTeleport(f) {
  const H = HERO; addFx({ k: 'fx2', key: 'fx_smoke', x: f.x, y: f.y, z: -24, fps: 22, s: 1.4, tint: '#7a5cff', alpha: .85 });
  const a = rnd(0, 6.28), r = rnd(4.5, 6); f.x = H.x + Math.cos(a) * r; f.y = H.y + Math.sin(a) * r; keepIn(f);
  addFx({ k: 'fx2', key: 'fx_smoke', x: f.x, y: f.y, z: -24, fps: 22, s: 1.4, tint: '#7a5cff', alpha: .85 }); sfx('rune', .8, .8);
}

// ------------------------------------------------------------------ projectiles, zones, pièges
function worldUpdate(dt) {
  const H = HERO;
  for (let i = AR.proj.length - 1; i >= 0; i--) {
    const p = AR.proj[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; p.t = (p.t || 0) + dt;
    let dead = p.life <= 0 || Math.hypot(p.x, p.y) > RA + 1.5;
    for (const b of AR.decor) if (b.r && Math.hypot(p.x - b.u, p.y - b.v) < b.r) dead = true;
    if (p.from === 'hero') {
      for (const f of AR.foes) if (!f.dead && !p.hit.has(f) && Math.hypot(f.x - p.x, f.y - p.y) < f.r + p.r) {
        p.hit.add(f);
        if (p.boom) { dead = true; break; }
        heroHit(f, p.mult, { poise: p.poise, magic: p.magic, pierce: p.pierce, crit: p.crit }); p.onHit && p.onHit(f);
        if (P.uniq.has('hiver') && p.kind === 'arcane') f.slow = Math.max(f.slow, 2);
        if (!p.pierce) { dead = true; break; }
      }
      if (dead && p.boom) { const B = p.boom; addFx({ k: 'fx2', key: 'fx_aoe', x: p.x, y: p.y, z: 0, fps: 26, s: 1.05, anchor: 1, add: 1 }); sfx('boom', .8); shake(5);
        for (const f of AR.foes) if (!f.dead && Math.hypot(f.x - p.x, f.y - p.y) < B.r + f.r) { heroHit(f, B.mult, { magic: 1, poise: B.poise }); if (B.burn) addDot(f, 'burn', 3, B.burn); } }
    } else {
      if (!H.dead && Math.hypot(H.x - p.x, H.y - p.y) < H.r + p.r) { hurtHero(p.dmg, p.src, { magic: 1, ranged: 1 }); dead = true; addFx({ k: 'fx2', key: 'fx_sparks', x: p.x, y: p.y, z: p.z + 20, fps: 24, s: .7, tint: '#9a6aff', add: 1 }); }
      if (H.guard && Math.hypot(H.x - p.x, H.y - p.y) < H.r + p.r + .3) { /* bloqué par la garde dans hurtHero */ }
    }
    if (dead) AR.proj.splice(i, 1);
  }
  for (let i = AR.zones.length - 1; i >= 0; i--) {
    const z = AR.zones[i]; z.t += dt;
    if (z.src && z.src.dead && z.from === 'foe') { AR.zones.splice(i, 1); continue; }
    if (z.src && z.from === 'foe' && (z.src.state === 'stag' || z.src.state === 'stun' || z.src.frozen > 0) && z.t < z.wind * .9) { AR.zones.splice(i, 1); continue; } // attaque interrompue
    if (z.kind === 'rain') {
      z.tick -= dt; if (z.tick <= 0) { z.tick = .4; for (const f of AR.foes) if (!f.dead && Math.hypot(f.x - z.x, f.y - z.y) < z.r + f.r) { heroHit(f, .45, { poise: 5 }); f.slow = Math.max(f.slow, 1); } for (let k = 0; k < 4; k++) AR.parts.push({ x: z.x + rnd(-z.r, z.r) * .7, y: z.y + rnd(-z.r, z.r) * .7, z: -90, vx: 0, vy: 420, col: '#e8d8b0', t: 0, l: .22, s: 2, line: 1 }); sfx('bow', .25, 1.4); }
      if (z.t >= z.life) AR.zones.splice(i, 1); continue;
    }
    if (z.kind === 'fire') { z.tick = (z.tick || 0) - dt; if (z.tick <= 0) { z.tick = .5; for (const f of AR.foes) if (!f.dead && Math.hypot(f.x - z.x, f.y - z.y) < z.r + f.r) heroHit(f, .2, { magic: 1, dot: 1 }); } if (z.t > z.life) AR.zones.splice(i, 1); continue; }
    if (z.t >= z.wind) {
      if (z.kind === 'meteor') {
        addFx({ k: 'fx2', key: 'fx_aoe', x: z.x, y: z.y, z: 0, fps: 24, s: 1.6, anchor: 1, add: 1 }); sfx('boom', 1, .7); shake(12); hitstop(.08);
        for (const f of AR.foes) if (!f.dead && Math.hypot(f.x - z.x, f.y - z.y) < z.r + f.r) { heroHit(f, z.mult, { magic: 1, poise: 80 }); addDot(f, 'burn', 3, .5); }
        AR.zones.push({ from: 'hero', x: z.x, y: z.y, r: z.r * .8, t: 0, wind: 0, kind: 'fire', life: 3 });
      } else if (z.kind === 'blast') {
        const f = z.src;
        if (f && f.atk && f.atk.leap) { /* la goule atterrit */ }
        addFx({ k: 'fx2', key: f && f.F.ai === 'caster' ? 'fx_pillar' : 'fx_aoe', x: z.x, y: z.y, z: 0, fps: 26, s: z.r / 1.6, anchor: 1, tint: f && f.F.ai === 'caster' ? '#9a5aff' : '#ff6a3a', add: 1 });
        sfx(f && f.F.ai === 'caster' ? 'debuff' : 'boom', .8); shake(6);
        if (!HERO.dead && Math.hypot(HERO.x - z.x, HERO.y - z.y) < z.r + HERO.r) hurtHero(z.dmg, f, { magic: z.magic, heavy: !z.magic, unblock: z.magic });
      }
      if (z.kind !== 'fire') AR.zones.splice(i, 1);
    }
  }
  // anneau de Malkar : il faut rouler à travers
  for (let i = AR.rings.length - 1; i >= 0; i--) {
    const r = AR.rings[i]; r.r += r.spd * dt;
    const d = Math.hypot(H.x - r.x, H.y - r.y);
    if (!r.hit && Math.abs(d - r.r) < .35) { r.hit = true; hurtHero(r.dmg, r.src, { magic: 1, unblock: 1 }); }
    if (r.r > RA * 1.6) AR.rings.splice(i, 1);
  }
  // pièges
  for (let i = AR.traps.length - 1; i >= 0; i--) {
    const T = AR.traps[i]; T.t += dt; if (T.t < T.armed) continue;
    const f = AR.foes.find(o => !o.dead && Math.hypot(o.x - T.x, o.y - T.y) < .8 + o.r);
    if (f) { heroHit(f, 1.5, { poise: 30 }); f.root = f.F.boss ? 1 : 3; f.stun = f.F.boss ? 0 : .4; sfx('armor', 1, 1.3); addFx({ k: 'old', key: 'spikes', x: T.x, y: T.y, z: -10, fps: 16, n: 8, s: .9 }); AR.traps.splice(i, 1); }
    else if (T.t > 30) AR.traps.splice(i, 1);
  }
  // effets, nombres, particules
  for (let i = AR.fx.length - 1; i >= 0; i--) { const e = AR.fx[i]; e.t += dt; const lim = e.dur ?? (e.k === 'fx2' ? FX2[e.key][2] / (e.fps || 24) : e.k === 'old' ? (e.n || FX[e.key][3]) / (e.fps || 16) : .3); if (e.t > lim) AR.fx.splice(i, 1); }
  for (let i = AR.nums.length - 1; i >= 0; i--) { const n = AR.nums[i]; n.t += dt; if (n.t > 1) AR.nums.splice(i, 1); }
  for (let i = AR.parts.length - 1; i >= 0; i--) { const p = AR.parts[i]; p.t += dt; p.x2 = (p.x2 || 0) + p.vx * dt; p.z += p.vy * dt; p.vy += (p.line ? 0 : 420) * dt; if (p.t > p.l) AR.parts.splice(i, 1); }
}

function arenaUpdate(dt) {
  if (AR.end) {
    AR.endT += dt; for (const f of AR.foes) f.t += dt; HERO.t += dt; if (HERO.dead) HERO.deadT += dt;
    worldUpdate(dt);
    if (AR.endT > (AR.end > 0 ? 1.6 : 2.6) && !AR.shown) { AR.shown = 1; battleResult(); }
    return;
  }
  AR.shown = 0;
  if (AR.stop > 0) { AR.stop -= dt; return; }
  if (AR.slowT > 0) { AR.slowT -= dt; dt *= .35; }
  AR.t += dt;
  heroUpdate(dt);
  for (const f of AR.foes) foeUpdate(f, dt);
  worldUpdate(dt);
}

// ------------------------------------------------------------------ rendu de l'arène
function worldToScreen(u, v) { return { x: (isoX(u, v) - AR.cam.x) * AR.Z + VW / 2, y: (isoY(u, v) - AR.cam.y) * AR.Z + VH / 2 }; }
function screenToWorld(sx, sy) { const X = (sx - VW / 2) / AR.Z + AR.cam.x, Y = (sy - VH / 2) / AR.Z + AR.cam.y; return { x: (X / HW + Y / HH) / 2, y: (Y / HH - X / HW) / 2 }; }
function ellipse(g, u, v, r, fill, stroke, lw = 2) { g.save(); g.translate(isoX(u, v), isoY(u, v)); g.scale(1, .5); g.beginPath(); g.arc(0, 0, r * 45.25, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } g.restore(); }
function sector(g, u, v, fx, fy, r, arc, fill, stroke) {
  const a0 = Math.atan2(fy, fx); g.save(); g.translate(isoX(u, v), isoY(u, v)); g.beginPath(); g.moveTo(0, 0);
  const n = 24, h = arc / 2 * Math.PI / 180; for (let i = 0; i <= n; i++) { const a = a0 - h + 2 * h * i / n, wu = Math.cos(a) * r, wv = Math.sin(a) * r; g.lineTo(isoX(wu, wv), isoY(wu, wv)); }
  g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.5; g.stroke(); } g.restore();
}
function arenaDraw(g) {
  const H = HERO, Z = AR.Z;
  // caméra : suit le héros, légèrement vers la souris
  const tx = isoX(H.x, H.y) + (MOUSE.x - VW / 2) / Z * .12, ty = isoY(H.x, H.y) - 20 + (MOUSE.y - VH / 2) / Z * .12;
  AR.cam.x = lerp(AR.cam.x, tx, .12); AR.cam.y = lerp(AR.cam.y, ty, .12);
  if (AR.t < .05) { AR.cam.x = tx; AR.cam.y = ty; }
  let sx = 0, sy = 0; if (AR.shake > .2) { sx = rnd(-AR.shake, AR.shake); sy = rnd(-AR.shake, AR.shake) * .6; AR.shake *= .85; } else AR.shake = 0;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = AR.B.bg; g.fillRect(0, 0, VW, VH);
  g.setTransform(Z, 0, 0, Z, Math.round(VW / 2 - AR.cam.x * Z + sx), Math.round(VH / 2 - AR.cam.y * Z + sy));
  g.imageSmoothingEnabled = false;
  g.drawImage(AR.ground, -AR.OX, -AR.OY);
  // pièges, zones, télégraphes au sol
  for (const T of AR.traps) { ellipse(g, T.x, T.y, .45, T.t < T.armed ? '#8a6a3a55' : '#c8a46a55', '#e2b85c', 1.5); const p = { x: isoX(T.x, T.y), y: isoY(T.x, T.y) }; g.strokeStyle = '#9a8a70'; g.lineWidth = 2; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(p.x + k * 5, p.y - 4); g.lineTo(p.x + k * 5 + 2, p.y + 3); g.stroke(); } }
  for (const z of AR.zones) {
    if (z.kind === 'rain') { ellipse(g, z.x, z.y, z.r, 'rgba(230,210,160,.12)', 'rgba(230,210,160,.5)'); continue; }
    if (z.kind === 'fire') { ellipse(g, z.x, z.y, z.r, `rgba(255,110,30,${.18 + Math.sin(AR.t * 14) * .05})`, null); continue; }
    if (z.kind === 'ringwarn') { const k = clamp(z.t / z.wind, 0, 1); ellipse(g, z.x, z.y, .6 + k * .6, null, `rgba(180,120,255,${.4 + k * .5})`, 3); continue; }
    const k = clamp(z.t / z.wind, 0, 1), hero = z.from === 'hero';
    const col = hero ? '255,150,60' : '220,40,30';
    ellipse(g, z.x, z.y, z.r, `rgba(${col},${.08 + k * .12})`, `rgba(${col},${.5 + k * .4})`, 2);
    ellipse(g, z.x, z.y, z.r * k, `rgba(${col},${.18 + k * .15})`, null);
  }
  for (const f of AR.foes) {
    if (f.dead || f.state !== 'wind' || !f.atk) continue; const A = f.atk;
    const k = clamp(f.st / (A.wind * (f.phase === 2 ? .82 : 1)), 0, 1);
    if (A.charge) { g.save(); const p0 = { x: isoX(f.x, f.y), y: isoY(f.x, f.y) }, p1 = { x: isoX(f.x + f.fx * 7, f.y + f.fy * 7), y: isoY(f.x + f.fx * 7, f.y + f.fy * 7) }; g.strokeStyle = `rgba(220,40,30,${.25 + k * .35})`; g.lineWidth = 30; g.lineCap = 'round'; g.beginPath(); g.moveTo(p0.x, p0.y); g.lineTo(p1.x, p1.y); g.stroke(); g.restore(); continue; }
    if (A.zone || A.bolt || A.call || A.ring) continue;
    const r = (A.range || 1.4) * (f.F.scale || 1) * .95;
    sector(g, f.x, f.y, f.fx, f.fy, r, A.arc || 100, `rgba(220,40,30,${.1 + k * .15})`, `rgba(255,70,50,${.35 + k * .5})`);
    sector(g, f.x, f.y, f.fx, f.fy, r * k, A.arc || 100, `rgba(220,40,30,${.15 + k * .2})`, null);
  }
  // anneaux
  for (const r of AR.rings) ellipse(g, r.x, r.y, r.r, null, 'rgba(170,110,255,.9)', 6);
  // sprites triés par profondeur
  const list = [];
  for (const o of AR.decor) list.push({ d: o.d, decor: o });
  for (const f of AR.foes) list.push({ d: f.x + f.y + (f.dead ? -.5 : 0), foe: f });
  list.push({ d: H.x + H.y, hero: true });
  for (const p of AR.proj) list.push({ d: p.x + p.y + .2, proj: p });
  list.sort((a, b) => a.d - b.d);
  const lamps = [];
  for (const o of list) {
    if (o.decor) {
      const b = o.decor, x = isoX(b.u, b.v), y = isoY(b.u, b.v);
      const near = !b.house && b.u + b.v > H.x + H.y && Math.hypot(b.u - H.x, b.v - H.y) < 2.6;
      drawPiece(g, b.n, x, y, 1, near ? .45 : 1);
      if (b.fire) { const f = FTS.torch, im = IMG['fts/torch']; if (im) { const fr = Math.floor(AR.t * 12) % f[2]; g.drawImage(im, fr * f[3], 0, f[3], im.height, x - f[0] * 1.3, y - 40, f[3] * 1.3, im.height * 1.3); } lamps.push([x, y - 18, 140]); }
    } else if (o.foe) drawFoe(g, o.foe);
    else if (o.hero) drawHero(g);
    else if (o.proj) drawProj(g, o.proj, lamps);
  }
  // effets
  for (const e of AR.fx) {
    const x = isoX(e.x, e.y), y = isoY(e.x, e.y) + (e.z || 0);
    if (e.k === 'fx2') drawFx2(g, e.key, e.t, x, y, { fps: e.fps, scale: e.s || 1, tint: e.tint, add: e.add, rot: e.rot, alpha: e.alpha, anchor: e.anchor });
    else if (e.k === 'old') drawFx(g, e.key, e.t * (e.fps || 16), x, y, e.s || 1, false, 1);
    else if (e.k === 'swirl') { const k = e.t / e.dur; g.save(); g.translate(x, y - 14); g.scale(1, .5); g.strokeStyle = `rgba(255,236,190,${1 - k})`; g.lineWidth = 10 * (1 - k) + 2; g.beginPath(); g.arc(0, 0, e.r * 45 * (.6 + k * .4), k * 6, k * 6 + 4.2); g.stroke(); g.restore(); }
    else if (e.k === 'bolt') { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(190,220,255,${1 - e.t / e.dur})`; g.lineWidth = 3; g.beginPath(); e.pts.forEach(([u, v], i) => { const px = isoX(u, v), py = isoY(u, v) - 30; if (!i) g.moveTo(px, py); else { const qx = isoX(e.pts[i - 1][0], e.pts[i - 1][1]), qy = isoY(e.pts[i - 1][0], e.pts[i - 1][1]) - 30; for (let s = 1; s < 5; s++) g.lineTo(lerp(qx, px, s / 5) + rnd(-7, 7), lerp(qy, py, s / 5) + rnd(-7, 7)); g.lineTo(px, py); } }); g.stroke(); g.restore(); }
  }
  // particules
  for (const p of AR.parts) { const x = isoX(p.x, p.y) + (p.x2 || 0), y = isoY(p.x, p.y) + p.z; g.fillStyle = p.col; g.globalAlpha = 1 - p.t / p.l; if (p.line) g.fillRect(x, y - 8, 1.5, 9); else g.fillRect(x, y, p.s, p.s); }
  g.globalAlpha = 1;
  // ambiance
  ambientParts(g);
  g.setTransform(1, 0, 0, 1, 0, 0);
  // lumières
  if (lamps.length) { g.globalCompositeOperation = 'lighter'; for (const [x, y, r] of lamps) { const p = { x: (x - AR.cam.x) * Z + VW / 2, y: (y - AR.cam.y) * Z + VH / 2 }, rr = r * Z * (1 + Math.sin(AR.t * 9 + x) * .04); const gr = g.createRadialGradient(p.x, p.y, 2, p.x, p.y, rr); gr.addColorStop(0, 'rgba(255,150,60,.32)'); gr.addColorStop(1, 'rgba(255,100,30,0)'); g.fillStyle = gr; g.fillRect(p.x - rr, p.y - rr, rr * 2, rr * 2); } g.globalCompositeOperation = 'source-over'; }
  // nombres
  g.textAlign = 'center';
  for (const n of AR.nums) {
    const p = worldToScreen(n.x + n.dx, n.y), up = n.t * 46 + (n.big ? 6 : 0);
    g.font = `${n.big ? 700 : 600} ${n.big ? 26 : 18}px "Alegreya Sans",sans-serif`; g.globalAlpha = clamp(1.6 - n.t * 1.6, 0, 1);
    g.lineWidth = 4; g.strokeStyle = '#000'; g.strokeText(n.txt, p.x, p.y - 70 * Z * .62 - up); g.fillStyle = n.col; g.fillText(n.txt, p.x, p.y - 70 * Z * .62 - up);
  }
  g.globalAlpha = 1;
  // vignette, PV bas
  const vg = g.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * .35, VW / 2, VH / 2, Math.max(VW, VH) * .75);
  const low = H.hp / P.hpMax < .3 ? .25 + Math.sin(AR.t * 5) * .1 : 0;
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, low ? `rgba(120,0,0,${.6 + low})` : 'rgba(0,0,0,.6)'); g.fillStyle = vg; g.fillRect(0, 0, VW, VH);
  if (H.hitT > 0) { g.fillStyle = `rgba(160,0,0,${H.hitT * .5})`; g.fillRect(0, 0, VW, VH); }
  if (H.dead) { g.fillStyle = `rgba(0,0,0,${Math.min(.7, H.deadT * .35)})`; g.fillRect(0, 0, VW, VH); }
  // réticule
  g.strokeStyle = '#f7dc95cc'; g.lineWidth = 1.5; g.beginPath(); g.arc(MOUSE.x, MOUSE.y, 9, 0, 7); g.moveTo(MOUSE.x - 14, MOUSE.y); g.lineTo(MOUSE.x - 5, MOUSE.y); g.moveTo(MOUSE.x + 5, MOUSE.y); g.lineTo(MOUSE.x + 14, MOUSE.y); g.moveTo(MOUSE.x, MOUSE.y - 14); g.lineTo(MOUSE.x, MOUSE.y - 5); g.moveTo(MOUSE.x, MOUSE.y + 5); g.lineTo(MOUSE.x, MOUSE.y + 14); g.stroke();
  if (H.aiming) { g.strokeStyle = '#ffe08a'; g.lineWidth = 3; g.beginPath(); g.arc(MOUSE.x, MOUSE.y, 16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * H.charge / 1.2); g.stroke(); }
}
function shadow(g, x, y, w) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y, w, w * .42, 0, 0, 7); g.fill(); }
function drawHero(g) {
  const H = HERO, x = isoX(H.x, H.y), y = isoY(H.x, H.y), key = CLASSES[S.cls].sprite;
  let jump = 0; const A = H.act; if (A && A.jump && A.t < A.jump) jump = Math.sin(A.t / A.jump * Math.PI) * 34;
  shadow(g, x, y, 15);
  if (H.guard) { sector(g, H.x, H.y, H.fx, H.fy, .9, 140, 'rgba(160,200,255,.12)', 'rgba(170,210,255,.5)'); }
  let anim = 'idle', t = H.t, o = {};
  if (H.dead) { anim = 'die'; t = H.deadT; o.hold = 1; }
  else if (H.stag > 0) { anim = 'hurt'; o.prog = 1 - H.stag / H.stagMax; }
  else if (A) { anim = A.anim; if (A.anim === 'run') t = A.t; else if (A.anim === 'idle') t = H.t; else o.prog = A.t / A.dur; }
  else if (H.aiming) { anim = 'atk2'; o.prog = .35; }
  else if (H.guard) anim = SPR[key].anims.guard ? 'guard' : 'idle';
  else if (H.moving) anim = 'run';
  const row = dirRow(H.fx, H.fy);
  if (H.inv > 0 && H.hitT > 0) o.flash = H.hitT * 2, o.flashCol = '#ff5040';
  if (A && A.iframe && A.t > A.iframe[0] && A.t < A.iframe[1]) o.alpha = .75;
  if (H.shield > 0) ellipse(g, H.x, H.y, .55, null, `rgba(140,200,255,${.4 + Math.sin(AR.t * 6) * .15})`, 2);
  drawChar(g, key, anim, t, x, y - jump, row, 1, o);
  if (H.shield > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(80,150,255,.12)'; g.beginPath(); g.ellipse(x, y - 30 - jump, 24, 38, 0, 0, 7); g.fill(); g.restore(); }
  if (A && A.k === 'drink') { g.fillStyle = 'rgba(255,90,80,.8)'; g.fillRect(x - 12, y - 78, 24 * clamp(A.t / .65, 0, 1), 3); }
}
function drawFoe(g, f) {
  const x = isoX(f.x, f.y), y = isoY(f.x, f.y), F = f.F, s = F.scale || 1;
  if (f.dead && f.deadT > 3) return;
  let jump = 0; if (f.jump && f.state === 'swing' && f.st < f.jump) jump = Math.sin(f.st / f.jump * Math.PI) * 40;
  shadow(g, x, y, 14 * s);
  if (f.boss || f === AR.boss) ellipse(g, f.x, f.y, .6 * s, null, 'rgba(255,90,40,.5)', 2);
  let anim = 'idle', t = f.t, o = { tint: F.tint, tintA: .3 };
  if (f.dead) { anim = 'die'; t = f.deadT; o.hold = 1; o.alpha = clamp(3 - f.deadT, 0, 1); }
  else if (f.frozen > 0) { anim = 'hurt'; o.frame = 2; o.tint = '#9fd8ff'; o.tintA = .55; }
  else if (f.state === 'stun' || f.state === 'stag') { anim = 'hurt'; o.prog = Math.min(.99, (f.st || 0) / (f.stagT || 1)); }
  else if (f.state === 'wind' && f.atk) { anim = f.atk.anim; o.prog = clamp(f.st / f.atk.wind, 0, 1) * .5; }
  else if (f.state === 'swing' && f.atk) { anim = f.atk.anim; o.prog = .5 + clamp(f.st / f.swingT, 0, 1) * .5; }
  else if (f.mv && f.state === 'chase') anim = 'run';
  if (f.flash > 0) { o.flash = f.flash * 7; o.flashCol = '#fff'; }
  else if (f.state === 'wind' && f.atk && !f.atk.call) { const k = clamp(f.st / f.atk.wind, 0, 1); if (k > .55) { o.flash = (k - .55) * 1.4 * (Math.sin(AR.t * 40) > 0 ? 1 : .5); o.flashCol = '#ff3020'; } }
  else if (f.dots.some(d => d.k === 'poison')) { o.tint = '#6aff4a'; o.tintA = .3; }
  drawChar(g, F.sprite, anim, t, x, y - jump, f.row, s, o);
  if (f.dead) return;
  // barre de vie, niveau, états
  if (f !== AR.boss) {
    const w = 38, hy = y - 74 * s - jump; g.fillStyle = '#000b'; g.fillRect(x - w / 2 - 1, hy - 1, w + 2, 6);
    g.fillStyle = '#7c1b14'; g.fillRect(x - w / 2, hy, w * f.hp / f.hpMax, 4);
    if (f.poise > 0) { g.fillStyle = '#e2b85c'; g.fillRect(x - w / 2, hy + 4, w * clamp(f.poise / F.poise, 0, 1), 1); }
    g.font = '600 9px "Alegreya Sans",sans-serif'; g.textAlign = 'right'; g.fillStyle = '#e8dcc0'; g.fillText(f.lvl, x - w / 2 - 3, hy + 5);
  }
  const top = y - 84 * s - jump; let ix = x - 10;
  if (f.mark > 0) { g.fillStyle = '#ff4a3a'; g.beginPath(); g.moveTo(x, top - 8); g.lineTo(x + 5, top - 2); g.lineTo(x, top + 4); g.lineTo(x - 5, top - 2); g.fill(); }
  if (f.vuln > 0) { g.fillStyle = '#ffb070'; g.font = '700 11px sans-serif'; g.textAlign = 'center'; g.fillText('⛉', ix, top); ix += 12; }
  if (f.stun > 0 || f.state === 'stag') { for (let i = 0; i < 3; i++) { const a = AR.t * 6 + i * 2.1; g.fillStyle = '#ffe36a'; g.fillRect(x + Math.cos(a) * 12, top + 8 + Math.sin(a) * 4, 3, 3); } }
  if (f.root > 0) ellipse(g, f.x, f.y, .45, null, '#c8a46a', 2);
  if (f.dots.some(d => d.k === 'burn') && Math.random() < .5) AR.parts.push({ x: f.x + rnd(-.2, .2), y: f.y + rnd(-.2, .2), z: -rnd(10, 50), vx: 0, vy: -60, col: pick(['#ffb040', '#ff6a20', '#ffe080']), t: 0, l: .4, s: 2, line: 0 });
}
function drawProj(g, p, lamps) {
  const x = isoX(p.x, p.y), y = isoY(p.x, p.y) + p.z, ang = Math.atan2(isoY(p.vx, p.vy), isoX(p.vx, p.vy));
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, isoY(p.x, p.y), 6, 2.5, 0, 0, 7); g.fill();
  if (p.kind === 'arrow') { g.save(); g.translate(x, y); g.rotate(ang); g.strokeStyle = p.poison ? '#8fe36b' : '#d8c090'; g.lineWidth = p.big ? 3 : 2; g.beginPath(); g.moveTo(-16, 0); g.lineTo(6, 0); g.stroke(); g.fillStyle = '#e8e8e8'; g.beginPath(); g.moveTo(9, 0); g.lineTo(3, -3); g.lineTo(3, 3); g.fill(); g.fillStyle = '#b84a3a'; g.fillRect(-17, -3, 4, 6); if (p.big) { g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,220,140,.5)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-26, 0); g.lineTo(6, 0); g.stroke(); } g.restore(); }
  else if (p.kind === 'fire') { drawFx(g, 'fireball', p.t * 18 % 12, x, y, .9, false, 1); lamps.push([x, y, 80]); }
  else { drawFx2(g, 'fx_bolt', p.t, x, y, { fps: 24, loop: 1, rot: ang, scale: .6, tint: p.kind === 'shadow' ? '#9a5aff' : '#7ab8ff', tintA: .6, add: 1 }); g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 1, x, y, 16); gr.addColorStop(0, p.kind === 'shadow' ? 'rgba(170,110,255,.8)' : 'rgba(140,200,255,.8)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 16, y - 16, 32, 32); g.restore(); }
}
const AMB = [];
function ambientParts(g) {
  const k = AR.B.part; if (REDUCED) return;
  if (AMB.length < 40) AMB.push({ u: rnd(-RA, RA), v: rnd(-RA, RA), z: rnd(-160, 0), t: 0, s: rnd(.5, 1.5), ph: rnd(0, 6) });
  for (const p of AMB) {
    p.t += 1 / 60; const x = isoX(p.u, p.v) + Math.sin(AR.t + p.ph) * 10, y = isoY(p.u, p.v) + p.z;
    if (k === 'leaves') { p.z += .5 * p.s; g.fillStyle = '#b8902a'; g.fillRect(x, y, 3, 2); }
    else if (k === 'embers') { p.z -= .6 * p.s; g.fillStyle = `rgba(255,${150 + p.ph * 15},60,.8)`; g.fillRect(x, y, 2, 2); }
    else if (k === 'mist') { g.fillStyle = 'rgba(190,210,190,.05)'; g.beginPath(); g.ellipse(x, y + 120, 50 * p.s, 14 * p.s, 0, 0, 7); g.fill(); }
    else if (k === 'motes') { p.z -= .25 * p.s; g.fillStyle = 'rgba(180,140,255,.7)'; g.fillRect(x, y, 2, 2); }
    else { p.z += .1; g.fillStyle = 'rgba(230,220,190,.35)'; g.fillRect(x, y, 1.5, 1.5); }
    if (p.z > 20 || p.z < -200 || p.t > 12) { p.u = rnd(-RA, RA); p.v = rnd(-RA, RA); p.z = k === 'embers' || k === 'motes' ? rnd(-20, 10) : rnd(-180, -100); p.t = 0; }
  }
}

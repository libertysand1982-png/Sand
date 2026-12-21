// Interface : écran titre, création du personnage, fenêtres (inventaire, personnage, journal, village, marchand), infobulles.
'use strict';
const UI = { open: null, create: null, shopStock: [] };
function show(id) { for (const s of ['boot', 'title', 'create', 'game', 'bye']) $('#' + s).classList.toggle('hidden', s !== id); }
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function toast(msg, big) { const d = document.createElement('div'); d.className = 'toast' + (big ? ' big' : ''); d.innerHTML = msg; $('#toasts').appendChild(d); setTimeout(() => d.remove(), 3800); }
function fmt(n) { return Math.round(n).toLocaleString('fr-FR'); }

// ------------------------------------------------------------------ écran titre et braises
const EMB = [];
function titleLoop() {
  const c = $('#embers'); if ($('#title').classList.contains('hidden')) return;
  if (c.width !== innerWidth) { c.width = innerWidth; c.height = innerHeight; }
  const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
  if (!REDUCED) {
    if (EMB.length < 90) EMB.push({ x: rnd(0, c.width), y: c.height + 10, vx: rnd(-12, 12), vy: rnd(-60, -25), r: rnd(1, 2.6), l: rnd(4, 9), t: 0 });
    g.globalCompositeOperation = 'lighter';
    for (let i = EMB.length - 1; i >= 0; i--) {
      const e = EMB[i]; e.t += 1 / 60; e.x += (e.vx + Math.sin(e.t * 2 + i) * 14) / 60; e.y += e.vy / 60;
      const a = Math.max(0, 1 - e.t / e.l);
      g.fillStyle = `rgba(255,${140 + (i % 60)},60,${a})`; g.beginPath(); g.arc(e.x, e.y, e.r, 0, 7); g.fill();
      if (a <= 0 || e.y < -10) EMB.splice(i, 1);
    }
    g.globalCompositeOperation = 'source-over';
  }
  requestAnimationFrame(titleLoop);
}
function openTitle() {
  MODE = 'title';
  show('title'); $('#title').style.backgroundImage = 'url(assets/bg/dusk.png)';
  const l = latestSlot(); $('#bCont').disabled = !l;
  $('#bContSub').textContent = l ? `${l.meta.name} · niveau ${l.meta.lvl} · ${l.meta.where}` : '';
  requestAnimationFrame(titleLoop);
}

// ------------------------------------------------------------------ création du personnage
function openCreate() {
  ac(); sfx('click');
  MODE = 'create';
  UI.create = { cls: 'warrior', at: { for: 8, dex: 8, con: 8, int: 8, sag: 8, cha: 8 }, t: 0, por: null };
  $('#cPor').innerHTML = HERO_POR.map(n => `<button class="pp" data-p="${n}" style="background-image:url(${portraitUrl(n)})" aria-label="Portrait ${n}"></button>`).join('');
  $('#cPor').querySelectorAll('.pp').forEach(b => b.onclick = () => { UI.create.por = +b.dataset.p; sfx('click', .6); refreshCreate(); });
  const box = $('#cClasses'); box.innerHTML = '';
  for (const k in CLASSES) {
    const c = CLASSES[k], d = document.createElement('div');
    d.className = 'cls'; d.dataset.k = k; d.tabIndex = 0; d.setAttribute('role', 'button');
    d.innerHTML = `<canvas width="160" height="150"></canvas><h3>${c.name}</h3><div class="res" style="color:${c.resCol}">${c.resName}</div>`;
    d.onclick = () => { UI.create.cls = k; sfx('click'); refreshCreate(); };
    d.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') d.click(); };
    box.appendChild(d);
  }
  const A = $('#cAttrs'); A.innerHTML = '';
  for (const [k, n, desc] of ATTRS) {
    const r = document.createElement('div'); r.className = 'arow'; r.title = desc;
    r.innerHTML = `<div class="n">${n}<small>${desc}</small></div><button data-d="-1" aria-label="Baisser ${n}">−</button><div class="v" id="cv_${k}"></div><button data-d="1" aria-label="Monter ${n}">+</button><div class="m" id="cm_${k}"></div><div class="cost" id="cc_${k}"></div>`;
    r.querySelectorAll('button').forEach(b => b.onclick = () => { const at = UI.create.at, nv = at[k] + +b.dataset.d; if (nv < ATTR_MIN || nv > ATTR_MAX) return; const old = at[k]; at[k] = nv; if (spent() > POINT_BUY) at[k] = old; else sfx('click', .6); refreshCreate(); });
    A.appendChild(r);
  }
  $('#cName').value = '';
  show('create'); refreshCreate(); createAnim();
  setTimeout(() => $('#cName').focus(), 50);
}
function spent() { let s = 0; for (const k in UI.create.at) s += POINT_COST[UI.create.at[k]]; return s; }
function previewStats(cls, at) {
  const keep = S; const b = { ...at }; for (const k in CLASSES[cls].bonus) b[k] += CLASSES[cls].bonus[k];
  S = { cls, base: b, lvl: 1, eq: {} }; const st = calcStats(); S = keep; return st;
}
function refreshCreate() {
  const C = UI.create, c = CLASSES[C.cls];
  document.querySelectorAll('.cls').forEach(d => d.classList.toggle('on', d.dataset.k === C.cls));
  const por = C.por || c.por; document.querySelectorAll('#cPor .pp').forEach(b => b.classList.toggle('on', +b.dataset.p === por));
  $('#cDesc').innerHTML = `${c.desc}<div class="later">${c.later}</div>`;
  $('#cSkills').innerHTML = [c.lmb, c.rmb, ...c.skills].map(s => `<div class="ic" style="${iconCss(s)}" title="${esc(SKILLS[s].name)} (niveau ${SKILLS[s].lvl}) : ${esc(SKILLS[s].desc)}"></div>`).join('');
  const left = POINT_BUY - spent(); $('#cPts').textContent = left;
  for (const [k] of ATTRS) {
    const b = c.bonus[k] || 0, v = C.at[k] + b;
    const el = $('#cv_' + k); el.textContent = v; el.classList.toggle('bonus', b > 0); el.title = b ? `${C.at[k]} + ${b} (bonus de classe)` : '';
    const m = amod(v); $('#cm_' + k).textContent = (m >= 0 ? '+' : '') + m;
    const nx = C.at[k] + 1; $('#cc_' + k).textContent = nx <= ATTR_MAX ? `suivant : ${POINT_COST[nx] - POINT_COST[C.at[k]]} pt` : 'maximum';
  }
  const st = previewStats(C.cls, C.at);
  const row = (a, b) => `<div><span>${a}</span><b>${b}</b></div>`;
  $('#cDerived').innerHTML = row('Points de vie', st.hpMax) + row(c.resName, c.res === 'mana' ? st.resMax : '100') + row('Endurance', st.stamMax) + row('Puissance', '×' + st.power.toFixed(2)) +
    row('Critique', st.crit.toFixed(1) + ' %') + row('Armure', st.armor) + row('Régén. ressource', '×' + st.resgen.toFixed(2)) + row('Prix marchands', Math.round(st.price * 100) + ' %');
  $('#cWarn').textContent = left > 0 ? `Il reste ${left} point${left > 1 ? 's' : ''} à répartir.` : '';
}
function createAnim() {
  if ($('#create').classList.contains('hidden')) return;
  UI.create.t += 1 / 60;
  document.querySelectorAll('.cls').forEach(d => {
    const cv = d.querySelector('canvas'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height);
    const on = d.dataset.k === UI.create.cls, t = UI.create.t, key = CLASSES[d.dataset.k].sprite;
    const row = on ? Math.floor(t / 1.6) % 8 : 1;
    const anim = on && (t % 6.4) > 4.8 ? 'atk1' : 'idle';
    drawChar(g, key, anim, on ? t : 0.3, 80, 146, row, 2.5, { alpha: on ? 1 : .55 });
  });
  requestAnimationFrame(createAnim);
}
function suggest() { UI.create.at = { ...CLASSES[UI.create.cls].suggest }; sfx('click'); refreshCreate(); }
function startNew() {
  const name = $('#cName').value.trim().replace(/\s+/g, ' ');
  if (!name) { $('#cWarn').textContent = 'Donnez un nom à votre héros.'; $('#cName').focus(); return; }
  if (POINT_BUY - spent() > 0) { $('#cWarn').textContent = 'Répartissez tous vos points d\'attributs.'; return; }
  sfx('accept');
  newState(name, UI.create.cls, UI.create.at, UI.create.por || CLASSES[UI.create.cls].por);
  startGame(true);
}

// ------------------------------------------------------------------ HUD de la carte
function updHud() {
  if (!S) return;
  const c = CLASSES[S.cls];
  $('#pName').textContent = S.name; $('#pClass').textContent = `${S.title ? S.title + ' · ' : ''}${c.name} · niveau ${S.lvl}`;
  $('#pLv').textContent = S.lvl;
  $('#pXp').style.width = (S.lvl >= LEVEL_CAP ? 100 : S.xp / xpNeed(S.lvl) * 100) + '%';
  $('#pXp').parentElement.title = S.lvl >= LEVEL_CAP ? 'Niveau maximum de la région' : `Expérience : ${fmt(S.xp)} / ${fmt(xpNeed(S.lvl))}`;
  $('#pGold').textContent = fmt(S.gold) + ' or';
  $('#hChar').querySelector('.dot')?.remove();
  if (S.pts > 0) $('#hChar').insertAdjacentHTML('beforeend', '<span class="dot"></span>');
  // suivi des quêtes
  const ids = Object.keys(S.qs || {}).filter(id => QUESTS[id] && ['active', 'ready'].includes(S.qs[id].st))
    .sort((a, b) => (S.qs[b].st === 'ready') - (S.qs[a].st === 'ready') || (QUESTS[b].main ? 1 : 0) - (QUESTS[a].main ? 1 : 0)).slice(0, 4);
  let h = '';
  if (!S.qs?.main1) h = '<b>La malédiction du Val</b><div>Parler à Ysolde, sur la place de Brumeval.</div>';
  for (const id of ids) {
    const Q = QUESTS[id], s = S.qs[id];
    h += `<b class="${Q.main ? 'qmain' : ''}">${esc(Q.name)}</b>`;
    if (s.st === 'ready') h += `<div class="qready">→ Retourner voir ${esc(NPCS[Q.turnIn || Q.giver].name)}</div>`;
    else Q.obj.forEach((o, i) => { if (s.p[i] < qNeed(o)) h += `<div>• ${esc(o.txt)}${qNeed(o) > 1 ? ` : ${s.p[i]} / ${qNeed(o)}` : ''}</div>`; });
  }
  $('#questTrack').innerHTML = h || '<div style="color:var(--dim)">Aucune quête en cours.</div>';
  drawPortrait();
}
function drawPortrait() {
  const cv = $('#pPortrait'), g = cv.getContext('2d'); g.clearRect(0, 0, 64, 64);
  const im = porImg(S.por || CLASSES[S.cls].por);
  if (im.complete && im.naturalWidth) { g.imageSmoothingEnabled = true; g.drawImage(im, 0, 0, 64, 64); return; }
  g.imageSmoothingEnabled = false; g.fillStyle = '#1a140f'; g.fillRect(0, 0, 64, 64);
  drawChar(g, CLASSES[S.cls].sprite, 'idle', .2, 32, 92, 1, 1.7);
}
function zoneBanner(name, sub) {
  const z = $('#zoneName'); z.innerHTML = esc(name) + (sub ? `<small>${esc(sub)}</small>` : '');
  z.style.opacity = 1; clearTimeout(z._t); z._t = setTimeout(() => z.style.opacity = 0, 2600);
}

// ------------------------------------------------------------------ infobulles d'objets
function itemTip(it, opts = {}) {
  const R = RARITY[it.rar];
  let h = `<div class="tn r${it.rar}t">${esc(it.name)}</div><div class="tb">${R.name} · ${SLOTS[it.slot]}${it.slot === 'weapon' ? ' (' + it.base + ')' : ''} · niveau ${it.lvl}</div>`;
  if (it.dmg) h += `<div>Dégâts : <b>${it.dmg[0]} – ${it.dmg[1]}</b></div>`;
  if (it.armor) h += `<div>Armure : <b>${it.armor}</b></div>`;
  for (const k in it.aff) h += `<div class="ta">${affText(k, it.aff[k])}</div>`;
  if (it.text) h += `<div class="tu">${esc(it.text)}</div>`;
  const cur = S.eq[it.slot];
  if (opts.cmp && cur && cur !== it) {
    const diff = []; const keys = new Set([...Object.keys(it.aff), ...Object.keys(cur.aff)]);
    if (it.dmg) { const d = (it.dmg[0] + it.dmg[1] - cur.dmg[0] - cur.dmg[1]) / 2; if (d) diff.push([d, 'dégâts moyens']); }
    if (it.armor || cur.armor) { const d = (it.armor || 0) - (cur.armor || 0); if (d) diff.push([d, 'armure']); }
    for (const k of keys) { const d = Math.round(((it.aff[k] || 0) - (cur.aff[k] || 0)) * 10) / 10; if (d) diff.push([d, AFFIXES.find(a => a[0] === k)[1].replace(/^% /, '% ')]); }
    h += `<div class="tc">Comparé à <span class="r${cur.rar}t">${esc(cur.name)}</span> :` + (diff.length ? diff.map(([d, n]) => `<div class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '+' : ''}${Math.round(d * 10) / 10} ${n}</div>`).join('') : '<div>identique</div>') + '</div>';
  }
  if (opts.price) h += `<div class="tp">${opts.price}</div>`;
  if (opts.hint) h += `<div class="tb" style="margin-top:4px">${opts.hint}</div>`;
  return h;
}
function tipAt(e, html) { const t = $('#tip'); t.innerHTML = html; t.classList.remove('hidden'); const w = t.offsetWidth, hh = t.offsetHeight; t.style.left = clamp(e.clientX + 16, 4, innerWidth - w - 4) + 'px'; t.style.top = clamp(e.clientY + 12, 4, innerHeight - hh - 4) + 'px'; }
function tipOff() { $('#tip').classList.add('hidden'); }
function cellHtml(it, lbl, extra = '') { return it ? `<div class="cell r${it.rar}"><div class="ic" style="${iconCss(it.icon)}"></div>${extra}</div>` : `<div class="cell empty" data-lbl="${lbl}"></div>`; }

// ------------------------------------------------------------------ panneaux
function closePanels() { for (const p of ['inv', 'sheet', 'grim', 'shop', 'talk']) $('#' + p).classList.add('hidden'); UI.open = null; tipOff(); }
function togglePanel(name) {
  if (MODE === 'arena') { if (name !== 'opts') return toast('Pas en plein combat.'); }
  if (name === 'journal') name = 'grim';
  if (UI.open === name) { closePanels(); return; }
  dlgClose();
  closePanels();
  UI.open = name; sfx('inv', .7);
  ({ inv: renderInv, sheet: renderSheet, grim: renderGrim, shop: renderShop })[name]();
  $('#' + name).classList.remove('hidden');
}
function renderInv() {
  const p = $('#inv'), st = calcStats();
  const slot = (s, lbl) => { const it = S.eq[s]; return `<div data-eq="${s}">${cellHtml(it, lbl)}</div>`; };
  p.innerHTML = `<button class="x" aria-label="Fermer">×</button>
  <div><h2 style="font-size:26px">${esc(S.name)}</h2><div class="hint">${CLASSES[S.cls].name} de niveau ${S.lvl}</div>
    <div class="doll">
      <div style="grid-row:1">${slot('head', 'Tête')}</div><div style="grid-row:1;grid-column:3">${slot('amulet', 'Amulette')}</div>
      <div style="grid-row:2">${slot('chest', 'Torse')}</div><div style="grid-row:2;grid-column:3">${slot('weapon', 'Arme')}</div>
      <div style="grid-row:3">${slot('hands', 'Mains')}</div><div style="grid-row:3;grid-column:3">${slot('ring', 'Anneau')}</div>
      <div style="grid-row:4">${slot('feet', 'Pieds')}</div><div style="grid-row:4;grid-column:3;font-size:13px;text-align:center;color:var(--dim)">Fioles<br><b style="color:#ff8a7a;font-size:18px">${S.flasks} / ${st.flaskMax}</b></div>
      <canvas id="dollCv" width="150" height="240"></canvas>
    </div>
    <div class="derived" style="margin-top:12px">
      <div><span>PV</span><b>${st.hpMax}</b></div><div><span>Armure</span><b>${st.armor}</b></div>
      <div><span>Dégâts arme</span><b>${st.wmin}–${st.wmax}</b></div><div><span>Critique</span><b>${st.crit.toFixed(1)} %</b></div>
    </div>
  </div>
  <div><h3 style="font-size:22px">Sacoche <span class="hint">(${S.bag.length} / 32)</span></h3>
    <div class="bag" id="bagGrid">${S.bag.map((it, i) => `<div data-bag="${i}">${cellHtml(it)}</div>`).join('')}${'<div class="cell empty" data-lbl=""></div>'.repeat(Math.max(0, 16 - S.bag.length))}</div>
    <div class="invfoot"><span>Clic : équiper · Clic droit : jeter</span><button class="btn small" id="sortBag">Trier</button></div>
  </div>`;
  p.querySelector('.x').onclick = closePanels;
  $('#sortBag').onclick = () => { S.bag.sort((a, b) => b.rar - a.rar || a.slot.localeCompare(b.slot) || b.lvl - a.lvl); renderInv(); };
  const dc = $('#dollCv').getContext('2d'); dc.imageSmoothingEnabled = false; drawChar(dc, CLASSES[S.cls].sprite, 'idle', .3, 75, 236, 1, 2.6);
  p.querySelectorAll('[data-bag]').forEach(el => {
    const i = +el.dataset.bag, it = S.bag[i];
    el.onmousemove = e => tipAt(e, itemTip(it, { cmp: 1, hint: 'Clic : équiper · Clic droit : jeter' }));
    el.onmouseleave = tipOff;
    el.onclick = () => { equip(i); tipOff(); renderInv(); };
    el.oncontextmenu = e => { e.preventDefault(); if (it.rar >= 3 && !confirm(`Jeter ${it.name} ?`)) return; S.bag.splice(i, 1); tipOff(); renderInv(); save(); };
  });
  p.querySelectorAll('[data-eq]').forEach(el => {
    const s = el.dataset.eq, it = S.eq[s]; if (!it) return;
    el.onmousemove = e => tipAt(e, itemTip(it, { hint: 'Clic : ranger dans la sacoche' }));
    el.onmouseleave = tipOff;
    el.onclick = () => { if (S.bag.length >= 32) return toast('Sacoche pleine.'); if (s === 'weapon') return toast('Il vous faut une arme.'); S.bag.push(it); delete S.eq[s]; tipOff(); sfx('equip'); calcStats(); renderInv(); save(); };
  });
}
function equip(i) {
  const it = S.bag[i]; const cur = S.eq[it.slot];
  S.eq[it.slot] = it; S.bag.splice(i, 1); if (cur) S.bag.splice(i, 0, cur);
  sfx('equip'); const st = calcStats(); if (HERO) { HERO.hp = Math.min(HERO.hp, st.hpMax); } S.hp = Math.min(S.hp ?? st.hpMax, st.hpMax); save(); updHud();
}
function addItem(it) { if (S.bag.length >= 32) { const g = Math.round(it.price * .25); S.gold += g; toast(`Sacoche pleine : ${esc(it.name)} vendu ${g} or.`); return false; } S.bag.push(it); return true; }

function renderSheet() {
  const p = $('#sheet'), st = calcStats(), c = CLASSES[S.cls];
  let rows = '';
  for (const [k, n, desc] of ATTRS) {
    const base = S.base[k], tot = st.at[k], m = amod(tot);
    rows += `<div class="arow" title="${desc}"><div class="n">${n}<small>${desc}</small></div><div class="v">${tot}</div><div class="m">${m >= 0 ? '+' : ''}${m}</div><button data-k="${k}" ${S.pts > 0 ? '' : 'disabled'} aria-label="Monter ${n}">+</button><div class="cost">${tot !== base ? `base ${base}` : ''}</div></div>`;
  }
  const L = (a, b) => `<div><span>${a}</span><b>${b}</b></div>`;
  const cut = Math.round(armorCut(st.armor, S.lvl) * 100);
  p.innerHTML = `<button class="x" aria-label="Fermer">×</button>
  <div><h2 style="font-size:26px">${esc(S.name)}</h2><div class="hint">${c.name} de niveau ${S.lvl}${S.lvl < LEVEL_CAP ? ` · ${fmt(S.xp)} / ${fmt(xpNeed(S.lvl))} XP` : ' · niveau maximum du Val'}</div>
    <div class="pts" style="margin:10px 0 4px">Points à répartir : <b>${S.pts}</b></div>${rows}</div>
  <div><h3 style="font-size:22px">Caractéristiques</h3><div class="derived" style="grid-template-columns:1fr">
    ${L('Points de vie', st.hpMax)}${L(c.resName, st.resMax)}${L('Endurance', st.stamMax)}${L('Dégâts de l\'arme', st.wmin + ' – ' + st.wmax)}
    ${L('Puissance (' + ATTRS.find(a => a[0] === c.main)[1] + ')', '×' + st.power.toFixed(2))}${L('Bonus de dégâts', '+' + Math.round((st.dmgMul - 1) * 100) + ' %')}
    ${L('Chance de critique', st.crit.toFixed(1) + ' %')}${L('Dégâts critiques', st.critd + ' %')}${L('Armure', st.armor + ' (−' + cut + ' % à niveau égal)')}
    ${L('Résistance magique', st.magicRes + ' %')}${L('Vol de vie', (st.leech * 100).toFixed(1) + ' %')}${L('Recharge réduite', Math.round(st.cdr * 100) + ' %')}
    ${L('Vitesse', Math.round(st.speed * 100) + ' %')}${L('Régén. ' + c.resName, '×' + st.resgen.toFixed(2))}${L('Prix chez les marchands', Math.round(st.price * 100) + ' %')}
  </div><div class="sep"></div><div class="hint">Ennemis vaincus : ${Object.values(S.kills).reduce((a, b) => a + b, 0)} · Morts : ${S.deaths} · Temps : ${Math.floor(S.time / 60)} min</div></div>`;
  p.querySelector('.x').onclick = closePanels;
  p.querySelectorAll('button[data-k]').forEach(b => b.onclick = () => { if (S.pts <= 0) return; S.base[b.dataset.k]++; S.pts--; sfx('click'); calcStats(); save(); renderSheet(); updHud(); });
}
const KEYS_HTML = `<div><kbd>ZQSD</kbd>/<kbd>WASD</kbd> se déplacer</div><div><kbd>Clic G</kbd> attaque de base</div><div><kbd>Clic D</kbd> technique secondaire</div><div><kbd>Espace</kbd> roulade (invulnérable)</div><div><kbd>1</kbd>…<kbd>6</kbd> techniques</div><div><kbd>R</kbd> boire une fiole</div><div><kbd>E</kbd> parler (village)</div><div><kbd>C</kbd> personnage · <kbd>I</kbd> sacoche</div><div><kbd>J</kbd> grimoire · <kbd>Échap</kbd> menu pause</div><div><kbd>F5</kbd> sauvegarde rapide · <kbd>F9</kbd> chargement rapide</div><div>Carte : clic pour voyager, molette pour zoomer</div>`;
const TOWN = { on: false }; // l'ancien panneau du village a laissé place au village où l'on marche
function closeTown() { }

// ------------------------------------------------------------------ grimoire du héros
const GRIM = { tab: 'epic' };
const GRIM_TABS = [['epic', 'Épopée'], ['quests', 'Quêtes'], ['beasts', 'Bestiaire'], ['ach', 'Hauts faits'], ['skills', 'Aptitudes'], ['inv', 'Inventaire']];
function renderGrim() {
  const p = $('#grim');
  p.innerHTML = `<button class="x" aria-label="Fermer">×</button><nav class="gtabs">${GRIM_TABS.map(([k, n]) => `<button data-t="${k}" class="${GRIM.tab === k ? 'on' : ''}">${n}</button>`).join('')}</nav><div class="gpage"></div>`;
  p.querySelector('.x').onclick = closePanels;
  p.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { sfx('click', .6); if (b.dataset.t === 'inv') return togglePanel('inv'); GRIM.tab = b.dataset.t; renderGrim(); });
  const pg = p.querySelector('.gpage');
  pg.innerHTML = ({ epic: grimEpic, quests: grimQuests, beasts: grimBeasts, ach: grimAch, skills: grimSkills })[GRIM.tab]();
  if (GRIM.tab === 'beasts') pg.querySelectorAll('canvas[data-k]').forEach(cvs => { const k = cvs.dataset.k, F = FOES[k], g = cvs.getContext('2d'); g.imageSmoothingEnabled = false; const known = cvs.dataset.m === '1'; drawChar(g, F.sprite, 'idle', .3, 48, 94, 1, F.boss ? 1.55 : 2.1, known ? (F.tint ? { tint: F.tint, tintA: .35 } : {}) : { flash: 1, flashCol: '#2a2016' }); });
  if (GRIM.tab === 'ach') pg.querySelectorAll('[data-title]').forEach(b => b.onclick = () => { S.title = b.dataset.title || null; sfx('click'); save(); updHud(); renderGrim(); });
  if (GRIM.tab === 'skills') { const b = pg.querySelector('#gSheet'); if (b) b.onclick = () => togglePanel('sheet'); }
}
function grimEpic() {
  const c = CLASSES[S.cls], ch = chapter();
  let h = `<h2>L'épopée de ${esc(S.name)}</h2><div class="gsub">${S.title ? esc(S.title) + ' · ' : ''}${c.name} de niveau ${S.lvl} · ${S.chron.length} page${S.chron.length > 1 ? 's' : ''}</div>`;
  for (let i = 0; i <= ch; i++) {
    const es = S.chron.filter(e => e.c === i);
    h += `<h3 class="chap">Chapitre ${CHAPTERS[i]}</h3>`;
    if (!es.length) { h += '<p class="gempty">Ces pages restent à écrire.</p>'; continue; }
    h += es.map((e, k) => `<p class="ep ${e.k}${k === 0 ? ' first' : ''}">${esc(e.t)}</p>`).join('');
  }
  if (ch < CHAPTERS.length - 1) h += `<h3 class="chap dim">Chapitre ${CHAPTERS[ch + 1]}</h3><p class="gempty">…</p>`;
  return h;
}
function grimQuests() {
  const ids = Object.keys(S.qs).filter(id => QUESTS[id]);
  const open = ids.filter(id => ['active', 'ready'].includes(S.qs[id].st)).sort((a, b) => (QUESTS[b].main ? 1 : 0) - (QUESTS[a].main ? 1 : 0));
  const done = ids.filter(id => S.qs[id].st === 'done');
  let h = `<h2>Quêtes</h2><div class="gsub">${open.length} en cours · ${done.length} accomplie${done.length > 1 ? 's' : ''}</div>`;
  if (!open.length) h += `<p class="gempty">Aucune quête en cours. ${S.qs.main1 ? '' : 'Ysolde vous attend sur la place de Brumeval.'}</p>`;
  for (const id of open) {
    const Q = QUESTS[id], s = S.qs[id], N = NPCS[Q.turnIn || Q.giver];
    h += `<div class="gq ${Q.main ? 'main' : ''}"><div class="gqp" style="background-image:url(${portraitUrl(NPCS[Q.giver].por)})"></div><div><div class="gqc">${esc(Q.chain)}</div><b>${esc(Q.name)}</b>
      ${Q.obj.map((o, i) => { const ok = s.p[i] >= qNeed(o); return `<div class="gqo ${ok ? 'ok' : ''}">${ok ? '✓' : '•'} ${esc(o.txt)}${qNeed(o) > 1 ? ` : ${Math.min(s.p[i], qNeed(o))} / ${qNeed(o)}` : ''}</div>`; }).join('')}
      ${s.st === 'ready' ? `<div class="gqr">Retournez voir ${esc(N.name)} à Brumeval.</div>` : ''}</div></div>`;
  }
  const av = Object.keys(QUESTS).filter(id => qState(id) === 'avail' && !QUESTS[id].repeat);
  if (av.length) h += `<h3 class="chap">On cherche de l'aide à Brumeval</h3><p class="gempty">${av.map(id => `${esc(NPCS[QUESTS[id].giver].name)} : <i>${esc(QUESTS[id].name)}</i>`).join(' · ')}</p>`;
  if (done.length) h += `<h3 class="chap">Accomplies</h3><p class="gdone">${done.map(id => esc(QUESTS[id].name)).join(' · ')}</p>`;
  return h;
}
function grimBeasts() {
  const keys = Object.keys(BEAST);
  const known = keys.filter(k => S.met[k] || S.kills[k]).length;
  let h = `<h2>Bestiaire du Val</h2><div class="gsub">${known} / ${keys.length} créatures rencontrées · ${fmt(totalKills())} ennemis vaincus</div><div class="gbeasts">`;
  for (const k of keys) {
    const F = FOES[k], B = BEAST[k], m = !!(S.met[k] || S.kills[k]), n = S.kills[k] || 0, tip = n >= 5 || (B.boss && n);
    h += `<div class="gb ${m ? '' : 'unk'} ${B.boss ? 'boss' : ''}"><canvas width="96" height="100" data-k="${k}" data-m="${m ? 1 : 0}"></canvas><div><b>${m ? esc(F.name) : '???'}</b>${B.boss ? '<span class="gtag">gardien</span>' : ''}
      <div class="gk">${m ? (B.boss ? (n ? 'Vaincu' : 'Rencontré, jamais vaincu') : `${fmt(n)} abattu${n > 1 ? 's' : ''}`) : 'Jamais rencontré'}</div>
      ${m ? `<p>${esc(B.lore)}</p>` : '<p class="gempty">Une silhouette dans la brume.</p>'}
      ${m ? (tip ? `<p class="gtip">Point faible : ${esc(B.tip)}</p>` : `<p class="gtip dim">Point faible : ${B.boss ? 'vainquez-le pour l\'apprendre' : 'abattez-en 5 pour l\'apprendre'}.</p>`) : ''}</div></div>`;
  }
  return h + '</div>';
}
function grimAch() {
  const got = ACH.filter(A => S.ach[A.id]).length;
  let h = `<h2>Hauts faits</h2><div class="gsub">${got} / ${ACH.length} accomplis</div>`;
  const ts = S.titles || [];
  h += `<div class="gtitles"><span>Titre porté :</span> <button data-title="" class="${S.title ? '' : 'on'}">aucun</button>${ts.map(t => `<button data-title="${esc(t)}" class="${S.title === t ? 'on' : ''}">${esc(t)}</button>`).join('')}</div><div class="gach">`;
  for (const A of ACH) {
    const [v, n] = A.prog(), ok = S.ach[A.id], k = clamp(v / n, 0, 1);
    h += `<div class="ga ${ok ? 'ok' : ''}"><div class="gai">${ok ? '★' : '☆'}</div><div><b>${esc(A.name)}</b><div class="gad">${esc(A.desc)}</div>
      <div class="gabar"><i style="width:${k * 100}%"></i></div><div class="gar">${ok ? 'Accompli' : `${fmt(Math.min(v, n))} / ${fmt(n)}`}${A.title ? ` · titre « ${esc(A.title)} »` : ''}${A.reward ? ` · objet ${RARITY[A.reward.rar].name.toLowerCase()}` : ''}</div></div></div>`;
  }
  return h + '</div>';
}
function grimSkills() {
  const c = CLASSES[S.cls], st = calcStats();
  let h = `<h2>Aptitudes</h2><div class="gsub">${c.name} · ressource : ${c.resName}</div><div class="gattrs">`;
  for (const [k, n] of ATTRS) { const m = amod(st.at[k]); h += `<div><span>${n}</span><b>${st.at[k]}</b><small>${m >= 0 ? '+' : ''}${m}</small></div>`; }
  h += `</div><p style="text-align:center"><button class="btn small" id="gSheet">Fiche du personnage${S.pts ? ` (${S.pts} point${S.pts > 1 ? 's' : ''} à répartir)` : ''}</button></p><h3 class="chap">Techniques</h3><div class="gskills">`;
  for (const k of [c.lmb, c.rmb, ...c.skills]) {
    const K = SKILLS[k], lock = K.lvl > S.lvl, key = k === c.lmb ? 'Clic G' : k === c.rmb ? 'Clic D' : String(c.skills.indexOf(k) + 1);
    h += `<div class="gs ${lock ? 'lock' : ''}"><div class="ic" style="${iconCss(k)}"></div><div><b>${esc(K.name)}</b> <span class="gtag">${key}</span>${lock ? `<span class="gtag lockt">niveau ${K.lvl}</span>` : ''}
      <div class="gad">${K.cost ? `${K.cost} ${c.resName.toLowerCase()} · ` : ''}${K.cd ? `recharge ${K.cd} s` : 'sans recharge'}</div><p>${esc(K.desc)}</p></div></div>`;
  }
  return h + `</div><h3 class="chap">Commandes</h3><div class="keys">${KEYS_HTML}</div>`;
}

// ------------------------------------------------------------------ portraits peints
const PORIMG = {};
function porImg(n) { if (!PORIMG[n]) { const im = new Image(); im.onload = () => { if (S) drawPortrait(); }; im.src = portraitUrl(n); PORIMG[n] = im; } return PORIMG[n]; }
const HERO_POR = [27, 23, 28, 1, 45, 48, 21, 10, 14, 22, 32, 41, 49, 6, 30, 38, 24, 17, 5, 2, 11, 31];

// ------------------------------------------------------------------ marchand
function shopStock() {
  if (UI.shopLvl === S.lvl && UI.shopStock.length) return UI.shopStock;
  UI.shopLvl = S.lvl; UI.shopStock = [];
  for (let i = 0; i < 10; i++) UI.shopStock.push(genItem(S.lvl + irnd(-1, 1), Math.random() < .25 ? 2 : 1));
  return UI.shopStock;
}
function renderShop() {
  const p = $('#shop'), st = calcStats(), stock = shopStock();
  const buyP = it => Math.round(it.price * 2.2 * st.price), sellP = it => Math.round(it.price * .45 / st.price);
  p.innerHTML = `<button class="x" aria-label="Fermer">×</button>
  <div><h2 style="font-size:26px">Échoppe de Tobin</h2><div class="hint">Le stock change quand vous gagnez un niveau.</div>
    <div class="shopgrid">${stock.map((it, i) => `<div data-buy="${i}">${cellHtml(it, '', `<span class="price">${buyP(it)}</span>`)}</div>`).join('')}</div>
    <div class="sep"></div><div class="hint">Fioles vides ? Reposez-vous à l'auberge. Bors, le forgeron, peut en souffler de nouvelles.</div></div>
  <div><h3 style="font-size:22px">Votre sacoche <span class="hint">(clic : vendre)</span></h3>
    <div class="shopgrid">${S.bag.map((it, i) => `<div data-sell="${i}">${cellHtml(it, '', `<span class="price">${sellP(it)}</span>`)}</div>`).join('')}</div>
    <div class="invfoot"><span class="gold">${fmt(S.gold)} or</span><button class="btn small" id="sellCommon">Vendre les objets communs</button></div></div>`;
  p.querySelector('.x').onclick = closePanels;
  p.querySelectorAll('[data-buy]').forEach(el => { const i = +el.dataset.buy, it = stock[i];
    el.onmousemove = e => tipAt(e, itemTip(it, { cmp: 1, price: `Prix : ${buyP(it)} or` })); el.onmouseleave = tipOff;
    el.onclick = () => { if (S.gold < buyP(it)) return toast('Pas assez d\'or.'); if (S.bag.length >= 32) return toast('Sacoche pleine.'); S.gold -= buyP(it); stock.splice(i, 1); S.bag.push(it); sfx('coin'); tipOff(); save(); updHud(); renderShop(); }; });
  p.querySelectorAll('[data-sell]').forEach(el => { const i = +el.dataset.sell, it = S.bag[i];
    el.onmousemove = e => tipAt(e, itemTip(it, { cmp: 1, price: `Vente : ${sellP(it)} or` })); el.onmouseleave = tipOff;
    el.onclick = () => { if (it.rar >= 3 && !confirm(`Vendre ${it.name} ?`)) return; S.gold += sellP(it); S.bag.splice(i, 1); sfx('coin'); tipOff(); save(); updHud(); renderShop(); }; });
  $('#sellCommon').onclick = () => { let g = 0; S.bag = S.bag.filter(it => { if (it.rar === 0) { g += sellP(it); return false; } return true; }); if (g) { S.gold += g; sfx('coin'); toast(`+${g} or`); } save(); updHud(); renderShop(); };
}

// ------------------------------------------------------------------ superposition (victoire, mort, choix)
function overlay(html, buttons) {
  const o = $('#overlay'), b = $('#overBox'); b.innerHTML = html + '<div class="ob" style="display:flex;gap:10px;justify-content:center;margin-top:16px"></div>';
  const row = b.querySelector('.ob');
  for (const [lbl, fn, cls] of buttons) { const x = document.createElement('button'); x.className = 'btn' + (cls ? ' ' + cls : ''); x.textContent = lbl; x.onclick = () => { sfx('click'); o.classList.add('hidden'); UI.over = false; tipOff(); fn(); }; row.appendChild(x); }
  o.classList.remove('hidden'); UI.over = true;
  setTimeout(() => row.querySelector('button')?.focus(), 30);
  return b;
}
function overlayOff() { $('#overlay').classList.add('hidden'); UI.over = false; }

// ------------------------------------------------------------------ options
function openOpts(fromPause) {
  const p = $('#opts'); PAUSED = PAUSED || !!fromPause;
  if (fromPause) $('#pause').classList.add('hidden');
  p.innerHTML = `<button class="x" aria-label="Fermer">×</button><h2 style="font-size:28px">Options</h2>
  <label>Musique <input type="checkbox" id="oMus" ${OPTS.music ? 'checked' : ''}></label>
  <label>Sons <input type="checkbox" id="oSnd" ${OPTS.sound ? 'checked' : ''}></label>
  <label>Volume <input type="range" id="oVol" min="0" max="1" step=".05" value="${OPTS.vol}"></label>
  <div class="sep"></div><div class="keys">${KEYS_HTML}</div><div class="sep"></div>
  <div style="display:flex;justify-content:flex-end"><button class="btn small" id="oBack">Retour</button></div>`;
  const close = () => {
    p.classList.add('hidden'); localStorage.setItem('brumeval-opts', JSON.stringify(OPTS));
    if (fromPause && inGame()) { PAUSE.confirm = null; renderPause(); $('#pause').classList.remove('hidden'); } else PAUSED = false;
  };
  p._close = close;
  p.querySelector('.x').onclick = close; $('#oBack').onclick = close;
  $('#oMus').onchange = e => { OPTS.music = e.target.checked; const k = MUS.key; MUS.key = null; music(OPTS.music ? k : null); if (!OPTS.music) MUS.key = k; };
  $('#oSnd').onchange = e => { OPTS.sound = e.target.checked; if (!OPTS.sound) ambience(null); };
  $('#oVol').oninput = e => { OPTS.vol = +e.target.value; if (MUS.cur) MUS.cur.volume = .42 * OPTS.vol; if (MUS.amb) MUS.amb.volume = .25 * OPTS.vol; };
  p.classList.remove('hidden');
  setTimeout(() => $('#oBack').focus(), 30);
}

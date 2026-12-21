// Interface : écran titre, création du personnage, fenêtres (inventaire, personnage, journal, village, marchand), infobulles.
'use strict';
const UI = { open: null, create: null, shopStock: [] };
function show(id) { for (const s of ['boot', 'title', 'create', 'game']) $('#' + s).classList.toggle('hidden', s !== id); }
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
  $('#bCont').disabled = !loadSave();
  requestAnimationFrame(titleLoop);
}

// ------------------------------------------------------------------ création du personnage
function openCreate() {
  ac(); sfx('click');
  MODE = 'create';
  UI.create = { cls: 'warrior', at: { for: 8, dex: 8, con: 8, int: 8, sag: 8, cha: 8 }, t: 0 };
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
  newState(name, UI.create.cls, UI.create.at);
  startGame(true);
}

// ------------------------------------------------------------------ HUD de la carte
function updHud() {
  if (!S) return;
  const c = CLASSES[S.cls];
  $('#pName').textContent = S.name; $('#pClass').textContent = `${c.name} · niveau ${S.lvl}`;
  $('#pLv').textContent = S.lvl;
  $('#pXp').style.width = (S.lvl >= LEVEL_CAP ? 100 : S.xp / xpNeed(S.lvl) * 100) + '%';
  $('#pXp').parentElement.title = S.lvl >= LEVEL_CAP ? 'Niveau maximum de la région' : `Expérience : ${fmt(S.xp)} / ${fmt(xpNeed(S.lvl))}`;
  $('#pGold').textContent = fmt(S.gold) + ' or';
  $('#hChar').querySelector('.dot')?.remove();
  if (S.pts > 0) $('#hChar').insertAdjacentHTML('beforeend', '<span class="dot"></span>');
  // suivi de quête
  const q = QUESTS.main.steps[S.q.main];
  let h = `<b>${QUESTS.main.name}</b><div>${q}</div>`;
  if (S.q.main === 1) h += `<div style="color:var(--dim)">Niveau ${S.lvl} / 10</div>`;
  for (const k of ['tobin', 'bors', 'guardians']) { const v = S.q[k]; if (v != null && v >= 0 && v < QUESTS[k].goal) h += `<div>• ${QUESTS[k].text} : ${v} / ${QUESTS[k].goal}</div>`; else if (v != null && v >= QUESTS[k].goal && !S.q[k + '_done']) h += `<div style="color:var(--gold2)">• ${QUESTS[k].name} : à rendre à Brumeval</div>`; }
  $('#questTrack').innerHTML = h;
  drawPortrait();
}
function drawPortrait() {
  const cv = $('#pPortrait'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 64, 64);
  const gr = g.createRadialGradient(32, 40, 4, 32, 40, 40); gr.addColorStop(0, '#3a2e22'); gr.addColorStop(1, '#0e0b09'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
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
function closePanels() { for (const p of ['inv', 'sheet', 'journal', 'shop', 'talk']) $('#' + p).classList.add('hidden'); UI.open = null; tipOff(); }
function togglePanel(name) {
  if (MODE === 'arena') { if (name !== 'opts') return toast('Pas en plein combat.'); }
  if (UI.open === name) { closePanels(); if (TOWN.on) openTown(); return; }
  closePanels(); if (name !== 'shop' && name !== 'talk') $('#town').classList.add('hidden');
  UI.open = name; sfx('inv', .7);
  ({ inv: renderInv, sheet: renderSheet, journal: renderJournal, shop: renderShop })[name]();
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
function renderJournal() {
  const p = $('#journal');
  const m = QUESTS.main;
  let h = `<button class="x" aria-label="Fermer">×</button><h2 style="font-size:28px">Journal</h2>
  <div class="q"><b>${m.name}</b>${m.steps.map((s, i) => i <= S.q.main ? `<div style="${i < S.q.main ? 'text-decoration:line-through;opacity:.6' : ''}">${i < S.q.main ? '✓' : '•'} ${s}</div>` : '').join('')}</div>`;
  for (const k of ['tobin', 'bors', 'guardians']) {
    const Q = QUESTS[k], v = S.q[k]; if (v == null) continue; const done = S.q[k + '_done'];
    h += `<div class="q ${done ? 'done' : ''}"><b>${Q.name}</b><div>${Q.text} : ${Math.min(v, Q.goal)} / ${Q.goal}${done ? ' · terminée' : v >= Q.goal ? ' · <span style="color:var(--gold2)">à rendre à Brumeval</span>' : ''}</div></div>`;
  }
  h += `<div class="sep"></div><h3>Le Val de Brumeval</h3><p class="hint">Une brume maudite recouvre le Val depuis que le mage Malkar s'est enfermé dans sa tour, au nord. Les morts se relèvent, les brigands pillent les routes. Le Col du Nord, seul chemin vers le reste du monde, est scellé tant que la malédiction dure.</p>
  <h3>Commandes</h3><div class="keys">${KEYS_HTML}</div>`;
  p.innerHTML = h; p.querySelector('.x').onclick = closePanels;
}
const KEYS_HTML = `<div><kbd>ZQSD</kbd>/<kbd>WASD</kbd> se déplacer</div><div><kbd>Clic G</kbd> attaque de base</div><div><kbd>Clic D</kbd> technique secondaire</div><div><kbd>Espace</kbd> roulade (invulnérable)</div><div><kbd>1</kbd>…<kbd>6</kbd> techniques</div><div><kbd>R</kbd> boire une fiole</div><div><kbd>C</kbd> personnage · <kbd>I</kbd> sacoche</div><div><kbd>J</kbd> journal · <kbd>Échap</kbd> pause</div><div>Carte : clic pour voyager, molette pour zoomer</div>`;

// ------------------------------------------------------------------ village de Brumeval
const TOWN = { on: false, t: 0, cv: null };
function openTown() {
  closePanels(); TOWN.on = true; music('town'); ambience('amb_town');
  const p = $('#town'); p.classList.remove('hidden');
  const inn = 10 + S.lvl * 2;
  const qs = townQuestState();
  p.innerHTML = `<div><canvas id="townCv" width="640" height="400"></canvas><div class="hint" style="margin-top:6px">Brumeval, dernier village libre du Val. Les feux brûlent jour et nuit pour tenir la brume à distance.</div></div>
  <div class="tmenu"><h2 style="font-size:32px">Brumeval</h2>
    <button class="btn" data-a="ysolde">Ysolde, la gardienne des feux<small>${qs.ysolde}</small></button>
    <button class="btn" data-a="inn">Auberge du Chaudron<small>Se reposer (${inn} or) : soins, fioles, sauvegarde. Les ennemis du Val reviennent.</small></button>
    <button class="btn" data-a="tobin">Échoppe de Tobin<small>${qs.tobin}</small></button>
    <button class="btn" data-a="bors">Forge de Bors<small>${qs.bors}</small></button>
    <div class="sep"></div>
    <button class="btn" data-a="leave">Reprendre la route</button>
  </div>`;
  p.querySelectorAll('[data-a]').forEach(b => b.onclick = () => townAction(b.dataset.a, inn));
  TOWN.cv = $('#townCv'); townDraw();
}
function townQuestState() {
  const r = {};
  r.ysolde = S.q.main === 0 ? '<b style="color:var(--gold2)">! Elle vous attend</b>' : S.q.main === 1 ? `La malédiction (niveau ${S.lvl} / 10)` : S.q.main === 2 ? 'La tour vous attend' : 'Le Val est libre';
  r.tobin = 'Acheter et vendre' + (S.q.tobin == null ? ' · <b style="color:var(--gold2)">! quête</b>' : S.q.tobin >= QUESTS.tobin.goal && !S.q.tobin_done ? ' · <b style="color:var(--gold2)">? quête terminée</b>' : '');
  r.bors = 'Fioles et contrats' + (S.q.bors == null ? ' · <b style="color:var(--gold2)">! quête</b>' : S.q.bors >= QUESTS.bors.goal && !S.q.bors_done ? ' · <b style="color:var(--gold2)">? quête terminée</b>' : '') + (S.q.guardians != null && S.q.guardians >= 3 && !S.q.guardians_done ? ' · <b style="color:var(--gold2)">? gardiens</b>' : '');
  return r;
}
function townAction(a, inn) {
  sfx('click');
  if (a === 'leave') { closeTown(); return; }
  if (a === 'inn') {
    if (S.gold < inn) return toast('Pas assez d\'or.');
    S.gold -= inn; S.hp = P.hpMax; S.flasks = P.flaskMax; S.dead = {}; sfx('bless'); save(); updHud();
    toast('Vous dormez au coin du feu. PV et fioles restaurés, partie sauvegardée.', true); return;
  }
  if (a === 'tobin') {
    if (S.q.tobin == null) return talk('Tobin, marchand', "Les brigands de Varek pillent mes charrettes sur la route de l'est. Si vous en abattez six, je vous paierai bien. Et revenez me voir : j'achète tout ce que vous rapportez.", [['J\'accepte.', () => { S.q.tobin = 0; sfx('accept'); updHud(); openTown(); }], ['Montre-moi tes marchandises.', () => togglePanel('shop')]]);
    if (S.q.tobin >= QUESTS.tobin.goal && !S.q.tobin_done) return reward('tobin', 'Tobin, marchand', 'Six brigands de moins ! La route respire. Voici votre dû, et une pièce de ma réserve.');
    return togglePanel('shop');
  }
  if (a === 'bors') {
    if (S.q.guardians != null && S.q.guardians >= 3 && !S.q.guardians_done) return reward('guardians', 'Bors, forgeron', "Varek, le Champion d'os, la Mère des goules… Tous tombés. Vous êtes prêt pour la tour. Prenez ceci, c'est mon meilleur ouvrage.");
    if (S.q.bors == null) return talk('Bors, forgeron', "Les morts sortent du bois et du marais chaque nuit. Abattez-en dix. En échange, je peux renforcer vos fioles : une fiole de plus, ça sauve des vies.", [['Marché conclu.', () => { S.q.bors = 0; sfx('accept'); updHud(); openTown(); }], ['Plus tard.', openTown]]);
    if (S.q.bors >= QUESTS.bors.goal && !S.q.bors_done) return reward('bors', 'Bors, forgeron', "Dix morts rendus à la terre. Bien. Voici votre paie.");
    const cost = 250 + (S.flaskBonus || 0) * 450, can = (S.flaskBonus || 0) < 2;
    return talk('Bors, forgeron', can ? `Je peux souffler une fiole de plus pour vous : ${cost} or.` : 'Vous portez déjà autant de fioles que je sais en faire.', [
      ...(can ? [[`Acheter une fiole (${cost} or)`, () => { if (S.gold < cost) { toast('Pas assez d\'or.'); return openTown(); } S.gold -= cost; S.flaskBonus = (S.flaskBonus || 0) + 1; calcStats(); S.flasks = P.flaskMax; sfx('coin'); save(); updHud(); toast('Fioles max : ' + P.flaskMax, true); openTown(); }]] : []),
      ...(S.q.guardians == null && S.lvl >= 4 ? [['Des conseils pour la tour ?', () => { S.q.guardians = 0; for (const b of ['varek', 'champion', 'matron']) if (S.bosses[b]) S.q.guardians++; sfx('accept'); talk('Bors, forgeron', "Malkar tire sa force de trois gardiens : Varek au camp de l'est, le Champion d'os des ruines et la Mère des goules dans la crypte du marais. Abattez-les, et vous serez prêt.", [['Compris.', openTown]]); updHud(); }]] : []),
      ['Au revoir.', openTown]]);
  }
  if (a === 'ysolde') {
    if (S.q.main === 0) return talk('Ysolde, gardienne des feux', `Un voyageur, enfin… ${esc(S.name)}, c'est bien ça ? Le mage Malkar a jeté la brume sur le Val. Sa tour se dresse au nord, mais son sceau repousse quiconque n'est pas assez fort. Battez-vous, apprenez, et quand vous aurez atteint le <b>niveau 10</b>, allez briser la malédiction. Alors le Col du Nord s'ouvrira.`, [['Je lèverai la malédiction.', () => { S.q.main = 1; sfx('accept'); if (S.lvl >= 10) S.q.main = 2; updHud(); save(); openTown(); }]]);
    if (S.q.main === 1) return talk('Ysolde, gardienne des feux', `Vous êtes de niveau ${S.lvl}. Le sceau de la tour ne cédera qu'au niveau 10. Les brigands des champs sont plus faibles que les morts du bois ; les ruines et le marais sont mortels. Reposez-vous à l'auberge quand vos fioles sont vides.`, [['Je reviendrai.', openTown]]);
    if (S.q.main === 2) return talk('Ysolde, gardienne des feux', 'Je sens le sceau faiblir devant vous. Allez à la tour, au nord. Que les braises vous gardent.', [['En route.', openTown]]);
    return talk('Ysolde, gardienne des feux', 'La brume se retire. Le Col du Nord est ouvert : le monde vous attend. (La suite de l\'aventure arrive bientôt.)', [['Merci, Ysolde.', openTown]]);
  }
}
function reward(k, who, text) {
  const Q = QUESTS[k]; S.q[k + '_done'] = 1;
  const its = []; for (let i = 0; i < Q.reward.item; i++) { const it = genItem(S.lvl + 1, k === 'guardians' ? 3 : 2); its.push(it); addItem(it); }
  S.gold += Q.reward.gold; gainXp(Math.round(xpNeed(S.lvl) * .3)); sfx('quest'); save(); updHud();
  talk(who, text + `<div class="loot">${its.map(it => `<span class="r${it.rar}t">${esc(it.name)}</span>`).join(' · ')}</div><span style="color:var(--gold2)">+${Q.reward.gold} or</span>`, [['Merci.', openTown]]);
}
function talk(who, text, choices) {
  const p = $('#talk'); $('#town').classList.add('hidden');
  p.innerHTML = `<div class="who">${esc(who)}</div><div class="txt">${text}</div><div class="ch"></div>`;
  const ch = p.querySelector('.ch');
  choices.forEach(([lbl, fn], i) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = `${i + 1}. ${lbl}`; b.onclick = () => { sfx('click'); p.classList.add('hidden'); UI.open = null; fn(); }; ch.appendChild(b); });
  p.classList.remove('hidden'); UI.open = 'talk';
}
function closeTown() { TOWN.on = false; closePanels(); $('#town').classList.add('hidden'); music('world'); ambience('amb_forest'); WM.leaveTown = 1.2; }
// vignette isométrique du village
const TOWN_OBJ = [['hs_a', 2, 1, 1], ['hs_b', 9, 0, 1], ['hs_d', 2, 9, 1], ['hs_c', 10, 9, 1], ['well', 7, 7], ['stall', 6, 3], ['barrels', 5, 9], ['cart', 11, 6], ['oak', 0, 7], ['pine', 14, 3], ['oak2', 14, 9], ['torch', 5, 6], ['torch', 9, 6], ['hay', 13, 13], ['crate', 8, 11], ['sign', 4, 5], ['bush', 1, 12]];
function townDraw() {
  if (!TOWN.on || !TOWN.cv) return;
  TOWN.t += 1 / 60;
  const g = TOWN.cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const sky = g.createLinearGradient(0, 0, 0, 400); sky.addColorStop(0, '#1c2530'); sky.addColorStop(1, '#0d0f12'); g.fillStyle = sky; g.fillRect(0, 0, 640, 400);
  const ox = 320, oy = 40, iso2 = (u, v) => ({ x: ox + (u - v) * 32, y: oy + (u + v) * 16 });
  for (let s = 0; s < 32; s++) for (let u = 0; u < 16; u++) {
    const v = s - u; if (v < 0 || v >= 16) continue;
    const d = Math.hypot(u - 7.5, v - 7.5), h = hash(u, v, 5);
    const n = d < 4.2 ? 'g_cob' + (1 + Math.floor(h * 4)) : (u === 7 || v === 7 || u === 8 || v === 8) ? 'g_dirt' + (1 + Math.floor(h * 4)) : 'g_grass' + (1 + Math.floor(h * 4));
    const a = FTS[n], im = IMG['fts/' + n], p = iso2(u, v); if (im) g.drawImage(im, Math.round(p.x - a[0]), Math.round(p.y - a[1]));
    if (n.startsWith('g_grass') && hash(u, v, 9) < .3) { const t = 'g_tuft' + (1 + Math.floor(hash(u, v, 3) * 6)); const im2 = IMG['fts/' + t]; if (im2) g.drawImage(im2, Math.round(p.x - FTS[t][0]), Math.round(p.y - FTS[t][1])); }
  }
  const list = TOWN_OBJ.map(([n, u, v, house]) => ({ n, u, v, house, d: house ? u + v + 4 : u + v + 1 }));
  list.push({ npc: 'vil1', u: 7.5, v: 5.2, d: 12.7, row: 1 }, { npc: 'vil2', u: 11, v: 8, d: 19, row: 3 }, { npc: 'vil3', u: 5.6, v: 4, d: 9.6, row: 2 });
  list.sort((a, b) => a.d - b.d);
  const lamps = [];
  for (const o of list) {
    if (o.npc) { const p = iso2(o.u, o.v); drawChar(g, o.npc, 'idle', TOWN.t, p.x, p.y, o.row, 1); continue; }
    const a = FTS[o.n], im = IMG['fts/' + o.n]; if (!a || !im) continue;
    const p = o.house ? iso2(o.u, o.v) : iso2(o.u + .5, o.v + .5);
    if (o.n === 'torch') { const pa = FTS.post, pi = IMG['fts/post']; if (pi) g.drawImage(pi, p.x - pa[0], p.y - pa[1]); const f = Math.floor(TOWN.t * 12 + o.u) % a[2]; g.drawImage(im, f * a[3], 0, a[3], im.height, p.x - a[0], p.y - a[1], a[3], im.height); lamps.push([p.x, p.y - 50]); }
    else g.drawImage(im, Math.round(p.x - a[0]), Math.round(p.y - a[1]));
  }
  // lueur du soir
  g.globalCompositeOperation = 'multiply'; g.fillStyle = '#6b7aa0'; g.fillRect(0, 0, 640, 400);
  g.globalCompositeOperation = 'lighter';
  for (const [x, y] of lamps) { const r = g.createRadialGradient(x, y, 2, x, y, 90 + Math.sin(TOWN.t * 7 + x) * 4); r.addColorStop(0, 'rgba(255,170,80,.55)'); r.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = r; g.fillRect(x - 100, y - 100, 200, 200); }
  g.globalCompositeOperation = 'source-over';
  requestAnimationFrame(townDraw);
}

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
  p.querySelector('.x').onclick = () => { closePanels(); openTown(); };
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
function openOpts() {
  const p = $('#opts'); PAUSED = true;
  p.innerHTML = `<button class="x" aria-label="Fermer">×</button><h2 style="font-size:28px">Options</h2>
  <label>Musique <input type="checkbox" id="oMus" ${OPTS.music ? 'checked' : ''}></label>
  <label>Sons <input type="checkbox" id="oSnd" ${OPTS.sound ? 'checked' : ''}></label>
  <label>Volume <input type="range" id="oVol" min="0" max="1" step=".05" value="${OPTS.vol}"></label>
  <div class="sep"></div><div class="keys">${KEYS_HTML}</div><div class="sep"></div>
  <div style="display:flex;gap:8px;justify-content:space-between">${S && MODE !== 'title' ? '<button class="btn small" id="oSave">Sauvegarder et quitter</button>' : ''}<button class="btn small" id="oBack">Reprendre</button></div>`;
  const close = () => { p.classList.add('hidden'); PAUSED = false; localStorage.setItem('brumeval-opts', JSON.stringify(OPTS)); };
  p.querySelector('.x').onclick = close; $('#oBack').onclick = close;
  $('#oMus').onchange = e => { OPTS.music = e.target.checked; const k = MUS.key; MUS.key = null; music(OPTS.music ? k : null); if (!OPTS.music) MUS.key = k; };
  $('#oSnd').onchange = e => { OPTS.sound = e.target.checked; if (!OPTS.sound) ambience(null); };
  $('#oVol').oninput = e => { OPTS.vol = +e.target.value; if (MUS.cur) MUS.cur.volume = .42 * OPTS.vol; if (MUS.amb) MUS.amb.volume = .25 * OPTS.vol; };
  if ($('#oSave')) $('#oSave').onclick = () => { close(); if (MODE === 'arena') { toast('Impossible de fuir un combat.'); return; } save(); location.reload(); };
  p.classList.remove('hidden');
}

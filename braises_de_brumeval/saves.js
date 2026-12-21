// Sauvegardes : emplacements multiples, menu pause (Échap), écran Charger / Sauvegarder, retour au menu, quitter.
'use strict';
const SAVE_PFX = 'brumeval-save-', META_PFX = 'brumeval-meta-', MAN_SLOTS = 5;
const LEGACY_KEY = 'braises-brumeval-v2';

// ------------------------------------------------------------------ stockage
function gameId() { if (!S.gid) S.gid = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); return S.gid; }
function whereLabel(s, mode) {
  if (mode === 'village' || s.inVil) return 'Village de Brumeval';
  let best = null, bd = 170;
  for (const p of PLACES) { const d = Math.hypot(p.x - s.pos.x, p.y - s.pos.y); if (d < bd) { bd = d; best = p; } }
  return best ? best.name : 'Le Val de Brumeval';
}
function saveMeta(ext) {
  return { name: S.name, cls: S.cls, lvl: S.lvl, por: S.por || (CLASSES[S.cls] && CLASSES[S.cls].por), title: S.title || null, where: whereLabel(S, ext ? null : MODE), time: Math.round(S.time || 0), at: Date.now(), gold: Math.round(S.gold), ch: S.qs ? chapter() : 0, deaths: S.deaths || 0, gid: gameId() };
}
function writeSlot(key, ext) {
  if (!ext && typeof WM !== 'undefined' && WM.seen) S.fog = fogEncode(WM.seen);
  try {
    localStorage.setItem(SAVE_PFX + key, JSON.stringify(S));
    localStorage.setItem(META_PFX + key, JSON.stringify(saveMeta(ext)));
    return true;
  } catch (e) { toast('Sauvegarde impossible : l\'espace de stockage du navigateur est plein. Supprimez d\'anciennes sauvegardes.'); return false; }
}
function readSlot(key) { try { const s = JSON.parse(localStorage.getItem(SAVE_PFX + key)); return s && s.v === 2 ? s : null; } catch (e) { return null; } }
function readMeta(key) { try { return JSON.parse(localStorage.getItem(META_PFX + key)); } catch (e) { return null; } }
function deleteSlot(key) { localStorage.removeItem(SAVE_PFX + key); localStorage.removeItem(META_PFX + key); }
function listSlots() {
  const auto = [], man = {}; let quick = null;
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i); if (!k || !k.startsWith(META_PFX)) continue;
    const key = k.slice(META_PFX.length), meta = readMeta(key);
    if (!meta || localStorage.getItem(SAVE_PFX + key) == null) continue;
    if (key.startsWith('a-')) auto.push({ key, meta }); else if (key === 'q') quick = { key, meta }; else man[key] = { key, meta };
  }
  auto.sort((a, b) => b.meta.at - a.meta.at);
  return { auto, quick, man };
}
function latestSlot() {
  const L = listSlots(), all = [...L.auto, ...(L.quick ? [L.quick] : []), ...Object.values(L.man)];
  all.sort((a, b) => b.meta.at - a.meta.at);
  return all[0] || null;
}
// sauvegarde automatique (appelée partout dans le jeu)
function save() { if (!S || !S.name) return; writeSlot('a-' + gameId()); }
function loadSave() { const l = latestSlot(); return l ? readSlot(l.key) : null; }
// reprise des anciennes sauvegardes (un seul emplacement)
function migrateLegacy() {
  if (localStorage.getItem('brumeval-legacy-done')) return;
  try {
    const s = JSON.parse(localStorage.getItem(LEGACY_KEY));
    if (s && s.v === 2) {
      const keepS = S; S = s;
      if (s.time == null) s.time = 0;
      writeSlot('a-' + gameId(), true);
      S = keepS;
    }
  } catch (e) { }
  localStorage.setItem('brumeval-legacy-done', '1');
}

// ------------------------------------------------------------------ petites aides
function fmtPlay(sec) { const m = Math.floor(sec / 60), h = Math.floor(m / 60); return h ? `${h} h ${String(m % 60).padStart(2, '0')}` : `${m} min`; }
function fmtWhen(at) {
  const d = new Date(at), now = new Date(), hm = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === now.toDateString()) return `aujourd'hui, ${hm}`;
  const y = new Date(now); y.setDate(now.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return `hier, ${hm}`;
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined }) + ', ' + hm;
}
function slotCard(m) {
  const cls = CLASSES[m.cls] ? CLASSES[m.cls].name : m.cls;
  return `<div class="spor" style="background-image:url(${portraitUrl(m.por || (CLASSES[m.cls] && CLASSES[m.cls].por) || 27)})"><span>${m.lvl}</span></div>
  <div class="sinf"><div class="snm">${esc(m.name)}${m.title ? ` <span class="stl">« ${esc(m.title)} »</span>` : ''}</div>
  <div class="ssub">${cls} · niveau ${m.lvl} · ${esc(CHAPTERS[Math.min(m.ch || 0, CHAPTERS.length - 1)])}</div>
  <div class="ssub dim">${esc(m.where)} · ${fmtPlay(m.time)} de jeu · ${fmtWhen(m.at)}</div></div>`;
}
function fadeIn() { const f = $('#fade'); f.style.transition = 'none'; f.style.opacity = 1; setTimeout(() => { f.style.transition = 'opacity .9s'; f.style.opacity = 0; }, 60); }
const inGame = () => S && (MODE === 'map' || MODE === 'village' || MODE === 'arena');
const canSave = () => inGame() && MODE !== 'arena';

// ------------------------------------------------------------------ menu pause
const PAUSE = { confirm: null };
function openPause() {
  if (!inGame()) return;
  dlgClose(); closePanels(); tipOff();
  PAUSED = true; PAUSE.confirm = null; renderPause(); document.body.classList.add('dim');
  $('#pause').classList.remove('hidden');
  setTimeout(() => $('#pause').querySelector('button.btn')?.focus(), 30);
}
function closePause() { $('#pause').classList.add('hidden'); PAUSE.confirm = null; if ($('#slots').classList.contains('hidden') && $('#opts').classList.contains('hidden')) { PAUSED = false; document.body.classList.remove('dim'); } }
function pauseOpen() { return !$('#pause').classList.contains('hidden'); }
function renderPause() {
  const p = $('#pause'), m = saveMeta(), C = PAUSE.confirm;
  if (C) {
    p.innerHTML = `<h2>${C.title}</h2><p class="pmsg">${C.text}</p>
      <div class="pbtns"><button class="btn ${C.red ? 'red' : ''}" id="pcYes">${C.yes}</button><button class="btn" id="pcNo">Annuler</button></div>`;
    $('#pcYes').onclick = () => { sfx('click'); C.fn(); };
    $('#pcNo').onclick = () => { sfx('click'); PAUSE.confirm = null; renderPause(); };
    setTimeout(() => $('#pcNo').focus(), 30);
    return;
  }
  const fight = MODE === 'arena';
  p.innerHTML = `<div class="pk-k">Pause</div>
    <div class="phero">${slotCard(m)}</div>
    <div class="pbtns col">
      <button class="btn" id="pRes">Reprendre</button>
      <button class="btn" id="pSave" ${fight ? 'disabled title="Impossible pendant un combat"' : ''}>Sauvegarder</button>
      <button class="btn" id="pLoad">Charger une partie</button>
      <button class="btn" id="pOpt">Options</button>
      <button class="btn" id="pMenu">Menu principal</button>
      <button class="btn red" id="pQuit">Quitter le jeu</button>
    </div>
    <div class="hint pfoot">${fight ? 'Combat en cours : la sauvegarde reprendra avant l\'affrontement.' : 'Le jeu sauvegarde automatiquement à chaque étape importante.'} · <kbd>F5</kbd> sauvegarde rapide · <kbd>F9</kbd> chargement rapide</div>`;
  $('#pRes').onclick = () => { sfx('click'); closePause(); };
  $('#pSave').onclick = () => { sfx('click'); openSlots('save'); };
  $('#pLoad').onclick = () => { sfx('click'); openSlots('load'); };
  $('#pOpt').onclick = () => { sfx('click'); openOpts(true); };
  $('#pMenu').onclick = () => { sfx('click'); PAUSE.confirm = { title: 'Retourner au menu ?', text: fight ? 'Le combat en cours sera perdu : vous reprendrez juste avant l\'affrontement.' : 'Votre progression est sauvegardée automatiquement avant de partir.', yes: 'Retour au menu', fn: toTitle }; renderPause(); };
  $('#pQuit').onclick = () => { sfx('click'); PAUSE.confirm = { title: 'Quitter le jeu ?', text: fight ? 'Le combat en cours sera perdu : vous reprendrez juste avant l\'affrontement.' : 'Votre progression est sauvegardée automatiquement.', yes: 'Quitter', red: 1, fn: quitGame }; renderPause(); };
}

// ------------------------------------------------------------------ retour au menu, quitter
function leaveWorld() {
  if (canSave()) save();
  dlgClose(); closePanels(); overlayOff(); tipOff();
  $('#pause').classList.add('hidden'); $('#slots').classList.add('hidden'); $('#opts').classList.add('hidden');
  PAUSED = false; document.body.classList.remove('dim'); for (const k in KEY) KEY[k] = false;
  ambience(null);
}
function toTitle() { leaveWorld(); openTitle(); music('title'); }
function quitGame() {
  leaveWorld(); music(null);
  MODE = 'bye'; show('bye');
  try { window.close(); } catch (e) { }
}

// ------------------------------------------------------------------ écran Charger / Sauvegarder
const SAVEUI = { mode: 'load', armed: null };
function openSlots(mode) {
  SAVEUI.mode = mode; SAVEUI.armed = null; PAUSED = PAUSED || inGame();
  $('#pause').classList.add('hidden');
  renderSlots(); $('#slots').classList.remove('hidden');
}
function closeSlots() {
  $('#slots').classList.add('hidden'); SAVEUI.armed = null;
  if (inGame()) { PAUSE.confirm = null; renderPause(); $('#pause').classList.remove('hidden'); }
  else if (MODE === 'title') $('#bCont').disabled = !latestSlot();
}
function renderSlots() {
  const p = $('#slots'), L = listSlots(), saving = SAVEUI.mode === 'save', A = SAVEUI.armed;
  const row = (key, meta, label) => {
    const armed = A && A.key === key;
    if (!meta) return `<div class="srow empty${saving ? ' can' : ''}" data-k="${key}" ${saving ? 'tabindex="0" role="button"' : ''}><div class="slab">${label}</div><div class="sempty">${saving ? 'Emplacement libre : cliquez pour sauvegarder ici' : 'Emplacement libre'}</div></div>`;
    let acts;
    if (armed && A.what === 'del') acts = `<span class="sask">Supprimer définitivement ?</span><button class="btn small red" data-yes="del">Supprimer</button><button class="btn small" data-no>Non</button>`;
    else if (armed && A.what === 'over') acts = `<span class="sask">Écraser cette sauvegarde ?</span><button class="btn small" data-yes="over">Écraser</button><button class="btn small" data-no>Non</button>`;
    else acts = `${saving ? (key.startsWith('m') ? '<button class="btn small" data-act="over">Sauvegarder ici</button>' : '') : '<button class="btn small" data-act="load">Charger</button>'}
      <button class="ico" data-act="exp" title="Exporter dans un fichier" aria-label="Exporter">⤓</button>
      <button class="ico" data-act="del" title="Supprimer" aria-label="Supprimer">✕</button>`;
    return `<div class="srow" data-k="${key}"><div class="slab">${label}</div><div class="scard">${slotCard(meta)}</div><div class="sacts">${acts}</div></div>`;
  };
  let h = `<button class="x" aria-label="Fermer">×</button><h2>${saving ? 'Sauvegarder la partie' : 'Charger une partie'}</h2>`;
  if (!saving) {
    h += `<div class="sgrp">Sauvegardes automatiques</div>`;
    h += L.auto.length ? L.auto.map(a => row(a.key, a.meta, 'Auto')).join('') : '<div class="hint" style="margin:6px 0 10px">Aucune pour l\'instant.</div>';
    if (L.quick) { h += `<div class="sgrp">Sauvegarde rapide</div>` + row('q', L.quick.meta, 'F5'); }
  }
  h += `<div class="sgrp">Emplacements</div>`;
  for (let i = 1; i <= MAN_SLOTS; i++) h += row('m' + i, L.man['m' + i]?.meta, 'Emp. ' + i);
  h += `<div class="sfoot"><button class="btn small" id="sImp">Importer un fichier…</button><input type="file" id="sFile" accept=".json,application/json" hidden><span class="hint">${saving ? 'Les sauvegardes restent dans ce navigateur. Exportez-les pour les garder ailleurs.' : 'Cliquez sur une partie pour la reprendre.'}</span><button class="btn small" id="sBack">Retour</button></div>`;
  p.innerHTML = h;
  p.querySelector('.x').onclick = () => { sfx('click'); closeSlots(); };
  $('#sBack').onclick = () => { sfx('click'); closeSlots(); };
  $('#sImp').onclick = () => $('#sFile').click();
  $('#sFile').onchange = e => { const f = e.target.files[0]; if (f) importSave(f); };
  p.querySelectorAll('.srow').forEach(r => {
    const key = r.dataset.k;
    if (r.classList.contains('empty')) { if (saving) { const go = () => doSave(key); r.onclick = go; r.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; } return; }
    r.querySelectorAll('[data-act]').forEach(b => b.onclick = ev => {
      ev.stopPropagation(); sfx('click');
      const a = b.dataset.act;
      if (a === 'load') loadSlot(key);
      else if (a === 'exp') exportSave(key);
      else { SAVEUI.armed = { key, what: a }; renderSlots(); }
    });
    r.querySelector('[data-yes]')?.addEventListener('click', ev => {
      ev.stopPropagation();
      if (SAVEUI.armed.what === 'del') { deleteSlot(key); sfx('click'); toast('Sauvegarde supprimée.'); }
      else doSave(key, true);
      SAVEUI.armed = null; renderSlots();
    });
    r.querySelector('[data-no]')?.addEventListener('click', ev => { ev.stopPropagation(); sfx('click'); SAVEUI.armed = null; renderSlots(); });
    if (!saving) r.querySelector('.scard').onclick = () => { sfx('click'); loadSlot(key); };
  });
  setTimeout(() => p.querySelector('.srow [data-act], .srow.can, #sBack')?.focus(), 30);
}
function doSave(key, quiet) {
  if (!canSave()) return toast('Impossible de sauvegarder pendant un combat.');
  if (writeSlot(key)) { sfx('quest'); toast(`Partie sauvegardée${key === 'q' ? ' (rapide)' : ' · emplacement ' + key.slice(1)}.`); }
  save();
  if (!quiet && !$('#slots').classList.contains('hidden')) renderSlots();
}
function loadSlot(key) {
  const s = readSlot(key);
  if (!s) { toast('Cette sauvegarde est illisible.'); return; }
  leaveWorld();
  S = s; startGame(false);
  toast(`Partie chargée : ${esc(s.name)}, niveau ${s.lvl}.`);
}
function quickSave() { if (!canSave() || PAUSED || UI.over) { if (MODE === 'arena') toast('Impossible de sauvegarder pendant un combat.'); return; } doSave('q', true); }
function quickLoad() {
  if (!inGame()) return;
  const m = readMeta('q');
  if (!m || !readSlot('q') || m.gid !== gameId()) return toast('Aucune sauvegarde rapide pour ce héros (F5 pour en faire une).');
  loadSlot('q');
}

// ------------------------------------------------------------------ export / import
function exportSave(key) {
  const s = readSlot(key), m = readMeta(key); if (!s) return;
  const blob = new Blob([JSON.stringify({ game: 'braises-de-brumeval', meta: m, s })], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `brumeval_${(s.name || 'heros').replace(/[^\w\u00C0-\u017F-]+/g, '_')}_niv${s.lvl}.json`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('Sauvegarde exportée.');
}
function importSave(file) {
  const rd = new FileReader();
  rd.onload = () => {
    let d; try { d = JSON.parse(rd.result); } catch (e) { return toast('Fichier illisible.'); }
    const s = d && d.s ? d.s : d;
    if (!s || s.v !== 2 || !s.name || !s.cls) return toast('Ce fichier n\'est pas une sauvegarde des Braises de Brumeval.');
    const L = listSlots(); let key = null;
    for (let i = 1; i <= MAN_SLOTS; i++) if (!L.man['m' + i]) { key = 'm' + i; break; }
    if (!key) return toast('Tous les emplacements sont pris : libérez-en un d\'abord.');
    const keepS = S; S = s;
    let ok = false; try { ok = writeSlot(key, true); } finally { S = keepS; }
    if (ok) { toast(`Sauvegarde importée dans l'emplacement ${key.slice(1)}.`); SAVEUI.mode = 'load'; renderSlots(); }
  };
  rd.readAsText(file);
}

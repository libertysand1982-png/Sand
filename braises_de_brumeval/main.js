// Démarrage, boucle de jeu, entrées clavier et souris.
'use strict';
let MODE = 'title', PAUSED = false, VW = 1280, VH = 720;
const KEY = {}, PRESS = {}, MOUSE = { x: 0, y: 0, l: false, r: false }, PRESSM = {};
let MOUSEW = { x: 0, y: 0 };
const cv = $('#cv'), ctx = cv.getContext('2d');

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  VW = innerWidth; VH = innerHeight;
  cv.width = Math.round(VW * dpr); cv.height = Math.round(VH * dpr); cv.style.width = VW + 'px'; cv.style.height = VH + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); RES.dpr = dpr;
  AR.Z = clamp(Math.round(Math.min(VW / 1100, VH / 640) * 1.75 * 10) / 10, 1.3, 2.3);
}
const RES = { dpr: 1 };
addEventListener('resize', resize);

// ------------------------------------------------------------------ entrées
const typing = () => document.activeElement && document.activeElement.tagName === 'INPUT' && document.activeElement.type === 'text';
addEventListener('keydown', e => {
  if (typing()) { if (e.key === 'Enter' && MODE === 'create') startNew(); return; }
  if (!KEY[e.code]) PRESS[e.code] = true; KEY[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'F5', 'F9'].includes(e.code)) e.preventDefault();
  if (e.code === 'Escape') {
    if (!$('#opts').classList.contains('hidden')) { $('#opts')._close(); return; }
    if (!$('#slots').classList.contains('hidden')) { if (SAVEUI.armed) { SAVEUI.armed = null; renderSlots(); } else closeSlots(); return; }
    if (pauseOpen()) { if (PAUSE.confirm) { PAUSE.confirm = null; renderPause(); } else closePause(); return; }
  }
  if (MODE === 'map' || MODE === 'arena' || MODE === 'village') {
    if (e.code === 'Escape') { if (UI.open === 'dlg') dlgClose(); else if (UI.open) closePanels(); else openPause(); }
    if (e.code === 'F5') quickSave();
    if (e.code === 'F9') quickLoad();
    if ((MODE === 'map' || MODE === 'village') && !UI.over && !PAUSED) {
      if (e.code === 'KeyC') togglePanel('sheet');
      if (e.code === 'KeyI' || e.code === 'KeyB') togglePanel('inv');
      if (e.code === 'KeyJ' || e.code === 'KeyG') togglePanel('grim');
    }
    if (UI.open === 'dlg' && /^Digit[1-9]$/.test(e.code)) { const b = $('#dlg').querySelectorAll('.dopt, .pk')[+e.code.slice(5) - 1]; if (b) b.click(); }
  }
});
addEventListener('keyup', e => { KEY[e.code] = false; });
addEventListener('blur', () => { for (const k in KEY) KEY[k] = false; MOUSE.l = MOUSE.r = false; });
cv.addEventListener('mousemove', e => { MOUSE.x = e.clientX; MOUSE.y = e.clientY; if (MODE === 'map' && !UI.over) mapHover(e.clientX, e.clientY); if (MODE === 'village' && !UI.over) villageHover(e.clientX, e.clientY); });
cv.addEventListener('mousedown', e => {
  ac();
  if (e.button === 0) { MOUSE.l = true; PRESSM.l = true; } if (e.button === 2) { MOUSE.r = true; PRESSM.r = true; }
  if (MODE === 'map' && e.button === 0 && !UI.over && !PAUSED) { if (UI.open) closePanels(); mapClick(e.clientX, e.clientY); }
  if (MODE === 'village' && e.button === 0 && !UI.over && !PAUSED) { if (UI.open === 'dlg') return; if (UI.open) closePanels(); villageClick(e.clientX, e.clientY); }
});
addEventListener('mouseup', e => { if (e.button === 0) MOUSE.l = false; if (e.button === 2) MOUSE.r = false; });
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { if (MODE === 'map') { WM.zoomT = clamp(WM.zoomT * (e.deltaY > 0 ? .88 : 1.14), .45, 2.4); e.preventDefault(); } }, { passive: false });

// ------------------------------------------------------------------ boucle
let last = performance.now();
function frame(now) {
  let dt = Math.min(.05, (now - last) / 1000); last = now;
  if (MODE === 'map' || MODE === 'arena' || MODE === 'village') {
    const frozen = PAUSED || UI.over || (MODE !== 'arena' && UI.open);
    if (MODE === 'map') { if (!frozen) mapUpdate(dt); mapDraw(ctx, VW, VH); }
    else if (MODE === 'village') { if (!frozen) villageUpdate(dt); else VIL.t += dt; if (MODE === 'village') villageDraw(ctx); ctx.setTransform(RES.dpr, 0, 0, RES.dpr, 0, 0); }
    else {
      if (!PAUSED) { if (!UI.over) arenaUpdate(dt); }
      arenaDraw(ctx);
      MOUSEW = screenToWorld(MOUSE.x, MOUSE.y);
      updCombatHud();
      ctx.setTransform(RES.dpr, 0, 0, RES.dpr, 0, 0);
    }
  }
  for (const k in PRESS) delete PRESS[k]; for (const k in PRESSM) delete PRESSM[k];
  requestAnimationFrame(frame);
}
// le dessin de l'arène remet la transformation à 1 : on la corrige pour l'écran haute densité
const _arenaDraw = arenaDraw, _villageDraw = villageDraw;
villageDraw = function (g) {
  const st = g.setTransform.bind(g);
  g.setTransform = (a, b, c, d, e, f) => st(a * RES.dpr, b, c, d * RES.dpr, e * RES.dpr, f * RES.dpr);
  try { _villageDraw(g); } finally { delete g.setTransform; }
};
arenaDraw = function (g) {
  const st = g.setTransform.bind(g);
  g.setTransform = (a, b, c, d, e, f) => st(a * RES.dpr, b, c, d * RES.dpr, e * RES.dpr, f * RES.dpr);
  try { _arenaDraw(g); } finally { delete g.setTransform; }
};

// ------------------------------------------------------------------ démarrage
function startGame(fresh) {
  qMigrate(); calcStats(); gameId();
  if (S.hp == null) S.hp = P.hpMax;
  if (fresh) { S.flasks = P.flaskMax; delete S.inVil; }
  dlgClose(); closePanels(); overlayOff(); tipOff(); PAUSED = false;
  UI.shopStock = []; UI.shopLvl = null; WM.goTown = false; WM.leaveTown = 0;
  show('game'); resize(); fadeIn();
  if (!fresh && S.inVil && VILLAGE_DEF[S.inVil]) { villageEnter(S.inVil); return; }
  MODE = 'map'; mapEnter();
  if (fresh) { save(); setTimeout(() => { zoneBanner('Le Val de Brumeval', 'Rendez-vous au village, à l\'ouest'); toast('Cliquez sur la carte pour voyager · molette pour zoomer'); }, 400); }
  else zoneBanner('Le Val de Brumeval');
}
async function boot() {
  migrateLegacy();
  try { Object.assign(OPTS, JSON.parse(localStorage.getItem('brumeval-opts')) || {}); } catch (e) { }
  resize();
  await loadAll(p => { $('#bootBar').style.width = p * 100 + '%'; });
  computeBoxes();
  $('#bootTxt').textContent = 'Le Val se dessine…';
  await new Promise(r => setTimeout(r, 30));
  buildWorld();
  $('#bNew').onclick = openCreate;
  $('#bCont').onclick = () => { ac(); sfx('click'); const l = latestSlot(); if (l) loadSlot(l.key); };
  $('#bLoad').onclick = () => { ac(); sfx('click'); openSlots('load'); };
  $('#bOpt').onclick = () => { ac(); sfx('click'); openOpts(); };
  $('#bQuit').onclick = () => { ac(); sfx('click'); quitGame(); };
  $('#bBack').onclick = () => { ac(); sfx('click'); openTitle(); music('title'); };
  $('#cBack').onclick = () => { sfx('click'); openTitle(); };
  $('#cSuggest').onclick = suggest;
  $('#cReset').onclick = () => { UI.create.at = { for: 8, dex: 8, con: 8, int: 8, sag: 8, cha: 8 }; refreshCreate(); };
  $('#cGo').onclick = startNew;
  $('#hChar').onclick = () => togglePanel('sheet'); $('#hInv').onclick = () => togglePanel('inv'); $('#hJour').onclick = () => togglePanel('journal'); $('#hOpt').onclick = openPause;
  openTitle();
  document.addEventListener('pointerdown', () => { ac(); if (MODE === 'title' || !MUS.key) music('title'); }, { once: true });
  requestAnimationFrame(frame);
}
// accès de débogage pour les tests
window.__G = { get S() { return S; }, get P() { return P; }, get AR() { return AR; }, get HERO() { return HERO; }, get WM() { return WM; }, get MODE() { return MODE; }, startBattle, gainXp, genItem, mapEnter, villageEnter, talkTo, qAccept, onPlace, PLACES, VIL, NPCS, QUESTS, newState, startGame, KEY, MOUSE, PRESS, PRESSM };
boot();

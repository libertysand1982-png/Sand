// Données du jeu : sprites, classes, monstres, groupes de rencontre.
// Chaque animation : [fichier, nombre d'images, images/seconde]

const SPRITES = {
  knight: { fw: 128, fh: 128, anims: {
    idle: ['hero/knight_idle', 4, 6], walk: ['hero/knight_walk', 8, 11], atk: ['hero/knight_atk1', 5, 12],
    atk2: ['hero/knight_atk2', 4, 10], guard: ['hero/knight_protect', 1, 1], hurt: ['hero/knight_hurt', 2, 8], dead: ['hero/knight_dead', 6, 9] } },
  fire: { fw: 128, fh: 128, anims: {
    idle: ['hero/fire_idle', 7, 7], walk: ['hero/fire_walk', 6, 9], atk: ['hero/fire_atk1', 4, 10],
    cast: ['hero/fire_fireball', 8, 12], jet: ['hero/fire_flamejet', 14, 14], hurt: ['hero/fire_hurt', 3, 8], dead: ['hero/fire_dead', 6, 9] } },
  wand: { fw: 128, fh: 128, anims: {
    idle: ['hero/wand_idle', 8, 7], walk: ['hero/wand_walk', 7, 10], atk: ['hero/wand_atk1', 7, 12],
    cast: ['hero/wand_arrow', 6, 11], sphere: ['hero/wand_sphere', 16, 16], hurt: ['hero/wand_hurt', 4, 8], dead: ['hero/wand_dead', 4, 7] } },
  mage: { fw: 128, fh: 128, anims: { idle: ['npc/mage_idle', 7, 6] } },
  guard: { fw: 128, fh: 128, anims: { idle: ['npc/guard_idle', 4, 5] } },
  merchant: { fw: 192, fh: 128, anims: { idle: ['npc/main_idle', 10, 8] } },
  goblin: { fw: 150, fh: 150, anims: {
    idle: ['foe/goblin_idle', 4, 6], walk: ['foe/goblin_move', 8, 12], atk: ['foe/goblin_atk', 8, 14], hurt: ['foe/goblin_hit', 4, 10], dead: ['foe/goblin_dead', 4, 8] } },
  mush: { fw: 150, fh: 150, anims: {
    idle: ['foe/mush_idle', 4, 6], walk: ['foe/mush_move', 8, 11], atk: ['foe/mush_atk', 8, 14], hurt: ['foe/mush_hit', 4, 10], dead: ['foe/mush_dead', 4, 8] } },
  skel: { fw: 150, fh: 150, anims: {
    idle: ['foe/skel_idle', 4, 6], walk: ['foe/skel_move', 4, 7], atk: ['foe/skel_atk', 8, 13], hurt: ['foe/skel_hit', 4, 10], dead: ['foe/skel_dead', 4, 8] } },
  eye: { fw: 150, fh: 150, anims: {
    idle: ['foe/eye_idle', 8, 12], walk: ['foe/eye_idle', 8, 14], atk: ['foe/eye_atk', 8, 14], hurt: ['foe/eye_hit', 4, 10], dead: ['foe/eye_dead', 4, 8] } },
  wiz: { fw: 150, fh: 150, anims: {
    idle: ['foe/wiz_idle', 8, 9], walk: ['foe/wiz_move', 8, 10], atk: ['foe/wiz_atk', 8, 12], hurt: ['foe/wiz_hit', 4, 10], dead: ['foe/wiz_dead', 5, 7] } },
};

// Effets : planches horizontales [fichier, largeur image, hauteur, nb, fps]
const FX = {
  fireball: ['hero/fire_charge', 64, 64, 12, 18],
  arcane: ['hero/wand_charge', 64, 128, 9, 16],
  roots: ['fx/m1', 72, 72, 8, 12],
  sigil: ['fx/m2', 72, 72, 8, 10],
  hearts: ['fx/m5', 72, 72, 8, 10],
  spikes: ['fx/m7', 72, 72, 8, 12],
  puff: ['fx/m9', 72, 72, 8, 16],
};

const HEROES = {
  knight: {
    name: 'Aldric', title: 'Chevalier', sprite: 'knight', color: '#c9d4e8',
    desc: "Un vétéran de la garde. Il encaisse les coups et protège mieux que quiconque.",
    base: { hp: 125, mp: 30, atk: 15, mag: 5, def: 9 },
    grow: { hp: 18, mp: 4, atk: 3, mag: 1, def: 2 },
    skills: [
      { id: 'slash', name: "Coup d'épée", cost: 0, lvl: 1, kind: 'atk', mult: 1.0, anim: 'atk', desc: 'Attaque physique.' },
      { id: 'shield', name: 'Frappe du bouclier', cost: 5, lvl: 1, kind: 'atk', mult: 1.2, stun: .45, anim: 'atk2', desc: '45 % de chances d\'étourdir.' },
      { id: 'rampart', name: 'Rempart', cost: 6, lvl: 1, kind: 'guard', turns: 2, anim: 'guard', desc: 'Réduit les dégâts reçus de 60 % pendant 2 tours.' },
      { id: 'whirl', name: 'Lame tournoyante', cost: 9, lvl: 3, kind: 'atk', mult: 1.0, all: true, anim: 'atk', desc: 'Frappe tous les ennemis.' },
      { id: 'judgment', name: 'Jugement', cost: 15, lvl: 5, kind: 'atk', mult: 2.5, anim: 'atk2', fx: 'spikes', desc: 'Un coup dévastateur.' },
    ],
  },
  fire: {
    name: 'Lyra', title: 'Pyromancienne', sprite: 'fire', color: '#ff9a4d',
    desc: "Apprentie de l'Ordre des Braises. Fragile, mais ses flammes ravagent les groupes.",
    base: { hp: 82, mp: 70, atk: 7, mag: 17, def: 5 },
    grow: { hp: 11, mp: 9, atk: 1, mag: 3, def: 1 },
    skills: [
      { id: 'staff', name: 'Coup de bâton', cost: 0, lvl: 1, kind: 'atk', mult: 1.0, anim: 'atk', desc: 'Attaque physique.' },
      { id: 'fireball', name: 'Boule de feu', cost: 5, lvl: 1, kind: 'mag', mult: 1.5, burn: .4, anim: 'cast', proj: 'fireball', desc: '40 % de chances de brûler.' },
      { id: 'flamejet', name: 'Jet de flammes', cost: 11, lvl: 1, kind: 'mag', mult: 1.0, all: true, burn: .3, anim: 'jet', desc: 'Touche tous les ennemis.' },
      { id: 'combust', name: 'Combustion', cost: 8, lvl: 3, kind: 'mag', mult: 1.1, combust: true, anim: 'cast', proj: 'fireball', desc: 'Dégâts doublés sur une cible qui brûle.' },
      { id: 'meteor', name: 'Météore', cost: 22, lvl: 5, kind: 'mag', mult: 2.1, all: true, burn: .5, anim: 'cast', meteor: true, desc: 'La Flamme s\'abat sur tous les ennemis.' },
    ],
  },
  wand: {
    name: 'Corvin', title: 'Magicien errant', sprite: 'wand', color: '#a9b8ff',
    desc: "Un voyageur qui parle aux esprits et aux gobelins. Polyvalent : il soigne et protège.",
    base: { hp: 98, mp: 56, atk: 10, mag: 13, def: 7 },
    grow: { hp: 14, mp: 7, atk: 2, mag: 2, def: 2 },
    skills: [
      { id: 'staff', name: 'Coup de bâton', cost: 0, lvl: 1, kind: 'atk', mult: 1.0, anim: 'atk', desc: 'Attaque physique.' },
      { id: 'arrow', name: 'Flèche arcanique', cost: 4, lvl: 1, kind: 'mag', mult: 1.3, pierce: true, anim: 'cast', proj: 'arcane', desc: 'Ignore la défense.' },
      { id: 'heal', name: 'Soin', cost: 7, lvl: 1, kind: 'heal', anim: 'cast', desc: 'Rend des PV et purge les altérations.' },
      { id: 'sphere', name: "Sphère d'éther", cost: 10, lvl: 1, kind: 'mag', mult: 1.8, stun: .3, anim: 'sphere', desc: '30 % de chances d\'étourdir.' },
      { id: 'barrier', name: 'Barrière', cost: 8, lvl: 3, kind: 'guard', turns: 3, pct: .4, regen: true, anim: 'cast', desc: '-40 % de dégâts et régénération pendant 3 tours.' },
      { id: 'star', name: 'Étoile filante', cost: 18, lvl: 5, kind: 'mag', mult: 1.5, all: true, healSelf: 25, anim: 'sphere', desc: 'Frappe tous les ennemis et soigne.' },
    ],
  },
};

const FOES = {
  mush: { name: 'Champignon', sprite: 'mush', hp: 38, atk: 9, def: 2, xp: 12, gold: 6, skills: ['spores'] },
  goblin: { name: 'Gobelin', sprite: 'goblin', hp: 48, atk: 11, def: 3, xp: 15, gold: 10, skills: ['steal'] },
  eye: { name: 'Œil volant', sprite: 'eye', hp: 44, atk: 12, def: 2, xp: 18, gold: 8, skills: ['gaze'], fly: true },
  skel: { name: 'Squelette', sprite: 'skel', hp: 72, atk: 14, def: 6, xp: 22, gold: 12, skills: ['guard'] },
  captain: { name: 'Capitaine des Os', sprite: 'skel', hp: 240, atk: 17, def: 8, xp: 90, gold: 60, skills: ['guard', 'bonecrush'], scale: 1.35, tint: '#8fd3ff', boss: true },
  malkar: { name: 'Malkar', sprite: 'wiz', hp: 480, atk: 15, mag: 22, def: 7, xp: 0, gold: 0, skills: ['inferno', 'chains', 'ritual'], scale: 1.4, boss: true },
};

const ITEMS = {
  potion: { name: 'Potion', desc: 'Rend 60 PV.', price: 20 },
  ether: { name: 'Éther', desc: 'Rend 30 PM.', price: 30 },
  ember: { name: 'Pierre de braise', desc: 'Inflige 45 dégâts à tous les ennemis.', price: 45 },
};

const XP_TABLE = [0, 0, 40, 95, 170, 260, 370, 500, 650];

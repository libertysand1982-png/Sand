// Données du jeu : sprites, classes, monstres, groupes de rencontre.
// Chaque animation : [fichier, nombre d'images, images/seconde]

const SPRITES = {
  // chevalier du Fantasy tileset : planches à 8 directions (rangées 0 est, 1 sud-est, 2 sud… sens horaire), foot = hauteur des pieds dans la case
  knight: { fw: 112, fh: 112, ms: .78, dir8: true, foot: 72, anims: {
    idle: ['fts/hero_idle', 8, 8], walk: ['fts/hero_run', 8, 14], atk: ['fts/hero_atk1', 8, 22.7], atk2: ['fts/hero_atk2', 8, 22.7], atk3: ['fts/hero_atk3', 8, 18],
    roll: ['fts/hero_roll', 8, 17.8], guard: ['fts/hero_guard', 8, 8], block: ['fts/hero_guard', 8, 25.6], hurt: ['fts/hero_hurt', 8, 32], dead: ['fts/hero_die', 8, 8], spec: ['fts/hero_spec', 8, 14] } },
  // villageois de Brumeval (Fantasy tileset)
  vil1: { fw: 80, fh: 80, ms: .78, dir8: true, foot: 56, anims: { idle: ['fts/npc1_idle', 8, 7] } },
  vil2: { fw: 80, fh: 80, ms: .78, dir8: true, foot: 56, anims: { idle: ['fts/npc2_idle', 8, 6] } },
  vil3: { fw: 80, fh: 80, ms: .78, dir8: true, foot: 56, anims: { idle: ['fts/npc3_idle', 8, 8] } },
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
  orc: { fw: 96, fh: 96, anims: {
    idle: ['orc/warrior_idle', 5, 7], walk: ['orc/warrior_walk', 7, 10], atk: ['orc/warrior_atk', 4, 9], atk2: ['orc/warrior_atk2', 4, 9], hurt: ['orc/warrior_hurt', 2, 7], dead: ['orc/warrior_dead', 4, 6] } },
  berserk: { fw: 96, fh: 96, anims: {
    idle: ['orc/berserk_idle', 5, 7], walk: ['orc/berserk_walk', 7, 10], atk: ['orc/berserk_atk', 4, 9], atk2: ['orc/berserk_atk2', 2, 5], hurt: ['orc/berserk_hurt', 2, 7], dead: ['orc/berserk_dead', 4, 6] } },
  shaman: { fw: 96, fh: 96, anims: {
    idle: ['orc/shaman_idle', 5, 6], walk: ['orc/shaman_walk', 7, 10], atk: ['orc/shaman_atk', 4, 9], cast: ['orc/shaman_magic2', 6, 9], heal: ['orc/shaman_magic', 8, 10], hurt: ['orc/shaman_hurt', 2, 7], dead: ['orc/shaman_dead', 5, 6] } },
  // animaux : planches à 4 rangées (face, dos, gauche, droite)
  boar: { fw: 32, fh: 32, dirs: true, anims: {
    idle: ['animal/boar_idle', 4, 5], walk: ['animal/boar_walk', 6, 9], run: ['animal/boar_run', 5, 12], atk: ['animal/boar_atk', 5, 11], hurt: ['animal/boar_hit', 4, 10], dead: ['animal/boar_dead', 6, 8] } },
  deer: { fw: 32, fh: 32, dirs: true, anims: { idle: ['animal/deer_idle', 4, 4], walk: ['animal/deer_walk', 6, 8], run: ['animal/deer_run', 6, 13] } },
  fox: { fw: 32, fh: 32, dirs: true, anims: { idle: ['animal/fox_idle', 4, 5], walk: ['animal/fox_walk', 6, 9], run: ['animal/fox_run', 6, 14] } },
  hare: { fw: 32, fh: 32, dirs: true, anims: { idle: ['animal/hare_idle', 4, 4], walk: ['animal/hare_walk', 5, 8], run: ['animal/hare_run', 6, 14] } },
  knight3: { fw: 128, fh: 128, anims: { idle: ['npc/k3_idle', 4, 5] } },
  // créatures des nouvelles terres (toutes les animations d'une créature partagent le même cadre)
  demon: { fw: 133, fh: 123, anims: { idle: ['foe2/demon_idle', 3, 5], walk: ['foe2/demon_walk', 6, 9], atk: ['foe2/demon_atk', 4, 8], hurt: ['foe2/demon_hurt', 2, 7], dead: ['foe2/demon_dead', 6, 8] } },
  dragon: { fw: 195, fh: 166, anims: { idle: ['foe2/dragon_idle', 3, 4], walk: ['foe2/dragon_walk', 5, 7], atk: ['foe2/dragon_atk', 4, 7], cast: ['foe2/dragon_cast', 6, 8], hurt: ['foe2/dragon_hurt', 2, 6], dead: ['foe2/dragon_dead', 5, 6] } },
  drake: { fw: 112, fh: 71, anims: { idle: ['foe2/drake_idle', 3, 5], walk: ['foe2/drake_walk', 4, 8], atk: ['foe2/drake_atk', 3, 7], cast: ['foe2/drake_cast', 9, 12], hurt: ['foe2/drake_hurt', 2, 7], dead: ['foe2/drake_dead', 4, 7] } },
  jinn: { fw: 197, fh: 187, anims: { idle: ['foe2/jinn_idle', 3, 5], walk: ['foe2/jinn_walk', 4, 8], atk: ['foe2/jinn_atk', 4, 8], cast: ['foe2/jinn_cast', 11, 14], hurt: ['foe2/jinn_hurt', 2, 7], dead: ['foe2/jinn_dead', 6, 8] } },
  lizard: { fw: 143, fh: 63, anims: { idle: ['foe2/lizard_idle', 3, 5], walk: ['foe2/lizard_walk', 6, 10], atk: ['foe2/lizard_atk', 5, 10], hurt: ['foe2/lizard_hurt', 2, 7], dead: ['foe2/lizard_dead', 6, 8] } },
  medusa: { fw: 98, fh: 76, anims: { idle: ['foe2/medusa_idle', 3, 5], walk: ['foe2/medusa_walk', 4, 7], atk: ['foe2/medusa_atk', 6, 10], cast: ['foe2/medusa_cast', 8, 10], hurt: ['foe2/medusa_hurt', 2, 7], dead: ['foe2/medusa_dead', 6, 8] } },
  troll: { fw: 126, fh: 97, anims: { idle: ['foe2/troll_idle', 5, 6], walk: ['foe2/troll_walk', 5, 7], atk: ['foe2/troll_atk', 5, 8], hurt: ['foe2/troll_hurt', 5, 10], dead: ['foe2/troll_dead', 5, 7] } },
  trollking: { fw: 120, fh: 95, anims: { idle: ['foe2/trollking_idle', 5, 6], walk: ['foe2/trollking_walk', 5, 7], atk: ['foe2/trollking_atk', 5, 8], hurt: ['foe2/trollking_hurt', 5, 10], dead: ['foe2/trollking_dead', 5, 7] } },
  wisp: { fw: 71, fh: 72, anims: { idle: ['foe2/wisp_idle', 6, 9], walk: ['foe2/wisp_walk', 7, 10], atk: ['foe2/wisp_atk', 14, 18], cast: ['foe2/wisp_cast', 8, 12], hurt: ['foe2/wisp_hurt', 3, 8], dead: ['foe2/wisp_dead', 5, 8] } },
  plant: { fw: 130, fh: 83, anims: { idle: ['foe2/plant_idle', 5, 6], walk: ['foe2/plant_walk', 9, 11], atk: ['foe2/plant_atk', 6, 10], cast: ['foe2/plant_cast', 7, 10], hurt: ['foe2/plant_hurt', 3, 8], dead: ['foe2/plant_dead', 2, 4] } },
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
  slashH: ['fx/slash_hero', 101, 96, 12, 30],
  slashF: ['fx/slash_foe', 101, 96, 12, 28],
  crit: ['fx/slash_crit', 128, 91, 10, 24],
  blockflash: ['fx/blockflash', 50, 64, 5, 22],
  dust: ['fx/dust', 25, 32, 5, 16],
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
      { id: 'rampart', name: 'Rempart', cost: 6, lvl: 1, kind: 'guard', turns: 2, anim: 'guard', desc: 'Réduit les dégâts reçus de 60 % pendant 5 s.' },
      { id: 'whirl', name: 'Lame tournoyante', cost: 9, lvl: 3, kind: 'atk', mult: 1.0, all: true, anim: 'atk', desc: 'Frappe tous les ennemis autour de toi.' },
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
      { id: 'flamejet', name: 'Jet de flammes', cost: 11, lvl: 1, kind: 'mag', mult: 1.0, all: true, burn: .3, anim: 'jet', desc: 'Un cône de flammes devant toi.' },
      { id: 'combust', name: 'Combustion', cost: 8, lvl: 3, kind: 'mag', mult: 1.1, combust: true, anim: 'cast', proj: 'fireball', desc: 'Dégâts doublés sur une cible qui brûle.' },
      { id: 'meteor', name: 'Météore', cost: 22, lvl: 5, kind: 'mag', mult: 2.1, all: true, burn: .5, anim: 'cast', meteor: true, desc: 'La Flamme s\'abat sur une zone.' },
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
      { id: 'barrier', name: 'Barrière', cost: 8, lvl: 3, kind: 'guard', turns: 3, pct: .4, regen: true, anim: 'cast', desc: '-40 % de dégâts et régénération pendant 7 s.' },
      { id: 'star', name: 'Étoile filante', cost: 18, lvl: 5, kind: 'mag', mult: 1.5, all: true, healSelf: 25, anim: 'sphere', desc: 'Frappe tous les ennemis proches et soigne.' },
    ],
  },
};

// lv : niveau naturel du monstre ; un groupe placé plus haut sur la carte est renforcé (voir makeFoe)
// ai : techniques tirées au hasard [nom, chance] ; once : techniques déclenchées une fois sous un seuil de PV
const FOES = {
  mush: { name: 'Champignon', sprite: 'mush', lv: 1, hp: 38, atk: 9, def: 2, xp: 12, gold: 6, skills: ['spores'] },
  goblin: { name: 'Gobelin', sprite: 'goblin', lv: 2, hp: 48, atk: 11, def: 3, xp: 15, gold: 10, skills: ['steal'] },
  eye: { name: 'Œil volant', sprite: 'eye', lv: 4, hp: 44, atk: 12, def: 2, xp: 18, gold: 8, skills: ['gaze'], fly: true },
  boar: { name: 'Sanglier', sprite: 'boar', lv: 3, hp: 58, atk: 13, def: 4, xp: 16, gold: 3, skills: ['charge'], scale: 2.3, mapScale: 1.15 },
  orc: { name: 'Guerrier orc', sprite: 'orc', lv: 5, hp: 82, atk: 15, def: 6, xp: 26, gold: 14, skills: ['cleave'], scale: 1.15, mapScale: 1.1 },
  berserk: { name: 'Berserker', sprite: 'berserk', lv: 6, hp: 74, atk: 18, def: 4, xp: 28, gold: 14, skills: ['frenzy'], scale: 1.15, mapScale: 1.1 },
  shaman: { name: 'Chamane orc', sprite: 'shaman', lv: 5, hp: 60, atk: 10, mag: 16, def: 4, xp: 26, gold: 16, skills: ['hex', 'mend'], scale: 1.15, mapScale: 1.1 },
  gorrak: { name: 'Gorrak le Rouge', sprite: 'berserk', lv: 7, hp: 320, atk: 21, def: 8, xp: 120, gold: 90, skills: ['frenzy', 'warcry'], scale: 1.55, mapScale: 1.5, tint: '#ff5040', boss: true },
  skel: { name: 'Squelette', sprite: 'skel', lv: 5, hp: 72, atk: 14, def: 6, xp: 22, gold: 12, skills: ['guard'] },
  captain: { name: 'Capitaine des Os', sprite: 'skel', lv: 6, hp: 240, atk: 17, def: 8, xp: 90, gold: 60, skills: ['guard', 'bonecrush'], scale: 1.35, tint: '#8fd3ff', boss: true },
  malkar: { name: 'Malkar', sprite: 'wiz', lv: 8, hp: 480, atk: 15, mag: 22, def: 7, xp: 0, gold: 0, skills: ['inferno', 'chains', 'ritual'], scale: 1.4, boss: true },
  // Terres de Cendre
  wisp: { name: 'Feu follet', sprite: 'wisp', lv: 10, hp: 120, atk: 24, mag: 30, def: 9, xp: 62, gold: 18, ai: [['bolt', .55]], burns: true, scale: 1, mapScale: .9, fly: true },
  drake: { name: 'Dragonnet', sprite: 'drake', lv: 11, hp: 175, atk: 30, mag: 30, def: 13, xp: 74, gold: 22, ai: [['breath', .35]], scale: 1.1, mapScale: .85 },
  demon: { name: 'Démon cornu', sprite: 'demon', lv: 12, hp: 240, atk: 35, def: 15, xp: 90, gold: 30, ai: [['cleave', .3], ['frenzy', .2]], scale: .72, mapScale: .55 },
  jinn: { name: 'Djinn', sprite: 'jinn', lv: 12, hp: 190, atk: 24, mag: 36, def: 12, xp: 88, gold: 34, ai: [['bolt', .5], ['hex', .2]], scale: .75, mapScale: .6, arcane: true },
  ignavar: { name: 'Ignavar, dragon ancien', sprite: 'dragon', lv: 15, hp: 1300, atk: 40, mag: 46, def: 21, xp: 600, gold: 400, ai: [['breath', .45]], once: [['warcry', .5]], scale: 1.35, mapScale: 1.05, boss: true },
  // Marais de Morteaux
  lizard: { name: 'Homme-lézard', sprite: 'lizard', lv: 9, hp: 150, atk: 27, def: 11, xp: 56, gold: 16, ai: [['cleave', .3]], scale: .95, mapScale: .8 },
  plant: { name: 'Mâchefleur', sprite: 'plant', lv: 9, hp: 135, atk: 22, mag: 26, def: 10, xp: 52, gold: 12, ai: [['spores', .45]], scale: .85, mapScale: .7 },
  naga: { name: 'Naga des marais', sprite: 'medusa', lv: 10, hp: 165, atk: 24, mag: 30, def: 11, xp: 64, gold: 22, ai: [['petrify', .3], ['bolt', .25]], arcane: true, scale: .95, mapScale: .75 },
  morgwen: { name: 'Morgwen, reine gorgone', sprite: 'medusa', lv: 13, hp: 980, atk: 32, mag: 40, def: 16, xp: 480, gold: 320, ai: [['petrify', .35], ['bolt', .3]], once: [['ritual', .4]], arcane: true, scale: 1.4, mapScale: 1.05, tint: '#7dff9a', boss: true },
  // Pics de Givre
  troll: { name: 'Troll des glaces', sprite: 'troll', lv: 13, hp: 310, atk: 40, def: 18, xp: 110, gold: 30, ai: [['charge', .3]], scale: .85, mapScale: .7 },
  revenant: { name: 'Revenant gelé', sprite: 'skel', lv: 13, hp: 230, atk: 36, def: 20, xp: 98, gold: 26, ai: [['guard', .2], ['cleave', .25]], tint: '#a8d8ff' },
  grondar: { name: 'Grondar, roi troll', sprite: 'trollking', lv: 16, hp: 1650, atk: 48, def: 24, xp: 760, gold: 500, ai: [['charge', .35], ['frenzy', .2]], once: [['warcry', .5]], scale: 1.25, mapScale: .95, boss: true },
};

const ITEMS = {
  potion: { name: 'Potion', desc: 'Rend 60 PV.', price: 20 },
  ether: { name: 'Éther', desc: 'Rend 30 PM.', price: 30 },
  ember: { name: 'Pierre de braise', desc: 'Inflige 45 dégâts à tous les ennemis.', price: 45 },
};

// Équipement fixe (pièces de quête et étal de Tobin) : emplacement, classes autorisées (null = toutes), bonus, prix (0 = introuvable en boutique)
const SLOTS = { weapon: 'Arme', head: 'Tête', armor: 'Torse', feet: 'Pieds', charm: 'Accessoire' };
const EQUIP = {
  sabre: { name: 'Sabre de garde', slot: 'weapon', cls: ['knight'], bonus: { atk: 4 }, price: 60 },
  'storm-sword': { name: 'Lame-tempête', slot: 'weapon', cls: ['knight'], bonus: { atk: 8, mag: 2 }, price: 150 },
  'runed-axe': { name: 'Hache runique', slot: 'weapon', cls: ['knight'], bonus: { atk: 6, def: 2 }, price: 0 },
  'war-cleaver': { name: 'Fendoir de Gorrak', slot: 'weapon', cls: null, bonus: { atk: 10, def: -1 }, price: 0 },
  'nature-wand': { name: 'Bâton de sève', slot: 'weapon', cls: ['fire', 'wand'], bonus: { mag: 4, mp: 10 }, price: 60 },
  'storm-wand': { name: "Sceptre d'orage", slot: 'weapon', cls: ['fire', 'wand'], bonus: { mag: 8 }, price: 150 },
  'shadow-wand': { name: "Baguette d'ombre", slot: 'weapon', cls: ['fire', 'wand'], bonus: { mag: 10, hp: -10 }, price: 0 },
  'traveler-cloak': { name: 'Cape de voyageur', slot: 'armor', cls: null, bonus: { def: 2, hp: 10 }, price: 40 },
  'leather-armor': { name: 'Armure de cuir', slot: 'armor', cls: null, bonus: { def: 4 }, price: 55 },
  'steel-cuirass': { name: "Cuirasse d'acier", slot: 'armor', cls: ['knight'], bonus: { def: 7 }, price: 130 },
  'plate-armor': { name: 'Armure de plates', slot: 'armor', cls: ['knight'], bonus: { def: 10, hp: 20 }, price: 230 },
  'mage-mantle': { name: 'Mantelet de mage', slot: 'armor', cls: ['fire', 'wand'], bonus: { def: 3, mag: 3 }, price: 80 },
  'wizard-robe': { name: "Robe d'archimage", slot: 'armor', cls: ['fire', 'wand'], bonus: { def: 5, mag: 5, mp: 15 }, price: 200 },
  'leather-belt': { name: 'Ceinture de cuir', slot: 'charm', cls: null, bonus: { hp: 15 }, price: 35 },
  'priest-circlet': { name: 'Diadème de prêtre', slot: 'head', cls: null, bonus: { mp: 15, mag: 2 }, price: 110 },
  'ranger-boots': { name: 'Bottes de pisteur', slot: 'feet', cls: null, bonus: { hp: 10, def: 2 }, price: 0 },
  'runed-bracers': { name: 'Brassards runiques', slot: 'charm', cls: null, bonus: { atk: 3, def: 3 }, price: 0, rar: 'rare' },
  'royal-cape': { name: 'Cape royale de Brumeval', slot: 'charm', cls: null, bonus: { hp: 20, atk: 2, mag: 2, def: 3 }, price: 0, rar: 'epic' },
  // trophées des Trois Fléaux
  'ignavar-heart': { name: "Cœur d'Ignavar", icon: 'dragon-flame-token', slot: 'charm', cls: null, bonus: { hp: 60, atk: 6, mag: 6, crit: 5, burn: 40 }, price: 0, rar: 'legend', ilvl: 15 },
  'gorgon-gaze': { name: 'Regard de Morgwen', icon: 'cursed-helmet', slot: 'head', cls: null, bonus: { def: 10, mag: 9, atk: 5, mp: 30, leech: 4 }, price: 0, rar: 'legend', ilvl: 13 },
  'troll-stride': { name: 'Pas du roi troll', icon: 'frost-boots', slot: 'feet', cls: null, bonus: { hp: 80, def: 12, thorns: 20, regen: 2 }, price: 0, rar: 'legend', ilvl: 16 },
  'dawn-blade': { name: 'Aube-de-Valbrune', icon: 'royal-king-sword', slot: 'weapon', cls: ['knight'], bonus: { atk: 30, crit: 8, critd: 30, leech: 5 }, price: 0, rar: 'legend', ilvl: 18 },
  'scourge-staff': { name: 'Bâton des Trois Fléaux', icon: 'golden-healing-staff', slot: 'weapon', cls: ['fire', 'wand'], bonus: { mag: 30, mp: 40, crit: 8, critd: 25 }, price: 0, rar: 'legend', ilvl: 18 },
};
for (const id of ['runed-axe', 'shadow-wand', 'war-cleaver']) EQUIP[id].rar = 'rare';
const STAT_FR = { hp: 'PV', mp: 'PM', atk: 'Force', mag: 'Magie', def: 'Défense', crit: 'Critique', critd: 'Dégâts critiques', leech: 'Vol de vie', regen: 'Régén. PM', gold: 'Or trouvé', mf: 'Butin rare', thorns: 'Épines', burn: 'Brûlure' };
const STAT_PCT = { crit: 1, critd: 1, leech: 1, gold: 1, mf: 1, thorns: 1, burn: 1 };

const XP_TABLE = [0, 0, 40, 95, 170, 260, 370, 500, 650, 820, 1010, 1220, 1450, 1700, 1980, 2280, 2600, 2950, 3330, 3740, 4180];

// ------------------------------------------------------------------ butin généré
const RARITY = {
  common: { name: 'Commun', color: '#c9cfe8', mult: 1, affixes: 0, price: 1, w: 55 },
  magic: { name: 'Magique', color: '#6fa8ff', mult: 1.1, affixes: 1, price: 2, w: 30 },
  rare: { name: 'Rare', color: '#f4d35e', mult: 1.2, affixes: 3, price: 4, w: 12 },
  epic: { name: 'Épique', color: '#c77dff', mult: 1.35, affixes: 4, price: 8, w: 2.7 },
  legend: { name: 'Légendaire', color: '#ff8c3a', mult: 1.5, affixes: 5, price: 15, w: .3 },
};
const RAR_ORDER = ['common', 'magic', 'rare', 'epic', 'legend'];
// [icône, nom, emplacement, niveau min, classes (k = chevalier, c = lanceurs de sorts), stat principale]
const BASES = [
  ['copper-sword', 'Épée de cuivre', 'weapon', 1, 'k', 'atk'], ['bronze-short-sword', 'Glaive de bronze', 'weapon', 2, 'k', 'atk'],
  ['falchion', 'Fauchon', 'weapon', 4, 'k', 'atk'], ['bearded-axe', 'Hache barbue', 'weapon', 5, 'k', 'atk'],
  ['spiked-iron-mace', 'Masse à pointes', 'weapon', 6, 'k', 'atk'], ['claymore', 'Claymore', 'weapon', 8, 'k', 'atk'],
  ['iron-battle-axe', 'Hache de bataille', 'weapon', 9, 'k', 'atk'], ['chunky-war-hammer', 'Marteau de guerre', 'weapon', 10, 'k', 'atk'],
  ['greatsword', 'Espadon', 'weapon', 11, 'k', 'atk'], ['executioner-axe', 'Hache du bourreau', 'weapon', 12, 'k', 'atk'],
  ['flaming-sword', 'Épée flamboyante', 'weapon', 13, 'k', 'atk'], ['ice-axe', 'Hache de givre', 'weapon', 13, 'k', 'atk'],
  ['holy-sword', 'Épée sacrée', 'weapon', 14, 'k', 'atk'], ['blue-crystal-sword', 'Lame de cristal', 'weapon', 15, 'k', 'atk'],
  ['thunder-hammer', 'Marteau-tonnerre', 'weapon', 15, 'k', 'atk'], ['royal-king-sword', 'Épée du roi', 'weapon', 16, 'k', 'atk'],
  ['apprentice-wand', "Baguette d'apprenti", 'weapon', 1, 'c', 'mag'], ['bone-wand', "Baguette d'os", 'weapon', 3, 'c', 'mag'],
  ['arcane-wand', 'Baguette arcanique', 'weapon', 5, 'c', 'mag'], ['crystal-wand', 'Baguette de cristal', 'weapon', 7, 'c', 'mag'],
  ['fire-wand', 'Baguette de feu', 'weapon', 8, 'c', 'mag'], ['ice-wand', 'Baguette de glace', 'weapon', 9, 'c', 'mag'],
  ['fire-mage-staff', 'Bâton du pyromage', 'weapon', 10, 'c', 'mag'], ['blood-wand', 'Baguette de sang', 'weapon', 11, 'c', 'mag'],
  ['golden-wand', 'Baguette dorée', 'weapon', 12, 'c', 'mag'], ['ice-mage-staff', 'Bâton du cryomage', 'weapon', 12, 'c', 'mag'],
  ['holy-wand', 'Baguette sacrée', 'weapon', 13, 'c', 'mag'], ['lightning-mage-staff', 'Bâton de foudre', 'weapon', 14, 'c', 'mag'],
  ['golden-healing-staff', 'Bâton de guérison', 'weapon', 15, 'c', 'mag'],
  ['chain-coif', 'Coiffe de mailles', 'head', 1, null, 'def'], ['priest-circlet', 'Diadème', 'head', 3, 'c', 'mp'],
  ['steel-helmet', "Casque d'acier", 'head', 4, 'k', 'def'], ['horned-helmet', 'Casque à cornes', 'head', 6, 'k', 'def'],
  ['visored-helmet', 'Heaume à visière', 'head', 9, 'k', 'def'], ['barbarian-helmet', 'Casque barbare', 'head', 11, 'k', 'atk'],
  ['fireproof-helmet', 'Casque ignifugé', 'head', 12, null, 'def'], ['frost-helmet', 'Casque de givre', 'head', 13, 'k', 'def'],
  ['holy-helmet', 'Casque sacré', 'head', 14, null, 'mag'], ['cursed-helmet', 'Casque maudit', 'head', 15, null, 'atk'],
  ['rogue-leather-armor', 'Cuir de rôdeur', 'armor', 2, null, 'def'], ['fur-cloak', 'Cape de fourrure', 'armor', 3, null, 'hp'],
  ['ranger-tunic', 'Tunique de pisteur', 'armor', 4, null, 'def'], ['scale-mail', "Cotte d'écailles", 'armor', 5, 'k', 'def'],
  ['mage-mantle', 'Mantelet de mage', 'armor', 5, 'c', 'mag'], ['mage-shoulder-pads', 'Spallières de mage', 'armor', 6, 'c', 'mag'],
  ['chainmail-armor', 'Cotte de mailles', 'armor', 7, 'k', 'def'], ['frost-cloak', 'Cape de givre', 'armor', 9, null, 'hp'],
  ['fireproof-cloak', 'Cape ignifugée', 'armor', 9, null, 'hp'], ['bone-armor', "Armure d'os", 'armor', 10, 'k', 'def'],
  ['wizard-robe', "Robe d'archimage", 'armor', 11, 'c', 'mag'], ['crystal-breastplate', 'Plastron de cristal', 'armor', 12, 'k', 'def'],
  ['holy-cloak', 'Cape sacrée', 'armor', 12, null, 'hp'], ['fireproof-chest-armor', 'Cuirasse ignifugée', 'armor', 13, 'k', 'def'],
  ['frost-chest-armor', 'Cuirasse de givre', 'armor', 13, 'k', 'def'], ['cursed-cloak', 'Cape maudite', 'armor', 14, null, 'mag'],
  ['holy-chest-armor', 'Cuirasse sacrée', 'armor', 15, 'k', 'def'], ['dragon-scale-armor', "Armure d'écailles de dragon", 'armor', 16, 'k', 'def'],
  ['cursed-chest-armor', 'Cuirasse maudite', 'armor', 16, 'k', 'atk'],
  ['leather-boots', 'Bottes de cuir', 'feet', 1, null, 'def'], ['fur-boots', 'Bottes fourrées', 'feet', 4, null, 'hp'],
  ['chain-boots', 'Bottes de mailles', 'feet', 6, null, 'def'], ['steel-boots', "Solerets d'acier", 'feet', 8, 'k', 'def'],
  ['iron-greaves', 'Grèves de fer', 'feet', 10, 'k', 'def'], ['frost-boots', 'Bottes de givre', 'feet', 12, null, 'hp'],
  ['fireproof-boots', 'Bottes ignifugées', 'feet', 12, null, 'def'], ['dragon-scale-boots', "Bottes d'écailles", 'feet', 15, null, 'def'],
  ['cursed-boots', 'Bottes maudites', 'feet', 16, null, 'atk'],
  ['chain-belt', 'Ceinture de mailles', 'charm', 2, null, 'hp'], ['iron-bracers', 'Brassards de fer', 'charm', 3, null, 'def'],
  ['ranger-bracers', 'Brassards de pisteur', 'charm', 4, null, 'atk'], ['runed-sash', 'Écharpe runique', 'charm', 6, null, 'mp'],
  ['bone-bracers', "Brassards d'os", 'charm', 7, null, 'atk'], ['mage-sash', 'Écharpe de mage', 'charm', 7, 'c', 'mag'],
  ['healing-cross-medallion', 'Médaillon de la croix', 'charm', 8, null, 'hp'], ['champion-belt', 'Ceinture de champion', 'charm', 9, null, 'hp'],
  ['crystal-bracers', 'Brassards de cristal', 'charm', 10, null, 'def'], ['mana-spark-gem', "Gemme d'étincelle", 'charm', 10, null, 'mp'],
  ['fireproof-belt', 'Ceinture ignifugée', 'charm', 11, null, 'hp'], ['frost-belt', 'Ceinture de givre', 'charm', 11, null, 'def'],
  ['holy-beam-medallion', "Médaillon d'aube", 'charm', 12, null, 'mag'], ['mirror-clone-gem', 'Gemme miroir', 'charm', 13, null, 'mag'],
  ['holy-belt', 'Ceinture sacrée', 'charm', 13, null, 'hp'], ['dragon-flame-token', 'Jeton de flamme', 'charm', 14, null, 'atk'],
  ['cursed-belt', 'Ceinture maudite', 'charm', 15, null, 'atk'],
];
// affixes : [stat, suffixe (objets magiques), valeur = a + b × niveau d'objet, emplacements]
const AFFIXES = [
  ['hp', 'de vitalité', 4, 2.2, 'weapon head armor feet charm'], ['mp', "de l'esprit", 3, 1.4, 'weapon head armor charm'],
  ['atk', 'de force', 1, .45, 'weapon head feet charm'], ['mag', 'du sage', 1, .45, 'weapon head armor charm'],
  ['def', 'du rempart', 1, .4, 'head armor feet charm'], ['crit', 'de précision', 2, .22, 'weapon head charm'],
  ['critd', 'du bourreau', 8, 1.4, 'weapon charm'], ['leech', 'du vampire', 1, .14, 'weapon charm'],
  ['regen', 'de méditation', 1, .1, 'head armor charm'], ['gold', 'de fortune', 5, 1.2, 'head feet charm'],
  ['mf', 'du chineur', 5, 1.2, 'head feet charm'], ['thorns', 'des ronces', 6, .8, 'armor feet'], ['burn', 'des braises', 8, 1.5, 'weapon charm'],
];
const NAME_A = ['Croc', 'Chant', 'Murmure', 'Serment', 'Éclat', 'Souffle', 'Cri', 'Larme', 'Ombre', 'Cœur', 'Voile', 'Écho', 'Sceau', 'Regard'];
const NAME_B = ['Cendre', 'Givre', 'Brume', 'Orage', 'Ronce', 'Lune', 'Braise', 'Aube', 'Fer', 'Tempête', 'Ossement', 'Marée', 'Épine', 'Crépuscule', 'Cristal', 'Corbeau'];

// ------------------------------------------------------------------ talents
// Trois branches par classe, cinq paliers. Un palier demande 2 points de plus dans sa branche que le précédent.
// d : texte ({v} = valeur au rang suivant ou actuel), per : valeur par rang ; pct = % des stats, add = bonus plats, hook = effet en combat, skill = nouvelle technique
const TALENTS = {
  knight: [
    { name: 'Rempart', color: '#9fc3ff', nodes: [
      { id: 'k_iron', name: 'Peau de fer', max: 3, d: 'Défense +{v} %', per: 6, pct: { def: .06 } },
      { id: 'k_tough', name: 'Robustesse', max: 3, d: 'PV max +{v} %', per: 5, pct: { hp: .05 } },
      { id: 'k_riposte', name: 'Riposte', max: 1, d: '25 % de chances de contre-attaquer quand un ennemi te frappe au corps à corps.', hook: { riposte: .25 } },
      { id: 'k_bastion', name: 'Bastion', max: 2, d: 'Rempart : +{v} % de réduction et 2,5 s de plus.', per: 10, hook: { guardUp: .1 } },
      { id: 'k_last', name: 'Dernier rempart', max: 1, d: 'Une fois par combat, un coup mortel te laisse à 1 PV et lève un Rempart.', hook: { cheatDeath: 1 } },
    ] },
    { name: 'Lame', color: '#ff9a7a', nodes: [
      { id: 'k_edge', name: 'Tranchant', max: 3, d: 'Force +{v} %', per: 5, pct: { atk: .05 } },
      { id: 'k_eye', name: 'Œil du bretteur', max: 3, d: 'Critique +{v} %', per: 3, add: { crit: 3 } },
      { id: 'k_bleed', name: 'Saignée', max: 1, d: 'Tes attaques physiques ont 30 % de chances de faire saigner (dégâts pendant 3 s).', hook: { bleed: .3 } },
      { id: 'k_exec', name: 'Exécution', max: 2, d: '+{v} % de dégâts contre les ennemis sous 30 % de PV.', per: 25, hook: { execute: .25 } },
      { id: 'k_storm', name: "Tempête d'acier", max: 1, d: 'Nouvelle technique : quatre coups éclair sur les ennemis proches.',
        skill: { id: 'steelstorm', name: "Tempête d'acier", cost: 16, lvl: 1, kind: 'atk', mult: .85, hits: 4, anim: 'atk', desc: 'Quatre coups éclair sur les ennemis proches.' } },
    ] },
    { name: 'Vaillance', color: '#ffd36b', nodes: [
      { id: 'k_endure', name: 'Endurance', max: 3, d: 'Régénération de PM +{v}', per: 1, add: { regen: 1 } },
      { id: 'k_second', name: 'Second souffle', max: 2, d: 'Une fois par combat, sous 30 % de PV, récupère {v} % de tes PV.', per: 15, hook: { secondWind: .15 } },
      { id: 'k_shield', name: "Frappe d'airain", max: 2, d: "Frappe du bouclier : +{v} % de chances d'étourdir.", per: 15, hook: { stunUp: .15 } },
      { id: 'k_loot', name: 'Butin du vétéran', max: 3, d: 'Or trouvé +{v} %, butin rare +{v} %', per: 10, add: { gold: 10, mf: 10 } },
      { id: 'k_rally', name: 'Cri de ralliement', max: 1, d: 'Nouvelle technique : soigne 30 % des PV et augmente la Force de 30 % pendant 8 s.',
        skill: { id: 'rally', name: 'Cri de ralliement', cost: 12, lvl: 1, kind: 'buff', anim: 'atk2', desc: 'Soin de 30 % et Force +30 % pendant 8 s.' } },
    ] },
  ],
  fire: [
    { name: 'Brasier', color: '#ff8a4a', nodes: [
      { id: 'f_pyro', name: 'Pyromanie', max: 3, d: 'Magie +{v} %', per: 5, pct: { mag: .05 } },
      { id: 'f_focus', name: 'Focalisation', max: 3, d: 'Critique +{v} %, dégâts critiques +{v}0 %', per: 3, add: { crit: 3, critd: 10 } },
      { id: 'f_splash', name: 'Boule instable', max: 1, d: 'La Boule de feu éclabousse les autres ennemis (40 % des dégâts).', hook: { splash: .4 } },
      { id: 'f_heat', name: 'Surchauffe', max: 2, d: '+{v} % de dégâts magiques tant que tes PM dépassent la moitié.', per: 12, hook: { overheat: .12 } },
      { id: 'f_nova', name: 'Supernova', max: 1, d: 'Nouvelle technique : une explosion ravageuse sur une large zone.',
        skill: { id: 'nova', name: 'Supernova', cost: 34, lvl: 1, kind: 'mag', mult: 2.9, all: true, burn: .6, anim: 'cast', meteor: true, desc: 'Dégâts massifs dans une large zone.' } },
    ] },
    { name: 'Cendres', color: '#ffb25a', nodes: [
      { id: 'f_embers', name: 'Braises tenaces', max: 3, d: 'Dégâts de brûlure +{v} %', per: 20, add: { burn: 20 } },
      { id: 'f_ignite', name: 'Combustion vive', max: 2, d: '+{v} % de chances de brûler', per: 15, hook: { burnChance: .15 } },
      { id: 'f_spread', name: 'Propagation', max: 1, d: "Quand un ennemi qui brûle meurt, la brûlure gagne les autres.", hook: { spread: 1 } },
      { id: 'f_combust', name: 'Combustion améliorée', max: 2, d: 'Combustion inflige ×{v} au lieu de ×2 sur une cible qui brûle.', per: .5, base: 2, hook: { combustUp: .5 } },
      { id: 'f_wall', name: 'Mur de flammes', max: 1, d: 'Nouvelle technique : un cône de flammes qui enflamme à coup sûr.',
        skill: { id: 'firewall', name: 'Mur de flammes', cost: 14, lvl: 1, kind: 'mag', mult: .8, all: true, burn: 1, anim: 'jet', desc: 'Touche et brûle tout ce qui est devant toi.' } },
    ] },
    { name: 'Phénix', color: '#ffd76b', nodes: [
      { id: 'f_mana', name: 'Réserve de mana', max: 3, d: 'PM max +{v} %', per: 8, pct: { mp: .08 } },
      { id: 'f_skin', name: 'Peau de braise', max: 3, d: 'PV max +{v} %, Défense +{v2}', per: 4, per2: 2, pct: { hp: .04 }, add: { def: 2 } },
      { id: 'f_siphon', name: 'Siphon', max: 2, d: 'Récupère {v} PM à chaque ennemi vaincu.', per: 5, hook: { siphon: 5 } },
      { id: 'f_aura', name: 'Aura ardente', max: 1, d: 'Les ennemis qui te frappent au corps à corps ont 35 % de chances de brûler.', hook: { aura: .35 } },
      { id: 'f_phoenix', name: 'Renaissance du phénix', max: 1, d: 'Une fois par combat, tu renais de tes cendres avec 40 % de tes PV.', hook: { revive: .4 } },
    ] },
  ],
  wand: [
    { name: 'Arcanes', color: '#b79bff', nodes: [
      { id: 'w_lore', name: 'Savoir arcanique', max: 3, d: 'Magie +{v} %', per: 5, pct: { mag: .05 } },
      { id: 'w_double', name: 'Flèche double', max: 1, d: 'La Flèche arcanique tire un second trait (60 % des dégâts).', hook: { doubleArrow: .6 } },
      { id: 'w_reso', name: 'Résonance', max: 3, d: 'Critique +{v} %', per: 3, add: { crit: 3 } },
      { id: 'w_sphere', name: 'Sphère instable', max: 2, d: "La Sphère d'éther touche aussi les autres ennemis ({v} % des dégâts).", per: 30, hook: { sphereSplash: .3 } },
      { id: 'w_stars', name: "Pluie d'étoiles", max: 1, d: 'Nouvelle technique : cinq étoiles frappent des ennemis au hasard, sans tenir compte de leur défense.',
        skill: { id: 'starfall', name: "Pluie d'étoiles", cost: 20, lvl: 1, kind: 'mag', mult: .9, hits: 5, pierce: true, anim: 'sphere', proj: 'arcane', desc: 'Cinq frappes qui ignorent la défense.' } },
    ] },
    { name: 'Esprits', color: '#7fe0a8', nodes: [
      { id: 'w_heal', name: 'Soins renforcés', max: 3, d: 'Soin +{v} %', per: 15, hook: { healUp: .15 } },
      { id: 'w_barrier', name: "Barrière d'éther", max: 2, d: 'Barrière : +{v} % de réduction des dégâts.', per: 10, hook: { barrierUp: .1 } },
      { id: 'w_guard', name: 'Esprit protecteur', max: 3, d: 'PV max +{v} %', per: 5, pct: { hp: .05 } },
      { id: 'w_pure', name: 'Purification', max: 1, d: 'Soin te rend aussi 10 PM.', hook: { healMana: 10 } },
      { id: 'w_commune', name: 'Communion', max: 1, d: 'Nouvelle technique : soigne 60 % des PV, purge les altérations et lève une Barrière (5 s).',
        skill: { id: 'commune', name: 'Communion', cost: 20, lvl: 1, kind: 'heal', pct: .6, barrier: 2, anim: 'cast', desc: 'Grand soin et Barrière pendant 5 s.' } },
    ] },
    { name: 'Errance', color: '#8fd3ff', nodes: [
      { id: 'w_step', name: 'Pas léger', max: 3, d: '{v} % de chances d\'esquiver une attaque', per: 4, hook: { dodge: .04 } },
      { id: 'w_eye', name: 'Œil du chineur', max: 3, d: 'Butin rare +{v} %', per: 10, add: { mf: 10 } },
      { id: 'w_purse', name: 'Bourse du voyageur', max: 2, d: 'Or trouvé +{v} %', per: 15, add: { gold: 15 } },
      { id: 'w_med', name: 'Méditation', max: 3, d: 'Régénération de PM +{v}', per: 1, add: { regen: 1 } },
      { id: 'w_pact', name: 'Pacte des esprits', max: 1, d: 'Toutes les 3 s en combat, 35 % de chances qu\'un esprit frappe un ennemi.', hook: { spiritPact: .35 } },
    ] },
  ],
};

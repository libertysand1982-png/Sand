// Les Braises de Brumeval : données du jeu (règles, classes, sorts, ennemis, objets, carte du Val).
// Une animation : [fichier, nombre d'images, images par seconde].

// ------------------------------------------------------------------ attributs (règles inspirées de D&D)
const ATTRS = [
  ['for', 'Force', 'Dégâts du guerrier et port des armures lourdes.'],
  ['dex', 'Dextérité', "Dégâts de l'archer, coups critiques et endurance."],
  ['con', 'Constitution', 'Points de vie et résistance aux étourdissements.'],
  ['int', 'Intelligence', 'Dégâts des sorts et réserve de mana.'],
  ['sag', 'Sagesse', 'Régénération de la ressource et résistance à la magie.'],
  ['cha', 'Charisme', "Prix des marchands et or trouvé sur les ennemis."],
];
const POINT_BUY = 27, ATTR_MIN = 8, ATTR_MAX = 15;
const POINT_COST = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };
const amod = s => Math.floor((s - 10) / 2);
const LEVEL_CAP = 10;
const xpNeed = l => Math.round(70 * Math.pow(l, 1.65));

// ------------------------------------------------------------------ sprites (planches à 8 directions)
const dir8 = (pre, fps = {}) => {
  const a = {}, def = { idle: 8, run: 13, atk1: 20, atk2: 20, atk3: 18, atk5: 18, spec: 14, roll: 18, hurt: 26, die: 9 };
  for (const k in def) a[k] = [pre + k, 8, fps[k] ?? def[k]];
  return a;
};
const SPR = {
  warrior: { fw: 112, fh: 112, foot: 72, ms: .8, anims: {
    idle: ['fts/hero_idle', 8, 8], run: ['fts/hero_run', 8, 14], atk1: ['fts/hero_atk1', 8, 20], atk2: ['fts/hero_atk2', 8, 20], atk3: ['fts/hero_atk3', 8, 16],
    roll: ['fts/hero_roll', 8, 18], guard: ['fts/hero_guard', 8, 8], hurt: ['fts/hero_hurt', 8, 26], die: ['fts/hero_die', 8, 9], spec: ['fts/hero_spec', 8, 14] } },
  mage: { fw: 112, fh: 112, foot: 72, ms: .8, anims: dir8('chars/mage_') },
  archer: { fw: 112, fh: 112, foot: 72, ms: .8, anims: dir8('chars/archer_') },
  ghoul: { fw: 112, fh: 112, foot: 72, ms: .8, anims: dir8('chars/ghoul_') },
  skel: { fw: 112, fh: 112, foot: 72, ms: .8, anims: dir8('chars/skel_') },
  necro: { fw: 112, fh: 112, foot: 72, ms: .8, anims: dir8('chars/necro_') },
  bandit: { fw: 112, fh: 112, foot: 72, ms: .8, anims: dir8('chars/bandit_') },
  brute: { fw: 112, fh: 112, foot: 72, ms: .8, anims: dir8('chars/brute_') },
  vil1: { fw: 80, fh: 80, foot: 56, ms: .8, anims: { idle: ['fts/npc1_idle', 8, 7] } },
  vil2: { fw: 80, fh: 80, foot: 56, ms: .8, anims: { idle: ['fts/npc2_idle', 8, 6] } },
  vil3: { fw: 80, fh: 80, foot: 56, ms: .8, anims: { idle: ['fts/npc3_idle', 8, 8] } },
};
// anciens effets de l'ancien jeu : [fichier, largeur, hauteur, images, images par seconde]
const FX = {
  fireball: ['hero/fire_charge', 64, 64, 12, 18],
  arcane: ['hero/wand_charge', 64, 128, 9, 16],
  roots: ['fx/m1', 72, 72, 8, 12],
  sigil: ['fx/m2', 72, 72, 8, 10],
  hearts: ['fx/m5', 72, 72, 8, 10],
  spikes: ['fx/m7', 72, 72, 8, 12],
  puff: ['fx/m9', 72, 72, 8, 16],
  slashF: ['fx/slash_foe', 101, 96, 12, 28],
  crit: ['fx/slash_crit', 128, 91, 10, 24],
  blockflash: ['fx/blockflash', 50, 64, 5, 22],
  dust: ['fx/dust', 25, 32, 5, 16],
};

// ------------------------------------------------------------------ classes
const CLASSES = {
  warrior: {
    name: 'Guerrier', sprite: 'warrior', main: 'for', res: 'rage', resName: 'Rage', resCol: '#c8402c', hp: 40, hpLvl: 11, speed: 4.1, armorMul: 1,
    weapon: 'sword', icon: 'w_basic', bonus: { for: 2, con: 1 }, suggest: { for: 15, dex: 13, con: 14, int: 8, sag: 12, cha: 10 },
    desc: "Acier, bouclier et colère. Le guerrier encaisse, pare au bouclier et bâtit sa Rage en frappant pour déchaîner des coups dévastateurs.",
    later: 'Archétypes à venir : Paladin, Champion',
    lmb: 'w_basic', rmb: 'w_guard', skills: ['w_brutal', 'w_whirl', 'w_charge', 'w_cry', 'w_sunder', 'w_wrath'],
  },
  mage: {
    name: 'Mage', sprite: 'mage', main: 'int', res: 'mana', resName: 'Mana', resCol: '#3d7bff', hp: 24, hpLvl: 7, speed: 4.0, armorMul: .55,
    weapon: 'staff', icon: 'm_fireball', bonus: { int: 2, sag: 1 }, suggest: { for: 8, dex: 13, con: 14, int: 15, sag: 12, cha: 10 },
    desc: "Fragile, mais maître du champ de bataille : feu, givre et foudre. Le mage doit rester à distance et se téléporter loin du danger.",
    later: 'Archétypes à venir : Mage de feu, Prêtre',
    lmb: 'm_basic', rmb: 'm_blink', skills: ['m_fireball', 'm_frost', 'm_barrier', 'm_chain', 'm_meteor', 'm_storm'],
  },
  archer: {
    name: 'Archer', sprite: 'archer', main: 'dex', res: 'focus', resName: 'Concentration', resCol: '#e0b43c', hp: 32, hpLvl: 9, speed: 4.4, armorMul: .75,
    weapon: 'bow', icon: 'a_basic', bonus: { dex: 2, sag: 1 }, suggest: { for: 10, dex: 15, con: 14, int: 8, sag: 13, cha: 12 },
    desc: "Rapide et précis. L'archer harcèle de loin, pose des pièges et bondit hors de portée. Une erreur au corps à corps se paie cher.",
    later: 'Archétypes à venir : Chasseur, Rôdeur',
    lmb: 'a_basic', rmb: 'a_aimed', skills: ['a_volley', 'a_poison', 'a_leap', 'a_trap', 'a_mark', 'a_rain'],
  },
};

// ------------------------------------------------------------------ techniques
// lvl : niveau requis, cost : ressource, cd : recharge (s), lock : temps pendant lequel le héros ne peut rien faire d'autre
const SKILLS = {
  // guerrier
  w_basic: { name: 'Taille', lvl: 1, cost: 0, cd: 0, stam: 11, desc: "Enchaînement de trois coups d'épée. Le troisième renverse les ennemis légers. +8 Rage par coup." },
  w_guard: { name: 'Garde au bouclier', lvl: 1, cost: 0, cd: 0, desc: "Maintenir : bloque 75 % des dégâts de face, au prix d'endurance. Une garde levée juste avant l'impact (parade) annule le coup et étourdit l'attaquant." },
  w_brutal: { name: 'Frappe brutale', lvl: 1, cost: 20, cd: 5, desc: 'Un coup lourd (240 % des dégâts) qui brise la posture et étourdit.' },
  w_whirl: { name: 'Tourbillon', lvl: 2, cost: 30, cd: 8, desc: 'Tournoie et frappe tout autour (160 %), repousse les ennemis.' },
  w_charge: { name: 'Charge', lvl: 4, cost: 15, cd: 10, desc: "Fonce vers la cible (jusqu'à 6 cases), insensible aux coups, et étourdit le premier ennemi touché." },
  w_cry: { name: 'Cri de guerre', lvl: 6, cost: 0, cd: 25, desc: '+40 Rage et +25 % de dégâts pendant 8 s.' },
  w_sunder: { name: 'Brise-armure', lvl: 8, cost: 25, cd: 12, desc: "Coup de 160 % qui brise les boucliers. La cible subit +30 % de dégâts pendant 8 s." },
  w_wrath: { name: 'Colère du Val', lvl: 10, cost: 60, cd: 40, desc: 'Bondit et frappe le sol : 400 % en zone, étourdit 1,5 s.' },
  // mage
  m_basic: { name: 'Trait arcanique', lvl: 1, cost: 0, cd: 0, stam: 8, desc: 'Projectile arcanique (100 %). Rend 3 points de mana en touchant.' },
  m_blink: { name: 'Transfert', lvl: 1, cost: 12, cd: 3, desc: "Se téléporte de 3,5 cases vers le curseur. Insensible aux coups pendant le transfert." },
  m_fireball: { name: 'Boule de feu', lvl: 1, cost: 14, cd: 2.5, desc: 'Explose à l\'impact (220 % en zone) et enflamme les ennemis.' },
  m_frost: { name: 'Nova de givre', lvl: 2, cost: 20, cd: 10, desc: 'Gèle les ennemis proches 2,5 s (120 %).' },
  m_barrier: { name: 'Barrière arcanique', lvl: 4, cost: 25, cd: 18, desc: 'Absorbe des dégâts égaux à 35 % de vos PV max pendant 8 s.' },
  m_chain: { name: "Chaîne d'éclairs", lvl: 6, cost: 22, cd: 7, desc: 'La foudre frappe la cible puis rebondit sur 4 ennemis (160 %).' },
  m_meteor: { name: 'Pluie de météores', lvl: 8, cost: 35, cd: 16, desc: 'Après 1 s, une météore s\'écrase sur la zone visée (420 %) et l\'enflamme.' },
  m_storm: { name: 'Tempête arcanique', lvl: 10, cost: 50, cd: 45, desc: 'Pendant 5 s, un éclair frappe un ennemi proche toutes les demi-secondes (100 % chacun).' },
  // archer
  a_basic: { name: 'Tir', lvl: 1, cost: 0, cd: 0, stam: 8, desc: 'Une flèche rapide (100 %). +5 de Concentration en touchant.' },
  a_aimed: { name: 'Tir visé', lvl: 1, cost: 25, cd: 1.5, desc: "Maintenir pour bander l'arc (jusqu'à 1,2 s), relâcher : flèche perforante de 120 à 320 %." },
  a_volley: { name: 'Volée', lvl: 1, cost: 30, cd: 6, desc: 'Cinq flèches en éventail (90 % chacune).' },
  a_poison: { name: 'Flèche empoisonnée', lvl: 2, cost: 20, cd: 5, desc: 'Empoisonne la cible : 240 % en 6 s et ralentissement.' },
  a_leap: { name: 'Saut arrière', lvl: 4, cost: 15, cd: 7, desc: "Bondit de 4 cases à l'opposé du curseur, insensible aux coups." },
  a_trap: { name: 'Piège à mâchoires', lvl: 6, cost: 25, cd: 14, desc: 'Pose un piège : le premier ennemi est immobilisé 3 s (150 %).' },
  a_mark: { name: 'Marque du chasseur', lvl: 8, cost: 20, cd: 20, desc: 'La cible subit +35 % de dégâts pendant 10 s ; chaque coup sur elle rend 10 de Concentration.' },
  a_rain: { name: 'Pluie de flèches', lvl: 10, cost: 50, cd: 35, desc: 'Pendant 4 s, une pluie de flèches frappe et ralentit la zone visée.' },
};

// ------------------------------------------------------------------ ennemis
// hp, dmg : multiplicateurs ; poise : résistance à l'étourdissement ; xp : multiplicateur
const FOES = {
  bandit: { name: 'Brigand', sprite: 'bandit', hp: 1, dmg: 1, speed: 3.7, poise: 30, xp: 1, ai: 'melee', range: 1.25, sfx: 'stab',
    atks: [{ anim: 'atk1', wind: .42, dmg: 1, arc: 100, range: 1.4 }, { anim: 'atk2', wind: .55, dmg: 1.4, arc: 70, range: 1.8, lunge: 1.6 }] },
  brute: { name: 'Cogneur', sprite: 'brute', scale: 1.15, hp: 1.7, dmg: 1.2, speed: 3.0, poise: 70, xp: 1.4, ai: 'melee', range: 1.35, sfx: 'armor',
    atks: [{ anim: 'atk1', wind: .7, dmg: 1.6, arc: 120, range: 1.6, kb: 1.2 }, { anim: 'atk2', wind: .95, dmg: 2.3, arc: 150, range: 1.8, kb: 2, heavy: 1 }] },
  ghoul: { name: 'Goule', sprite: 'ghoul', hp: .85, dmg: .9, speed: 4.4, poise: 25, xp: 1.1, ai: 'melee', range: 1.2, sfx: 'gob',
    atks: [{ anim: 'atk1', wind: .34, dmg: .8, arc: 110, range: 1.4, combo: 1 }, { anim: 'atk2', wind: .5, dmg: 1.2, arc: 90, range: 2.2, lunge: 2.4 }] },
  skel: { name: 'Squelette', sprite: 'skel', hp: 1.25, dmg: 1.1, speed: 3.2, poise: 50, xp: 1.3, ai: 'melee', range: 1.3, shield: .7, sfx: 'skel',
    atks: [{ anim: 'atk1', wind: .6, dmg: 1.2, arc: 110, range: 1.5 }, { anim: 'atk3', wind: .8, dmg: 1.6, arc: 60, range: 2, lunge: 1.2 }] },
  necro: { name: 'Nécromancien', sprite: 'necro', hp: .8, dmg: 1.1, speed: 2.6, poise: 20, xp: 1.4, ai: 'caster', range: 6, sfx: 'debuff',
    atks: [{ anim: 'atk3', wind: .7, dmg: 1, bolt: 7 }, { anim: 'spec', wind: 1.2, dmg: 1.6, zone: 1.4 }] },
  // gardiens et boss
  varek: { name: 'Varek le Balafré', sprite: 'bandit', scale: 1.35, tint: '#ff5030', hp: 7, dmg: 1.3, speed: 3.3, poise: 160, xp: 8, ai: 'melee', range: 1.4, boss: 1, sfx: 'stab',
    atks: [{ anim: 'atk1', wind: .5, dmg: .8, arc: 110, range: 1.6, combo: 2 }, { anim: 'atk2', wind: .8, dmg: 1.8, arc: 40, range: 7, charge: 1 }, { anim: 'spec', wind: 1, dmg: 0, call: 'bandit' }] },
  champion: { name: "Champion d'os", sprite: 'skel', scale: 1.45, tint: '#c8d8ff', hp: 8.5, dmg: 1.5, speed: 2.5, poise: 220, xp: 10, ai: 'melee', range: 1.6, boss: 1, shield: .8, sfx: 'skel',
    atks: [{ anim: 'atk1', wind: .75, dmg: 1.4, arc: 200, range: 2 }, { anim: 'spec', wind: 1.1, dmg: 2.4, zone: 2.6, self: 1 }, { anim: 'atk3', wind: .6, dmg: 1.2, arc: 60, range: 2.4, lunge: 2 }] },
  matron: { name: 'Mère des goules', sprite: 'ghoul', scale: 1.5, tint: '#9cff7a', hp: 9, dmg: 1.4, speed: 3.9, poise: 200, xp: 12, ai: 'melee', range: 1.5, boss: 1, sfx: 'zombie',
    atks: [{ anim: 'atk1', wind: .42, dmg: .8, arc: 120, range: 1.7, combo: 2 }, { anim: 'atk2', wind: 1, dmg: 2.2, zone: 1.9, leap: 1 }, { anim: 'spec', wind: .9, dmg: 0, call: 'ghoul' }] },
  malkar: { name: 'Malkar, le Mage de Brume', sprite: 'necro', scale: 1.55, tint: '#7a5cff', hp: 18, dmg: 1.25, speed: 2.8, poise: 400, xp: 30, ai: 'caster', range: 6, boss: 1, final: 1, sfx: 'debuff',
    atks: [{ anim: 'atk3', wind: .65, dmg: .75, bolt: 3 }, { anim: 'spec', wind: 1.1, dmg: 1.8, zone: 1.6, multi: 3 }, { anim: 'atk5', wind: 1.3, dmg: 2, ring: 1 }, { anim: 'atk2', wind: .8, dmg: 0, call: 'skel' }] },
};
// courbes : PV et dégâts d'un ennemi de niveau l (avant multiplicateurs)
const foeHp = l => 58 * Math.pow(1.24, l - 1);
const foeDmg = l => 12 * Math.pow(1.2, l - 1);

// ------------------------------------------------------------------ objets
const RARITY = [
  { name: 'Commun', col: '#c9c9c9', aff: 0 },
  { name: 'Magique', col: '#5b9bff', aff: 1 },
  { name: 'Rare', col: '#f4d35e', aff: 3 },
  { name: 'Épique', col: '#c77dff', aff: 4 },
  { name: 'Légendaire', col: '#ff9a3c', aff: 4 },
];
const SLOTS = { weapon: 'Arme', head: 'Tête', chest: 'Torse', hands: 'Mains', feet: 'Pieds', ring: 'Anneau', amulet: 'Amulette' };
const SLOT_ICONS = { sword: [63, 75], staff: [78, 85], bow: [86, 89], chest: [30, 47], head: [48, 62], hands: [16, 29], feet: [1, 15], ring: [90, 106], amulet: [107, 115] };
const BASES = {
  sword: ['Épée courte', 'Épée longue', 'Lame bâtarde', 'Épée de garde', 'Claymore du Val'],
  staff: ['Bâton de frêne', 'Bâton gravé', 'Sceptre de cristal', 'Bâton runique', 'Crosse du savant'],
  bow: ['Arc court', 'Arc de chasse', 'Arc long', 'Arc composite', 'Arc de guerre'],
  head: ['Capuchon', 'Casque de cuir', 'Heaume', 'Casque à cornes', 'Couronne de fer'],
  chest: ['Tunique', 'Brigandine', 'Cotte de mailles', 'Plastron', 'Armure de plaques'],
  hands: ['Gants de cuir', 'Mitaines', 'Gantelets', 'Gants de mailles', 'Poignes de fer'],
  feet: ['Bottes de cuir', 'Chausses', 'Grèves', 'Bottes ferrées', 'Solerets'],
  ring: ['Anneau de cuivre', "Anneau d'argent", "Chevalière", 'Anneau gravé', "Anneau d'or"],
  amulet: ['Pendentif', 'Talisman', 'Amulette', 'Médaillon', 'Torque'],
};
// affixes : [clé, libellé, valeur de base par niveau, arrondi]
const AFFIXES = [
  ['for', 'Force', .13, 1], ['dex', 'Dextérité', .13, 1], ['con', 'Constitution', .12, 1], ['int', 'Intelligence', .13, 1], ['sag', 'Sagesse', .13, 1], ['cha', 'Charisme', .12, 1],
  ['hp', 'PV max', 2.2, 1], ['dmg', '% de dégâts', 1.1, 1], ['crit', '% de critique', .5, 1], ['critd', '% de dégâts critiques', 2.5, 1],
  ['armor', 'Armure', 1.6, 1], ['regen', 'PV par seconde', .12, 10], ['leech', '% de vol de vie', .25, 10], ['cdr', '% de recharge réduite', .8, 1],
  ['speed', '% de vitesse de déplacement', .6, 1], ['stam', 'Endurance max', 1, 1], ['resgen', '% de régénération de ressource', 2, 1],
];
const SUFFIX = { for: 'du Taureau', dex: 'du Lynx', con: "de l'Ours", int: 'du Hibou', sag: 'du Sage', cha: 'du Héraut', hp: 'de Vigueur', dmg: 'de Carnage', crit: 'de Précision', critd: 'de Ruine',
  armor: 'du Rempart', regen: 'de Jouvence', leech: 'du Vampire', cdr: 'de Célérité', speed: 'du Vent', stam: "d'Endurance", resgen: 'de Ferveur' };
const RARE_NAMES = ['Croc', 'Murmure', 'Serment', 'Fléau', 'Éclat', 'Ombre', 'Chant', 'Brasier', 'Sentinelle', 'Lien', 'Cri', 'Voile'];
const RARE_OF = ['du Val', 'des Brumes', "de l'Aube", 'du Crépuscule', 'des Anciens', 'de Brumeval', 'des Cendres', 'du Loup', 'des Tempêtes', 'du Gardien'];
// légendaires : bonus unique géré en combat
const UNIQUES = [
  { key: 'croc', slot: 'weapon', cls: 'warrior', name: 'Croc-de-Brume', icon: 72, text: 'Les coups critiques font saigner (60 % en 4 s) et rendent 3 % des PV.', aff: { for: 4, crit: 6, dmg: 12 } },
  { key: 'hiver', slot: 'weapon', cls: 'mage', name: "Bâton de l'Hiver éternel", icon: 81, text: 'Nova de givre se recharge deux fois plus vite ; vos traits ralentissent.', aff: { int: 4, cdr: 8, dmg: 10 } },
  { key: 'vent', slot: 'weapon', cls: 'archer', name: 'Murmure du Vent', icon: 88, text: 'Une flèche sur quatre se divise en trois.', aff: { dex: 4, crit: 5, speed: 6 } },
  { key: 'couronne', slot: 'head', name: 'Couronne du Roi déchu', icon: 62, text: '+1 fiole de soin.', aff: { con: 3, hp: 30, sag: 2 } },
  { key: 'cuirasse', slot: 'chest', name: 'Cuirasse de Varek', icon: 40, text: 'Réduit tous les dégâts subis de 12 % et renvoie 30 % des coups au corps à corps.', aff: { con: 3, armor: 20 } },
  { key: 'ombre', slot: 'feet', name: "Bottes de l'Ombre", icon: 14, text: 'Les roulades coûtent 40 % d\'endurance en moins et durent plus longtemps.', aff: { dex: 3, speed: 10 } },
  { key: 'flamme', slot: 'ring', name: 'Anneau de la Flamme-Cœur', icon: 104, text: 'Vos coups enflamment (40 % en 3 s).', aff: { dmg: 10, crit: 4 } },
  { key: 'malkar', slot: 'amulet', name: 'Œil de Malkar', icon: 113, text: '+25 % de dégâts, mais -10 % de PV max.', aff: { int: 3, for: 3, dex: 3 } },
];
// chances de rareté d'un objet trouvé (sur 1000), avant bonus
const RARITY_ODDS = [0, 260, 60, 12, 2.5];

// ------------------------------------------------------------------ carte du Val de Brumeval (pixels de la carte peinte)
const MAPW = 2400, MAPH = 1700;
const RIVER = [[1290, -20], [1240, 180], [1130, 380], [1080, 560], [1110, 760], [1010, 930], [1060, 1120], [1230, 1290], [1300, 1480], [1380, 1720]];
const LAKE = { x: 560, y: 1140, rx: 150, ry: 85 };
const ROADS = [
  [[820, 1080], [960, 1110], [1080, 1125], [1230, 1150], [1400, 1200], [1560, 1250]], // vers le camp
  [[820, 1080], [760, 930], [680, 780], [600, 650], [700, 520], [880, 430], [1050, 380], [1180, 300]], // vers la tour par le bois
  [[820, 1080], [700, 1240], [560, 1330], [420, 1380], [300, 1450]], // vers le marais et la crypte
  [[960, 1110], [1040, 950], [1110, 820], [1290, 700], [1480, 620], [1650, 560]], // vers les ruines
  [[1650, 560], [1840, 420], [2050, 210]], // vers le col du Nord
  [[820, 1080], [840, 1300], [880, 1560], [900, 1720]], // route du Sud (fermée)
];
const FORESTS = [{ x: 560, y: 640, r: 330 }, { x: 1900, y: 1000, r: 260 }, { x: 330, y: 330, r: 220 }, { x: 1500, y: 900, r: 140 }, { x: 1250, y: 1500, r: 160 }];
const MARSH = { x: 380, y: 1360, r: 290 };
const FIELDS = { x: 1080, y: 1230, r: 170 };
// lieux : town (village), lair (gardien), poi (point de repos), gate (passage fermé)
const PLACES = [
  { id: 'brumeval', name: 'Brumeval', kind: 'town', x: 820, y: 1080, desc: 'Le village. Marchand, auberge (repos) et Ysolde.' },
  { id: 'moulin', name: 'Moulin de Haute-Prée', kind: 'poi', x: 1150, y: 1205, desc: 'Un moulin abandonné. Les brigands rôdent dans les champs.' },
  { id: 'bois', name: 'Bois des Murmures', kind: 'zone', x: 560, y: 640, desc: 'Une forêt dense où les morts ne dorment plus.' },
  { id: 'camp', name: 'Camp de Varek', kind: 'lair', x: 1560, y: 1250, boss: 'varek', lvl: 5, biome: 'camp', desc: 'Le repaire de Varek le Balafré et de ses brigands.' },
  { id: 'ruines', name: 'Ruines de Saint-Aldo', kind: 'lair', x: 1650, y: 560, boss: 'champion', lvl: 7, biome: 'ruines', desc: "Une abbaye en ruine, gardée par un champion d'os." },
  { id: 'marais', name: 'Marais de Fiel', kind: 'zone', x: 420, y: 1330, desc: 'Brume épaisse, eaux noires et goules affamées.' },
  { id: 'crypte', name: 'Crypte des Noyés', kind: 'lair', x: 300, y: 1450, boss: 'matron', lvl: 8, biome: 'marais', desc: 'Sous les eaux, la Mère des goules veille sur sa couvée.' },
  { id: 'tour', name: 'Tour de Malkar', kind: 'lair', x: 1180, y: 290, boss: 'malkar', lvl: 10, biome: 'tour', need: 10, desc: "Le mage Malkar y entretient la malédiction du Val. Il faut être de niveau 10 pour forcer le sceau." },
  { id: 'col', name: 'Col du Nord', kind: 'gate', x: 2050, y: 210, desc: "Le chemin vers le reste du monde. Il s'ouvrira quand la malédiction sera levée." },
  { id: 'sud', name: 'Route du Sud', kind: 'gate', x: 900, y: 1660, desc: 'Un éboulement bloque la route. (Bientôt.)' },
];
// groupes d'ennemis qui patrouillent sur la carte : position, niveau, composition, décor de l'arène
const GROUPS = [
  { id: 'g1', x: 990, y: 1010, lvl: 1, comp: ['bandit'], biome: 'plaine' },
  { id: 'g2', x: 1120, y: 1290, lvl: 1, comp: ['bandit', 'bandit'], biome: 'plaine' },
  { id: 'g3', x: 690, y: 960, lvl: 2, comp: ['ghoul'], biome: 'foret' },
  { id: 'g4', x: 1280, y: 1110, lvl: 2, comp: ['bandit', 'brute'], biome: 'plaine' },
  { id: 'g5', x: 640, y: 780, lvl: 2, comp: ['ghoul', 'ghoul'], biome: 'foret' },
  { id: 'g6', x: 470, y: 610, lvl: 3, comp: ['ghoul', 'ghoul', 'ghoul'], biome: 'foret' },
  { id: 'g7', x: 1430, y: 1180, lvl: 3, comp: ['bandit', 'bandit', 'brute'], biome: 'camp' },
  { id: 'g8', x: 380, y: 520, lvl: 4, comp: ['ghoul', 'necro'], biome: 'foret' },
  { id: 'g9', x: 1640, y: 1340, lvl: 4, comp: ['brute', 'brute'], biome: 'camp' },
  { id: 'g10', x: 1210, y: 760, lvl: 4, comp: ['skel', 'skel'], biome: 'plaine' },
  { id: 'g11', x: 1390, y: 650, lvl: 5, comp: ['skel', 'skel', 'necro'], biome: 'ruines' },
  { id: 'g12', x: 1760, y: 640, lvl: 6, comp: ['skel', 'skel', 'skel'], biome: 'ruines' },
  { id: 'g13', x: 560, y: 1310, lvl: 5, comp: ['ghoul', 'ghoul', 'necro'], biome: 'marais' },
  { id: 'g14', x: 360, y: 1210, lvl: 6, comp: ['ghoul', 'ghoul', 'ghoul', 'ghoul'], biome: 'marais' },
  { id: 'g15', x: 1560, y: 480, lvl: 7, comp: ['skel', 'necro', 'necro'], biome: 'ruines' },
  { id: 'g16', x: 220, y: 1340, lvl: 7, comp: ['necro', 'ghoul', 'brute'], biome: 'marais' },
  { id: 'g17', x: 860, y: 470, lvl: 8, comp: ['skel', 'skel', 'necro'], biome: 'foret' },
  { id: 'g18', x: 1010, y: 360, lvl: 9, comp: ['skel', 'brute', 'necro', 'skel'], biome: 'tour' },
  { id: 'g19', x: 1330, y: 360, lvl: 9, comp: ['necro', 'necro', 'skel'], biome: 'tour' },
  { id: 'g20', x: 1880, y: 470, lvl: 8, comp: ['skel', 'skel', 'brute', 'necro'], biome: 'ruines' },
  { id: 'g21', x: 1900, y: 1050, lvl: 6, comp: ['bandit', 'bandit', 'brute', 'bandit'], biome: 'foret' },
  { id: 'g22', x: 300, y: 860, lvl: 5, comp: ['ghoul', 'ghoul', 'brute'], biome: 'foret' },
];

// ------------------------------------------------------------------ quêtes et dialogues
const QUESTS = {
  main: { name: 'La malédiction du Val', steps: [
    "Parler à Ysolde, sur la place de Brumeval.",
    "Gagner en force : atteindre le niveau 10.",
    'Forcer le sceau de la Tour de Malkar et vaincre le mage.',
    'La malédiction est levée. Le Col du Nord est ouvert.',
  ] },
  tobin: { name: 'Marchandises volées', goal: 6, kill: ['bandit', 'brute'], text: 'Tuer des brigands ou des cogneurs', reward: { gold: 120, item: 1 } },
  bors: { name: 'Les morts qui marchent', goal: 10, kill: ['ghoul', 'skel', 'necro'], text: 'Abattre des morts-vivants', reward: { gold: 200, item: 2 } },
  guardians: { name: 'Les trois gardiens', goal: 3, text: 'Vaincre Varek, le Champion d\'os et la Mère des goules', reward: { gold: 500, item: 3 } },
};

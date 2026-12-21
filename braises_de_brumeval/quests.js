// Villageois, quêtes en chaîne, dialogues illustrés, jets d'attributs, chronique, bestiaire et hauts faits.
'use strict';

// ------------------------------------------------------------------ villageois de Brumeval
// por : numéro du portrait peint (assets/por/N.jpg) · spr : sprite isométrique · at : position dans le village
const NPCS = {
  ysolde: { name: 'Ysolde', title: 'Gardienne des feux', por: 46, spr: 'vil1', tint: '#b070ff', tintA: .2, at: [2.9, -1.3],
    greet: () => S.bosses.malkar ? 'Les feux brûlent clair, pour la première fois depuis des années. Grâce à vous.' : S.qs.main1 ? `Les feux tiennent encore, ${esc(S.name)}. Mais chaque nuit, la brume les mord un peu plus.` : `Un voyageur… Approchez du feu. Personne n'entre plus dans le Val, d'habitude. Je suis Ysolde : je garde les feux qui tiennent la brume hors de Brumeval.`,
    barks: ['La brume a un goût de cendre, ce soir.', 'Ne laissez jamais un feu mourir.', 'Malkar nous regarde depuis sa tour.'],
    topics: [
      { q: 'Qui est Malkar ?', a: "Un mage de la cour du roi, autrefois. Il cherchait à vaincre la mort. Il y a sept ans, il s'est enfermé dans sa tour au nord du Val, et la brume est sortie de ses fenêtres. Depuis, les morts se relèvent et le Col du Nord est scellé." },
      { q: 'Pourquoi le sceau de la tour ?', a: "Le sceau repousse ceux qui n'ont pas assez de force en eux. Il faut atteindre le <b>niveau 10</b> pour le briser. Apprenez, battez-vous, et revenez plus fort." },
      { q: 'Où chercher du travail ?', cond: () => true, a: () => hintText() },
    ] },
  garin: { name: 'Garin', title: 'Capitaine de la garde', por: 19, spr: 'warrior', tint: '#6f86a8', tintA: .3, at: [6.3, 7.9],
    greet: () => S.qs.main2?.st === 'done' ? `${esc(S.name)}. La garde vous salue. Le tableau des primes vous attend, si l'or vous intéresse.` : 'Halte. Brumeval est sous ma garde. Vous avez une tête à savoir tenir une arme… tant mieux, il nous en manque.',
    barks: ['Rien à signaler. Pour l\'instant.', 'Gardez votre arme à portée.', 'Encore une nuit sans dormir.'],
    topics: [{ q: 'Combien d\'hommes reste-t-il ?', a: "Six gardes, dont deux qui tiennent à peine debout. Avant la brume, nous étions quarante. Le reste est mort… ou marche encore, quelque part dans le bois." }] },
  marthe: { name: 'Marthe', title: 'Aubergiste du Chaudron', por: 47, spr: 'vil1', tint: '#d07a40', tintA: .22, at: [-5.4, -3.2], inn: true,
    greet: () => S.freeRest ? `Pour vous, la chambre est offerte, ${esc(S.name)}. Gaspard a tout payé d'avance, il insiste.` : 'Bienvenue au Chaudron ! Une soupe chaude, un lit sec, et des nouvelles fraîches. Tout se paie, sauf le sourire.',
    barks: ['Soupe aux poireaux ce soir !', 'Essuyez vos bottes avant d\'entrer.', 'Le dernier lit sec du Val, c\'est chez moi.'],
    topics: [{ q: 'Des rumeurs ?', a: () => hintText(true) }] },
  tobin: { name: 'Tobin', title: 'Marchand', por: 29, spr: 'vil3', at: [3.7, 1.3], shop: true,
    greet: () => S.qs.tob3?.st === 'done' ? 'Mon meilleur client ! Et mon sauveur, accessoirement. Que puis-je pour vous ?' : 'Tobin, marchand, pour vous servir. Mes prix sont honnêtes. Enfin, honnêtes pour une région maudite.',
    barks: ['Lames, cuirs, babioles !', 'Tout s\'achète, tout se vend.', 'Les routes ne sont plus sûres…'],
    topics: [{ q: 'Comment vont les affaires ?', a: "Mal. Les brigands de Varek pillent toutes mes charrettes sur la route de l'est. Si ça continue, je vendrai mes propres bottes." }] },
  bors: { name: 'Bors', title: 'Forgeron', por: 50, spr: 'vil3', tint: '#b8501c', tintA: .3, at: [-5.6, 1.8], forge: true,
    greet: () => 'Hm. Si c\'est pour discuter, je tape en même temps. Si c\'est pour du fer, parlez vite.',
    barks: ['*clang* *clang*', 'Le bon fer ne ment pas.', 'Il me faut du charbon…'],
    topics: [{ q: 'Que forgez-vous ?', a: "Des lames pour la garde, des clous pour les cercueils. Ces temps-ci, surtout des clous." }] },
  liane: { name: 'Liane', title: 'Herboriste', por: 3, spr: 'vil1', tint: '#5fb040', tintA: .25, at: [-7.0, -1.6],
    greet: () => 'Attention aux plants ! Ah, pardon. Bonjour. Vous saignez un peu, là. Non ? C\'est de la boue. Tant mieux.',
    barks: ['La sauge pousse mal dans la brume.', 'Chaque plante soigne quelque chose.', 'Ne marchez pas sur la menthe !'],
    topics: [{ q: 'Vos remèdes soignent la brume ?', a: "Ils soignent les plaies. La brume, elle, ronge l'esprit avant le corps. Mais une bonne fiole vous gardera debout assez longtemps pour fuir." }] },
  anselme: { name: 'Frère Anselme', title: 'Prêtre de la chapelle', por: 43, spr: 'mage', tint: '#d8c49a', tintA: .45, at: [1.6, -5.2],
    greet: () => 'Que la flamme vous garde, mon enfant. La chapelle est ouverte à tous, même aux âmes qui portent une épée.',
    barks: ['Prions pour ceux qui marchent encore.', 'La flamme ne juge pas.', 'Les morts méritent le repos.'],
    topics: [{ q: 'D\'où viennent les morts qui marchent ?', a: "Des nécromanciens, disciples de Malkar. Ils lisent dans ses pages noires et rappellent les morts du cimetière. Tant qu'ils vivront, nos défunts ne dormiront pas." }] },
  gaspard: { name: 'Gaspard', title: 'Meunier', por: 4, spr: 'vil3', tint: '#e8d8b0', tintA: .25, at: [-0.4, 6.6],
    greet: () => S.qs.pip1?.st === 'done' ? 'Pip ne me quitte plus d\'une semelle. Je vous dois tout, vous savez.' : S.qs.pip1 ? 'Vous l\'avez trouvé ? Dites-moi que vous l\'avez trouvé…' : 'Vous… vous êtes armé ? Pitié, aidez-moi. Mon fils…',
    barks: ['Pip… où es-tu…', 'Le moulin est à l\'arrêt depuis des mois.', 'Je n\'aurais jamais dû le laisser seul.'] },
  pip: { name: 'Pip', title: 'Fils du meunier', por: 40, spr: 'vil3', tint: '#ffd8a0', tintA: .2, scale: .72, at: [0.5, 7.4], cond: () => S.qs.pip1?.st === 'done',
    greet: () => `C'est vous qui m'avez sauvé ! Quand je serai grand, je serai un ${CLASSES[S.cls].name.toLowerCase()}, comme vous.`,
    barks: ['Waaah, une vraie épée !', 'Papa dit que je dois rester ici.', 'J\'ai pas eu peur. Un peu.'] },
  kael: { name: 'Kael', title: 'Chasseur', por: 48, spr: 'archer', tint: '#3f6a34', tintA: .3, at: [7.6, 2.4],
    greet: () => 'Vous marchez trop fort. Dans le bois, ça vous coûterait la vie. Bon. Vous chassez ?',
    barks: ['Le vent tourne.', 'Les bêtes ont fui le Val.', 'Je sens l\'odeur des goules d\'ici.'],
    topics: [{ q: 'Des conseils de chasseur ?', a: "Les goules sont rapides mais fragiles : roulez sur le côté quand elles bondissent. Les squelettes bloquent de face, prenez-les de flanc. Et ne combattez jamais un cogneur sans endurance pour rouler." }] },
  ombre: { name: "L'Inconnu", title: 'Voyageur encapuchonné', por: 21, spr: 'vil2', at: [-2.0, -4.2], cond: () => S.lvl >= 5 && !S.qs.omb1?.ended,
    greet: () => S.qs.omb1 ? 'Toujours vivant ? Bien. Vous m\'êtes plus utile ainsi.' : 'Asseyez-vous. Ou non, restez debout, les héros aiment ça. Je sais des choses sur Malkar que même la gardienne ignore.',
    barks: ['…', 'Vous me cherchiez ?', 'Pas si fort.'] },
};

// ------------------------------------------------------------------ quêtes en chaîne
// obj : kill (foes, n, biome?) · collect (item, from, chance, n) · visit (place) · boss · talk (npc) · level (n) · fight (place, comp, lvl, biome)
// reward : xp (part du niveau), gold, items [{rar, slot}], choice [{rar, slot}] (on en garde un), flask, pt, heal, free
const QUESTS = {
  // ---- trame principale : Ysolde et Garin
  main1: { chain: 'La malédiction du Val', name: 'Le dernier village', giver: 'ysolde', turnIn: 'garin', main: 1,
    offer: () => `Le mage Malkar a jeté la brume sur le Val. Sa tour se dresse au nord, protégée par un sceau. Vous voulez nous aider ? Alors commencez par voir <b>Garin</b>, le capitaine. Il est à l'entrée du village, près des tours de guet.`,
    yes: 'Je vais voir le capitaine.', obj: [{ t: 'talk', npc: 'garin', txt: 'Parler au capitaine Garin, à l\'entrée du village' }],
    done: () => `Ysolde vous envoie ? Elle a l'œil pour les gens utiles. Écoutez : je n'ai plus assez d'hommes pour patrouiller. Tout ce que vous ferez dehors nous sauvera du temps.`,
    reward: { xp: .3, gold: 20 }, chron: () => `${S.name} arriva à Brumeval, le dernier village libre du Val. Ysolde, la gardienne des feux, lui parla de Malkar et de sa tour scellée.` },
  main2: { chain: 'La malédiction du Val', name: 'La brume qui marche', giver: 'garin', main: 2, req: { done: ['main1'] },
    offer: () => `Des goules sortent du <b>Bois des Murmures</b>, au nord-ouest. Elles rôdent de plus en plus près. Allez voir ce qui se passe dans ce bois et abattez-en quatre. Revenez vivant, c'est un ordre.`,
    yes: 'J\'y vais.', obj: [{ t: 'visit', place: 'bois', txt: 'Explorer le Bois des Murmures' }, { t: 'kill', foes: ['ghoul'], n: 4, txt: 'Abattre des goules' }],
    during: 'Le bois est au nord-ouest, après le pont. Quatre goules, pas une de moins.',
    done: () => `Quatre goules… et vous tenez debout. Vous êtes plus solide que vous n'en avez l'air. Prenez ce que vous voulez à l'armurerie, vous l'avez mérité.`,
    reward: { xp: .5, gold: 40, choice: [{ rar: 1, slot: 'weapon' }, { rar: 1, slot: 'chest' }, { rar: 1, slot: 'head' }] },
    chron: () => `Envoyé par le capitaine Garin, ${S.name} s'enfonça dans le Bois des Murmures et en revint avec le sang des goules sur sa lame.` },
  main3: { chain: 'La malédiction du Val', name: 'Les trois gardiens', giver: 'ysolde', main: 3, req: { done: ['main2'], lvl: 4 },
    offer: () => `Garin dit que vous êtes solide. Alors écoutez : Malkar tire sa force de trois gardiens. <b>Varek le Balafré</b> dans son camp à l'est, le <b>Champion d'os</b> des ruines de Saint-Aldo, et la <b>Mère des goules</b> dans la crypte du marais. Tant qu'ils vivent, sa tour reste imprenable.`,
    yes: 'Je les abattrai.', obj: [{ t: 'boss', boss: 'varek', txt: 'Vaincre Varek le Balafré (camp, est)' }, { t: 'boss', boss: 'champion', txt: 'Vaincre le Champion d\'os (ruines, nord-est)' }, { t: 'boss', boss: 'matron', txt: 'Vaincre la Mère des goules (crypte, sud-ouest)' }],
    during: 'Varek est le moins redoutable. Commencez par lui. La crypte, gardez-la pour la fin.',
    done: () => `Les trois gardiens sont tombés. Je l'ai senti : la brume a reculé d'un pas. Prenez ceci. Ce sont les reliques de l'ancienne garde. Elles attendaient quelqu'un comme vous.`,
    reward: { xp: .6, gold: 300, choice: [{ rar: 3, slot: 'weapon' }, { rar: 3, slot: 'chest' }, { rar: 3, slot: 'amulet' }] },
    chron: () => `Un à un, les trois gardiens de Malkar tombèrent sous les coups de ${S.name} : Varek le Balafré, le Champion d'os et la Mère des goules.` },
  main4: { chain: 'La malédiction du Val', name: 'Le sceau de la tour', giver: 'ysolde', main: 4, req: { done: ['main2'], lvl: 8 },
    offer: () => `Vous approchez de la force qu'il faut pour briser le sceau. Atteignez le <b>niveau 10</b>, puis montez à la tour, au nord. Malkar vous attendra. Il attend tout le monde.`,
    yes: 'Malkar tombera.', obj: [{ t: 'level', n: 10, txt: 'Atteindre le niveau 10' }, { t: 'boss', boss: 'malkar', txt: 'Vaincre Malkar dans sa tour' }],
    during: 'Le sceau ne cédera qu\'au niveau 10. Reposez-vous, préparez vos fioles, et n\'y allez pas seul… enfin, si. Vous êtes seul.',
    done: () => `C'est fini. La brume se déchire au-dessus du Val, et le Col du Nord s'est ouvert ce matin. ${esc(S.name)}… le monde est grand, au-delà du col. Il aura besoin de vous.`,
    reward: { xp: .2, gold: 1000, title: 'Libérateur du Val' }, chron: () => `Au sommet de sa tour, Malkar, le Mage de Brume, tomba. La malédiction du Val fut levée, et le Col du Nord s'ouvrit devant ${S.name}.` },

  // ---- Tobin, le marchand
  tob1: { chain: 'Les routes de l\'est', name: 'Marchandises volées', giver: 'tobin', req: { lvl: 1 },
    offer: () => `Les brigands de Varek pillent mes charrettes. Abattez-en quelques-uns et rapportez-moi mes <b>ballots</b> : trois suffiront, le reste est sûrement déjà bu.`,
    yes: 'Marché conclu.', obj: [{ t: 'kill', foes: ['bandit', 'brute'], n: 5, txt: 'Abattre des brigands ou des cogneurs' }, { t: 'collect', item: 'Ballot de Tobin', from: ['bandit', 'brute'], chance: .55, n: 3, txt: 'Récupérer les ballots de Tobin' }],
    during: 'Les brigands traînent dans les champs à l\'est et au sud. Mes ballots portent un T brodé.',
    done: () => 'Mes ballots ! Un peu déchirés, mais entiers. Voilà votre paie.',
    check: { attr: 'cha', dc: 12, label: 'Ces brigands étaient nombreux. Ma peine vaut plus que ça.', ok: 'Bon, bon… Vous avez raison. Je rajoute quelques pièces. Ne le dites à personne.', ko: 'Ha ! Bien essayé. Le prix reste le prix.', bonus: { gold: 50 } },
    reward: { xp: .35, gold: 80, items: [{ rar: 1 }] }, chron: () => `${S.name} rapporta à Tobin ses ballots volés, arrachés aux brigands des routes.` },
  tob2: { chain: 'Les routes de l\'est', name: 'Les receleurs du moulin', giver: 'tobin', req: { done: ['tob1'], lvl: 3 },
    offer: () => `Mes ballots ont été revendus au <b>Moulin de Haute-Prée</b>, à l'est. Des receleurs s'y cachent. Chassez-les, et je saurai vous montrer ma reconnaissance.`,
    yes: 'Je m\'en occupe.', obj: [{ t: 'fight', place: 'moulin', comp: ['bandit', 'brute', 'bandit'], lvl: 4, biome: 'plaine', txt: 'Chasser les receleurs du Moulin de Haute-Prée' }],
    during: 'Le moulin est à l\'est, de l\'autre côté de la rivière.',
    done: () => 'Le moulin est libre ? Les fermiers pourront y retourner. Choisissez dans ma réserve, vous l\'avez gagné.',
    reward: { xp: .45, gold: 120, choice: [{ rar: 2, slot: 'hands' }, { rar: 2, slot: 'feet' }, { rar: 2, slot: 'ring' }] }, chron: () => `Au Moulin de Haute-Prée, ${S.name} chassa les receleurs qui revendaient le butin des brigands.` },
  tob3: { chain: 'Les routes de l\'est', name: 'La tête de Varek', giver: 'tobin', req: { done: ['tob2'], lvl: 5 },
    offer: () => `Tant que <b>Varek le Balafré</b> vivra, les routes resteront fermées. Son camp est à l'est. Je n'ai pas de quoi payer une armée… mais j'ai de quoi payer un héros.`,
    yes: 'Varek ne verra pas l\'hiver.', obj: [{ t: 'boss', boss: 'varek', txt: 'Vaincre Varek le Balafré' }],
    done: () => `Varek est mort ? Alors les routes vont rouvrir ! Tenez, toutes mes économies. Et ceci, que je gardais pour un jour pareil.`,
    reward: { xp: .4, gold: 350, choice: [{ rar: 3, slot: 'weapon' }, { rar: 2, slot: 'amulet' }] }, chron: () => `Pour Tobin et pour les routes de l'est, ${S.name} abattit Varek le Balafré dans son propre camp.` },

  // ---- Bors, le forgeron
  bors1: { chain: 'La forge de Bors', name: 'Les morts qui marchent', giver: 'bors', req: { lvl: 2 },
    offer: () => `Les morts sortent du bois et du marais chaque nuit. Abattez-en <b>huit</b>. En échange, je soufflerai une fiole de plus pour vous. Une fiole, ça sauve des vies.`,
    yes: 'Huit morts, compris.', obj: [{ t: 'kill', foes: ['ghoul', 'skel', 'necro'], n: 8, txt: 'Abattre des morts-vivants' }],
    done: () => 'Huit. Bien. Voilà votre fiole, soufflée ce matin. Ne la cassez pas.',
    reward: { xp: .35, gold: 40, flask: 1 }, chron: () => `En échange de huit morts rendus à la terre, Bors le forgeron souffla une fiole de plus pour ${S.name}.` },
  bors2: { chain: 'La forge de Bors', name: 'Du fer d\'os', giver: 'bors', req: { done: ['bors1'], lvl: 4 },
    offer: () => `Les squelettes des ruines portent du <b>fer d'os</b> : un métal noir, plus dur que tout ce que je connais. Rapportez-m'en cinq morceaux et je vous forgerai une pièce digne de ce nom.`,
    yes: 'Cinq morceaux de fer d\'os.', obj: [{ t: 'collect', item: 'Fer d\'os', from: ['skel', 'champion'], chance: .45, n: 5, txt: 'Récupérer du fer d\'os sur les squelettes' }],
    during: 'Les squelettes, on les trouve vers les ruines et le bois. Cassez-les en morceaux, ça aide.',
    done: () => 'Du fer d\'os… Regardez-moi cette couleur. Revenez dans une heure. … Voilà. Choisissez.',
    reward: { xp: .45, gold: 60, choice: [{ rar: 2, slot: 'weapon' }, { rar: 2, slot: 'chest' }, { rar: 2, slot: 'head' }] }, chron: () => `Avec le fer d'os arraché aux squelettes, Bors forgea pour ${S.name} une pièce comme il n'en avait plus fait depuis des années.` },
  bors3: { chain: 'La forge de Bors', name: 'Le Champion d\'os', giver: 'bors', req: { done: ['bors2'], lvl: 6 },
    offer: () => `Le <b>Champion d'os</b> des ruines de Saint-Aldo porte une lame que j'ai forgée, il y a vingt ans, pour le dernier chevalier du Val. Rendez-lui le repos. Et rapportez-moi l'histoire.`,
    yes: 'Il aura son repos.', obj: [{ t: 'boss', boss: 'champion', txt: 'Vaincre le Champion d\'os' }],
    done: () => 'Alors c\'est fini pour lui. … Merci. Prenez ceci. J\'y ai mis tout ce que je sais.',
    reward: { xp: .4, gold: 150, choice: [{ rar: 3, slot: 'weapon' }, { rar: 3, slot: 'head' }] }, chron: () => `${S.name} rendit le repos au Champion d'os, l'ancien chevalier du Val, et Bors forgea en son honneur sa plus belle pièce.` },

  // ---- Liane, l'herboriste
  lia1: { chain: 'Les herbes de brume', name: 'Fleurs de fiel', giver: 'liane', req: { lvl: 2 },
    offer: () => `La <b>fleur de fiel</b> pousse seulement dans le marais, et les goules la mangent. Oui, elles la mangent ! Rapportez-m'en quatre et vos fioles soigneront mieux. Promis.`,
    yes: 'Quatre fleurs, entendu.', obj: [{ t: 'visit', place: 'marais', txt: 'Se rendre au Marais de Fiel' }, { t: 'collect', item: 'Fleur de fiel', from: ['ghoul', 'matron'], chance: .5, n: 4, txt: 'Récupérer des fleurs de fiel sur les goules' }],
    done: () => 'Elles sentent horriblement bon ! Donnez-moi vos fioles… voilà. Elles soigneront davantage, désormais.',
    reward: { xp: .35, gold: 30, heal: .1 }, chron: () => `Avec les fleurs de fiel du marais, Liane l'herboriste rendit les fioles de ${S.name} plus puissantes.` },
  lia2: { chain: 'Les herbes de brume', name: 'Le cœur de la Mère', giver: 'liane', req: { done: ['lia1'], lvl: 6 },
    offer: () => `La <b>Mère des goules</b> porte un cœur qui bat encore après la mort. Avec lui, je pourrais faire un remède contre la brume elle-même. C'est dangereux. C'est très dangereux. Vous le ferez ?`,
    yes: 'Je vous rapporterai ce cœur.', obj: [{ t: 'boss', boss: 'matron', txt: 'Vaincre la Mère des goules et prendre son cœur' }],
    done: () => 'Il bat encore… Merci. Avec ceci, j\'apprendrai peut-être à soigner la brume. Prenez ce talisman. Et ce que j\'ai appris sur vous : vous êtes plus fort que vous ne le croyez.',
    reward: { xp: .4, gold: 100, pt: 1, choice: [{ rar: 3, slot: 'amulet' }, { rar: 3, slot: 'ring' }] }, chron: () => `${S.name} arracha le cœur de la Mère des goules et le confia à Liane, qui y vit le premier remède contre la brume.` },

  // ---- Gaspard et Pip
  pip1: { chain: 'Le fils du meunier', name: 'Le petit disparu', giver: 'gaspard', req: { lvl: 1 },
    offer: () => `Mon fils, <b>Pip</b>… Il voulait voir les goules, pour faire le malin. Il est parti vers le <b>Bois des Murmures</b> hier soir et il n'est pas rentré. Je vous en supplie, ramenez-le.`,
    yes: 'Je ramènerai votre fils.', obj: [{ t: 'fight', place: 'bois', comp: ['ghoul', 'ghoul'], lvl: 2, biome: 'foret', txt: 'Retrouver Pip dans le Bois des Murmures' }],
    during: 'Le bois est au nord-ouest. Il a un foulard rouge. Je vous en prie…',
    done: () => `Pip ! Pip, mon garçon ! … Vous l'avez sauvé. Je n'ai pas grand-chose, mais prenez cet or, et ce talisman : c'était à sa mère.`,
    endings: [
      { label: 'Accepter la récompense.', text: 'Merci. Que la flamme vous garde.', reward: { gold: 60 } },
      { label: 'Gardez votre or. Achetez du grain, plutôt.', text: 'Vous… Merci. Marthe vous logera pour rien, je m\'en occupe. C\'est le moins que je puisse faire.', flag: 'freeRest', chron: () => `${S.name} refusa l'or du meunier : il n'en avait plus assez pour nourrir son fils.` },
    ],
    reward: { xp: .4, items: [{ rar: 1, slot: 'ring', name: 'Talisman de Pip' }] }, chron: () => `Dans le Bois des Murmures, ${S.name} arracha le petit Pip aux goules et le ramena à son père.` },

  // ---- Frère Anselme
  ans1: { chain: 'Le repos des morts', name: 'Les disciples de Malkar', giver: 'anselme', req: { lvl: 4 },
    offer: () => `Les <b>nécromanciens</b> profanent nos morts. Ce sont des hommes, pourtant, et ils ont choisi leur maître. Abattez-en trois. Que la flamme me pardonne de vous le demander.`,
    yes: 'Ils ne profaneront plus rien.', obj: [{ t: 'kill', foes: ['necro'], n: 3, txt: 'Abattre des nécromanciens' }],
    done: () => 'Trois âmes perdues de moins. Agenouillez-vous. … Que la flamme bénisse votre bras et votre esprit.',
    reward: { xp: .45, gold: 50, pt: 1 }, chron: () => `Frère Anselme bénit ${S.name}, qui avait abattu trois disciples de Malkar.` },

  // ---- Kael, le chasseur
  kael1: { chain: 'Les chasses de Kael', name: 'Chasse aux cogneurs', giver: 'kael', req: { lvl: 3 },
    offer: () => `Les <b>cogneurs</b> de Varek ont massacré mes chiens. Je veux leurs têtes. Quatre. Je vous paierai en cuir de qualité.`,
    yes: 'Quatre cogneurs.', obj: [{ t: 'kill', foes: ['brute'], n: 4, txt: 'Abattre des cogneurs' }],
    done: () => 'Quatre. Mes chiens peuvent dormir. Choisissez, c\'est du bon cuir.',
    reward: { xp: .4, gold: 70, choice: [{ rar: 1, slot: 'feet' }, { rar: 1, slot: 'hands' }, { rar: 1, slot: 'head' }] }, chron: () => `${S.name} vengea les chiens de Kael le chasseur en abattant quatre cogneurs.` },
  kael2: { chain: 'Les chasses de Kael', name: 'Le marais rôde', giver: 'kael', req: { done: ['kael1'], lvl: 5 },
    offer: () => `Les goules du <b>marais</b> sont plus grosses. Plus rapides. Il faut éclaircir la meute avant qu'elle n'arrive au village. Six goules, dans le marais.`,
    yes: 'J\'éclaircirai la meute.', obj: [{ t: 'kill', foes: ['ghoul'], n: 6, biome: 'marais', txt: 'Abattre des goules dans le Marais de Fiel' }],
    done: () => 'La meute a reculé. Vous chassez bien, pour quelqu\'un qui marche si fort. Tenez.',
    reward: { xp: .45, gold: 120, choice: [{ rar: 2, slot: 'weapon' }, { rar: 2, slot: 'feet' }] }, chron: () => `Dans le Marais de Fiel, ${S.name} décima la meute de goules qui menaçait Brumeval.` },

  // ---- Marthe
  mar1: { chain: 'Le Chaudron', name: 'Une cave à remplir', giver: 'marthe', req: { lvl: 2 },
    offer: () => `Les brigands ont volé mes <b>tonnelets</b> de bière. Une auberge sans bière, c'est une chapelle sans prêtre ! Rapportez-m'en trois, et vous dormirez ici pour rien trois nuits.`,
    yes: 'Trois tonnelets, ça marche.', obj: [{ t: 'collect', item: 'Tonnelet de bière', from: ['bandit', 'brute'], chance: .4, n: 3, txt: 'Récupérer les tonnelets de Marthe' }],
    done: () => 'Ma bière ! Ah, ça sent le houblon et le brigand. Trois nuits offertes, c\'est promis.',
    reward: { xp: .3, gold: 20, free: 3 }, chron: () => `${S.name} rapporta ses tonnelets à Marthe, et le Chaudron retrouva sa bière.` },

  // ---- l'Inconnu (choix à conséquences)
  omb1: { chain: 'Les pages noires', name: 'Le journal de Malkar', giver: 'ombre', req: { lvl: 5 },
    offer: () => `Les nécromanciens portent des <b>pages du journal de Malkar</b>. Rapportez-m'en trois, et je vous dirai comment l'affaiblir. Ne posez pas de questions.`,
    yes: 'Trois pages. Sans questions.', obj: [{ t: 'collect', item: 'Page du journal', from: ['necro'], chance: .5, n: 3, txt: 'Récupérer des pages du journal de Malkar' }],
    ask: { attr: 'int', dc: 13, label: 'Qui êtes-vous vraiment ?', ok: "… Bon. J'étais son apprenti. J'ai fui quand il a ouvert le premier tombeau. Je veux qu'il tombe autant que vous. Plus, peut-être.", ko: 'Quelqu\'un qui paie, quand on lui rapporte ce qu\'il demande. Ça vous suffit ?' },
    done: () => 'Les pages… Donnez-les-moi. Ou bien… Non. C\'est à vous de choisir, après tout.',
    endings: [
      { label: 'Donner les pages à l\'Inconnu.', text: "Il lit vite, les mains tremblantes. « Là. Son phylactère est dans sa poitrine. Frappez-le après chaque téléportation, quand il reprend forme. Il sera plus faible que vous ne le pensez. » Puis il disparaît dans la brume.", flag: 'malkarWeak', chron: () => `${S.name} confia les pages noires à l'Inconnu, qui révéla la faiblesse de Malkar avant de disparaître.` },
      { label: 'Garder les pages pour Frère Anselme.', text: "L'Inconnu vous fixe un long moment. « Comme vous voudrez. » Frère Anselme brûlera les pages et vous bénira : la magie noire aura moins de prise sur vous.", flag: 'blessed', chron: () => `${S.name} refusa de rendre les pages noires à l'Inconnu et les fit brûler par Frère Anselme.` },
    ],
    reward: { xp: .45, gold: 0 }, chron: () => '' },

  // ---- primes de la garde (renouvelables)
  prime: { chain: 'Le tableau des primes', name: 'Prime de la garde', giver: 'garin', repeat: 300, req: { done: ['main2'] },
    offer: () => `Le tableau des primes paie pour chaque groupe d'ennemis abattu dans le Val. <b>Dix ennemis</b>, peu importe lesquels, et la garde paie.`,
    yes: 'J\'accepte la prime.', obj: [{ t: 'kill', foes: ['bandit', 'brute', 'ghoul', 'skel', 'necro'], n: 10, txt: 'Abattre des ennemis dans le Val' }],
    done: () => 'Dix de moins. La garde paie ses dettes. Revenez quand vous voulez.',
    reward: { xp: .25, gold: 0, bounty: 1 }, chron: () => '' },
};

// ------------------------------------------------------------------ état des quêtes
function qInit() {
  S.qs = S.qs || {}; S.chron = S.chron || []; S.ach = S.ach || {}; S.met = S.met || {}; S.flags = S.flags || {};
  if (!S.seen) S.seen = {};
}
function qState(id) {
  const s = S.qs[id], Q = QUESTS[id];
  if (s) { if (s.st === 'done' && Q.repeat && S.time - (s.at || 0) > Q.repeat && qAvail(id)) return 'avail'; return s.st; }
  return qAvail(id) ? 'avail' : 'locked';
}
function qAvail(id) {
  const r = QUESTS[id].req || {};
  if (r.lvl && S.lvl < r.lvl) return false;
  if (r.done && !r.done.every(d => S.qs[d]?.st === 'done')) return false;
  return true;
}
function qNeed(o) { return o.n || 1; }
function qAccept(id) {
  const Q = QUESTS[id];
  S.qs[id] = { st: 'active', p: Q.obj.map(o => o.t === 'boss' && S.bosses[o.boss] ? 1 : o.t === 'level' ? Math.min(o.n, S.lvl) : 0), t0: S.time };
  sfx('accept'); toast(`Nouvelle quête : <b>${esc(Q.name)}</b>`, true);
  qCheck(id); save(); updHud();
}
function qCheck(id) {
  const s = S.qs[id], Q = QUESTS[id];
  if (!s || s.st !== 'active') return;
  if (Q.obj.every((o, i) => s.p[i] >= qNeed(o))) {
    s.st = 'ready'; sfx('quest');
    const who = NPCS[Q.turnIn || Q.giver];
    toast(`Quête accomplie : <b>${esc(Q.name)}</b> · retournez voir ${esc(who.name)}`, true);
  }
}
// avance les objectifs : fn(objectif, index) renvoie le gain
function qAdvance(fn) {
  let any = false;
  for (const id in S.qs) {
    const s = S.qs[id]; if (s.st !== 'active') continue; const Q = QUESTS[id];
    Q.obj.forEach((o, i) => { if (s.p[i] >= qNeed(o)) return; const add = fn(o, i, s); if (add) { s.p[i] = Math.min(qNeed(o), s.p[i] + add); any = true; if (o.t === 'collect') toast(`${esc(o.item)} (${s.p[i]} / ${qNeed(o)})`); } });
    qCheck(id);
  }
  if (any) updHud();
}
function qKill(key, biome) { qAdvance(o => (o.t === 'kill' && o.foes.includes(key) && (!o.biome || o.biome === biome)) ? 1 : (o.t === 'collect' && o.from.includes(key) && Math.random() < o.chance) ? 1 : 0); }
function qBoss(key) { qAdvance(o => o.t === 'boss' && o.boss === key ? 1 : o.t === 'collect' && o.from.includes(key) ? 2 : 0); }
function qVisit(place) { qAdvance(o => o.t === 'visit' && o.place === place ? 1 : 0); }
function qTalk(npc) { qAdvance(o => o.t === 'talk' && o.npc === npc ? 1 : 0); }
function qLevel() { qAdvance((o, i, s) => o.t === 'level' ? Math.min(o.n, S.lvl) - s.p[i] : 0); }
function qFightWon(id) { const s = S.qs[id]; if (!s) return; const Q = QUESTS[id]; Q.obj.forEach((o, i) => { if (o.t === 'fight') s.p[i] = 1; }); qCheck(id); updHud(); }
// combat scénarisé déclenché en arrivant sur un lieu
function qFightAt(placeId) {
  for (const id in S.qs) {
    const s = S.qs[id]; if (s.st !== 'active') continue; const Q = QUESTS[id];
    const i = Q.obj.findIndex((o, k) => o.t === 'fight' && o.place === placeId && s.p[k] < 1);
    if (i >= 0) return { id, o: Q.obj[i] };
  }
  return null;
}
// marqueur au-dessus d'un villageois : '?' quête à rendre, '!' quête à prendre
function npcMark(npc) {
  let m = '';
  for (const id in QUESTS) {
    const Q = QUESTS[id], st = qState(id);
    if (st === 'ready' && (Q.turnIn || Q.giver) === npc) return '?';
    if (st === 'avail' && Q.giver === npc) m = Q.main ? '!!' : (m || '!');
  }
  return m;
}

// ------------------------------------------------------------------ fenêtre de dialogue
const DLG = { npc: null };
function portraitUrl(n) { return `assets/por/${n}.jpg`; }
function dlg(npc, html, choices) {
  const N = NPCS[npc] || npc, p = $('#dlg');
  DLG.npc = typeof npc === 'string' ? npc : null;
  p.innerHTML = `<div class="dpor" style="background-image:url(${portraitUrl(N.por)})"></div>
    <div class="dmain"><div class="dwho">${esc(N.name)}<small>${esc(N.title || '')}</small></div><div class="dtxt">${html}</div><div class="dch"></div></div>
    <div class="dme" style="background-image:url(${portraitUrl(S.por || CLASSES[S.cls].por)})" title="${esc(S.name)}"></div>`;
  const ch = p.querySelector('.dch');
  choices.forEach(([lbl, fn, cls], i) => {
    const b = document.createElement('button'); b.className = 'dopt ' + (cls || '');
    b.innerHTML = `<span class="k">${i + 1}</span>${lbl}`;
    b.onclick = () => { sfx('click'); fn(); };
    ch.appendChild(b);
  });
  p.classList.remove('hidden'); UI.open = 'dlg'; tipOff();
}
function dlgClose() { $('#dlg').classList.add('hidden'); if (UI.open === 'dlg') UI.open = null; DLG.npc = null; tipOff(); }
// jet d'attribut à la manière de D&D : d20 + modificateur contre une difficulté
const ATTR_NAME = { for: 'Force', dex: 'Dextérité', con: 'Constitution', int: 'Intelligence', sag: 'Sagesse', cha: 'Charisme' };
function chkLabel(c) { return `<span class="chk">[${ATTR_NAME[c.attr]} ${c.dc}]</span> ${c.label}`; }
function rollCheck(c) {
  calcStats();
  const d = irnd(1, 20), m = amod(P.at[c.attr]), tot = d + m, ok = d === 20 || (d !== 1 && tot >= c.dc);
  sfx(ok ? 'bless' : 'debuff', .7);
  return { ok, html: `<div class="roll ${ok ? 'ok' : 'ko'}">Jet de ${ATTR_NAME[c.attr]} : d20 <b>${d}</b> ${m >= 0 ? '+' : '−'} ${Math.abs(m)} = <b>${tot}</b> contre ${c.dc} · ${ok ? 'réussite' : 'échec'}${d === 20 ? ' critique' : d === 1 ? ' critique' : ''}</div>` };
}
function txt(v) { return typeof v === 'function' ? v() : v; }
const PLACE_ART = { moulin: 'le ', bois: 'le ', camp: 'le ', ruines: 'les ', marais: 'le ', crypte: 'la ', tour: 'la ', col: 'le ', sud: 'la ' };
const deName = n => n.startsWith("L'") ? "de l'" + n.slice(2) : /^[AEIOUYÉÈ]/i.test(n) ? "d'" + n : 'de ' + n;

// conversation avec un villageois
function talkTo(id) {
  const N = NPCS[id]; if (!N) return;
  qTalk(id);
  S.metNpc = S.metNpc || {}; const first = !S.metNpc[id]; S.metNpc[id] = 1;
  if (first && id !== 'pip') chron(`${S.name} fit la connaissance ${deName(N.name)}, ${N.title.toLowerCase()}.`, 'npc', true);
  dlgMenu(id, txt(N.greet));
}
function dlgMenu(id, html) {
  const N = NPCS[id], ch = [];
  for (const q in QUESTS) { const Q = QUESTS[q]; if (qState(q) === 'ready' && (Q.turnIn || Q.giver) === id) ch.push([`<span class="qm">?</span> ${esc(Q.name)}`, () => qTurnIn(q), 'quest']); }
  for (const q in QUESTS) { const Q = QUESTS[q]; if (qState(q) === 'avail' && Q.giver === id) ch.push([`<span class="qm">!</span> ${esc(Q.name)}`, () => qOffer(q), 'quest']); }
  for (const q in QUESTS) { const Q = QUESTS[q]; if (qState(q) === 'active' && Q.giver === id) ch.push([`À propos de « ${esc(Q.name)} »…`, () => dlgMenu(id, txt(Q.during) || 'Je compte sur vous.')]); }
  if (N.shop) ch.push(['Montre-moi tes marchandises.', () => { dlgClose(); togglePanel('shop'); }]);
  if (N.inn) { const cost = S.freeRest ? 0 : 10 + S.lvl * 2; ch.push([`Prendre une chambre (${cost ? cost + ' or' : 'offerte'}) : soins, fioles, sauvegarde`, () => innRest(id, cost)]); }
  if (N.forge) { const fb = S.flaskBonus || 0, cost = 250 + fb * 450; if (fb < 3) ch.push([`Souffler une fiole de plus (${cost} or)`, () => { if (S.gold < cost) return dlgMenu(id, 'Pas d\'or, pas de fiole.'); S.gold -= cost; S.flaskBonus = fb + 1; calcStats(); S.flasks = P.flaskMax; sfx('coin'); save(); updHud(); dlgMenu(id, `Voilà. Vous portez maintenant ${P.flaskMax} fioles.`); }]); }
  for (const T of N.topics || []) if (!T.cond || T.cond()) ch.push([esc(T.q), () => dlgMenu(id, txt(T.a))]);
  ch.push(['Au revoir.', dlgClose, 'bye']);
  dlg(id, html, ch);
}
function innRest(id, cost) {
  if (S.gold < cost) return dlgMenu(id, 'Il vous manque quelques pièces, mon chou. Revenez plus riche.');
  S.gold -= cost; if (S.freeRest) { S.freeRest--; }
  calcStats(); S.hp = P.hpMax; S.flasks = P.flaskMax; S.dead = {}; sfx('bless'); save(); updHud();
  dlgClose(); restFade();
  toast('Vous dormez au coin du feu. PV et fioles restaurés, partie sauvegardée. Les ennemis du Val sont revenus.', true);
}
function restFade() { const f = $('#fade'); f.style.transition = 'none'; f.style.opacity = 1; setTimeout(() => { f.style.transition = 'opacity 1.6s'; f.style.opacity = 0; }, 700); }
function qOffer(id) {
  const Q = QUESTS[id], giver = Q.giver, ch = [];
  ch.push([esc(Q.yes || 'J\'accepte.'), () => { qAccept(id); dlgMenu(giver, `<i>« ${esc(Q.name)} » est inscrite dans votre grimoire.</i>`); }, 'quest']);
  if (Q.ask && !S.qs[id + '_ask']) ch.push([chkLabel(Q.ask), () => { S.qs[id + '_ask'] = 1; const r = rollCheck(Q.ask); if (r.ok) chron(`${S.name} perça à jour ${NPCS[giver].name} : ${Q.ask.ok}`, 'choix'); dlg(giver, r.html + (r.ok ? Q.ask.ok : Q.ask.ko), [['…', () => qOffer(id)]]); }]);
  ch.push(['Pas maintenant.', () => dlgMenu(giver, 'Comme vous voudrez. L\'offre tient toujours.'), 'bye']);
  dlg(giver, `<div class="qtitle">${esc(Q.chain)} · <b>${esc(Q.name)}</b></div>${txt(Q.offer)}<div class="qobj">${Q.obj.map(o => '• ' + esc(o.txt)).join('<br>')}</div>${rewardPreview(Q)}`, ch);
}
function rewardPreview(Q) {
  const R = Q.reward, bits = [];
  if (R.gold) bits.push(`${R.gold} or`); if (R.xp) bits.push('expérience'); if (R.bounty) bits.push(`${40 + S.lvl * 15} or`);
  if (R.choice) bits.push(`un objet au choix (${R.choice.length})`); if (R.items) bits.push(R.items.length > 1 ? 'des objets' : 'un objet');
  if (R.flask) bits.push('une fiole de plus'); if (R.pt) bits.push('un point d\'attribut'); if (R.heal) bits.push('des fioles plus puissantes'); if (R.free) bits.push(`${R.free} nuits offertes`);
  if (Q.endings) bits.push('un choix à faire');
  return bits.length ? `<div class="qrew">Récompense : ${bits.join(' · ')}</div>` : '';
}
function qTurnIn(id) {
  const Q = QUESTS[id], who = Q.turnIn || Q.giver;
  let bonus = {};
  const finish = (extra) => {
    const go = () => qReward(id, { ...bonus, ...(extra || {}) });
    if (Q.endings) return dlg(who, txt(Q.done), Q.endings.map(E => [esc(E.label), () => { if (E.flag) S.flags[E.flag] = 1; if (E.flag === 'freeRest') S.freeRest = (S.freeRest || 0) + 5; if (E.chron) chron(E.chron(), 'choix'); if (id === 'omb1') S.qs.omb1.ended = 1; qReward(id, { ...bonus, ...(E.reward || {}) }, E.text); }]));
    go();
  };
  if (Q.check && !Q.endings) {
    return dlg(who, txt(Q.done), [[chkLabel(Q.check), () => { const r = rollCheck(Q.check); if (r.ok) bonus = Q.check.bonus; dlg(who, r.html + (r.ok ? Q.check.ok : Q.check.ko), [['Bien.', () => finish()]]); }], ['Merci.', () => finish()]]);
  }
  if (Q.endings) return finish();
  dlg(who, txt(Q.done), [['Merci.', () => finish()]]);
}
function qReward(id, extra = {}, after) {
  const Q = QUESTS[id], who = Q.turnIn || Q.giver, R = { ...Q.reward };
  for (const k in extra) R[k] = (R[k] || 0) + extra[k];
  const c = txt(Q.chron); if (c) chron(c, Q.main ? 'main' : 'quest');
  S.qs[id].st = 'done'; S.qs[id].at = S.time;
  const lines = [];
  const gold = (R.gold || 0) + (R.bounty ? 40 + S.lvl * 15 : 0);
  if (gold) { S.gold += gold; lines.push(`+${fmt(gold)} or`); }
  if (R.xp) { const n = Math.round(xpNeed(S.lvl) * R.xp); gainXp(n); lines.push(`+${fmt(n)} XP`); }
  if (R.flask) { S.flaskBonus = (S.flaskBonus || 0) + R.flask; calcStats(); S.flasks = P.flaskMax; lines.push(`Fioles maximum : ${P.flaskMax}`); }
  if (R.pt) { S.pts += R.pt; lines.push(`+${R.pt} point d'attribut (touche C)`); }
  if (R.heal) { S.flaskPow = (S.flaskPow || 0) + R.heal; lines.push(`Les fioles soignent ${Math.round(R.heal * 100)} % de plus`); }
  if (R.free) { S.freeRest = (S.freeRest || 0) + R.free; lines.push(`${R.free} nuits offertes au Chaudron`); }
  if (R.title) unlockTitle(R.title);
  const items = (R.items || []).map(spec => { const it = genItem(S.lvl + 1, spec.rar, spec.slot); if (spec.name) { it.name = spec.name; it.uniqName = 1; } return it; });
  items.forEach(addItem);
  sfx('quest'); save(); updHud(); checkAch();
  const head = `${after ? after + '<br>' : ''}<div class="qdone">Quête terminée : <b>${esc(Q.name)}</b></div><div class="qrew">${lines.join(' · ')}</div>`
    + (items.length ? `<div class="loot">${items.map(it => `<span class="r${it.rar}t">${esc(it.name)}</span>`).join(' · ')}</div>` : '');
  if (R.choice) return rewardChoice(who, head, R.choice);
  dlg(who, head, [['Merci.', () => dlgMenu(who, 'Revenez me voir.')]]);
}
// choisir un objet parmi plusieurs, à la manière de Baldur's Gate
function rewardChoice(who, head, specs) {
  const items = specs.map(s => genItem(S.lvl + 1, s.rar, s.slot));
  dlg(who, head + '<div class="hint" style="margin-top:6px">Choisissez une récompense :</div>' + `<div class="pick">${items.map((it, i) => `<button class="pk r${it.rar}" data-i="${i}"><div class="ic" style="${iconCss(it.icon)}"></div><span class="r${it.rar}t">${esc(it.name)}</span></button>`).join('')}</div>`, []);
  $('#dlg').querySelectorAll('.pk').forEach(b => {
    const it = items[+b.dataset.i];
    b.onmousemove = e => tipAt(e, itemTip(it, { cmp: 1 })); b.onmouseleave = tipOff;
    b.onclick = () => { tipOff(); addItem(it); sfx('equip'); save(); dlg(who, `Vous prenez <span class="r${it.rar}t">${esc(it.name)}</span>.`, [['Merci.', () => dlgMenu(who, 'Revenez me voir.')]]); };
  });
}
// pistes données par Ysolde et Marthe
function hintText(rumor) {
  const av = [];
  for (const id in QUESTS) if (qState(id) === 'avail' && !QUESTS[id].repeat) av.push(id);
  if (!av.length) return rumor ? 'Rien de neuf. Revenez quand vous serez plus aguerri : on aura peut-être besoin de vous.' : 'Pour l\'instant, personne n\'a besoin de vous. Gagnez en force, d\'autres viendront.';
  const s = av.slice(0, 4).map(id => `<b>${esc(NPCS[QUESTS[id].giver].name)}</b> (${esc(QUESTS[id].name)})`).join(', ');
  return (rumor ? 'On dit que ' : 'Allez voir ') + s + (rumor ? ' cherchent de l\'aide.' : '.');
}

// ------------------------------------------------------------------ chronique (l'épopée du grimoire)
const CHAPTERS = ['I · Le dernier village', 'II · La brume qui marche', 'III · Les trois gardiens', 'IV · Le sceau de la tour', 'V · Le Val libéré'];
function chapter() { let c = 0; for (const k of ['main1', 'main2', 'main3', 'main4']) if (S.qs[k]?.st === 'done') c++; return c; }
function chron(text, kind = 'quest', quiet) {
  if (!text) return; S.chron = S.chron || [];
  S.chron.push({ t: text, k: kind, c: chapter(), l: S.lvl });
  if (!quiet && kind !== 'npc') toast('<i>Le grimoire s\'enrichit d\'une page.</i>');
}

// ------------------------------------------------------------------ bestiaire
const BEAST = {
  bandit: { lore: 'Paysans ruinés, déserteurs et voleurs, ralliés à Varek quand la brume a fermé les routes. Ils frappent vite et se fendent sur leur proie.', tip: 'Restez hors de portée de leur fente, puis punissez.' },
  brute: { lore: 'Les hommes de main de Varek, des colosses qui manient des masses de forgeron. Un seul coup peut renverser un chevalier.', tip: 'Ne bloquez pas : roulez. Leurs coups lourds brisent la garde.' },
  ghoul: { lore: 'Les morts du Val, rappelés par la brume et rendus fous par la faim. Ils chassent en meute et bondissent sans prévenir.', tip: 'Fragiles mais rapides. Ne les laissez pas vous encercler.' },
  skel: { lore: 'Les soldats de l\'ancienne garde, relevés par les nécromanciens. Ils portent encore leur bouclier et leur discipline.', tip: 'Leur bouclier bloque les coups de face. Contournez-les ou brisez leur armure.' },
  necro: { lore: 'Les disciples de Malkar. Ils lisent ses pages noires et tirent de la mort des projectiles et des sorts de zone.', tip: 'Ils gardent leurs distances. Foncez sur eux ou frappez de loin.' },
  varek: { lore: 'Ancien sergent de la garde, chassé pour avoir vendu ses hommes. La brume lui a offert un royaume de routes et de pillage.', tip: 'Sa charge suit une ligne rouge : écartez-vous du trait.', boss: 1 },
  champion: { lore: 'Le dernier chevalier du Val, tombé en défendant l\'abbaye de Saint-Aldo. Malkar a fait de lui le gardien de ses ruines.', tip: 'Ses frappes au sol couvrent un large cercle. Sortez-en avant l\'impact.', boss: 1 },
  matron: { lore: 'Une goule gorgée de brume, devenue mère de toutes les autres. Elle bondit de loin sur sa proie et appelle sa couvée.', tip: 'Quand le cercle apparaît sous vos pieds, roulez hors de la zone.', boss: 1 },
  malkar: { lore: 'Mage de la cour du roi, il voulait vaincre la mort. Il n\'a vaincu que la sienne, et a noyé le Val dans la brume.', tip: 'Traversez son anneau en roulant. Frappez-le quand il réapparaît après une téléportation.', boss: 1 },
};

// ------------------------------------------------------------------ hauts faits et titres
const totalKills = () => Object.values(S.kills || {}).reduce((a, b) => a + b, 0);
const kc = (...k) => k.reduce((a, x) => a + (S.kills[x] || 0), 0);
const ACH = [
  { id: 'sang', name: 'Premier sang', desc: 'Vaincre un premier ennemi.', prog: () => [totalKills(), 1] },
  { id: 'goule1', name: 'Tueur de goules', desc: 'Abattre 100 goules.', prog: () => [kc('ghoul'), 100], title: 'Tueur de goules', reward: { rar: 2, slot: 'weapon' } },
  { id: 'goule2', name: 'Fléau des goules', desc: 'Abattre 500 goules.', prog: () => [kc('ghoul'), 500], title: 'Fléau des goules', reward: { rar: 3, slot: 'weapon' } },
  { id: 'os1', name: 'Briseur d\'os', desc: 'Abattre 100 squelettes.', prog: () => [kc('skel'), 100], title: 'Briseur d\'os', reward: { rar: 2, slot: 'weapon' } },
  { id: 'os2', name: 'Fléau des os', desc: 'Abattre 500 squelettes.', prog: () => [kc('skel'), 500], title: 'Fléau des os', reward: { rar: 3, slot: 'weapon' } },
  { id: 'brig1', name: 'Chasseur de brigands', desc: 'Abattre 100 brigands.', prog: () => [kc('bandit'), 100], title: 'Chasseur de brigands', reward: { rar: 2, slot: 'weapon' } },
  { id: 'brig2', name: 'Fléau des routes', desc: 'Abattre 500 brigands.', prog: () => [kc('bandit'), 500], title: 'Fléau des routes', reward: { rar: 3, slot: 'weapon' } },
  { id: 'cog1', name: 'Abatteur de colosses', desc: 'Abattre 50 cogneurs.', prog: () => [kc('brute'), 50], title: 'Abatteur de colosses', reward: { rar: 2, slot: 'chest' } },
  { id: 'cog2', name: 'Fléau des colosses', desc: 'Abattre 250 cogneurs.', prog: () => [kc('brute'), 250], title: 'Fléau des colosses', reward: { rar: 3, slot: 'chest' } },
  { id: 'nec1', name: 'Purificateur', desc: 'Abattre 50 nécromanciens.', prog: () => [kc('necro'), 50], title: 'Purificateur', reward: { rar: 2, slot: 'amulet' } },
  { id: 'nec2', name: 'Fléau des nécromants', desc: 'Abattre 250 nécromanciens.', prog: () => [kc('necro'), 250], title: 'Fléau des nécromants', reward: { rar: 3, slot: 'amulet' } },
  { id: 'gardiens', name: 'Gardien du Val', desc: 'Vaincre Varek, le Champion d\'os et la Mère des goules.', prog: () => [['varek', 'champion', 'matron'].filter(b => S.bosses[b]).length, 3], title: 'Gardien du Val', reward: { rar: 3 } },
  { id: 'malkar', name: 'Libérateur du Val', desc: 'Vaincre Malkar et lever la malédiction.', prog: () => [S.bosses.malkar ? 1 : 0, 1], title: 'Libérateur du Val' },
  { id: 'lvl10', name: 'Héros du Val', desc: 'Atteindre le niveau 10.', prog: () => [S.lvl, 10], title: 'Héros du Val' },
  { id: 'carte', name: 'Cartographe', desc: 'Découvrir tous les lieux du Val.', prog: () => [PLACES.filter(p => S.seen[p.id]).length, PLACES.length], title: 'Cartographe', reward: { rar: 2, slot: 'feet' } },
  { id: 'ami', name: 'Ami de Brumeval', desc: 'Accomplir toutes les quêtes des villageois.', prog: () => { const k = Object.keys(QUESTS).filter(q => !QUESTS[q].main && !QUESTS[q].repeat); return [k.filter(q => S.qs[q]?.st === 'done').length, k.length]; }, title: 'Ami de Brumeval', reward: { rar: 3 } },
  { id: 'coeur', name: 'Cœur d\'or', desc: 'Refuser l\'or d\'un homme qui n\'en a plus.', prog: () => [S.flags?.freeRest || S.chron?.some(c => c.t.includes('refusa l\'or')) ? 1 : 0, 1], title: 'Cœur d\'or' },
  { id: 'fil', name: 'Sur le fil', desc: 'Gagner un combat avec moins de 10 % de ses PV.', prog: () => [S.flags?.edge ? 1 : 0, 1] },
  { id: 'intouch', name: 'Intouchable', desc: 'Vaincre un gardien sans être touché.', prog: () => [S.flags?.flawless ? 1 : 0, 1], title: 'l\'Intouchable', reward: { rar: 3 } },
  { id: 'revenant', name: 'Revenant', desc: 'Mourir 10 fois… et se relever.', prog: () => [S.deaths, 10], title: 'le Revenant' },
  { id: 'riche', name: 'Bourse pleine', desc: 'Posséder 2 000 pièces d\'or.', prog: () => [S.gold, 2000] },
  { id: 'legende', name: 'Légende', desc: 'Trouver un objet légendaire.', prog: () => [S.flags?.legend ? 1 : 0, 1] },
];
function unlockTitle(t) { S.titles = S.titles || []; if (!S.titles.includes(t)) { S.titles.push(t); if (!S.title) S.title = t; toast(`Nouveau titre : <b>${esc(t)}</b>`, true); } }
function checkAch() {
  if (!S || !S.ach) return;
  for (const A of ACH) {
    if (S.ach[A.id]) continue;
    const [v, n] = A.prog(); if (v < n) continue;
    S.ach[A.id] = 1; sfx('achieve');
    toast(`Haut fait : <b>${esc(A.name)}</b>`, true);
    chron(`Haut fait : ${A.name}. ${A.desc}`, 'ach', true);
    if (A.title) unlockTitle(A.title);
    if (A.reward) { const it = genItem(S.lvl + 1, A.reward.rar, A.reward.slot); addItem(it); toast(`Récompense : <span class="r${it.rar}t">${esc(it.name)}</span>`); }
  }
  save(); updHud();
}

// anciennes sauvegardes : on ajoute le grimoire et on reprend la trame là où elle en était
function qMigrate() {
  qInit();
  if (!S.por) S.por = CLASSES[S.cls].por;
  if (!S.titles) S.titles = [];
  for (const k in S.kills) S.met[k] = 1;
  if (S.q) {
    const old = S.q; delete S.q;
    if (old.main >= 1 || S.lvl >= 3) {
      for (const id of ['main1', 'main2']) S.qs[id] = { st: 'done', p: QUESTS[id].obj.map(o => qNeed(o)), at: 0 };
      chron(`${S.name} arriva à Brumeval, le dernier village libre du Val, et prit les armes contre la brume.`, 'main', true);
    }
    if (old.tobin_done) S.qs.tob1 = { st: 'done', p: [5, 3], at: 0 };
    if (old.bors_done) S.qs.bors1 = { st: 'done', p: [8], at: 0 };
  }
  if (!S.chron.length) chron(`Ici commence l'épopée de ${S.name}, ${CLASSES[S.cls].name.toLowerCase()} venu chercher fortune dans le Val de Brumeval.`, 'main', true);
  // les gardiens déjà vaincus comptent pour les quêtes qui les demandent
  for (const b in S.bosses) qBoss(b);
}

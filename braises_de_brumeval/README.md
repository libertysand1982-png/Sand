# Les Braises de Brumeval

RPG d'action en 2D isométrique pixel, jouable dans le navigateur (HTML/CSS/JS, sans installation ni compilation). On voyage sur une carte peinte à la manière d'Alaloth ou de Battle Brothers ; chaque rencontre se joue en instance, dans une arène, avec un combat exigeant inspiré des souls-like.

Le mage Malkar a jeté une brume maudite sur le Val de Brumeval. Le Col du Nord, seul chemin vers le reste du monde, restera scellé tant que la malédiction durera. Il faut atteindre le **niveau 10**, forcer le sceau de sa tour et le vaincre.

Pour jouer : ouvrir `index.html` dans un navigateur.

## Menu et création du personnage

- Écran titre avec braises animées : Nouvelle partie, Continuer (reprend la partie la plus récente, avec le nom, le niveau et le lieu), Charger une partie, Options, Quitter.
- **Nom choisi par le joueur** et **portrait peint** à choisir parmi 22.
- **Trois classes** : Guerrier (Rage), Mage (Mana), Archer (Concentration). Chacune a son aperçu animé et ses huit techniques. Les archétypes (Paladin, Mage de feu, Prêtre, Chasseur…) viendront plus tard.
- **Attributs à la D&D** : Force, Dextérité, Constitution, Intelligence, Sagesse, Charisme.
  - Achat de 27 points ; chaque attribut part de 8, et au-delà de 13 chaque point coûte plus cher (maximum 15).
  - Modificateur = (score − 10) / 2.
  - Bonus de classe (+2 / +1) et bouton « Répartition conseillée ».
  - Les valeurs dérivées (PV, ressource, endurance, puissance, critique, armure) se mettent à jour en direct.
- Un point d'attribut supplémentaire à chaque niveau.

## La carte du Val

- Carte peinte une fois au chargement :
  - relief ombré, montagnes enneigées sur le pourtour ;
  - rivière avec ponts, lac, routes, champs dorés ;
  - forêts faites des arbres du Fantasy tileset en miniature ;
  - marais, terre maudite violette autour de la tour, nuages qui passent ;
  - rose des vents.
- Le brouillard est un parchemin vierge qui s'efface au fil du voyage.
- Déplacement au clic (recherche de chemin A*) ou au clavier ; les forêts et les marais ralentissent, les routes accélèrent.
- 22 groupes d'ennemis patrouillent, avec un médaillon de niveau coloré selon le danger. Ils vous prennent en chasse ; s'ils vous touchent, le combat commence.
- Lieux :
  - **Brumeval**, le village où l'on entre à pied (voir plus bas) ;
  - le moulin, le Bois des Murmures et le Marais de Fiel ;
  - trois repaires de gardiens : Camp de Varek (niveau 5), Ruines de Saint-Aldo (niveau 7), Crypte des Noyés (niveau 8) ;
  - la **Tour de Malkar**, scellée avant le niveau 10 ;
  - le Col du Nord et la route du Sud, fermés pour l'instant.

## Combat en instance

- Arènes isométriques par biome (plaine, forêt, camp, ruines, marais, tour), construites avec les tuiles et le décor du Fantasy tileset.
- Commandes :
  - ZQSD/WASD pour se déplacer, la souris pour viser ;
  - clic gauche : attaque de base ; clic droit : technique secondaire ;
  - 1 à 6 : techniques ;
  - Espace : roulade, invulnérable pendant sa durée ;
  - R : fiole de soin, qui ralentit pendant qu'on boit.
- **Barre de sorts façon WoW / Baldur's Gate** : icônes, touches, coûts, recharges en cadran, techniques verrouillées jusqu'au niveau requis.
- **Endurance** : attaques, roulades et garde la consomment. Une fois épuisé, on ne peut plus rien faire.
- **Les ennemis télégraphient leurs coups** : cônes, cercles, lignes de charge et anneaux rouges au sol, et un clignotement rouge juste avant l'impact.
- Posture : à force de coups, l'ennemi chancelle.
- Garde au bouclier et **parade** pour le guerrier (lever la garde juste avant l'impact étourdit l'attaquant).
- Ennemis :
  - brigands qui se fendent ;
  - cogneurs aux coups lourds qui renversent ;
  - goules rapides ;
  - squelettes qui bloquent de face (il faut les contourner, briser leur armure ou utiliser la magie) ;
  - nécromanciens qui lancent des projectiles et des zones.
- Gardiens à deux phases :
  - Varek charge en ligne et appelle ses brigands ;
  - le Champion d'os frappe le sol autour de lui ;
  - la Mère des goules bondit sur le héros ;
  - Malkar lance des salves d'éclairs, des zones multiples et un anneau qu'il faut traverser en roulant ; il invoque des squelettes et se téléporte.
- Les PV et les fioles persistent entre les combats ; on se repose à l'auberge de Brumeval, ce qui fait aussi revenir les ennemis.
- **Mort** : on se réveille à Brumeval et on laisse la moitié de son or sur les lieux. On peut le récupérer en y retournant, à condition de ne pas mourir avant.

## Classes et techniques

| Guerrier (Rage) | Mage (Mana) | Archer (Concentration) |
|---|---|---|
| Taille, combo de 3 coups | Trait arcanique | Tir |
| Garde au bouclier et parade | Transfert (téléportation) | Tir visé, à bander |
| Frappe brutale | Boule de feu | Volée |
| Tourbillon | Nova de givre | Flèche empoisonnée |
| Charge | Barrière arcanique | Saut arrière |
| Cri de guerre | Chaîne d'éclairs | Piège à mâchoires |
| Brise-armure | Pluie de météores | Marque du chasseur |
| Colère du Val (niveau 10) | Tempête arcanique (niveau 10) | Pluie de flèches (niveau 10) |

## Butin

- Raretés : Commun, Magique (bleu), Rare (jaune), Épique (violet), Légendaire (orange).
  - Au-delà du Magique, le butin est rare : environ 6 % de Rare, 1 % d'Épique, 0,25 % de Légendaire, un peu plus selon le niveau.
  - Les gardiens donnent au moins un Rare ; Malkar donne au moins un Épique.
- Sept emplacements : arme (épée, bâton ou arc selon la classe), tête, torse, mains, pieds, anneau, amulette.
- Affixes : attributs, PV, dégâts, critique, armure, vol de vie, recharge, vitesse…
- Huit légendaires uniques, chacun avec un effet propre (Croc-de-Brume, Bâton de l'Hiver éternel, Murmure du Vent, Cuirasse de Varek…).
- Sacoche avec personnage en pied, infobulles comparées à l'objet porté, marchand qui achète et vend.

## Le village de Brumeval

- On y entre à pied : un vrai village isométrique bâti avec le Fantasy tileset.
  - Auberge du Chaudron sur deux étages, chapelle en pierre au toit d'ardoise, échoppe de Tobin, forge de Bors, maison de l'herboriste, maison du meunier.
  - Place pavée avec fontaine, braséro d'Ysolde, étals du marché, tours de guet à l'entrée, camp du chasseur Kael.
  - Lumière du soir, torches et feux qui éclairent la nuit, lucioles, couronne d'arbres autour du village.
- Déplacement au clavier (ZQSD/WASD) ou au clic. On parle avec **E** ou en cliquant sur un villageois.
- Les villageois se tournent vers le héros et lancent des phrases quand on passe près d'eux. Un **!** signale une quête à prendre, un **?** une quête à rendre.
- La route du sud ramène à la carte. Après une mort, on se réveille au village.

## Dialogues et quêtes

- **Dialogues illustrés** : portrait peint du villageois, portrait du héros, choix numérotés (touches 1 à 9).
- **Jets d'attributs à la D&D** : certaines répliques demandent un jet, par exemple « [Charisme 12] » ou « [Intelligence 13] ». Le jeu lance d20 + modificateur et affiche le résultat ; un 20 réussit toujours, un 1 échoue toujours.
- **Récompenses** : or, expérience, objets, choix d'un objet parmi plusieurs (à la Baldur's Gate), fiole supplémentaire, fioles plus puissantes, point d'attribut, nuits offertes à l'auberge, titres.
- **Objectifs** : abattre des ennemis (parfois dans un biome précis), récupérer des objets sur les ennemis, explorer un lieu, vaincre un gardien, atteindre un niveau, parler à quelqu'un, ou livrer un combat scénarisé en arrivant sur un lieu.
- **Choix à conséquences** : refuser l'or du meunier donne des nuits gratuites et le titre « Cœur d'or ». Rendre ou non les pages noires à l'Inconnu affaiblit Malkar ou vous vaut la bénédiction d'Anselme.
- Onze villageois, 19 quêtes en chaînes :
  - *La malédiction du Val* (Ysolde, Garin) : Le dernier village → La brume qui marche → Les trois gardiens → Le sceau de la tour ;
  - *Les routes de l'est* (Tobin) : Marchandises volées → Les receleurs du moulin → La tête de Varek ;
  - *La forge de Bors* : Les morts qui marchent → Du fer d'os → Le Champion d'os ;
  - *Les herbes de brume* (Liane) : Fleurs de fiel → Le cœur de la Mère ;
  - *Les chasses de Kael* : Chasse aux cogneurs → Le marais rôde ;
  - *Le fils du meunier* (Gaspard) ; *Le repos des morts* (Frère Anselme) ; *Le Chaudron* (Marthe) ; *Les pages noires* (l'Inconnu, à partir du niveau 5) ;
  - *Le tableau des primes* (Garin), renouvelable.
- L'auberge de Marthe soigne, remplit les fioles et sauvegarde ; Bors souffle des fioles supplémentaires ; Tobin tient boutique.

## Le grimoire du héros (touche J)

- **Épopée** : l'histoire du héros s'écrit d'elle-même, chapitre par chapitre selon la quête principale. Elle retient les quêtes accomplies, les rencontres, les lieux découverts, les gardiens vaincus, les choix faits, les morts et les hauts faits.
- **Quêtes** : quêtes en cours avec le portrait de celui qui les a données, la progression de chaque objectif, les quêtes disponibles au village et celles déjà accomplies.
- **Bestiaire** : chaque créature rencontrée, son histoire et le nombre d'exemplaires abattus. Le point faible se révèle après 5 victoires (ou après avoir vaincu le gardien).
- **Hauts faits** : 22 hauts faits avec barre de progression. Beaucoup donnent un **titre**, affiché sous le nom du héros, et une récompense ; par exemple, **Fléau des goules** pour 500 goules abattues, avec une arme épique. On choisit le titre porté.
- **Aptitudes** : attributs, techniques de la classe et commandes. **Inventaire** ouvre la sacoche.
- Les anciennes sauvegardes sont reprises : le grimoire s'ouvre sur une première page et la trame reprend là où elle en était.

## Sauvegardes et menu pause

- **Échap** ouvre le menu pause : le jeu se fige et s'assombrit derrière. Il propose Reprendre, Sauvegarder, Charger une partie, Options, Menu principal et Quitter le jeu.
  - Le menu rappelle le héros : portrait, classe, niveau, chapitre, lieu, temps de jeu.
  - Menu principal et Quitter demandent une confirmation et sauvegardent avant de partir.
  - En combat, on ne peut pas sauvegarder ; quitter ramène juste avant l'affrontement.
- **Sauvegarde automatique** à chaque étape importante (quête, combat, village, achat…), une par héros : créer un nouveau personnage n'efface plus l'ancien.
- **Cinq emplacements manuels**, avec confirmation avant d'écraser ou de supprimer.
- **Sauvegarde rapide** : F5 ; **chargement rapide** : F9 (pour le héros en cours).
- On reprend à l'endroit exact : au village si l'on y était, sinon sur la carte.
- **Exporter / importer** une sauvegarde dans un fichier `.json`, pour la garder hors du navigateur ou la changer d'ordinateur.
- Les anciennes sauvegardes (un seul emplacement) sont reprises automatiquement au premier lancement.
- **Quitter le jeu** ferme l'onglet quand le navigateur le permet, sinon affiche un écran d'au revoir.
## Fichiers

- `index.html` : interface et styles (menus, création, HUD, barre de sorts, fenêtres).
- `data.js` : règles, classes, techniques, ennemis, objets et carte.
- `fts.js` : ancres des pièces du Fantasy tileset, des effets et de l'atlas d'icônes.
- `core.js` : chargement, dessin des sprites à 8 directions, sons, statistiques, génération du butin.
- `world.js` : carte du Val (peinture, brouillard, chemins, groupes).
- `arena.js` : combats en instance (héros, techniques, IA, télégraphes, boss).
- `quests.js` : villageois, quêtes en chaîne, dialogues, jets d'attributs, épopée, bestiaire et hauts faits.
- `village.js` : le village où l'on marche (bâtiments, villageois, lumières).
- `ui.js` : écrans et fenêtres, dont le grimoire.
- `saves.js` : emplacements de sauvegarde, menu pause, écran Charger / Sauvegarder, export et import, quitter.
- `main.js` : boucle de jeu et commandes.

## Ressources

- Décors, héros, villageois, ennemis et effets : *2D Fantasy Tileset* (isométrique).
  - Le mage est le lanceur de sorts du pack, teinté en bleu.
  - L'archer est le rôdeur encapuchonné du pack, teinté en vert. Le pack n'a pas d'archer isométrique avec un arc ; les flèches sont dessinées par le jeu.
- Icônes d'objets et de techniques : packs CraftPix.
- Portraits peints des villageois et du héros : *Free RPG Fantasy Avatar Icons* (CraftPix).
- Musique : *Fantasy RPG Music Pack*.
- Bruitages : *150+ Free RPG Sounds*.
- L'ancienne version (monde ouvert à trois héros) reste dans l'historique git.

# Les Braises de Brumeval

RPG d'action en 2D isométrique pixel, jouable dans le navigateur (HTML/CSS/JS, sans installation ni compilation). On voyage sur une carte peinte à la manière d'Alaloth ou de Battle Brothers ; chaque rencontre se joue en instance, dans une arène, avec un combat exigeant inspiré des souls-like.

Le mage Malkar a jeté une brume maudite sur le Val de Brumeval. Le Col du Nord, seul chemin vers le reste du monde, restera scellé tant que la malédiction durera. Il faut atteindre le **niveau 10**, forcer le sceau de sa tour et le vaincre.

Pour jouer : ouvrir `index.html` dans un navigateur.

## Menu et création du personnage

- Écran titre avec braises animées : Nouvelle partie, Continuer, Options.
- **Nom choisi par le joueur.**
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
  - **Brumeval**, le village : Ysolde, l'auberge, l'échoppe de Tobin, la forge de Bors ;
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
- Les PV et les fioles persistent entre les combats ; on se repose à l'auberge, ce qui fait aussi revenir les ennemis.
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

## Quêtes

- Principale : *La malédiction du Val* (Ysolde).
- Secondaires :
  - *Marchandises volées* (Tobin) ;
  - *Les morts qui marchent* (Bors) ;
  - *Les trois gardiens* (Bors).
- Bors vend aussi des fioles supplémentaires.

## Fichiers

- `index.html` : interface et styles (menus, création, HUD, barre de sorts, fenêtres).
- `data.js` : règles, classes, techniques, ennemis, objets, carte et quêtes.
- `fts.js` : ancres des pièces du Fantasy tileset, des effets et de l'atlas d'icônes.
- `core.js` : chargement, dessin des sprites à 8 directions, sons, statistiques, génération du butin, sauvegarde.
- `world.js` : carte du Val (peinture, brouillard, chemins, groupes).
- `arena.js` : combats en instance (héros, techniques, IA, télégraphes, boss).
- `ui.js` : écrans et fenêtres.
- `main.js` : boucle de jeu et commandes.

## Ressources

- Décors, héros, villageois, ennemis et effets : *2D Fantasy Tileset* (isométrique).
  - Le mage est le lanceur de sorts du pack, teinté en bleu.
  - L'archer est le rôdeur encapuchonné du pack, teinté en vert. Le pack n'a pas d'archer isométrique avec un arc ; les flèches sont dessinées par le jeu.
- Icônes d'objets et de techniques : packs CraftPix.
- Musique : *Fantasy RPG Music Pack*.
- Bruitages : *150+ Free RPG Sounds*.
- L'ancienne version (monde ouvert à trois héros) reste dans l'historique git.

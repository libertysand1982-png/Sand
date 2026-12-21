# Les Braises de Brumeval

Petit RPG en 2D isométrique pixel, en monde ouvert, jouable dans le navigateur (HTML/CSS/JS, sans installation ni compilation).

Le sorcier Malkar a volé la Flamme-Cœur. Choisis ton héros et pars la reprendre, puis va plus loin : trois fléaux menacent le reste du royaume.

## Héros

- **Aldric, chevalier** : encaisse les coups, bouclier, Rempart, Jugement ; sprite 8 directions du Fantasy tileset.
- **Lyra, pyromancienne** : boule de feu, brûlure, Météore.
- **Corvin, magicien errant** : soin, barrière, Étoile filante.

## Brumeval, rebâti avec le Fantasy tileset

Le village de départ teste le pack *2D Fantasy Tileset* (isométrique, 1800+ tuiles) :

- quatre maisons assemblées pièce par pièce (murs de pierre ou de planches, toits rouge, bleu et de chaume, pignons, portes et fenêtres) ;
- sol du pack sur la place : herbe touffue et pavés ; le sentier sableux d'origine reste au-delà ;
- puits, étals, bannière, chariot, tonneaux, caisses, foin, enclume, arbres et sapins ;
- torches à flamme animée et moulin à vent qui tourne ;
- Aldric prend l'apparence du guerrier du pack, en 8 directions (course, trois coups d'épée avec traînée, garde, roulade, blessure, chute) ;
- Ysolde, le capitaine Bors et Tobin sont les villageois du pack et se tournent vers le héros quand il approche.

Les pièces sont découpées à l'échelle du jeu par des scripts PowerShell ; leurs ancres sont dans `fts.js`.

## Monde ouvert

- Grande carte d'environ 112 × 112 cases, que l'on parcourt librement. Le sol est dessiné par morceaux à la demande.
- **Biomes**, chacun avec son décor, sa météo et ses ennemis :
  - la vallée de Brumeval (zone de départ) ;
  - les plaines ;
  - les Terres de Cendre (lave, braises, démons et dragonnets) ;
  - les Marais de Morteaux (nagas, hommes-lézards, mâchefleurs) ;
  - les Pics de Givre (neige, trolls).
- **Valbrune**, la ville du centre :
  - Sire Aubrac donne la quête des Trois Fléaux ;
  - Hilda vend de l'équipement généré au hasard, renouvelé à chaque niveau ;
  - Oswine le mage conseille et réinitialise les talents contre de l'or ;
  - Ilka la garde tient une échoppe de consommables ;
  - le puits sert de point de repos.
- **Les Trois Fléaux**, trois boss que l'on peut affronter dans l'ordre que l'on veut :
  - Ignavar, le dragon ancien des Cendres ;
  - Morgwen, la reine gorgone du marais ;
  - Grondar, le roi troll des Pics.
- **Carte du monde sur parchemin**, façon carte de campagne : terrains peints, forêts et montagnes à l'encre, routes en pointillés, villes et repaires dessinés, rose des vents. Les régions inexplorées restent du parchemin vierge. Zoom à la molette ou à deux doigts, glisser pour se déplacer ; une infobulle donne le nom du lieu et le niveau des ennemis proches. Un clic sur un lieu exploré (deux touchers sur téléphone) lance une marche forcée jusque-là, interrompue si une bande ennemie t'attaque.
- **Pierres de passage** : active-les pour voyager d'un clic depuis la carte.
- **Brouillard de guerre** : la carte se dévoile au fil de l'exploration. Une minicarte sur parchemin en haut à droite ; un clic dessus ouvre la grande carte.
- **Niveaux d'ennemis** : le niveau de chaque monstre est affiché, et sa couleur dit s'il est dangereux pour toi. Les monstres normaux réapparaissent avec le temps.
- **25 coffres** cachés dans le monde : or, potions et objets magiques ou mieux.
- Niveau maximum : 20.

## Combat en temps réel

Les combats se déroulent directement dans le monde, sans écran séparé. Les personnages sont plus petits qu'avant, pour que le monde paraisse plus vaste.

- **Chevalier** : enchaînement de trois coups d'épée (le troisième repousse), roulade avec invulnérabilité, garde au bouclier. Une garde levée juste avant l'impact (parade parfaite) étourdit l'attaquant ; une garde tenue réduit fortement les dégâts mais use l'endurance.
- **Mages** : traits magiques à tête chercheuse, pas de côté rapide à la place de la roulade.
- **Endurance** (barre verte) : la roulade, le pas de côté et la garde la consomment ; elle remonte vite.
- **Techniques** sur les touches 1 à 7, avec un temps de recharge et un coût en PM. Les attaques de zone et les météores s'affichent au sol avant de tomber.
- **Ennemis** : chacun prépare son coup (un « ! » et une zone rouge au sol), ce qui laisse le temps d'esquiver ou de parer. Deux ennemis au plus attaquent en même temps ; les boss, eux, n'attendent pas.
- Le butin tombe au sol (rayon de couleur selon la rareté) et se ramasse en marchant dessus.
- Défaite : réessayer depuis le début du combat, ou revenir à Brumeval en perdant la moitié de son or.

## Arbre de talents

- Un point de talent par niveau gagné. Touche **T**, ou bouton Talents.
- Chaque héros a 3 branches de 5 rangs. Un rang se débloque après avoir investi assez de points dans sa branche.
  - **Aldric** : Rempart (défense, riposte, dernier rempart), Lame (force, critiques, saignée, Tempête d'acier), Vaillance (mana, second souffle, butin, Cri de ralliement).
  - **Lyra** : Brasier (magie, critiques, Supernova), Cendres (brûlures plus fortes et qui se propagent, Mur de flammes), Phénix (mana, siphon, aura ardente, renaissance).
  - **Corvin** : Arcanes (flèche double, sphère instable, Pluie d'étoiles), Esprits (soins, barrière, Communion), Errance (esquive, butin, or, méditation, pacte des esprits).
- Certains talents ajoutent une nouvelle technique de combat (Tempête d'acier, Cri de ralliement, Supernova, Mur de flammes, Pluie d'étoiles, Communion).

## Butin et équipement

- 5 emplacements : arme, tête, torse, pieds, accessoire.
- Objets générés au hasard : un objet de base, un niveau d'objet et des affixes. Le nom de l'objet dépend de ses affixes.
- 5 raretés : Commun, Magique, Rare, Épique, Légendaire. Plus la rareté monte, plus l'objet a d'affixes.
- Les statistiques possibles :
  - force, magie, défense, PV, PM ;
  - critique et dégâts critiques ;
  - esquive, régénération de mana, vol de vie ;
  - or trouvé, chance de trouver des objets magiques.
- Les ennemis lâchent des objets. Les boss en lâchent toujours plusieurs, dont au moins un rare ; chaque Fléau a en plus son objet légendaire.
- Le sac (touche **I**) :
  - affiche tes statistiques complètes ;
  - compare un objet avec ce que tu portes déjà (▲ quand il est meilleur) ;
  - permet d'équiper, de retirer ou de jeter un objet.
- Les marchands rachètent les objets en trop. Un bouton vend tous les objets communs d'un coup.

## Toujours là

- Faune vivante : cerfs, renards et lièvres errent et fuient à ton approche ; des sangliers chargent en combat.
- Fort orque (nord-est de la vallée) : guerriers, berserkers et chamanes, menés par Gorrak le Rouge. Quête bonus de Bors ; Gorrak peut être combattu, payé, défié en duel ou convaincu selon le héros.
- Dialogues à choix, techniques, objets et statuts (brûlure, saignement, poison, étourdissement, pétrification, garde).
- Plusieurs fins. Après la fin, tu peux continuer en monde ouvert.
- Bruitages enregistrés (`assets/sfx`) et musiques du dépôt (`assets/music`). La musique change selon le biome. Sans ces fichiers, le jeu revient aux sons et à la musique synthétisés.
- Sauvegarde automatique dans le navigateur. Une ancienne sauvegarde est convertie au nouveau format, et ses points de talent sont rendus.

## Commandes

- Flèches, ZQSD ou WASD : marcher (ou clic / toucher sur le sol)
- J ou clic gauche sur un ennemi : frapper (le chevalier enchaîne trois coups)
- K ou clic droit : première technique, lancée vers le curseur
- 1 à 7 : techniques
- Espace ou Maj : roulade (chevalier) ou pas de côté (mages)
- L (maintenu) : garde au bouclier (chevalier)
- F, R, G : potion, éther, braise
- E ou Entrée : parler, interagir, ouvrir un coffre (Espace fait avancer les dialogues)
- I : sac
- T : talents
- C : carte du monde
- M : son
- Sur téléphone : joystick à gauche de l'écran, boutons Frapper, Tech., Garde, Roulade et Potion à droite.

## Lancer le jeu

Le jeu lit les pixels des sprites. Il doit donc être servi par un petit serveur web local, et non ouvert directement en `file://`.

```powershell
cd braises_de_brumeval
python -m http.server 8000
```

Puis ouvre http://localhost:8000 dans ton navigateur.

## Fichiers

- `index.html` : interface et styles
- `data.js` : héros, ennemis, sorts, objets, raretés, affixes, talents
- `game.js` : moteur (monde, biomes, carte, dialogues, combat en temps réel, butin, sons)
- `fts.js` : ancres des pièces du Fantasy tileset (`assets/fts/`)
- `assets/` : images, sons et musiques tirés des packs de ce dépôt

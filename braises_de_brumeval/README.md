# Les Braises de Brumeval

Petit RPG en 2D isométrique pixel, en monde ouvert, jouable dans le navigateur (HTML/CSS/JS, sans installation ni compilation).

Le sorcier Malkar a volé la Flamme-Cœur. Choisis ton héros et pars la reprendre, puis va plus loin : trois fléaux menacent le reste du royaume.

## Héros

- **Aldric, chevalier** : encaisse les coups, bouclier, Rempart, Jugement.
- **Lyra, pyromancienne** : boule de feu, brûlure, Météore.
- **Corvin, magicien errant** : soin, barrière, Étoile filante.

## Monde ouvert

- Grande carte d'environ 112 × 112 cases, que l'on parcourt librement. Le sol est dessiné par morceaux à la demande.
- **Biomes**, chacun avec son décor, sa météo, ses ennemis et son fond de combat :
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
- **Pierres de passage** : active-les pour voyager d'un clic depuis la carte.
- **Brouillard de guerre** : la carte se dévoile au fil de l'exploration. Une minicarte en haut à droite ; un clic dessus ouvre la grande carte.
- **Niveaux d'ennemis** : le niveau de chaque monstre est affiché, et sa couleur dit s'il est dangereux pour toi. Les monstres normaux réapparaissent avec le temps.
- **25 coffres** cachés dans le monde : or, potions et objets magiques ou mieux.
- Niveau maximum : 20.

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
- Dialogues à choix, combats au tour par tour avec sorts, objets et statuts (brûlure, saignement, poison, étourdissement, pétrification, garde).
- Plusieurs fins. Après la fin, tu peux continuer en monde ouvert.
- Bruitages enregistrés (`assets/sfx`) et musiques du dépôt (`assets/music`). La musique change selon le biome. Sans ces fichiers, le jeu revient aux sons et à la musique synthétisés.
- Sauvegarde automatique dans le navigateur. Une ancienne sauvegarde est convertie au nouveau format, et ses points de talent sont rendus.

## Commandes

- Flèches ou ZQSD : marcher (ou clic / toucher sur le sol)
- E, Espace ou Entrée : parler, interagir, ouvrir un coffre
- I : sac
- T : talents
- C : carte du monde
- M : son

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
- `game.js` : moteur (monde, biomes, dialogues, combats, butin, sons)
- `assets/` : images, sons et musiques tirés des packs de ce dépôt

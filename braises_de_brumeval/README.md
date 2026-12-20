# Les Braises de Brumeval

Petit RPG en 2D isométrique pixel, jouable dans le navigateur (HTML/CSS/JS, sans installation ni compilation).

Le sorcier Malkar a volé la Flamme-Cœur. Choisis ton héros et pars la reprendre.

## Héros

- **Aldric, chevalier** : encaisse les coups, bouclier, Rempart, Jugement.
- **Lyra, pyromancienne** : boule de feu, brûlure, Météore.
- **Corvin, magicien errant** : soin, barrière, Étoile filante.

## Contenu

- Monde isométrique : village, forêt, rivière et pont, ruines, camp gobelin, fort de Gorrak, antre de Malkar.
- Faune vivante : cerfs, renards et lièvres errent et fuient à ton approche ; des sangliers chargent en combat.
- Fort orque (nord-est) : guerriers, berserkers, chamanes qui soignent et maudissent, et le chef Gorrak le Rouge. Quête bonus de Bors ; on peut le combattre, le payer, le défier en duel ou négocier selon le héros.
- Équipement : arme, armure, accessoire. Achat et revente chez Tobin, butin sur certains ennemis, bonus de stats visibles dans le sac.
- Effets de combat : entailles sur les coups au corps à corps, gerbe sur les coups critiques ; rubans pixel pour les noms de zones, les boss, la victoire et la défaite.
- Bruitages enregistrés (`assets/sfx`) : coups, parades, pièces, pages de dialogue, pas dans l'herbe. Sans ces fichiers, le jeu revient aux sons synthétisés.
- Musiques du dépôt (`assets/music`) : « Hero's Passing » (MisthaLu) au titre, thème principal sur la carte, « Riot » au fort de Gorrak, thème de combat, thème d'évasion pour les boss, thème alternatif à la fin. Sans ces fichiers, le jeu revient à la musique synthétisée.
- Dialogues à choix : Ysolde, Bors, Tobin le marchand, Grizzle le gobelin, Gorrak, la statue.
- Combats au tour par tour : sorts, objets, statuts (brûlure, poison, étourdissement, garde), trois boss.
- Plusieurs fins selon tes choix. Sauvegarde automatique dans le navigateur.

## Commandes

- Flèches ou ZQSD : marcher (ou clic / toucher sur le sol)
- E, Espace ou Entrée : parler, interagir
- I : sac, M : son

## Lancer le jeu

Le jeu lit les pixels des sprites : il doit être servi par un petit serveur web local, pas ouvert directement en `file://`.

```powershell
cd braises_de_brumeval
python -m http.server 8000
```

Puis ouvre http://localhost:8000 dans ton navigateur.

## Fichiers

- `index.html` : interface et styles
- `data.js` : héros, ennemis, sorts, objets, équipement
- `game.js` : moteur (monde, dialogues, combats, sons)
- `assets/` : images tirées des packs de ce dépôt

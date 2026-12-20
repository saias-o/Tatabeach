# TATABEACH

[Télécharger le jeu hors ligne](https://raw.githubusercontent.com/saias-o/Tatabeach/main/Tatabeach.html) · [Voir le ressac à Pipeline](Apercus/Rivage-Pipeline.mp4) · [Licence GPL v3](LICENSE)

![Écran d’accueil de Tatabeach](Apercus/Tatabeach.jpg)

Ouvrir **Tatabeach.html** avec un navigateur compatible WebGL 2. Le jeu fonctionne hors ligne. Il contient les deux personnages, leurs planches, le décor, les shaders, le moteur Three.js, les polices et les sons synthétisés. Le bouton en forme de maillot ouvre le choix du personnage et les vues en pied, de profil et de trois quarts. Le son démarre en lançant une partie à moins de l’avoir coupé.

## Licence

Le code original de TATABEACH est publié sous la [GNU General Public License, version 3 uniquement](LICENSE) (`GPL-3.0-only`). Le jeu est fourni sans garantie. Le [dépôt source](https://github.com/saias-o/Tatabeach) contient les scripts de compilation, les tests et les ressources nécessaires pour reconstruire le jeu.

Les bibliothèques, polices, textures, modèles et données de mouvement de tiers conservent leurs licences et conditions respectives. Les crédits et notices figurent ci-dessous, dans `raw/` et dans le fichier autonome `Tatabeach.html`.

## Aventure

Choisir **Aventure** pour lire le prologue. **Continuer** reprend sur la plage du dernier spot visité. Le jeu sauvegarde dans le stockage local du navigateur. Les deux personnages partagent le même carnet. Conserver le même navigateur, le même profil et le même chemin de fichier pour retrouver la progression. La navigation privée ou la suppression des données du navigateur peuvent effacer la sauvegarde.

- Marcher avec **ZQSD**, **WASD** ou les flèches. Maintenir **Maj** pour courir. Bouger la souris pour orienter la caméra, sans cliquer. Elle se replace derrière toi quand tu avances. **R** fait demi-tour.
- À chaque nouveau spot, appuie sur **E** devant la cabane orange de Tane pour accepter la première mission. À La Torche, traverse la plage jusqu’aux dunes. À Lacanau, cherche les cabanes à gauche du poste de secours quand tu regardes la ville depuis la plage.
- Avance dans l’eau pour commencer à ramer. Au bord de l’eau, **E** permet de rejoindre directement le pic. Pour les missions de courant, pars du sable à la rame. **G** ouvre la carte des chenaux. **B** te ramène sur la plage.
- Ouvre le carnet avec **M** ou en touchant l’objectif. Tu peux y encaisser ta prime et lancer la mission suivante depuis le sable. En mer, « Rentrer et encaisser » termine la session et te ramène sur la plage. Tu peux aussi retourner voir Tane.
- Face aux cabanes depuis la mer, Mila vend des planches à droite. À gauche, ta cabane permet de retrouver les planches achetées. Pour une mission qui impose un modèle ou une figure incompatible avec le longboard, une planche adaptée est mise à ta disposition jusqu’au paiement de la prime.

### Neuf spots, neuf photos

Trois missions par spot ouvrent le billet suivant et ajoutent une photo à ton album. Le quatrième objectif est un **défi facultatif**. Il rapporte une étoile et une prime. Tu peux y revenir gratuitement après la suite du voyage. Le parcours principal compte **27 missions** et le carnet complet **36**.

| Étape | Spot | Billet | Missions du voyage | Défi ★ |
| --- | --- | ---: | --- | --- |
| 1 | Quiberon | Départ | Canard, premier départ, droite de 14 m | Nager 6 m en sprint et remonter sur la planche |
| 2 | La Torche | 580 € | Carte et chenal, deux relances, 22 m en longboard | Poser un floater |
| 3 | Lacanau | 760 € | Dérapage, off the lip, 360 glissé | Réussir un cutback |
| 4 | Cocoa Beach | 960 € | Fish, floater sur une petite vague, combo ×2 validé | Relancer deux fois sur une ligne de 40 m |
| 5 | Cape Hatteras | 1 150 € | Sortie du courant fort, aérien, grab en vol | Réceptionner une rotation ou un flip |
| 6 | Tahiti | 1 350 € | Premier tube, grab du rail, contact avec la paroi | Sortir d’un tube de chaque côté |
| 7 | Pipeline | 1 450 € | Canard profond, pompage en tube, figure de sortie | Terminer les trois figures de sortie |
| 8 | Nazaré | 1 650 € | Gun sur 5 m, vitesse de 9 m/s, ligne de 30 m sur 6 m | Tenir sur Corail à partir de 7 m |
| 9 | Mundaka | 1 850 € | Gauche de 35 m, tube de 3 s, grab puis paroi et sortie sur une même vague | Terminer un salto après 5 s sous la lèvre |

Le départ se fait avec 50 € et Corail. Les primes principales couvrent les billets. Chaque vague surfée pendant au moins deux secondes rapporte aussi 40 €. L’entrée au pic avec **E** prépare une vague adaptée aux épreuves de taille et de vitesse. L’entrée à la rame conserve la série en cours.

Le compteur à l’écran suit ta tentative. Les objectifs sur une vague repartent de zéro au prochain départ. Les deux côtés à Tahiti et les trois sorties à Pipeline restent cochés entre les sessions. Le carnet garde tes photos dans le navigateur, avec les notes laissées par ton père.

Les sauvegardes des anciennes versions conservent les billets, les planches et les étapes acquises. Tane règle une seule fois les missions en cours au prorata de leur ancienne prime. Sur un spot déjà validé, deux secondes de glisse permettent de remplir une case encore sans photo.

[Voir le carnet](Apercus/Voyage-Carnet.jpg) · [Voir l’album](Apercus/Voyage-Album.jpg) · [Comparer les planches](Apercus/Planches.jpg)

## Surf libre

Dans le menu, Tane marche jusqu’au panneau survolé ou choisi avec **← / →**. Valide avec **Entrée** puis choisis l’une des neuf planches plantées dans le sable pour voir la plage derrière Tane. On y surfe sans billet. Rejoins le sable à la rame ou à la nage pour passer à pied, ou utilise **B** ou le bouton **Plage** pour sortir immédiatement. Sur la plage, marche avec **ZQSD** ou les flèches. Pour repartir, avance dans l’eau ou appuie sur **E** au bord pour rejoindre le pic. La progression du carnet reste réservée à l’aventure.

## Choisir sa planche

En **surf libre**, les quatre planches sont disponibles dès le départ. Appuie sur **B** au choix du spot ou sur le sable. Clique sur un modèle ou utilise **1 à 4**. Le jeu mémorise ce choix séparément de l’aventure. En **aventure**, achète chez Mila et change de planche dans ta cabane. Les achats existants sont conservés.

| Touche | Planche | Famille | Prix en aventure | Vitesse | Rame | Virage | Accroche |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1 | Corail | Base | Incluse | 100 % | 100 % | 100 % | 100 % |
| 2 | Lagune | Longboard | 150 € | 95 % | 113 % | 82 % | 120 % |
| 3 | Éclair | Fish | 320 € | 112 % | 100 % | 122 % | 106 % |
| 4 | Alizé | Gun | 480 € | 116 % | 106 % | 93 % | 116 % |

- **Corail** pardonne les écarts dans les petites vagues. Au-dessus de 4 m, rapproche-toi du pic et pointe le nez vers la plage. La marge de placement et le temps pour te lever diminuent progressivement. À partir de 8 m, reste à moins de 8 m du pic sur le côté et lève-toi dans les 0,91 s après la poussée.
- **Lagune** prend toutes les tailles si tu anticipes. Commence à ramer face à la plage quand la crête est encore à 8 m ou plus et garde ta rame pendant au moins une seconde. Pour passer la barre, emprunte un chenal. Le longboard permet les floaters, les virages, les tubes et les sorties **1** et **2**. Le canard, les aériens et le salto sont indisponibles.
- **Éclair** accepte toutes les figures et toutes les tailles. Sur une face propre, garde de l’énergie pour sprinter avec **Maj + Z** juste avant le départ. Sur une vague de mousse, rame normalement avec **Z**. La poussée de la mousse donne au fish la vitesse qui lui manque.
- **Alizé** facilite les départs tardifs ou en biais dans les grosses vagues. Il conserve son accroche sur les faces rapides. Dans le petit, lance-toi avec davantage de vitesse.

## Première session

La planche pointe vers le large. Depuis la plage, ouvre la carte avec **G** ou approche du panneau et appuie sur **E**. Choisis un chenal pour passer la barre, puis rejoins le pic. Attends une série, repère la partie la plus creuse et retourne-toi avant son arrivée. Rame vers la plage et lève-toi quand la planche accélère. Prends de l’angle pour rester sur la face.

| Commande | Fonction |
| --- | --- |
| Z / W / ↑ | Ramer, nager, charger l’avant en glisse |
| Maj + Z | Sprinter à la rame ou à la nage tant que la jauge le permet |
| G | Consulter la carte du spot depuis la plage ou en mer |
| Q / A / ← et D / → | Tourner |
| S / ↓ | Freiner |
| R | Faire demi-tour et quitter la vague si nécessaire |
| Espace | Canard, départ debout, saut à la lèvre ou au sommet d’un floater avec assez de vitesse, remontée à la surface (à marteler) |
| Espace puis deux autres appuis rapides sur Espace | Canard profond pour franchir les déferlantes de plus de 4 m |
| E à la lèvre | Off the lip, même en maintenant Z |
| Maj + E ou S + E | Fin-free snap ou snap à grande vitesse |
| Ctrl | Pomper toutes les deux secondes en maintenant la touche. Rappuyer avant la fin du geste ajoute 25 % de poussée à la remontée, jusqu’à ×2. |
| X maintenu puis relâché | Fléchir les jambes et relancer dans la zone verte |
| Espace en longeant la face | Floater sur la crête |
| Maj + Espace | 360 glissé sur la face |
| En l’air : Q / D, S, Z, Maj | Rotation, backflip, frontflip, grab |
| Maj + direction hors du tube | Faire déraper la planche |
| Maj dans un tube | Saisir le rail pour garder la ligne à basse vitesse |
| 1 / 2 / 3 | Sortir du tube avec un bras d’honneur, les bras en l’air ou un salto sur la planche |
| T maintenu ou bouton Toucher la vague | Effleurer la paroi dans un tube |
| F | Nager ou reprendre la planche |
| B | Revenir sur la plage depuis l’eau. En surf libre, choisir sa planche depuis le sable ou le menu des spots |
| E au bord de l’eau | Rejoindre le pic |
| Souris / molette | Regarder autour de soi sans cliquer, la caméra revient seule derrière toi / zoomer |
| V / C | Regarder derrière / recentrer tout de suite |
| H / Échap | Masquer les aides / mettre en pause et libérer la souris |

### Pic, chenaux et courants

Sur les neuf cartes, le large est en haut. Le pic se situe à environ **90 m de la plage**. Les lignes blanches indiquent où les vagues cassent. Les deux bandes sombres suivent les chenaux. Dans l’eau, cherche la coupure dans l’écume et suis les filets d’eau qui partent vers le large. Le chenal extérieur de Mundaka demande un virage pour suivre son coude.

La flèche blanche « Longue section » part du pic et suit le côté qui offre le plus de glisse. Au départ, en regardant la plage, prends la gauche avec **Q** à Lacanau, Teahupo’o, Nazaré, Cocoa Beach et Mundaka. Prends la droite avec **D** à Quiberon, La Torche, Pipeline et Cape Hatteras. Le côté court rejoint plus vite un chenal. Tu peux revenir vers le pic avec un cutback avant que la vague ne s’aplatisse.

Les chiffres donnent la vitesse du courant vers le large dans l’axe de chaque chenal. La rame normale suffit à remonter les courants de Cocoa Beach. À Nazaré, le courant le plus fort atteint **4,2 m/s** et peut t’emporter à plus de 140 m derrière le pic. Sur la planche, la flèche à côté de la vitesse indique la direction du courant. Au niveau du pic, suis la flèche « Sortir du courant » et rame en travers, puis tourne vers le pic. Ces cartes et ces vitesses sont propres au jeu.

Si tu traverses la zone où les vagues cassent, surveille la hauteur annoncée au pic. À **4 m ou moins**, lance le canard avec **Espace** quelques mètres avant la crête. **Au-dessus de 4 m**, lance le même canard puis appuie encore deux fois rapidement pendant la première seconde de la plongée. Les trois pressions doivent être distinctes. Si la crête t’atteint avant que tu sois assez profond, elle te repousse vers la plage.

### Rame, take-off et figures

Maintenir **Maj** avec **Z** fait sprinter à la rame ou à la nage. L’effort vide une jauge qui se recharge quand on relâche. Les vagues molles prennent la planche quand on arrive lancé, après une longue rame ou un sprint.

Si « Départ lent » apparaît, appuie tout de suite sur **Ctrl** pour rattraper la vague. Le fish doit avoir pris assez de vitesse avant le take-off. Un départ trop tôt fait couler la planche. Si tu attends trop pour te lever, le nez pique. Selon la planche et la hauteur de la vague, tu disposes de 0,91 à 1,95 s après la poussée. Sous l’eau, martèle **Espace** pour remonter avant de manquer d’air. En aventure, la noyade ramène sur la plage auprès de Tane, et le sauvetage coûte 10 €.

**Essayer un premier combo.** Prends de l’angle pour longer la face. Maintiens **X** environ une demi-seconde, puis relâche dans la zone verte. Appuie sur **Espace** pour faire un floater. Au sommet, utilise **Espace** dès que l’indication apparaît pour décoller directement. Si tu préfères redescendre, attends de retrouver la face puis appuie sur **Maj + Espace** pour faire un 360 glissé.

**En l’air**, maintiens **Q** ou **D** pour tourner et **Maj** pour attraper la planche. La direction de la rotation influe sur le grab. Pour un backflip, maintiens **S**. Pour un frontflip, relâche **Z** après l’impulsion puis appuie de nouveau. Anticipe la fin du tour en relâchant la commande. Aligne la planche dans le sens de ta trajectoire pour obtenir une réception parfaite, conserver de la vitesse et gagner 25 % de points supplémentaires sur la figure.

**Combos.** Tu as 3,4 secondes pour enchaîner. Le décompte est suspendu pendant une figure et dans le tube. Varie les manœuvres pour monter jusqu’à **×6**. Répéter immédiatement la même famille rapporte 45 % des points sans augmenter le multiplicateur. Quand la barre se vide, le combo est validé. Une chute fait perdre le combo en cours.

[Voir un floater, un 360 glissé et un Air 360 Indy à Nazaré](Apercus/Combo-Nazare.mp4) · Capture sans son sur une vague de 3,1 m.

### À Quiberon et à Tahiti

À Quiberon, les vagues ont perdu environ 9,5 % de leur hauteur. La plus haute de la première série mesure 3,23 m. À Tahiti, chaque série comprend au moins une vague de 2 à 3 m, tirée au hasard par pas de 10 cm. La deuxième garde sa taille habituelle et peut former un tube.

### À Pipeline

La plage d’ʻEhukai longe le récif sur la côte nord d’Oʻahu. Le poste de secours se trouve sur le sable à gauche des cabanes, vu depuis le pic. La deuxième vague de la série d’ouverture forme un tube. Par la suite, environ cinq séries sur six en proposent un. Les vagues mesurent environ 2 à 6 m.

[Vue depuis le pic](Apercus/Pipeline-pic.jpg) · [Vue de la plage](Apercus/Pipeline-plage.jpg) · [Sous la lèvre](Apercus/Pipeline-tube.jpg)

La [vue aérienne publiée par Red Bull](https://www.redbull.com/us-en/spot-check-pipeline-hawaii) et les [photos de la plage et du parc de Jordan Outside](https://www.jordanoutside.com/ehukai-beach-park-banzai-pipeline-oahu-hawaii) ont servi de références pour les couleurs du récif, le rivage, la végétation et le panneau bleu. Le décor est généré en 3D avec des distances adaptées au jeu.

### À Cocoa Beach

[Depuis le pic](Apercus/Cocoa-pic.jpg), regarde vers le large pour voir le soleil se lever derrière le [pavillon du ponton](Apercus/Cocoa-pier.jpg). Les vagues de 1,1 à 2,7 m sont propices aux relances. Appuie sur **Ctrl** pour pomper en longeant la face. Évite les pilotis et les traverses du [ponton](Apercus/Cocoa.jpg).

Les [photos de Westgate](https://www.westgateresorts.com/blog/download-westgate-cocoa-beach-wallpaper/) ont servi de références pour la charpente, le toit de chaume et les couleurs du ciel. [Vue du rivage](Apercus/Cocoa-plage.jpg)

### À Cape Hatteras

[Le phare et ses dunes](Apercus/Hatteras.jpg) reprennent la configuration du [site historique de Buxton photographié par le National Park Service](https://www.nps.gov/places/000/historic-cape-hatteras-lighthouse-site.htm), avant le déplacement du phare en 1999. Les distances et la hauteur du phare sont adaptées à la caméra du jeu. [Vue depuis les dunes](Apercus/Hatteras-dune.jpg)

[Au pic](Apercus/Hatteras-pic.jpg), les séries de 2 à 5,8 m offrent souvent un tube sur la deuxième vague. La première série en comporte toujours un.

### À Mundaka

La gauche déroule depuis le port vers Laida sur un banc de sable. Dans le jeu, les vagues mesurent **2 à 4 m** au pic et **environ quatre vagues sur cinq** forment un tube. Les deux premières vagues de la session sont creuses. Chaque série suivante offre au moins un tube sur sa deuxième vague.

Au signal, fais demi-tour avec **R**, rame avec **Z** ou **↑** et lève-toi avec **Espace**. Tourne à gauche avec **Q** ou **←** pendant environ une seconde sur la Corail. Relâche la direction quand la planche longe la face. Maintiens **T** pour toucher la paroi et garde ta ligne jusqu’à la sortie.

[Depuis le pic](Apercus/Mundaka-pic.jpg) · [Santa María](Apercus/Mundaka-eglise.jpg) · [L’escalier](Apercus/Mundaka-escalier.jpg) · [L’estuaire](Apercus/Mundaka-estuaire.jpg) · [Le port](Apercus/Mundaka-port.jpg) · [La gauche](Apercus/Mundaka-gauche.jpg) · [Dans le tube](Apercus/Mundaka-tube.jpg)

Le décor en 3D s’inspire de la [vue aérienne publiée par Oxbow](https://www.oxbowshop.com/en/blog/films-videos/mundaka-the-legendary-day-full-lenght), des [photos du village et du port](https://www.arquitecturaydiseno.es/estilo-de-vida/este-pueblo-pais-vasco-es-mas-bonito-espana-para-viajar-agosto-segun-national-geographic_10777) et des [vues d’Urdaibai et de la chapelle Santa Katalina](https://www.hola.com/viajes/20241128731655/ruta-por-urdaibai-escapada-excursion-3-dias-pais-vasco/). La [description de la vague par l’office de tourisme](https://www.mundakaturismo.com/es-es/surf/Paginas/surf.aspx) et la [photo du tube de Víctor Fraile](https://www.redbull.com/es-es/surf-tras-la-camara-victor-fraile) ont guidé le sens du déferlement et la couleur de l’eau. Les distances sont réduites pour le jeu.

### À Nazaré

Chaque vague reçoit une hauteur au pic de **1 à 9 m**, tirée au hasard par pas de 10 cm. Les mousses, les vagues classiques et les tubes couvrent toute la plage de hauteurs. La boussole indique le type et la hauteur au pic de la vague qui approche ou de celle que tu surfes. La hauteur locale varie entre le large, le pic, les épaules et le bord.

### Au bord de l’eau

Sur les neuf plages, les vagues terminent leur course en petits rouleaux. L’eau monte plus loin sur les plages en pente douce, puis laisse une bande de sable mouillé et des bulles en repartant. Les séries se poursuivent quand on entre dans l’eau à pied et quand on revient jusqu’au sable. Le raccourci **E** pour rejoindre le pic lance toujours une série d’ouverture.

[Voir le ressac à Pipeline en vidéo](Apercus/Rivage-Pipeline.mp4) · [La Torche](Apercus/Rivage-Torche.jpg) · [Nazaré](Apercus/Rivage-Nazare.jpg) · [Quiberon](Apercus/Rivage-Quiberon.jpg) · [Lacanau](Apercus/Rivage-Lacanau.jpg) · [Tahiti](Apercus/Rivage-Tahiti.jpg)

### Les vagues de mousse

À Teahupo’o et à Pipeline, il n’y a plus de vagues de mousse et les crêtes portent peu d’écume. Sur les sept autres spots, les vagues de mousse cassent plus au large et se ferment vite sur les bancs, en laissant les chenaux ouverts. On peut les surfer, mais on va moins vite et la poussée s’épuise au bout de quelques secondes. La série d’ouverture n’en contient jamais.

### Les tubes

Tu peux pomper sous la lèvre avec **Ctrl**, y compris en gardant la main sur la paroi. Les pressions successives cumulent la poussée comme sur la face. Le surfeur reste plus bas à la remontée pour passer sous la crête.

La jauge mesure ta vitesse le long de la vague. Le trait blanc marque la vitesse à tenir selon la hauteur de la paroi et l’accroche de la planche. Avec assez de vitesse, tu peux passer les mains libres ou effleurer la paroi avec **T**. Si la jauge vire à l’orange, relâche le frein, pompe ou maintiens **Maj** pour saisir le rail. Le grab abaisse le seuil et stabilise ta ligne. Reprends de la vitesse avant de relâcher. Si tu restes trop lent, tu glisses sur la face ou tu tombes sous la lèvre. Dans les deux cas, le tube et sa figure de sortie sont annulés.

Après une seconde sous la lèvre, choisis une figure avec **1** (bras d’honneur), **2** (bras en l’air) ou **3** (salto avec réception sur la planche, sauf en longboard). Elle démarre à la sortie si tu restes debout. Tu peux aussi choisir dans les 3,4 secondes qui suivent une sortie réussie, tant que tu es en glisse. Les boutons à l’écran fonctionnent au toucher.

À Lacanau, La Torche, Tahiti, Nazaré, Pipeline et Cape Hatteras, la deuxième vague de la série d’ouverture forme un tube. Passe la première vague en canard et attends au pic. À Mundaka, tu peux partir dès la première vague. Appuie sur **R** quand le message de demi-tour apparaît. Rame vers la plage, lève-toi avec **Espace**, tourne avec **Q** ou **D** environ une seconde puis relâche pour suivre la face. À Mundaka, choisis **Q** pour prendre la gauche. Dès que tu passes sous la lèvre, la caméra se place automatiquement derrière toi dans le tube et regarde vers la sortie. Garder **V** enfoncé ou faire glisser la souris la libère.

- **Dans le bleu** demande une seconde continue dans le tube et une sortie debout.
- **Du bout des doigts** demande en plus un contact continu de 0,4 s avec la paroi. Garde **T** enfoncé ou maintiens le bouton affiché. Une chute avant la sortie ou juste après l’ouverture annule la tentative.

Les neuf spots sont des interprétations des lieux réels. Les conditions sont fictives. Les vagues arrivent par séries de trois à cinq, espacées par des accalmies. La portance et la glisse sont modélisées avec des approximations pour le temps réel.

## Développement

Le fichier autonome est déjà compilé. Pour le reconstruire, utiliser Node.js avec npm dans le dossier du projet.

```sh
npm ci
npm run build
npm test
node physics.cjs
```

- `detail.js` adapte le maillage du terrain et la densité des herbes à la distance. `pines.js` génère les pins maritimes de Nazaré à trois niveaux de détail. `node detail-test.cjs` vérifie les raccords du terrain et le masquage hors champ.
- `node boards-test.cjs` compare les quatre familles de planches sur 81 hauteurs. Il contrôle la poussée de la mousse sur le fish, les départs tardifs ou excentrés, les restrictions du longboard et les missions concernées.
- `node trick-test.cjs` vérifie les relances, les figures dans les deux sens, les transitions, les réceptions, les chutes et les points. `node rig-test.cjs` contrôle les articulations des deux surfeurs, les appuis et la prise de planche.
- `rail-spray.js` anime les projections d’eau des virages, des décollages et des réceptions.
- `node waves-test.cjs` vérifie les 81 hauteurs par famille à Nazaré et simule des départs et des sorties de tube à cinq hauteurs. Il contrôle aussi les séries à Quiberon, Tahiti et Pipeline.
- `spot-map.js` dessine le panneau et la carte à partir des chenaux de `session.js`. `node channels-test.cjs` vérifie les 18 passages, la dérive, la rame à contre-courant, la sortie latérale, les canards, le grab et les trois sorties dans les deux sens.
- `pipeline.js` crée les reliefs, les arbres, les maisons, le parc et le poste de secours de la North Shore. Après compilation, `node pipeline-test.cjs` teste le passage sous la lèvre et produit huit captures hors ligne.
- `swash.js` transmet le profil du ressac de `session.js` aux shaders du sable et de l’eau. `node waves-test.cjs` contrôle la montée et le retrait sur les neuf plages. Après compilation, `node shore-test.cjs` capture neuf vues de contrôle dans Chrome. L’option `--movie` produit un aperçu vidéo muet de 7,5 s à Pipeline avec FFmpeg.
- `island.js` crée les plages, les bâtiments, les décors régionaux et les collisions.
- `eastcoast.js` construit les deux spots américains de la côte Est. Après compilation, `node east-test.cjs` produit sept vues dans Chrome hors ligne.
- `mundaka.js` construit les deux rives de l’estuaire, le port et la chapelle. `urdaibai.js` dessine les collines boisées. `atalaya.js` modélise Santa María, les remparts et les escaliers. `node waves-test.cjs` contrôle la proportion de tubes et le sens de déferlement. Après compilation, `node mundaka-test.cjs` teste les collisions, le départ à gauche, le contact avec la paroi et la sortie debout, puis enregistre les vues du spot dans `Apercus`.
- `village.js` génère les maisons bretonnes et leurs matériaux. `gardens.js` crée les chemins et la végétation. Lancer `node village-test.cjs` après compilation pour capturer six vues de contrôle dans Chrome. La caméra de test est réservée à cette commande.
- `career.js` gère les objectifs, les achats, les voyages et la sauvegarde. `journal.js` affiche les dialogues et le carnet.
- `session.js` gère les séries, la progression des vagues et les transitions entre nage, rame, départ, surf, dépassement et chute.
- `game.js` relie la simulation, les contrôles, la caméra et les personnages.
- `ambience.js` synthétise le vent, la houle, la glisse et les bruits d’eau.
- `break.js` affiche les vagues et le fond sous-marin. Les fonctions de profil doivent rester synchronisées avec `session.js`.
- `seaside.js` génère le front de mer de Lacanau. `landmarks.js` construit La Torche (pointe de granite, blockhaus, dolmen, calvaire, pentys) et Nazaré (fort São Miguel Arcanjo et son phare, promontoire du Sítio, récif et bateaux). `cliff.js` génère les deux pointes. À Nazaré, le contour de la falaise et du récif sert aussi aux collisions et à l’écume. `node nazare-test.cjs` contrôle ces collisions et enregistre huit vues du spot dans `Apercus`. `barrel.js` projette la lèvre des vagues creuses. `node barrel-test.cjs` vérifie les passages dans les deux sens et la hauteur des doigts au contact de l’eau, avec un navigateur hors ligne.
- `ocean.js`, `coast.js`, `spray.js` et `finish.js` génèrent le décor, le ciel, les reflets et les effets.
- `athlete.js` applique les poids de déformation des corps MakeHuman et anime les 55 os de chaque surfeur. Il calcule la position des genoux et des coudes à partir des cibles des pieds et des mains. Le néoprène est défini dans la pose de référence du maillage.
- `actors.js` charge les têtes et cheveux Rocketbox, ainsi que les deux personnages complets des cabanes et leur animation de repos.
- `rider.js` assemble les corps et les planches. `atmosphere.js` prépare les nuages et la brume marine.
- `pbr.js` applique les matériaux de terrain et de construction avec des normales OpenGL, une réflexion GGX et des cartes combinant occlusion, rugosité et hauteur. Le relief utilise un léger déplacement des sommets du sol et un décalage des coordonnées de texture en fonction de la vue. Les détails s’atténuent avec la distance.
- `node rig-test.cjs` vérifie les poids, les transformations du squelette et la hauteur des chevilles en appui sur la planche dans 90 poses par modèle.
- `menu.html` contient l’interface. `build.cjs` produit le fichier final.

Les tests du navigateur ont besoin de Chrome. Ils écrivent des captures JPEG dans le dossier courant. Le test physique simule 40 séries différentes. Le test `missions.cjs` joue les 36 objectifs, vérifie les billets, les primes et la reprise des anciens profils. Le parcours de `career-test.cjs` joue Quiberon dans Chrome hors ligne, vérifie la photo après rechargement et achète le premier billet. Il ouvre ensuite les autres plages dans le profil de test pour vérifier l’accès aux cabanes. Tests effectués sous Windows.

## Bibliothèques et polices

Three.js est fourni sous licence MIT. Barlow Condensed et Manrope sont fournies sous licence SIL Open Font License. Les textes de licence figurent à la fin de Tatabeach.html.

## Ressources 3D

Les fichiers people.json, bodies.json, motions.json, stones.json et materials.json contiennent les ressources optimisées. Ils suffisent à la compilation avec les sources, les notices du dossier raw et les dépendances npm. Le jeu ne télécharge rien pendant la partie.

Les corps proviennent de MakeHuman, données CC0 distribuées par [VRM Avatar Maker](https://github.com/ffunch/vrm-avatar-maker). Les visages et les deux PNJ sont issus de [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) via [Avatar Studio](https://github.com/memoriesrohit/avatar-studio). Leurs licences MIT sont incluses. Les visages des joueurs suivent la tête du squelette et disposent d’un clignement des yeux. Les autres expressions ne sont pas incluses.

Les neuf matériaux proviennent de [Poly Haven](https://polyhaven.com/license) sous CC0. Les fichiers sources sont sand_02, gravelly_sand, sparse_grass, white_plaster_rough_01, roof_slates_02, rustic_stone_wall, wood_planks_grey, [Cliff Side](https://polyhaven.com/a/cliff_side) et [Rock 06](https://polyhaven.com/a/rock_06). Lancer `node pack.cjs --cliff` puis `npm run build` pour recompiler uniquement les deux matériaux de la falaise et reconstruire le jeu.

La silhouette de Nazaré s’inspire de [la vue depuis la plage](https://commons.wikimedia.org/wiki/File:Nazar%C3%A9_(25888826476).jpg), des [rochers du Forno de Orca](https://commons.wikimedia.org/wiki/File:Gruta_Forno_de_Orca_-_Praia_do_Norte_-_Nazar%C3%A9_-_Portugal_(51384955533).jpg), de [la vue aérienne du cap](https://commons.wikimedia.org/wiki/File:Farol_da_Nazar%C3%A9.jpg) et du [phare photographié par Luis Ascenso](https://commons.wikimedia.org/wiki/File:Praia_do_Norte,_Nazar%C3%A9,_Portugal_(33830450815).jpg). Ces photos servent de références visuelles. Les distances sont adaptées à l’espace de jeu.

Les rochers sont les modèles CC0 [Namaqualand Boulder 03](https://polyhaven.com/a/namaqualand_boulder_03), [04](https://polyhaven.com/a/namaqualand_boulder_04) et [06](https://polyhaven.com/a/namaqualand_boulder_06) de Poly Haven. Le module stones.js sélectionne trois niveaux de détail selon la taille apparente du rocher et regroupe les copies visibles par matériau. La base s'assombrit au contact du sol et le bas des rochers près de la mer reflète davantage la lumière.

### Mouvements des deux surfeurs

Les six prises de la [base de capture du Graphics Lab de Carnegie Mellon](https://mocap.cs.cmu.edu/) sont issues de la conversion BVH par Bruce Hahne, disponible dans [cmu-mocap](https://github.com/una-dinosauria/cmu-mocap). La base a reçu le soutien de NSF EIA-0196217. La revente des données de mouvement seules est interdite.

| Prise | Adaptation dans TATABEACH |
| --- | --- |
| 07_01 et 09_01 | Marche et course avec cadence liée au déplacement, main droite contrainte par la planche |
| 125_06 | Crawl, adapté pour la nage et la rame |
| 134_03 et 134_15 | Inclinaisons en virage sur skateboard, combinées aux commandes de direction |
| 134_05 | Flexion et extension sur skateboard, adaptées à la position de surf |

Les prises sont échantillonnées dans motion.js et adaptées aux proportions de chaque personnage dans athlete.js. Le placement des pieds, le take-off et les transitions sont calculés dans le jeu. Les prises de skateboard servent de base pour le buste et les bras. Les surfeurs ne reproduisent pas une capture de surf en mer.

Lancer `node motion-test.cjs` pour contrôler les poses de Kaï, ou ajouter `--alt` pour Naïa. Avec FFmpeg disponible, l'option `--film` produit un aperçu vidéo en studio des animations. La vidéo est indépendante du jeu.

### Régénération facultative

Les fichiers bruts volumineux ne sont pas requis pour compiler Tatabeach.html. Pour les remplacer, body-pack.cjs attend dans raw les fichiers base.json, base.bin.gz, rig.json, skin.bin.gz, macros.json et macros.bin.gz issus de web/assets dans VRM Avatar Maker. pack.cjs attend les quatre GLB carlos_casual, mei_casual, leo_smart et priya_casual du dossier models dans Avatar Studio ainsi que les JPG 1K de chaque matériau dans maps, nommés suivant le format nom-diff.jpg, nom-nor_gl.jpg, nom-arm.jpg et nom-disp.jpg. Exécuter node body-pack.cjs puis node pack.cjs et npm run build.

Pour régénérer les données de mouvement, placer les six fichiers BVH cités ci-dessus dans raw avec leurs noms d'origine et lancer `node motion-pack.cjs`. Pour les rochers, placer dans raw les fichiers nom.gltf et nom.bin de chaque modèle Poly Haven avec les trois textures JPG 1K nom-diff.jpg, nom-arm.jpg et nom-nor_gl.jpg. Lancer `node stone-pack.cjs`, puis `npm run build` pour mettre à jour le HTML.

# Changelog

Ce qui change sur le site, du plus récent au plus ancien. Mis à jour à chaque mise en ligne.

## 2026-12-24 — électrique, alims, synoptique et devis

- Chute de tension calculée sur chaque ruban et tube : tension (5 / 12 / 24 / 48 V), section du câble d'alim et longueur, avec la section conseillée ou l'endroit où réinjecter. Nouveau choix dans l'inspecteur : « Alim du pixel » par la sortie du contrôleur ou à part (réinjection).
- Images par seconde affichées par sortie pixel, alerte sous 30 images/s avec le nombre de pixels max par sortie ; alerte quand un câble data dépasse 5 m (à surveiller) ou 10 m (booster ou pixel relais). Seuils réglables.
- Fusible conseillé par sortie, alerte au-delà de 80 % de charge d'une alim en continu, rappel « masse commune » quand un contrôleur a des éléments sur plusieurs alims.
- Alimentations : modèles Mean Well (LRS, HLG, ELG, RSP, SE) qui remplissent nom, tension et puissance ; alerte si la tension d'une alim ne correspond pas aux éléments branchés, ou si un Astera est mis sur une alim LED. Tension réglable sur rubans, tubes maison et custom (auto : 24 V pour le BTF, 5 V pour le 60 LED/m).
- Répartiteur à fusibles (6, 12 ou 18 départs, 30 A) au choix sur chaque alim, compté dans le matériel à sortir, avec alerte s'il manque des départs ou s'il dépasse 30 A.
- 🗺 Schéma synoptique de câblage (⬇ Exports et 🔌) : secteur, alims, répartiteurs, contrôleurs, sorties et éléments, data en couleur par univers, alim en rouge et noir, watts et ampères partout ; export PNG et PDF.
- 💶 Devis (barre du plan, rail, ⬇ Exports) : matériel chiffré ligne par ligne, prix d'achat et de location à la journée retenus sur l'appareil, lignes perso, main-d'œuvre en jours ou en heures, transport, marge, remise, TVA ou « TVA non applicable, art. 293 B du CGI », acompte ; PDF A4 avec « Bon pour accord » et CSV. Coordonnées de l'émetteur gardées sur l'appareil seulement.
- Outils → ✅ Contrôle : chaque point à vérifier donne une piste de correction. Visite guidée : étape Devis.

## 2026-12-22 — repris du plan feu

- Nouveau menu « 🧰 Outils » (rail et barre du plan), 4 onglets, avec CSV et impression / PDF :
  - ✅ Contrôle : éléments non câblés ou sans adresse, canaux en double, plus de 512 canaux, sorties et alims surchargées, pannes ; un clic ouvre l'élément ;
  - ⚡ Phases : alims, éléments sans alim et contrôleurs répartis sur L1 / L2 / L3 (auto ou à la main), calibre, alerte au-delà de 80 % et de 20 % de déséquilibre, courant de neutre ;
  - 🌐 Réseau : par contrôleur, sorties → univers, Art-Net (net.sub.uni) ou sACN, canaux utilisés, IP et masque (gardés sur l'appareil) ;
  - 🏷 Étiquettes : éléments (avec QR), contrôleurs, alims, câbles data (une à chaque bout) ; planches Avery, Brother, Dymo, rubans 12 / 24 mm, taille libre ou papier à découper, exemplaires, 1re étiquette libre d'une planche entamée.
- Export MVR : deux boutons, « grandMA3 » (pixels des rubans rangés par élément) et « Capture / MagicQ » sans groupes, car Capture ne lit pas les fixtures rangées dans un groupe.
- Vues Face, Côté, 3D : clic sur un élément = sélection (entouré en jaune, ouvert dans l'inspecteur), clic dans le vide = désélection. 3D : la molette zoome vers la souris, Maj + glisser (ou clic droit) déplace.
- Panneau : après une désélection, retour à l'onglet d'avant (Calques, Oops…). Boutons de l'inspecteur à 32 px sur écran tactile.
- Visite guidée : étape « Outils ».

## 2026-12-08 — fin des soirées héritées du plan feu

- Retrait du stockage des soirées sur la Freebox et sur GitHub, du mode « soirée en direct » et de « Préparer pour ce soir » : le projet reste sur l'appareil, partage par lien, QR ou CSV. Script principal : 202 → 135 Ko.
- Sécurité : la page ne peut plus contacter que le pont de mire local (plus d'adresse Freebox, GitHub ni ntfy).

## 2026-12-08 — univers à partir de 0

- 🔌 Patch & câblage → case « Univers à partir de 0 (Art-Net) » : le premier univers devient U0 (envoyé tel quel par la mire), tout le patch suit ; décocher remet U1. Alerte si un contrôleur sACN démarre à 0 (interdit en sACN).
- Export MVR : avec cette case, U0 = univers 1 de la console (comme la grandMA : Art-Net 0 = univers 1).
- Visite guidée à jour : export MVR pour Capture et grandMA3, option univers 0.

## 2026-12-08 — export MVR et ménage (v0.7)

- ⬇ Exports → **MVR (Capture, grandMA3…)** : toute l'implantation patchée, positions 3D et adresses comprises. Chaque tube devient une fixture avec son propre GDTF (un pixel = une cellule R G B, canaux en plus en dimmer / strobe) ; les rubans et éléments custom donnent une fixture par pixel, rangées dans un groupe par élément. Pixels tournés vers le public (debout) ou vers le haut (à plat). U1 ici = univers 1 de la console.
- Ménage du code hérité du plan feu (éditeur de grill, CSV du patch du grill, ancien export MVR du Jack Jack, feuille de route de salle) : le script principal passe de 287 à 202 Ko, chargement plus rapide. Le carnet de pannes (🔧 dans l'inspecteur) est gardé.

## 2026-12-08 — contrôleur Bincolor BC-204

- Préréglage Bincolor BC-204 (fiche Bincolor) : Art-Net, 4 sorties SPI, 680 pixels RGB ou 512 RGBW par sortie, 7 A par sortie (fusible 7,5 A). C'est le contrôleur proposé par défaut avec « + Contrôleur », et celui de la démo.
- Courant par sortie : quand le contrôleur a une limite (BC-204 : 7 A), le courant du ruban et des tubes maison alimentés par la sortie est estimé en 24 V et affiché ; alerte au-delà (alimenter le ruban à part).

## 2026-12-08 — ruban BTF FCOB par défaut

- Ruban et tube maison réglés par défaut sur le BTF FCOB RGB WS2811 24 V, 720 LED/m : un pixel = 36 LED, coupe tous les 5 cm, soit 20 pixels par mètre (fiche BTF-LIGHTING).
- Ruban : choix du rouleau dans l'inspecteur (BTF FCOB 720, ruban pixel classique 60 LED/m, ou personnalisé).
- Tube maison : 1 m = 20 pixels par défaut, bouton « = longueur × 20 px/m » pour recalculer après un changement de longueur.

## 2026-12-08 — v0.6 : matériel, alims, sans fil, zones, copies, courbes, effets

### Implantation
- ⧉ Copies en série (inspecteur) : en ligne (nombre, pas, direction), en grille (colonnes × rangées) ou en cercle (rayon, angle de départ, éléments tournés le long du cercle) ; noms numérotés, adresses proposées.
- ⛔ Zone interdite (mode implantation) : glisser un rectangle (passage public, sortie de secours…), double-clic pour la retirer. Un câble data qui la traverse est signalé.
- Ruban : tracé « courbe lissée » (passe par chaque point), en plus des segments droits.
- Vues Face et Côté : glisser un élément pour le déplacer (jardin / cour ou profondeur, et hauteur), aimanté à 5 cm.

### Patch, alimentations, matériel
- Astera sans fil (CRMX, sur batterie) : case dans l'inspecteur ; plus de câble ni d'alim pour ce tube, autonomie estimée selon l'intensité moyenne (1 h 45 à pleine puissance, 20 h au plus, fiches Astera).
- Alimentations nommées (+ Alimentation) et affectées élément par élément (inspecteur) : bilan par alim, alerte si elle est trop chargée avec la marge ; le reste est compté en alims de la fiche matériel.
- Matériel à sortir : câbles par type (combiné Astera, XLR tubes maison, data pixel) arrondis à 5, 10 ou 15 m avec 10 % de mou, PowerBox Astera, connecteurs XLR, contrôleurs, émetteur CRMX, alims, réinjections. Dans le panneau, le dossier PDF et en CSV (⬇ Exports).
- Contrôleurs prêts : ENTTEC OCTO MK2 (normal et overdrive), OCTO MK3, Advatek PixLite A4-S / E4-S Mk3 (sorties, pixels max RGB et RGBW, distance au 1er pixel). Pixels max RGBW pris en compte.
- Astera : pixels DMX du profil (1, 2, 4, 8, 16, 32 selon le tube) et canaux en plus (dimmer, strobe), avant ou après les pixels ; patch, exports et mire en tiennent compte (pixels groupés exportés au centre du groupe, dimmer à fond pendant la mire).

### Aperçu d'effets
- Vues Face, Côté et 3D : couleur unie, arc-en-ciel, chenillard par élément, vague jardin → cour, ordre des pixels, image ou vidéo projetée de face (fichier lu sur l'appareil, rien n'est envoyé), vitesse réglable.

## 2026-12-07 — démo et visite guidée

- Lien de démo : https://edrig.github.io/pixel-patchplot/?demo — une scène fictive de 12 × 8 m (6 Titan debout, 2 Hyperion au grill, anneau, panneau 8 × 8, ruban de 12 m en nez de scène), un contrôleur à 4 sorties, déjà patchée. Tout se modifie, rien n'est gardé, le vrai projet n'est jamais touché (stockage à part), rechargée neuve à chaque ouverture.
- Visite guidée : https://edrig.github.io/pixel-patchplot/?visite — 13 étapes sur la démo (vues, implantation, palette, inspecteur, ruban, custom, fond de plan, 3D, patch, exports, test) ; flèches du clavier, Échap pour fermer.
- Bouton « Aide » du rail et liens « démo · visite guidée » en bas de page.
- Le plan s'ouvre en montrant l'implantation (verrouillée : « ✎ Modifier l'implantation » pour éditer).

## 2026-12-07 — plan vide, sans Jack Jack

### Plus de plan d'exemple
- Le plan feu du Jack Jack est retiré : plus de grill, de murs, de prises ni de projecteurs de la salle, plus de données de patch du show, plus de fichiers MVR de la salle.
- Le site s'ouvre sur un plan vide vu de dessus (onglet « Dessus ») : règle en mètres et quadrillage de 1 m, masqués quand un fond de plan est posé.
- La palette ne propose plus que les tubes, le ruban et les éléments custom.
- Retirés aussi : les vues Déroulé, Patch complet et Matériel du plan feu, la fiche technique PDF du plan feu, le lien plateau, les groupes.
- La barre « Soirée » et l'onglet « Soirées » sont masqués pour l'instant. Le nom du groupe devient le nom du projet.

### Implantation en CSV
- ⬇ Exports → Exporter l'implantation (CSV) : un élément par ligne (identifiant, type, nom, univers, adresse, position, hauteur, rotation, pose, longueur, pixels, canaux par pixel, sens, réglages et tracé du ruban, LED et contour des éléments custom), séparateur « ; », coordonnées en mètres.
- ⬆ Importer une implantation (CSV) : remplace le plan après confirmation ; lignes de type inconnu ou sans coordonnées ignorées et comptées. Les identifiants sont gardés, donc les chaînes data suivent.
- Aussi dans « ⋯ Plus » en mode implantation.

## 2026-12-07 — v0.5 : test sur place

### 🧪 Test
- Mire élément par élément, dans l'ordre des chaînes : pixel 1 en rouge, le reste en blanc (RGBW : le blanc), pour vérifier le sens et les adresses ; ◀ ▶ (ou flèches du clavier), ⏵ Auto toutes les 2,5 s, l'élément testé est sélectionné sur le plan.
- Tout allumer, ■ Noir, intensité réglable.
- Adresse IP de chaque contrôleur (vide = broadcast Art-Net ou multicast sACN).
- Pont `tools/mire-bridge.py` à lancer sur le PC régie (Python 3, rien à installer) : il reçoit la mire de la page en local et l'envoie en Art-Net ou sACN, renvoie chaque univers toutes les secondes, n'accepte que cette page et n'envoie que sur le réseau local ; Ctrl+C = noir puis arrêt.

## 2026-12-07 — v0.4 : exports

### ⬇ Exports
- MadMapper (5.2 et plus) : CSV de fixtures, un « Generic - Pixel RGB » (ou RGBW) par pixel, nommé Élément/Pixel-n (groupe par élément), univers et adresses tels que patchés. Vue au choix (face, dessus, côté) et échelle en pixels du canevas par mètre.
- ENTTEC ELM : pixels en 3D (x, y = hauteur, z = profondeur, en mm), type de pixel, protocole, univers, canal.
- MADRIX 5 : liste de fixtures, une par pixel, positions sur la vue choisie.
- Feuille de patch (CSV) : un élément par ligne, chaîne, univers.adresse, pixels, canaux, watts, position et pose.
- 📄 Dossier patch et câblage : plan avec les chaînes, alertes, bilan, chaînes data, patch, contrôleurs ; à imprimer en PDF (A4 paysage).
- Les éléments non patchés sont signalés et laissés de côté.

## 2026-12-07 — v0.3 : patch et câblage

### 🔌 Patch & câblage
- Contrôleurs pixel (Art-Net ou sACN) posés sur le plan (📍 Placer, ou glisser en mode implantation) : nombre de sorties, pixels max par sortie, distance max jusqu'au 1er pixel, univers de départ, hauteur.
- ✚ Chaîner : pour chaque sortie, cliquer les éléments dans l'ordre du câblage (re-clic = retirer) ; ⌫ vide la chaîne.
- ⚡ Patcher : chaque sortie part sur un univers neuf ; un élément n'est jamais coupé entre deux univers, sauf s'il dépasse 512 canaux (coupé entre deux pixels, sur plusieurs univers).
- Alertes par sortie : trop de pixels, 1er pixel trop loin du contrôleur (relais de signal), RGB et RGBW mélangés, plus de 10 tubes Astera par PowerBox ; éléments pas encore câblés.
- Bilan : pixels, câble data (du contrôleur au 1er pixel, puis de la fin d'un élément au début du suivant, en 3D, +10 %), watts par sortie et au total, nombre d'alimentations avec la marge, réinjections des rubans (⚡ sur le plan).
- Fiche matériel du projet : puissance des alims, marge, W/m du ruban et des tubes maison, W par LED des éléments custom, longueur max sans réinjection.
- Chaînes dessinées sur le plan, en rouge quand une sortie a une alerte. Univers 10 à 128 avec leur couleur.
- Inspecteur : chaîne, univers et adresses de l'élément (sur plusieurs univers s'il le faut), watts.

## 2026-12-07 — v0.2 : tubes, ruban, custom, fond de plan et vues

### Vues Face, Côté et 3D
- Nouveaux onglets à côté de « Sol » : Face (depuis le public, jardin à gauche), Côté (depuis le jardin, lointain à gauche) et 3D.
- Chaque pixel est à sa vraie place en mètres, carreaux de 1 m, sol en trait plein ; en 3D le fond de plan sert de sol.
- 3D : glisser pour tourner, molette ou pincement pour zoomer, double-clic pour recadrer.
- Inspecteur : hauteur (centre du tube ou de l'élément, départ du ruban) et pose : couché / à plat, ou debout (tube vertical, pixel 1 en bas ; ruban et custom vus de face).
- Sur le plan sol, un tube debout s'affiche comme un rond, un élément debout comme un trait.


### Éléments custom
- ✦ Élément custom (mode implantation) : anneau, arc, rectangle (contour), étoile, panneau en grille, ou points importés en CSV (x ; y en cm, dans l'ordre du câblage).
- Panneau en grille : parcours ligne par ligne, en serpentin, en colonnes ou en serpentin de colonnes, et coin de départ au choix.
- Aperçu avant de poser (LED pleine = première LED), nombre de LED et de canaux.
- ★ Enregistrer dans la palette : le modèle se pose ensuite autant de fois que voulu, comme un projecteur ; 🗑 pour le retirer (les éléments déjà posés restent).
- Sur le plan : contour en pointillé, LED dans l'ordre du câblage avec le fil qui les relie, flèche sur la première. Inspecteur : canaux par pixel, ordre inversé.
- Les éléments custom et les rubans passent dans les liens de partage.

### Ruban LED en tracé libre
- 〰 Tracer un ruban (mode implantation) : un clic par point, aimanté à 5 cm ; double-clic ou Entrée pour terminer, Retour arrière pour retirer le dernier point, Échap pour annuler.
- Inspecteur : densité (LED/m), LED par pixel, coupe tous les N LED, canaux par pixel, coins (coupe + soudure ou ruban plié), sens des pixels.
- Calcul en direct : longueur tracée, LED gardées (arrondi au dernier point de coupe), pixels, canaux, reste à couper en mm, nombre de soudures aux coins, alerte au-delà d'un univers.
- Les points se déplacent en glissant les ronds blancs du ruban sélectionné ; double-clic sur un rond pour le retirer. Le ruban se déplace et tourne comme un tube.
- Un nouveau ruban reprend les réglages du dernier posé (même rouleau).

### Fond de plan importé
- 🗺 Fond de plan (à côté de « Mode implantation sol ») : importer un plan de salle en PDF (première page) ou en image.
- 📏 Mettre à l'échelle : cliquer les deux bouts d'une cote connue, donner sa longueur en mètres. ✥ Déplacer pour caler le fond, réglage de l'opacité.
- Avec un fond, le plan d'exemple du Jack Jack est masqué et un projet neuf part d'un plan vide ; « Retirer le fond » le fait revenir.
- Le fond est gardé sur l'appareil, par projet. Il ne part pas encore dans les liens de partage ni dans les projets ☁.

### Tubes LED pixel sur le plan
- Nouveaux éléments dans la palette : Astera Titan (1,035 m, 16 pixels), Helios (0,55 m, 8 pixels), Hyperion (2,031 m, 32 pixels) et tube LED maison.
- Chaque tube montre ses pixels, le premier en plein, et une flèche dans le sens de parcours.
- Inspecteur : longueur et nombre de pixels (réglables sur les tubes maison), canaux par pixel (RGB, RGBW, RGBAW), sens des pixels, nombre de canaux DMX.
- L'adresse libre proposée tient compte des pixels × canaux de chaque tube : deux tubes ne se chevauchent plus.

## 2026-12-05 — v0.1 : fork et nettoyage

### Nouveau projet : Pixel PatchPlot
- Copie de jack-jack-lighting-plot, avec tout son historique, pour en faire un outil de plan de tubes LED pixel.
- On garde : plan au sol et son éditeur, interface à panneaux, Oops, Ctrl+K, thème, soirées chiffrées, partage par lien et QR, fiche PDF, export MVR.
- Retirés : setlist, mode concert, player audio, écoute, Ableton ; page son ; formulaires groupes, fiches reçues, bibliothèque des groupes ; consignes lumière ; changements de plateau ; feuille de route en lien ; visite guidée et démo ; page Toï Toï ; accès régie par mot de passe (tout le monde peut éditer).
- Les données sont rangées à part de celles des autres sites edrig.github.io (stockage préfixé « pp: », cache hors ligne « pixelpatchplot- ») : rien ne se mélange avec le plan du Jack Jack.
- Freebox débranchée par défaut (`config.js` vide) : à renseigner quand le stockage des projets aura sa propre adresse.
- Le grill et le sol du Jack Jack restent comme plan d'exemple, en attendant le fond de plan importé (v0.2).

---

Historique de jack-jack-lighting-plot avant le fork :

## 2026-12-05

### Mode concert : rejoindre sans tout remettre au début
- Un appareil qui ouvre le mode concert (ou le rouvre) n'envoie plus « morceau 1 » aux autres : il reprend l'état des appareils déjà en concert au lieu de les remettre au début.
- Le mode concert reprend où on en était sur l'appareil (morceau et chrono), même après l'avoir fermé ou rechargé la page, pendant 6 h.

### Formulaire de soirée : nom de la soirée
- Le lien du formulaire de soirée porte le nom de la soirée (« Oktobeourfest 3 ») : il s'affiche en tête du formulaire et dans le titre de l'onglet.
- « Copier le message et le lien » et « Partager… » envoient aussi un texte qui dit quelle soirée, quelle date et quels groupes : l'aperçu du lien dans les messageries, lui, reste le même pour toutes les soirées.

### 2026-12-04

### Setlist : demandes de lumière mieux lues
- Import d'une fiche : les demandes par morceau écrites dans les notes (« Lindalë : lumière Bleu ») sont rangées sur le bon morceau de la setlist (couleurs, effets, BPM). Cas de la fiche de Diaemus.
- 📥 Fiches reçues ▸ Ouvrir la fiche : en plus du résumé, la fiche est affichée telle que le groupe l'a remplie, mot pour mot (notes, setlist, consignes, input list, backline, électricité, placement, contact).
- Les couleurs et effets écrits autrement qu'après un « - » sont reconnus : « Titre — rouge », « Titre : rouge, noir », « Titre (rouge) ». Avant, ils restaient collés au titre et la couleur était perdue.

### Mode concert : synchro des morceaux
- Le passage au morceau suivant / précédent est envoyé aux autres appareils même avant « Top départ ».
- Un appareil en « Mener seulement » signale quand il ignore un changement de morceau venu d'ailleurs ; un appareil en « Suivre seulement » signale que ses changements ne partent pas.

### Synchro en direct : on voit pourquoi elle ne marche pas
- Une soirée ☁ ouverte sur un appareil qui n'est pas en direct affiche « ○ pas en direct » dans la barre de soirée, avec la raison (clé Freebox à saisir, mot de passe de la soirée à redonner, accès régie). Un clic ouvre ☁ Soirées pour régler ça.

### Fiche technique → setlist
- Setlist ▸ 📋 Coller une setlist ▸ « 📎 Fiche PDF ou photo » : la setlist est cherchée dans la fiche du groupe (partie « Setlist », ou lignes numérotées avec durée) ; l'input list, les contacts, etc. sont laissés de côté. On relit, puis on ajoute.
- Page son ▸ Importer une fiche : si la fiche contient une setlist, un bouton « 🎵 N morceaux trouvés : les mettre dans la setlist » ouvre la setlist du groupe avec les titres à vérifier.
- Conduite lumière en tableau (une ligne par morceau : titre | couleurs | ambiance, transitions écrites entre les lignes) : lue d'après la place des mots sur la page. Couleurs → ambiance, « Strobe » → effet, transition → « puis » (parlé si on parle, sinon enchaîné) avec le texte gardé dans les notes.
- Coller une setlist ▸ 📎 : les boutons Ajouter / Remplacer attendent la fin de la lecture, et un échec de lecture s'affiche en clair au lieu de « Rien de reconnu ». Le lecteur de fiche suit la version du site (plus de vieille copie en cache).
- La fiche peut aussi être glissée sur la fenêtre ou collée (Ctrl+V) dans la zone de texte, et le bouton 📎 existe aussi dans « Coller une setlist » du panneau de la page lumière.
- OCR page par page : une page en image dans un PDF par ailleurs en texte (setlist scannée ou collée en image) est maintenant lue. Avant, l'OCR ne se lançait que si tout le PDF était une image.

### Sécurité : QR code du dossier imprimé
- Le QR code du dossier PDF est périmé le lendemain de la soirée à 14 h (sans date de soirée : 2 jours après l'impression). Scanné après, le site affiche « Ce QR code est périmé » et ne charge rien. La date limite est écrite sous le QR.
- Ce QR ne contient plus le wifi ni les contacts privés ; seuls restent les contacts publics de la salle.
- Limite : le plan reste lisible par quelqu'un qui décoderait le lien à la main ; la date limite empêche l'ouverture normale.

### Nom plus clair
- Le bouton « Route » de la barre s'appelle maintenant « Déroulé ».

### Pannes synchronisées, frise compacte
- 🔧 Les pannes passent d'un appareil à l'autre avec la soirée en direct (Freebox). Une panne marquée « Réparé » sur un appareil disparaît aussi sur les autres.
- Téléphone, tablette et téléphone couché : la frise des groupes tient sur une seule ligne qui défile (environ 55 px de haut au lieu de 200 à 300) ; « Changement » devient ⇄.

### Feuille de route : lien pour les groupes, checklist, pannes
- 🔗 Lien pour chaque groupe (ou toute la soirée) : une page en lecture seule, lisible sur téléphone, avec « Vos horaires » (arrivée, balance, concert), le déroulé, le bloc Pratique et les contacts régie / accueil. Jamais les contacts des groupes ; le wifi seulement si tu coches. QR code et bouton Copier. Rien n'est stocké en ligne : tout est dans le lien.
- Checklist montage / démontage : liste par salle (modifiable), cases cochées par soirée, « Tout décocher » pour la suivante.
- 🔧 Carnet de pannes : touche un projecteur sur le plan, note la panne. Pastille rouge sur le plan, liste dans la feuille de route et dans le PDF, bouton « Réparé ».
- Sommaire en haut de la feuille de route pour sauter à la partie voulue.

### Interface plus simple
- Téléphone : la barre du bas garde l'essentiel ; Matériel, Groupes, Thème, Régie et Aide passent dans « ⋯ Plus » (avant, les derniers boutons sortaient de l'écran).
- Setlist : Imprimer, Console, CSV et Vider rangés dans « ⋯ Plus » ; il reste + Morceau, Coller une setlist et Annuler.

### Setlist : 👂 écoute
- Nouveau bouton 👂 en mode concert : la page écoute une entrée audio (sortie de console sur une carte son, ou micro de l'ordi) et repère le début d'un morceau après un creux ou des applaudissements.
- Au choix : passer au morceau suivant après 3 s (annulable), proposer seulement, ou passer tout de suite. Le début du chrono du morceau est calé sur la vraie reprise.
- Une reprise trop tôt dans le morceau (break, arrêt) est ignorée : il faut avoir joué au moins la moitié de la durée prévue.
- Calibrage en 10 s pendant une balance, vumètre et réglages (creux, sensibilité aux applaudissements). Le son n'est pas enregistré.
- Pas d'écoute si un fichier audio ou Ableton Live joue déjà : ils donnent le vrai début.

- Bloc « Pratique » : adresse, accès / déchargement, stationnement, repas, loges, wifi, notes. Il s'affiche dans le PDF, colonne de droite. Au Toï Toï, « Loge au rez-de-chaussée, derrière la scène » est pré-rempli.
- Heure d'arrivée par groupe (menu ⋯ du groupe, à côté de Balance et Set) : elle apparaît dans le déroulé du PDF et suit « Décaler la soirée ».
- Les lignes sans heure sont surlignées en orange dans l'éditeur.
- Sur téléphone, le tableau des horaires passe sur deux lignes par horaire : on lit enfin le « Quoi ».
- La date se remplit depuis celle de la soirée.
- PDF : les contacts des groupes sont repris de leur fiche quand ils manquent ; plus de lignes « (à compléter) ».
- PDF : électricité en un seul tableau par zone (besoins notés + puissance calculée depuis les implantations).

### Oops
- L'historique est gardé 7 jours sur l'appareil, même après fermeture de l'onglet (12 retours au plus, sans gêner l'enregistrement des données).

### Ctrl+F
- En soirée en direct, Ctrl+F attend la fin de l'enregistrement et confirme « enregistrée » (ou affiche l'erreur).

### Dossier de soirée (PDF)
- Une page par groupe : nom du groupe en grand, plan du plateau agrandi à gauche, input list et retours à droite, consignes, notes et setlist en bas.
- Plan du plateau de chaque groupe : musiciens, instruments, pratos et retours. Les projecteurs n'y sont que si le groupe vient avec son lighteux.
- Setlist longue : sur une page à part, juste après celle du groupe.
- « Lumière : régie Toï Toï » (ou Jack Jack) au lieu de « régie maison ».
- Depuis la page son, le dossier reprend aussi les consignes et la setlist du groupe.
- Plan du plateau toujours rempli : il reprend le plateau son du groupe (batterie, amplis, musiciens, micros, retours), même si rien n'est posé sur le plan lumière et même si le fantôme 👻 plateau son est décoché.
- Feuille de route refaite façon « day sheet » de tournée : date en toutes lettres et groupes en tête, puis un seul déroulé dans l'ordre de l'heure (après minuit compris). Il mêle les horaires de la feuille de route, les balances, les sets numérotés avec leur heure de fin et les changements de plateau. Contacts et électricité sont à droite. Les lignes sans heure (déchargement, installation…) sont regroupées dans « Horaire à caler ». Les fins tardives sont permises : un set après l'heure de « fin des concerts » n'est pas signalé comme une erreur.

### Plan
- Implantation sol et plateau son verrouillés par défaut : la palette (projecteurs, musicien, prato, aimant, lier) n'apparaît qu'avec « ✎ Modifier l'implantation ». Le choix est retenu pour chaque page.
- Oops couvre toutes les données de la soirée : plan, son, setlist et consignes, horaires, focus, feuille de route. Revenir à un point s'ajoute lui-même à l'historique.
- Plus de page « Consignes » sur le plan lumière : consignes, notes et setlist se font dans la Setlist.
- Changements de plateau : les musiciens n'y apparaissent plus, seulement le matériel et le son.

### Menus
- Setlist : 💡 Lumière / 🎚 Son en haut du menu. Pages Toï Toï : bascule Lumière ↔ Son en bas du menu principal.

### Démo
- Musiciens, instruments, micros et retours replacés sur scène pour les 4 groupes (plus rien dans le public).
- La visite guidée déverrouille le plan quand elle montre les outils de modification.

### Ableton Live
- Script PlanFeu en zip, avec tuto d'installation : [tools/live-remote](tools/live-remote/README.md). Lien de téléchargement aussi dans 🎵 Audio / Ableton.

### Freebox
- Copie de secours GitHub des soirées : à chaque enregistrement à la main, et au plus toutes les 10 min pour l'enregistrement automatique.

### 2026-12-03

### Soirée en direct et accès invités (Freebox)
- Enregistrement automatique sur la Freebox environ 2 s après chaque modif ; les autres appareils ouverts sur la soirée la reçoivent tout de suite. Indicateur « ● en direct ».
- Fusion fine des modifs faites en même temps sur plusieurs appareils (par projecteur, par groupe, par champ) ; une mise à jour reçue attend que tu aies fini de taper.
- Accès invités temporaires par QR code : nom, durée (6 h à 7 jours), droits lumière et son (modifier, lire, aucun). Retrait immédiat ; à l'expiration, la soirée est effacée de l'appareil de l'invité.
- Lumière et son chiffrés séparément sur la Freebox : le serveur n'envoie à un invité que ce qu'il peut voir et refuse ce qu'il ne peut pas modifier. Anciennes soirées converties à leur première ouverture par la régie.
- Ctrl+F enregistre la soirée ouverte.

### Mode concert
- Widget toujours au premier plan (Chrome / Edge, Mac et Windows), puis widget détaché : fenêtre à part qui continue quand tu changes de page, 📌 premier plan, « Reprendre ici ».
- Fade out du lecteur : bouton minuté (2 à 15 s, touche F) et fade programmé par morceau ; marche aussi sur iPhone / iPad.
- 🍹 Punch : « On boit un punch ? » à tout le monde, avec une notification arc-en-ciel.
- Changer de vue son ↔ lumière ne relance plus le concert.

### Setlist
- Modifications partagées en direct entre les appareils du salon de synchro (titres, consignes, repères, fades).
- L'état de Live (piste, lecture, position, forme d'onde) s'affiche sur les autres appareils synchronisés.
- Le tchat accepte P, Espace et les flèches.
- Liaison directe avec Ableton Live (script PlanFeu) : numéro du morceau, position exacte même avec Warp, lecture / arrêt, forme d'onde (WAV, AIFF, MP3), clic sur la forme d'onde pour se déplacer dans Live.
- Bloc consignes EN COURS / SUIVANTE avec compte à rebours, STANDBY à 10 s, GO à 3 s.

### Son
- 🧩 Patch soirée : une même source garde sa ligne d'un groupe à l'autre, les nouvelles prennent des entrées libres ; un maximum de lignes reste branché entre les groupes.
- Cases 🎛 Lighteux et 🎚 Sondier par groupe ; 🖨 PDF du patch son pour le sondier. Le formulaire demande aux groupes s'ils viennent avec leur technicien.
- Lecture des vraies fiches techniques : PATCH OUT en retours, DI et sortie ligne XLR, 48 V des statiques, texte illisible ignoré.
- Toï Toï : 3 SM57 (SM58 sans grille en remplacement), 3 multis analogiques 8 voies.

### Soirées et fiches
- Passer de la lumière au son sans redemander le mot de passe ; fichier de soirée chiffré à garder sur l'appareil ; copie locale hors ligne ; suppression d'une soirée.
- Fiche reçue : choix partie par partie (garder, prendre, fusionner), retour à ma version possible.
- Recherche : sélection par ID façon console (101 thru 108, + et -) et combinée par nom (mac 250 & hd120).
- Démo Toï Toï complète ; affichage revu pour téléphone et tablette, en portrait et en paysage.

### 2026-12-02
- Stockage régie sur la Freebox : soirées chiffrées, fiches et documents envoyés par les groupes (📥), notification ntfy à chaque fiche, stack Portainer.
- Interface : rail des vues, frise de soirée, panneau Inspecteur / Oops / Calques, recherche Ctrl+K, lien plateau en lecture seule.
- Recherche : groupings et familles grandMA3 ; un projecteur trouvé s'affiche sélectionné sur son plan.
- Accès régie « Toï Toï seulement » ; chaque salle ne voit que ses soirées.
- Sécurité : audit (échappements, validation des liens et fiches, mots de passe en session seulement, serveur Freebox durci, CSP partout).

### 2026-12-01
- Soirées : import de fiche, bibliothèque de groupes, formulaire groupe, conflits, mode concert, export console.
- Accès régie : sans mot de passe, seulement le plan de base, les groupings et le patch.
- Soirée vierge (🆕 Nouvelle), onglet Sol qui ouvre directement l'implantation du groupe.

### 2026-11-30
- Toï Toï : page plateau son séparée (input list, retours, stock, multis, stage boxes) ; changements de plateau (lignes laissées branchées, pré-câblées ou pré-installées).
- Soirée multi-groupes, feuille de route, éléments permanents 📌.
- Lumière : consignes et setlist par groupe, palette au doigt, adresse DMX libre proposée ; mode concert.
- Lien partageable de l'implantation, QR code, fiche technique PDF, focus éditable, mode hors ligne.
- Éditeur du grill, CSV patch + focus, export MVR grandMA3 (décor 3D de la salle), groupings console.

### 2026-09
- Première version du plan de feux interactif du Jack Jack.

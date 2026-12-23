# Pixel PatchPlot

Nouveautés : voir le [changelog](CHANGELOG.md).

Plan d'implantation de tubes LED pixel (Astera, tubes maison, ruban, éléments custom) : on pose les tubes, on voit chaque pixel, on calcule le patch Art-Net / sACN et le câblage, puis on sort un dossier et un fichier pour le logiciel de mapping (MadMapper en premier).

Site statique, hébergé sur GitHub Pages, installable sur téléphone et utilisable sans réseau : <https://edrig.github.io/pixel-patchplot/>

- Démo (projet fictif, rien n'est gardé) : <https://edrig.github.io/pixel-patchplot/?demo>
- Visite guidée : <https://edrig.github.io/pixel-patchplot/?visite>

Tiré de [jack-jack-lighting-plot](https://github.com/Edrig/jack-jack-lighting-plot), lui-même fork de [DaveHomeAssist/lansdowne-lighting-plot](https://github.com/DaveHomeAssist/lansdowne-lighting-plot).

## Où on en est

| Version | Contenu | État |
|---|---|---|
| v0.1 | Fork et nettoyage : retrait de la setlist, du son et des groupes ; on garde le plan au sol et l'interface | Fait |
| v0.2 | Tubes, ruban en tracé libre, éléments custom, pixels numérotés, fond de plan à l'échelle, vues dessus / face / côté / 3D | Fait |
| v0.3 | Patch automatique, contraintes de câblage par chaîne, réinjections, bilan d'alimentation | Fait |
| v0.4 | Exports : MadMapper, ELM, MADRIX, feuille de patch, dossier PDF patch et câblage (MVR des tubes : plus tard) | Fait |
| v0.5 | Pont Python Art-Net / sACN : mire tube par tube pour vérifier le sens et les adresses | Fait |
| v0.6 | Matériel à sortir, alims affectées, Astera sans fil, zones interdites, copies en série, courbes, aperçu d'effets, contrôleurs et profils Astera | Fait |
| v0.7 | Export MVR (Capture, grandMA3) avec GDTF générés ; ménage du code hérité du plan feu | Fait |

Le site s'ouvre sur un plan vide (règle et quadrillage de 1 m) ; on importe un fond de plan ou on pose directement les éléments. L'implantation s'exporte et se réimporte en CSV (⬇ Exports).

## Fonctions gardées du plan feu

- Éditeur de plan au sol : palette, glisser, tourner (R / Maj+R), copier-coller, annuler (Ctrl+Z / Ctrl+Y), verrou, inspecteur.
- Interface à panneaux : rail des vues, onglets Inspecteur / Oops / Calques, recherche Ctrl+K, thème clair / sombre.
- Projet gardé sur l'appareil, partage par lien et QR, import / export CSV.
- Exports : PNG, fiche PDF, CSV.

## Données et sécurité

- Le site partage l'origine `edrig.github.io` avec les autres sites du compte : toutes les clés du stockage local sont préfixées `pp:` et le cache hors ligne s'appelle `pixelpatchplot-…`, pour ne rien lire ni écraser chez eux.
- Liens `#impl=` : le plan y est compressé, pas chiffré.

## Développement

| Fichier | Rôle |
|---|---|
| `index.html` | Page du plan (données des projecteurs dans le tableau `F`) |
| `extras.js` | Fonctions communes : projets, implantation, exports, sécurité des imports… |
| `ui.js`, `ui.css` | Interface à panneaux |
| `sw.js` | Service worker (hors ligne) |
| `elec.js` | Calculs électriques : chute de tension, images/s, longueur data, fusibles, charge des alims, masse commune |
| `alims-lib.js` | Modèles d'alims Mean Well, répartiteurs à fusibles, tension des éléments |
| `synoptique.js` | Schéma synoptique de câblage (PNG, PDF) |
| `devis.js` | Devis chiffré (achat / location, main-d'œuvre, TVA, acompte) |
| `feuilles.js` | Menu 🧰 Outils : contrôle, phases, réseau, étiquettes |
| `mvr.js` | Export MVR : un tube = une fixture (GDTF généré, un pixel = une cellule), ruban et custom = une fixture par pixel rangée par élément |
| `vendor/pdfjs/` | pdf.js (fond de plan) |
| `fond.js`, `ruban.js`, `custom.js`, `outils.js`, `vues.js`, `patch.js`, `exports.js`, `mire.js` | Fond de plan, ruban, éléments custom, vues face / côté / 3D, patch et câblage, exports, test sur place |
| `tools/mire-bridge.py` | Pont de test Art-Net / sACN à lancer sur le PC régie : `python3 tools/mire-bridge.py` |

Mise en ligne d'une modification :

```sh
V=$(date +%y%m%d%H%M); sed -i -E "s#\.(js|css)\?v=[0-9]+#.\1?v=$V#g" index.html
# puis incrémenter la version du cache dans sw.js (pixelpatchplot-vN), commit et push
```

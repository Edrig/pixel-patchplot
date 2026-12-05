# AGENTS.md — consignes pour les agents qui travaillent sur ce dépôt

Site statique (GitHub Pages, dépôt **public**) : **Pixel PatchPlot**, plan d'implantation de tubes LED pixel (patch, câblage, export vers le logiciel de mapping). Tiré de jack-jack-lighting-plot. Pas de framework, pas de build. Voir `README.md` pour les fonctions et la feuille de route des versions.

## Langue et ton

- Interface, messages, commentaires et commits **en français**, vocabulaire de régie (jardin / cour, lointain / face, perche, gradué, patch, univers…).
- Le propriétaire est régisseur lumière : réponses courtes, concrètes, sans jargon de développeur.

## Commits

- Identité : `git -c user.name="Gaetan Noel" -c user.email="Edrig@users.noreply.github.com" commit …`
- **Aucune mention d'IA** dans les commits : pas de `Co-Authored-By`, pas de lien de session.
- Message court en français : `Zone : ce qui change`.
- Toujours `git pull --rebase` avant `git push`.

## Mise en ligne d'une modification

1. Changer le numéro de version des scripts (cache des navigateurs) :
   `V=$(date +%y%m%d%H%M); sed -i -E "s#\.(js|css)\?v=[0-9]+#.\1?v=$V#g" index.html`
2. Incrémenter la version du cache dans `sw.js` (`pixelpatchplot-vN`). Ajouter dans `CORE` tout nouveau fichier nécessaire hors ligne. Ne jamais supprimer un cache qui ne commence pas par `pixelpatchplot-` (même origine que les autres sites edrig.github.io).
3. Tester avant de pousser (voir plus bas).
4. Mettre à jour `CHANGELOG.md` : une ligne par changement visible, sous la date du jour (la plus récente en haut), en français simple.

## Architecture

- `index.html` : page autonome avec ses données (tableau `F`) et des fonctions globales (`show`, `plDraw`, `plSave`, `plLoad`, `plInspector`, `sym`…). Un petit script en tête préfixe toutes les clés de `localStorage` par `pp:` : ne pas le retirer.
- `extras.js` : tout le commun, dans une IIFE en `'use strict'`, organisé en sections numérotées (`/* ════════ N. TITRE ════════ */`). On étend les pages en **enveloppant** les fonctions globales (`var _x = plDraw; plDraw = function(){ … _x.apply(this, arguments) … }`).
  - En mode strict, une déclaration de fonction dans un bloc `if` n'est visible que dans ce bloc.
  - Attention aux noms de variables d'enveloppe déjà utilisés (les `var` sont partagées dans toute l'IIFE) : une collision crée une récursion infinie.
- `ui.js` + `ui.css` : interface à panneaux (rail des vues, frise de soirée, onglets Inspecteur / Oops / Calques, pop-ups, recherche Ctrl+K). Ne fait que déplacer et habiller les éléments existants ; les données passent par `window.XUI` (fin d'`extras.js`). `?classic` dans l'adresse = ancienne interface.
- `config.js` (adresse Freebox, vide par défaut).
- Coordonnées du plan d'exemple (Jack Jack) : points du plan A3, centre x = 595, perche P1 y = 113, 81 pt = 1 m. Haut du plan = lointain, jardin à gauche.
- Éléments de décor du plan (musiciens `mus`, pratos `prato`) : `deco: true`, sans DMX, exclus des comptes, du CSV, du MVR et des adresses.

## Sécurité (dépôt et site publics)

- **Tout texte venu de l'extérieur** (liens `#impl=`, `#r=`, fiches, formulaire, Freebox, tchat) est hostile :
  - insertion en HTML uniquement via `esc()` (ou `e()` dans `consignes.js`), sinon `textContent` ;
  - nombres forcés (`+x || 0`), identifiants limités à `[A-Za-z0-9_-]` ;
  - les données importées passent par `cleanShare()` / `cleanDeep()` dans `extras.js`.
- Ne pas affaiblir la CSP des pages. Ajouter une origine seulement si nécessaire, avec l'hôte exact (pas de joker).
- **Jamais dans le dépôt** :
  - mots de passe, clé régie Freebox, jeton GitHub ;
  - numéros de téléphone personnels (en particulier celui du responsable du Jack Jack) et contacts privés des groupes ;
  - soirées réelles en clair (liens `#impl=` compris).
- Soirées ☁ : toujours chiffrées (`seal()`, AES-GCM + PBKDF2), mot de passe de 12 caractères minimum, gardé seulement en `sessionStorage`.
- `freebox/regie_store.py` : garder les contrôles (clé en temps constant, routes et noms de fichiers stricts, quotas, délais, versions). Ne jamais publier de fichier `__pycache__`.

## Tests

- Serveur local : `python3 -m http.server 8765` depuis la racine du dépôt.
- Tests navigateur avec Playwright (Chromium).
- Vérifier : aucune erreur de page, aucune violation CSP, le comportement demandé, et l'affichage sur PC, téléphone et tablette, en portrait et en paysage.
- Captures d'écran et scripts de test **hors du dépôt**.

## Données

- Plans et patch : voir « Sources des plans » dans `README.md`. Ne pas modifier un patch ou une position sans source (plan, show console ou consigne du propriétaire).

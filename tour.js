/* Visite guidée (?visite) sur le projet de démo, bandeau de démo (?demo), bouton « Aide » du rail.
   Le plan s'ouvre toujours en montrant l'implantation (verrouillée : « ✎ Modifier l'implantation » pour éditer). */
(function(){
  'use strict';
  function $(s){ return document.querySelector(s); }
  function el(tag, attrs, parent, text){ var n = document.createElement(tag); for (var k in attrs || {}) n.setAttribute(k, attrs[k]); if (text != null) n.textContent = text; if (parent) parent.appendChild(n); return n; }
  var BASE = location.pathname.replace(/[^\/]*$/, '');
  function closePanels(){ ['#ppPan', '#exPan', '#miPan', '#cuPan', '#fdPan'].forEach(function(s){ var p = $(s); if (p) p.remove(); }); [window.PP_DEVIS, window.OUTILS_PP, window.PP_SYNO].forEach(function(m){ try { if (m && m.close) m.close(); } catch(e){} }); }
  function showSol(){ if (typeof show === 'function') show('sol'); if (window.PL && !PL.on && typeof plSet === 'function') plSet(true, true); }

  /* ── au chargement : implantation visible ; démo : patch calculé ── */
  window.addEventListener('load', function(){ setTimeout(function(){
    if (window.PP_DEMO && window.PL && !PL.items.length && typeof plLoad === 'function') plLoad();
    if (window.PP_DEMO && window.PATCH){ try { PATCH.compute(true); plSave(); } catch(e){} }
    if (window.PL && !PL.on && typeof plSet === 'function' && !document.getElementById('plot-sol').hasAttribute('hidden')) plSet(true, true);
    else if (window.PL && PL.on && typeof plDraw === 'function') plDraw();
    if (/[?&]visite\b/.test(location.search)) start(); }, 120); });

  /* ── bandeau de démo ── */
  var st = document.createElement('style');
  st.textContent = '#ppDemo{position:sticky;top:0;z-index:6500;background:#1C1A2B;color:#EDE9FF;font:12px/1.4 system-ui,sans-serif;padding:7px 12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-bottom:2px solid #C9A227}#ppDemo a,#ppDemo button{color:#1C1408;background:#C9A227;border:0;border-radius:4px;padding:4px 9px;font:12px system-ui,sans-serif;cursor:pointer;text-decoration:none}#ppDemo a.q{background:transparent;color:#EDE9FF;border:1px solid #5D597F}'
    + '#tourBox{position:fixed;z-index:9000;width:min(340px,calc(100vw - 24px));background:#1C1A2B;color:#EDE9FF;border:1px solid #C9A227;border-radius:10px;padding:12px 14px;font:13px/1.45 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35)}#tourBox h4{font:600 14px system-ui,sans-serif;margin:0 0 6px;color:#F4D06F}#tourBox p{margin:0 0 10px}#tourBox .r{display:flex;gap:6px;align-items:center;justify-content:space-between}#tourBox button{font:12px system-ui,sans-serif;padding:5px 10px;border-radius:5px;border:1px solid #5D597F;background:#2A2740;color:#EDE9FF;cursor:pointer}#tourBox button.go{background:#C9A227;color:#1C1408;border-color:#C9A227}#tourBox small{color:#B9B3D9}'
    + '.tour-hl{outline:3px solid #C9A227!important;outline-offset:3px;border-radius:6px;box-shadow:0 0 0 9999px rgba(20,16,30,.28)!important;position:relative;z-index:8500}';
  document.head.appendChild(st);
  if (window.PP_DEMO){ var bar = el('div', { id: 'ppDemo', role: 'note' }); document.body.insertBefore(bar, document.body.firstChild);
    el('span', null, bar, '🎬 Démo : projet fictif. Tu peux tout essayer, rien n\'est gardé et ton vrai projet n\'est pas touché.');
    var v = el('button', { type: 'button' }, bar, '▶ Visite guidée'); v.onclick = start;
    el('a', { href: BASE, 'class': 'q' }, bar, 'Quitter la démo'); }

  /* ── bouton « Aide » (rail) : visite guidée, sur la démo ── */
  var hb = el('button', { type: 'button', id: 'tourBtn', hidden: '' }, document.body, 'Visite guidée');
  hb.onclick = function(){ if (window.PP_DEMO) start(); else location.href = BASE + '?visite'; };

  /* ── étapes ── */
  var STEPS = [
    { t: 'Bienvenue dans Pixel PatchPlot', h: 'En deux minutes : poser des tubes LED sur un plan, voir chaque pixel, patcher, câbler et sortir les fichiers pour MadMapper, Capture ou la grandMA3. La démo est une scène de 12 × 8 m.' },
    { s: '#plan', t: 'Les vues', h: 'Dessus pour placer les éléments, Face et Côté pour les hauteurs, 3D pour tourner autour de l\'installation.', pre: function(){ closePanels(); showSol(); } },
    { s: '#plToggle', t: 'Modifier l\'implantation', h: 'L\'implantation s\'affiche verrouillée. « ✎ Modifier l\'implantation » ouvre la palette et les outils ; « ✓ Terminer » la reverrouille.', pre: function(){ showSol(); if (window.PL_LOCK) PL_LOCK(true); } },
    { s: '.lp-pal', t: 'La palette', h: 'Astera Titan, Helios, Hyperion, tube maison, ruban, et tes éléments custom enregistrés. Un clic sur un modèle, puis un clic sur le plan pour le poser.', pre: function(){ showSol(); if (window.PL_LOCK) PL_LOCK(false); } },
    { s: '#inspector', alt: '.sh-side', t: 'L\'inspecteur', h: 'Ici le Titan 1 : hauteur, pose (debout ou couché), sens des pixels, canaux par pixel, et son patch une fois chaîné. Sur le plan, la flèche montre le sens et le pixel plein est le premier.',
      pre: function(){ showSol(); if (window.PL_LOCK) PL_LOCK(false); var i = PL.items.findIndex(function(it){ return it.uid === 'demo-t1'; }); if (i >= 0){ PL.sel = i; PL.msel = []; plDraw(); } } },
    { s: '#rbBtn', t: 'Ruban en tracé libre', h: 'Un clic par point, aimanté à 5 cm. Le calcul donne les LED gardées aux points de coupe, le reste à couper, les soudures aux coins et les réinjections.', pre: function(){ showSol(); if (window.PL_LOCK) PL_LOCK(false); } },
    { s: '#cuBtn', t: 'Éléments custom', h: 'Anneau, arc, rectangle, étoile, panneau en grille (en serpentin…), ou points importés. Enregistrés dans la palette, ils se posent comme un tube.', pre: function(){ showSol(); if (window.PL_LOCK) PL_LOCK(false); } },
    { s: '#fdBtn', t: 'Fond de plan', h: 'Importe le plan de la salle (PDF ou image) et mets-le à l\'échelle en cliquant les deux bouts d\'une cote connue.' },
    { s: '#plot-vue', t: 'Vue 3D', h: 'Chaque pixel à sa vraie place : glisser pour tourner, molette ou pincement pour zoomer vers la souris, Maj + glisser pour déplacer, double-clic pour recadrer. Un clic sur un pixel ouvre l\'élément dans l\'inspecteur.', pre: function(){ closePanels(); if (window.VUES) VUES.open('3d'); } },
    { s: '#ppPan', t: 'Patch et câblage', h: 'Un contrôleur, ses sorties, les éléments chaînés dans l\'ordre. ⚡ Patcher calcule univers et adresses ; les alertes et le bilan (câble, watts, alims) suivent. Tes contrôleurs comptent à partir de l\'univers 0 ? Coche « Univers à partir de 0 ».', pre: function(){ showSol(); closePanels(); if (window.PATCH) PATCH.panel(); } },
    { s: '#exPan', t: 'Exports', h: 'MVR grandMA3, ou Capture / MagicQ sans groupes (positions 3D, adresses et GDTF des tubes), MadMapper, ENTTEC ELM, MADRIX, feuille de patch, dossier PDF, schéma synoptique de câblage, et l\'implantation en CSV à réimporter.', pre: function(){ closePanels(); if (window.EXPORTS) EXPORTS.panel(); } },
    { s: '#otBtn', t: 'Outils', h: 'Contrôle de l\'installation (non câblé, canaux en double, surcharges, pannes), répartition sur les phases, feuille réseau avec les IP, étiquettes à imprimer (Avery, Brother, Dymo) pour tubes, contrôleurs, alims et câbles.', pre: function(){ closePanels(); showSol(); } },
    { s: '#dvBtn', t: 'Devis', h: 'La liste du matériel chiffrée : achat ou location à la journée, main-d\'œuvre, transport, marge, remise, TVA, acompte. Les prix restent sur ton appareil pour le devis suivant. Export PDF et CSV.', pre: function(){ closePanels(); showSol(); } },
    { s: '#miBtn', t: 'Test sur place', h: 'Avec le petit pont Python sur le PC régie : mire élément par élément, pixel 1 en rouge, pour vérifier sens et adresses.', pre: function(){ closePanels(); showSol(); } },
    { t: 'À toi de jouer', h: 'Dans la démo, rien n\'est gardé. « Quitter la démo » ramène à ton projet, vide au départ : pose un fond de plan, puis tes tubes.', pre: function(){ closePanels(); showSol(); if (window.PL_LOCK) PL_LOCK(true); } }
  ];
  var K = -1, BOX = null;
  function hl(on){ document.querySelectorAll('.tour-hl').forEach(function(n){ n.classList.remove('tour-hl'); }); return on; }
  function target(s){ var S = STEPS[K]; var n = S.s ? $(S.s) : null; if ((!n || !n.offsetParent) && S.alt) n = $(S.alt); return n && n.getClientRects().length ? n : null; }
  function place(n){ var b = BOX, w = b.offsetWidth, h = b.offsetHeight, vw = innerWidth, vh = innerHeight;
    if (!n){ b.style.left = Math.max(12, (vw - w) / 2) + 'px'; b.style.top = Math.max(12, (vh - h) / 2) + 'px'; return; }
    var r = n.getBoundingClientRect(), x = r.left, y = r.bottom + 12;
    if (y + h > vh - 12) y = r.top - h - 12; if (y < 12) y = Math.min(vh - h - 12, Math.max(12, r.top + 12));
    if (r.width > vw * 0.6 && r.height > vh * 0.5){ y = vh - h - 16; }   // grande zone (plan, 3D) : bulle en bas
    x = Math.min(vw - w - 12, Math.max(12, x)); b.style.left = x + 'px'; b.style.top = y + 'px'; }
  function go(k){ if (k < 0 || k >= STEPS.length){ stop(); return; } K = k; var S = STEPS[k];
    try { if (S.pre) S.pre(); } catch(e){}
    setTimeout(function(){ hl(); var n = target(); if (n){ n.scrollIntoView({ block: 'center', behavior: 'smooth' }); n.classList.add('tour-hl'); }
      BOX.innerHTML = ''; el('h4', null, BOX, S.t); el('p', null, BOX, S.h);
      var r = el('div', { 'class': 'r' }, BOX); el('small', null, r, (k + 1) + ' / ' + STEPS.length);
      var g = el('div', null, r); g.style.cssText = 'display:flex;gap:6px';
      if (k > 0){ var p = el('button', { type: 'button' }, g, '◀'); p.onclick = function(){ go(K - 1); }; }
      var x = el('button', { type: 'button' }, g, 'Fermer'); x.onclick = stop;
      var nx = el('button', { type: 'button', 'class': 'go' }, g, k === STEPS.length - 1 ? 'Terminer' : 'Suivant ▶'); nx.onclick = function(){ go(K + 1); }; nx.focus();
      setTimeout(function(){ place(target()); }, n ? 350 : 0); }, 150); }
  function start(){ if (!window.PP_DEMO){ location.href = BASE + '?visite'; return; } stop(); BOX = el('div', { id: 'tourBox', role: 'dialog', 'aria-label': 'Visite guidée' }, document.body); go(0); }
  function stop(){ hl(); if (BOX){ BOX.remove(); BOX = null; } K = -1; }
  document.addEventListener('keydown', function(e){ if (!BOX) return; if (e.key === 'Escape') stop(); else if (e.key === 'ArrowRight') go(K + 1); else if (e.key === 'ArrowLeft') go(K - 1); });
  window.addEventListener('resize', function(){ if (BOX) place(target()); });
  window.TOUR = { start: start, stop: stop };
})();

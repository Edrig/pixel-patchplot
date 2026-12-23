/* Exports (v0.4) : une ligne par pixel pour les logiciels de mapping, feuille de patch, dossier imprimable.
   - MadMapper (5.2 et plus) : « Fixture Definition Name;Start Universe;Start Channel;StartX;StartY;EndX;EndY;Width;Fixture Name »,
     positions en pixels du canevas, un « Generic - Pixel RGB » par pixel ;
   - ENTTEC ELM : x,y,z en mm, pixel_type, bit_depth, protocol, universe, start_channel ;
   - MADRIX 5 : liste de fixtures (une par pixel) à associer colonne par colonne à l'import ;
   - CSV de patch : un élément par ligne ;
   - dossier imprimable (PDF par l'impression du navigateur) : plan, patch, chaînes, alimentations, alertes. */
(function(){
  'use strict';
  if (typeof PL === 'undefined' || typeof pxWorld !== 'function' || !window.PATCH) return;
  function $(s, r){ return (r || document).querySelector(s); }
  function el(tag, attrs, parent, text){ var n = document.createElement(tag); for (var k in attrs || {}) n.setAttribute(k, attrs[k]); if (text != null) n.textContent = text; if (parent) parent.appendChild(n); return n; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fr(v, d){ return (Math.round(v * Math.pow(10, d == null ? 1 : d)) / Math.pow(10, d == null ? 1 : d)).toString().replace('.', ','); }
  function slug(s){ return String(s || 'projet').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'projet'; }
  function proj(){ return slug((document.getElementById('plGroup') || {}).value || 'pixel-patchplot'); }
  function csvCell(v, sep){ v = String(v == null ? '' : v); if (/^[=+@\t\r]/.test(v) || /^-(?![\d.,])/.test(v)) v = "'" + v; return v.indexOf(sep) >= 0 || /["\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }   // pas de formule dans un tableur
  function dl(name, text, type){ var b = new Blob(['﻿' + text], { type: type || 'text/csv;charset=utf-8' }), a = el('a', { href: URL.createObjectURL(b), download: name }, document.body); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 800); }
  var PT = { 3: 'RGB', 4: 'RGBW', 5: 'RGBAW' };

  /* ── tous les pixels patchés, dans l'ordre des chaînes ── */
  function cppOf(it){ var ty = T[it.t] || {}; return +it.cpp || (ty.tube && ty.tube.cpp) || 3; }
  function protoOf(it){ var C = PATCH.data(), r = 'Art-Net'; (C.nodes || []).forEach(function(n){ if (it.chain && it.chain.indexOf(n.nom + ' · ') === 0) r = n.proto === 'sacn' ? 'sACN' : 'Art-Net'; }); return r; }
  function pixels(){ var out = [], miss = [], seen = {}, C = PATCH.data(), order = [];
    (C.nodes || []).forEach(function(n){ for (var o = 1; o <= n.outs; o++) (C.ch[n.id + ':' + o] || []).forEach(function(u){ var it = PL.items.find(function(x){ return x.uid === u; }); if (it && !seen[u]){ seen[u] = 1; order.push(it); } }); });
    PL.items.forEach(function(it){ if (!seen[it.uid] && it.addr && /^\d+\.\d+$/.test(it.addr) && PATCH.npx(it)) order.push(it); });   // patché à la main, hors chaîne
    order.forEach(function(it){ var np = PATCH.npx(it), cp = cppOf(it), P = pxWorld(it), xo = it.xch && it.xpos !== 'apres' ? Math.min(8, Math.round(+it.xch)) : 0;
      if (P.length > np && np > 0){ var g = P.length / np, Q = []; for (var b = 0; b < np; b++){ var s = [0, 0, 0]; for (var j = 0; j < g; j++){ var q0 = P[b * g + j]; s[0] += q0[0]; s[1] += q0[1]; s[2] += q0[2]; } Q.push([s[0] / g, s[1] / g, s[2] / g]); } P = Q; }   // profil à pixels groupés : centre de chaque groupe
      var parts = it.uparts || (/^\d+\.\d+$/.test(it.addr || '') ? [[+it.addr.split('.')[0], +it.addr.split('.')[1], 0, np]] : null);
      if (!parts){ miss.push(it); return; }
      parts.forEach(function(q){ for (var k = 0; k < q[3]; k++){ var i = q[2] + k; if (!P[i]) continue; out.push({ it: it, i: i, n: np, u: q[0], ch: q[1] + xo + k * cp, cp: cp, p: P[i], xo: xo, base: q[1] }); } }); });
    PL.items.forEach(function(it){ if (PATCH.npx(it) && !seen[it.uid] && !(it.addr && /^\d+\.\d+$/.test(it.addr)) && miss.indexOf(it) < 0) miss.push(it); });
    return { px: out, miss: miss }; }
  function nameOf(it){ return String(it.lbl || (T[it.t] || {}).n || it.t).replace(/[\/;,]/g, '-'); }

  /* ── projection pour les logiciels 2D (MadMapper, MADRIX) ── */
  function flat(px, view, ppm){ var pick = view === 'dessus' ? function(p){ return [p[0], p[1]]; } : view === 'cote' ? function(p){ return [p[1], -p[2]]; } : function(p){ return [p[0], -p[2]]; };
    var Q = px.map(function(x){ return pick(x.p); }), x0 = Math.min.apply(null, Q.map(function(q){ return q[0]; })), y0 = Math.min.apply(null, Q.map(function(q){ return q[1]; }));
    return Q.map(function(q){ return [Math.round((q[0] - x0) * ppm * 100) / 100 + 1, Math.round((q[1] - y0) * ppm * 100) / 100 + 1]; }); }
  function madmapper(view, ppm){ var R = pixels(); if (!R.px.length) return R; var F = flat(R.px, view, ppm), L = ['Fixture Definition Name;Start Universe;Start Channel;StartX;StartY;EndX;EndY;Width;Fixture Name (optional)'];
    R.px.forEach(function(x, j){ var q = F[j], def = x.cp === 4 ? 'Generic - Pixel RGBW' : 'Generic - Pixel RGB';
      L.push([def, x.u, x.ch, q[0] - 0.5, q[1], q[0] + 0.5, q[1], 1, nameOf(x.it) + '/Pixel-' + (x.i + 1)].map(function(v){ return csvCell(v, ';'); }).join(';')); });
    dl(proj() + '_madmapper.csv', L.join('\r\n')); return R; }
  function elm(){ var R = pixels(); if (!R.px.length) return R; var L = ['x,y,z,pixel_type,bit_depth,protocol,universe,start_channel'];
    R.px.forEach(function(x){ L.push([Math.round(x.p[0] * 1000), Math.round(x.p[2] * 1000), Math.round(x.p[1] * 1000), PT[x.cp] || 'RGB', 8, protoOf(x.it), x.u, x.ch].join(',')); });
    dl(proj() + '_elm_pixels.csv', L.join('\r\n')); return R; }
  function madrix(view, ppm){ var R = pixels(); if (!R.px.length) return R; var F = flat(R.px, view, ppm), L = ['Fixture;Name;Position X;Position Y;Position Z;Universe;Channel'];
    R.px.forEach(function(x, j){ var q = F[j]; L.push([x.cp === 4 ? '!Generic RGBW Light 1 pixel' : '!Generic RGB Light 1 pixel', nameOf(x.it) + ' ' + (x.i + 1), Math.round(q[0]), Math.round(q[1]), 0, x.u, x.ch].map(function(v){ return csvCell(v, ';'); }).join(';')); });
    dl(proj() + '_madrix.csv', L.join('\r\n')); return R; }
  function patchCsv(){ var L = ['element;type;chaine;univers;adresse;pixels;canaux_par_pixel;canaux;watts;x_m;y_m;hauteur_m;pose'], n = 0;
    PL.items.forEach(function(it){ var np = PATCH.npx(it); if (!np) return; n++; var cp = cppOf(it), parts = it.uparts || (it.addr ? [[+String(it.addr).split('.')[0], +String(it.addr).split('.')[1], 0, np]] : []);
      L.push([nameOf(it), (T[it.t] || {}).n || it.t, it.chain || '', parts.map(function(q){ return q[0]; }).join('+'), parts.map(function(q){ return q[0] + '.' + String(q[1]).padStart(3, '0'); }).join(' / '), np, cp, np * cp, Math.round(PATCH.watts(it)),
        fr((it.x - OX) / PPM, 2), fr((it.y - OY) / PPM, 2), fr(+it.z || 0, 2), it.pose === 'v' ? 'debout' : 'à plat'].map(function(v){ return csvCell(v, ';'); }).join(';')); });
    dl(proj() + '_patch.csv', L.join('\r\n')); return n; }

  /* ── dossier imprimable ── */
  function dossier(){ var R = PATCH.compute(false), C = PATCH.data(), w = window.open('', '_blank'); if (!w){ msg('Le navigateur a bloqué la nouvelle fenêtre : autorise-la pour ce site.'); return; }
    var wasOn = PL.on; if (!wasOn && typeof plSet === 'function'){ show('sol'); plSet(true); }
    var svgEl = svgs.sol.cloneNode(true); svgEl.removeAttribute('hidden'); svgEl.removeAttribute('id'); svgEl.setAttribute('style', 'width:100%;height:auto;max-height:none;min-width:0'); svgEl.querySelectorAll('.rb-h,.focus,.focus-layer,#fd-pts,#rb-prev' + (document.documentElement.classList.contains('no-jj') ? ',.jj-deco' : '')).forEach(function(n){ n.remove(); });
    svgEl.querySelectorAll('[style*="display: none"],[style*="display:none"]').forEach(function(n){ n.remove(); });
    var gp = (document.getElementById('plGroup') || {}).value || 'Projet', dt = (document.getElementById('plDate') || {}).value || '';
    var h = '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>' + esc(gp) + ' — dossier patch et câblage</title><style>'
      + 'body{font:11px/1.4 system-ui,sans-serif;color:#1C1408;margin:18px}h1{font:700 18px Georgia,serif;margin:0}h2{font:600 13px system-ui;margin:16px 0 6px;border-bottom:1px solid #1C1408}table{border-collapse:collapse;width:100%}td,th{border:1px solid #C8B888;padding:3px 5px;text-align:left;vertical-align:top}th{background:#F2EDE0}'
      + '.al{color:#C62828}.mut{color:#5C4A28}svg text{paint-order:stroke;stroke:#fff;stroke-width:2.4px}@page{size:A4 landscape;margin:12mm}@media print{.np{display:none}h2{break-after:avoid}tr{break-inside:avoid}}</style></head><body>'
      + '<p class="np"><button onclick="print()">🖨 Imprimer / PDF</button></p><h1>' + esc(gp) + '</h1><p class="mut">Pixel PatchPlot · dossier patch et câblage' + (dt ? ' · ' + esc(dt.split('-').reverse().join('/')) : '') + '</p>';
    var al = []; R.outs.forEach(function(r){ r.alerts.forEach(function(a){ al.push(r.n.nom + ' · sortie ' + r.o + ' : ' + a); }); }); if (R.free.length) al.push(R.free.length + ' élément(s) pas encore câblé(s)');
    if (al.length) h += '<h2 class="al">Alertes</h2><ul class="al">' + al.map(function(a){ return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>';
    h += '<h2>Plan</h2>' + new XMLSerializer().serializeToString(svgEl);
    h += '<h2>Bilan</h2><p>' + R.totPx + ' pixels câblés · ' + fr(R.totCable) + ' m de câble data (+10 % : ' + fr(R.totCable * 1.1) + ' m) · ' + Math.round(R.totW) + ' W · ' + R.alims + ' alimentation(s) de ' + C.mat.alimW + ' W (marge ' + C.mat.marge + ' %)';
    var inj = R.inj.reduce(function(s, j){ return s + j.n; }, 0); if (R.inj.length) h += ' · ' + inj + ' réinjection(s) sur les rubans (tous les ' + fr(C.mat.rmax) + ' m)'; h += '</p>';
    if (R.byAlim && R.byAlim.length) h += '<p>' + R.byAlim.map(function(b){ return (b.over ? '<span class="al">⚠ ' : '') + esc(b.a.nom) + ' : ' + Math.round(b.w) + ' W / ' + b.a.w + ' W (' + b.n + ' él.)' + (b.over ? '</span>' : ''); }).join(' · ') + '</p>';
    if (R.wl) h += '<p>📶 ' + R.wl + ' Astera sans fil (CRMX) sur batterie : autonomie ≈ ' + fr(R.auto) + ' h à ' + C.mat.intens + ' %</p>';
    if (R.mat && R.mat.length) h += '<h2>Matériel à sortir</h2><table><tr><th>Qté</th><th>Matériel</th></tr>' + R.mat.map(function(m){ return '<tr><td>' + m.n + '</td><td>' + esc(m.k) + '</td></tr>'; }).join('') + '</table><p class="mut">Câbles arrondis à 5, 10 ou 15 m avec 10 % de mou.</p>';
    h += '<h2>Chaînes data</h2><table><tr><th>Contrôleur</th><th>Sortie</th><th>Univers</th><th>Éléments dans l\'ordre</th><th>Pixels</th><th>Câble</th><th>W</th></tr>';
    R.outs.forEach(function(r){ h += '<tr><td>' + esc(r.n.nom) + ' (' + (r.n.proto === 'sacn' ? 'sACN' : 'Art-Net') + ')</td><td>' + r.o + '</td><td>U' + r.u0 + (r.u1 > r.u0 ? '–' + r.u1 : '') + '</td><td>' + r.items.map(function(it){ return esc(nameOf(it)); }).join(' → ') + '</td><td>' + r.px + '</td><td>' + fr(r.cable) + ' m</td><td>' + Math.round(r.w) + '</td></tr>'; });
    h += '</table><h2>Patch</h2><table><tr><th>Élément</th><th>Type</th><th>Chaîne</th><th>Univers.adresse</th><th>Pixels</th><th>Canaux</th><th>W</th><th>Position (m)</th></tr>';
    PL.items.forEach(function(it){ var np = PATCH.npx(it); if (!np) return; var cp = cppOf(it), parts = it.uparts || (it.addr ? [[+String(it.addr).split('.')[0], +String(it.addr).split('.')[1], 0, np]] : []);
      h += '<tr><td>' + esc(nameOf(it)) + '</td><td>' + esc((T[it.t] || {}).n || it.t) + '</td><td>' + esc(it.chain || '—') + '</td><td>' + (parts.length ? parts.map(function(q){ return q[0] + '.' + String(q[1]).padStart(3, '0') + '→' + String(q[1] + q[3] * cp - 1 + (parts.length === 1 ? Math.min(8, Math.round(+it.xch || 0)) : 0)).padStart(3, '0'); }).join(' · ') : 'non patché') + '</td><td>' + np + ' × ' + (PT[cp] || cp) + '</td><td>' + np * cp + '</td><td>' + Math.round(PATCH.watts(it)) + '</td><td>' + fr((it.x - OX) / PPM, 2) + ' / ' + fr((it.y - OY) / PPM, 2) + ' / h ' + fr(+it.z || 0, 2) + (it.pose === 'v' ? ' debout' : '') + '</td></tr>'; });
    h += '</table><h2>Contrôleurs</h2><table><tr><th>Nom</th><th>Protocole</th><th>Sorties</th><th>Pixels max / sortie</th><th>Distance max</th><th>Univers de départ</th></tr>';
    (C.nodes || []).forEach(function(n){ h += '<tr><td>' + esc(n.nom) + '</td><td>' + (n.proto === 'sacn' ? 'sACN' : 'Art-Net') + '</td><td>' + n.outs + '</td><td>' + n.pxmax + '</td><td>' + (n.dmax ? fr(n.dmax) + ' m' : '—') + '</td><td>' + n.u0 + '</td></tr>'; });
    h += '</table></body></html>';
    w.document.open(); w.document.write(h); w.document.close();
    if (!wasOn && typeof plSet === 'function') plSet(false); }

  /* ── panneau ── */
  var st = document.createElement('style');
  st.textContent = '#exPan{position:fixed;z-index:7000;right:16px;top:110px;width:min(380px,calc(100vw - 32px));max-height:calc(100vh - 140px);overflow:auto;background:var(--paper,#F2EDE0);color:var(--ink,#1C1408);border:1px solid var(--ink,#1C1408);border-radius:8px;padding:12px;box-shadow:0 6px 24px rgba(0,0,0,.25);font:12px var(--fn,monospace);display:grid;gap:8px}'
    + '#exPan h3{font:600 14px var(--fb,sans-serif);display:flex;justify-content:space-between;align-items:center}#exPan button{font:12px var(--fn,monospace);padding:6px 9px;border:1px solid var(--rule,#C8B888);border-radius:5px;background:transparent;color:inherit;cursor:pointer;text-align:left}#exPan button.go{background:var(--ink,#1C1408);color:var(--paper,#F2EDE0);border-color:var(--ink,#1C1408)}'
    + '#exPan .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}#exPan .mut{color:var(--ink-mid,#5C4A28);font-size:11px}#exPan input[type=number]{width:70px;font:12px var(--fn,monospace);padding:3px}#exMsg{min-height:1.2em}#exMsg.al{color:#C62828}'
    + '@media (max-width:700px){#exPan{top:auto;bottom:76px}}';
  document.head.appendChild(st);
  var OPT = { view: 'face', ppm: 100 };
  function msg(t, bad){ var m = $('#exMsg'); if (m){ m.textContent = t; m.className = bad ? 'al' : ''; } }
  function after(R, what){ if (!R.px || !R.px.length){ msg('Rien à exporter : patche d\'abord les éléments (🔌 Patch & câblage → ⚡ Patcher).', true); return; }
    msg(what + ' : ' + R.px.length + ' pixels exportés' + (R.miss.length ? ' · ⚠ ' + R.miss.length + ' élément(s) non patché(s) laissé(s) de côté' : '') + '.', !!R.miss.length); }
  function panel(){ var old = $('#exPan'); if (old) old.remove(); var p = el('div', { id: 'exPan', role: 'dialog', 'aria-label': 'Exports' }, document.body);
    var h = el('h3', null, p, 'Exports'), x = el('button', { type: 'button', 'aria-label': 'Fermer' }, h, '✕'); x.onclick = close;
    var r0 = el('div', { 'class': 'row' }, p); el('span', null, r0, 'Vue pour le mapping 2D :'); var vs = el('select', null, r0); [['face', 'face (debout)'], ['dessus', 'dessus (au sol)'], ['cote', 'côté']].forEach(function(o){ el('option', { value: o[0] }, vs, o[1]); }); vs.value = OPT.view; vs.onchange = function(){ OPT.view = vs.value; };
    var r1 = el('label', { 'class': 'row' }, p); el('span', null, r1, 'Échelle (pixels du canevas par mètre)'); var pp = el('input', { type: 'number', min: '1', max: '2000', value: String(OPT.ppm) }, r1); pp.onchange = function(){ OPT.ppm = Math.min(2000, Math.max(1, +pp.value || 100)); pp.value = OPT.ppm; };
    var b1 = el('button', { type: 'button', 'class': 'go' }, p, '⬇ MadMapper (CSV de fixtures)'); b1.onclick = function(){ after(madmapper(OPT.view, OPT.ppm), 'MadMapper'); };
    el('div', { 'class': 'mut' }, p, 'MadMapper 5.2 ou plus : un « Generic - Pixel RGB » (ou RGBW) par pixel, nommé Élément/Pixel-n, rangé en groupe par élément. Univers tels que patchés ici.');
    var b2 = el('button', { type: 'button' }, p, '⬇ ENTTEC ELM (pixels en 3D, mm)'); b2.onclick = function(){ after(elm(), 'ELM'); };
    var b3 = el('button', { type: 'button' }, p, '⬇ MADRIX 5 (liste de fixtures)'); b3.onclick = function(){ after(madrix(OPT.view, OPT.ppm), 'MADRIX'); };
    el('div', { 'class': 'mut' }, p, 'MADRIX : à l\'import, associer les colonnes Position X / Y / Z, Universe et Channel.');
    if (window.PP_MVR){ var mv = function(flat){ var r = PP_MVR.download({ flat: flat }); if (!r.total){ after({ px: [], miss: [] }, 'MVR'); return; }
      msg('MVR : ' + r.fixtures + ' fixture(s) (' + r.tubes + ' tube(s), ' + r.pixels + ' pixel(s) de rubans), ' + r.gdtf + ' GDTF, ID 1 à ' + r.lastId + (r.miss.length ? ' · ⚠ ' + r.miss.length + ' élément(s) non patché(s) laissé(s) de côté' : '') + '.', !!r.miss.length); };
      var bm = el('button', { type: 'button', 'class': 'go' }, p, '⬇ MVR grandMA3'); bm.onclick = function(){ mv(false); };
      var bc = el('button', { type: 'button', 'class': 'go', title: 'Pixels des rubans sans groupe : Capture et MagicQ ne lisent pas les fixtures rangées dans un groupe' }, p, '⬇ MVR Capture / MagicQ'); bc.onclick = function(){ mv(true); };
      el('div', { 'class': 'mut' }, p, 'MVR : positions 3D, adresses et GDTF générés (un tube = une fixture, un pixel de ruban = une fixture, rangés par élément). ' + ((PATCH.data() || {}).z0 ? 'U0 ici = univers 1 de la console (Art-Net 0).' : 'U1 ici = univers 1 de la console.')); }
    var b4 = el('button', { type: 'button' }, p, '⬇ Feuille de patch (CSV, un élément par ligne)'); b4.onclick = function(){ var n = patchCsv(); msg(n + ' élément(s) dans la feuille de patch.'); };
    var b5 = el('button', { type: 'button' }, p, '📄 Dossier patch et câblage (à imprimer en PDF)'); b5.onclick = dossier;
    if (window.PP_SYNO){ var bs = el('button', { type: 'button', title: 'Secteur → alims → contrôleurs → sorties → éléments, export PNG et PDF' }, p, '🗺 Schéma synoptique de câblage (PNG, PDF)'); bs.onclick = function(){ close(); PP_SYNO.open(); }; }   // synoptique.js
    var b8 = el('button', { type: 'button' }, p, '⬇ Liste du matériel (CSV)'); b8.onclick = function(){ var M = window.PP_MATERIEL ? PP_MATERIEL() : []; if (!M.length){ msg('Rien encore : ajoute un contrôleur et chaîne les éléments.', true); return; }
      dl(proj() + '_materiel.csv', ['quantite;materiel'].concat(M.map(function(m){ return m.n + ';' + csvCell(m.k, ';'); })).join('\r\n')); msg(M.length + ' ligne(s) de matériel.'); };
    el('div', { 'class': 'mut' }, p, 'Implantation : un élément par ligne (type, position, hauteur, pose, pixels, tracé des rubans, LED des éléments custom), à garder, modifier dans un tableur ou réimporter.');
    var b6 = el('button', { type: 'button' }, p, '⬇ Exporter l\'implantation (CSV)'); b6.onclick = function(){ if (typeof plCsvOut === 'function'){ plCsvOut(); msg(PL.items.length + ' élément(s) exporté(s).'); } };
    var fi = el('input', { type: 'file', accept: '.csv,text/csv', hidden: '' }, p), b7 = el('button', { type: 'button' }, p, '⬆ Importer une implantation (CSV)');
    b7.onclick = function(){ fi.click(); };
    fi.onchange = function(){ var f = fi.files[0]; fi.value = ''; if (!f || typeof plCsvIn !== 'function') return; if (f.size > 5e6){ msg('Fichier trop lourd (5 Mo au plus).', true); return; }
      if (PL.items.length && !confirm('Remplacer les ' + PL.items.length + ' élément(s) du plan par ceux du fichier ?')) return;
      var rd = new FileReader(); rd.onload = function(){ try { if (!PL.on && typeof plSet === 'function'){ show('sol'); plSet(true); } var r = plCsvIn(String(rd.result)); msg('Import : ' + r.n + ' élément(s)' + (r.skipped ? ', ' + r.skipped + ' ligne(s) ignorée(s)' : '') + '.', !!r.skipped); } catch(e){ msg('Import impossible : ' + (e.message || 'fichier illisible') + '.', true); } }; rd.readAsText(f); };
    el('div', { id: 'exMsg', role: 'status' }, p); }
  function close(){ var p = $('#exPan'); if (p) p.remove(); }
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && $('#exPan')) close(); });
  var tg = $('#ppBtn') || $('#plToggle');
  if (tg){ var b = el('button', { type: 'button', id: 'exBtn', title: 'MadMapper, ELM, MADRIX, feuille de patch, dossier PDF' }, null, '⬇ Exports'); tg.parentNode.insertBefore(b, tg.nextSibling); b.onclick = function(){ if ($('#exPan')) close(); else panel(); }; }
  window.EXPORTS = { pixels: pixels, madmapper: madmapper, elm: elm, madrix: madrix, patchCsv: patchCsv, dossier: dossier, panel: panel };
})();

/* Éléments custom : anneau, arc, rectangle, étoile, panneau en grille, ou points importés (CSV).
   Les LED sont rangées dans l'ordre du câblage (c'est lui qui donne l'adresse de chaque LED).
   Un élément créé peut être enregistré dans la palette (bibliothèque gardée sur l'appareil) et posé autant de fois que voulu. */
(function(){
  'use strict';
  if (typeof T === 'undefined' || typeof PL === 'undefined' || !window.PLTYPES || !T.custom) return;
  var LK = 'custom-lib', MAXLED = 4096;
  function $(s, r){ return (r || document).querySelector(s); }
  function el(tag, attrs, parent, text){ var n = document.createElement(tag); for (var k in attrs || {}) n.setAttribute(k, attrs[k]); if (text != null) n.textContent = text; if (parent) parent.appendChild(n); return n; }
  function r2(v){ return Math.round(v * 100) / 100; }
  function M(v){ return v * PPM; }   // mètres → points du plan

  /* ── formes : LED (et contour) en points, centrées sur (0, 0) ── */
  function along(poly, closed, n){   // n LED réparties régulièrement le long d'un tracé
    var P = closed ? poly.concat([poly[0]]) : poly, segs = [], L = 0;
    for (var i = 1; i < P.length; i++){ var l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); segs.push(l); L += l; }
    var out = [], step = closed ? L / n : (n > 1 ? L / n : 0);
    for (var k = 0; k < n; k++){ var d = (k + 0.5) * step; if (!closed && n === 1) d = L / 2;
      for (var j = 0; j < segs.length; j++){ if (d <= segs[j] || j === segs.length - 1){ var t = segs[j] ? Math.min(1, d / segs[j]) : 0; out.push([r2(P[j][0] + (P[j + 1][0] - P[j][0]) * t), r2(P[j][1] + (P[j + 1][1] - P[j][1]) * t)]); break; } d -= segs[j]; } }
    return { leds: out, len: L }; }
  function circlePoly(R, a0, a1, n){ var o = []; for (var i = 0; i <= n; i++){ var a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; o.push([r2(R * Math.cos(a)), r2(R * Math.sin(a))]); } return o; }
  var FORMS = {
    anneau: { n: 'Anneau', f: [['d', 'Diamètre (m)', 0.5], ['led', 'LED', 24]],
      gen: function(p){ var R = M(p.d) / 2, n = Math.max(1, Math.round(p.led)), L = [];
        for (var i = 0; i < n; i++){ var a = (-90 + 360 * i / n) * Math.PI / 180; L.push([r2(R * Math.cos(a)), r2(R * Math.sin(a))]); }
        return { leds: L, outline: circlePoly(R, 0, 360, 72), closed: true }; } },
    arc: { n: 'Arc', f: [['d', 'Diamètre (m)', 1], ['a0', 'Angle début (°)', 180], ['a1', 'Angle fin (°)', 360], ['led', 'LED', 30]],
      gen: function(p){ var R = M(p.d) / 2, ol = circlePoly(R, p.a0, p.a1, 48); return { leds: along(ol, false, Math.max(1, Math.round(p.led))).leds, outline: ol, closed: false }; } },
    rect: { n: 'Rectangle (contour)', f: [['w', 'Largeur (m)', 1], ['h', 'Hauteur (m)', 0.5], ['dens', 'LED/m', 30]],
      gen: function(p){ var w = M(p.w) / 2, h = M(p.h) / 2, ol = [[-w, -h], [w, -h], [w, h], [-w, h]], n = Math.max(1, Math.round((p.w + p.h) * 2 * p.dens)); return { leds: along(ol, true, n).leds, outline: ol, closed: true }; } },
    etoile: { n: 'Étoile', f: [['br', 'Branches', 5], ['d', 'Diamètre (m)', 1], ['ri', 'Creux (% du rayon)', 45], ['dens', 'LED/m', 30]],
      gen: function(p){ var b = Math.max(3, Math.round(p.br)), R = M(p.d) / 2, r = R * Math.min(95, Math.max(5, p.ri)) / 100, ol = [];
        for (var i = 0; i < b * 2; i++){ var a = (-90 + 180 * i / b) * Math.PI / 180, rr = i % 2 ? r : R; ol.push([r2(rr * Math.cos(a)), r2(rr * Math.sin(a))]); }
        var per = 0; for (var k = 0; k < ol.length; k++){ var q = ol[(k + 1) % ol.length]; per += Math.hypot(q[0] - ol[k][0], q[1] - ol[k][1]); }
        return { leds: along(ol, true, Math.max(1, Math.round(per / PPM * p.dens))).leds, outline: ol, closed: true }; } },
    grille: { n: 'Panneau en grille', f: [['cols', 'Colonnes', 8], ['rows', 'Lignes', 8], ['pas', 'Pas (cm)', 5], ['parc', 'Parcours', 'serpentin', [['lignes', 'ligne par ligne'], ['serpentin', 'serpentin (lignes)'], ['colonnes', 'colonne par colonne'], ['serpcol', 'serpentin (colonnes)']]], ['dep', 'Départ', 'hg', [['hg', 'en haut à gauche'], ['hd', 'en haut à droite'], ['bg', 'en bas à gauche'], ['bd', 'en bas à droite']]]],
      gen: function(p){ var C = Math.max(1, Math.round(p.cols)), Rw = Math.max(1, Math.round(p.rows)), s = M(p.pas / 100), L = [], col = /col/.test(p.parc), sp = /serp/.test(p.parc);
        var outer = col ? C : Rw, inner = col ? Rw : C;
        for (var a = 0; a < outer; a++) for (var b0 = 0; b0 < inner; b0++){ var b = sp && a % 2 ? inner - 1 - b0 : b0, cx = col ? a : b, cy = col ? b : a;
          if (/d$/.test(p.dep)) cx = C - 1 - cx; if (/^b/.test(p.dep)) cy = Rw - 1 - cy;
          L.push([r2((cx - (C - 1) / 2) * s), r2((cy - (Rw - 1) / 2) * s)]); }
        var w = C * s / 2, h = Rw * s / 2; return { leds: L, outline: [[-w, -h], [w, -h], [w, h], [-w, h]], closed: true }; } },
    points: { n: 'Points importés (CSV)', f: [['csv', 'Une LED par ligne : x ; y en cm, dans l\'ordre du câblage', '0;0\n10;0\n20;0']],
      gen: function(p){ var L = [];
        String(p.csv || '').split(/\r?\n/).forEach(function(line){ var m = /^\s*(-?\d+(?:[.,]\d+)?)\s*[;,\t ]\s*(-?\d+(?:[.,]\d+)?)/.exec(line); if (m) L.push([+m[1].replace(',', '.'), +m[2].replace(',', '.')]); });
        if (!L.length) return { leds: [] };
        var mx = 0, my = 0; L.forEach(function(q){ mx += q[0]; my += q[1]; }); mx /= L.length; my /= L.length;
        return { leds: L.slice(0, MAXLED).map(function(q){ return [r2(M((q[0] - mx) / 100)), r2(M((q[1] - my) / 100))]; }) }; } }
  };

  /* ── bibliothèque : chaque modèle devient un type de la palette (c_xxx) ── */
  var LIB = [];
  function libLoad(){ try { LIB = JSON.parse(localStorage.getItem(LK) || '[]'); } catch(e){ LIB = []; } if (!Array.isArray(LIB)) LIB = [];
    LIB = LIB.filter(function(m){ return m && /^[a-z0-9]{4,16}$/.test(m.id) && Array.isArray(m.leds); }); }
  function libSave(){ try { localStorage.setItem(LK, JSON.stringify(LIB)); return true; } catch(e){ return false; } }
  function libRegister(){
    Object.keys(T).forEach(function(k){ if (/^c_/.test(k)){ delete T[k]; var i = PLTYPES.indexOf(k); if (i >= 0) PLTYPES.splice(i, 1); } });
    var at = PLTYPES.indexOf('custom'); if (at < 0) at = PLTYPES.indexOf('ruban') + 1;
    LIB.forEach(function(m, i){ var k = 'c_' + m.id;
      T[k] = { n: String(m.name || 'Custom').slice(0, 40), mode: m.leds.length + ' LED', fp: m.leds.length * (m.cpp || 3), sym: 'custom', inst: 'Élément custom de la bibliothèque', custom: { leds: m.leds, outline: m.outline, closed: m.closed, cpp: m.cpp || 3 } };
      PLTYPES.splice(at + i, 0, k); }); }

  /* ── panneau de création ── */
  var st = document.createElement('style');
  st.textContent = '#cuPan{position:fixed;z-index:7000;right:16px;top:110px;width:min(360px,calc(100vw - 32px));max-height:calc(100vh - 200px);overflow:auto;background:var(--paper,#F2EDE0);color:var(--ink,#1C1408);border:1px solid var(--ink,#1C1408);border-radius:8px;padding:12px;box-shadow:0 6px 24px rgba(0,0,0,.25);font:12px var(--fn,monospace);display:grid;gap:7px}'
    + '#cuPan h3{font:600 14px var(--fb,sans-serif);display:flex;justify-content:space-between;align-items:center}#cuPan h4{font:600 11px var(--fn,monospace);text-transform:uppercase;letter-spacing:.06em;color:var(--ink-mid,#5C4A28);margin-top:6px}'
    + '#cuPan label{display:grid;grid-template-columns:1fr 170px;gap:6px;align-items:center}#cuPan label.wide{grid-template-columns:1fr}#cuPan input,#cuPan select,#cuPan textarea{font:12px var(--fn,monospace);padding:4px;min-width:0}#cuPan textarea{min-height:90px}'
    + '#cuPan button{font:12px var(--fn,monospace);padding:6px 9px;border:1px solid var(--rule,#C8B888);border-radius:5px;background:transparent;color:inherit;cursor:pointer}#cuPan button.go{background:var(--ink,#1C1408);color:var(--paper,#F2EDE0);border-color:var(--ink,#1C1408)}'
    + '#cuPan .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}#cuPan svg{width:100%;height:150px;background:rgba(0,0,0,.04);border-radius:6px}#cuPan .lib{display:flex;justify-content:space-between;gap:6px;align-items:center;border-top:1px solid var(--rule,#C8B888);padding-top:5px}'
    + '@media (max-width:700px){#cuPan{top:auto;bottom:76px;max-height:calc(100vh - 160px)}}';
  document.head.appendChild(st);
  var CUR = { form: 'anneau', p: {} };
  function params(){ var F = FORMS[CUR.form], o = {}; F.f.forEach(function(d){ var v = CUR.p[d[0]]; if (v == null) v = d[2]; o[d[0]] = typeof d[2] === 'number' ? (parseFloat(String(v).replace(',', '.')) || 0) : String(v); }); return o; }
  function build(){ var r = FORMS[CUR.form].gen(params()); r.leds = (r.leds || []).slice(0, MAXLED); return r; }
  function preview(svgEl, r){ var NS = 'http://www.w3.org/2000/svg'; svgEl.innerHTML = ''; var all = r.leds.concat(r.outline || []); if (!all.length) return;
    var x0 = Math.min.apply(null, all.map(function(p){ return p[0]; })), x1 = Math.max.apply(null, all.map(function(p){ return p[0]; })), y0 = Math.min.apply(null, all.map(function(p){ return p[1]; })), y1 = Math.max.apply(null, all.map(function(p){ return p[1]; }));
    var pad = Math.max(8, (x1 - x0 + y1 - y0) * 0.06); svgEl.setAttribute('viewBox', [x0 - pad, y0 - pad, x1 - x0 + 2 * pad || 20, y1 - y0 + 2 * pad || 20].join(' '));
    var sz = Math.max(x1 - x0, y1 - y0, 20) / 120;
    function mk(t, a){ var n = document.createElementNS(NS, t); for (var k in a) n.setAttribute(k, a[k]); svgEl.appendChild(n); return n; }
    if (r.outline && r.outline.length > 1) mk('path', { d: 'M' + r.outline.map(function(p){ return p[0] + ' ' + p[1]; }).join('L') + (r.closed ? 'z' : ''), fill: 'none', stroke: '#9B8560', 'stroke-width': sz, 'stroke-dasharray': (3 * sz) + ' ' + (2 * sz) });
    if (r.leds.length > 1) mk('path', { d: 'M' + r.leds.map(function(p){ return p[0] + ' ' + p[1]; }).join('L'), fill: 'none', stroke: '#00897B', 'stroke-width': sz * 0.6, 'stroke-opacity': '.5' });
    r.leds.forEach(function(p, i){ mk('circle', { cx: p[0], cy: p[1], r: sz * 2.2, fill: i === 0 ? '#00897B' : 'none', stroke: '#00897B', 'stroke-width': sz * 0.7 }); }); }
  function panel(){ var old = $('#cuPan'); if (old) old.remove();
    var p = el('div', { id: 'cuPan', role: 'dialog', 'aria-label': 'Élément custom' }, document.body);
    var h = el('h3', null, p, 'Élément custom'), x = el('button', { type: 'button', 'aria-label': 'Fermer' }, h, '✕'); x.onclick = close;
    var lf = el('label', null, p); el('span', null, lf, 'Forme'); var fs = el('select', null, lf);
    Object.keys(FORMS).forEach(function(k){ var o = el('option', { value: k }, fs, FORMS[k].n); }); fs.value = CUR.form; fs.onchange = function(){ CUR.form = fs.value; CUR.p = {}; panel(); };
    FORMS[CUR.form].f.forEach(function(d){ var v = CUR.p[d[0]] != null ? CUR.p[d[0]] : d[2], lab = el('label', d[0] === 'csv' ? { 'class': 'wide' } : null, p); el('span', null, lab, d[1]); var inp;
      if (d[3]){ inp = el('select', null, lab); d[3].forEach(function(o){ el('option', { value: o[0] }, inp, o[1]); }); inp.value = v; }
      else if (d[0] === 'csv'){ inp = el('textarea', { spellcheck: 'false' }, lab); inp.value = v; }
      else { inp = el('input', { type: 'number', step: 'any', value: String(v) }, lab); }
      inp.addEventListener('input', function(){ CUR.p[d[0]] = inp.value; upd(); }); inp.addEventListener('change', function(){ CUR.p[d[0]] = inp.value; upd(); }); });
    var ln = el('label', null, p); el('span', null, ln, 'Nom'); var nm = el('input', { type: 'text', maxlength: '40', placeholder: FORMS[CUR.form].n }, ln); nm.value = CUR.name || '';
    nm.oninput = function(){ CUR.name = nm.value; };
    var lc = el('label', null, p); el('span', null, lc, 'Canaux par pixel'); var cp = el('select', null, lc); [['3', '3 · RGB'], ['4', '4 · RGBW'], ['5', '5 · RGBAW']].forEach(function(o){ el('option', { value: o[0] }, cp, o[1]); }); cp.value = String(CUR.cpp || 3); cp.onchange = function(){ CUR.cpp = +cp.value; upd(); };
    var pv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); pv.setAttribute('aria-label', 'Aperçu (LED pleine = première LED)'); p.appendChild(pv);
    var inf = el('div', { role: 'status' }, p);
    var rw = el('div', { 'class': 'row' }, p), put = el('button', { type: 'button', 'class': 'go' }, rw, 'Poser sur le plan'), sv = el('button', { type: 'button' }, rw, '★ Enregistrer dans la palette');
    put.onclick = function(){ var r = build(); if (!r.leds.length){ inf.textContent = 'Aucune LED : vérifie les réglages.'; return; } place(r, (nm.value || '').trim() || FORMS[CUR.form].n); };
    sv.onclick = function(){ var r = build(); if (!r.leds.length){ inf.textContent = 'Aucune LED : vérifie les réglages.'; return; }
      var m = { id: Math.random().toString(36).slice(2, 10), name: ((nm.value || '').trim() || FORMS[CUR.form].n).slice(0, 40), leds: r.leds, outline: r.outline, closed: !!r.closed, cpp: CUR.cpp || 3 };
      LIB.push(m); if (!libSave()){ LIB.pop(); inf.textContent = 'Stockage plein : modèle non enregistré.'; return; } libRegister(); if (typeof plDraw === 'function' && PL.on) plDraw(); panel(); $('#cuPan [role=status]').textContent = '« ' + m.name + ' » ajouté à la palette.'; };
    if (LIB.length){ el('h4', null, p, 'Dans la palette'); LIB.forEach(function(m){ var r = el('div', { 'class': 'lib' }, p); el('span', null, r, m.name + ' · ' + m.leds.length + ' LED');
      var d = el('button', { type: 'button', title: 'Retirer de la palette (les éléments déjà posés restent)' }, r, '🗑'); d.onclick = function(){ LIB = LIB.filter(function(z){ return z !== m; }); libSave(); libRegister(); if (typeof plDraw === 'function' && PL.on) plDraw(); panel(); }; }); }
    function upd(){ var r = build(); preview(pv, r); var c = CUR.cpp || 3; inf.textContent = r.leds.length + ' LED · ' + r.leds.length * c + ' canaux' + (r.leds.length * c > 512 ? ' · ⚠ plus d\'un univers' : '') + (r.leds.length >= MAXLED ? ' · limité à ' + MAXLED + ' LED' : ''); }
    upd(); }
  function close(){ var p = $('#cuPan'); if (p) p.remove(); }
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && $('#cuPan')) close(); });
  function place(r, name){ if (!PL.on && typeof plSet === 'function'){ show('sol'); plSet(true); }
    var vb = svgs.sol.viewBox.baseVal, it = { t: 'custom', uni: 6, addr: '', fid: null, x: Math.round(vb.x + vb.width / 2), y: Math.round(vb.y + vb.height / 2), rot: 0, lbl: name,
      leds: r.leds, outline: r.outline, closed: !!r.closed, cpp: CUR.cpp || 3, dir: 1, px: r.leds.length };
    PL.items.push(it); if (typeof window.PL_AUTOADDR === 'function') PL_AUTOADDR(it);
    PL.sel = PL.items.length - 1; PL.msel = []; plSave(); plDraw(); close(); }
  window.CUSTOM = { panel: panel, forms: FORMS };

  libLoad(); libRegister();
  var grp = $('#pltools .grp');
  if (grp){ var b = el('button', { type: 'button', id: 'cuBtn', title: 'Anneau, arc, rectangle, étoile, panneau en grille ou points importés' }, null, '✦ Élément custom'); var rb = $('#rbBtn');
    grp.insertBefore(b, rb ? rb.nextSibling : grp.firstChild); b.onclick = function(){ if ($('#cuPan')) close(); else panel(); }; }
})();

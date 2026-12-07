/* Outils d'implantation :
   - copies en série de l'élément sélectionné : en ligne, en grille ou en cercle ;
   - zones interdites (passage public, sortie de secours…) : rectangles sur le plan, que les câbles data ne doivent pas traverser.
   Les zones sont gardées avec le projet (clé PL.KEY + '-zones'), en points du plan. */
(function(){
  'use strict';
  if (typeof PL === 'undefined' || !window.svgs || !svgs.sol) return;
  var NS = 'http://www.w3.org/2000/svg', SOL = svgs.sol;
  function $(s, r){ return (r || document).querySelector(s); }
  function el(tag, attrs, parent, text){ var n = document.createElement(tag); for (var k in attrs || {}) n.setAttribute(k, attrs[k]); if (text != null) n.textContent = text; if (parent) parent.appendChild(n); return n; }
  function sv(tag, a, p){ var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; }
  function nb(v, d){ var n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? d : n; }
  var st = document.createElement('style');
  st.textContent = '#dsPan{position:fixed;z-index:7000;right:16px;top:110px;width:min(330px,calc(100vw - 32px));background:var(--paper,#F2EDE0);color:var(--ink,#1C1408);border:1px solid var(--ink,#1C1408);border-radius:8px;padding:12px;box-shadow:0 6px 24px rgba(0,0,0,.25);font:12px var(--fn,monospace);display:grid;gap:7px}'
    + '#dsPan h3{font:600 14px var(--fb,sans-serif);display:flex;justify-content:space-between;align-items:center}#dsPan label{display:grid;grid-template-columns:1fr 110px;gap:6px;align-items:center}#dsPan label.ck{display:flex}#dsPan input[type=number],#dsPan select{font:12px var(--fn,monospace);padding:3px;min-width:0}'
    + '#dsPan button{font:12px var(--fn,monospace);padding:6px 9px;border:1px solid var(--rule,#C8B888);border-radius:5px;background:transparent;color:inherit;cursor:pointer}#dsPan button.go{background:var(--ink,#1C1408);color:var(--paper,#F2EDE0);border-color:var(--ink,#1C1408)}#dsPan .mut{color:var(--ink-mid,#5C4A28);font-size:11px}'
    + '.zn-draw #plot-sol{cursor:crosshair}#pp-zones rect.z{fill:rgba(198,40,40,.10);stroke:#C62828;stroke-width:1.2;stroke-dasharray:6 3}#pp-zones text{font:9px "DM Mono",monospace;fill:#C62828}@media (max-width:700px){#dsPan{top:auto;bottom:76px}}';
  document.head.appendChild(st);

  /* ── copies en série ── */
  function newUid(){ return 'p' + Math.random().toString(36).slice(2, 10); }
  function copyOf(it){ var c = JSON.parse(JSON.stringify(it)); c.uid = newUid(); c.addr = ''; c.fid = null; delete c.uparts; delete c.chain; return c; }
  function serie(o){ var src = PL.items[PL.sel]; if (!src) return 0; var base = src.lbl || '', out = [], P = PPM;
    if (o.mode === 'ligne'){ var a = o.dir * Math.PI / 180; for (var i = 1; i < o.n; i++){ var c = copyOf(src); c.x = Math.round(src.x + Math.cos(a) * o.pas * P * i); c.y = Math.round(src.y + Math.sin(a) * o.pas * P * i); out.push(c); } }
    else if (o.mode === 'grille'){ for (var r = 0; r < o.rows; r++) for (var k = 0; k < o.cols; k++){ if (!r && !k) continue; var g = copyOf(src); g.x = Math.round(src.x + k * o.px * P); g.y = Math.round(src.y + r * o.py * P); out.push(g); } }
    else { var cx = src.x, cy = src.y, R = o.r * P, r0 = src.rot || 0;
      for (var j = 0; j < o.n; j++){ var an = (o.a0 + 360 * j / o.n) * Math.PI / 180, it = j ? copyOf(src) : src; it.x = Math.round(cx + Math.cos(an) * R); it.y = Math.round(cy + Math.sin(an) * R);
        if (o.tan) it.rot = (((r0 + o.a0 + 360 * j / o.n + 90) % 360) + 360) % 360; if (j) out.push(it); } }
    var all = [src].concat(out);
    if (base && all.length > 1) all.forEach(function(it, i){ it.lbl = base.replace(/\s*\d+$/, '') + ' ' + (i + 1); });
    out.forEach(function(c){ PL.items.push(c); if (typeof window.PL_AUTOADDR === 'function') PL_AUTOADDR(c); });
    plSave(); plDraw(); return out.length; }
  var DS = { mode: 'ligne', n: 6, pas: 1.5, dir: 0, cols: 4, rows: 2, px: 1.5, py: 1.5, r: 2, a0: -90, tan: true };
  function dsPanel(){ var old = $('#dsPan'); if (old) old.remove(); var it = PL.items[PL.sel]; if (!it) return;
    var p = el('div', { id: 'dsPan', role: 'dialog', 'aria-label': 'Copies en série' }, document.body);
    var h = el('h3', null, p, 'Copies en série'), x = el('button', { type: 'button', 'aria-label': 'Fermer' }, h, '✕'); x.onclick = function(){ p.remove(); };
    el('div', { 'class': 'mut' }, p, 'À partir de « ' + (it.lbl || T[it.t].n) + ' » (il compte dans le nombre).');
    var lm = el('label', null, p); el('span', null, lm, 'Disposition'); var ms = el('select', null, lm); [['ligne', 'en ligne'], ['grille', 'en grille'], ['cercle', 'en cercle']].forEach(function(o){ el('option', { value: o[0] }, ms, o[1]); }); ms.value = DS.mode; ms.onchange = function(){ DS.mode = ms.value; dsPanel(); };
    function f(lbl, k, step){ var l = el('label', null, p); el('span', null, l, lbl); var i = el('input', { type: 'number', step: step || 'any', value: String(DS[k]) }, l); i.oninput = function(){ DS[k] = nb(i.value, DS[k]); }; }
    if (DS.mode === 'ligne'){ f('Nombre au total', 'n', '1'); f('Pas (m)', 'pas'); f('Direction (°, 0 = vers cour, 90 = vers la face)', 'dir', '15'); }
    else if (DS.mode === 'grille'){ f('Colonnes', 'cols', '1'); f('Rangées', 'rows', '1'); f('Pas des colonnes (m)', 'px'); f('Pas des rangées (m, vers la face)', 'py'); }
    else { f('Nombre au total', 'n', '1'); f('Rayon (m)', 'r'); f('Angle de départ (°, −90 = lointain)', 'a0', '15'); var lt = el('label', { 'class': 'ck' }, p), cb = el('input', { type: 'checkbox' }, lt); cb.checked = DS.tan; el('span', null, lt, ' tourner chaque élément le long du cercle'); cb.onchange = function(){ DS.tan = cb.checked; };
      el('div', { 'class': 'mut' }, p, 'Le cercle est centré sur l\'élément actuel, qui devient le premier.'); }
    var go = el('button', { type: 'button', 'class': 'go' }, p, 'Créer les copies'), m = el('div', { role: 'status', 'class': 'mut' }, p);
    go.onclick = function(){ var o = Object.assign({}, DS); o.n = Math.min(200, Math.max(1, Math.round(o.n))); o.cols = Math.min(50, Math.max(1, Math.round(o.cols))); o.rows = Math.min(50, Math.max(1, Math.round(o.rows)));
      if ((o.mode === 'grille' ? o.cols * o.rows : o.n) > 200){ m.textContent = '200 éléments au plus.'; return; }
      var n = serie(o); m.textContent = n + ' copie' + (n > 1 ? 's' : '') + ' créée' + (n > 1 ? 's' : '') + ' (Ctrl+Z pour annuler).'; }; }
  var _piO = plInspector; plInspector = function(){ _piO.apply(this, arguments); var it = PL.items[PL.sel]; if (!PL.on || !it || (PL.msel && PL.msel.length > 1)) return;
    var host = $('#ib .ib') || $('#ib .pli'); if (!host || host.querySelector('.ds-btn')) return;
    var b = el('button', { type: 'button', 'class': 'ds-btn', title: 'Dupliquer en ligne, en grille ou en cercle' }, null, '⧉ Copies en série…'); b.style.cssText = 'margin-top:6px;font:12px var(--fn,monospace);padding:6px 9px;border:1px solid var(--rule);border-radius:5px;background:transparent;color:inherit;cursor:pointer;width:100%';
    b.onclick = dsPanel; host.appendChild(b); };

  /* ── zones interdites ── */
  var Z = [];
  function zk(){ return PL.KEY + '-zones'; }
  function zLoad(){ try { Z = JSON.parse(localStorage.getItem(zk()) || '[]'); } catch(e){ Z = []; } if (!Array.isArray(Z)) Z = [];
    Z = Z.filter(function(z){ return z && isFinite(z.x) && isFinite(z.y) && z.w > 0 && z.h > 0; }).slice(0, 100).map(function(z){ return { x: +z.x, y: +z.y, w: +z.w, h: +z.h, nom: String(z.nom || 'Zone interdite').slice(0, 40) }; }); }
  function zSave(){ try { localStorage.setItem(zk(), JSON.stringify(Z)); } catch(e){} }
  function zDraw(){ var o = SOL.querySelector('#pp-zones'); if (o) o.remove(); if (!PL.on || !Z.length) return;
    var g = sv('g', { id: 'pp-zones' }), first = SOL.querySelector('#pl-layer'); SOL.insertBefore(g, first || null);
    Z.forEach(function(z, i){ var r = sv('rect', { 'class': 'z', x: z.x, y: z.y, width: z.w, height: z.h }, g); var t = sv('text', { x: z.x + 4, y: z.y + 11 }, g); t.textContent = '⛔ ' + z.nom;
      r.addEventListener('dblclick', function(ev){ ev.stopPropagation(); if (confirm('Retirer la zone « ' + z.nom + ' » ?')){ Z.splice(i, 1); zSave(); plDraw(); } }); }); }
  var _pdZ = plDraw; plDraw = function(){ var r = _pdZ.apply(this, arguments); zDraw(); return r; };
  // intersection segment / rectangle (plan)
  function segHits(a, b, z){ var x0 = z.x, y0 = z.y, x1 = z.x + z.w, y1 = z.y + z.h, t0 = 0, t1 = 1, dx = b[0] - a[0], dy = b[1] - a[1];
    var p = [-dx, dx, -dy, dy], q = [a[0] - x0, x1 - a[0], a[1] - y0, y1 - a[1]];
    for (var i = 0; i < 4; i++){ if (p[i] === 0){ if (q[i] < 0) return false; } else { var r = q[i] / p[i]; if (p[i] < 0){ if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } } }
    return true; }
  window.PP_ZONES = { list: function(){ return Z; }, hits: function(a, b){ return Z.filter(function(z){ return segHits(a, b, z); }).map(function(z){ return z.nom; }); } };
  var DRAW = null;
  function zDown(ev){ ev.stopPropagation(); ev.preventDefault(); var p0 = svgPt(ev), rc = sv('rect', { 'class': 'z', x: p0.x, y: p0.y, width: 0, height: 0, style: 'fill:rgba(198,40,40,.10);stroke:#C62828;stroke-dasharray:6 3' }, SOL);
    function mv(e2){ var p = svgPt(e2); rc.setAttribute('x', Math.min(p.x, p0.x)); rc.setAttribute('y', Math.min(p.y, p0.y)); rc.setAttribute('width', Math.abs(p.x - p0.x)); rc.setAttribute('height', Math.abs(p.y - p0.y)); }
    function up(e2){ window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); var p = svgPt(e2), w = Math.abs(p.x - p0.x), h = Math.abs(p.y - p0.y); rc.remove(); zStop();
      if (w > 8 && h > 8){ var nom = (prompt('Nom de la zone (passage public, sortie de secours…)', 'Zone interdite') || 'Zone interdite').trim().slice(0, 40);
        Z.push({ x: Math.round(Math.min(p.x, p0.x)), y: Math.round(Math.min(p.y, p0.y)), w: Math.round(w), h: Math.round(h), nom: nom || 'Zone interdite' }); zSave(); } plDraw(); }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); }
  function zStop(){ DRAW = null; document.documentElement.classList.remove('zn-draw'); SOL.removeEventListener('pointerdown', zDown, true); setTimeout(function(){ SOL.removeEventListener('click', stopC, true); }, 0); var b = $('#znBtn'); if (b) b.classList.remove('on'); }
  function stopC(ev){ ev.stopPropagation(); ev.preventDefault(); }
  function zStart(){ if (!PL.on){ show('sol'); plSet(true); } DRAW = 1; document.documentElement.classList.add('zn-draw'); SOL.addEventListener('pointerdown', zDown, true); SOL.addEventListener('click', stopC, true); var b = $('#znBtn'); if (b) b.classList.add('on'); }
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && DRAW) zStop(); });
  var grp = $('#pltools .grp'), cu = $('#cuBtn');
  if (grp){ var zb = el('button', { type: 'button', id: 'znBtn', title: 'Dessiner une zone que les câbles ne doivent pas traverser (glisser) ; double-clic sur une zone pour la retirer' }, null, '⛔ Zone interdite'); grp.insertBefore(zb, cu ? cu.nextSibling : grp.firstChild); zb.onclick = function(){ if (DRAW) zStop(); else zStart(); }; }
  zLoad();
  document.addEventListener('so-switch', function(){ zLoad(); });
  window.PP_SERIE = serie;
})();

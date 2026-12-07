/* Tracer un ruban LED point par point sur le plan sol.
   Clic = un point (aimanté à 5 cm), double-clic ou Entrée = terminer, Échap = annuler, Retour arrière = retirer le dernier point. */
(function(){
  'use strict';
  if (typeof svgs === 'undefined' || !svgs.sol || typeof PL === 'undefined' || typeof rbCalc !== 'function') return;
  var NS = 'http://www.w3.org/2000/svg', SOL = svgs.sol, STEP = PPM * 0.05;
  function $(s){ return document.querySelector(s); }
  function sv(tag, a, p){ var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; }
  function snap(v, o){ return o + Math.round((v - o) / STEP) * STEP; }
  function pt(ev){ var p = SOL.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; p = p.matrixTransform(SOL.getScreenCTM().inverse()); return [snap(p.x, OX), snap(p.y, OY)]; }
  var st = document.createElement('style');
  st.textContent = '.rb-trace #plot-sol{cursor:crosshair}#rbBar{position:fixed;z-index:7000;left:50%;transform:translateX(-50%);top:12px;background:#1C1A2B;color:#EDE9FF;border:1px solid #C9A227;border-radius:8px;padding:8px 10px;font:12px/1.4 system-ui,sans-serif;display:flex;gap:8px;align-items:center;flex-wrap:wrap;max-width:calc(100vw - 24px)}'
    + '#rbBar button{font:12px system-ui,sans-serif;padding:5px 9px;border-radius:4px;border:1px solid #5D597F;background:#2A2740;color:#EDE9FF;cursor:pointer}#rbBar button.go{background:#C9A227;color:#1C1408;border-color:#C9A227}'
    + '#rb-prev path{fill:none;stroke:#00897B;stroke-width:2;stroke-dasharray:5 3}#rb-prev circle{fill:#00897B}';
  document.head.appendChild(st);

  var TR = null;   // { p: [[x,y]…], hover: [x,y] }
  function info(){ var b = $('#rbBar span'); if (!b || !TR) return;
    var L = 0; for (var i = 1; i < TR.p.length; i++) L += Math.hypot(TR.p[i][0] - TR.p[i - 1][0], TR.p[i][1] - TR.p[i - 1][1]);
    b.textContent = TR.p.length ? TR.p.length + ' point' + (TR.p.length > 1 ? 's' : '') + ' · ' + (L / PPM).toFixed(2).replace('.', ',') + ' m — double-clic ou Entrée pour terminer' : 'Clique le début du ruban (côté entrée data).'; }
  function preview(){ var o = SOL.querySelector('#rb-prev'); if (o) o.remove(); if (!TR) return;
    var g = sv('g', { id: 'rb-prev', 'pointer-events': 'none' }, SOL), P = TR.p.concat(TR.hover ? [TR.hover] : []);
    if (P.length > 1) sv('path', { d: 'M' + P.map(function(p){ return p[0] + ' ' + p[1]; }).join('L') }, g);
    TR.p.forEach(function(p){ sv('circle', { cx: p[0], cy: p[1], r: 3.5 }, g); }); info(); }
  function down(ev){ if (!TR || ev.button > 0) return; ev.stopPropagation(); ev.preventDefault();
    var p = pt(ev), last = TR.p[TR.p.length - 1];
    if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < 1){ if (TR.p.length > 1) finish(); return; }   // deuxième clic au même endroit = fin
    TR.p.push(p); preview(); }
  function move(ev){ if (!TR) return; TR.hover = pt(ev); preview(); }
  function stopClick(ev){ if (TR){ ev.stopPropagation(); ev.preventDefault(); } }
  function key(ev){ if (!TR) return;
    if (ev.key === 'Escape'){ ev.preventDefault(); cancel(); }
    else if (ev.key === 'Enter'){ ev.preventDefault(); finish(); }
    else if (ev.key === 'Backspace'){ ev.preventDefault(); TR.p.pop(); preview(); } }
  function bar(){ var old = $('#rbBar'); if (old) old.remove(); if (!TR) return;
    var b = document.createElement('div'); b.id = 'rbBar'; b.setAttribute('role', 'status'); document.body.appendChild(b);
    b.appendChild(document.createElement('span'));
    var u = document.createElement('button'); u.type = 'button'; u.textContent = '↶ Point'; u.onclick = function(){ TR.p.pop(); preview(); }; b.appendChild(u);
    var f = document.createElement('button'); f.type = 'button'; f.className = 'go'; f.textContent = 'Terminer'; f.onclick = finish; b.appendChild(f);
    var c = document.createElement('button'); c.type = 'button'; c.textContent = 'Annuler'; c.onclick = cancel; b.appendChild(c); info(); }
  function start(){ if (!PL.on && typeof plSet === 'function'){ show('sol'); plSet(true); }
    TR = { p: [] }; document.documentElement.classList.add('rb-trace');
    SOL.addEventListener('pointerdown', down, true); SOL.addEventListener('pointermove', move); SOL.addEventListener('click', stopClick, true); SOL.addEventListener('dblclick', stopClick, true);
    document.addEventListener('keydown', key, true); bar(); preview(); }
  function end(){ TR = null; document.documentElement.classList.remove('rb-trace');
    SOL.removeEventListener('pointerdown', down, true); SOL.removeEventListener('pointermove', move); SOL.removeEventListener('click', stopClick, true); SOL.removeEventListener('dblclick', stopClick, true);
    document.removeEventListener('keydown', key, true); preview(); bar(); }
  function cancel(){ end(); }
  function finish(){ if (!TR) return; var P = TR.p; if (P.length < 2){ cancel(); return; }
    var D = T.ruban.ruban, x0 = P[0][0], y0 = P[0][1];
    var it = { t: 'ruban', uni: 6, addr: '', fid: null, x: x0, y: y0, rot: 0, lbl: '', pts: P.map(function(p){ return [Math.round((p[0] - x0) * 100) / 100, Math.round((p[1] - y0) * 100) / 100]; }),
      dens: D.dens, lpp: D.lpp, cut: D.cut, cpp: D.cpp, coins: 'soudure', dir: 1 };
    // mêmes réglages que le dernier ruban posé (même rouleau, en général)
    var prev = PL.items.filter(function(x){ return x.t === 'ruban'; }).pop(); if (prev) ['dens', 'lpp', 'cut', 'cpp', 'coins'].forEach(function(k){ if (prev[k] != null) it[k] = prev[k]; });
    rbCalc(it); end();
    PL.items.push(it); if (typeof window.PL_AUTOADDR === 'function') PL_AUTOADDR(it);
    PL.sel = PL.items.length - 1; PL.msel = []; plSave(); plDraw(); }
  window.RUBAN_TRACE = start;

  var grp = $('#pltools .grp');
  if (grp){ var b = document.createElement('button'); b.type = 'button'; b.id = 'rbBtn'; b.textContent = '〰 Tracer un ruban'; b.title = 'Poser un ruban LED point par point (aimanté à 5 cm)';
    b.onclick = function(){ if (TR) finish(); else start(); }; grp.insertBefore(b, grp.firstChild); }
})();

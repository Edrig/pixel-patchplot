/* Vues Face, Côté et 3D de l'implantation (lecture seule) : chaque pixel à sa place en mètres (pxWorld).
   Face : vue depuis le public, jardin à gauche, hauteur vers le haut.
   Côté : vue depuis le jardin, lointain à gauche, face à droite.
   3D : glisser pour tourner, molette ou pincement pour zoomer, double-clic pour revenir à la vue de départ. */
(function(){
  'use strict';
  if (typeof PL === 'undefined' || typeof pxWorld !== 'function' || !document.getElementById('tab-sol')) return;
  var NS = 'http://www.w3.org/2000/svg', VIEWS = [['face', 'Face'], ['cote', 'Côté'], ['3d', '3D']], CUR = null;
  function $(s, r){ return (r || document).querySelector(s); }
  function sv(tag, a, p){ var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; }
  function tx(p, x, y, s, o){ o = o || {}; var t = sv('text', { x: x, y: y, 'text-anchor': o.a || 'middle', 'font-family': 'DM Mono, monospace', 'font-size': o.fs || 11, fill: o.fill || '#5C4A28' }, p); t.textContent = s; return t; }
  var st = document.createElement('style');
  st.textContent = '#plot-vue{width:100%;min-width:0;height:auto;display:block;background:var(--paper,#F2EDE0);touch-action:none;user-select:none}#plot-vue[hidden]{display:none}.vue-3d #plot-vue{cursor:grab}.vue-3d #plot-vue:active{cursor:grabbing}'
    + '#vueInfo{font:11px var(--fn,monospace);color:var(--ink-mid,#5C4A28);padding:4px 2px}#vueInfo[hidden]{display:none}';
  document.head.appendChild(st);

  /* ── onglets ── */
  var bar = document.getElementById('tab-sol').parentNode, sol = document.getElementById('plot-sol');
  var svg = sv('svg', { id: 'plot-vue', 'class': 'plot', role: 'img', 'aria-label': 'Vue de l\'implantation', hidden: '' });
  sol.parentNode.insertBefore(svg, sol.nextSibling);
  var info = document.createElement('div'); info.id = 'vueInfo'; info.hidden = true; svg.parentNode.insertBefore(info, svg.nextSibling);
  var TB = {};
  VIEWS.forEach(function(v){ var b = document.createElement('button'); b.className = 'tab'; b.type = 'button'; b.setAttribute('role', 'tab'); b.id = 'tab-' + v[0]; b.setAttribute('aria-selected', 'false'); b.setAttribute('aria-controls', 'plot-vue'); b.textContent = v[1];
    b.addEventListener('click', function(){ open(v[0]); }); var lbl = bar.querySelector('.focus-tgl'); bar.insertBefore(b, lbl || null); TB[v[0]] = b; });
  function open(v){ CUR = v; if (typeof show === 'function') show('__vue');   // masque grill et sol (et sort du mode implantation)
    Object.keys(TB).forEach(function(k){ TB[k].setAttribute('aria-selected', k === v ? 'true' : 'false'); });
    svg.removeAttribute('hidden'); info.hidden = false; document.documentElement.classList.toggle('vue-3d', v === '3d'); draw(); }
  function closeV(){ CUR = null; svg.setAttribute('hidden', ''); info.hidden = true; document.documentElement.classList.remove('vue-3d'); Object.keys(TB).forEach(function(k){ TB[k].setAttribute('aria-selected', 'false'); }); }
  if (typeof show === 'function'){ var _showV = show; show = function(v){ if (v !== '__vue') closeV(); try { return _showV.apply(this, arguments); } catch(e){ if (v !== '__vue') throw e; } }; }
  ['tab-grill', 'tab-sol'].forEach(function(id){ var b = document.getElementById(id); if (b) b.addEventListener('click', closeV); });

  /* ── données : tous les éléments de l'implantation (ou du plan d'exemple) ── */
  function items(){ var L = (PL.items && PL.items.length) ? PL.items : []; if (!L.length && typeof plLoad === 'function'){ var keep = PL.items; try { plLoad(); L = PL.items; } finally { PL.items = keep; } }
    return L.filter(function(it){ var ty = T[it.t]; return ty && !ty.deco && it.t !== 'ext'; }); }
  function colorOf(it){ var u = (typeof UC !== 'undefined') && UC[it.uni]; return (u && u.c) || '#00897B'; }
  function collect(){ var out = [];
    items().forEach(function(it){ var P = pxWorld(it), c = colorOf(it), sy = T[it.t].sym; out.push({ it: it, P: P, c: c, line: ['tube', 'ruban', 'custom'].indexOf(sy) >= 0 && P.length > 1 && P.length <= 400, name: it.lbl || it.addr || T[it.t].n }); });
    return out; }
  function bounds(E, pick){ var a = [Infinity, -Infinity, Infinity, -Infinity];
    E.forEach(function(e){ e.P.forEach(function(p){ var q = pick(p); a[0] = Math.min(a[0], q[0]); a[1] = Math.max(a[1], q[0]); a[2] = Math.min(a[2], q[1]); a[3] = Math.max(a[3], q[1]); }); });
    if (!isFinite(a[0])) a = [-3, 3, 0, 2];
    return a; }

  /* ── vues à plat (face, côté) ── */
  function flat(kind){ svg.innerHTML = ''; var E = collect();
    var pick = kind === 'face' ? function(p){ return [p[0], p[2]]; } : function(p){ return [p[1], p[2]]; };
    var b = bounds(E, pick); b[2] = Math.min(b[2], 0); b[3] = Math.max(b[3], 2);   // toujours le sol et 2 m de haut
    var S = 81, pad = 1, W = (b[1] - b[0] + 2 * pad) * S, H = (b[3] - b[2] + 2 * pad) * S;
    svg.setAttribute('viewBox', [(b[0] - pad) * S, -(b[3] + pad) * S, W, H].join(' '));
    var g = sv('g', null, svg), fs = Math.max(9, W / 110);
    // quadrillage 1 m, sol en trait plein
    for (var x = Math.floor(b[0] - pad); x <= b[1] + pad; x++){ sv('line', { x1: x * S, y1: -(b[3] + pad) * S, x2: x * S, y2: -(b[2] - pad) * S, stroke: '#C8B888', 'stroke-width': x === 0 ? 1.2 : 0.5, 'stroke-dasharray': x === 0 ? '8 3 2 3' : '' }, g); }
    for (var z = Math.floor(b[2] - pad); z <= b[3] + pad; z++){ sv('line', { x1: (b[0] - pad) * S, y1: -z * S, x2: (b[1] + pad) * S, y2: -z * S, stroke: z === 0 ? '#1C1408' : '#C8B888', 'stroke-width': z === 0 ? 2 : 0.5 }, g); if (z > 0) tx(g, (b[0] - pad) * S + 4, -z * S - 3, z + ' m', { a: 'start', fs: fs * 0.85 }); }
    tx(g, (b[0] - pad) * S + 6, -(b[3] + pad) * S + fs * 1.4, kind === 'face' ? '← JARDIN' : '← LOINTAIN', { a: 'start', fs: fs });
    tx(g, (b[1] + pad) * S - 6, -(b[3] + pad) * S + fs * 1.4, kind === 'face' ? 'COUR →' : 'FACE →', { a: 'end', fs: fs });
    tx(g, (b[0] + b[1]) / 2 * S, -(b[3] + pad) * S + fs * 1.4, kind === 'face' ? 'VUE DE FACE (depuis le public)' : 'VUE DE CÔTÉ (depuis le jardin)', { fs: fs, fill: '#1C1408' });
    // éléments du fond vers l'avant : en face, les plus au lointain d'abord
    var depth = kind === 'face' ? function(p){ return p[1]; } : function(p){ return -p[0]; };
    E.sort(function(a, c){ return avg(a.P, depth) - avg(c.P, depth); });
    var r = Math.max(2, S * 0.025), n = 0;
    E.forEach(function(e){ var Q = e.P.map(pick);
      if (e.line && Q.length > 1) sv('path', { d: 'M' + Q.map(function(q){ return q[0] * S + ' ' + -q[1] * S; }).join('L'), fill: 'none', stroke: e.c, 'stroke-width': r * 2.6, 'stroke-opacity': '.18', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
      Q.forEach(function(q, i){ sv('circle', { cx: q[0] * S, cy: -q[1] * S, r: r, fill: i === 0 ? e.c : '#fff', stroke: e.c, 'stroke-width': r * 0.4 }, g); n++; });
      var top = Q.reduce(function(m, q){ return q[1] > m[1] ? q : m; }, Q[0]); tx(g, top[0] * S, -top[1] * S - r * 3, e.name, { fs: fs * 0.8, fill: e.c }); });
    info.textContent = E.length + ' élément' + (E.length > 1 ? 's' : '') + ' · ' + n + ' pixel' + (n > 1 ? 's' : '') + ' · carreaux de 1 m · la hauteur se règle dans l\'inspecteur (mode implantation)'; }
  function avg(P, f){ var s = 0; P.forEach(function(p){ s += f(p); }); return P.length ? s / P.length : 0; }

  /* ── 3D : projection en perspective, à la souris ou au doigt ── */
  var CAM = { yaw: -35, pitch: 28, zoom: 1 };
  function d3(){ svg.innerHTML = ''; var E = collect(), all = []; E.forEach(function(e){ all = all.concat(e.P); });
    var F = window.FOND && FOND.get && FOND.get(), b = [Infinity, -Infinity, Infinity, -Infinity, 0, 2];
    all.forEach(function(p){ b[0] = Math.min(b[0], p[0]); b[1] = Math.max(b[1], p[0]); b[2] = Math.min(b[2], p[1]); b[3] = Math.max(b[3], p[1]); b[4] = Math.min(b[4], p[2]); b[5] = Math.max(b[5], p[2]); });
    if (F && F.nojj){ var fx0 = (F.x - OX) / PPM, fy0 = (F.y - OY) / PPM; b[0] = Math.min(b[0], fx0); b[1] = Math.max(b[1], fx0 + F.w * F.k / PPM); b[2] = Math.min(b[2], fy0); b[3] = Math.max(b[3], fy0 + F.h * F.k / PPM); }
    if (!isFinite(b[0])){ b = [-3, 3, 0, 4, 0, 2]; }
    var cx = (b[0] + b[1]) / 2, cy = (b[2] + b[3]) / 2, cz = (b[4] + b[5]) / 2, R = Math.max(b[1] - b[0], b[3] - b[2], b[5] - b[4], 2);
    var ya = CAM.yaw * Math.PI / 180, pa = CAM.pitch * Math.PI / 180, cyw = Math.cos(ya), syw = Math.sin(ya), cp = Math.cos(pa), sp = Math.sin(pa), dist = R * 1.7 / CAM.zoom, Wv = 1000, Hv = 600, fz = 900;
    function proj(p){ var x = p[0] - cx, y = p[1] - cy, z = p[2] - cz;   // monde : X cour, Y face, Z haut → caméra
      var x1 = x * cyw - y * syw, y1 = x * syw + y * cyw;   // tour autour de la verticale
      var depth = y1 * cp + z * sp, up = z * cp - y1 * sp;   // inclinaison
      var d = dist + depth; if (d < 0.1) d = 0.1; var k = fz / d; return [Wv / 2 + x1 * k, Hv / 2 - up * k, d, k]; }
    svg.setAttribute('viewBox', '0 0 ' + Wv + ' ' + Hv);
    var g = sv('g', null, svg);
    // sol : fond de plan s'il y en a un, quadrillage de 1 m
    if (F && F.nojj && F.src){ var c0 = proj([(F.x - OX) / PPM, (F.y - OY) / PPM, 0]), c1 = proj([(F.x - OX) / PPM + F.w * F.k / PPM, (F.y - OY) / PPM, 0]), c2 = proj([(F.x - OX) / PPM + F.w * F.k / PPM, (F.y - OY) / PPM + F.h * F.k / PPM, 0]), c3 = proj([(F.x - OX) / PPM, (F.y - OY) / PPM + F.h * F.k / PPM, 0]);
      sv('path', { d: 'M' + [c0, c1, c2, c3].map(function(c){ return c[0] + ' ' + c[1]; }).join('L') + 'z', fill: '#E8DFC8', stroke: '#9B8560', 'stroke-width': 1 }, g); }
    var gx0 = Math.floor(b[0]) - 1, gx1 = Math.ceil(b[1]) + 1, gy0 = Math.floor(b[2]) - 1, gy1 = Math.ceil(b[3]) + 1;
    for (var x = gx0; x <= gx1; x++){ var a1 = proj([x, gy0, 0]), a2 = proj([x, gy1, 0]); sv('line', { x1: a1[0], y1: a1[1], x2: a2[0], y2: a2[1], stroke: x === 0 ? '#9B8560' : '#C8B888', 'stroke-width': x === 0 ? 1.2 : 0.6 }, g); }
    for (var y = gy0; y <= gy1; y++){ var a3 = proj([gx0, y, 0]), a4 = proj([gx1, y, 0]); sv('line', { x1: a3[0], y1: a3[1], x2: a4[0], y2: a4[1], stroke: '#C8B888', 'stroke-width': 0.6 }, g); }
    var lj = proj([gx0, (gy0 + gy1) / 2, 0]), lc = proj([gx1, (gy0 + gy1) / 2, 0]), ll = proj([0, gy0, 0]), lf = proj([0, gy1, 0]);
    tx(g, lj[0], lj[1], 'JARDIN', { fs: 11 }); tx(g, lc[0], lc[1], 'COUR', { fs: 11 }); tx(g, ll[0], ll[1], 'LOINTAIN', { fs: 11 }); tx(g, lf[0], lf[1], 'FACE', { fs: 11 });
    // pixels, du plus loin au plus près ; fil de chaque élément
    var dots = [], n = 0;
    E.forEach(function(e){ var Q = e.P.map(proj);
      if (e.line && Q.length > 1) sv('path', { d: 'M' + Q.map(function(q){ return q[0] + ' ' + q[1]; }).join('L'), fill: 'none', stroke: e.c, 'stroke-width': 3, 'stroke-opacity': '.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
      e.P.forEach(function(p, i){ var q = Q[i]; if (p[2] > 0.01){ var f0 = proj([p[0], p[1], 0]); if (i === 0 || i === e.P.length - 1) sv('line', { x1: q[0], y1: q[1], x2: f0[0], y2: f0[1], stroke: e.c, 'stroke-width': 0.5, 'stroke-opacity': '.35', 'stroke-dasharray': '3 3' }, g); }
        dots.push({ q: q, c: e.c, first: i === 0 }); n++; }); });
    dots.sort(function(a, c){ return c.q[2] - a.q[2]; });
    dots.forEach(function(d){ var r = Math.max(1.2, Math.min(5, d.q[3] * 0.022)); sv('circle', { cx: d.q[0], cy: d.q[1], r: r, fill: d.first ? d.c : '#fff', stroke: d.c, 'stroke-width': Math.max(0.5, r * 0.35) }, g); });
    E.forEach(function(e){ var top = e.P.reduce(function(m, p){ return p[2] > m[2] ? p : m; }, e.P[0]), q = proj(top); tx(g, q[0], q[1] - 9, e.name, { fs: 10, fill: e.c }); });
    info.textContent = E.length + ' élément' + (E.length > 1 ? 's' : '') + ' · ' + n + ' pixels · glisser pour tourner, molette ou pincement pour zoomer, double-clic pour recadrer'; }

  // rotation / zoom
  var drag = null, pinch = null, ptrs = {};
  svg.addEventListener('pointerdown', function(e){ if (CUR !== '3d') return; ptrs[e.pointerId] = [e.clientX, e.clientY]; svg.setPointerCapture(e.pointerId);
    var ids = Object.keys(ptrs); if (ids.length === 2){ var a = ptrs[ids[0]], b = ptrs[ids[1]]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: CAM.zoom }; drag = null; } else drag = { x: e.clientX, y: e.clientY, yaw: CAM.yaw, pitch: CAM.pitch }; });
  svg.addEventListener('pointermove', function(e){ if (CUR !== '3d' || !ptrs[e.pointerId]) return; ptrs[e.pointerId] = [e.clientX, e.clientY];
    var ids = Object.keys(ptrs);
    if (pinch && ids.length === 2){ var a = ptrs[ids[0]], b = ptrs[ids[1]]; CAM.zoom = Math.max(0.3, Math.min(6, pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / (pinch.d || 1))); d3(); return; }
    if (!drag) return; CAM.yaw = drag.yaw + (e.clientX - drag.x) * 0.4; CAM.pitch = Math.max(-5, Math.min(89, drag.pitch + (e.clientY - drag.y) * 0.3)); d3(); });
  function up(e){ delete ptrs[e.pointerId]; if (Object.keys(ptrs).length < 2) pinch = null; if (!Object.keys(ptrs).length) drag = null; }
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('wheel', function(e){ if (CUR !== '3d') return; e.preventDefault(); CAM.zoom = Math.max(0.3, Math.min(6, CAM.zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12))); d3(); }, { passive: false });
  svg.addEventListener('dblclick', function(){ if (CUR !== '3d') return; CAM = { yaw: -35, pitch: 28, zoom: 1 }; d3(); });

  function draw(){ if (!CUR) return; if (CUR === '3d') d3(); else flat(CUR); }
  if (typeof plSave === 'function'){ var _psV = plSave; plSave = function(){ var r = _psV.apply(this, arguments); if (CUR) draw(); return r; }; }
  document.addEventListener('so-switch', draw);
  window.VUES = { open: open, draw: draw, close: closeV };
})();

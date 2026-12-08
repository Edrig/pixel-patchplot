/* Extras communs Jack Jack / Toï Toï :
   1. lien partageable de l'implantation sol
   2. fiche technique PDF
   3. focus éditable (poignée + inspecteur)
   4. mode hors ligne (service worker) */
(function(){
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '');
  var TITLE = (document.querySelector('.title-main') || {}).textContent || document.title;
  var SHORT = /toï toï|toi toi/i.test(TITLE) ? 'Toï Toï' : /jack jack/i.test(TITLE) ? 'Jack Jack' : 'PatchPlot';
  var FK = 'focus-edit:' + location.pathname;
  // visiteur sans accès régie : plan de base et patch seulement (voir regie.js)
  var VISITOR = function(){ return document.documentElement.classList.contains('visitor'); };
  if (VISITOR() && typeof plSet === 'function'){ var _plSetV = plSet; plSet = function(on){ if (on && VISITOR()) return; return _plSetV.apply(this, arguments); }; }
  function $(s, r){ return (r || document).querySelector(s); }
  function el(tag, attrs, parent, html){
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs){ if (k === 'style') n.style.cssText = attrs[k]; else if (k.slice(0,2) === 'on') n[k] = attrs[k]; else n.setAttribute(k, attrs[k]); }
    if (html != null) n.innerHTML = html;
    if (parent) parent.appendChild(n);
    return n;
  }
  function sv(tag, attrs, parent){ var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }

  // ── styles ──
  el('style', null, document.head).textContent = [
    '.x-toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:8000;background:#1C1A2B;color:#EDE9FF;border:1px solid #C9A227;border-radius:8px;padding:10px 14px;font:13px/1.4 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35);max-width:min(560px,calc(100vw - 24px));display:flex;gap:10px;align-items:center;flex-wrap:wrap}',
    '.x-toast button{font:12px system-ui,sans-serif;padding:4px 9px;border-radius:4px;border:1px solid #5D597F;background:#2A2740;color:#EDE9FF;cursor:pointer}',
    '.x-toast button.go{background:#C9A227;border-color:#C9A227;color:#1C1A2B;font-weight:700}',
    '.x-toast input{flex:1;min-width:220px;font:11px var(--fn,monospace);padding:4px 6px;border-radius:3px;border:1px solid #5D597F;background:#0E0C17;color:#EDE9FF}',
    '.x-banner{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9500;width:min(480px,92vw);box-sizing:border-box;display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:18px 18px 14px;border:1.5px solid #6A1B9A;background:#F3E5F5;color:#3A1450;font:14px/1.5 system-ui,sans-serif;border-radius:10px;box-shadow:0 0 0 100vmax rgba(20,10,30,.45),0 10px 30px rgba(0,0,0,.35)}',
    '.x-banner>span{flex:1 1 100%}.x-banner button{flex:1 1 0;padding:9px 12px!important;font-size:14px!important}',
    'body.dark .x-banner{background:#2A1D3A;color:#F1E4FF;border-color:#B794FF}',
    '.x-banner b{font-weight:700}.x-banner .sp{flex:1}',
    '.x-banner button{font:12px system-ui,sans-serif;padding:5px 11px;border-radius:4px;border:1px solid #6A1B9A;background:#fff;color:#3A1450;cursor:pointer}',
    '.x-banner button.go{background:#6A1B9A;color:#fff}',
    '.theme-btn.x-fiche{margin-left:6px}',
    '.fe-h{cursor:grab;touch-action:none}.fe-h:active{cursor:grabbing}',
    'svg.plot .plitem{touch-action:none}',
    '@media(max-width:600px){.theme-btn.x-fiche{margin:4px 4px 0 0}.x-banner{font-size:12px}}',
    '.fe-box{margin-top:8px;border-top:1px dashed var(--rule);padding-top:6px}',
    '.fe-box .fe-t{font:600 10px var(--fn,monospace);letter-spacing:.08em;text-transform:uppercase;color:var(--gold,#B8860B);margin-bottom:4px}',
    '.fe-box .fe-r{display:grid;grid-template-columns:1fr 80px;gap:4px 8px;align-items:center;font:11px var(--fn,monospace)}',
    '.fe-box input{font:11px var(--fn,monospace);width:100%;box-sizing:border-box;padding:2px 4px;border:1px solid var(--rule);background:var(--paper);color:var(--ink)}',
    '.fe-box .fe-n{font:10px/1.35 system-ui,sans-serif;color:var(--ink-light);margin-top:5px}',
    '.fe-box button{margin-top:6px;font:10px var(--fn,monospace);padding:3px 8px;border:1px solid var(--ink);background:var(--paper);color:var(--ink);cursor:pointer;border-radius:2px}',
    '.ge-btn{margin-left:auto;font:11px var(--fn,monospace);padding:4px 9px;border:1px solid var(--ink);background:var(--paper);color:var(--ink);cursor:pointer;border-radius:2px}',
    '.ge-btn.on{background:#6A1B9A;border-color:#6A1B9A;color:#fff}',
    '.ge-tools{display:none;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 4px 8px;border-bottom:1px dashed var(--rule);margin-bottom:4px;font:11px var(--fn,monospace)}',
    'body.ge-on .ge-tools{display:flex}',
    '.ge-tools button,.ge-tools select,.ge-tools input{font:11px var(--fn,monospace);border:1px solid var(--ink);background:var(--paper);color:var(--ink);padding:3px 7px;border-radius:2px}',
    '.ge-tools .hint{color:var(--ink-light);font-size:10px;width:100%}',
    'body.ge-on #plot-grill .fixture-group{cursor:move;touch-action:none}',
    '.nav-x.on{background:#6A1B9A;border-color:#6A1B9A;color:#fff}',
    '#inspector .ih{flex-wrap:wrap;row-gap:4px}',
    '.so-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:4px 4px 8px;margin-bottom:4px;border-bottom:1px dashed var(--rule);font:11px var(--fn,monospace)}',
    '.so-bar .so-l{color:var(--ink-light);text-transform:uppercase;letter-spacing:.06em;font-size:10px}',
    '.so-bar button,.so-bar input{font:11px var(--fn,monospace);border:1px solid var(--ink);background:var(--paper);color:var(--ink);padding:3px 8px;border-radius:2px;cursor:pointer}',
    '.so-bar .so-t.on{background:#00695C;border-color:#00695C;color:#fff}',
    '.fe-reset-all{margin-left:8px;font:10px var(--fn,monospace);background:none;border:none;color:var(--gold,#B8860B);text-decoration:underline;cursor:pointer;padding:0}',
    '#fiche{display:none}',
    '@media print{',
    '  body.print-fiche>*:not(#fiche){display:none!important}',
    '  body.print-fiche{background:#fff!important}',
    '  body.print-fiche #fiche{display:block}',
    '  #fiche{font:9px/1.35 "DM Sans",system-ui,sans-serif;color:#1C1408}',
    '  #fiche .fp{break-after:page;page-break-after:always}',
    '  #fiche .fqr{text-align:center;font-size:11px;color:#1C1408;padding-top:6mm}#fiche .fqr svg{display:block;margin:0 auto 5mm}#fiche .fqr p{margin:2mm 0}',
    '  #fiche .fp:last-child{break-after:auto;page-break-after:auto}',
    '  #fiche .fh{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:1.5px solid #1C1408;padding-bottom:4px;margin-bottom:6px}',
    '  #fiche .fh h1{font:700 17px "Playfair Display",Georgia,serif;margin:0}',
    '  #fiche .fh h1 em{font-weight:400;color:#8B6914}',
    '  #fiche .fh .m{font:9px "DM Mono",monospace;color:#5C4A28;text-align:right}',
    '  #fiche h2{font:700 11px "DM Mono",monospace;letter-spacing:.06em;text-transform:uppercase;margin:8px 0 4px}',
    '  #fiche svg{width:100%;height:auto;max-height:165mm;display:block}',
    '  #fiche .fp.pl{height:186mm;display:flex;flex-direction:column;overflow:hidden}',
    '  #fiche .fp.pl>svg{flex:1 1 0;min-height:0;max-height:none;height:auto}',
    '  #fiche .fp.pl>*:not(svg){flex:none}',
    '  #fiche .side{display:grid;grid-template-columns:1fr auto;gap:0 8mm;align-items:start}',
    '  #fiche table{border-collapse:collapse;width:100%;font:8px "DM Mono",monospace}',
    '  #fiche th,#fiche td{border-bottom:.5px solid #C8B888;padding:1.5px 4px;text-align:left;vertical-align:top}',
    '  #fiche th{background:#E8DFC8;font-weight:500}',
    '  #fiche .cols{columns:2;column-gap:8mm}',
    '  #fiche .lg{display:flex;flex-wrap:wrap;gap:3px 12px;font:8px "DM Mono",monospace;margin-top:4px}',
    '  #fiche .lg i{display:inline-block;width:9px;height:9px;border:1px solid;border-radius:2px;margin-right:3px;vertical-align:-1px}',
    '  #fiche .note{font-size:8.5px;color:#5C4A28}',
    '  #fiche .gp-top{display:flex;flex-wrap:wrap;gap:2mm 6mm;font:9px "DM Mono",monospace;margin-bottom:2mm}#fiche .gp-top b{font-weight:700}',
    '  #fiche .gp-b{display:inline-block;border:.4mm solid #1C1408;border-radius:2mm;padding:0 2mm;font-weight:700}',
    '  #fiche .gp-cols{display:grid;grid-template-columns:1fr 1fr;gap:0 7mm;align-items:start}#fiche .gp-cols h2{margin-top:3mm}',
    '  #fiche .gp-x{font-size:8.5px;margin:1mm 0}#fiche .gp-x b{font-weight:700}',
    '  #fiche .gp2-n{font:700 20px "Playfair Display",Georgia,serif;margin:0 0 1.5mm}#fiche .gp2-b{columns:2;column-gap:8mm;margin-top:2mm;border-top:.4mm solid #C8B888;padding-top:1mm}#fiche .gp2-b h2{break-after:avoid}#fiche .gp2-b table{break-inside:auto}',
    '  #fiche .gp2-w{display:grid;grid-template-columns:1.6fr 1fr;gap:0 6mm;align-items:start}#fiche .gp2-l svg{width:100%;max-height:140mm}#fiche .gp2-t{font:700 9px "DM Mono",monospace;text-transform:uppercase;letter-spacing:.06em;margin-bottom:1mm}',
    '  #fiche .gp2-r .gp-cols{display:block}#fiche .gp2-r h2{margin-top:2.5mm}#fiche .gp2-r table{font-size:7.5px}',
    '  @page{size:A4 landscape;margin:9mm}',
    '}'
  ].join('\n');

  var toast0 = toast; window.toast = function(){ return toast0.apply(null, arguments); };
  function toast(html, buttons, ms){
    var old = $('.x-toast'); if (old) old.remove();
    var t = el('div', { 'class': 'x-toast', role: 'status' }, document.body, html);
    (buttons || []).forEach(function(b){ var x = el('button', b.go ? { 'class': 'go' } : null, t); x.textContent = b.t; x.onclick = function(){ if (b.f) b.f(); t.remove(); }; });
    var x = el('button', { 'aria-label': 'Fermer' }, t); x.textContent = '✕'; x.onclick = function(){ t.remove(); };
    if (ms !== 0) setTimeout(function(){ if (t.parentNode) t.remove(); }, ms || 6000);
    return t;
  }

  /* ════════ 3. FOCUS ÉDITABLE ════════ */
  function fkey(f){ if (f._add != null) return '+' + f._add; var o = f._orig || f; return f.v + '|' + f.addr + '|' + o.x + '|' + o.y; }
  function loadFO(){ try { return JSON.parse(localStorage.getItem(FK) || '{}'); } catch(e){ return {}; } }
  function saveFO(o){ try { if (Object.keys(o).length) localStorage.setItem(FK, JSON.stringify(o)); else localStorage.removeItem(FK); } catch(e){} }
  function usesAim(f){ return f._orig ? f._orig.aim != null : f.aim != null; }
  function beamOf(o){ return o.beam || BEAM[o.t]; }
  function aimDeg(o){ return (o.aim != null ? o.aim : o.rot) || 0; }
  function norm(a){ a = Math.round(a) % 360; return a < 0 ? a + 360 : a; }

  // rotation du symbole + focus redessiné sur place
  function refreshFx(idx){
    var f = F[idx], g = groups[idx];
    var w = g && g.querySelector('g.fxrot');
    if (w) w.setAttribute('transform', 'rotate(' + (f.rot || 0) + ' ' + (f._bx != null ? f._bx : f.x) + ' ' + (f._by != null ? f._by : f.y) + ')');
    var old = document.querySelector('.focus[data-i="' + idx + '"]'), layer = old ? old.parentNode : document.querySelector('#plot-' + f.v + ' > .focus-layer');
    if (!layer) return;
    var n = drawFocus(layer, f, UC[f.uni], idx);
    if (n){ if (old){ layer.insertBefore(n, old); if (old.classList.contains('fsel')) n.classList.add('fsel'); } }
    if (old) old.remove();
  }
  function storeFx(idx){
    var f = F[idx], o = loadFO(), k = fkey(f), ori = f._orig || {}, d = {};
    if (f._add != null){ var a = (o['+'] || [])[f._add]; if (a){ a.x = f.x; a.y = f.y; a.rot = f.rot || 0; a.aim = f.aim; a.throw = f.throw; a.beam = f.beam; } saveFO(o); resetAllLink(); return; }
    if (f.x !== ori.x) d.x = f.x; if (f.y !== ori.y) d.y = f.y;
    if ((f.rot || 0) !== (ori.rot || 0)) d.rot = f.rot || 0;
    if (f.aim != null && f.aim !== ori.aim) d.aim = f.aim;
    if ((f.throw || 1) !== (ori.throw || 1)) d.throw = f.throw;
    if (f.beam && f.beam !== ori.beam) d.beam = f.beam;
    if (Object.keys(d).length) o[k] = d; else delete o[k];
    saveFO(o); resetAllLink();
  }
  function resetFx(idx){
    var f = F[idx], ori = f._orig || {};
    f.rot = ori.rot; f.aim = ori.aim; f.throw = ori.throw; f.beam = ori.beam;
    var o = loadFO(), k = fkey(f);
    if (f._add != null) storeFx(idx);
    else if (o[k]){ ['rot','aim','throw','beam'].forEach(function(p){ delete o[k][p]; }); if (!Object.keys(o[k]).length) delete o[k]; saveFO(o); }
    refreshFx(idx); resetAllLink();
  }

  // poignée en bout de cône
  var HL = { grill: null, sol: null }, CUR = -1;
  function handleLayer(v){
    var s = svgs[v]; if (!HL[v] || HL[v].parentNode !== s) HL[v] = sv('g', { 'class': 'fe-layer' }, s);
    s.appendChild(HL[v]); return HL[v];
  }
  function clearHandles(){ for (var v in HL) if (HL[v]) HL[v].textContent = ''; }
  function endPoint(o){
    var L = FOCUS_LEN * (o.throw || 1), a = aimDeg(o) * Math.PI / 180;
    return { x: o.x - Math.sin(a) * L, y: o.y + Math.cos(a) * L, L: L };
  }
  function drawHandle(layer, o, onDrag, onEnd){
    var p = endPoint(o);
    var line = sv('line', { x1: o.x, y1: o.y, x2: p.x, y2: p.y, stroke: '#C9A227', 'stroke-width': 1.2, 'stroke-dasharray': '3 3', 'pointer-events': 'none' }, layer);
    var h = sv('g', { 'class': 'fe-h', tabindex: 0, role: 'slider', 'aria-label': 'Orientation et portée du focus' }, layer);
    sv('circle', { cx: p.x, cy: p.y, r: 11, fill: 'rgba(201,162,39,.18)', stroke: 'none' }, h);
    var c = sv('circle', { cx: p.x, cy: p.y, r: 6.5, fill: '#F3D77A', stroke: '#6B4E00', 'stroke-width': 1.5 }, h);
    var title = sv('title', {}, h); title.textContent = 'Glisser pour orienter le focus et régler la portée (Alt : sans aimantation)';
    h.addEventListener('click', function(ev){ ev.stopPropagation(); });
    h.addEventListener('pointerdown', function(ev){
      ev.stopPropagation(); ev.preventDefault();
      var svg = layer.ownerSVGElement;
      function mv(e2){
        var pt = svg.createSVGPoint(); pt.x = e2.clientX; pt.y = e2.clientY; pt = pt.matrixTransform(svg.getScreenCTM().inverse());
        var vx = pt.x - o.x, vy = pt.y - o.y, d = Math.hypot(vx, vy); if (d < 8) return;
        var a = Math.atan2(-vx, vy) * 180 / Math.PI; if (!e2.altKey) a = Math.round(a / 5) * 5;
        var th = Math.max(.15, Math.min(4, d / FOCUS_LEN)); if (!e2.altKey) th = Math.round(th * 20) / 20;
        onDrag(norm(a), th);
        var q = endPoint(o); line.setAttribute('x2', q.x); line.setAttribute('y2', q.y);
        h.querySelectorAll('circle').forEach(function(ci){ ci.setAttribute('cx', q.x); ci.setAttribute('cy', q.y); });
      }
      function up(){ window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); onEnd(); }
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    });
    return h;
  }
  function showHandle(idx){
    clearHandles(); CUR = idx;
    if (idx < 0 || PL.on || !(window.GE && GE.on && F[idx].v === 'grill')) return;
    var f = F[idx]; if (!BEAM[f.t]) return;
    drawHandle(handleLayer(f.v), f, function(a, th){
      if (usesAim(f)) f.aim = a; else f.rot = a;
      f.throw = th; refreshFx(idx); fillBox(idx);
    }, function(){ storeFx(idx); });
  }

  // bloc « Focus » dans l'inspecteur
  function fmtM(th){ return (th * FOCUS_LEN / PPM).toFixed(1); }
  function focusBox(target, o, onChange, onReset, isPL){
    var b = el('div', { 'class': 'fe-box' }, target);
    el('div', { 'class': 'fe-t' }, b).textContent = 'Focus';
    var r = el('div', { 'class': 'fe-r' }, b);
    function row(lbl, val, step, cb){ el('span', null, r).textContent = lbl; var x = el('input', { type: 'number', step: step, value: val }, r); x.addEventListener('input', function(){ var n = parseFloat(x.value); if (!isNaN(n)) cb(n); }); return x; }
    var iA = row('Orientation (°)', aimDeg(o), 5, function(n){ onChange({ a: norm(n) }); });
    var iL = row('Portée (m)', fmtM(o.throw || 1), .1, function(n){ onChange({ th: Math.max(.15, Math.min(4, n * PPM / FOCUS_LEN)) }); });
    var iB = row('Ouverture (°)', beamOf(o), 1, function(n){ onChange({ b: Math.max(1, Math.min(90, n)) }); });
    if (onReset){ var rb = el('button', null, b); rb.textContent = 'Réinitialiser le focus'; rb.onclick = onReset; }
    b._set = function(o2){ if (document.activeElement !== iA) iA.value = aimDeg(o2); if (document.activeElement !== iL) iL.value = fmtM(o2.throw || 1); if (document.activeElement !== iB) iB.value = beamOf(o2); };
    return b;
  }
  var BOX = null;
  function fillBox(idx){ if (BOX && BOX.isConnected && CUR === idx) BOX._set(F[idx]); }
  function addBox(idx){
    BOX = null; var f = F[idx]; if (!BEAM[f.t]) return;
    if (!(window.GE && GE.on && f.v === 'grill')){
      // lecture seule hors mode édition
      var host0 = $('#ib .ib') || $('#ib'), b0 = el('div', { 'class': 'fe-box' }, host0);
      el('div', { 'class': 'fe-t' }, b0).textContent = 'Focus';
      var r0 = el('div', { 'class': 'fe-r' }, b0);
      [['Orientation', norm(aimDeg(f)) + '°'], ['Portée', fmtM(f.throw || 1) + ' m'], ['Ouverture', beamOf(f) + '°']].forEach(function(x){ el('span', null, r0).textContent = x[0]; el('span', null, r0).textContent = x[1]; });
      return;
    }
    var host = $('#ib .ib') || $('#ib');
    BOX = focusBox(host, f, function(c){
      if (c.a != null){ if (usesAim(f)) f.aim = c.a; else f.rot = c.a; }
      if (c.th != null) f.throw = c.th;
      if (c.b != null) f.beam = c.b;
      refreshFx(idx); storeFx(idx); showHandle(idx);
    }, function(){ resetFx(idx); showHandle(idx); BOX._set(F[idx]); });
  }
  // branchement sur la sélection
  var _pick = pick;
  pick = function(idx){ _pick(idx); if (!PL.on){ showHandle(idx); addBox(idx); } };
  window.pick = pick;
  var _clear = clear;
  clear = function(){ _clear(); clearHandles(); CUR = -1; };
  window.clear = clear;
  ['grill','sol'].forEach(function(v){ svgs[v].addEventListener('click', function(){ if (!PL.on){ clearHandles(); CUR = -1; } }); });
  if (typeof msRender === 'function'){ var _ms = msRender; msRender = function(){ _ms(); clearHandles(); CUR = -1; }; }
  // implantation : poignée sur l'élément sélectionné
  var _pd = plDraw;
  plDraw = function(){
    _pd();
    if (!PL.on || PL.sel < 0 || PL.msel.length > 1) return;
    var it = PL.items[PL.sel]; if (!it || !BEAM[it.t]) return;
    var o = { t: it.t, v: 'sol', x: it.x, y: it.y, rot: it.rot, throw: it.throw, beam: it.beam };
    drawHandle(PL.layer, o, function(a, th){ it.rot = a; it.throw = th; o.rot = a; o.throw = th; plDraw(); }, function(){ plSave(); });
    var host = $('#ib .ib');
    if (host && !host.querySelector('.fe-box')){
      focusBox(host, o, function(c){ if (c.a != null) it.rot = c.a; if (c.th != null) it.throw = c.th; if (c.b != null) it.beam = c.b; plSave(); plDraw(); }, null, true);
    } else if (host){ var bx = host.querySelector('.fe-box'); if (bx && bx._set) bx._set(o); }
  };
  // la poignée de l'implantation suit les re-rendus de l'inspecteur
  // lien « réinitialiser tous les focus »
  function resetAllLink(){
    var lbl = $('.focus-tgl'); if (!lbl) return;
    var a = $('.fe-reset-all');
    var fo = loadFO(), n = Object.keys(fo).filter(function(k){ var v = fo[k]; return k !== '+' && v && (v.rot != null || v.aim != null || v.throw != null || v.beam != null); }).length;
    if (!n){ if (a) a.remove(); return; }
    if (!a){ a = el('button', { 'class': 'fe-reset-all', type: 'button' }); lbl.parentNode.insertBefore(a, lbl.nextSibling); a.onclick = function(){
      var o2 = loadFO(); Object.keys(o2).forEach(function(k){ if (k === '+') return; ['rot','aim','throw','beam'].forEach(function(p){ delete o2[k][p]; }); if (!Object.keys(o2[k]).length) delete o2[k]; }); saveFO(o2);
      F.forEach(function(f, i){ if (f._add != null) return; if (f._orig){ var o = f._orig; if (f.rot !== o.rot || f.aim !== o.aim || f.throw !== o.throw || f.beam !== o.beam){ f.rot = o.rot; f.aim = o.aim; f.throw = o.throw; f.beam = o.beam; refreshFx(i); } } });
      if (window.GE && GE.moved) GE.moved();
      if (CUR >= 0){ showHandle(CUR); if (BOX) BOX._set(F[CUR]); } resetAllLink(); toast('Focus remis comme sur le plan.'); }; }
    a.textContent = '↺ ' + n + ' focus modifié' + (n > 1 ? 's' : '') + ' — réinitialiser';
  }
  resetAllLink();
  function applyFO(o){
    saveFO(o || {});
    F.forEach(function(f, i){
      var ori = f._orig || {}, v = (o || {})[fkey(f)] || {}, before = [f.rot, f.aim, f.throw, f.beam].join();
      f.rot = v.rot != null ? v.rot : ori.rot; f.aim = v.aim != null ? v.aim : ori.aim; f.throw = v.throw != null ? v.throw : ori.throw; f.beam = v.beam != null ? v.beam : ori.beam;
      if ([f.rot, f.aim, f.throw, f.beam].join() !== before) refreshFx(i);
    });
    if (CUR >= 0){ showHandle(CUR); if (BOX && BOX.isConnected) BOX._set(F[CUR]); }
    resetAllLink();
  }
  // (import CSV : voir « CSV DU PATCH » plus bas)

  function rDate(){ var im = null; try { im = JSON.parse(localStorage.getItem(PL.KEY) || 'null'); } catch(e){} return (($('#plDate') || {}).value) || (im && im.date) || ''; }

  function lsx(k, v){ try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch(e){} return null; }

  /* ════════ 7. MULTI-SÉLECTION AU DOIGT ════════ */
  window.MULTI_ON = false;
  var mBtn = el('button', { type: 'button', 'class': 'nav-x', id: 'multiBtn', title: 'Sélection multiple (tactile) : chaque toucher ajoute ou retire un élément' });
  mBtn.textContent = '⧉';
  var sc = $('#selClear'); if (sc) sc.parentNode.insertBefore(mBtn, sc);
  function setMulti(on){
    window.MULTI_ON = on; mBtn.classList.toggle('on', on); document.body.classList.toggle('multi-on', on);
    if (on) toast('Sélection multiple : touchez les projecteurs à ajouter ou retirer.' + (PL.on ? ' Pour déplacer le groupe, désactivez ⧉ puis glissez un élément sélectionné.' : '') + ' ⧉ pour terminer.', [], 5000);
  }
  mBtn.onclick = function(){ setMulti(!window.MULTI_ON); };
  // appui long sur un projecteur : passe en sélection multiple
  ['grill', 'sol'].forEach(function(v){
    var timer = null, start = null;
    svgs[v].addEventListener('pointerdown', function(ev){
      if (ev.pointerType !== 'touch' || window.MULTI_ON || (window.GE && GE.on && v === 'grill')) return;
      var g = ev.target.closest && ev.target.closest('.fixture-group'); if (!g) return;
      start = { x: ev.clientX, y: ev.clientY };
      timer = setTimeout(function(){ timer = null; setMulti(true);
        if (PL.on){ if (PL.sel >= 0 && PL.msel.indexOf(PL.sel) < 0) PL.msel = [PL.sel]; plDraw(); }
        else { var i = groups.indexOf(g); if (i >= 0 && !sel) pick(i); }
        if (navigator.vibrate) navigator.vibrate(30); lp = true; }, 550);
    });
    var lp = false; svgs[v].addEventListener('click', function(ev){ if (lp){ lp = false; ev.stopPropagation(); ev.preventDefault(); } }, true);
    function cancel(ev){ if (!timer) return; if (ev.type === 'pointermove' && start && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 8) return; clearTimeout(timer); timer = null; }
    svgs[v].addEventListener('pointermove', cancel); svgs[v].addEventListener('pointerup', cancel); svgs[v].addEventListener('pointercancel', cancel);
  });
  // tout désélectionner quitte aussi le mode multiple
  var _clr = clear; clear = function(){ _clr(); if (window.MULTI_ON) setMulti(false); };
  var scb = $('#selClear'); if (scb){ var _o = scb.onclick; scb.onclick = function(e){ if (_o) _o.call(this, e); if (window.MULTI_ON) setMulti(false); }; }

  /* ════════ 8. SOIRÉE : plusieurs groupes, chacun son implantation et son patch ════════ */
  var SOK = PL.KEY + '-soiree';
  function soLoad(){ try { var o = JSON.parse(localStorage.getItem(SOK) || 'null'); if (o && o.groups && o.groups.length) return o; } catch(e){} return null; }
  function soSave(o){ try { if (o) localStorage.setItem(SOK, JSON.stringify(o)); else localStorage.removeItem(SOK); } catch(e){} }
  function curImpl(){ try { return JSON.parse(localStorage.getItem(PL.KEY) || 'null'); } catch(e){ return null; } }
  function snap(g){ var im = curImpl(); if (PL.on) im = { items: PL.items, group: $('#plGroup').value, date: $('#plDate').value }; g.impl = im ? JSON.parse(JSON.stringify(im)) : null; g.son = window.SON ? JSON.parse(JSON.stringify(SON.get())) : null; if (im && im.group) g.name = im.group; return g; }
  function soInit(){ var o = soLoad(); if (o) return o; var g = snap({ name: $('#plGroup') && $('#plGroup').value || 'Groupe 1', bal: '', set: '' }); return { cur: 0, groups: [g] }; }
  function soSync(o){ snap(o.groups[o.cur]); soSave(o); }
  function soGo(o, i){
    soSync(o); o.cur = i; soSave(o);
    var g = o.groups[i];
    try { if (g.impl) localStorage.setItem(PL.KEY, JSON.stringify(g.impl)); else localStorage.setItem(PL.KEY, JSON.stringify({ items: window.PAGE_MODE === 'son' ? [] : plBase(), group: g.name, date: '' })); } catch(e){}
    if (window.SON) SON.put(g.son);
    if (window.SO_SOFT && (window.PAGE_MODE !== 'son' || (window.SON && SON.reload))){ try { SO_SOFT(); return; } catch(e){ console.error(e); } }   // changement sans recharger la page
    try { sessionStorage.setItem('so-open', '1'); } catch(e){}
    location.reload();
  }
  window.SOIREE = { load: soLoad };
  var soBar = el('div', { id: 'soiree', 'class': 'so-bar' });
  var pa0 = $('.plot-area'); if (pa0) pa0.insertBefore(soBar, $('#pltools'));
  function soRender(){
    var o = soLoad(); soBar.innerHTML = '';
    el('span', { 'class': 'so-l' }, soBar).textContent = 'Soirée';
    var list = o ? o.groups : [{ name: $('#plGroup').value || 'Groupe 1' }], cur = o ? o.cur : 0;
    list.forEach(function(g, i){
      var b = el('button', { type: 'button', 'class': 'so-t' + (i === cur ? ' on' : '') }, soBar);
      b.textContent = (i + 1) + ' · ' + (g.name || 'Groupe ' + (i + 1)) + (g.set ? ' · ' + g.set : '');
      b.onclick = function(){ if (i === cur) return; soGo(soLoad() || o || soInit(), i); };   // relu : les autres groupes ont pu changer (éléments permanents)
    });
    var add = el('button', { type: 'button', title: 'Ajouter un groupe à la soirée (implantation et patch vides)' }, soBar); add.textContent = '+ Groupe';
    add.onclick = function(){ var o2 = o || soInit(); soSync(o2); var pm = (o2.groups[o2.cur].impl && o2.groups[o2.cur].impl.items || []).filter(function(it){ return it.perm; }); o2.groups.push({ name: 'Groupe ' + (o2.groups.length + 1), bal: '', set: '', impl: pm.length ? { items: JSON.parse(JSON.stringify(pm)), group: 'Groupe ' + (o2.groups.length + 1), date: '' } : null, son: null }); soSave(o2); soGo(o2, o2.groups.length - 1); };
    var dup = el('button', { type: 'button', title: 'Nouveau groupe à partir de celui-ci (même implantation et même patch)' }, soBar); dup.textContent = '⧉ Dupliquer';
    dup.onclick = function(){ var o2 = o || soInit(); soSync(o2); var c = JSON.parse(JSON.stringify(o2.groups[o2.cur])); c.name = c.name + ' (copie)'; if (c.impl) c.impl.group = c.name; o2.groups.splice(o2.cur + 1, 0, c); soSave(o2); soGo(o2, o2.cur + 1); };
    if (o && o.groups.length > 1){
      var all = el('button', { type: 'button', title: 'Copier l\'implantation de ce groupe (positions, patch, alimentation) sur tous les autres groupes de la soirée' }, soBar); all.textContent = '⇉ Implantation à tous';
      all.onclick = function(){ var o2 = soLoad() || o; soSync(o2); var src = o2.groups[o2.cur], n = o2.groups.length - 1;
        if (!confirm('Copier l\'implantation sol de « ' + (src.name || 'ce groupe') + ' » sur les ' + n + ' autres groupes ? Leurs projecteurs et sources seront remplacés ; chaque groupe garde ses musiciens et ses pratos (consignes et setlists ne changent pas).')) return;
        var own = function(x){ return T[x.t] && T[x.t].deco && !x.perm; };   // musiciens / pratos propres au groupe : on ne les écrase pas
        var it = JSON.stringify(((src.impl && src.impl.items) || []).filter(function(x){ return !own(x); }));
        o2.groups.forEach(function(g2, k){ if (k === o2.cur) return; var mine = ((g2.impl && g2.impl.items) || []).filter(own);
          g2.impl = Object.assign({}, g2.impl || {}, { items: mine.filter(function(x){ return x.t === 'prato'; }).concat(JSON.parse(it), mine.filter(function(x){ return x.t !== 'prato'; })), group: g2.name || '' }); });
        soSave(o2); soRender(); toast('Implantation copiée sur ' + n + ' groupe' + (n > 1 ? 's' : '') + '. ↶ sur chaque groupe ne l\'annule pas : refais la copie depuis un autre groupe au besoin.', [], 6000); };
      var g = o.groups[cur];
      el('span', { 'class': 'so-l' }, soBar).textContent = 'Arrivée';
      var ia = el('input', { type: 'time', value: g.arr || '', title: 'Heure d\'arrivée du groupe (feuille de route)' }, soBar); ia.onchange = function(){ if (ia.value) g.arr = ia.value; else delete g.arr; soSave(o); };
      el('span', { 'class': 'so-l' }, soBar).textContent = 'Balance';
      var ib = el('input', { type: 'time', value: g.bal || '' }, soBar); ib.onchange = function(){ g.bal = ib.value; soSave(o); };
      el('span', { 'class': 'so-l' }, soBar).textContent = 'Set';
      var is = el('input', { type: 'time', value: g.set || '' }, soBar); is.onchange = function(){ g.set = is.value; soSave(o); soRender(); };
      [['tl', '🎛 Lighteux', 'Le groupe vient avec son lighteux : le dossier de soirée ajoute plan de feux, implantation et patch'], ['ts', '🎚 Sondier', 'Le groupe vient avec son sondier : bouton pour lui sortir un PDF du patch son']].forEach(function(a){
        var lb = el('label', { 'class': 'so-fl', title: a[2] }, soBar), cb = el('input', { type: 'checkbox' }, lb); cb.checked = !!g[a[0]]; lb.appendChild(document.createTextNode(' ' + a[1]));
        cb.onchange = function(){ if (cb.checked) g[a[0]] = true; else delete g[a[0]]; soSave(o); soRender(); }; });
      if (g.ts){ var ps = el('button', { type: 'button', title: 'PDF du patch son de « ' + (g.name || 'ce groupe') + ' » pour son sondier (input list, retours' + (window.PAGE_MODE === 'son' ? ', plateau son' : '') + ')' }, soBar); ps.textContent = '🖨 PDF sondier'; ps.onclick = function(){ printSondier(cur); }; }
      var mv = el('button', { type: 'button', title: 'Avancer dans l\'ordre de passage' }, soBar); mv.textContent = '◀';
      mv.onclick = function(){ if (cur < 1) return; soSync(o); var t = o.groups.splice(cur, 1)[0]; o.groups.splice(cur - 1, 0, t); o.cur = cur - 1; soSave(o); soRender(); };
      var mv2 = el('button', { type: 'button', title: 'Reculer dans l\'ordre de passage' }, soBar); mv2.textContent = '▶';
      mv2.onclick = function(){ if (cur >= o.groups.length - 1) return; soSync(o); var t = o.groups.splice(cur, 1)[0]; o.groups.splice(cur + 1, 0, t); o.cur = cur + 1; soSave(o); soRender(); };
      var del = el('button', { type: 'button', title: 'Retirer ce groupe de la soirée' }, soBar); del.textContent = '✕ Retirer';
      del.onclick = function(){ var rm = o.groups.splice(cur, 1)[0]; o.cur = Math.max(0, cur - 1); soSave(o); var g2 = o.groups[o.cur]; o.cur = -1; o.cur = o.groups.indexOf(g2);
        try { if (g2.impl) localStorage.setItem(PL.KEY, JSON.stringify(g2.impl)); else localStorage.removeItem(PL.KEY); } catch(e){} if (window.SON) SON.put(g2.son); if (window.LIGHT && window.PAGE_MODE !== 'son') LIGHT.put(g2.lt);
        if (o.groups.length === 1) soSave(null);
        try { sessionStorage.setItem('so-open', '1'); sessionStorage.setItem('x-msg', '« ' + (rm.name || 'groupe') + ' » retiré de la soirée.'); } catch(e){} location.reload(); };
    }
  }
  // le nom du groupe (champ « Nom du groupe ») renomme l'onglet
  var gIn = $('#plGroup'); if (gIn) gIn.addEventListener('input', function(){ var o = soLoad(); if (!o) { soRender(); return; } o.groups[o.cur].name = gIn.value || 'Groupe ' + (o.cur + 1); soSave(o); soRender(); });
  // plan affiché = plan du groupe courant de la soirée (évite d'afficher le plan de base au premier affichage)
  (function(){ var o = soLoad(); if (!o) return; var g = o.groups[o.cur]; if (!g || !g.impl || !g.impl.items) return; var raw = null; try { raw = localStorage.getItem(PL.KEY); } catch(e){}
    var d = null; try { d = JSON.parse(raw || 'null'); } catch(e){}
    // la soirée est mise à jour à chaque enregistrement : si le plan seul diffère (plan de base, autre version), c'est la soirée qui fait foi
    if (d && d.items && JSON.stringify(d.items) === JSON.stringify(g.impl.items)) return;
    try { localStorage.setItem(PL.KEY, JSON.stringify(g.impl)); } catch(e){} plLoad(); if (PL.layer) plDraw(); })();
  // la soirée suit chaque enregistrement
  var _ps = plSave; plSave = function(){ _ps(); var o = soLoad(); if (o) soSync(o); };
  soRender();
  // téléphone en paysage : la palette et les outils d'implantation se replient derrière un bouton
  (function(){ var b = null, K = 'tools-open';
    function put(){ var pal = $('.son-pal') || $('.lp-pal'), tl = $('#pltools'), first = pal || tl; if (!first || !first.parentNode) return;
      if (!b){ b = el('button', { type: 'button', 'class': 'tools-tg' }, null); b.onclick = function(){ var on = !document.body.classList.contains('tools-open'); document.body.classList.toggle('tools-open', on); lsx(K, on ? '1' : null); txt(); }; }
      if (b.nextSibling !== first) first.parentNode.insertBefore(b, first); txt(); }
    function txt(){ if (b) b.textContent = document.body.classList.contains('tools-open') ? '🧰 Outils ▴ replier' : '🧰 Outils ▾'; }
    if (lsx(K) === '1' || window.DEMO) document.body.classList.add('tools-open');
    el('style', null, document.head).textContent = '.tools-tg{display:none}'
      + '@media(max-height:520px) and (orientation:landscape){.tools-tg{display:inline-block;margin:4px 0;font:12px var(--fn,monospace);padding:5px 10px;border:1px solid var(--ink);border-radius:6px;background:var(--paper);color:var(--ink);cursor:pointer}'
      + 'body:not(.tools-open) .son-pal,body:not(.tools-open) .lp-pal,body:not(.tools-open) #pltools.edit{display:none!important}}';
    setTimeout(put, 0); window.addEventListener('load', function(){ setTimeout(put, 50); }); })();
  // garder la vue (grill / sol) et le mode implantation d'un rechargement à l'autre
  /* implantation du groupe affichée verrouillée par défaut (lecture) : on la voit sans risquer de la bouger ;
     « ✎ Modifier l'implantation » déverrouille, et ce choix est retenu pour la page. */
  var PLT0 = ($('#plToggle') || {}).textContent || '✎ Mode implantation sol';
  function plLocked(){ return document.documentElement.classList.contains('pl-lock'); }
  function plLock(on){ document.documentElement.classList.toggle('pl-lock', !!(on && PL.on)); var tb = $('#pltools'), t = $('#plToggle');
    if (tb) tb.classList.toggle('edit', PL.on && !on); if (window.LP_RENDER) LP_RENDER(); if (t){ t.classList.toggle('on', PL.on && !on); t.textContent = !PL.on ? PLT0 : on ? '✎ Modifier l\'implantation' : '✓ Terminer les modifs'; } }
  (function(){ var _ps0 = plSet; plSet = function(on, lock){ _ps0(on); plLock(on ? !!lock : false); }; })();
  window.PL_LOCK = function(on){ plLock(on); };
  el('style', null, document.head).textContent = '.pl-lock #pl-layer{pointer-events:none}.chg-0{font:12px var(--fn,monospace);color:var(--ink-light);margin:6px 0 10px}';
  (function(){ var KE = 'pl-edit:' + PL.KEY, KV = 'pl-view:' + PL.KEY, ready = false, ro = function(){ return window.RO_MODE || document.documentElement.classList.contains('visitor'); };
    var _ps = plSet; plSet = function(on, lock){ _ps.apply(this, arguments); if (ready && !ro()) try { localStorage.setItem(KE, on && !lock ? '1' : '0'); } catch(e){} };
    var _pk = plLock; plLock = function(on){ _pk(on); if (ready && !ro() && PL.on) try { localStorage.setItem(KE, on ? '0' : '1'); } catch(e){} };
    var _sh = show; show = function(v){ _sh.apply(this, arguments); if (ready && !ro() && (v === 'grill' || v === 'sol')) try { localStorage.setItem(KV, v); } catch(e){} };
    var go = function(fn){ if (document.readyState === 'complete') setTimeout(fn, 0); else window.addEventListener('load', function(){ setTimeout(fn, 0); }); };   // après tous les scripts de la page
    go(function(){ if (!ro()){ var v = lsx(KV), e = lsx(KE) === '1';
        if (e){ if (svgs.sol.hasAttribute('hidden')) show('sol'); if (!PL.on) plSet(true); } else if (PL.on) plLock(true);   /* verrouillé par défaut (lumière et son) */ if (!e && v && svgs[v] && svgs[v].hasAttribute('hidden')) show(v); }
      ready = true;
      var t = $('#plToggle'); if (t) t.onclick = function(){ if (!PL.on) plSet(true, false); else if (plLocked()) plLock(false); else if (soLoad() || PL.items.length) plLock(true); else plSet(false); }; }); })();
  (function(){ var f = null; try { f = sessionStorage.getItem('so-open'); sessionStorage.removeItem('so-open'); } catch(e){} if (f && window.PAGE_MODE !== 'son'){ show('sol'); if (!PL.on) plSet(true, true); } })();
  var _sh2 = show; show = function(v){ _sh2(v); soBar.style.display = v === 'sol' ? '' : 'none'; };
  // onglet Sol : avec une soirée (ou un plan modifié), on montre directement l'implantation du groupe, pas le plan de la salle
  var shBusy = false, _shSol = show; show = function(v){ _shSol(v); if (shBusy || VISITOR() || v !== 'sol' || window.PAGE_MODE === 'son' || !window.plSet || PL.on) return;
    var mod = false; try { var strip = function(L){ return JSON.stringify((L || []).map(function(it){ return [it.t, it.x, it.y, it.rot || 0, it.addr || '']; })); }; mod = !!soLoad() || (PL.items.length > 0 && strip(PL.items) !== strip(plBase())); } catch(e){} if (mod){ shBusy = true; try { plSet(true, true); } finally { shBusy = false; } } };
  soBar.style.display = svgs.sol.hasAttribute('hidden') ? 'none' : '';

  /* ════════ 12. IMPLANTATION LUMIÈRE AU DOIGT : palette + adresse libre ════════ */
  if (window.PAGE_MODE !== 'son' && window.PLTYPES && $('#plAdd')){
    function fpOf(f){ var ty = T[f.t] || {}; if (ty.tube) return Math.max(1, typeof dmxCh === 'function' ? dmxCh(f) : Math.round(+f.px || ty.tube.px || 1) * (+f.cpp || ty.tube.cpp || 3)); if (ty.ruban) return Math.max(1, Math.round(+f.px || 1) * (+f.cpp || 3)); if (f.t === 'custom') return Math.max(1, (Array.isArray(f.leds) ? f.leds.length : 0) * (+f.cpp || 3)); return Math.max(ty.fp || 1, 1); }   // tube : pixels × canaux par pixel
    function isGrad(it){ return it.uni === 'G' || (T[it.t] && T[it.t].mode === 'Gradateur'); }
    function occ(self){ var o = [], c = {};
      F.filter(function(f){ return f.v === 'grill'; }).concat(PL.items.filter(function(it){ return it !== self && it.t !== 'ext'; })).forEach(function(f){
        if (isGrad(f)){ if (/^\d+$/.test(f.addr || '')) c[+f.addr] = f; return; }
        var m = /^(\d+)\.(\d+)$/.exec(f.addr || ''); if (m) o.push({ u: +m[1], a: +m[2], b: +m[2] + fpOf(f) - 1, f: f }); });
      return { r: o, c: c }; }
    function freeAddr(it){ var oc = occ(it);
      if (isGrad(it)){ for (var c = 1; c < 200; c++) if (!oc.c[c]) return String(c); return ''; }
      var u = +it.uni || uniFor(it.t), n = fpOf(it), rs = oc.r.filter(function(r){ return r.u === u; });
      for (var a = 1; a + n - 1 <= 512; a++){ var b = a + n - 1, hit = rs.find(function(r){ return a <= r.b && b >= r.a; }); if (!hit) return u + '.' + String(a).padStart(3, '0'); a = hit.b; }
      return ''; }
    function clash(it){ var oc = occ(it);
      if (isGrad(it)){ var g = oc.c[+it.addr]; return g ? 'circuit déjà pris' + (g.fid ? ' par #' + g.fid : '') : ''; }
      var m = /^(\d+)\.(\d+)$/.exec(it.addr || ''); if (!m) return it.addr ? 'format U.AAA' : ''; var a = +m[2], b = a + fpOf(it) - 1;
      if (b > 512) return 'dépasse 512';
      var h = oc.r.find(function(r){ return r.u === +m[1] && a <= r.b && b >= r.a; }); return h ? 'chevauche ' + (h.f.fid ? '#' + h.f.fid + ' ' : '') + h.f.addr : ''; }
    function uniFor(t){ var c = {}; F.concat(PL.items).forEach(function(f){ if (f.t === t && typeof f.uni === 'number') c[f.uni] = (c[f.uni] || 0) + 1; }); var k = Object.keys(c).sort(function(a, b){ return c[b] - c[a]; })[0];
      if (k) return +k; var any = F.find(function(f){ return typeof f.uni === 'number' && UC[f.uni]; }); return any ? any.uni : 6; }
    function autoAddr(it){ if (!it || it.t === 'ext' || it.addr || (T[it.t] && T[it.t].deco)) return; if (!isGrad(it) && (typeof it.uni !== 'number' || !UC[it.uni])) it.uni = uniFor(it.t); it.addr = freeAddr(it); var m = /^(\d+)\./.exec(it.addr); if (m && !isGrad(it)) it.uni = +m[1]; }
    window.PL_AUTOADDR = autoAddr;
    var addB = $('#plAdd'), _add = addB.onclick; addB.onclick = function(e){ var pd = plDraw, n0 = PL.items.length; plDraw = function(){}; try { _add.call(this, e); } finally { plDraw = pd; } if (PL.items.length > n0) autoAddr(PL.items[PL.items.length - 1]); plSave(); plDraw(); };
    var dupB = $('#plDup'); if (dupB) dupB.addEventListener('click', function(){ autoAddr(PL.items[PL.sel]); plSave(); plDraw(); });
    // inspecteur : adresse libre proposée + alerte de chevauchement
    var _pi = plInspector; plInspector = function(){ _pi(); var it = PL.items[PL.sel]; if (!PL.on || !it || it.t === 'ext' || (T[it.t] && T[it.t].deco)) return;
      var ai = Array.prototype.find.call(document.querySelectorAll('#ib .pli input'), function(x){ return /^ex\. (6\.001|7)$/.test(x.placeholder); }); if (!ai) return;
      var row = $('#ib .lp-free'), lb2; if (!row){ lb2 = el('label', { 'class': 'lp-free-l' }); lb2.textContent = 'Libre'; row = el('div', { 'class': 'lp-free' }); ai.parentNode.insertBefore(row, ai.nextSibling); ai.parentNode.insertBefore(lb2, row); ai.addEventListener('input', function(){ fill(); }); }
      function fill(){ var cur = PL.items[PL.sel]; if (!cur) return; row.innerHTML = ''; var f = freeAddr(cur), k = clash(cur);
        if (f && f !== cur.addr){ var b = el('button', { type: 'button' }, row); b.textContent = '→ ' + f; b.title = 'Prendre la première ' + (isGrad(cur) ? 'ligne' : 'adresse') + ' libre'; b.onclick = function(){ cur.addr = f; var m = /^(\d+)\./.exec(f); if (m && !isGrad(cur)) cur.uni = +m[1]; plSave(); INS.for = -1; plDraw(); }; }
        var s = el('span', null, row); s.textContent = k ? '⚠ ' + k : (cur.addr ? '✓ libre' : ''); s.style.color = k ? '#C62828' : '#1A6B1A'; }
      fill(); };
    // palette : toucher un projo puis toucher le plan
    var ARM = null, lpal = el('div', { 'class': 'lp-pal' }), lpa = $('.plot-area'); if (lpa) lpa.insertBefore(lpal, $('#pltools'));
    function lpPlace(){ var sob = $('#soiree'); if (sob && sob.parentNode === lpa) lpa.insertBefore(lpal, sob.nextSibling); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lpPlace); else setTimeout(lpPlace, 0);
    function shortN(k){ return k === 'ext' ? 'Source groupe' : T[k].n.replace(/^(Robe|Chauvet|Martin|OXO|Briteq|DTS|Look Solutions|Ayrton|Elation|Cameo|Showtec|ETC|Robert Juliat|Prolights|Clay Paky|Contest|ADJ|Starway) /i, ''); }
    window.LP_RENDER = function(){ if (plLocked() && ARM){ ARM = null; document.body.classList.remove('armed'); } lpRender(); };
    function lpRender(){ lpal.innerHTML = '';
      PLTYPES.forEach(function(k){ var left = k === 'ext' ? Infinity : plCap(k) - PL.items.filter(function(it){ return it.t === k; }).length;
        var b = el('button', { type: 'button', 'data-t': k, 'class': (ARM === k ? 'on' : '') + (left <= 0 ? ' out' : '') }, lpal); b.innerHTML = esc(shortN(k)) + (left === Infinity ? '' : ' <i>' + Math.max(left, 0) + '</i>');
        if (left <= 0) b.title = 'Plus rien en stock (tout est déjà posé) : dépassement signalé';
        b.onclick = function(){ ARM = ARM === k ? null : k; document.body.classList.toggle('armed', !!ARM); lpRender(); }; });
      lpal.style.display = PL.on && !plLocked() && !svgs.sol.hasAttribute('hidden') ? '' : 'none'; }
    svgs.sol.addEventListener('pointerdown', function(ev){ if (!ARM || !PL.on) return; ev.stopPropagation(); ev.preventDefault();
      var pt = svgs.sol.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; var p = pt.matrixTransform(svgs.sol.getScreenCTM().inverse());
      var sel = $('#plType'), t = ARM; if (!Array.prototype.some.call(sel.options, function(o){ return o.value === t; })){ var o = el('option', { value: t }, sel); o.textContent = T[t].n; } sel.value = t;
      $('#plAdd').click(); var it = PL.items[PL.items.length - 1]; it.x = Math.round(p.x); it.y = Math.round(p.y); PL.sel = PL.items.length - 1; PL.msel = [];
      ARM = null;
      document.body.classList.toggle('armed', !!ARM); plSave(); plDraw(); }, true);
    var _pd3 = plDraw; plDraw = function(){ _pd3(); lpRender(); };
    var _ps3 = plSet; plSet = function(on){ _ps3.apply(this, arguments); if (!on){ ARM = null; document.body.classList.remove('armed'); } lpRender(); };
    var _sh3 = show; show = function(v){ _sh3(v); lpRender(); };
    document.addEventListener('keydown', function(ev){ if (ev.key === 'Escape' && ARM){ ARM = null; document.body.classList.remove('armed'); lpRender(); } });
    el('style', null, document.head).textContent = [
      '.lp-pal{display:flex;flex-wrap:wrap;gap:6px;padding:6px 4px 8px;border-bottom:1px dashed var(--rule);margin-bottom:4px}',
      '.lp-pal button{font:12px var(--fn,monospace);border:1px solid var(--gold,#B8860B);background:var(--paper);color:var(--ink);padding:7px 10px;border-radius:16px;cursor:pointer;min-height:34px}',
      '.lp-pal button i{font-style:normal;color:var(--ink-light);margin-left:3px}.lp-pal button.on{background:var(--gold,#B8860B);color:#fff}.lp-pal button.on i{color:#fff}.lp-pal button.out{opacity:.35}',
      'body.armed #plot-sol{cursor:crosshair}',
      '.lp-free{display:flex;gap:6px;align-items:center;font:11px var(--fn,monospace)}.lp-free button{font:11px var(--fn,monospace);border:1px solid var(--ink);background:var(--paper);color:var(--ink);padding:3px 8px;border-radius:2px;cursor:pointer}',
      '@media (pointer:coarse){.so-bar button,.so-bar input,#pltools button,#pltools select,#pltools input,#ib input,#ib select,#ib button{min-height:36px;font-size:13px}}',
      '@media (max-width:700px){.lp-pal button{flex:1 1 auto}#inspector.active{position:sticky;bottom:0;z-index:50;max-height:55vh;overflow:auto;box-shadow:0 -6px 20px rgba(0,0,0,.25)}}'
    ].join('\n');
    lpRender();
  }

  /* ════════ 13b. DOCUMENTS DE PATCH : feuilles par univers, étiquettes, contrôle, comparaison console ════════ */
  if (window.PAGE_MODE !== 'son' && window.PLTYPES && $('#patch')){
    var PD_CSS = '.pd-w{display:flex;flex-direction:column;gap:10px}.pd-w .row{display:flex;gap:6px;flex-wrap:wrap}.pd-w button{font:12px var(--fn,monospace);padding:6px 10px;border:1px solid var(--rule);border-radius:6px;background:var(--paper);color:var(--ink);cursor:pointer}'
      + '.pd-w button.go{background:var(--ink);color:var(--paper)}.pd-ck{font:12px var(--fn,monospace);line-height:1.5}.pd-ck .bad{color:#C62828}.pd-ck .warn{color:#B8860B}.pd-ck .ok{color:#1A6B1A}.pd-ck table{border-collapse:collapse;width:100%}.pd-ck td,.pd-ck th{border-bottom:1px solid var(--rule);padding:2px 6px;text-align:left}'
      + '.pdoc{display:none}@media print{body.print-pdoc>*:not(.pdoc){display:none!important}body.print-pdoc .pdoc{display:block!important}body.print-pdoc{background:#fff!important;padding:0!important}}'
      + '.pdoc{-webkit-print-color-adjust:exact;print-color-adjust:exact;font:10pt Helvetica,Arial,sans-serif;color:#000}.pdoc h1{font-size:15pt;margin:0 0 2mm}.pdoc h2{font-size:12pt;margin:5mm 0 2mm;border-bottom:1.5pt solid #000}.pdoc .sub{font-size:9pt;color:#444;margin-bottom:3mm}'
      + '.pdoc table{border-collapse:collapse;width:100%;font-size:9.5pt}.pdoc th,.pdoc td{border:.5pt solid #888;padding:1mm 2mm;text-align:left}.pdoc th{background:#eee}.pdoc td.m{font-family:monospace;white-space:nowrap}.pdoc .pb{page-break-before:always}.pdoc .bar{display:flex;height:5mm;border:.5pt solid #000;margin:1mm 0 3mm}.pdoc .bar i{display:block;height:100%;border-right:.3pt solid #fff}'
      + '.pdoc .labs{display:grid;grid-template-columns:repeat(3,1fr);gap:0}.pdoc .lab{border:.4pt dashed #999;height:33mm;padding:2.5mm 3mm;box-sizing:border-box;overflow:hidden;break-inside:avoid;display:flex;flex-direction:column;justify-content:space-between}'
      + '.pdoc .lab .id{font:700 20pt Helvetica,Arial,sans-serif;line-height:1}.pdoc .lab .ad{font:700 15pt monospace;line-height:1}.pdoc .lab .t{font-size:8.5pt;line-height:1.2}.pdoc .lab .r{display:flex;justify-content:space-between;align-items:flex-end;gap:2mm}';
    el('style', null, document.head).textContent = PD_CSS;
    var pdDim = function(){ return typeof DIMU !== 'undefined' ? DIMU : 2; };
    var pdIsG = function(f){ return f.uni === 'G' || (T[f.t] && T[f.t].mode === 'Gradateur'); };
    // tous les appareils patchés : grill fixe + implantation du groupe en cours (le sol y est déjà)
    function pdRows(){ var src = F.filter(function(f){ return f.v === 'grill'; }).concat(PL.items || []), out = [];
      src.forEach(function(f){ var ty = T[f.t]; if (!ty || f.t === 'ext' || ty.deco) return;
        var r = { f: f, fid: f.fid ? String(f.fid) : '', n: ty.n || f.t, mode: ty.mode || '', fp: Math.max(ty.fp || 1, 1), pos: f.pos || f.note || '', plan: f.v === 'grill' ? 'Grill' : 'Sol', addr: String(f.addr || '').trim(), g: pdIsG(f) };
        if (r.g){ r.u = 'G'; r.c = parseInt(r.addr, 10) || 0; r.a = r.c; r.b = r.c; r.con = r.c ? pdDim() + '.' + String(r.c).padStart(3, '0') : ''; }
        else { var m = /^(\d+)\.(\d+)$/.exec(r.addr); if (m){ r.u = +m[1]; r.a = +m[2]; r.b = r.a + r.fp - 1; r.con = r.u + '.' + String(r.a).padStart(3, '0'); } else r.u = null; }
        out.push(r); });
      return out.sort(function(x, y){ var ux = x.u === 'G' ? 999 : x.u == null ? 1000 : x.u, uy = y.u === 'G' ? 999 : y.u == null ? 1000 : y.u; return ux - uy || (x.a || 0) - (y.a || 0); }); }
    var pdEnd = function(r){ return r.u + '.' + String(r.b).padStart(3, '0'); };
    var pdLab = function(r){ return (r.fid ? '#' + r.fid + ' ' : '') + r.n + (r.pos ? ' (' + r.pos + ')' : ''); };
    // contrôle : chevauchements, circuits pris deux fois, Fix ID en double, adresses manquantes ou hors 512
    function pdCheck(R){ var o = [], seen = {}, gc = {}, pair = 0;
      var twin = function(a, b){ return a && a.g && b.g && a.addr === b.addr && a.f.t === b.f.t && a.fid === b.fid; };   // 2 lampes sur le même circuit, même Fix ID : jumelées, voulu
      R.forEach(function(r){ if (r.g && twin(gc[r.c], r)){ pair++; return; }
        if (r.fid){ if (seen[r.fid]) o.push(['bad', 'Fix ID ' + r.fid + ' utilisé deux fois : ' + pdLab(seen[r.fid]) + ' et ' + pdLab(r)]); else seen[r.fid] = r; }
        if (!r.addr) o.push(['warn', pdLab(r) + ' : pas d\'adresse']);
        else if (r.u == null) o.push(['bad', pdLab(r) + ' : adresse « ' + r.addr + ' » illisible (format U.AAA)']);
        else if (r.g){ if (gc[r.c]) o.push(['bad', 'Circuit ' + r.c + ' pris deux fois : ' + pdLab(gc[r.c]) + ' et ' + pdLab(r)]); else gc[r.c] = r; }
        else if (r.b > 512) o.push(['bad', pdLab(r) + ' : ' + r.con + ' → ' + pdEnd(r) + ' dépasse 512']);
        if (!r.fid) o.push(['warn', pdLab(r) + ' (' + (r.addr || 'sans adresse') + ') : pas de Fix ID']); });
      var D = R.filter(function(r){ return !r.g && r.u != null; });
      for (var i = 0; i < D.length; i++) for (var j = i + 1; j < D.length && D[j].u === D[i].u && D[j].a <= D[i].b; j++)
        o.push(['bad', 'Chevauchement en U' + D[i].u + ' : ' + pdLab(D[i]) + ' ' + D[i].con + '→' + pdEnd(D[i]) + ' et ' + pdLab(D[j]) + ' ' + D[j].con + '→' + pdEnd(D[j])]);
      if (pair && !o.length) o.push(['ok', pair + ' projecteur(s) jumelé(s) sur un même circuit (même Fix ID) : normal']);
      return o; }
    // lecture tolérante d'un export console : XML grandMA2 (Fixture fixture_id + Patch), CSV ou texte « fixID … U.AAA »
    function pdParse(txt){ var m = {}, n = 0, x;
      if (/<Fixture\b/i.test(txt)){ var re = /<Fixture\b([^>]*)>([\s\S]*?)<\/Fixture>/gi;
        while ((x = re.exec(txt))){ var at = x[1], body = x[2], id = /fixture_id="(\d+)"/i.exec(at) || /channel_id="(\d+)"/i.exec(at), p = /<Patch>\s*(\d+)\.(\d+)\s*<\/Patch>/i.exec(body) || /patch="(\d+)\.(\d+)"/i.exec(at), nm = /name="([^"]*)"/i.exec(at), ft = /<FixtureType\b[^>]*name="([^"]*)"/i.exec(body);
          if (!id) continue; m[id[1]] = { addr: p ? +p[1] + '.' + String(+p[2]).padStart(3, '0') : '', name: (nm && nm[1]) || (ft && ft[1]) || '' }; n++; } }
      else txt.split(/\r?\n/).forEach(function(l){ var c = l.split(/[;,\t]/).map(function(s){ return s.trim().replace(/^"|"$/g, ''); }), id = null, ad = null;
          c.forEach(function(s){ var q = /^(\d{1,2})[.\/:](\d{1,3})$/.exec(s); if (q && !ad) ad = +q[1] + '.' + String(+q[2]).padStart(3, '0'); else if (/^\d{1,5}$/.test(s) && id == null) id = s; });
          if (id != null && ad){ m[id] = { addr: ad, name: c.filter(function(s){ return /[a-z]/i.test(s); })[0] || '' }; n++; } });
      return { m: m, n: n }; }
    function pdCompare(R, C){ var o = [], P = {};
      R.forEach(function(r){ if (!r.fid) return; P[r.fid] = r; var c = C.m[r.fid];
        if (!c) o.push(['warn', pdLab(r) + ' (' + (r.con || '—') + ') : absent de la console']);
        else if (r.con && c.addr && c.addr !== r.con) o.push(['bad', pdLab(r) + ' : plan ' + r.con + ' / console ' + c.addr]);
        else if (r.con && !c.addr) o.push(['warn', pdLab(r) + ' : non patché dans la console (plan ' + r.con + ')']); });
      Object.keys(C.m).forEach(function(id){ if (!P[id]) o.push(['warn', 'Console #' + id + (C.m[id].name ? ' ' + C.m[id].name : '') + ' (' + (C.m[id].addr || 'non patché') + ') : absent du plan']); });
      return o; }
    function pdList(box, o, okTxt){ box.innerHTML = o.length ? o.map(function(x){ return '<div class="' + x[0] + '">' + (x[0] === 'bad' ? '✕ ' : '⚠ ') + esc(x[1]) + '</div>'; }).join('') : '<div class="ok">✓ ' + esc(okTxt) + '</div>'; }
    // impression : un bloc .pdoc temporaire, le reste de la page masqué
    function pdPrint(title, html){ var d = el('div', { 'class': 'pdoc' }, document.body, html), dark = window.THEME && THEME.isDark && THEME.isDark(); if (dark) THEME.set(false);
      var ot = document.title; document.title = title; document.body.classList.add('print-pdoc'); var done = false;
      function after(){ if (done) return; done = true; document.body.classList.remove('print-pdoc'); d.remove(); document.title = ot; if (dark) THEME.set(true); window.removeEventListener('afterprint', after); }
      window.addEventListener('afterprint', after); setTimeout(function(){ window.print(); setTimeout(after, 1500); }, 60); }
    function pdHead(t){ var o = soLoad(), g = o ? (o.groups[o.cur] || {}).name : (($('#plGroup') || {}).value || ''), dt = ($('#plDate') || {}).value || '';
      return '<h1>' + esc(t) + ' — ' + esc(SHORT) + '</h1><div class="sub">' + esc([g, dt ? fmtD(dt) : '', 'imprimé le ' + new Date().toLocaleDateString('fr-FR')].filter(Boolean).join(' · ')) + '</div>'; }
    var fmtD = function(d){ var p = d.split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : d; };
    function pdSheets(){ var R = pdRows(), U = {}, h = pdHead('Patch par univers'), ck = pdCheck(R).filter(function(x){ return x[0] === 'bad'; });
      R.forEach(function(r){ var k = r.u == null ? '?' : r.u; (U[k] = U[k] || []).push(r); });
      if (ck.length) h += '<p style="color:#C00"><b>⚠ ' + ck.length + ' erreur(s) de patch</b> : ' + ck.map(function(x){ return esc(x[1]); }).join(' · ') + '</p>';
      Object.keys(U).sort(function(a, b){ return (a === 'G' ? 999 : a === '?' ? 1000 : +a) - (b === 'G' ? 999 : b === '?' ? 1000 : +b); }).forEach(function(k, i){ var L = U[k], uc = UC[k] || {};
        h += '<h2' + (i && L.length > 14 ? ' class="pb"' : '') + '>' + (k === 'G' ? 'Gradateurs (univers ' + pdDim() + ')' : k === '?' ? 'Sans adresse' : 'Univers ' + k) + (uc.d ? ' — ' + esc(uc.d) : '') + '</h2>';
        if (k !== 'G' && k !== '?'){ var used = L.reduce(function(s, r){ return s + r.fp; }, 0); h += '<div class="bar" style="position:relative">' + L.map(function(r){ return '<i style="position:absolute;top:0;left:' + ((r.a - 1) / 5.12) + '%;width:' + (r.fp / 5.12) + '%;background:' + (uc.c || '#555') + '"></i>'; }).join('') + '</div>'; h += '<div class="sub">' + L.length + ' appareil(s) · ' + used + ' canaux sur 512 · libre à partir de ' + k + '.' + String(Math.max.apply(null, L.map(function(r){ return r.b; })) + 1).padStart(3, '0') + '</div>'; }
        h += '<table><tr><th>' + (k === 'G' ? 'Circuit' : 'Adresse') + '</th><th>Fin</th><th>Fix ID</th><th>Projecteur</th><th>Mode</th><th>Plan</th><th>Position</th><th>✓</th></tr>'
          + L.map(function(r){ return '<tr><td class="m">' + esc(r.g ? r.c + ' (' + r.con + ')' : r.addr || '—') + '</td><td class="m">' + (r.g || r.u == null ? '' : pdEnd(r)) + '</td><td class="m">' + esc(r.fid) + '</td><td>' + esc(r.n) + '</td><td>' + esc(r.mode) + (r.g || /\b(ch|canaux)\b/.test(r.mode) ? '' : ' · ' + r.fp + ' ch') + '</td><td>' + r.plan + '</td><td>' + esc(r.pos) + '</td><td style="width:8mm"></td></tr>'; }).join('') + '</table>'; });
      pdPrint('Patch par univers ' + SHORT, h); }
    function pdLabels(only){ var R = pdRows().filter(function(r){ return r.addr && (!only || r.plan === only); }), h = '<div class="labs">';
      R.forEach(function(r){ h += '<div class="lab"><div class="r"><span class="id">' + esc(r.fid ? '#' + r.fid : '') + '</span><span class="ad">' + esc(r.g ? 'CIR ' + r.c : r.con) + '</span></div><div class="t"><b>' + esc(r.n) + '</b><br>' + esc(r.g ? 'Gradateur ' + r.con : r.mode + (/\b(ch|canaux)\b/.test(r.mode) ? '' : ' · ' + r.fp + ' ch') + ' · → ' + pdEnd(r)) + '</div><div class="r t"><span>' + esc(r.plan + (r.pos ? ' · ' + r.pos : '')) + '</span><span>' + esc(SHORT) + '</span></div></div>'; });
      pdPrint('Etiquettes projecteurs ' + SHORT, h + '</div>'); }
    function pdDlg(){ var old = $('.pd-mod'); if (old) old.remove();
      var m = el('div', { 'class': 'sh-modal pd-mod', role: 'dialog', 'aria-modal': 'true' }, document.body), hd = el('div', { 'class': 'sh-mh2' }, m); el('b', null, hd).textContent = '🧾 Documents de patch';
      var x = el('button', { type: 'button', 'aria-label': 'Fermer' }, hd); x.textContent = '✕'; x.onclick = function(){ m.remove(); };
      var bd = el('div', { 'class': 'sh-mbd pd-w' }, m), R = pdRows();
      var r1 = el('div', { 'class': 'row' }, bd), b1 = el('button', { type: 'button', 'class': 'go' }, r1); b1.textContent = '🖨 Feuilles par univers'; b1.onclick = function(){ m.remove(); pdSheets(); };
      var b2 = el('button', { type: 'button' }, r1); b2.textContent = '🏷 Étiquettes (toutes)'; b2.onclick = function(){ m.remove(); pdLabels(); };
      var b3 = el('button', { type: 'button' }, r1); b3.textContent = '🏷 Étiquettes sol'; b3.title = 'Seulement le matériel au sol (celui qui bouge d\'une soirée à l\'autre)'; b3.onclick = function(){ m.remove(); pdLabels('Sol'); };
      el('b', null, bd).textContent = 'Contrôle du patch (' + R.length + ' appareils)'; var ck = el('div', { 'class': 'pd-ck' }, bd); var ckl = pdCheck(R); pdList(ck, ckl.filter(function(x){ return x[0] !== 'ok'; }), 'Aucun doublon, aucun chevauchement.' + (ckl.length && ckl[0][0] === 'ok' ? ' ' + ckl[0][1] + '.' : ''));
      el('b', null, bd).textContent = 'Comparer avec la console';
      var r2 = el('div', { 'class': 'row' }, bd), b4 = el('button', { type: 'button' }, r2); b4.textContent = '📂 Fichier exporté de la console…';
      el('span', { 'class': 'pd-ck', style: 'align-self:center;opacity:.75' }, r2).textContent = 'grandMA2 : Export Fixtures en XML, ou un CSV « Fix ID ; U.AAA »';
      var fi = el('input', { type: 'file', accept: '.xml,.csv,.txt,text/*', style: 'display:none' }, r2), cmp = el('div', { 'class': 'pd-ck' }, bd); b4.onclick = function(){ fi.click(); };
      fi.onchange = function(){ var f = fi.files[0]; if (!f) return; f.text().then(function(t){ var C = pdParse(t); if (!C.n){ cmp.innerHTML = '<div class="bad">✕ Aucun appareil reconnu dans « ' + esc(f.name) + ' ».</div>'; return; }
        var o = pdCompare(R, C); pdList(cmp, o, C.n + ' appareils : la console correspond au plan.'); if (o.length) cmp.insertAdjacentHTML('afterbegin', '<div><b>' + esc(f.name) + '</b> : ' + C.n + ' appareils lus, ' + o.length + ' différence(s)</div>'); }); fi.value = ''; }; }
    window.PATCHDOC = { rows: pdRows, check: pdCheck, parse: pdParse, compare: pdCompare, open: pdDlg, sheets: pdSheets, labels: pdLabels };
    var pcb = $('#patchCsv'); if (pcb){ var pdb = el('button', { type: 'button', title: 'Feuilles par univers, étiquettes, contrôle des doublons, comparaison avec la console' }, null); pdb.textContent = '🧾 Documents'; pdb.setAttribute('style', pcb.getAttribute('style') || ''); pdb.style.marginLeft = '6px'; pdb.onclick = pdDlg;
      var wrap = pcb.parentNode; if (wrap.tagName === 'H2'){ var sp = el('span', null, null); wrap.insertBefore(sp, pcb); sp.appendChild(pcb); sp.appendChild(pdb); } else wrap.insertBefore(pdb, pcb.nextSibling); }
  }

  /* ════════ 1. LIEN PARTAGEABLE ════════ */
  function b64u(bytes){ var s = ''; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64u(str){ str = str.replace(/-/g, '+').replace(/_/g, '/'); while (str.length % 4) str += '='; var s = atob(str), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function pipe(bytes, stream){ return new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer().then(function(b){ return new Uint8Array(b); }); }
  function encode(obj){
    var raw = new TextEncoder().encode(JSON.stringify(obj));
    if (window.CompressionStream) return pipe(raw, new CompressionStream('deflate-raw')).then(function(z){ return 'z' + b64u(z); });
    return Promise.resolve('j' + b64u(raw));
  }
  function decode(code){
    var kind = code[0], bytes = unb64u(code.slice(1));
    var p = kind === 'z' ? pipe(bytes, new DecompressionStream('deflate-raw')) : Promise.resolve(bytes);
    return p.then(function(u){ return JSON.parse(new TextDecoder().decode(u)); });
  }
  // lien plus court : rien en double, rien d'inutile
  function cleanItems(items, keepUid){ return (items || []).map(function(it){ var c = {}; for (var k in it){ var v = it[k]; if (k === 'fid' || v === '' || v == null || (k === 'rot' && !v) || k === '_orig') continue; if (k === 'uid' && !it.perm && !keepUid[v]) continue; c[k] = v; } return c; }); }
  function packShare(d){
    if (d.so && d.so.groups && d.so.groups.length){
      d.so = JSON.parse(JSON.stringify(d.so));
      d.so.groups.forEach(function(g){ var ref = {}; (g.son && g.son.inputs || []).forEach(function(r){ if (r.mu) ref[r.mu] = 1; });
        if (g.impl){ g.impl.items = cleanItems(g.impl.items, ref); if (!g.impl.date) delete g.impl.date; if (g.impl.group === g.name) delete g.impl.group; }
        ['bal', 'set', 'son', 'lt'].forEach(function(k){ if (g[k] == null || g[k] === '') delete g[k]; }); });
      delete d.i; delete d.g; delete d.d; delete d.lt; if (d.son) delete d.son;
    }
    if (d.sp){ var seen = [], arr = []; Object.keys(d.sp).forEach(function(k){ var v = d.sp[k], j = seen.indexOf(v); if (j < 0){ seen.push(v); arr.push({ k: [k], it: v.it, mc: v.mc }); } else arr[j].k.push(k); });
      d.sp = arr; }
    d.v = 2; return d;
  }
  // un lien ou une fiche reçus viennent de n'importe qui : on ne garde que des données de forme attendue
  function cleanDeep(v, depth){ if (depth > 10) return undefined; if (typeof v === 'string') return v.slice(0, 20000); if (typeof v === 'number') return isFinite(v) ? v : 0; if (typeof v === 'boolean' || v === null) return v;
    if (Array.isArray(v)) return v.slice(0, 3000).map(function(x){ return cleanDeep(x, depth + 1); });
    if (typeof v === 'object'){ var o = {}; Object.keys(v).slice(0, 500).forEach(function(k){ if (k === '__proto__' || k === 'constructor' || k === 'prototype') return; var x = cleanDeep(v[k], depth + 1); if (x !== undefined) o[k] = x; }); return o; }
    return undefined; }
  var CL_ID = /^[A-Za-z0-9_-]{1,32}$/, CL_NUM = { x: 1, y: 1, rot: 1 };
  function cleanFlat(o, num){ var c = {}; Object.keys(o).forEach(function(k){ var v = o[k]; if (v !== null && typeof v === 'object') return;
      if (CL_NUM[k] || (num && num[k])) c[k] = +v || 0; else if (k === 'uid' || k === 'lk' || k === 'mu'){ if (typeof v === 'string' && CL_ID.test(v)) c[k] = v; } else c[k] = typeof v === 'string' ? v.slice(0, 500) : v; }); return c; }
  function cleanItems(L){ return (Array.isArray(L) ? L : []).filter(function(it){ return it && typeof it === 'object' && typeof it.t === 'string' && /^[A-Za-z0-9_]{1,24}$/.test(it.t); }).map(function(it){ var c = cleanFlat(it);
    // tracé d'un ruban : liste de points [x, y] (nombres finis, 500 au plus)
    var pl = function(L, n){ return L.slice(0, n).filter(function(p){ return Array.isArray(p) && p.length === 2 && isFinite(+p[0]) && isFinite(+p[1]) && Math.abs(+p[0]) < 1e5 && Math.abs(+p[1]) < 1e5; }).map(function(p){ return [+p[0], +p[1]]; }); };
    if (Array.isArray(it.leds)) c.leds = pl(it.leds, 4096);   // élément custom : LED et contour
    if (Array.isArray(it.outline)) c.outline = pl(it.outline, 2000);
    if (Array.isArray(it.pts)) c.pts = it.pts.slice(0, 500).filter(function(p){ return Array.isArray(p) && p.length === 2 && isFinite(+p[0]) && isFinite(+p[1]) && Math.abs(+p[0]) < 1e5 && Math.abs(+p[1]) < 1e5; }).map(function(p){ return [+p[0], +p[1]]; });
    return c; }); }
  function cleanSon(s){ if (!s || typeof s !== 'object') return s == null ? s : null;
    var ok = function(x){ return x && typeof x === 'object'; };
    s.inputs = (Array.isArray(s.inputs) ? s.inputs : []).filter(ok).map(function(x){ return cleanFlat(x); });
    s.mixes = (Array.isArray(s.mixes) ? s.mixes : []).filter(ok).map(function(x){ return cleanFlat(x); }); return s; }
  function cleanShare(d){ if (!d || typeof d !== 'object') return null; d = cleanDeep(d, 0);
    if ('i' in d) d.i = cleanItems(d.i); if ('son' in d) d.son = cleanSon(d.son);
    if (d.so && typeof d.so === 'object'){ d.so.cur = Math.max(0, parseInt(d.so.cur, 10) || 0); d.so.groups = (Array.isArray(d.so.groups) ? d.so.groups : []).filter(function(g){ return g && typeof g === 'object'; });
      if (!d.so.groups.length) delete d.so; else { if (d.so.cur >= d.so.groups.length) d.so.cur = 0;
        d.so.groups.forEach(function(g){ ['name', 'bal', 'set'].forEach(function(k){ if (g[k] != null) g[k] = String(g[k]).slice(0, 200); }); if (g.impl && typeof g.impl === 'object') g.impl.items = cleanItems(g.impl.items); else g.impl = { items: [] }; if ('son' in g) g.son = cleanSon(g.son); }); } }
    return d; }
  function unpackShare(d){
    d = cleanShare(d); if (!d) return d;
    if (d && d.so && d.so.groups && !d.i){ var g = d.so.groups[d.so.cur] || d.so.groups[0];
      d.so.groups.forEach(function(x){ if (x.impl && !x.impl.group) x.impl.group = x.name; if (x.impl && !x.impl.date) x.impl.date = ''; ['bal', 'set'].forEach(function(k){ if (x[k] == null) x[k] = ''; }); if (!('son' in x)) x.son = null; if (!('lt' in x)) x.lt = null; });
      d.i = g.impl && g.impl.items || []; d.g = g.name || ''; d.d = g.impl && g.impl.date || ''; if (g.lt) d.lt = g.lt; if (g.son) d.son = g.son; }
    if (d && Array.isArray(d.sp)){ var m = {}; d.sp.forEach(function(a){ var v = { it: a.it, mc: a.mc || [] }; a.k.forEach(function(k){ m[k] = v; }); }); d.sp = m; }
    return d;
  }
  /* identifiants stables des éléments (projecteurs…) : indispensables pour fusionner les modifs de plusieurs appareils.
     Un élément sans uid en reçoit un déduit de son contenu (le même sur tous les appareils), gardé ensuite. */
  function hsh(t){ var h = 5381; for (var i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function fixUids(L, tag){ var ch = false; (L || []).forEach(function(it, i){ if (it && typeof it === 'object' && !it.uid){ it.uid = 'k' + hsh(tag + '|' + i + '|' + it.t + '|' + it.x + '|' + it.y); ch = true; } }); return ch; }
  function ensureUids(){
    try { if (PL.items.length && fixUids(PL.items, '') && typeof plSave === 'function') plSave();
      var o = curImpl(); if (o && fixUids(o.items, '')) localStorage.setItem(PL.KEY, JSON.stringify(o));
      var so = soLoad(); if (so){ var ch = false; so.groups.forEach(function(g, gi){ if (g.impl && fixUids(g.impl.items, '')) ch = true; }); if (ch) localStorage.setItem(SOK, JSON.stringify(so)); } } catch(e){} }
  function shareData(){
    if (!PL.on) try { plLoad(); } catch(e){}   // hors mode modif : l'implantation enregistrée (et pas le plan de base)
    ensureUids();
    var base0 = PL.items.length || window.PAGE_MODE === 'son' ? null : plBase(); if (base0) fixUids(base0, '');
    var items = (base0 || PL.items).map(function(it){ var c = {}; for (var k in it){ if (k === 'fid' || it[k] === '' || it[k] == null) continue; c[k] = it[k]; } return c; });
    var fo = loadFO();
    var son = window.SON ? SON.get() : null; if (son && !son.inputs.length && !son.mixes.some(function(x){ return x.who || x.spk; })) son = null;
    var so = window.SOIREE && SOIREE.load(); if (so){ snap(so.groups[so.cur]); }
    return { v: 1, g: $('#plGroup').value, d: $('#plDate').value, i: items, fo: Object.keys(fo).length ? fo : undefined, son: son || undefined, so: so || undefined, rt: window.ROUTE ? ROUTE.get() : undefined, lt: window.LIGHT && window.PAGE_MODE !== 'son' ? (LIGHT.get() || undefined) : undefined, sp: window.SONREF ? (SONREF.get() || undefined) : undefined };
  }
  /* QR code du lien (bibliothèque chargée à la demande) */
  var QR_MAX = 2900;
  function loadQR(){ return new Promise(function(ok, ko){ if (window.qrcode) return ok(); var src = ($('script[src*="extras.js"]') || {}).src || 'extras.js'; var sc = document.createElement('script'); sc.src = src.replace(/extras\.js[^/]*$/, 'qr.js'); sc.onload = function(){ ok(); }; sc.onerror = ko; document.head.appendChild(sc); }); }
  var QRN = 0; function qrSvg(url){ var q = qrcode(0, 'L'); q.addData(url, 'Byte'); q.make(); QRN = q.getModuleCount(); return q.createSvgTag({ cellSize: 4, margin: 4, scalable: true }); }
  // lien complet s'il tient dans un QR, sinon le groupe en cours seul
  /* QR imprimé (dossier PDF) : sans wifi ni contacts privés (seuls restent les contacts publics de la salle), et périmé le lendemain de la soirée à 14 h (sans date : 2 jours après l'impression) */
  function qrExp(){ var d = (window.ROUTE && ROUTE.get().d) || rDate() || ($('#plDate') || {}).value || ''; var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
    return m ? new Date(+m[1], +m[2] - 1, +m[3] + 1, 14, 0, 0).getTime() : Date.now() + 2 * 864e5; }
  function qrSafe(d, pdf){ if (!pdf) return d; if (d.rt){ d.rt = JSON.parse(JSON.stringify(d.rt)); var pub = {}; [].forEach(function(r){ String(r[2] || '').split('·').forEach(function(x){ x = x.trim().toLowerCase(); if (x) pub[x] = 1; }); });   // contacts publics de la salle (site, annuaires) : on les garde
    d.rt.c = (d.rt.c || []).filter(function(r){ var xs = String(r[2] || '').split('·').map(function(x){ return x.trim().toLowerCase(); }).filter(Boolean); return xs.length && xs.every(function(x){ return pub[x]; }); }).map(function(r){ return [r[0], '', r[2]]; });
    if (d.rt.p) delete d.rt.p.wifi; } d.x = qrExp(); return d; }
  function qrLink(pdf){ var base = location.origin + location.pathname + '#impl=', SD = function(){ return qrSafe(shareData(), pdf); };
    return encode(packShare(SD())).then(function(c){ if ((base + c).length <= QR_MAX) return { url: base + c, part: false };
      var d0 = SD(); delete d0.rt;   // sans la feuille de route
      return encode(packShare(d0)).then(function(c1){ if ((base + c1).length <= QR_MAX) return { url: base + c1, part: false, nort: true };
      var d = SD(), so = d.so, nm = so ? so.groups[so.cur].name : d.g; delete d.so;
      if (d.sp){ var k = (nm || '').toLowerCase(), v = d.sp[k] || (so ? d.sp['#' + so.cur] : null); d.sp = v ? { '#0': v } : undefined; if (v && k) d.sp[k] = v; }
      return encode(packShare(d)).then(function(c2){ var u = base + c2; return { url: u, part: true, name: nm, fit: u.length <= QR_MAX }; }); }); }); }
  function showQR(){
    loadQR().then(qrLink).then(function(r){
      var o = el('div', { 'class': 'qr-ov' }, document.body), bx = el('div', { 'class': 'qr-box' }, o);
      if (!r.fit && r.part){ bx.innerHTML = '<p>Le plan est trop chargé pour tenir dans un QR code, même pour un seul groupe. Envoie plutôt le lien.</p>'; }
      else { var w = el('div', { 'class': 'qr-img' }, bx, qrSvg(r.url));
        el('p', null, bx).textContent = r.part ? 'La soirée complète ne tient pas dans un QR code : celui-ci ouvre « ' + (r.name || 'le groupe en cours') + ' » seul. Le lien 🔗 contient toute la soirée.' : 'Scanner pour ouvrir ce plan sur un téléphone.' + (r.nort ? ' (sans la feuille de route, déjà sur papier)' : '');
        var dl = el('button', { type: 'button', 'class': 'go' }, bx); dl.textContent = '⬇ Image PNG';
        dl.onclick = function(){ var sv = w.querySelector('svg'), xml = new XMLSerializer().serializeToString(sv), img = new Image(), n = 1000;
          img.onload = function(){ var cv = document.createElement('canvas'); cv.width = cv.height = n; var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, n, n); cx.drawImage(img, 0, 0, n, n);
            var a = document.createElement('a'); a.download = 'QR ' + SHORT + (r.name ? ' - ' + r.name : '') + '.png'; a.href = cv.toDataURL('image/png'); a.click(); };
          img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml); }; }
      var cl = el('button', { type: 'button' }, bx); cl.textContent = 'Fermer'; cl.onclick = function(){ o.remove(); }; o.onclick = function(ev){ if (ev.target === o) o.remove(); };
    }, function(){ toast('QR code indisponible (hors ligne ?).', [], 5000); });
  }
  el('style', null, document.head).textContent = '.qr-ov{position:fixed;inset:0;z-index:10001;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:12px}'
    + '.gu-r{display:flex;flex-wrap:wrap;gap:8px 14px;margin:6px 0}.gu-r label{display:flex;align-items:center;gap:5px;font-size:13px}.gu-r select{width:auto}.gu-it{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center}.gu-it span{flex:1 1 220px;font-size:12px;opacity:.8}'
    + '.guest-bar{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin:8px 16px;padding:8px 12px;border:1px solid var(--rule,#C8B888);border-radius:8px;background:rgba(232,184,74,.15);font:13px var(--fn,monospace)}.guest-bar a{font-weight:700}'
    + '.qr-box{background:#fff;color:#111;border-radius:10px;padding:16px;max-width:min(92vw,560px);text-align:center;font:12px var(--fn,monospace)}.qr-img svg{width:min(84vw,480px);height:auto;display:block;margin:0 auto}'
    + '.qr-box button{font:12px var(--fn,monospace);margin:6px 4px 0;padding:8px 14px;border:1px solid #111;background:#fff;border-radius:4px;cursor:pointer}.qr-box button.go{background:#111;color:#fff}';
  window.SHOWQR = showQR;
  function shareLink(){
    if (!PL.on){ plLoad(); }
    var nfo = Object.keys(loadFO()).filter(function(k){ return k !== '+'; }).length + ((loadFO()['+'] || []).filter(function(a){ return a && !a.del; }).length);
    encode(packShare(shareData())).then(function(code){
      var url = location.origin + location.pathname + '#impl=' + code;
      var done = function(ok){
        var t = toast((ok ? '🔗 Lien copié. ' : '🔗 Lien du plan : ') + 'Il contient l\'implantation sol' + (nfo ? ' et ' + nfo + ' réglage' + (nfo > 1 ? 's' : '') + ' du grill / sol (focus, placements)' : '') + ' : la personne qui l\'ouvre retrouve exactement ce plan.', [], 12000);
        var inp = el('input', { readonly: '', value: url }); t.insertBefore(inp, t.lastChild); inp.onfocus = function(){ inp.select(); };
        var qb = el('button', { type: 'button', 'class': 'go' }); qb.textContent = '▦ QR code'; qb.onclick = function(){ t.remove(); showQR(); }; t.insertBefore(qb, t.lastChild);
        if (!ok){ inp.focus(); inp.select(); }
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(function(){ done(true); }, function(){ done(false); });
      else done(false);
    });
  }
  var tools = $('#pltools .grp');
  if (tools){
    var sb = el('button', { id: 'plShare', type: 'button', title: 'Copier un lien qui contient toute l\'implantation (à envoyer à la compagnie ou à la régie)' });
    sb.textContent = '🔗 Lien à partager'; sb.onclick = shareLink;
    var exp = $('#plExport'); if (exp) exp.parentNode.insertBefore(sb, exp); else tools.appendChild(sb);
  }
  var RX_AUTO = false;   // soirée ☁ ouverte avec son mot de passe : on l'ouvre directement, sans bandeau « Ouvrir »
  // écrit une implantation / soirée reçue dans le stockage de la page (bak : garde la version d'avant pour « Restaurer la mienne »)
  function applyShare(d, bak){
    var prev = localStorage.getItem(PL.KEY), prevFO = localStorage.getItem(FK);
    if (bak){ localStorage.setItem(PL.KEY + '-avant-lien', prev || ''); localStorage.setItem(FK + '-avant-lien', prevFO || ''); }
    localStorage.setItem(PL.KEY, JSON.stringify({ items: d.i, group: d.g || '', date: d.d || '' }));
    saveFO(d.fo || {});
    if (d.son && window.SON) SON.put(d.son);
    if (d.rt && window.ROUTE) ROUTE.put(d.rt);
    if (d.sp && window.SONREF) SONREF.put(d.sp);
    if (window.LIGHT && window.PAGE_MODE !== 'son') LIGHT.put(d.lt || (d.so && d.so.groups[d.so.cur] && d.so.groups[d.so.cur].lt) || null);
    if (window.STAGE_FROM) STAGE_FROM(d.so, d.i, d.g);
    if (d.so){ if (bak) localStorage.setItem(PL.KEY + '-soiree-avant-lien', localStorage.getItem(PL.KEY + '-soiree') || ''); localStorage.setItem(PL.KEY + '-soiree', JSON.stringify(d.so)); } else localStorage.removeItem(PL.KEY + '-soiree');
    return !!(prev || prevFO); }
  var LIVE_RX = false;
  function receive(){
    // lien court vers une soirée rangée dans le dépôt : #demo=nom (fichier demos/nom.txt)
    if (VISITOR() && /[#&](impl|demo)=/.test(location.hash)){ if (window.REGIE_ASK) setTimeout(function(){ REGIE_ASK('Ce lien ouvre une soirée : accès régie nécessaire.'); }, 0); return; }
    var dm = /[#&]demo=([A-Za-z0-9_-]+)/.exec(location.hash);
    if (dm){ var base = (($('script[src*="extras.js"]') || {}).src || 'extras.js').replace(/extras\.js[^/]*$/, '');
      fetch(base + 'demos/' + dm[1] + '.txt', { cache: 'no-cache' }).then(function(r){ if (!r.ok) throw 0; return r.text(); }).then(function(t){ var c = (/impl=([A-Za-z0-9_-]+)/.exec(t) || [])[1]; if (!c) throw 0; history.replaceState(null, '', location.pathname + location.search + '#impl=' + c); receive(); }, function(){ toast('Démo introuvable.', [], 5000); });
      return; }
    if (VISITOR() && /[#&](impl|demo)=/.test(location.hash)){ if (window.REGIE_ASK) setTimeout(function(){ REGIE_ASK('Ce lien ouvre une soirée : accès régie nécessaire.'); }, 0); return; }
    var m = /[#&]impl=([A-Za-z0-9_-]+)/.exec(location.hash); if (!m) return;
    decode(m[1]).then(function(d){
      if (d && +d.x && Date.now() > +d.x){ history.replaceState(null, '', location.pathname + location.search);
        toast('⏱ Ce QR code est périmé : il ne marchait que jusqu\'au ' + esc(new Date(+d.x).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })) + '. Demande un lien à jour à la régie.', [], 0); return; }
      d = unpackShare(d);
      if (!d || !d.i) throw new Error('vide');
      var area = $('.plot-area');
      var bn = el('div', { 'class': 'x-banner', role: 'alert' });
      bn.innerHTML = '<span>📥 Implantation partagée : <b>' + esc(d.g || 'sans nom') + '</b>' + (d.d ? ' · ' + esc(d.d.split('-').reverse().join('/')) : '') + ' · ' + d.i.length + ' éléments' + (d.fo ? ' · ' + Object.keys(d.fo).length + ' réglages grill / sol' : '') + (d.son ? ' · input list ' + d.son.inputs.length + ' entrées' : '') + (d.so && d.so.groups.length > 1 ? ' · soirée de ' + d.so.groups.length + ' groupes' : '') + '</span><span class="sp"></span>';
      var ok = el('button', { 'class': 'go', type: 'button' }, bn); ok.textContent = 'Ouvrir';
      var no = el('button', { type: 'button' }, bn); no.textContent = 'Ignorer';
      area.parentNode.insertBefore(bn, area.parentNode.firstChild);
      function dropHash(){ history.replaceState(null, '', location.pathname + location.search); }
      no.onclick = function(){ bn.remove(); dropHash(); };
      ok.onclick = function(){
        try { var had = applyShare(d, true); if (!LIVE_RX) sessionStorage.setItem('x-opened', JSON.stringify({ g: d.g || '', had: had })); } catch(e){}
        LIVE_RX = false; location.replace(location.pathname + location.search);
      };
      if (RX_AUTO){ RX_AUTO = false; bn.style.display = 'none'; ok.onclick(); }
    }).catch(function(){ toast('Ce lien d\'implantation est incomplet ou abîmé.'); });
  }
  receive();
  (function(){ var o = null; try { o = JSON.parse(sessionStorage.getItem('x-opened') || 'null'); sessionStorage.removeItem('x-opened'); } catch(e){} if (!o) return;
    show('sol'); plSet(true, true);
    var plot = $('.plot-area'); if (plot) setTimeout(function(){ plot.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 100);
    toast('Plan « ' + esc(o.g || 'sans nom') + ' » ouvert.' + (o.had ? ' Ta version précédente est mise de côté.' : ''), o.had ? [{ t: 'Restaurer la mienne', f: function(){ try { var a = localStorage.getItem(PL.KEY + '-avant-lien'), b = localStorage.getItem(FK + '-avant-lien'); if (a) localStorage.setItem(PL.KEY, a); else localStorage.removeItem(PL.KEY); if (b) localStorage.setItem(FK, b); else localStorage.removeItem(FK); var c = localStorage.getItem(PL.KEY + '-soiree-avant-lien'); if (c) localStorage.setItem(PL.KEY + '-soiree', c); else localStorage.removeItem(PL.KEY + '-soiree'); } catch(e){} location.reload(); } }] : [], 15000);
  })();
  window.addEventListener('hashchange', receive);

  /* ════════ 2. FICHE TECHNIQUE PDF ════════ */
  function cloneSvg(svg, title){
    var c = svg.cloneNode(true);
    c.removeAttribute('hidden'); c.removeAttribute('class'); c.removeAttribute('id');
    c.querySelectorAll('.fe-layer,.lk-out').forEach(function(n){ n.remove(); });
    c.querySelectorAll('.sel,.fsel').forEach(function(n){ n.classList.remove('sel'); n.classList.remove('fsel'); });
    if (window.THEME && THEME.toLight) THEME.toLight(c);
    // lisible aussi en noir et blanc : textes trop clairs assombris (même teinte)
    c.querySelectorAll('text').forEach(function(t){ var f = t.getAttribute('fill'); if (f) t.setAttribute('fill', darken(f, .32)); });
    var st = document.createElementNS(NS, 'style');
    st.textContent = 'text{paint-order:stroke;stroke:#fff;stroke-width:2.6px;stroke-linejoin:round}' + ($('#focusTgl') && !$('#focusTgl').checked ? '.focus{display:none}' : '');
    c.insertBefore(st, c.firstChild);
    return c;
  }
  function darken(col, maxL){
    var m = /^#?([0-9a-f]{6})$/i.exec(col || ''); if (!m) return col;
    var n = parseInt(m[1], 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
    var L = (.2126 * r + .7152 * g + .0722 * b) / 255; if (L <= maxL) return col;
    var k = maxL / L; function h(v){ return ('0' + Math.round(v * k).toString(16)).slice(-2); }
    return '#' + h(r) + h(g) + h(b);
  }
  function legendHTML(){
    var h = '<div class="lg">';
    Object.keys(UC).forEach(function(k){ var u = UC[k]; if (!u || !u.lbl || k === 'X') return; h += '<span><i style="background:' + u.b + ';border-color:' + u.c + '"></i>' + esc(u.lbl) + (u.d ? ' · ' + esc(u.d) : '') + '</span>'; });
    return h + '</div>';
  }
  function header(sub){
    var d = new Date();
    return '<div class="fh"><h1>' + ($('.title-main') ? $('.title-main').innerHTML : esc(TITLE)) + '</h1><div class="m">' + esc(sub) + '<br>Fiche générée le ' + d.toLocaleDateString('fr-FR') + ' · ' + esc(location.host + location.pathname) + '</div></div>';
  }
  function needsHTML(items){
    var ext = items.filter(function(it){ return it.t === 'ext'; });
    if (!ext.length) return '';
    var W = 0, ch = 0;
    var rows = ext.map(function(it){
      if (typeof nDefaults === 'function') nDefaults(it);
      var q = +it.qty || 1, w = q * (+it.w || 0), c = q * (+it.ch || 0); W += it.alim === 'none' ? 0 : w; ch += c;
      var r = (typeof gRange === 'function') ? gRange(it) : null;
      return '<tr><td>' + esc(it.lbl || 'Source') + '</td><td>' + q + '</td><td>' + ({ direct: 'Direct 16 A', grad: 'Gradué', none: '—' }[it.alim] || '') + '</td><td>' + (w ? w + ' W' : '—') + '</td><td>' + (c || '—') + '</td><td>' + (r && typeof gFmt === 'function' ? esc(gFmt(r)) : '—') + '</td><td>' + esc(it.note || '') + '</td></tr>';
    }).join('');
    return '<h2>Besoins des sources de la compagnie</h2><table><thead><tr><th>Source</th><th>Qté</th><th>Alim</th><th>Puissance</th><th>Canaux DMX</th><th>Patch</th><th>Remarque</th></tr></thead><tbody>' + rows + '</tbody></table><div class="note">Total : ' + W + ' W · ' + ch + ' canaux DMX</div>';
  }
  function parcHTML(items){
    var cnt = {}; items.forEach(function(it){ if (it.t === 'ext' || !T[it.t] || T[it.t].deco) return; var k = T[it.t].n; cnt[k] = (cnt[k] || 0) + 1; });
    var ks = Object.keys(cnt); if (!ks.length) return '';
    return '<h2>Parc maison utilisé au sol</h2><div>' + ks.map(function(k){ return cnt[k] + ' × ' + esc(k); }).join('<br>') + '</div>';
  }
  // son d'un groupe pris dans la soirée de l'autre page (Toï Toï : plateau son), pour le dossier vu depuis la lumière
  function dossierSon(nm, raw){ var pre = PL.KEY.split('-')[0] + '-', n2 = (nm || '').trim().toLowerCase(), D = null;
    lsKeys().forEach(function(k){ if (D || k === SOK || k.indexOf(pre) || !/-soiree$/.test(k)) return; try { var o = JSON.parse(localStorage.getItem(k)); (o.groups || []).forEach(function(g){ if (!D && (g.name || '').trim().toLowerCase() === n2 && g.son && (g.son.inputs || []).length) D = g.son; }); } catch(e){} });
    if (raw || !D) return raw ? D : ''; var h = '<h2>Input list</h2><table><thead><tr><th>#</th><th>Source</th><th>Micro / DI</th><th>Pied</th><th>48 V</th><th>Stage box</th><th>Remarque</th></tr></thead><tbody>';
    D.inputs.forEach(function(r, i){ h += '<tr><td>' + (i + 1) + '</td><td>' + esc(r.src) + '</td><td>' + esc(r.mic) + '</td><td>' + esc(r.pied) + '</td><td>' + (r.ph ? '48 V' : '') + '</td><td>' + esc([r.sb, r['in']].filter(Boolean).join(' ')) + '</td><td>' + esc(r.note || '') + '</td></tr>'; });
    h += '</tbody></table>'; var M = (D.mixes || []).filter(function(x){ return x.who || x.spk || x.want; });
    if (M.length) h += '<h2>Retours</h2><table><thead><tr><th>Ligne</th><th>Pour</th><th>Enceinte(s)</th><th>Ce qu\'il veut entendre</th><th>Sortie</th></tr></thead><tbody>' + M.map(function(x){ return '<tr><td>' + x.n + '</td><td>' + esc(x.who) + '</td><td>' + esc(x.spk) + '</td><td>' + esc(x.want || '') + '</td><td>' + esc(x.out || 'Aux ' + x.n) + '</td></tr>'; }).join('') + '</tbody></table>';
    return h; }
  // page de garde du dossier de soirée : horaires, sommaire, points à vérifier
  function dossierCover(){ var SO = window.SOIREE && SOIREE.load(), dt = ($('#plDate') || {}).value || '', G = SO ? SO.groups : [{ name: ($('#plGroup') || {}).value || '' }];
    var h = '<h2>Soirée' + (dt ? ' du ' + esc(dt.split('-').reverse().join('/')) : '') + '</h2><table><thead><tr><th>#</th><th>Groupe</th><th>Balance</th><th>Set</th><th>Entrées son</th><th>Setlist</th><th>Contact</th></tr></thead><tbody>';
    G.forEach(function(g, i){ var lt = g.lt || {}, ns = g.son && g.son.inputs ? g.son.inputs.length : 0; if (!ns){ var sx = dossierSon(g.name, true); ns = sx ? sx.inputs.length : 0; }
      var f = null;
      h += '<tr><td>' + (i + 1) + '</td><td><b>' + esc(g.name || '') + '</b></td><td>' + esc(g.bal || '') + '</td><td>' + esc(g.set || '') + '</td><td>' + (ns || '—') + '</td><td>' + ((lt.sl || []).length ? lt.sl.length + ' morceaux' : '—') + '</td><td>' + esc(f ? [f.ct, f.tel].filter(Boolean).join(' · ') : '') + '</td></tr>'; });
    h += '</tbody></table>';
    var w = []; if (window.PATCHDOC){ var ck = PATCHDOC.check(PATCHDOC.rows()).filter(function(x){ return x[0] === 'bad'; }); if (ck.length) w.push(ck.length + ' erreur(s) de patch (doublons / chevauchements)'); }
    G.forEach(function(g){ if (!g.bal && SO) w.push('« ' + (g.name || '?') + ' » : pas d\'heure de balance'); if (!g.set && SO) w.push('« ' + (g.name || '?') + ' » : pas d\'heure de set'); });
    if (w.length) h += '<h2>À vérifier</h2><ul>' + w.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    var tl = SO && SO.groups.filter(function(g){ return g.tl; }).map(function(g){ return g.name; }), ts = SO && SO.groups.filter(function(g){ return g.ts; }).map(function(g){ return g.name; });
    h += '<h2>Contenu</h2><p>Feuille de route · changements de plateau · une page par groupe : horaires, contact, besoins, input list et retours, consignes lumière et setlist'
      + (!SO || (tl && tl.length) ? ' · plan de feux, implantation' + (tl && tl.length ? ' (' + esc(tl.join(', ')) + ')' : '') + ' et patch complet' : ' · pas de plan de feux ni de patch : aucun groupe ne vient avec son lighteux')
      + (ts && ts.length ? ' · sondier(s) du groupe : ' + esc(ts.join(', ')) + ' (PDF du patch son à part, bouton 🖨 PDF sondier)' : '') + ' · QR code du plan.</p>';
    return h; }
  window.DOSSIER_SON = dossierSon;
  // dossier de soirée : tout ce qu'il faut savoir d'un groupe sur une page (horaires, contact, besoins, son, lumière, setlist)
  function lsKeys(){ var o = []; try { for (var i = 0; i < localStorage.length; i++) o.push(localStorage.key(i)); } catch(e){} return o; }   // marche aussi avec le stockage de la démo
  // consignes / setlist d'un groupe prises dans la soirée de l'autre page (vue depuis la page son)
  function otherLt(nm){ var pre = PL.KEY.split('-')[0] + '-', n2 = (nm || '').trim().toLowerCase(), r = null;
    lsKeys().forEach(function(k){ if (r || k === SOK || k.indexOf(pre) || !/-soiree$/.test(k)) return; try { (JSON.parse(localStorage.getItem(k)).groups || []).forEach(function(g){ if (!r && (g.name || '').trim().toLowerCase() === n2 && g.lt) r = g.lt; }); } catch(e){} });
    return r; }
  function slLong(lt){ var L = ((lt && lt.sl) || []).filter(function(r){ return r.some(Boolean); }); return L.reduce(function(a, r){ return a + 1 + ((r[3] || '').length > 45 ? .6 : 0); }, 0) > 9; }   // setlist trop longue pour le bas de la page du groupe : page à part   // setlist trop longue pour la page du groupe : page à part
  function groupPage(g, i, parts){ var nm = g.name || ('Groupe ' + (i + 1)), f = {};
    var son = window.PAGE_MODE === 'son' ? g.son : (g.son && g.son.inputs && g.son.inputs.length ? g.son : dossierSon(nm, true)), lt = g.lt || otherLt(nm) || {};
    var h = '<div class="gp-top">' + (g.arr ? '<span>Arrivée ' + esc(g.arr) + '</span>' : '') + '<span><b>' + (g.bal ? 'Balance ' + esc(g.bal) : 'Balance ?') + '</b></span><span><b>' + (g.set ? 'Set ' + esc(g.set) : 'Set ?') + '</b></span>'
      + ((f.ct || f.tel || f.mail) ? '<span>Contact : ' + esc([f.ct, f.tel, f.mail].filter(Boolean).join(' · ')) + '</span>' : '')
      + (g.tl ? '<span class="gp-b">🎛 Lighteux du groupe</span>' : '<span>Lumière : régie ' + esc(SHORT) + '</span>') + (g.ts ? '<span class="gp-b">🎚 Sondier du groupe</span>' : '<span>Son : régie ' + esc(SHORT) + '</span>') + '</div>';
    var x = [['Backline', f.bl], ['Électricité sur scène', f.pw], ['Placement', f.plt]].filter(function(a){ return a[1]; });
    if (x.length) h += x.map(function(a){ return '<div class="gp-x"><b>' + a[0] + ' :</b> ' + esc(a[1]) + '</div>'; }).join('');
    var L = '', R = '';
    if (son && son.inputs && son.inputs.length){ L += '<h2>Input list · ' + son.inputs.length + ' entrées</h2><table><thead><tr><th>#</th><th>Source</th><th>Micro / DI</th><th>Pied</th><th>48 V</th><th>Entrée</th></tr></thead><tbody>'
        + son.inputs.map(function(r, k){ return '<tr><td>' + (k + 1) + '</td><td>' + esc(r.src) + '</td><td>' + esc(r.mic) + '</td><td>' + esc(r.pied) + '</td><td>' + (r.ph ? '48 V' : '') + '</td><td>' + esc([r.sb, r['in']].filter(Boolean).join(' ')) + '</td></tr>'; }).join('') + '</tbody></table>';
      var M = (son.mixes || []).filter(function(m){ return m.who || m.spk || m.want; });
      if (M.length) L += '<h2>Retours</h2><table><thead><tr><th>Ligne</th><th>Pour</th><th>Enceinte(s)</th><th>Il veut entendre</th></tr></thead><tbody>' + M.map(function(m){ return '<tr><td>' + m.n + '</td><td>' + esc(m.who) + '</td><td>' + esc(m.spk) + '</td><td>' + esc(m.want || '') + '</td></tr>'; }).join('') + '</tbody></table>'; }
    else L += '<h2>Son</h2><p class="note">Pas d\'input list.</p>';
    if (window.FICHE_LT){ R = FICHE_LT(slLong(lt) ? { tags: lt.tags, n: lt.n } : lt) || ''; if (slLong(lt)) R += '<h2>Setlist</h2><p class="note">' + lt.sl.filter(function(r){ return r.some(Boolean); }).length + ' morceaux : page suivante.</p>'; }
    if (!R) R = '<h2>Lumière</h2><p class="note">Pas de consignes ni de setlist.</p>';
    if (son && son.note) R += '<h2>Notes son</h2><p style="white-space:pre-wrap">' + esc(son.note) + '</p>';
    if (parts) return { top: h, son: L, lum: R };
    return h + '<div class="gp-cols"><div>' + L + '</div><div>' + R + '</div></div>'; }
  // PDF pour le sondier d'un groupe : son patch, ses retours (et le plateau son vu de la page son)
  function printSondier(gi){ window.SONDIER = gi; printFiche(); }
  window.PRINT_SONDIER = printSondier;
  function makeFiche(){
    var DOS = window.DOSSIER; window.DOSSIER = false; var SND = window.SONDIER; window.SONDIER = null;
    if (SND != null) return ficheSondier(SND);
    var wasPL = PL.on, wasSel = PL.sel, wasDark = window.THEME && THEME.isDark && THEME.isDark(), view = svgs.grill.hasAttribute('hidden') ? 'sol' : 'grill';
    if (!wasPL) clear();
    var fiche = $('#fiche') || el('div', { id: 'fiche' }, document.body);
    fiche.innerHTML = '';
    // implantation enregistrée ?
    var impl = null; try { var d = JSON.parse(localStorage.getItem(PL.KEY) || 'null'); if (d && d.items) impl = d; } catch(e){}
    if (window.PAGE_MODE === 'son' && !impl) impl = { group: $('#plGroup').value, date: $('#plDate').value };
    var grp = impl && impl.group ? impl.group : '';
    // page 1 : grill
    var SONP = window.PAGE_MODE === 'son';
    if (DOS) el('div', { 'class': 'fp' }, fiche, header('Dossier technique de la soirée') + dossierCover());
    if (window.FICHE_ROUTE){ var rh = FICHE_ROUTE(); if (rh) el('div', { 'class': 'fp' }, fiche, header('Feuille de route') + rh); }
    // dossier : plan de feux et patch seulement si un groupe vient avec son lighteux (sinon la régie maison les a déjà)
    var SO0 = window.SOIREE && SOIREE.load(), TL = !DOS || !SO0 || SO0.groups.some(function(g){ return g.tl; });
    if (!SONP && TL){ var p1 = el('div', { 'class': 'fp pl' }, fiche, header('Plan grill' + (grp ? ' · ' + grp : '')));
    p1.appendChild(cloneSvg(svgs.grill)); p1.insertAdjacentHTML('beforeend', legendHTML()); }
    // soirée : une page plateau (+ son) par groupe, après l'ordre de passage
    var SO = window.SOIREE && SOIREE.load(); if (SO) snap(SO.groups[SO.cur]);
    var many = SO && SO.groups.length > 1;
    if (many){
      var po = el('div', { 'class': 'fp' }, fiche, header('Soirée · ordre de passage'));
      po.insertAdjacentHTML('beforeend', '<table><thead><tr><th>#</th><th>Groupe</th><th>Balance</th><th>Set</th><th>Plateau</th>' + (window.SON ? '<th>Entrées</th>' : '') + '</tr></thead><tbody>' + SO.groups.map(function(g, i){
        var n = g.impl && g.impl.items ? g.impl.items.length : 0; return '<tr><td>' + (i + 1) + '</td><td>' + esc(g.name || '') + '</td><td>' + esc(g.bal || '') + '</td><td>' + esc(g.set || '') + '</td><td>' + n + ' éléments</td>' + (window.SON ? '<td>' + (g.son ? g.son.inputs.length : 0) + '</td>' : '') + '</tr>'; }).join('') + '</tbody></table>');
      if (window.FICHE_CHG){ var chh = FICHE_CHG(); if (chh) el('div', { 'class': 'fp' }, fiche, header('Changements de plateau') + chh); }
    }
    var keepItems = PL.items, keepG = $('#plGroup').value, keepD = $('#plDate').value;
    (many ? SO.groups : [null]).forEach(function(g, gi){
      var im = g ? g.impl : impl, nm = g ? (g.name || '') : grp;
      // dossier : sans lighteux, le plan du groupe montre seulement le plateau (musiciens, instruments, pratos), sans les projecteurs
      // dossier : une seule page par groupe, plan du plateau à gauche (sans projecteurs si pas de lighteux), tout le reste à droite
      var stageOnly = DOS && g && !g.tl && !SONP, p2, gR = null;
      if (DOS && g){ p2 = el('div', { 'class': 'fp gp2' }, fiche); }
      else p2 = el('div', { 'class': 'fp pl' }, fiche);
      if (im || g){
        if (!PL.on){ show('sol'); plSet(true); }
        if (g){ PL.items = im && im.items ? JSON.parse(JSON.stringify(im.items)) : (SONP ? [] : plBase()); }
        if (stageOnly) PL.items = PL.items.filter(function(it){ return T[it.t] && T[it.t].deco; });
        window.SON_FOR = g ? { n: g.name || '', i: SO.groups.indexOf(g) } : null; window.SON_GHOST_FORCE = !!(DOS && g);
        PL.sel = -1; PL.msel = []; plDraw(); window.SON_FOR = null; window.SON_GHOST_FORCE = false;
        p2.innerHTML = header((SONP ? 'Plateau son' : stageOnly ? 'Plateau · musiciens et instruments' : 'Implantation sol') + (nm ? ' · ' + nm : '') + (g && (g.bal || g.set) ? ' · ' + [g.bal ? 'balance ' + g.bal : '', g.set ? 'set ' + g.set : ''].filter(Boolean).join(' · ') : (im && im.date ? ' · ' + im.date.split('-').reverse().join('/') : '')));
        if (DOS && g){ var gp = groupPage(g, gi, true); p2.innerHTML = header((gi + 1) + ' · ' + (nm || 'Groupe'));
          // nom du groupe en grand, horaires et contacts ; plan au plus grand à gauche, input list et retours à droite ; consignes, notes et setlist en bas
          p2.insertAdjacentHTML('beforeend', '<div class="gp2-n">' + (gi + 1) + ' · ' + esc(nm || 'Groupe') + '</div>' + gp.top);
          var w2 = el('div', { 'class': 'gp2-w' }, p2), lc = el('div', { 'class': 'gp2-l' }, w2); gR = el('div', { 'class': 'gp2-r' }, w2);
          el('div', { 'class': 'gp2-t' }, lc).textContent = SONP ? 'Plateau son' : stageOnly ? 'Plateau · musiciens et instruments' : 'Implantation sol (avec projecteurs)'; lc.appendChild(cloneSvg(svgs.sol)); gR.innerHTML = gp.son;
          el('div', { 'class': 'gp2-b' }, p2).innerHTML = gp.lum;
          var ltx = g.lt || otherLt(nm); if (slLong(ltx) && window.FICHE_LT) el('div', { 'class': 'fp' }, fiche, header('Setlist · ' + (nm || 'Groupe')) + FICHE_LT({ sl: ltx.sl })); }
        else p2.appendChild(cloneSvg(svgs.sol));
        var nh = stageOnly || gR ? '' : needsHTML(PL.items), ph = stageOnly || gR ? '' : parcHTML(PL.items); if (nh || ph) p2.insertAdjacentHTML('beforeend', '<div class="side"><div>' + nh + '</div><div>' + ph + '</div></div>');
      } else {
        p2.innerHTML = header('Plan sol (encodage de base)');
        p2.appendChild(cloneSvg(svgs.sol));
      }
      if (DOS && g) return;   // consignes, setlist et son : déjà sur la page du groupe
      if (!SONP && window.FICHE_LT){ var lh = FICHE_LT(g ? g.lt : LIGHT.get()); if (lh) el('div', { 'class': 'fp' }, fiche, header('Consignes lumière' + (nm ? ' · ' + nm : '')) + lh); }
      if (window.FICHE_SON){ var sh = FICHE_SON(g ? g.son : null); if (sh) el('div', { 'class': 'fp' }, fiche, header('Son' + (nm ? ' · ' + nm : '')) + sh); }
      else if (DOS){ var sh3 = dossierSon(nm); if (sh3) el('div', { 'class': 'fp' }, fiche, header('Son' + (nm ? ' · ' + nm : '')) + sh3); }
    });
    if (PL.on){ PL.items = keepItems; $('#plGroup').value = keepG; $('#plDate').value = keepD; if (!wasPL) plSet(false); else { PL.sel = wasSel; plDraw(); } }
    // page 3 : patch + stock
    if (!SONP && TL){ var p3 = el('div', { 'class': 'fp' }, fiche, header('Patch complet'));
    var tbl = $('#patch table'); if (tbl){ var tc = tbl.cloneNode(true); tc.removeAttribute('class'); tc.querySelectorAll('[class]').forEach(function(n){ n.removeAttribute('class'); }); tc.querySelectorAll('[style]').forEach(function(n){ n.removeAttribute('style'); }); p3.appendChild(tc); }
    var st = $('#stock'); if (st && !st.hidden && $('#stockt')){ var s2 = el('div', null, p3, '<h2>Parc LED en stock</h2>'); var sc = $('#stockt').cloneNode(true); sc.removeAttribute('id'); sc.querySelectorAll('[style]').forEach(function(n){ n.removeAttribute('style'); }); s2.appendChild(sc); }
    }
    var fq = window.FICHE_QR; if (fq){ var qmm = Math.max(40, Math.min(110, Math.round((fq.n + 8) * 0.55))), pq = el('div', { 'class': 'fp' }, fiche, header('Plan interactif'));
      var qd = el('div', { 'class': 'fqr' }, pq, fq.svg + '<p><b>' + esc(fq.cap) + '</b> sur un téléphone ou une tablette : scanner ce QR code avec l\'appareil photo.</p><p>Implantation, focus, patch' + (window.PAGE_MODE === 'son' ? ', input list, micros' : ', consignes, setlist') + ' : tout se retrouve à jour et modifiable.</p>' + (fq.exp ? '<p>Valable jusqu\'au <b>' + esc(new Date(fq.exp).toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })) + '</b>, puis périmé. Sans le wifi ni les contacts privés.</p>' : ''));
      qd.querySelector('svg').setAttribute('style', 'width:' + qmm + 'mm;height:' + qmm + 'mm'); }
    show(view);
    return { dark: wasDark, grp: grp, dos: DOS };
  }
  function ficheSondier(gi){ var SO = window.SOIREE && SOIREE.load(), SONP = window.PAGE_MODE === 'son', view = svgs.grill.hasAttribute('hidden') ? 'sol' : 'grill';
    if (SO) snap(SO.groups[SO.cur]); var g = SO ? SO.groups[gi] : { name: ($('#plGroup') || {}).value || '', son: window.SON ? SON.get() : null }, nm = (g && g.name) || '';
    var fiche = $('#fiche') || el('div', { id: 'fiche' }, document.body); fiche.innerHTML = '';
    var son = SONP ? (window.FICHE_SON ? FICHE_SON(g.son || { inputs: [], mixes: [] }) : '') : dossierSon(nm);
    var top = '<div class="gp-top">' + (g.bal ? '<span><b>Balance ' + esc(g.bal) + '</b></span>' : '') + (g.set ? '<span><b>Set ' + esc(g.set) + '</b></span>' : '') + '<span>' + esc(SHORT) + '</span></div>';
    el('div', { 'class': 'fp' }, fiche, header('Patch son · ' + (nm || 'groupe')) + top + (son || '<p>Pas encore d\'input list pour ce groupe.</p>'));
    if (SONP && g.impl && g.impl.items){ var keep = PL.items, wasOn = PL.on; if (!PL.on){ show('sol'); plSet(true, true); } PL.items = JSON.parse(JSON.stringify(g.impl.items)); window.SON_FOR = { n: nm, i: gi }; PL.sel = -1; PL.msel = []; plDraw(); window.SON_FOR = null;
      var pp = el('div', { 'class': 'fp pl' }, fiche, header('Plateau son · ' + nm)); pp.appendChild(cloneSvg(svgs.sol)); PL.items = keep; if (!wasOn) plSet(false); else plDraw(); }
    show(view);
    return { dark: false, grp: nm, dos: false, snd: true }; }
  function printFiche(){
    ficheQR().then(function(){ printFiche0(); });
  }
  function ficheQR(){ return loadQR().then(function(){ return qrLink(true); }).then(function(r){ window.FICHE_QR = r.fit === false ? null : { svg: qrSvg(r.url), n: QRN, exp: qrExp(), cap: r.part ? 'Plan de « ' + (r.name || 'ce groupe') + ' »' : 'Ouvrir ce plan' }; }).catch(function(){ window.FICHE_QR = null; }); }
  window.FICHE_QR_PREP = ficheQR;
  window.QR_LINK_PDF = function(){ return qrLink(true); };
  function printFiche0(){
    var info = { dark: window.THEME && THEME.isDark && THEME.isDark() };
    if (info.dark) THEME.set(false);
    info = Object.assign(info, makeFiche());
    var oldTitle = document.title;
    document.title = (info.snd ? 'Patch son ' : info.dos ? 'Dossier technique ' : window.PAGE_MODE === 'son' ? 'Fiche plateau son ' : 'Fiche technique ') + SHORT + (info.grp ? ' — ' + info.grp : '') + ' — ' + new Date().toLocaleDateString('fr-FR').replace(/\//g, '-');
    document.body.classList.add('print-fiche');
    var done = false;
    function after(){ if (done) return; done = true; document.body.classList.remove('print-fiche'); document.title = oldTitle; if (info.dark) THEME.set(true); window.removeEventListener('afterprint', after); }
    window.addEventListener('afterprint', after);
    setTimeout(function(){ window.print(); setTimeout(after, 1500); }, 60);
  }
  window.makeFiche = makeFiche;
  var tb = $('#themeBtn');
  if (tb){
    var fb = el('button', { 'class': 'theme-btn x-fiche', id: 'ficheBtn', type: 'button', title: 'Fiche technique : plan grill, implantation sol, besoins de la compagnie et patch — « Enregistrer en PDF » dans la fenêtre d\'impression' });
    fb.textContent = '📄 Fiche technique PDF'; fb.onclick = printFiche;
    tb.parentNode.insertBefore(fb, tb.nextSibling);
    var shb = el('button', { 'class': 'theme-btn x-fiche', id: 'shareBtn', type: 'button', title: 'Copier un lien qui contient l\'implantation sol et les focus modifiés (grill et sol)' });
    shb.textContent = '🔗 Lien du plan'; shb.onclick = shareLink;
    fb.parentNode.insertBefore(shb, fb.nextSibling);
  }

  /* ════════ 4. HORS LIGNE ════════ */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && BASE){
    window.addEventListener('load', function(){
      navigator.serviceWorker.register(BASE + 'sw.js', { scope: BASE }).catch(function(){});
    });
    function net(){ var off = !navigator.onLine; document.body.classList.toggle('offline', off); if (off) toast('Hors ligne : le plan reste consultable, les modifications restent dans ce navigateur.', [], 5000); }
    window.addEventListener('offline', net);
  }

  // ═══ 19 · Plan : annuler / rétablir (Ctrl+Z / Ctrl+Y), copier / couper / coller (Ctrl+C / X / V) ═══
  if (typeof PL !== 'undefined' && typeof plSave === 'function' && typeof plDraw === 'function' && $('#plReset')){
    var UH = { u: [], r: [], lu: [], lr: [], cur: JSON.stringify(PL.items), t: 0, g: null, mute: false };   // lu / lr : heure de chaque action (pour l'historique « Oops »)
    function grpId(){ try { var o = soLoad(); return o ? o.cur + ':' + (o.groups[o.cur] || {}).name : PL.KEY; } catch(e){ return PL.KEY; } }
    UH.g = grpId();
    function uhInit(){ UH.u = []; UH.r = []; UH.lu = []; UH.lr = []; UH.cur = JSON.stringify(PL.items); UH.g = grpId(); uhBtns(); }
    if (typeof plLoad === 'function'){ var _plU = plLoad; plLoad = function(){ var r = _plU.apply(this, arguments); uhInit(); return r; }; }
    if (document.readyState === 'complete') setTimeout(uhInit, 0); else window.addEventListener('load', function(){ setTimeout(uhInit, 0); });
    function uhBtns(){ if (!UB) return; UB.u.disabled = !UH.u.length; UB.r.disabled = !UH.r.length; }
    var _psU = plSave; plSave = function(){ _psU.apply(this, arguments); if (UH.mute) return;
      var now = JSON.stringify(PL.items), g = grpId();
      if (g !== UH.g){ UH.g = g; UH.u = []; UH.r = []; UH.lu = []; UH.lr = []; UH.cur = now; uhBtns(); return; }   // autre groupe : nouvel historique
      if (now === UH.cur) return;
      var t = Date.now(); if (t - UH.t > 450 || !UH.u.length){ UH.u.push(UH.cur); UH.lu.push(t); if (UH.u.length > 80){ UH.u.shift(); UH.lu.shift(); } UH.t = t; }  // rafale < 0,45 s = une seule étape
      UH.cur = now; UH.r = []; UH.lr = []; uhBtns(); if (window.OOPS_REFRESH) OOPS_REFRESH(); };
    function uhGo(from, to, lbl, quiet){ if (!from.length) return; to.push(UH.cur); UH.cur = from.pop(); var lf = from === UH.u ? UH.lu : UH.lr, lt = to === UH.u ? UH.lu : UH.lr; lt.push(lf.pop()); PL.items = JSON.parse(UH.cur); PL.sel = -1; PL.msel = [];
      UH.mute = true; try { plSave(); plDraw(); } finally { UH.mute = false; } UH.cur = JSON.stringify(PL.items); UH.t = 0; uhBtns(); if (!quiet) toast(lbl, [], 1400); if (window.OOPS_REFRESH) OOPS_REFRESH(); }
    function undo(){ uhGo(UH.u, UH.r, '↶ Annulé'); } function redo(){ uhGo(UH.r, UH.u, '↷ Rétabli'); }
    // presse-papiers (gardé dans le navigateur : on peut coller dans un autre groupe de la même salle)
    var CLK = 'pl-clip:' + PL.KEY, pasteN = 0;
    function copy(cut){ var t = typeof plTeam === 'function' ? plTeam() : (PL.sel >= 0 ? [PL.sel] : []); if (!t.length){ toast('Sélectionne d’abord un ou plusieurs appareils.', [], 1800); return; }
      var items = t.map(function(j){ return JSON.parse(JSON.stringify(PL.items[j])); }); try { localStorage.setItem(CLK, JSON.stringify(items)); } catch(e){} pasteN = 0;
      if (cut){ if (typeof plDelAll === 'function') plDelAll(); else { PL.items.splice(t[0], 1); PL.sel = -1; plSave(); plDraw(); } }
      toast((cut ? '✂ Coupé' : '⧉ Copié') + ' : ' + items.length + ' appareil' + (items.length > 1 ? 's' : ''), [], 1400); }
    function paste(){ var items; try { items = JSON.parse(localStorage.getItem(CLK) || 'null'); } catch(e){} if (!items || !items.length){ toast('Rien à coller.', [], 1400); return; }
      pasteN++; var start = PL.items.length;
      items.forEach(function(it){ if (it.t !== 'ext' && typeof T !== 'undefined' && !T[it.t]) return; var c = JSON.parse(JSON.stringify(it)); c.x += 30 * pasteN; c.y += 20 * pasteN; c.fid = null; if (c.t !== 'ext') c.addr = '';
        PL.items.push(c); if (window.PL_AUTOADDR) PL_AUTOADDR(c); });
      var n = PL.items.length - start; if (!n) return; PL.msel = n > 1 ? Array.apply(null, Array(n)).map(function(_, k){ return start + k; }) : []; PL.sel = PL.items.length - 1;
      plSave(); plDraw(); toast('📋 Collé : ' + n + ' appareil' + (n > 1 ? 's' : '') + (window.PL_AUTOADDR ? ', adresses libres attribuées' : ''), [], 1800); }
    document.addEventListener('keydown', function(ev){ if (!(ev.ctrlKey || ev.metaKey) || ev.altKey) return; var a = document.activeElement;
      if (a && (/INPUT|SELECT|TEXTAREA/.test(a.tagName) || a.isContentEditable)) return;   // dans un champ : annuler/copier natifs
      var k = ev.key.toLowerCase();
      if (k === 'z' && !ev.shiftKey){ ev.preventDefault(); undo(); }
      else if (k === 'y' || (k === 'z' && ev.shiftKey)){ ev.preventDefault(); redo(); }
      else if (k === 'c'){ if (window.getSelection && String(getSelection())) return; ev.preventDefault(); copy(false); }
      else if (k === 'x'){ ev.preventDefault(); copy(true); }
      else if (k === 'v'){ ev.preventDefault(); paste(); }
      else if (k === 'd' && typeof plDupAll === 'function'){ ev.preventDefault(); plDupAll(); } });
    // boutons (tactile)
    // ── historique « Oops » : liste des actions, clic = revenir à ce point ──
    function oName(it){ if (!it) return '?'; var tt = typeof T !== 'undefined' && T[it.t];
      if (it.t === 'mus') return (it.lbl || 'Musicien'); if (it.t === 'prato') return 'Prato'; if (it.t === 'ext') return it.lbl || 'Source';
      return ((tt && tt.n) || it.t).replace(/^(Robe|Chauvet|Martin|OXO|Starway|Elation|Look Solutions|Eurolite|Briteq|DTS|Showtec|Prolights|Cameo) /, '') + (it.fid ? ' #' + it.fid : (it.addr ? ' ' + it.addr : '')); }
    function oDiff(a, b){ var A, B; try { A = JSON.parse(a); B = JSON.parse(b); } catch(e){ return 'Modification'; }
      var key = function(it){ return it.uid || null; }, ka = {}, kb = {};
      A.forEach(function(it, i){ if (key(it)) ka[key(it)] = it; }); B.forEach(function(it){ if (key(it)) kb[key(it)] = it; });
      var add = [], del = [], kinds = {};
      function cmp(x, y){ if (x.x !== y.x || x.y !== y.y) (kinds.Déplacé = kinds.Déplacé || []).push(y);
        else if ((x.rot || 0) !== (y.rot || 0)) (kinds.Tourné = kinds.Tourné || []).push(y);
        else if ((x.addr || '') !== (y.addr || '') || (x.uni || '') !== (y.uni || '')) (kinds['Patch modifié'] = kinds['Patch modifié'] || []).push(y);
        else if ((x.lbl || '') !== (y.lbl || '') || (x.ins || '') !== (y.ins || '')) (kinds.Renommé = kinds.Renommé || []).push(y);
        else if ((x.lk || '') !== (y.lk || '')) (kinds[y.lk ? 'Lié' : 'Délié'] = kinds[y.lk ? 'Lié' : 'Délié'] || []).push(y);
        else if (!!x.perm !== !!y.perm) (kinds[y.perm ? '📌 Toute la soirée' : '📌 Retiré de la soirée'] = kinds[y.perm ? '📌 Toute la soirée' : '📌 Retiré de la soirée'] || []).push(y);
        else if (JSON.stringify(x) !== JSON.stringify(y)) (kinds.Modifié = kinds.Modifié || []).push(y); }
      if (A.length === B.length && A.every(function(it, i){ return it.t === B[i].t; })) A.forEach(function(it, i){ cmp(it, B[i]); });
      else { var ua = A.map(function(it){ return JSON.stringify(it); }), ub = [];   // différence en multi-ensemble, puis appariement par uid des restes
        B.forEach(function(it){ var sx = JSON.stringify(it), j = ua.indexOf(sx); if (j >= 0) ua.splice(j, 1); else ub.push(it); });
        ua = ua.map(function(sx){ return JSON.parse(sx); });
        ub.forEach(function(it){ var j = -1; if (key(it)) for (var q = 0; q < ua.length; q++) if (key(ua[q]) === key(it)){ j = q; break; }
          if (j >= 0){ cmp(ua[j], it); ua.splice(j, 1); } else add.push(it); });
        del = ua; }
      var parts = [], lst = function(verb, L){ parts.push(verb + ' ' + (L.length === 1 ? oName(L[0]) : L.length + ' éléments')); };
      if (kinds.Modifié && kinds.Modifié.length > 8){ kinds['Mise à jour'] = kinds.Modifié; delete kinds.Modifié; }
      if (add.length) lst('Ajouté', add); if (del.length) lst('Supprimé', del); Object.keys(kinds).forEach(function(k){ lst(k, kinds[k]); });
      return parts.join(' · ') || 'Modification'; }
    function oopsPanel(){ if (window.UI_TAB){ UI_TAB('oops'); return; }   // interface à panneaux : onglet « Oops » à droite
      var old = $('.oops-pan'); if (old){ old.remove(); window.OOPS_REFRESH = null; return; }
      var p = el('div', { 'class': 'oops-pan', style: 'position:fixed;right:12px;bottom:12px;z-index:9000;width:min(380px,92vw);max-height:60vh;overflow:auto;background:var(--paper,#F5EFE2);color:var(--ink,#1C1408);border:1.5px solid #1C1A2B;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.3);font:13px/1.35 system-ui,sans-serif' }, document.body);
      window.OOPS_REFRESH = function(){ oopsDraw(p, oopsPanel); }; OOPS_REFRESH(); }
    window.OOPS_INTO = function(c){ window.OOPS_REFRESH = function(){ oopsDraw(c, null); }; OOPS_REFRESH(); };
    window.OOPS_DIFF = oDiff;
    function oopsDraw(p, close){ p.innerHTML = '';
        var h = el('div', { 'class': 'oops-h', style: 'display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid rgba(0,0,0,.15);position:sticky;top:0;background:inherit' }, p);
        el('b', null, h).textContent = '🕘 Oops · ' + ((function(){ try { var o = soLoad(); return o ? o.groups[o.cur].name : ''; } catch(e){ return ''; } })() || 'plan'); if (close){ var x = el('button', { type: 'button', style: 'margin-left:auto' }, h); x.textContent = '✕'; x.onclick = close; }
        var steps = [];   // du plus récent au plus ancien : rétablissables (grisés), position actuelle, annulables
        var cur = UH.cur;
        for (var i = UH.r.length - 1; i >= 0; i--){ var prev = i === UH.r.length - 1 ? cur : UH.r[i + 1]; steps.push({ redo: UH.r.length - i, t: UH.lr[i], d: oDiff(prev, UH.r[i]) }); }
        steps.reverse();
        var pos = steps.length; steps.push({ here: true });
        for (var j = UH.u.length - 1; j >= 0; j--){ var nx = j === UH.u.length - 1 ? cur : UH.u[j + 1]; steps.push({ undo: UH.u.length - j, t: UH.lu[j], d: oDiff(UH.u[j], nx) }); }
        if (steps.length === 1){ el('div', { style: 'padding:10px;opacity:.7' }, p).textContent = 'Aucune modification du plan depuis l\'ouverture de ce groupe.'; return; }
        steps.forEach(function(st){ var r = el('div', { style: 'display:flex;gap:8px;align-items:baseline;padding:5px 10px;border-bottom:1px solid rgba(0,0,0,.06);' + (st.here ? 'background:rgba(217,130,43,.18);font-weight:600' : 'cursor:pointer') + (st.redo ? ';opacity:.5' : '') }, p);
          if (st.here){ r.textContent = '▶ Plan actuel'; return; }
          el('span', { style: 'font:11px var(--fn,monospace);opacity:.7;flex:0 0 auto' }, r).textContent = st.t ? new Date(st.t).toLocaleTimeString('fr-FR') : '';
          el('span', { style: 'flex:1' }, r).textContent = st.d;
          r.title = st.undo ? 'Revenir avant cette action (annule ' + st.undo + ' étape' + (st.undo > 1 ? 's' : '') + ')' : 'Refaire jusqu\'à cette action';
          r.onclick = function(){ var n = st.undo || st.redo; for (var k = 0; k < n; k++){ if (st.undo) uhGo(UH.u, UH.r, '', true); else uhGo(UH.r, UH.u, '', true); }
            toast(st.undo ? '↶ Retour avant : ' + esc(st.d) : '↷ Rétabli : ' + esc(st.d), [], 2200); }; }); }
    var UB = null, rs = $('#plReset');
    if (rs){ UB = {}; [['u', '↶', 'Annuler (Ctrl+Z)', undo], ['r', '↷', 'Rétablir (Ctrl+Y)', redo], ['c', '⧉', 'Copier la sélection (Ctrl+C)', function(){ copy(false); }], ['v', '📋', 'Coller (Ctrl+V)', paste], ['o', '🕘 Oops', 'Historique des modifications du plan (comme Oops sur grandMA)', oopsPanel]].forEach(function(b){
        var x = document.createElement('button'); x.type = 'button'; x.textContent = b[1]; x.title = b[2]; x.onclick = b[3]; rs.parentNode.insertBefore(x, rs); UB[b[0]] = x; }); uhBtns(); }
  }
  /* ════════ 23. ◀ ▶ DE L'INSPECTEUR : élément par élément, même après un clic dans l'inspecteur ou une multi-sélection ════════ */
  if (typeof fxStep === 'function' && typeof PL !== 'undefined'){
    var _fxS = fxStep; fxStep = function(d){ if (!PL.on) return _fxS.apply(this, arguments);
      PL.msel = []; if (typeof INS !== 'undefined') INS.for = -1;
      var a = document.activeElement; if (a && a.blur && $('#inspector') && $('#inspector').contains(a)) a.blur();
      _fxS.apply(this, arguments); };   // un seul élément à la fois (le cadre du groupe lié reste affiché dans l'inspecteur)
  }

  /* ════════ 25. INTERFACE À PANNEAUX (ui.js) : API, relance, changement de plateau, lien plateau en lecture seule ════════ */
  function roPack(){ var o = soLoad(); if (o) soSync(o); var G = o ? o.groups : [snap({ name: ($('#plGroup') || {}).value || 'Groupe' })];
    var keep = {}; G.forEach(function(g){ ((g.impl && g.impl.items) || []).forEach(function(it){ if (it.lk) keep[it.uid] = 1; }); });
    return { v: 1, d: ($('#plDate') || {}).value || '', c: o ? o.cur : 0, g: G.map(function(g){ return { n: g.name || '', s: g.set || '', b: g.bal || '', i: cleanItems((g.impl && g.impl.items) || []).map(function(it){ var c = {}; for (var k in it){ if (k === '_orig' || it[k] === '' || it[k] == null) continue; c[k] = it[k]; } return c; }) }; }) }; }
  var _srUI = soRender; soRender = function(){ _srUI(); if (window.UI_FRISE) UI_FRISE(); };
  window.XUI = {
    short: SHORT, base: BASE, son: window.PAGE_MODE === 'son', esc: esc, toast: toast,
    so: function(){ return soLoad(); }, go: function(i){ var o = soLoad(); if (o && i !== o.cur) soGo(o, i); },
    render: function(){ soRender(); },
    qr: function(url){ return loadQR().then(function(){ return qrSvg(url); }); },
    // décaler toute la soirée de « min » minutes : balances, sets et feuille de route
    shift: function(min, what){ min = Math.round(+min || 0); if (!min) return 0; what = what || { bal: true, set: true, route: true }; var n = 0;
      var sh = function(t){ var m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); if (!m) return t; var v = ((+m[1] * 60 + +m[2] + min) % 1440 + 1440) % 1440; n++; return String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0'); };
      var o = soLoad(); if (o){ o.groups.forEach(function(g){ if (what.bal){ g.bal = sh(g.bal); if (g.arr) g.arr = sh(g.arr); } if (what.set) g.set = sh(g.set); }); soSave(o); }
      if (what.route && window.ROUTE){ var R0 = ROUTE.get(); if (R0 && R0.h){ R0.h.forEach(function(r){ r[0] = sh(r[0]); r[1] = sh(r[1]); }); ROUTE.put(R0); } }
      soRender(); return n; },
    fbxPing: function(){ return Promise.resolve(null); },
    dossier: function(){ window.DOSSIER = true; printFiche(); },
    roLink: function(){ return encode(roPack()).then(function(c){ return location.origin + location.pathname + '#ro=' + c; }); }
  };
  // lien « plateau » en lecture seule pour l'équipe plateau : rien n'est enregistré sur l'appareil qui l'ouvre
  (function(){
    var m = /[#&]ro=([A-Za-z0-9_-]+)/.exec(location.hash); if (!m || window.PAGE_MODE === 'son') return;
    window.RO_MODE = true; document.documentElement.classList.add('ro');
    var _set = Storage.prototype.setItem; Storage.prototype.setItem = function(k){ if (this === localStorage && !/^(tour-done:|regie-)|theme/.test(k)) return; return _set.apply(this, arguments); };
    Storage.prototype.removeItem = (function(_rm){ return function(k){ if (this === localStorage && !/^(tour-done:)/.test(k)) return; return _rm.apply(this, arguments); }; })(Storage.prototype.removeItem);
    decode(m[1]).then(function(d){ d = cleanDeep(d, 0); if (!d || !Array.isArray(d.g) || !d.g.length) throw 0;
      var G = d.g.slice(0, 30).map(function(g){ return { n: String(g.n || '').slice(0, 80), s: String(g.s || '').slice(0, 8), b: String(g.b || '').slice(0, 8), i: cleanItems(g.i) }; });
      var bar = el('div', { id: 'roBar', 'class': 'so-bar ro-bar' }), pa = $('.plot-area'); if (pa) pa.insertBefore(bar, pa.firstChild);
      var cur = Math.min(G.length - 1, Math.max(0, +d.c || 0));
      function showG(i){ cur = i; var it = G[i].i; window.plLoad = function(){ PL.items = JSON.parse(JSON.stringify(it)); };
        var hv = document.documentElement.classList.contains('visitor'); document.documentElement.classList.remove('visitor');
        try { show('sol'); PL.on = false; plSet(true); } finally { if (hv) document.documentElement.classList.add('visitor'); }
        bar.innerHTML = ''; el('span', { 'class': 'so-l' }, bar).textContent = 'Plateau' + (d.d ? ' · ' + d.d : '') + ' (lecture seule)';
        G.forEach(function(g, k){ var b = el('button', { type: 'button', 'class': 'so-t' + (k === cur ? ' on' : '') }, bar); b.textContent = (k + 1) + ' · ' + (g.n || 'Groupe ' + (k + 1)) + (g.s ? ' · ' + g.s : ''); b.onclick = function(){ showG(k); }; }); }
      showG(cur);
    }).catch(function(){ toast('Lien plateau abîmé.', [], 6000); });
  })();

  /* ════════ 28. OOPS POUR TOUTES LES DONNÉES : plan, son, setlist et consignes, horaires, groupes, focus, feuille de route ════════
     L'état de la soirée est relevé toutes les 1,5 s ; chaque changement devient une ligne de l'historique (gardé dans l'onglet).
     Cliquer une ligne remet la soirée comme avant cette action ; le retour lui-même s'ajoute à l'historique (on peut donc revenir). */
  (function(){
    if (!window.PL || !PL.KEY || window.RO_MODE || typeof shareData !== 'function') return;
    try { if (sessionStorage.getItem('demo-mode') === '1') return; } catch(e){}
    var OK = 'oops:' + PL.KEY, H = { list: [], last: null, on: false, box: null, t: null };
    function st(){ try { return JSON.parse(JSON.stringify(packShare(shareData()))); } catch(e){ return null; } }
    function cmpK(s){ try { var o = JSON.parse(s); if (o && o.so) delete o.so.cur; return JSON.stringify(o); } catch(e){ return s; } }   // changer de groupe affiché n'est pas une modif
    function gs(o){ return o && o.so && o.so.groups ? o.so.groups : [{ name: o && o.g || '', impl: { items: o && o.i || [] }, son: o && o.son, lt: o && o.lt }]; }
    function J(x){ return JSON.stringify(x == null ? null : x); }
    function label(a, b){ var A, B; try { A = JSON.parse(a); B = JSON.parse(b); } catch(e){ return 'Modification'; }
      var ga = gs(A), gb = gs(B), out = [];
      if (ga.length !== gb.length) out.push(gb.length > ga.length ? 'Groupe ajouté' : 'Groupe retiré');
      else ga.forEach(function(g, i){ if ((g.name || '') !== (gb[i].name || '')) out.push('Groupe renommé : ' + (gb[i].name || '?')); });
      gb.forEach(function(g, i){ var a = ga.filter(function(x){ return (x.name || '') === (g.name || ''); })[0] || ga[i]; if (!a) return; var n = g.name || ('groupe ' + (i + 1));
        var ia = a.impl && a.impl.items || [], ib = g.impl && g.impl.items || [];
        if (J(ia) !== J(ib)) out.push((window.OOPS_DIFF ? OOPS_DIFF(J(ia), J(ib)) : 'Plan modifié') + ' · ' + n);
        if (J(a.son && a.son.inputs) !== J(g.son && g.son.inputs)) out.push('Input list · ' + n);
        if (J(a.son && a.son.mixes) !== J(g.son && g.son.mixes)) out.push('Retours · ' + n);
        if (J(a.lt) !== J(g.lt)) out.push('Setlist / consignes · ' + n);
        if ((a.bal || '') !== (g.bal || '') || (a.set || '') !== (g.set || '') || (a.arr || '') !== (g.arr || '')) out.push('Horaires · ' + n);
        if (!!a.tl !== !!g.tl || !!a.ts !== !!g.ts) out.push('Lighteux / sondier · ' + n); });
      if (J(A.fo) !== J(B.fo)) out.push('Focus / réglages des projecteurs');
      if (J(A.rt) !== J(B.rt)) out.push('Feuille de route');
      if (J(A.sp) !== J(B.sp)) out.push('Plateau son');
      return out.length ? out.slice(0, 3).join(' · ') + (out.length > 3 ? ' (+' + (out.length - 3) + ')' : '') : 'Modification'; }
    // historique gardé dans l'onglet, compressé
    function zip(t){ if (!window.CompressionStream) return Promise.resolve('0' + t);
      return new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer().then(function(b){ var u = new Uint8Array(b), s = ''; for (var i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return '1' + btoa(s); }); }
    function unzip(z){ if (!z) return Promise.resolve(null); if (z[0] === '0') return Promise.resolve(z.slice(1));
      var b = atob(z.slice(1)), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
      return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }
    /* copie durable (localStorage) plus courte : 12 retours, 600 Ko maxi, pour ne jamais gêner l'enregistrement des vraies données */
    function keepLocal(){ var n = 12; (function go(){ var L = H.list.slice(-n); zip(JSON.stringify({ list: L, last: H.last })).then(function(z){ if (z.length > 6e5 && n > 2){ n = Math.floor(n / 2); return go(); } try { localStorage.setItem(OK, z); } catch(e){ try { localStorage.removeItem(OK); } catch(e2){} } }); })(); }
    function persist(){ clearTimeout(H.t); H.t = setTimeout(function(){ zip(JSON.stringify({ list: H.list, last: H.last })).then(function(z){ try { sessionStorage.setItem(OK, z); } catch(e){ H.list = H.list.slice(-10); } }); keepLocal(); }, 400); }
    function push(before, after, lbl){ var t = Date.now(), p = H.list[H.list.length - 1];
      if (p && t - p.t < 2500 && p.l === lbl) { p.t = t; }   // rafale sur la même chose : une seule ligne
      else { H.list.push({ t: t, l: lbl, s: before }); if (H.list.length > 40) H.list.shift(); }
      persist(); draw(); }
    function tick(){ var c = st(); if (!c) return; var s = JSON.stringify(c); if (H.last == null){ H.last = s; persist(); return; }
      if (cmpK(s) !== cmpK(H.last)){ push(H.last, s, label(H.last, s)); } H.last = s; }
    function restore(e){ var cur = H.last, o; try { o = JSON.parse(e.s); var now = JSON.parse(cur); if (o.so && now.so) o.so.cur = Math.min(o.so.groups.length - 1, now.so.cur || 0); } catch(er){ return; }
      H.list.push({ t: Date.now(), l: '↶ Retour avant « ' + e.l + ' »', s: cur }); H.last = null;
      zip(JSON.stringify({ list: H.list, last: null })).then(function(z){ try { sessionStorage.setItem(OK, z); try { localStorage.removeItem(OK); } catch(e3){} sessionStorage.setItem('oops-msg', e.l); var lv = window.LIVE && LIVE.state(); if (lv && lv.on && !lv.ro) sessionStorage.setItem('live-dirty', lv.slug); } catch(er){}
        var d = unpackShare(o); if (!d || !d.i) return; try { applyShare(d, false); } catch(er){ return; } location.reload(); }); }
    function draw(){ var p = H.box; if (!p) return; p.innerHTML = '';
      var h = el('div', { 'class': 'oops-h', style: 'display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid rgba(0,0,0,.15);position:sticky;top:0;background:inherit' }, p);
      el('b', null, h).textContent = '🕘 Oops · toute la soirée';
      if (!H.list.length){ el('div', { style: 'padding:10px;opacity:.7' }, p).textContent = 'Aucune modification ces 7 derniers jours sur cet appareil (plan, son, setlist, horaires, focus, feuille de route).'; return; }
      var r0 = el('div', { style: 'padding:5px 10px;background:rgba(217,130,43,.18);font-weight:600' }, p); r0.textContent = '▶ État actuel';
      H.list.slice().reverse().forEach(function(e){ var r = el('div', { style: 'display:flex;gap:8px;align-items:baseline;padding:5px 10px;border-bottom:1px solid rgba(0,0,0,.06);cursor:pointer', title: 'Remettre la soirée comme avant cette action (le retour s\'ajoute à l\'historique : on peut y revenir)' }, p);
        var dT = new Date(e.t); el('span', { style: 'font:11px var(--fn,monospace);opacity:.7;flex:0 0 auto' }, r).textContent = (dT.toDateString() === new Date().toDateString() ? '' : dT.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' ') + dT.toLocaleTimeString('fr-FR');
        el('span', { style: 'flex:1' }, r).textContent = e.l;
        r.onclick = function(){ restore(e); }; }); }
    window.OOPS_INTO = function(c){ H.box = c; window.OOPS_REFRESH = draw; draw(); };
    window.OOPS_ALL = { state: function(){ return H; }, tick: tick };
    var msg = null; try { msg = sessionStorage.getItem('oops-msg'); sessionStorage.removeItem('oops-msg'); } catch(e){}
    if (msg) setTimeout(function(){ toast('↶ Soirée remise comme avant « ' + esc(msg) + ' ». Le retour est dans Oops : tu peux y revenir.', [], 5000); }, 400);
    var z0 = null; try { z0 = sessionStorage.getItem(OK) || localStorage.getItem(OK); } catch(e){}
    unzip(z0).then(function(t){ try { var o = JSON.parse(t || 'null'); if (o){ var lim = Date.now() - 7 * 864e5; H.list = (o.list || []).filter(function(e){ return e.t > lim; }); H.last = o.last; } } catch(e){} }, function(){})
      .then(function(){ setTimeout(function(){ tick(); setInterval(tick, 1500); draw(); }, 300); });
  })();

  /* ════════ 30. CARNET DE PANNES (gardé sur l'appareil, par élément de l'implantation) ════════ */
  (function(){
    if (typeof PL === 'undefined') return;
    function ns(t, a, p){ var n = document.createElementNS('http://www.w3.org/2000/svg', t); for (var k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; }
    el('style', null, document.head).textContent = '.pn-box{margin:8px 0;padding:8px;border:1px solid var(--rule,#ccc);border-radius:4px;font:12px var(--fb,system-ui)}.pn-box b{display:block;font:600 11px var(--fn,monospace);letter-spacing:.06em;text-transform:uppercase;margin-bottom:4px}.pn-box.on{border-color:#C62828}.pn-box .row{display:flex;gap:6px}.pn-box input{flex:1;min-width:0}.pn-b{pointer-events:none}';
    var PNK = 'pannes:' + SHORT;
    function pnRaw(){ try { return JSON.parse(localStorage.getItem(PNK) || '{}') || {}; } catch(e){ return {}; } }
    function pnAll(){ var o = pnRaw(), r = {}; Object.keys(o).forEach(function(k){ var v = o[k]; if (v && typeof v === 'object' && !v.x && v.t) r[k] = { t: String(v.t).slice(0, 160), d: +v.d || 0, n: String(v.n || '').slice(0, 160) }; }); return r; }
    function pnPut(o){ try { localStorage.setItem(PNK, JSON.stringify(o)); } catch(e){} pnDraw(); }
    function iKey(it){ return it && it.uid ? 'I:' + it.uid : null; }
    function iLab(it){ var tn = (window.T && T[it.t] && T[it.t].n) || it.t; return (it.lbl || it.name || 'Élément') + ' · ' + tn + (it.addr ? ' (' + it.addr + ')' : ''); }
    function pnBox(host, key, lab){ if (!host || !key) return; var o = pnAll(), p = o[key], old = host.querySelector('.pn-box'); if (old) old.remove();
      var b = el('div', { 'class': 'pn-box' + (p ? ' on' : '') }, host); el('b', null, b).textContent = '🔧 Panne';
      if (p){ el('div', null, b).textContent = p.t; el('div', { style: 'opacity:.7;font-size:11px' }, b).textContent = 'notée le ' + new Date(p.d).toLocaleDateString('fr-FR');
        var r = el('div', { 'class': 'row' }, b), ok = el('button', { type: 'button' }, r); ok.textContent = '✓ Réparé'; ok.onclick = function(){ var o2 = pnAll(); delete o2[key]; pnPut(o2); pnBox(host, key, lab); }; }
      else { var r2 = el('div', { 'class': 'row' }, b), x = el('input', { placeholder: 'ex. pixel HS, couleur bloquée…', maxlength: '160' }, r2), go = el('button', { type: 'button' }, r2); go.textContent = 'Noter';
        var add = function(){ var t = x.value.trim(); if (!t) return x.focus(); var o2 = pnAll(); o2[key] = { t: t, d: Date.now(), n: lab }; pnPut(o2); pnBox(host, key, lab); };
        go.onclick = add; x.onkeydown = function(e){ if (e.key === 'Enter') add(); }; } }
    if (typeof plInspector === 'function'){ var _piPn = plInspector; plInspector = function(){ var r = _piPn.apply(this, arguments); var it = PL.on && PL.items[PL.sel];
      if (it && !(window.T && T[it.t] && T[it.t].deco)) pnBox($('#ib .ib') || $('#ib'), iKey(it), iLab(it)); return r; }; }
    function pnDraw(){ document.querySelectorAll('.pn-b').forEach(function(n){ n.remove(); }); var o = pnAll(); if (!Object.keys(o).length || !(PL.on && PL.layer)) return;
      PL.items.forEach(function(it){ var p = o[iKey(it)]; if (!p) return; var g = ns('g', { 'class': 'pn-b', transform: 'translate(' + (it.x + 13) + ',' + (it.y - 13) + ')' }, PL.layer);
        ns('circle', { r: '9', fill: '#C62828', stroke: '#fff', 'stroke-width': '2' }, g); ns('text', { 'text-anchor': 'middle', y: '5', fill: '#fff', 'font-size': '14', 'font-weight': '700', 'font-family': 'system-ui,sans-serif' }, g).textContent = '!';
        ns('title', {}, g).textContent = '🔧 ' + p.t; }); }
    if (typeof plDraw === 'function'){ var _pdPn = plDraw; plDraw = function(){ var r = _pdPn.apply(this, arguments); pnDraw(); return r; }; }
    setTimeout(pnDraw, 0);
    window.PANNES = { all: pnAll, draw: pnDraw, put: pnPut, raw: pnRaw };
    window.PANNES_HTML = function(){ var o = pnAll(), k = Object.keys(o); if (!k.length) return '';
      return '<h2>Pannes en cours</h2><table><thead><tr><th>Élément</th><th>Panne</th><th>Depuis</th></tr></thead><tbody>' + k.map(function(x){ var p = o[x]; return '<tr><td>' + esc(p.n || x) + '</td><td>' + esc(p.t) + '</td><td>' + esc(new Date(p.d).toLocaleDateString('fr-FR')) + '</td></tr>'; }).join('') + '</tbody></table>'; };
  })();
})();

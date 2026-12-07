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

  /* ════════ 5. ÉDITION DU GRILL (placement) ════════ */
  F.forEach(function(f){ f._bx = f.x; f._by = f.y; });
  var GE = window.GE = { on: false, drag: false };
  function svgP(svg, ev){ var pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); }
  function moveFx(idx){
    var f = F[idx], g = groups[idx], dx = f.x - f._bx, dy = f.y - f._by;
    if (dx || dy) g.setAttribute('transform', 'translate(' + dx + ' ' + dy + ')'); else g.removeAttribute('transform');
    refreshFx(idx);
    var tr = document.querySelector('#ptb tr[data-i="' + idx + '"]'); if (tr && tr.lastChild) tr.lastChild.textContent = meters(f);
  }
  GE.moved = function(){ F.forEach(function(f, i){ if (f.x !== f._bx || f.y !== f._by) moveFx(i); }); };
  GE.moved();
  // perches : libellés du plan (P1 / U1…, Service, contre / mid / face…)
  var PIPES = [];
  Array.prototype.forEach.call(svgs.grill.children, function(n){
    if (n.tagName !== 'text') return; var t = n.textContent.trim(), x = +n.getAttribute('x'), y = +n.getAttribute('y');
    if ((n.getAttribute('text-anchor') === 'end' && x < 360 && t.length < 14) || /^Public/.test(t)) PIPES.push({ lbl: t.replace(/\s*·.*$/, ''), y: y - 4 });
  });
  function nearestPipe(y){ var b = null; PIPES.forEach(function(p){ if (!b || Math.abs(p.y - y) < Math.abs(b.y - y)) b = p; }); return b ? b.lbl : ''; }
  function snap(idx, nx, ny){
    var bx = null, by = null;
    F.forEach(function(o, j){ if (j === idx || o.v !== 'grill') return;
      if (Math.abs(o.x - nx) < 6 && (bx == null || Math.abs(o.x - nx) < Math.abs(bx - nx))) bx = o.x;
      if (Math.abs(o.y - ny) < 6 && (by == null || Math.abs(o.y - ny) < Math.abs(by - ny))) by = o.y; });
    return { x: bx != null ? bx : nx, y: by != null ? by : ny };
  }
  function geRotate(idx, d){ var f = F[idx]; f.rot = norm((f.rot || 0) + d); refreshFx(idx); storeFx(idx); showHandle(idx); if (BOX && BOX.isConnected) BOX._set(f); fillPlace(idx); }
  function geRemove(idx){
    var f = F[idx], o = loadFO(), k = fkey(f);
    if (f._add != null){ if (o['+'] && o['+'][f._add]) o['+'][f._add].del = true; }
    else { o[k] = o[k] || {}; o[k].hide = true; }
    saveFO(o); clear();
    groups[idx].style.display = 'none'; var fz = document.querySelector('.focus[data-i="' + idx + '"]'); if (fz) fz.style.display = 'none';
    var tr = document.querySelector('#ptb tr[data-i="' + idx + '"]'); if (tr) tr.style.display = 'none';
    toast('Projecteur retiré du grill' + (f.uni === 'G' ? ' (circuit ' + f.addr + ')' : ' (' + f.addr + ')') + '.', [{ t: 'Annuler', f: function(){
      var o2 = loadFO(); if (f._add != null){ if (o2['+'] && o2['+'][f._add]) delete o2['+'][f._add].del; } else if (o2[k]){ delete o2[k].hide; if (!Object.keys(o2[k]).length) delete o2[k]; }
      saveFO(o2); groups[idx].style.display = ''; if (fz) fz.style.display = ''; if (tr) tr.style.display = ''; } }], 8000);
  }
  function fidRule(t, uni, addr){
    if (uni === 'G'){ var ex = F.find(function(f){ return f.uni === 'G' && f.fid && /^\d+$/.test(f.addr); }); return ex ? ex.fid - (+ex.addr) + (+addr) : null; }
    return (typeof FID !== 'undefined' && FID[addr]) || null;
  }
  function geAdd(t, addr, x, y, extra){
    var ty = T[t], grad = ty.mode === 'Gradateur', uni;
    addr = String(addr || '').trim();
    if (grad){ if (!/^\d+$/.test(addr)) throw new Error('indiquer un numéro de circuit'); uni = 'G'; }
    else { var m = /^(\d+)\.(\d+)$/.exec(addr); if (!m) throw new Error('indiquer une adresse U.AAA (ex. 2.300)'); uni = +m[1]; if (!UC[uni]) throw new Error('univers ' + uni + ' inconnu sur ce plan'); addr = m[1] + '.' + String(+m[2]).padStart(3, '0'); }
    var o = loadFO(); o['+'] = o['+'] || [];
    var a = { t: t, uni: uni, addr: addr, x: Math.round(x), y: Math.round(y), rot: 0, pos: nearestPipe(y) };
    var fid = fidRule(t, uni, addr); if (fid) a.fid = fid;
    if (extra) for (var k in extra) if (extra[k] != null && extra[k] !== '') a[k] = extra[k];
    o['+'].push(a); saveFO(o); return o['+'].length - 1;
  }
  function geReload(selKey){ try { sessionStorage.setItem('ge-on', '1'); if (selKey != null) sessionStorage.setItem('ge-sel', String(selKey)); } catch(e){} location.reload(); }
  // barre d'outils
  var tabsBar = $('.tabs'), geBtn = el('button', { type: 'button', id: 'geBtn', 'class': 'ge-btn', title: 'Déplacer, tourner, ajouter ou retirer des projecteurs du grill' });
  geBtn.textContent = '✎ Éditer le grill';
  if (tabsBar) tabsBar.appendChild(geBtn);
  var geBar = el('div', { id: 'geTools', 'class': 'ge-tools' });
  var plotArea = $('.plot-area'); if (plotArea) plotArea.insertBefore(geBar, plotArea.firstChild);
  var tsel = el('select', { id: 'geType', 'aria-label': 'Type de projecteur à ajouter' }, geBar);
  Object.keys(T).sort(function(a, b){ return T[a].n.localeCompare(T[b].n); }).forEach(function(k){ if (k === 'ext') return; var op = el('option', { value: k }, tsel); op.textContent = T[k].n; });
  tsel.value = T.pc650 ? 'pc650' : Object.keys(T)[0];
  var tadr = el('input', { id: 'geAddr', placeholder: 'circuit (ex. 24) ou U.AAA', size: 18 }, geBar);
  function phAddr(){ tadr.placeholder = T[tsel.value].mode === 'Gradateur' ? 'n° de circuit (ex. 24)' : 'adresse U.AAA (ex. 2.300)'; }
  tsel.onchange = phAddr; phAddr();
  var bAdd = el('button', { type: 'button' }, geBar); bAdd.textContent = '+ Ajouter';
  bAdd.onclick = function(){ try { var vb = svgs.grill.viewBox.baseVal; var k = geAdd(tsel.value, tadr.value, OX, vb.y + vb.height * .45); geReload('+' + k); } catch(e){ toast(esc(e.message)); } };
  var bL = el('button', { type: 'button', title: 'Tourner −15° (Maj+R)' }, geBar); bL.textContent = '⟲';
  var bR = el('button', { type: 'button', title: 'Tourner +15° (R)' }, geBar); bR.textContent = '⟳';
  var bDel = el('button', { type: 'button', title: 'Retirer le projecteur sélectionné (Suppr)' }, geBar); bDel.textContent = 'Retirer';
  var bRes = el('button', { type: 'button', title: 'Remettre tous les projecteurs du grill comme sur le plan imprimé (les focus sont gardés)' }, geBar); bRes.textContent = '↺ Plan imprimé';
  function selIdx(){ return (CUR >= 0 && F[CUR].v === 'grill') ? CUR : -1; }
  bL.onclick = function(){ var i = selIdx(); if (i >= 0) geRotate(i, -15); };
  bR.onclick = function(){ var i = selIdx(); if (i >= 0) geRotate(i, 15); };
  bDel.onclick = function(){ var i = selIdx(); if (i >= 0) geRemove(i); };
  bRes.onclick = function(){ var o = loadFO(); Object.keys(o).forEach(function(k){ if (k === '+'){ delete o[k]; return; } if (k.indexOf('grill|') !== 0) return; delete o[k].x; delete o[k].y; delete o[k].hide; if (!Object.keys(o[k]).length) delete o[k]; }); saveFO(o); geReload(); };
  function geSet(on){
    GE.on = on; document.body.classList.toggle('ge-on', on); geBtn.classList.toggle('on', on);
    geBtn.textContent = on ? '✓ Terminer l\'édition' : '✎ Éditer le grill';
    if (CUR >= 0) pick(CUR);
  }
  geBtn.onclick = function(){ geSet(!GE.on); };
  var _show = show;
  show = function(v){ _show(v); geBtn.style.display = v === 'grill' ? '' : 'none'; if (v !== 'grill' && GE.on) geSet(false); };
  // glisser-déposer
  svgs.grill.addEventListener('pointerdown', function(ev){
    if (!GE.on || ev.button > 0) return; var g = ev.target.closest && ev.target.closest('.fixture-group'); if (!g) return;
    var idx = groups.indexOf(g); if (idx < 0 || F[idx].v !== 'grill') return;
    ev.preventDefault(); var f = F[idx], p0 = svgP(svgs.grill, ev), ox = f.x, oy = f.y, moved = false;
    function mv(e2){ var p = svgP(svgs.grill, e2); if (!moved && Math.hypot(p.x - p0.x, p.y - p0.y) < 3) return; moved = true; GE.drag = true;
      var nx = ox + p.x - p0.x, ny = oy + p.y - p0.y; if (!e2.shiftKey){ var s2 = snap(idx, nx, ny); nx = s2.x; ny = s2.y; }
      f.x = Math.round(nx); f.y = Math.round(ny); moveFx(idx); if (CUR === idx){ showHandle(idx); fillPlace(idx); } }
    function up(){ window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      if (moved){ storeFx(idx); setTimeout(function(){ GE.drag = false; }, 0); if (CUR !== idx) pick(idx); } }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }, true);
  svgs.grill.addEventListener('click', function(ev){ if (GE.drag){ ev.stopPropagation(); ev.preventDefault(); GE.drag = false; } }, true);
  document.addEventListener('keydown', function(ev){
    if (!GE.on || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return; var i = selIdx(); if (i < 0) return;
    if (ev.key === 'r' || ev.key === 'R'){ ev.preventDefault(); geRotate(i, ev.shiftKey ? -15 : 15); }
    else if (ev.key === 'Delete' || ev.key === 'Backspace'){ ev.preventDefault(); geRemove(i); }
  });
  // bloc « Placement » dans l'inspecteur
  var PBOX = null;
  function fillPlace(idx){ if (PBOX && PBOX.isConnected && PBOX._i === idx) PBOX._set(); }
  function addPlace(idx){
    PBOX = null; var f = F[idx]; if (!GE.on || f.v !== 'grill') return;
    var host = $('#ib .ib') || $('#ib'), b = el('div', { 'class': 'fe-box' }); host.insertBefore(b, host.querySelector('.fe-box'));
    el('div', { 'class': 'fe-t' }, b).textContent = 'Placement (grill)';
    var r = el('div', { 'class': 'fe-r' }, b);
    function row(lbl, step, get, setv){ el('span', null, r).textContent = lbl; var x = el('input', { type: 'number', step: step }, r); x.value = get(); x.addEventListener('input', function(){ var n = parseFloat(x.value); if (isNaN(n)) return; setv(n); moveFx(idx); storeFx(idx); showHandle(idx); if (BOX && BOX.isConnected) BOX._set(f); pp.textContent = nearestPipe(f.y); }); return { i: x, g: get }; }
    var rows = [
      row('X (m, − = jardin)', .05, function(){ return ((f.x - OX) / PPM).toFixed(2); }, function(n){ f.x = Math.round(OX + n * PPM); }),
      row('Y (m)', .05, function(){ return ((f.y - OY) / PPM).toFixed(2); }, function(n){ f.y = Math.round(OY + n * PPM); }),
      row('Rotation symbole (°)', 15, function(){ return f.rot || 0; }, function(n){ f.rot = norm(n); })];
    el('span', null, r).textContent = 'Perche la plus proche'; var pp = el('span', null, r); pp.textContent = nearestPipe(f.y);
    var bt = el('div', null, b);
    var b1 = el('button', { type: 'button' }, bt); b1.textContent = 'Retirer'; b1.onclick = function(){ geRemove(idx); };
    if (f._add == null){ var b2 = el('button', { type: 'button', style: 'margin-left:6px' }, bt); b2.textContent = 'Position d\'origine'; b2.onclick = function(){ f.x = f._orig.x; f.y = f._orig.y; f.rot = f._orig.rot; moveFx(idx); storeFx(idx); showHandle(idx); b._set(); if (BOX && BOX.isConnected) BOX._set(f); }; }
    b._i = idx; b._set = function(){ rows.forEach(function(q){ if (document.activeElement !== q.i) q.i.value = q.g(); }); pp.textContent = nearestPipe(f.y); };
    PBOX = b;
  }
  var _pick2 = pick;
  pick = function(idx){ _pick2(idx); if (!PL.on) addPlace(idx); };
  // retour après un ajout / un import
  (function(){ var on = null, s2 = null; try { on = sessionStorage.getItem('ge-on'); s2 = sessionStorage.getItem('ge-sel'); sessionStorage.removeItem('ge-on'); sessionStorage.removeItem('ge-sel'); } catch(e){}
    if (on){ show('grill'); geSet(true); if (s2){ var i = F.findIndex(function(f){ return fkey(f) === s2; }); if (i >= 0){ pick(i); var pa = $('.plot-area'); if (pa) pa.scrollIntoView({ block: 'start' }); } } } })();

  /* ════════ CSV DU PATCH : export / import (focus + placement) ════════ */
  var CSVCOLS = ['fixture_id','nom','instances','type','mode','univers','adresse_debut','adresse_fin','canaux','plan','position','x_m','y_m','rotation_symbole','orientation_deg','portee_m','ouverture_deg','ref','modifie','grouping','grouping_id','note'];
  function modif(f){
    if (f._add != null) return 'ajouté'; var o = f._orig || {}, m = [];
    if (f.x !== o.x || f.y !== o.y || (f.rot || 0) !== (o.rot || 0)) m.push('placement');
    if (f.aim !== o.aim || f.throw !== o.throw || f.beam !== o.beam || ((f.rot || 0) !== (o.rot || 0) && !usesAim(f) && BEAM[f.t])) m.push('focus');
    return m.join(' + ');
  }
  function patchCsvOut(){
    var L = [csvLine(CSVCOLS)];
    var ord = F.map(function(f, i){ return i; }).sort(function(a, b){ return addrKey(F[a]) - addrKey(F[b]) || F[a].x - F[b].x; });
    ord.forEach(function(i){
      var f = F[i], ty = T[f.t], gr = f.uni === 'G', p = gr ? null : f.addr.split('.'), fp = Math.max(ty.fp || 1, 1), bm = !!BEAM[f.t];
      L.push(csvLine([f.fid || '', f.name || '', gr ? '' : instRange(f), ty.n, ty.mode, gr ? 'GRAD' : 'U' + f.uni, gr ? 'circuit ' + f.addr : f.addr,
        gr ? '' : p[0] + '.' + String(+p[1] + fp - 1).padStart(3, '0'), gr ? '' : (ty.fp || ''), f.v === 'grill' ? 'Grill' : 'Sol', f.pos,
        dec((f.x - OX) / PPM), dec((f.y - OY) / PPM), norm(f.rot || 0), bm ? norm(aimDeg(f)) : '', bm ? dec((f.throw || 1) * FOCUS_LEN / PPM) : '', bm ? beamOf(f) : '',
        fkey(f), modif(f), f.grp ? f.grp[0] : '', f.grp ? f.grp[1] : '', f.note || '']));
    });
    csvDownload((SHORT === 'Jack Jack' ? 'JackJack_patch_26-27' : 'ToiToi_patch') + '.csv', L);
  }
  function patchCsvIn(txt){
    var rows = csvParse(txt).filter(function(r){ return r.length > 1 && (r[0] || '')[0] !== '#'; });
    if (!rows.length) throw new Error('fichier vide');
    var h = rows[0].map(function(x){ return x.trim().toLowerCase(); }), ix = {};
    CSVCOLS.forEach(function(c){ ix[c] = h.indexOf(c); });
    if (ix.orientation_deg < 0 && ix.x_m < 0) throw new Error('colonnes du patch introuvables (exporter d\'abord le patch en CSV)');
    function g(r, c){ return ix[c] >= 0 ? (r[ix[c]] || '').trim() : ''; }
    var byRef = {}; F.forEach(function(f, i){ byRef[fkey(f)] = i; });
    var byName = {}; Object.keys(T).forEach(function(k){ byName[T[k].n.toLowerCase()] = k; });
    var n = 0, added = 0, changed = {};
    rows.slice(1).forEach(function(r){
      var ref = g(r, 'ref'), cand = [];
      if (ix.ref >= 0 && ref){ if (byRef[ref] != null) cand = [byRef[ref]]; else return; }
      else if (ix.ref >= 0 && !ref && g(r, 'plan').toLowerCase() === 'grill'){
        // nouvelle ligne sans réf. : projecteur ajouté au grill
        var t = byName[g(r, 'type').toLowerCase()]; if (!t) return;
        var ad = g(r, 'adresse_debut').replace(/^circuit\s*/i, ''), xm = num(g(r, 'x_m')), ym = num(g(r, 'y_m'));
        if (isNaN(xm) || isNaN(ym)) return;
        try { geAdd(t, ad, OX + xm * PPM, OY + ym * PPM, { rot: num(g(r, 'rotation_symbole')) || 0, pos: g(r, 'position') }); added++; } catch(e){}
        return;
      } else {
        F.forEach(function(f, i){ var plan = f.v === 'grill' ? 'grill' : 'sol', ad = f.uni === 'G' ? 'circuit ' + f.addr : f.addr;
          if (g(r, 'plan').toLowerCase() === plan && g(r, 'adresse_debut') === ad && Math.abs(num(g(r, 'x_m')) - (f.x - OX) / PPM) < .02 && Math.abs(num(g(r, 'y_m')) - (f.y - OY) / PPM) < .02) cand.push(i); });
      }
      cand.forEach(function(i){
        var f = F[i], v;
        if (ix.ref >= 0 && f.v === 'grill'){
          v = num(g(r, 'x_m')); if (!isNaN(v)){ var nx = Math.round(OX + v * PPM); if (Math.abs(nx - f.x) > 1) f.x = nx; }
          v = num(g(r, 'y_m')); if (!isNaN(v)){ var ny = Math.round(OY + v * PPM); if (Math.abs(ny - f.y) > 1) f.y = ny; }
        }
        v = num(g(r, 'rotation_symbole')); if (!isNaN(v) && norm(v) !== norm(f.rot || 0)) f.rot = norm(v);
        if (BEAM[f.t]){
          v = num(g(r, 'orientation_deg')); if (!isNaN(v)){ if (usesAim(f)) f.aim = norm(v); else if (ix.rotation_symbole < 0 && norm(v) !== norm(f.rot || 0)) f.rot = norm(v); }
          v = num(g(r, 'portee_m')); if (!isNaN(v) && v > 0){ var th = Math.round(v * PPM / FOCUS_LEN * 1000) / 1000; if (Math.abs(th - (f.throw || 1)) > .004) f.throw = th; }
          v = num(g(r, 'ouverture_deg')); if (!isNaN(v) && v > 0 && v !== beamOf(f)) f.beam = v === BEAM[f.t] ? undefined : v;
        }
        changed[i] = 1; n++;
      });
    });
    Object.keys(changed).forEach(function(i){ i = +i; moveFx(i); storeFx(i); });
    if (CUR >= 0){ showHandle(CUR); if (BOX && BOX.isConnected) BOX._set(F[CUR]); fillPlace(CUR); }
    return { n: n, added: added };
  }
  var pc = $('#patchCsv');
  if (pc){
    pc.onclick = patchCsvOut; pc.title = 'Patch complet avec placement et focus (modifiable dans un tableur, puis « ⬆ Import CSV »)';
    var fi = el('input', { type: 'file', id: 'focusCsvFile', accept: '.csv,text/csv', style: 'display:none' }, document.body);
    var ib2 = el('button', { type: 'button', id: 'focusCsvIn', title: 'Recharger placement et focus depuis un CSV du patch exporté puis modifié. Une ligne Grill sans « ref » ajoute un projecteur.', style: pc.getAttribute('style') + ';margin-left:6px' });
    ib2.textContent = '⬆ Import CSV';
    var wrap = el('span'); pc.parentNode.insertBefore(wrap, pc); wrap.appendChild(pc); wrap.appendChild(ib2);
    ib2.onclick = function(){ fi.click(); };
    fi.onchange = function(){ var fl = fi.files[0]; if (!fl) return; var rd = new FileReader(); rd.onload = function(){
      try { var r = patchCsvIn(rd.result);
        if (r.added){ try { sessionStorage.setItem('x-msg', r.n + ' projecteurs mis à jour, ' + r.added + ' ajoutés depuis le CSV.'); } catch(e){} geReload(); return; }
        toast(r.n + ' projecteurs mis à jour depuis le CSV.'); } catch(e){ toast('Import impossible : ' + esc(e.message)); } };
      rd.readAsText(fl, 'utf-8'); fi.value = ''; };
  }
  (function(){ var m = null; try { m = sessionStorage.getItem('x-msg'); sessionStorage.removeItem('x-msg'); } catch(e){} if (m) toast(esc(m)); })();

  /* ════════ 6. EXPORT MVR (grandMA3) ════════ */
  var MVR = SHORT === 'Jack Jack' ? { dir: BASE + 'mvr/', gz: 5.5, cz: 6.5, hang: .25, sz: .2, tz: 1.5 } : null;
  var CRC = (function(){ var t = new Uint32Array(256); for (var n = 0; n < 256; n++){ var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u){ var c = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zipStore(files){ // [{name, data:Uint8Array}] → Blob (sans compression)
    var parts = [], cd = [], off = 0, d = new Date();
    var tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    files.forEach(function(f){
      var nm = new TextEncoder().encode(f.name), c = crc32(f.data), n = f.data.length;
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, tm, true); h.setUint16(12, dt, true);
      h.setUint32(14, c, true); h.setUint32(18, n, true); h.setUint32(22, n, true); h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), nm, f.data);
      var e = new DataView(new ArrayBuffer(46));
      e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x0800, true); e.setUint16(10, 0, true); e.setUint16(12, tm, true); e.setUint16(14, dt, true);
      e.setUint32(16, c, true); e.setUint32(20, n, true); e.setUint32(24, n, true); e.setUint16(28, nm.length, true); e.setUint32(42, off, true);
      cd.push(new Uint8Array(e.buffer), nm); off += 30 + nm.length + n;
    });
    var cs = cd.reduce(function(a, b){ return a + b.length; }, 0), z = new DataView(new ArrayBuffer(22));
    z.setUint32(0, 0x06054b50, true); z.setUint16(8, files.length, true); z.setUint16(10, files.length, true); z.setUint32(12, cs, true); z.setUint32(16, off, true);
    return new Blob(parts.concat(cd, [new Uint8Array(z.buffer)]), { type: 'application/octet-stream' });
  }
  function uuid(){ var b = crypto.getRandomValues(new Uint8Array(16)), h = Array.prototype.map.call(b, function(x){ return ('0' + x.toString(16)).slice(-2); }).join('').toUpperCase(); return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20); }
  function vnorm(v){ var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b){ return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function mm(f){ return [(f.x - OX) / PPM * 1000, -(f.y - OY) / PPM * 1000, (f.v === 'grill' ? MVR.gz - MVR.hang : MVR.sz) * 1000]; }
  function matrixOf(list){
    var p = [0, 0, 0]; list.forEach(function(f){ var q = mm(f); p[0] += q[0]; p[1] += q[1]; p[2] += q[2]; }); p = p.map(function(v){ return v / list.length; });
    var f = list[0], u, v, w;
    if (BEAM[f.t]){ // projecteur fixe : axe du faisceau (−Z du GDTF) vers le point de focus, à hauteur de visage
      var e = endPoint(f), t = [(e.x - OX) / PPM * 1000, -(e.y - OY) / PPM * 1000, MVR.tz * 1000];
      var b = vnorm([t[0] - p[0], t[1] - p[1], t[2] - p[2]]); w = [-b[0], -b[1], -b[2]];
      u = cross([0, 0, 1], w); u = Math.hypot(u[0], u[1], u[2]) < 1e-6 ? [1, 0, 0] : vnorm(u); v = cross(w, u);
    } else {
      var r = (f.rot || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
      if (f.v === 'grill'){ u = [c, -s, 0]; v = [s, c, 0]; w = [0, 0, 1]; }      // suspendu (orientation GDTF par défaut)
      else { u = [c, -s, 0]; v = [-s, -c, 0]; w = [0, 0, -1]; }                  // posé au sol
    }
    function q(a){ return '{' + a.map(function(x){ return (Math.round(x * 1e6) / 1e6).toString(); }).join(',') + '}'; }
    return q(u) + q(v) + q(w) + q(p);
  }
  /* ── décor 3D de la salle (glTF binaire, en mètres, Y vers le haut comme le veut glTF) ── */
  function glb(boxes, rgba){
    // boxes : [[x0,y0,z0,x1,y1,z1], …] en coordonnées MVR (m, Z vers le haut) → glTF (x, z, −y)
    var P = [], N = [], I = [];
    var faces = [[0, 0, -1], [0, 0, 1], [0, -1, 0], [0, 1, 0], [-1, 0, 0], [1, 0, 0]];
    boxes.forEach(function(b){
      var x0 = Math.min(b[0], b[3]), x1 = Math.max(b[0], b[3]), y0 = Math.min(b[1], b[4]), y1 = Math.max(b[1], b[4]), z0 = Math.min(b[2], b[5]), z1 = Math.max(b[2], b[5]);
      faces.forEach(function(n){
        var ax = n[0] ? 0 : n[1] ? 1 : 2, s = n[ax] > 0, base = P.length / 3, pts = [];
        var lo = [x0, y0, z0], hi = [x1, y1, z1], fix = s ? hi[ax] : lo[ax], o = [0, 1, 2].filter(function(k){ return k !== ax; });
        [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(function(c){ var v = [0, 0, 0]; v[ax] = fix; v[o[0]] = c[0] ? hi[o[0]] : lo[o[0]]; v[o[1]] = c[1] ? hi[o[1]] : lo[o[1]]; pts.push(v); });
        pts.forEach(function(v){ P.push(v[0], v[2], -v[1]); N.push(n[0], n[2], -n[1]); });
        // ordre des sommets : face tournée vers l'extérieur
        var e1 = [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1], pts[1][2] - pts[0][2]], e2 = [pts[2][0] - pts[0][0], pts[2][1] - pts[0][1], pts[2][2] - pts[0][2]];
        var cr = cross(e1, e2), out = cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] > 0;
        // la conversion (x, z, −y) est une rotation : l'orientation des faces est conservée
        if (out) I.push(base, base + 1, base + 2, base, base + 2, base + 3); else I.push(base, base + 2, base + 1, base, base + 3, base + 2);
      });
    });
    var pos = new Float32Array(P), nor = new Float32Array(N), idx = new Uint32Array(I);
    var mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (var i = 0; i < pos.length; i += 3) for (var k = 0; k < 3; k++){ mn[k] = Math.min(mn[k], pos[i + k]); mx[k] = Math.max(mx[k], pos[i + k]); }
    var bin = new Uint8Array(pos.byteLength + nor.byteLength + idx.byteLength);
    bin.set(new Uint8Array(pos.buffer), 0); bin.set(new Uint8Array(nor.buffer), pos.byteLength); bin.set(new Uint8Array(idx.buffer), pos.byteLength + nor.byteLength);
    var json = { asset: { version: '2.0', generator: 'plan feu Jack Jack' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }],
      meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2, material: 0 }] }],
      materials: [{ pbrMetallicRoughness: { baseColorFactor: rgba, metallicFactor: 0, roughnessFactor: .9 } }],
      buffers: [{ byteLength: bin.length }],
      bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: pos.byteLength, target: 34962 }, { buffer: 0, byteOffset: pos.byteLength, byteLength: nor.byteLength, target: 34962 }, { buffer: 0, byteOffset: pos.byteLength + nor.byteLength, byteLength: idx.byteLength, target: 34963 }],
      accessors: [{ bufferView: 0, componentType: 5126, count: pos.length / 3, type: 'VEC3', min: mn, max: mx }, { bufferView: 1, componentType: 5126, count: nor.length / 3, type: 'VEC3' }, { bufferView: 2, componentType: 5125, count: idx.length, type: 'SCALAR' }] };
    var js = new TextEncoder().encode(JSON.stringify(json)), jl = Math.ceil(js.length / 4) * 4, bl = Math.ceil(bin.length / 4) * 4;
    var out = new Uint8Array(12 + 8 + jl + 8 + bl), dv = new DataView(out.buffer);
    dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, out.length, true);
    dv.setUint32(12, jl, true); dv.setUint32(16, 0x4E4F534A, true); out.set(js, 20); for (var j = js.length; j < jl; j++) out[20 + j] = 0x20;
    dv.setUint32(20 + jl, bl, true); dv.setUint32(24 + jl, 0x004E4942, true); out.set(bin, 28 + jl);
    return out;
  }
  // d'après la fiche technique Jack Jack (2023) : scène 12 × 5,20 m, hauteur 0,80 m, cadre 8,25 m,
  // hauteur sous perche 5,50 m, 6 perches fixes, américaine face motorisée 9,40 m, perche backdrop 3,70 m.
  // Z = 0 au niveau du plateau ; la salle est à −0,80 m.
  function decorJJ(gz, cz){
    function X(px){ return (px - OX) / PPM; } function Y(py){ return -(py - OY) / PPM; }
    var objs = [], th = .2, ep = .02, nez = Y(524), fond = nez + 5.2, pz = gz + .025;
    var tube = [.75, .75, .78, 1], noir = [.06, .06, .07, 1], mur = [.12, .12, .13, 1];
    function tubeX(name, x0, x1, y, z){ objs.push({ n: name, c: tube, b: [[x0, y - .025, z - .025, x1, y + .025, z + .025]] }); }
    objs.push({ n: 'Plateau', c: [.16, .14, .12, 1], b: [[-6, fond, -.8, 6, nez, 0]] });
    objs.push({ n: 'Salle', c: [.22, .22, .24, 1], b: [[-6.2, nez, -.85, 6.2, nez - 11.25, -.8]] });
    objs.push({ n: 'Murs plateau', c: mur, b: [[-6.2, fond, 0, -6, nez, cz], [6, fond, 0, 6.2, nez, cz], [-6.2, fond + .2, 0, 6.2, fond, cz]] });
    // cadre de scène : ouverture 8,25 m
    objs.push({ n: 'Cadre de scène', c: mur, b: [[-6.2, nez + th / 2, 0, -4.125, nez - th / 2, cz], [4.125, nez + th / 2, 0, 6.2, nez - th / 2, cz], [-4.125, nez + th / 2, gz + .3, 4.125, nez - th / 2, cz]] });
    // pendrillons, rideau de fond sur perche (ouverture au mitard)
    objs.push({ n: 'Pendrillons', c: noir, b: [[105, 1090, 107], [113, 206, 279], [979, 1091, 249], [979, 1091, 358], [105, 270, 513], [930, 1095, 513]].map(function(p){ return [X(p[0]), Y(p[2]) - ep, 0, X(p[1]), Y(p[2]) + ep, gz]; }) });
    // 6 perches fixes à 5,50 m (P1 à P5 + service) et perche backdrop 3,70 m
    [[113, 'P1'], [202, 'P2'], [279, 'P3'], [358, 'P4'], [458, 'P5'], [498, 'Service']].forEach(function(p){ tubeX('Perche ' + p[1], X(100), X(1095), Y(p[0]), pz); });
    tubeX('Perche backdrop', -1.85, 1.85, Y(100), pz);
    // américaine face motorisée 9,40 m (mobile de 0 à 3,30 m du nez de scène)
    tubeX('Américaine face', -4.7, 4.7, Y(762), pz);
    objs.push({ n: 'Porteurs grill', c: [.42, .4, .36, 1], b: [305, 503, 700, 897].map(function(px){ return [X(px) - .05, Y(80), gz + .2, X(px) + .05, Y(708), gz + .4]; }) });
    objs.push({ n: 'Subs', c: [.05, .05, .05, 1], b: [[274, 468], [869, 468]].map(function(q){ return [X(q[0]), Y(q[1]), 0, X(q[0] + 56), Y(q[1] + 56), .6]; }) });
    return objs;
  }
  function addDecor(doc, layers, files, gz){
    var cz = Math.max(gz + 1, MVR.cz || 0), objs = decorJJ(gz, cz);
    var L = doc.createElement('Layer'); L.setAttribute('uuid', uuid()); L.setAttribute('name', 'Salle (décor)');
    var CL = doc.createElement('ChildList'); L.appendChild(CL);
    objs.forEach(function(o, i){
      var fn = 'decor_' + String(i + 1).padStart(2, '0') + '_' + o.n.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '_') + '.glb';
      files.push({ name: fn, data: glb(o.b, o.c) });
      var so = doc.createElement('SceneObject'); so.setAttribute('uuid', uuid()); so.setAttribute('name', o.n);
      var m = doc.createElement('Matrix'); m.textContent = '{1,0,0}{0,1,0}{0,0,1}{0,0,0}'; so.appendChild(m);
      var gs = doc.createElement('Geometries'), g3 = doc.createElement('Geometry3D'); g3.setAttribute('fileName', fn); gs.appendChild(g3); so.appendChild(gs);
      CL.appendChild(so);
    });
    layers.appendChild(L);
    return objs.length;
  }
  // ── plateau du groupe : pratos et musiciens (avec instruments) de l'implantation en cours ──
  var PRATO_H = .4;   // hauteur des pratos (m)
  function addStage(doc, layers, files){
    if (typeof PL === 'undefined' || !PL.items) return 0;
    var its = PL.items.filter(function(it){ return it.t === 'prato' || it.t === 'mus'; }); if (!its.length) return 0;
    function X(px){ return (px - OX) / PPM; } function Y(py){ return -(py - OY) / PPM; }
    var pr = its.filter(function(it){ return it.t === 'prato'; });
    function onPr(m){ return pr.some(function(p){ var r = -(p.rot || 0) * Math.PI / 180, dx = X(m.x) - X(p.x), dy = Y(m.y) - Y(p.y), lx = dx * Math.cos(r) + dy * Math.sin(r), ly = -dx * Math.sin(r) + dy * Math.cos(r); return Math.abs(lx) <= 1 && Math.abs(ly) <= .5; }); }
    var L = doc.createElement('Layer'); L.setAttribute('uuid', uuid()); L.setAttribute('name', 'Plateau du groupe'); var CL = doc.createElement('ChildList'); L.appendChild(CL);
    function put(name, boxes, rgba, it, z){
      var fn = 'plateau_' + String(CL.childNodes.length + 1).padStart(2, '0') + '_' + name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '_').slice(0, 40) + '.glb';
      files.push({ name: fn, data: glb(boxes, rgba) });
      var r = (it.rot || 0) * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r), q = function(a){ return '{' + a.map(function(x){ return (Math.round(x * 1e6) / 1e6).toString(); }).join(',') + '}'; };
      var so = doc.createElement('SceneObject'); so.setAttribute('uuid', uuid()); so.setAttribute('name', name);
      var m = doc.createElement('Matrix'); m.textContent = q([c, -sn, 0]) + q([sn, c, 0]) + q([0, 0, 1]) + q([X(it.x) * 1000, Y(it.y) * 1000, z * 1000]); so.appendChild(m);
      var gs = doc.createElement('Geometries'), g3 = doc.createElement('Geometry3D'); g3.setAttribute('fileName', fn); gs.appendChild(g3); so.appendChild(gs); CL.appendChild(so); }
    pr.forEach(function(p, i){ put('Prato 2x1 ' + (i + 1), [[-1, -.5, 0, 1, .5, PRATO_H]], [.35, .3, .24, 1], p, 0); });
    its.filter(function(it){ return it.t === 'mus'; }).forEach(function(m){
      var ins = m.ins || '', b = [[-.25, -.15, 0, .25, .15, 1.45], [-.12, -.12, 1.45, .12, .12, 1.75]];   // silhouette (face au public = −Y local)
      if (/Batterie/.test(ins)) b.push([-.8, -1.5, 0, .8, -.3, .75], [-.25, .1, 0, .25, .5, .5]);        // fût + tabouret
      if (/Clavier/.test(ins)) b.push([-.7, -.8, 0, .7, -.45, .9]);
      if (/Machines|DJ/.test(ins)) b.push([-.6, -.75, 0, .6, -.35, .95]);
      if (/Contrebasse/.test(ins)) b.push([.2, -.5, 0, .6, -.2, 1.8]);
      if (/Chant/.test(ins) && !/Batterie/.test(ins)) b.push([-.02, -.55, 0, .02, -.5, 1.6]);                // pied de micro
      put('Musicien ' + (m.lbl || '') + (ins ? ' (' + ins + ')' : ''), b, [.42, .27, .55, 1], m, onPr(m) ? PRATO_H : 0); });
    layers.appendChild(L); return its.length; }
  function kid(n, tag){ for (var c = n.firstElementChild; c; c = c.nextElementSibling) if (c.localName === tag) return c; return null; }
  function setMatrix(doc, fx, val){ var m = kid(fx, 'Matrix'); if (!m){ m = doc.createElement('Matrix'); fx.insertBefore(m, fx.firstElementChild); } m.textContent = val; }
  // ── sol de l'implantation en cours (groupe affiché) : positions, rotations, patch ; IDs de fixture par type ──
  var SOLID = { painte: [111, 112], ledbeam: [209, 210, 211, 212], quad: [309, 310, 311, 312, 313, 314], funstripe: [1001, 1002, 1003, 1004, 1005, 1006], atomic: [601], smoke: [501], nonabeam: [1101, 1102, 1103, 1104], csm: [401, 402], blinder: [701, 702] };
  function solItems(){ if (typeof PL === 'undefined' || !PL.items || !PL.items.length) return null;
    var used = {}, out = [], pools = {}; Object.keys(SOLID).forEach(function(k){ pools[k] = SOLID[k].slice(); });
    var its = PL.items.filter(function(it){ return it.t !== 'ext' && T[it.t] && !T[it.t].son && !T[it.t].deco; });
    // d'abord ceux déjà reliés au show (même type + adresse que l'encodage de base), puis les autres dans l'ordre
    its.forEach(function(it){ if (it.uni === 'G') return; if (it.fid && pools[it.t] && pools[it.t].indexOf(it.fid) >= 0 && !used[it.fid]){ used[it.fid] = 1; out.push(Object.assign({}, it, { v: 'sol', fid: it.fid })); it._m = 1; } });
    its.forEach(function(it){ if (it._m){ delete it._m; return; }
      if (it.uni === 'G'){ if (/^\d+$/.test(String(it.addr))) out.push(Object.assign({}, it, { v: 'sol', fid: 900 + (+it.addr) })); return; }
      var p = pools[it.t] || (pools[it.t] = []), fid = p.filter(function(x){ return !used[x]; })[0];
      if (!fid){ var mx = Math.max.apply(null, (SOLID[it.t] || [990]).concat(Object.keys(used).map(Number).filter(function(x){ return SOLID[it.t] && Math.floor(x / 100) === Math.floor(SOLID[it.t][0] / 100); }))); fid = mx + 1; while (used[fid]) fid++; }
      used[fid] = 1; out.push(Object.assign({}, it, { v: 'sol', fid: fid })); });
    return out; }
  // types absents du show : GDTF à déposer dans mvr/ ; le mode est lu dans le fichier (description.xml)
  var EXTRA = { nonabeam: { spec: 'Briteq@BT-NONABEAM.gdtf', ch: 45 }, smoke: { spec: 'Look Solutions@Unique 2.1.gdtf', ch: 2 } };
  function gdtfMode(buf, ch){ var u = new Uint8Array(buf), dv = new DataView(buf), i = u.length - 22; while (i > 0 && dv.getUint32(i, true) !== 0x06054b50) i--; if (i <= 0) return Promise.reject();
    var n = dv.getUint16(i + 10, true), p = dv.getUint32(i + 16, true);
    for (var k = 0; k < n; k++){ var meth = dv.getUint16(p + 10, true), cs = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), el2 = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true), nm = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl));
      if (nm === 'description.xml'){ var lnl = dv.getUint16(off + 26, true), lel = dv.getUint16(off + 28, true), data = u.subarray(off + 30 + lnl + lel, off + 30 + lnl + lel + cs);
        var txt = meth === 0 ? Promise.resolve(new TextDecoder().decode(data)) : new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
        return txt.then(function(x){ var d = new DOMParser().parseFromString(x, 'application/xml'), ms = Array.prototype.slice.call(d.getElementsByTagName('DMXMode'));
          var best = ms.filter(function(m){ return m.getElementsByTagName('DMXChannel').length === ch; })[0] || ms.filter(function(m){ return (m.getAttribute('Name') || '').indexOf(String(ch)) >= 0; })[0] || ms[0];
          if (!best) throw new Error('aucun mode'); return best.getAttribute('Name'); }); }
      p += 46 + nl + el2 + cl; }
    return Promise.reject(); }
  function loadExtra(){ return Promise.all(Object.keys(EXTRA).map(function(k){ var x = EXTRA[k]; x.ok = false;
    return fetch(MVR.dir + encodeURIComponent(x.spec)).then(function(r){ if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function(b){ return gdtfMode(b, x.ch); }).then(function(m){ x.mode = m; x.ok = true; }, function(){}); })); }
  function buildMvr(){
    return loadExtra().then(function(){ return fetch(MVR.dir + 'scene.xml'); }).then(function(r){ if (!r.ok) throw new Error('scene.xml introuvable'); return r.text(); }).then(function(xml){
      var doc = new DOMParser().parseFromString(xml, 'application/xml'), fx = Array.prototype.slice.call(doc.getElementsByTagName('Fixture'));
      var byFid = {}, solPL = solItems(); F.forEach(function(f){ if (solPL && f.v === 'sol') return; if (f.fid) (byFid[f.fid] = byFid[f.fid] || []).push(f); });
      if (solPL) solPL.forEach(function(f){ (byFid[f.fid] = byFid[f.fid] || []).push(f); });
      var solBase = {}; F.forEach(function(f){ if (f.v === 'sol' && f.fid) solBase[f.fid] = 1; });
      var solAddr = {}; if (solPL) solPL.forEach(function(f){ if (f.uni !== 'G') solAddr[f.fid] = f.addr; });
      var specOf = {}, seen = {}, placed = 0, removed = 0, created = 0, skipped = [], groupings = 0, renum = 0, newNodes = {};
      // projecteurs retirés du grill
      var hidden = {}, fo = loadFO(); Object.keys(fo).forEach(function(k){ if (fo[k] && fo[k].hide){ var a = k.split('|'); if (a[0] === 'grill' && typeof FID !== 'undefined' && FID[a[1]]) hidden[FID[a[1]]] = 1; } });
      var anyNode = fx.find(function(n){ var a = kid(n, 'Addresses'); return a && a.firstElementChild && !kid(n, 'ChildList'); });
      fx.forEach(function(n){
        var id = kid(n, 'FixtureID'), fid = id ? +id.textContent.trim() : 0;
        if (typeof GRP !== 'undefined'){ var gp = GRP.find(function(g){ return g[0] === n.getAttribute('name'); }); var gs = kid(n, 'GDTFSpec'); if (gp && gs && /Grouping/.test(gs.textContent)){ if (!id){ id = doc.createElement('FixtureID'); n.insertBefore(id, kid(n, 'UnitNumber') || null); } if (id.textContent.trim() !== String(gp[1])){ id.textContent = gp[1]; groupings++; } return; } }
        if (!fid) return;
        if (typeof FIDMAP === 'function' && FIDMAP(fid) !== fid){ fid = FIDMAP(fid); id.textContent = fid; var idn = kid(n, 'FixtureIDNumeric'); if (idn) idn.textContent = fid; renum++; }
        if (hidden[fid] && !byFid[fid]){ n.parentNode.removeChild(n); removed++; return; }
        if (solPL && solBase[fid] && !byFid[fid]){ n.parentNode.removeChild(n); removed++; return; }   // au sol de base, mais pas dans cette implantation
        var list = byFid[fid]; if (!list) return;
        seen[fid] = 1; var sp = kid(n, 'GDTFSpec'); if (sp) specOf[list[0].t] = { spec: sp.textContent, node: n };
        if (solAddr[fid]){ var ad0 = kid(n, 'Addresses'), pa0 = solAddr[fid].split('.'); if (ad0 && pa0.length === 2){ ad0.textContent = ''; var a0 = doc.createElement('Address'); a0.setAttribute('break', '0'); a0.textContent = String((+pa0[0] - 1) * 512 + (+pa0[1])); ad0.appendChild(a0); } }
        setMatrix(doc, n, matrixOf(list)); placed++;
      });
      // projecteurs DMX ajoutés : copie d'une fixture du même type
      Object.keys(byFid).forEach(function(fid){ if (seen[fid]) return; var list = byFid[fid], f = list[0]; if (f.uni === 'G') return;
        var mdl = specOf[f.t];
        if (!mdl && EXTRA[f.t] && EXTRA[f.t].ok && anyNode){ mdl = { node: anyNode, spec: EXTRA[f.t].spec, mode: EXTRA[f.t].mode }; }
        if (!mdl){ skipped.push('#' + fid + ' ' + T[f.t].n + (EXTRA[f.t] ? ' (déposer « ' + EXTRA[f.t].spec + ' » dans mvr/)' : '')); return; }
        var n = mdl.node.cloneNode(true);
        if (mdl.mode){ var gs1 = kid(n, 'GDTFSpec'), gm1 = kid(n, 'GDTFMode'); if (gs1) gs1.textContent = mdl.spec; if (gm1) gm1.textContent = mdl.mode; } n.setAttribute('uuid', uuid()); n.setAttribute('name', T[f.t].n.replace(/^(Robe|Chauvet|Martin|OXO|Eurolite) /, '') + ' ' + fid);
        kid(n, 'FixtureID').textContent = fid; var fn = kid(n, 'FixtureIDNumeric'); if (fn) fn.textContent = fid;
        var ad = kid(n, 'Addresses'), pa = f.addr.split('.'); if (ad){ ad.textContent = ''; var a = doc.createElement('Address'); a.setAttribute('break', '0'); a.textContent = String((+pa[0] - 1) * 512 + (+pa[1])); ad.appendChild(a); }
        var cl = kid(n, 'ChildList'); if (cl) n.removeChild(cl);
        setMatrix(doc, n, matrixOf(list)); var root = doc.getElementsByTagName('Layer')[0]; root = root && kid(root, 'ChildList'); (root || mdl.node.parentNode).appendChild(n); newNodes[fid] = n; created++; });
      var extra = [], ndec = 0; var lay = doc.getElementsByTagName('Layers')[0]; if (lay && MVR.decor !== false) ndec = addDecor(doc, lay, extra, MVR.gz); if (lay && MVR.stage) ndec += addStage(doc, lay, extra);
      // sous-groupings absents du show (projecteurs créés) : on les crée
      var allFx = function(){ return Array.prototype.slice.call(doc.getElementsByTagName('Fixture')); };
      var gModel = allFx().find(function(n){ var sp = kid(n, 'GDTFSpec'); return sp && /Grouping/.test(sp.textContent); });
      if (typeof GRP !== 'undefined' && gModel) GRP.forEach(function(g){
        if (g[2] === 'G' || allFx().some(function(n){ return n.getAttribute('name') === g[0]; })) return;
        var mem = g[2].map(function(id){ return newNodes[id]; }).filter(Boolean); if (!mem.length) return;
        var gn = gModel.cloneNode(true); gn.setAttribute('uuid', uuid()); gn.setAttribute('name', g[0]);
        var gi = kid(gn, 'FixtureID'); if (gi) gi.textContent = g[1];
        var gcl = kid(gn, 'ChildList'); if (gcl) gn.removeChild(gcl); gcl = doc.createElement('ChildList'); gn.appendChild(gcl);
        mem[0].parentNode.insertBefore(gn, mem[0]); mem.forEach(function(n){ gcl.appendChild(n); }); groupings++;
      });
      // groupings de famille (x00) : on regroupe les sous-groupings dedans
      if (typeof GFAM !== 'undefined') GFAM.forEach(function(fm){
        var subs = allFx().filter(function(n){ var sp = kid(n, 'GDTFSpec'); return n.parentNode && sp && /Grouping/.test(sp.textContent) && fm[2].indexOf(n.getAttribute('name')) >= 0; });
        if (!subs.length) return;
        var par = subs[0].cloneNode(true); par.setAttribute('uuid', uuid()); par.setAttribute('name', fm[0]);
        var pid = kid(par, 'FixtureID'); if (pid) pid.textContent = fm[1];
        var pcl = kid(par, 'ChildList'); if (pcl) par.removeChild(pcl); pcl = doc.createElement('ChildList'); par.appendChild(pcl);
        subs[0].parentNode.insertBefore(par, subs[0]);
        subs.forEach(function(n){ pcl.appendChild(n); }); groupings++;
      });
      var out = new XMLSerializer().serializeToString(doc);
      if (!/^<\?xml/.test(out)) out = '<?xml version="1.0" encoding="UTF-8"?>\n' + out;
      var specs = {}; Array.prototype.forEach.call(doc.getElementsByTagName('GDTFSpec'), function(s){ var t = s.textContent.trim(); if (t) specs[t] = 1; });
      return Promise.all(Object.keys(specs).map(function(nm){ return fetch(MVR.dir + encodeURIComponent(nm)).then(function(r){ if (!r.ok) throw new Error(nm + ' introuvable'); return r.arrayBuffer(); }).then(function(b){ return { name: nm, data: new Uint8Array(b) }; }); }))
        .then(function(gd){ return { blob: zipStore([{ name: 'GeneralSceneDescription.xml', data: new TextEncoder().encode(out) }].concat(gd, extra)), decor: ndec, placed: placed, removed: removed, created: created, skipped: skipped, groupings: groupings, renum: renum }; });
    });
  }
  window.buildMvr = buildMvr;
  function mvrDialog(){
    var g0 = 5.5; try { g0 = +localStorage.getItem('mvr-pipe-z') || 5.5; } catch(e){}
    var t = toast('<b>Export MVR</b> · hauteur sous perche (m) :', [], 0);
    var c0 = 6.5; try { c0 = +localStorage.getItem('mvr-ceil-z') || 6.5; } catch(e){}
    var inp = el('input', { type: 'number', step: '0.1', value: g0, style: 'flex:0;min-width:70px;width:70px' }); t.insertBefore(inp, t.lastChild);
    var lc = el('span'); lc.textContent = 'plafond (m) :'; t.insertBefore(lc, t.lastChild);
    var inc = el('input', { type: 'number', step: '0.1', value: c0, style: 'flex:0;min-width:70px;width:70px' }); t.insertBefore(inc, t.lastChild);
    var ld = el('label', { style: 'display:flex;gap:4px;align-items:center' }); var cd = el('input', { type: 'checkbox', checked: '', style: 'flex:0;min-width:0' }, ld); ld.appendChild(document.createTextNode('décor 3D')); t.insertBefore(ld, t.lastChild);
    var lp = el('label', { style: 'display:flex;gap:4px;align-items:center', title: 'Pratos et musiciens (avec instruments) du groupe affiché, dans un calque à part' }); var cp = el('input', { type: 'checkbox', style: 'flex:0;min-width:0' }, lp); lp.appendChild(document.createTextNode('plateau du groupe')); t.insertBefore(lp, t.lastChild);
    try { cp.checked = localStorage.getItem('mvr-stage') === '1'; } catch(e){}
    var go = el('button', { 'class': 'go', type: 'button' }); go.textContent = '⬇ Télécharger'; t.insertBefore(go, t.lastChild);
    go.onclick = function(){
      MVR.gz = parseFloat(inp.value) || 5.5; MVR.cz = parseFloat(inc.value) || MVR.gz + 1; MVR.decor = cd.checked; MVR.stage = cp.checked; try { localStorage.setItem('mvr-stage', cp.checked ? '1' : '0'); } catch(e){} try { localStorage.setItem('mvr-pipe-z', MVR.gz); localStorage.setItem('mvr-ceil-z', MVR.cz); } catch(e){}
      go.disabled = true; go.textContent = '…';
      buildMvr().then(function(r){
        var a = document.createElement('a'); a.href = URL.createObjectURL(r.blob); a.download = 'JackJack_' + new Date().toISOString().slice(0, 10) + '.mvr'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1000);
        toast('MVR exporté : ' + r.placed + ' projecteurs placés' + (r.created ? ', ' + r.created + ' ajoutés' : '') + (r.removed ? ', ' + r.removed + ' retirés' : '') + (r.groupings ? ', ' + r.groupings + ' groupings numérotés' : '') + (r.renum ? ', ' + r.renum + ' trad renumérotés en 9xx' : '') + (r.skipped.length ? '. Non exportés (type absent du show) : ' + esc(r.skipped.join(', ')) : '') + (r.decor ? ', décor 3D (' + r.decor + ' éléments)' : '') + '. Perches à ' + MVR.gz + ' m, focus visés à ' + MVR.tz + ' m au-dessus du plateau.', [], 12000);
      }).catch(function(e){ toast('Export MVR impossible : ' + esc(e.message)); });
    };
  }
  if (MVR && pc){ var mb = el('button', { type: 'button', id: 'mvrOut', title: 'Fichier MVR pour grandMA3 : patch du show + positions et orientations du plan', style: pc.getAttribute('style') + ';margin-left:6px' }); mb.textContent = '⬇ MVR'; mb.onclick = mvrDialog; pc.parentNode.appendChild(mb); }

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
      if (ev.pointerType !== 'touch' || window.MULTI_ON || (GE.on && v === 'grill')) return;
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

  /* ════════ 9. FEUILLE DE ROUTE (commune aux pages lumière et son de la salle) ════════ */
  // une feuille de route par date (clé route:<salle>:<AAAA-MM-JJ>), l'ancienne clé par salle sert de repli
  var RK0 = 'route:' + SHORT, RK = RK0;
  function rDate(){ var im = null; try { im = JSON.parse(localStorage.getItem(PL.KEY) || 'null'); } catch(e){} return (($('#plDate') || {}).value) || (im && im.date) || ''; }
  function rKey(d){ return d ? RK0 + ':' + d : RK0; }
  var RDEF = SHORT === 'Toï Toï'
    ? { h: [['', '', '', 'Déchargement'], ['', '', '', 'Installation'], ['', '', '', 'Balances'], ['17:00', '01:00', '8 h', 'Ouverture public'], ['', '00:30', '', 'Fin des concerts (au plus tard)'], ['', '01:30', '', 'Fermeture']],
        c: [['Régie', '', '09 51 90 85 04 · regie.toitoilezinc@gmail.com'], ['Accueil', '', 'contact@toitoilezinc.fr']], p: { log: 'Loge au rez-de-chaussée, derrière la scène' } }
    : { h: [['', '', '', 'Déchargement'], ['', '', '', 'Installation'], ['', '', '', 'Balances'], ['', '', '', 'Ouverture public'], ['', '', '', 'Fin']],
        c: [['Régie générale', '', '+33 (0)4 78 26 87 25 · regie@jackjack.fr']] };
  function rJ(k){ try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch(e){ return null; } }
  function rLoad(){ var d = rDate(); RK = rKey(d); var o = rJ(RK);
    if (!o && d){ var old = rJ(RK0); if (old && old.d === d) o = JSON.parse(JSON.stringify(old)); }
    if (o){ if (d && !o.d) o.d = d; if (RDEF.p){ o.p = o.p || {}; for (var pk in RDEF.p) if (!o.p[pk]) o.p[pk] = RDEF.p[pk]; } return o; }
    return { d: d, h: RDEF.h.map(function(x){ return x.slice(); }), c: RDEF.c.map(function(x){ return x.slice(); }), e: [], p: Object.assign({}, RDEF.p || {}) }; }
  var R = rLoad(); R.h = (R.h || []).map(function(r){ return r.length === 2 ? [r[0], '', '', r[1]] : r; });
  function rSave(){ try { localStorage.setItem(RK, JSON.stringify(R)); } catch(e){} }
  window.ROUTE = { get: function(){ return R; }, key: function(){ return RK; }, put: function(v){ try { if (v) localStorage.setItem(v.d ? rKey(v.d) : RK, JSON.stringify(v)); if (v && (!v.d || rKey(v.d) === RK)){ R = v; if (typeof rRender === 'function') rRender(); } } catch(e){} },
    reload: function(){ R = rLoad(); R.h = (R.h || []).map(function(r){ return r.length === 2 ? [r[0], '', '', r[1]] : r; }); if (typeof rRender === 'function') rRender(); },
    contact: function(role, nom, tel){ if (R.c.some(function(c){ return c[0] === role; })) R.c = R.c.map(function(c){ return c[0] === role ? [role, nom || c[1], tel || c[2]] : c; }); else R.c.push([role, nom || '', tel || '']); rSave(); if (typeof rRender === 'function') rRender(); } };
  (function(){ var pd = $('#plDate'); if (pd) pd.addEventListener('change', function(){ if (rKey(pd.value) !== RK) ROUTE.reload(); });
    /* la date du plan change aussi par programme (chargement d'une soirée) : la feuille de route suit, sinon elle garde les horaires d'une autre date */
    if (pd && typeof plDraw === 'function'){ var _pdR = plDraw; plDraw = function(){ _pdR.apply(this, arguments); if (pd.value && rKey(pd.value) !== RK) ROUTE.reload(); }; } })();
  var rs = el('section', { 'class': 'box', id: 'route' });
  var ranchor = $('#son') || $('#types') || $('#patch'); if (ranchor) ranchor.parentNode.insertBefore(rs, ranchor);
  el('h2', null, rs, 'Feuille de route');
  var rb = el('div', { 'class': 'rt', style: 'padding:8px 12px' }, rs);
  var nav2 = $('.nav'); if (nav2){ var ra = el('a', { href: '#route' }); ra.textContent = 'Feuille de route'; nav2.insertBefore(ra, nav2.querySelector('a[href="#son"]') || nav2.querySelector('a[href="#types"]') || null); }
  el('style', null, document.head).textContent = [
    '.rt .row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:6px;font:11px var(--fn,monospace)}',
    '.rt h3{font:600 11px var(--fn,monospace);letter-spacing:.08em;text-transform:uppercase;margin:12px 0 4px;color:var(--gold,#B8860B)}',
    '.rt table{border-collapse:collapse;width:100%;font:11px var(--fn,monospace)}',
    '.rt td{padding:2px 3px;border-bottom:1px dotted var(--rule)}',
    '.rt th{text-align:left;background:var(--paper-dark);padding:4px 5px;font-weight:500}',
    '.rt input{font:11px var(--fn,monospace);border:1px solid transparent;background:transparent;color:var(--ink);padding:3px 4px;width:100%;box-sizing:border-box}',
    '.rt input:focus{border-color:var(--rule);background:var(--paper)}',
    '.rt button{font:11px var(--fn,monospace);border:1px solid var(--ink);background:var(--paper);color:var(--ink);padding:3px 8px;border-radius:2px;cursor:pointer}',
    '.rt td.x button{border:none;background:none;color:var(--ink-light)}',
    '.rt .auto td{color:var(--ink-mid)}'
  ].join('\n');
  function tmin(v){ var m = /^(\d{1,2}):(\d{2})/.exec(v || ''); return m ? (+m[1]) * 60 + (+m[2]) : null; }
  function tfmt(n){ n = ((n % 1440) + 1440) % 1440; return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); }
  function dmin(v){ v = String(v || '').trim().toLowerCase(); if (!v) return null; var m;
    if ((m = /^(\d+):(\d{2})$/.exec(v))) return (+m[1]) * 60 + (+m[2]);
    if ((m = /^(\d+)\s*h\s*(\d+)?/.exec(v))) return (+m[1]) * 60 + (+(m[2] || 0));
    if ((m = /^(\d+)\s*(min|mn|m)?$/.exec(v))) return +m[1]; return null; }
  function dfmt(n){ if (n == null) return ''; var h = Math.floor(n / 60), m = n % 60; return h ? h + ' h' + (m ? ' ' + String(m).padStart(2, '0') : '') : m + ' min'; }
  // deux valeurs sur trois suffisent : la troisième se calcule
  function solve(r, changed){
    var a = tmin(r[0]), b = tmin(r[1]), d = dmin(r[2]);
    function span(){ var x = b - a; if (x < 0) x += 1440; return x; }
    if (changed === 0){ if (a != null && d != null) r[1] = tfmt(a + d); else if (a != null && b != null) r[2] = dfmt(span()); }   // début : on garde la durée
    else if (changed === 1){ if (a != null && b != null) r[2] = dfmt(span()); else if (b != null && d != null) r[0] = tfmt(b - d); } // fin : la durée suit
    else if (changed === 2 && d != null){ if (a != null) r[1] = tfmt(a + d); else if (b != null) r[0] = tfmt(b - d); r[2] = dfmt(d); }
  }
  function tkey(r){ var v = tmin(r[0]); if (v == null) v = tmin(r[1]); if (v == null) return -1; if (v < 360) v += 1440; return v; }
  function hTable(){
    el('h3', null, rb).textContent = 'Horaires';
    var t = el('table', { 'class': 'r-h' }, rb); t.innerHTML = '<thead><tr><th>Début</th><th>Fin</th><th>Durée</th><th>Quoi</th><th></th></tr></thead>';
    var tb = el('tbody', null, t);
    R.h.forEach(function(r, i){
      var tr = el('tr', null, tb), ins = [];
      function nt(){ var v = !r[0] && !r[1] && (r[3] || '').trim(); tr.classList.toggle('r-nt', !!v); tr.title = v ? 'Pas d\'heure : la ligne ira dans « Horaire à caler » du PDF' : ''; }
      [0, 1, 2, 3].forEach(function(k){ var td = el('td', k < 2 ? { style: 'width:92px' } : k === 2 ? { style: 'width:80px' } : null, tr), x = el('input', k < 2 ? { type: 'time' } : k === 2 ? { placeholder: 'ex. 45 min' } : null, td); x.value = r[k] || ''; ins.push(x);
        x.oninput = function(){ r[k] = x.value; nt(); if (k < 2) { solve(r, k); ins.forEach(function(y, j){ if (j !== k && y !== document.activeElement) y.value = r[j] || ''; }); } rSave(); };
        if (k === 2) x.onchange = function(){ r[2] = x.value; solve(r, 2); ins.forEach(function(y, j){ y.value = r[j] || ''; }); rSave(); }; });
      var tx = el('td', { 'class': 'x' }, tr), bx = el('button', { type: 'button' }, tx); bx.textContent = '✕'; bx.onclick = function(){ R.h.splice(i, 1); rSave(); rRender(); }; nt();
    });
    var bl = el('div', { 'class': 'row', style: 'margin-top:6px' }, rb);
    var b = el('button', { type: 'button' }, bl); b.textContent = '+ horaire'; b.onclick = function(){ R.h.push(['', '', '', '']); rSave(); rRender(); };
    var so = el('button', { type: 'button' }, bl); so.textContent = '↕ Trier'; so.onclick = function(){ R.h.sort(function(a, c){ return tkey(a) - tkey(c); }); rSave(); rRender(); };
  }
  function rTable(title, cols, rows, widths, add){
    el('h3', null, rb).textContent = title;
    var t = el('table', null, rb), th = '<thead><tr>' + cols.map(function(c){ return '<th>' + c + '</th>'; }).join('') + '<th></th></tr></thead>'; t.innerHTML = th;
    var tb = el('tbody', null, t);
    rows.forEach(function(r, i){
      var tr = el('tr', null, tb);
      cols.forEach(function(c, k){ var td = el('td', widths[k] ? { style: 'width:' + widths[k] } : null, tr), x = el('input', k === 0 && title === 'Horaires' ? { type: 'time' } : null, td); x.value = r[k] || ''; x.oninput = function(){ r[k] = x.value; rSave(); }; });
      var tx = el('td', { 'class': 'x' }, tr), bx = el('button', { type: 'button' }, tx); bx.textContent = '✕'; bx.onclick = function(){ rows.splice(i, 1); rSave(); rRender(); };
    });
    var b = el('button', { type: 'button' }, rb); b.textContent = '+ ' + add; b.onclick = function(){ rows.push(cols.map(function(){ return ''; })); rSave(); rRender(); };
  }
  // besoins électriques par zone, calculés depuis l'implantation (sources des compagnies)
  function zone(x){ var vb = svgs.sol.viewBox.baseVal, w = vb.width / 3; return x < vb.x + w ? 'Jardin' : (x > vb.x + 2 * w ? 'Cour' : 'Centre'); }
  function powerAuto(items){
    var z = {};
    (items || []).forEach(function(it){ if (it.t !== 'ext' || it.alim === 'none') return; var q = +it.qty || 1, w = q * (+it.w || 0), k = zone(it.x) + (it.alim === 'grad' ? ' · gradué' : ' · direct');
      z[k] = z[k] || { w: 0, n: [] }; z[k].w += w; z[k].n.push(q + '× ' + (it.lbl || 'source')); });
    (items || []).forEach(function(it){ if (it.t !== 's_pwr') return; var k = zone(it.x) + ' · prise 16 A'; z[k] = z[k] || { w: 0, n: [] }; z[k].n.push(it.lbl || 'prise'); });
    return z;
  }
  function rRender(){
    rb.innerHTML = ''; if (!R.d){ var d0 = rDate(); if (d0){ R.d = d0; rSave(); } }
    var r1 = el('div', { 'class': 'row' }, rb); el('span', null, r1).textContent = 'Date';
    var di = el('input', { type: 'date', style: 'width:auto;border:1px solid var(--rule)' }, r1); di.value = R.d || ''; di.onchange = function(){ var nk = rKey(di.value), ex = di.value && nk !== RK && rJ(nk); if (ex){ RK = nk; R = ex; R.h = (R.h || []).map(function(r){ return r.length === 2 ? [r[0], '', '', r[1]] : r; }); rRender(); } else { R.d = di.value; RK = nk; rSave(); } var pd = $('#plDate'); if (pd && di.value && pd.value !== di.value){ pd.value = di.value; pd.dispatchEvent(new Event('change')); } };
    var bt = el('button', { type: 'button', title: 'Ajoute les balances et les sets de la soirée' }, r1); bt.textContent = '+ Horaires de la soirée';
    bt.onclick = function(){ var so = window.SOIREE && SOIREE.load(); if (!so) return; so.groups.forEach(function(g){ if (g.arr) R.h.push([g.arr, '', '', 'Arrivée · ' + g.name]); }); so.groups.slice().reverse().forEach(function(g){ if (g.bal) R.h.push([g.bal, '', '', 'Balance · ' + g.name]); });
      so.groups.forEach(function(g){ if (g.set) R.h.push([g.set, '', '', 'Set · ' + g.name]); }); R.h.sort(function(a, b){ return tkey(a) - tkey(b); }); rSave(); rRender(); };
    hTable();
    el('h3', null, rb).textContent = 'Pratique';
    R.p = R.p || {}; var pt = el('table', { 'class': 'r-pr' }, rb), ptb = el('tbody', null, pt);
    [['adr', 'Adresse', 'rue, ville'], ['acc', 'Accès / déchargement', 'ex. cour arrière, monte-charge'], ['park', 'Stationnement', 'ex. 1 place camion devant'], ['rep', 'Repas', 'ex. repas chaud 19:30 pour 8'], ['log', 'Loges', 'ex. 1 loge, douche'], ['wifi', 'Wifi', 'réseau · mot de passe'], ['note', 'Notes', '']].forEach(function(a){
      var tr = el('tr', null, ptb); el('th', null, tr).textContent = a[1]; var x = el('input', { placeholder: a[2] }, el('td', null, tr)); x.value = R.p[a[0]] || ''; x.oninput = function(){ if (x.value) R.p[a[0]] = x.value; else delete R.p[a[0]]; rSave(); }; });
    rTable('Contacts', ['Rôle', 'Nom', 'Téléphone / mail'], R.c, ['140px', '180px'], 'contact');
    rTable('Électricité — besoins par zone', ['Zone', 'Besoin', 'Remarque'], R.e, ['140px', '220px'], 'besoin');
    var z = powerAuto(PL.items && PL.items.length ? PL.items : ((curImpl() || {}).items));
    var ks = Object.keys(z);
    if (ks.length){ var t = el('table', { 'class': 'auto', style: 'margin-top:6px' }, rb); t.innerHTML = '<thead><tr><th>Depuis l\'implantation</th><th>Puissance</th><th>Sources</th></tr></thead><tbody>' + ks.map(function(k){ return '<tr><td>' + esc(k) + '</td><td>' + (z[k].w ? z[k].w + ' W' : '') + '</td><td>' + esc(z[k].n.join(', ')) + '</td></tr>'; }).join('') + '</tbody>'; }
    if (RX) RX();
  }
  var RX = null;
  rRender();
  /* déroulé de la soirée (feuille de route + groupes), partagé par le PDF et le lien groupes */
  function routeEv(groups){
    function k(v){ v = tmin(v); return v == null ? null : (v < 360 ? v + 1440 : v); }   // après minuit : à la suite de la soirée
    function slDur(g){ var L = (g.lt && g.lt.sl) || [], s = 0; L.forEach(function(r){ var m = /^(\d+)\s*[:'’]\s*(\d{1,2})/.exec(String(r[1] || '')); if (m) s += (+m[1]) * 60 + (+m[2]); }); return s ? Math.round(s / 60) : null; }
    /* déroulé : lignes de la feuille de route + balances / sets / changements de plateau des groupes, en une seule chronologie (comme une day sheet de tournée) */
    var ev = [], todo = [], gn = {};
    groups.forEach(function(g){ if (g.name) gn[g.name.trim().toLowerCase()] = 1; });
    var hasBal = groups.some(function(g){ return g.bal; }), hasSet = groups.some(function(g){ return g.set; });
    (R.h || []).forEach(function(r){ var q = (r[3] || '').trim(), a = k(r[0]), z = k(r[1]); if (!q && a == null && z == null) return;
      var m = /^(balance|set|arrivée)\s*[·:-]\s*(.+)$/i.exec(q); if (m && gn[m[2].trim().toLowerCase()]) return;   // déjà repris depuis les groupes
      if (a == null && z == null){ if (!(/^balances?$/i.test(q) && hasBal) && !(/^(concerts?|sets?)$/i.test(q) && hasSet)) todo.push(q); return; }
      var d = dmin(r[2]); if (a != null && z != null && d == null){ d = z - a; if (d < 0) d += 1440; }
      ev.push({ t: a != null ? a : z, a: r[0] || '', z: r[1] || '', d: d, q: q, r: 1, c: a == null ? (/concert|set|musique/i.test(q) ? 'lim' : 'end') : /ouverture|portes|doors/i.test(q) ? 'pub' : /changement|changeover/i.test(q) ? 'chg' : '' }); });
    var sets = groups.map(function(g, i){ return { g: g, i: i, t: k(g.set) }; }).filter(function(x){ return x.t != null; }).sort(function(x, y){ return x.t - y.t; });
    groups.forEach(function(g, i){ if (g.arr) ev.push({ t: k(g.arr), a: g.arr, z: '', d: null, q: 'Arrivée · ' + (g.name || 'Groupe ' + (i + 1)), c: 'arr', gi: i }); });
    groups.forEach(function(g, i){ if (g.bal) ev.push({ t: k(g.bal), a: g.bal, z: '', d: null, q: 'Balance · ' + (g.name || 'Groupe ' + (i + 1)), c: 'bal', gi: i }); });
    sets.forEach(function(x, j){ var g = x.g, nx = sets[j + 1], d = slDur(g), end = d != null ? x.t + d : (nx ? nx.t : ev.filter(function(e){ return (e.c === 'lim' || e.c === 'end') && e.t > x.t; }).map(function(e){ return e.t; }).sort(function(p, q){ return p - q; })[0]);
      if (end === undefined) end = null;
      if (end != null && nx && end > nx.t) end = nx.t;
      ev.push({ t: x.t, a: g.set, z: end != null ? tfmt(end) : '', d: end != null ? end - x.t : null, q: (g.name || 'Groupe ' + (x.i + 1)), c: 'set', n: j + 1, gi: x.i });
      if (nx && end != null && nx.t - end > 0 && !ev.some(function(e){ return e.r && e.c === 'chg' && e.t >= end && e.t < nx.t; })) ev.push({ t: end, a: tfmt(end), z: nx.g.set, d: nx.t - end, q: 'Changement de plateau → ' + (nx.g.name || ''), c: 'chg' }); });
    ev.sort(function(x, y){ return x.t - y.t || (x.c === 'chg') - (y.c === 'chg'); });
    return { ev: ev, todo: todo };
  }
  window.FICHE_ROUTE = function(){
    var so = window.SOIREE && SOIREE.load(), groups = so ? so.groups : [];
    function tb(cols, rows, cls){ rows = rows.filter(function(r){ return r.some(function(v){ return v; }); }); if (!rows.length) return ''; return '<table' + (cls ? ' class="' + cls + '"' : '') + '><thead><tr>' + cols.map(function(c){ return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function(r){ return '<tr>' + r.map(function(v){ return '<td>' + esc(v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'; }
    var RE = routeEv(groups), ev = RE.ev, todo = RE.todo;
    var ds = ev.length ? '<table class="fr-tl"><thead><tr><th>Début</th><th>Fin</th><th>Durée</th><th>Quoi</th></tr></thead><tbody>' + ev.map(function(e){
      return '<tr class="fr-' + (e.c || 'x') + '"><td class="fr-t">' + esc(e.a || '') + '</td><td class="fr-t">' + esc(e.z || '') + '</td><td>' + (e.d != null ? esc(dfmt(e.d)) : '') + '</td><td>' + (e.c === 'set' ? '<b>Set ' + e.n + ' · ' + esc(e.q) + '</b>' : e.c === 'lim' || e.c === 'end' ? '<b>' + esc(e.q) + '</b>' : esc(e.q)) + '</td></tr>'; }).join('') + '</tbody></table>' : '';
    if (todo.length) ds += '<p class="fr-todo"><b>Horaire à caler :</b> ' + todo.map(esc).join(' · ') + '</p>';
    var CT = (R.c || []).map(function(c){ return c.slice(); }), LB = {};
    groups.forEach(function(g){ var nm = (g.name || '').trim(), f = ((LB[nm.toLowerCase()] || {}).fiche) || {}, tel = [f.tel, f.mail].filter(Boolean).join(' · '), c = CT.filter(function(x){ return (x[0] || '').trim().toLowerCase() === nm.toLowerCase(); })[0];
      if (!nm) return; if (c){ if ((!c[2] || /compl/i.test(c[2])) && tel) c[2] = tel; if (!c[1] && f.ct) c[1] = f.ct; } else if (tel || f.ct) CT.push([nm, f.ct || 'Contact groupe', tel]); });
    CT = CT.filter(function(c){ return !/^\(?à compléter\)?$/i.test((c[2] || '').trim()) || c[1] && !/^contact/i.test(c[1]); });
    var cs = tb(['Rôle', 'Nom', 'Téléphone / mail'], CT);
    var PR = R.p || {}, pk = [['adr', 'Adresse'], ['acc', 'Accès / déchargement'], ['park', 'Stationnement'], ['rep', 'Repas'], ['log', 'Loges'], ['wifi', 'Wifi'], ['note', 'Notes']].filter(function(a){ return (PR[a[0]] || '').trim(); });
    var ps = pk.length ? '<table class="fr-pr"><tbody>' + pk.map(function(a){ return '<tr><th>' + a[1] + '</th><td>' + esc(PR[a[0]]) + '</td></tr>'; }).join('') + '</tbody></table>' : '';
    var all = [], items = groups.length ? groups.map(function(g){ return g.impl && g.impl.items || []; }) : [PL.items];
    items.forEach(function(a){ all = all.concat(a || []); });
    var z = powerAuto(all), ZN = {}, zo = [];
    function zf(n){ var k = (n || '').split('·')[0].trim() || 'Autre', kk = k.toLowerCase(); if (!ZN[kk]){ ZN[kk] = { n: k, b: [], w: 0, s: [] }; zo.push(kk); } return ZN[kk]; }
    (R.e || []).forEach(function(r){ if (!r.some(Boolean)) return; var o = zf(r[0]); o.b.push([r[1], r[2]].filter(Boolean).join(' — ')); });
    Object.keys(z).forEach(function(k){ var o = zf(k), t = (k.split('·')[1] || '').trim(); o.w += z[k].w || 0; o.s.push((t ? t + ' : ' : '') + z[k].n.join(', ')); });
    var es = zo.length ? '<table class="fr-el"><thead><tr><th>Zone</th><th>Besoins notés</th><th>Puissance calculée</th><th>Sources (implantations)</th></tr></thead><tbody>' + zo.map(function(kk){ var o = ZN[kk]; return '<tr><td><b>' + esc(o.n) + '</b></td><td>' + esc(o.b.join(' · ')) + '</td><td>' + (o.w ? o.w + ' W' : '') + '</td><td>' + esc(o.s.join(' · ')) + '</td></tr>'; }).join('') + '</tbody></table>' : '', zs = '';
    if (!ds && !cs && !es && !ps) return '';
    var dd = R.d || rDate() || (so && so.date) || (groups.map(function(g){ return g.impl && g.impl.date; }).filter(Boolean)[0]) || '', dt = dd ? new Date(dd + 'T12:00:00') : null, dl = dt && !isNaN(dt) ? dt.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
    var gl = groups.map(function(g, i){ return esc(g.name || 'Groupe ' + (i + 1)); });
    var h = '<div class="fr-hd"><b>' + esc(dl || 'Date à définir') + '</b><span>' + esc(SHORT) + (so && so.name ? ' · ' + esc(so.name) : '') + '</span>' + (gl.length ? '<span>' + groups.length + ' groupe' + (groups.length > 1 ? 's' : '') + ' : ' + gl.join(', ') + '</span>' : '') + '</div>';
    h += '<div class="fr-g"><div>' + (ds ? '<h2>Déroulé</h2>' + ds : '') + '</div><div>' + (ps ? '<h2>Pratique</h2>' + ps : '') + (cs ? '<h2>Contacts</h2>' + cs : '') + (es ? '<h2>Électricité</h2>' + es : '') + (window.PANNES_HTML ? PANNES_HTML() : '') + '</div></div>';
    return h;
  };

  /* ── éléments permanents : restent sur le plateau toute la soirée ── */
  function uid(){ return 'u' + Math.random().toString(36).slice(2, 9); }
  function permSpread(it, on){
    var so = soLoad(); if (!so) return;
    so.groups.forEach(function(g, i){ if (i === so.cur) return; g.impl = g.impl || { items: [], group: g.name, date: '' }; g.impl.items = g.impl.items || [];
      var ex = g.impl.items.find(function(x){ return x.uid === it.uid; });
      if (on && !ex){ var c = JSON.parse(JSON.stringify(it)); delete c.fid; if (c.t === 'mus') delete c.lbl; g.impl.items.push(c); }
      else if (ex) ex.perm = on; });
    soSave(so);
  }
  var _pdP = plDraw; plDraw = function(){
    var ch = false; PL.items.forEach(function(it){ if (!it.uid){ it.uid = uid(); ch = true; } }); if (ch) try { plSave(); } catch(e){}
    _pdP();
    if (!PL.on || !PL.layer) return;
    var gs = PL.layer.querySelectorAll(':scope > .plitem');
    function tbox(host){ var I = host.getScreenCTM(), bb = null; if (!I) return null; I = I.inverse();   // boîte réelle à l'écran (rotation comprise), en coordonnées du plan
      Array.prototype.forEach.call(host.children, function(ch){ if (ch.tagName !== 'g' || /perm-pin/.test(ch.getAttribute('class') || '')) return; try { var b = ch.getBBox(), M = I.multiply(ch.getScreenCTM()); if (!b.width && !b.height) return;
        [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].forEach(function(q){ var X = M.a * q[0] + M.c * q[1] + M.e, Y = M.b * q[0] + M.d * q[1] + M.f;
          if (!bb || X - Y > bb.X - bb.Y) bb = { X: X, Y: Y }; }); } catch(e){} });   // coin réel le plus en haut à droite
      return bb && { x: bb.X - 2, y: bb.Y + 2, width: 0, height: 0 }; }
    PL.items.forEach(function(it, i){ if (!it.perm || !gs[i]) return; var b = tbox(gs[i]); if (!b) return;
      var pin = e('g', { 'class': 'perm-pin', 'pointer-events': 'none' }, gs[i]); e('circle', { cx: b.x + b.width + 2, cy: b.y - 2, r: 5.5, fill: '#1C1408' }, pin); txt(pin, b.x + b.width + 2, b.y + 1, '◆', { fs: 7, fill: '#FFD58A' }).setAttribute('style', 'stroke:none'); });
    var host = $('#ib .ib'), it2 = PL.items[PL.sel];
    if (!host || !it2 || PL.msel.length > 1 || host.querySelector('.perm-row')) return;
    var row = el('label', { 'class': 'perm-row' }), cb = el('input', { type: 'checkbox' }, row); cb.checked = !!it2.perm;
    row.appendChild(document.createTextNode(' 📌 Reste sur le plateau toute la soirée'));
    cb.onchange = function(){ it2.perm = cb.checked; permSpread(it2, cb.checked); plSave(); plDraw(); };
    var pli = host.querySelector('.pli'); host.insertBefore(row, pli ? pli.nextSibling : null);
  };
  // supprimer un élément permanent le retire de toute la soirée
  var _pSave = plSave; var permBefore = null;
  plSave = function(){ var so = soLoad();
    if (so && permBefore){ var now = PL.items.filter(function(x){ return x.perm; }).map(function(x){ return x.uid; });
      var gone = permBefore.filter(function(u){ return now.indexOf(u) < 0 && !PL.items.some(function(x){ return x.uid === u; }); });
      if (gone.length){ so.groups.forEach(function(g, i){ if (i !== so.cur && g.impl && g.impl.items) g.impl.items = g.impl.items.filter(function(x){ return gone.indexOf(x.uid) < 0; }); }); soSave(so); } }
    permBefore = PL.items.filter(function(x){ return x.perm; }).map(function(x){ return x.uid; });
    if (so && permSync(so)) soSave(so);
    _pSave(); };
  // « reste toute la soirée » : présent sur le plan de chaque groupe ; projecteurs, pratos, sources gardent la même place partout,
  // un musicien peut changer de place et de nom d'un groupe à l'autre
  function permSync(so){ var ch = false, P = PL.items.filter(function(x){ return x.perm && x.uid; }); if (!P.length) return false;
    so.groups.forEach(function(g, i){ if (i === so.cur) return; g.impl = g.impl || { items: [], group: g.name, date: '' }; var L = g.impl.items = g.impl.items || [];
      P.forEach(function(p){ var ex = L.find(function(x){ return x.uid === p.uid; });
        if (!ex){ var c = JSON.parse(JSON.stringify(p)); delete c.fid; if (p.t === 'mus'){ delete c.lbl; } L.push(c); ch = true; return; }
        if (!ex.perm){ ex.perm = true; ch = true; }
        if (ex.lk !== p.lk){ if (p.lk) ex.lk = p.lk; else delete ex.lk; ch = true; }   // groupes liés gardés partout
        if (p.t === 'mus') return;
        ['t', 'x', 'y', 'rot', 'addr', 'uni', 'lbl', 'ins'].forEach(function(k){ if (JSON.stringify(ex[k]) !== JSON.stringify(p[k])){ if (p[k] === undefined) delete ex[k]; else ex[k] = JSON.parse(JSON.stringify(p[k])); ch = true; } }); }); });
    return ch; }
  el('style', null, document.head).textContent = '.perm-row{display:flex;align-items:center;gap:4px;margin:8px 0 2px;font:11px var(--fn,monospace);cursor:pointer}.perm-row input{width:auto}';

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

  /* ════════ 17. SOIRÉES SUR GITHUB, CHIFFRÉES PAR MOT DE PASSE ════════
     Fichier soirees/<nom>.json du dépôt : { v, enc, it, salt, iv, data } ; data = AES-GCM(JSON { salle, at, parts: { lum, son } }).
     Lecture : API publique (sans jeton). Écriture : jeton GitHub « fine-grained » (Contents : lecture/écriture) gardé sur l'appareil. */
  var GH = (function(){ try { return localStorage.getItem('gh-repo'); } catch(e){ return null; } })() || 'Edrig/pixel-patchplot', GHB = 'main', GHDIR = 'soirees';
  var PART = window.PAGE_MODE === 'son' ? 'son' : 'lum', CSK = 'cloud-slug:' + PL.KEY;
  function lsx(k, v){ try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch(e){} return null; }
  function ssx(k, v){ try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch(e){} return null; }
  function b64(bytes){ var s = ''; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s); }
  function unb64(s){ var b = atob(String(s).replace(/\s/g, '')), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function slugify(s){ return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60); }
  function kdf(pw, salt, it){ return crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']).then(function(k){ return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: it, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }); }
  function seal(obj, pw){ var salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), it = 250000;
    return kdf(pw, salt, it).then(function(k){ return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, new TextEncoder().encode(JSON.stringify(obj))); }).then(function(ct){ return { v: 1, enc: 'aes-256-gcm+pbkdf2-sha256', it: it, salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(ct)) }; }); }
  function open1(f, pw){ return kdf(pw, unb64(f.salt), f.it || 250000).then(function(k){ return crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(f.iv) }, k, unb64(f.data)); }).then(function(pt){ return JSON.parse(new TextDecoder().decode(pt)); }); }
  /* format 2 (Freebox) : chaque partie (lumière, son) chiffrée à part, pour que le serveur puisse donner à un invité
     seulement les parties auxquelles il a droit. Format 1 (GitHub, fichiers) : toute la soirée d'un bloc. */
  function docOpen(f, pw){
    if (!(f && f.v === 2 && f.parts)) return open1(f, pw);
    var d = { v: 2, salle: f.salle, parts: {}, stamp: {}, by: {}, at: '' };
    return Promise.all(Object.keys(f.parts).map(function(k){ return open1(f.parts[k], pw).then(function(x){ d.parts[k] = x.part; d.stamp[k] = f.parts[k].st; d.by[k] = x.by; if ((f.parts[k].at || '') > d.at) d.at = f.parts[k].at; }); }))
      .then(function(){ return d; }); }
  function rnd8(){ return Math.random().toString(36).slice(2, 10); }
  function partSeal(val, by, pw, st){ return seal({ part: val, by: by || '' }, pw).then(function(o){ o.st = st || rnd8(); o.at = new Date().toISOString(); o.salle = SHORT; return o; }); }
  // ancienne soirée (un bloc) → format 2, partie par partie, repères de version gardés
  function toV2(d, pw){ var out = { v: 2, salle: SHORT, parts: {} };
    return Promise.all(Object.keys(d.parts || {}).map(function(k){ return partSeal(d.parts[k], d.by && d.by[k], pw, d.stamp && d.stamp[k]).then(function(o){ out.parts[k] = o; }); })).then(function(){ return out; }); }
  // enregistre la partie de cette page. r : ce qui a été lu (getFile), d : son contenu déchiffré, ifSt : version attendue de la partie
  function docWrite(slug, r, d, pw, val, by, ifSt, msg){
    if (!fbxOn()){ var d1 = d && d.v !== 2 ? d : { salle: SHORT, parts: (d && d.parts) || {}, stamp: (d && d.stamp) || {}, by: (d && d.by) || {} }, ns = rnd8();
      d1.stamp = d1.stamp || {}; d1.stamp[PART] = ns; d1.parts = d1.parts || {}; d1.parts[PART] = val; d1.by = d1.by || {}; d1.by[PART] = by; d1.salle = SHORT; d1.at = new Date().toISOString();
      return seal(d1, pw).then(function(f2){ f2.salle = SHORT; locPut(slug, f2); return putFile(slug, f2, r && r.sha, msg); }).then(function(x){ return { st: ns, etag: x && x.etag }; }); }
    if (r && r.f && r.f.v !== 2 && d){   // ancien format sur la Freebox : conversion en une fois (régie seulement)
      var d2 = JSON.parse(JSON.stringify(d)); d2.parts = d2.parts || {}; d2.parts[PART] = val; d2.by = d2.by || {}; d2.by[PART] = by; d2.stamp = d2.stamp || {}; var ns2 = rnd8(); d2.stamp[PART] = ns2;
      return toV2(d2, pw).then(function(v2){ locPut(slug, v2); return putFile(slug, v2, r.sha, msg); }).then(function(x){ return { st: ns2, etag: x && x.etag }; }); }
    return partSeal(val, by, pw).then(function(o){
      return fbx('/soirees/' + slug + '/' + PART, { method: 'PUT', body: o, etag: ifSt || undefined }).then(function(x){
        var f2 = r && r.f && r.f.v === 2 ? JSON.parse(JSON.stringify(r.f)) : { v: 2, salle: SHORT, parts: {} }; f2.parts[PART] = o; f2.salle = SHORT; locPut(slug, f2);
        // copie de secours GitHub (option) : à chaque enregistrement à la main, au plus toutes les 10 min pour l'enregistrement automatique (pas une version par modif dans le dépôt public)
        var auto = / \(auto\)$/.test(msg || ''), gk = 'fbx-gh-at:' + slug; if (lsx('fbx-gh') === '1' && lsx('gh-token') && (!auto || Date.now() - (+lsx(gk) || 0) > 600000)){ lsx(gk, String(Date.now())); _gfGH(slug).then(function(g){ return _pfGH(slug, f2, g && g.sha, msg.replace(' (auto)', ' (copie de secours)')); }).catch(function(){}); }
        return { st: o.st, etag: x && x.etag }; }); }); }
  function api(path, opt){ opt = opt || {}; var h = { Accept: 'application/vnd.github+json' }, t = lsx('gh-token'); if (t) h.Authorization = 'Bearer ' + t; if (opt.body) h['Content-Type'] = 'application/json';
    return fetch('https://api.github.com/repos/' + GH + '/contents/' + path + (opt.method ? '' : (path.indexOf('?') < 0 ? '?' : '&') + 'ref=' + GHB), { method: opt.method || 'GET', headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined, cache: 'no-store' })
      .then(function(r){ if (r.status === 404 && !opt.method) return null; return r.json().then(function(j){ if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? 'jeton refusé (' + r.status + ')' : r.status === 409 || r.status === 422 ? 'conflit, réessaie' : (j && j.message) || ('erreur ' + r.status)); return j; }); }); }
  function getFile(slug){ return api(GHDIR + '/' + slug + '.json').then(function(j){ if (!j) return null; return { sha: j.sha, f: JSON.parse(new TextDecoder().decode(unb64(j.content))) }; }); }
  function putFile(slug, obj, sha, msg){ var content = b64(new TextEncoder().encode(JSON.stringify(obj))); return api(GHDIR + '/' + slug + '.json', { method: 'PUT', body: { message: msg, content: content, sha: sha || undefined, branch: GHB } }); }
  // mots de passe de soirées : gardés le temps de l'onglet seulement (plus jamais en clair dans le stockage permanent)
  try { Object.keys(localStorage).forEach(function(k){ if (k.indexOf('cloud-pw:') === 0) localStorage.removeItem(k); }); } catch(e){}
  function pwFor(slug){ return ssx('cloud-pw:' + slug); }
  // salle de chaque soirée enregistrée : étiquette en clair à côté du contenu chiffré (+ mémoire locale), pour filtrer la liste par salle
  function salleMap(){ try { return JSON.parse(lsx('cl-salle') || '{}') || {}; } catch(e){ return {}; } }
  function salleSet(slug, v){ if (!/^[a-z0-9-]{1,60}$/.test(slug) || (v !== 'Jack Jack' && v !== 'Toï Toï' && v !== 'PatchPlot')) return; var m = salleMap(); if (m[slug] === v) return; m[slug] = v; lsx('cl-salle', JSON.stringify(m)); }
  // ── stockage régie sur la Freebox (freebox/regie_store.py) : prioritaire quand l'adresse et la clé sont réglées sur cet appareil ──
  function fbxU(){ return String(lsx('fbx-url') || window.FBX_URL || '').replace(/\/+$/, ''); }
  function fbxOn(){ return !!(fbxU() && lsx('fbx-key')); }
  function fbx(path, opt){ opt = opt || {}; var h = { Authorization: 'Bearer ' + lsx('fbx-key') }; if (opt.body) h['Content-Type'] = 'application/json'; if (opt.etag) h['If-Match'] = opt.etag;
    return fetch(fbxU() + path, { method: opt.method || 'GET', headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined, cache: 'no-store' })
      .then(function(r){ if (r.status === 404 && !opt.method) return null; if (opt.raw && r.ok) return r;
        return r.json().catch(function(){ return {}; }).then(function(j){ if (!r.ok) throw new Error(r.status === 401 ? (j && j.expired ? 'accès invité expiré' : 'clé Freebox refusée') : r.status === 403 && j && j.error ? j.error : r.status === 409 ? 'conflit, réessaie' : (j && j.error) || ('Freebox : erreur ' + r.status)); return { j: j, etag: r.headers.get('ETag') }; }); }); }
  var _gfGH = getFile, _pfGH = putFile;
  getFile = function(slug){ if (!fbxOn()) return _gfGH(slug);
    return fbx('/soirees/' + slug).then(function(r){ return r ? { sha: 'fbx:' + (r.etag || ''), f: r.j, src: 'fbx' } : Promise.race([_gfGH(slug), new Promise(function(ok){ setTimeout(function(){ ok(null); }, 4000); })]).catch(function(){ return null; }); },   // pas sur la Freebox : éventuelle ancienne copie GitHub (sans bloquer si GitHub ne répond pas)
     
      function(e){ if (/clé/.test(e.message)) throw e; return _gfGH(slug); }); };   // Freebox injoignable : copie GitHub s'il y en a une
  putFile = function(slug, obj, sha, msg){ if (!fbxOn()) return _pfGH(slug, obj, sha, msg);
    return fbx('/soirees/' + slug, { method: 'PUT', body: obj, etag: sha && sha.indexOf('fbx:') === 0 ? (sha.slice(4) || undefined) : undefined }).then(function(r){
      if (lsx('fbx-gh') === '1' && lsx('gh-token')) _gfGH(slug).then(function(g){ return _pfGH(slug, obj, g && g.sha, msg); }).catch(function(){});   // copie de secours sur GitHub (option)
      return r; }); };
  /* ── accès invités (jeton temporaire donné par la régie via un QR code) ──
     #u=<jeton>&fx=<adresse Freebox> dans le lien : le jeton remplace la clé régie sur cet appareil, avec des droits limités
     (lumière / son : modifier, lire ou rien) jusqu'à son expiration. */
  function guestMe(){ try { return JSON.parse(lsx('fbx-me') || 'null'); } catch(e){ return null; } }
  function isGuest(){ var m = guestMe(); return !!(m && m.role === 'guest'); }
  function gRight(part){ var m = guestMe(); return m && m.role === 'guest' ? (m[part] || '-') : 'w'; }
  function partName(pt){ return pt === 'son' ? 'son' : 'lumière'; }
  function otherPage(){ var son = /\/son\.html$/.test(location.pathname); if (son) return location.pathname.replace(/son\.html$/, ''); return /toitoi\/?(index\.html)?$/.test(location.pathname) ? location.pathname.replace(/(index\.html)?$/, 'son.html') : null; }
  (function(){ var h = location.hash, u = /[#&]u=([A-Za-z0-9_-]{20,100})/.exec(h), fx = /[#&]fx=([^&]+)/.exec(h); if (!u) return;
    var url = ''; try { url = decodeURIComponent(fx ? fx[1] : ''); } catch(e){}
    history.replaceState(null, '', location.pathname + location.search + ('#' + h.slice(1).split('&').filter(function(x){ return !/^(u|fx)=/.test(x); }).join('&')).replace(/^#$/, ''));
    if (!/^https:\/\/[a-z0-9.-]+(:\d+)?(\/[A-Za-z0-9_\/-]*)?$/i.test(url)) return;
    lsx('fbx-url', url.replace(/\/+$/, '')); lsx('fbx-key', u[1]); lsx('fbx-me', JSON.stringify({ role: 'guest', name: 'Invité' }));
    if (window.REGIE_GRANT) REGIE_GRANT();
    // droits de l'invité d'abord, puis la page est rechargée avec la soirée (#s=…) : lecture seule ou non dès l'ouverture
    window.GUEST_PENDING = true; toast('👤 Connexion de l\'accès invité…', [], 0);
    fbx('/me').then(function(r){ if (!r || !r.j || !r.j.role) throw new Error('réponse vide'); lsx('fbx-me', JSON.stringify(r.j)); location.reload(); },
      function(e){ toast('🔒 Accès invité refusé : ' + esc(e.message || 'erreur') + '. Demande un nouveau QR code à la régie.', [], 0); lsx('fbx-key', null); lsx('fbx-me', null); }); })();
  function guestWipe(){ // invité expiré ou retiré : on efface ce que cet appareil a gardé de la soirée
    try { Object.keys(localStorage).forEach(function(k){ if (!/^(tour-done:|theme)/.test(k)) localStorage.removeItem(k); }); sessionStorage.clear(); } catch(e){} }
  if (isGuest() && gRight(PART) === 'r'){ window.RO_MODE = true; window.GUEST_RO = true; document.documentElement.classList.add('ro'); }
  if (fbxOn() && !window.GUEST_PENDING) fbx('/me').then(function(r){ var m = r && r.j; if (!m || !m.role) return; var old = lsx('fbx-me'); lsx('fbx-me', JSON.stringify(m));
      if (m.role === 'guest' && old !== JSON.stringify(m)){ var o = {}; try { o = JSON.parse(old || '{}'); } catch(e){} if (o.lum !== m.lum || o.son !== m.son) location.reload(); } },
    function(e){ if (/expir|refusée/.test(e.message || '') && isGuest()){ guestWipe(); toast('🔒 Ton accès invité ' + (/expir/.test(e.message) ? 'a expiré' : 'a été retiré') + ' : la soirée a été effacée de cet appareil.', [], 0); setTimeout(function(){ location.replace(location.pathname); }, 4000); } });
  function guestBanner(){ var m = guestMe(); if (!m || m.role !== 'guest' || document.getElementById('guestBar')) return;
    var b = el('div', { id: 'guestBar', 'class': 'guest-bar', role: 'status' }), pa = $('.plot-area') || document.body.firstChild; (pa && pa.parentNode || document.body).insertBefore(b, pa || null);
    var r = gRight(PART), left = Math.max(0, Math.round((m.exp * 1000 - Date.now()) / 3600000));
    b.innerHTML = '<span>👤 <b>' + esc(m.name || 'Invité') + '</b> · partie ' + partName(PART) + ' : ' + (r === 'w' ? 'modification' : r === 'r' ? 'lecture seule' : 'pas d\'accès') + ' · accès encore ' + (left >= 24 ? Math.round(left / 24) + ' j' : left + ' h') + '</span>';
    var op = otherPage(), o2 = PART === 'son' ? 'lum' : 'son'; if (op && gRight(o2) !== '-'){ var a = el('a', { href: op }, b); a.textContent = 'Partie ' + partName(o2) + ' →'; } }
  setTimeout(guestBanner, 300);
  // fenêtre mot de passe
  function askPw(title, cb, remember){ var o = el('div', { 'class': 'cl-ov' }, document.body), b = el('div', { 'class': 'cl-box' }, o);
    el('b', null, b).textContent = title; var i = el('input', { type: 'password', placeholder: 'mot de passe de la soirée', autocomplete: 'current-password' }, b);
    var rl = el('label', { 'class': 'cl-rm' }, b), rc = el('input', { type: 'checkbox' }, rl); rl.style.display = 'none';
    var row = el('div', { 'class': 'row' }, b), ok = el('button', { type: 'button', 'class': 'go' }, row), no = el('button', { type: 'button' }, row); ok.textContent = 'Ouvrir'; no.textContent = 'Annuler';
    function done(v){ o.remove(); cb(v, rc.checked); } ok.onclick = function(){ if (i.value) done(i.value); }; no.onclick = function(){ done(null); }; i.onkeydown = function(e){ if (e.key === 'Enter' && i.value) done(i.value); }; setTimeout(function(){ i.focus(); }, 30); }
  // ouvrir une soirée : #s=nom (et éventuellement &k=motdepasse)
  // copie locale (chiffrée) de la dernière version connue de chaque soirée : sert hors ligne et entre les pages lumière / son
  function locGet(slug){ try { return JSON.parse(lsx('cloud-loc:' + slug) || 'null'); } catch(e){ return null; } }
  function locPut(slug, f){ try { if (f && ((f.enc && f.data) || (f.v === 2 && f.parts))) localStorage.setItem('cloud-loc:' + slug, JSON.stringify(f)); } catch(e){} }
  // ouvrir un document de soirée chiffré (cloud ou fichier) : mot de passe connu de l'onglet → pas de question
  function openDoc(slug, f, kpw){
    function tryPw(pw, rem){ if (!pw) return; docOpen(f, pw).then(function(d){ if (window.REGIE_GRANT) REGIE_GRANT();
        if (isGuest() && gRight(PART) === '-'){ ssx('cloud-pw:' + slug, pw); lsx(CSK, slug); var op = otherPage(); toast('Ton accès invité ne comprend pas la partie ' + partName(PART) + '.', op ? [{ t: 'Ouvrir la partie ' + partName(PART === 'son' ? 'lum' : 'son'), go: true, f: function(){ location.href = op + '#s=' + slug; } }] : [], 0); return; } ssx('cloud-pw:' + slug, pw); lsx(CSK, slug); locPut(slug, f); if (d.salle) salleSet(slug, d.salle);
        var conv = f.v !== 2 && fbxOn() && !isGuest() ? getFile(slug).then(function(r){ if (r && r.src === 'fbx' && r.f && r.f.v !== 2) var v2c = null; return docOpen(r.f, pw).then(function(dd){ return toV2(dd, pw); }).then(function(v2){ v2c = v2; return putFile(slug, v2, r.sha, 'Soirée ' + slug + ' (format 2)'); }).then(function(){ locPut(slug, v2c); }); }).catch(function(){}) : Promise.resolve();   // ancienne soirée sur la Freebox : convertie pour les accès invités (avant de recharger la page)
        lsx('cloud-st:' + slug + ':' + PART, (d.stamp && d.stamp[PART]) || ''); if (d.parts && d.parts[PART]) lsx('live-base:' + slug + ':' + PART, JSON.stringify(d.parts[PART])); else lsx('live-base:' + slug + ':' + PART, null);
        var part = d.parts && d.parts[PART]; if (!part){ try { sessionStorage.removeItem('so-want'); } catch(e){} if (window.LIVE && fbxOn()){ LIVE.start(); toast('Cette soirée n\'a pas encore de partie ' + partName(PART) + ' : ce que tu prépares ici y sera enregistré tout seul.', [], 6000); return; } toast('Cette soirée n\'a pas encore de partie ' + (PART === 'son' ? 'son' : 'lumière') + '. Ouvre-la depuis l\'autre page, ou prépare-la ici puis « ☁ Enregistrer ».', [], 9000); return; }
        return conv.then(function(){ return encode(part); }).then(function(c){ history.replaceState(null, '', location.pathname + location.search + '#impl=' + c); RX_AUTO = true; receive(); }); },
      function(){ askPw('Mot de passe incorrect pour « ' + slug + ' »', tryPw, rem); }); }
    var known = kpw || pwFor(slug); if (known) tryPw(known, false); else askPw('Soirée « ' + slug + ' »', tryPw); }
  function cloudOpen(){
    if (window.GUEST_PENDING) return;
    var m = /[#&]s=([a-z0-9-]+)/.exec(location.hash); if (!m) return; var slug = m[1], k = /[#&]k=([^&]+)/.exec(location.hash);
    history.replaceState(null, '', location.pathname + location.search);
    toast('☁ Chargement de « ' + slug + ' »…', [], 4000);
    getFile(slug).then(function(r){ if (!r){ var lc = locGet(slug); if (lc) return lc; throw new Error('soirée introuvable'); } return r.f; },
      function(e){ var lc = locGet(slug); if (lc){ toast('Hors ligne : copie locale de « ' + esc(slug) + ' ».', [], 5000); return lc; } throw e; })
      .then(function(f){ openDoc(slug, f, k && decodeURIComponent(k[1])); })
      .catch(function(e){ toast('☁ ' + esc(e.message || 'Erreur'), [], 7000); });
  }
  // fichier de soirée : même format que le cloud (chiffré), pour une sauvegarde sur l'appareil, une clé USB…
  function fileSave(slug, pass, st){
    var part = packShare(shareData()), base = locGet(slug);
    (base ? Promise.resolve(base) : getFile(slug).then(function(r){ return r && r.f; }, function(){ return null; }))
      .then(function(f){ return f ? docOpen(f, pass).catch(function(){ throw new Error('« ' + slug + ' » existe déjà avec un autre mot de passe.'); }) : { salle: SHORT, parts: {} }; })
      .then(function(d){ d.parts = d.parts || {}; d.parts[PART] = part; d.salle = SHORT; d.at = new Date().toISOString(); d.stamp = d.stamp || {}; d.stamp[PART] = Math.random().toString(36).slice(2, 10);
        return seal(d, pass).then(function(f2){ f2.salle = SHORT; locPut(slug, f2); ssx('cloud-pw:' + slug, pass); lsx(CSK, slug); lsx('cloud-st:' + slug + ':' + PART, d.stamp[PART]);
          var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(f2)], { type: 'application/json' })); a.download = slug + '.soiree.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 4000);
          if (st) st.textContent = '💾 Fichier « ' + slug + '.soiree.json » téléchargé (chiffré, partie ' + (PART === 'son' ? 'son' : 'lumière') + (Object.keys(d.parts).length > 1 ? ' + l\'autre partie' : '') + ').'; }); })
      .catch(function(e){ if (st) st.textContent = '✕ ' + (e.message || 'Erreur'); }); }
  function fileOpen(file){ file.text().then(function(t){ var f = JSON.parse(t); if (!f || !f.enc || !f.data || !f.iv || !f.salt) throw new Error('ce n\'est pas un fichier de soirée');
      var slug = slugify(String(file.name || 'soiree').replace(/\.soiree\.json$|\.json$/i, '')) || 'soiree'; openDoc(slug, f); })
    .catch(function(e){ toast('📂 ' + esc(e.message || 'Fichier illisible'), [], 6000); }); }
  window.SOIREE_FILE = { save: fileSave, open: fileOpen };
  /* enregistrement ☁ de la partie de cette page dans la soirée (chiffrée) ; refuse si la partie a été modifiée ailleurs (sauf force) */
  function cloudPut(slug, pass, force){
    var part = packShare(shareData()), r0 = null;
    return getFile(slug).then(function(r){ r0 = r; if (!r) return { salle: SHORT, parts: {} };
        return docOpen(r.f, pass).catch(function(){ throw new Error('« ' + slug + ' » existe déjà avec un autre mot de passe.'); }); })
      .then(function(d){ var mine = lsx('cloud-st:' + slug + ':' + PART), theirs = d.stamp && d.stamp[PART];
        // modifiée ailleurs depuis que je l'ai ouverte (ou enregistrée) ici
        if (!force && theirs && theirs !== mine){ var e = new Error('changed'); e.at = d.at; e.by = d.by && d.by[PART]; throw e; }
        salleSet(slug, SHORT); var me = guestMe();
        return docWrite(slug, r0, d, pass, part, me && me.role === 'guest' ? me.name : 'Régie', theirs, 'Soirée ' + slug + ' (' + (PART === 'son' ? 'son' : 'lumière') + ')'); })
      .then(function(w){ lsx('cloud-st:' + slug + ':' + PART, w.st); ssx('cloud-pw:' + slug, pass); lsx(CSK, slug); lsx('live-base:' + slug + ':' + PART, JSON.stringify(part)); if (window.LIVE && fbxOn()) setTimeout(LIVE.start, 0); return slug; }); }
  // Ctrl+F : enregistre tout de suite la soirée ouverte (nom et mot de passe déjà connus dans cet onglet), sinon ouvre le panneau ☁
  function quickSave(){ var slug = lsx(CSK), pass = slug && pwFor(slug), nm = PART === 'son' ? 'son' : 'lumière';
    if (isGuest() && gRight(PART) !== 'w'){ toast('Accès invité en lecture seule pour la partie ' + nm + '.', [], 3500); return; }
    if (window.LIVE && LIVE.state().on && !LIVE.state().ro){ var sl = LIVE.state().slug || slug, t0 = Date.now(); LIVE.save(); toast('☁ Enregistrement de « ' + esc(sl) + ' »…', [], 0);   // soirée en direct : la fusion s'en charge, on attend la fin pour confirmer
      (function wt(){ setTimeout(function(){ var S = LIVE.state(); if (S.saving || S.dirtyAt && !S.err){ if (Date.now() - t0 < 12000) return wt(); toast('☁ « ' + esc(sl) + ' » : enregistrement toujours en cours, il se finira tout seul.', [], 4000); return; }
        if (S.err) toast('☁ ✕ ' + esc(S.err), [], 6000); else toast('☁ « ' + esc(sl) + ' » enregistrée (partie ' + nm + ')', [], 2500); }, 300); })(); return; }
    if (!slug || !pass || (!fbxOn() && !lsx('gh-token'))){ if (!$('.cl-pan:not(.fx-pan)')) cloudPanel(); var b = $('.cl-pan .go'); if (b) b.focus();
      toast('Ctrl+F : choisis le nom et le mot de passe de la soirée, puis « ☁ Enregistrer » (ensuite Ctrl+F enregistre directement).', [], 6000); return; }
    if (quickSave.busy) return; quickSave.busy = true; toast('☁ Enregistrement de « ' + esc(slug) + ' »…', [], 0);
    cloudPut(slug, pass, false).then(function(){ toast('☁ « ' + esc(slug) + ' » enregistrée (partie ' + nm + ')', [], 2500); },
      function(e){ if (e.message === 'changed') toast('⚠ « ' + esc(slug) + ' » a été modifiée ailleurs' + (e.at ? ' (' + new Date(e.at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + ')' : '') + ' depuis son ouverture ici.', [
          { t: 'Recharger la version en ligne', go: true, f: function(){ location.hash = 's=' + slug; } }, { t: 'Écraser quand même', f: function(){ cloudPut(slug, pass, true).then(function(){ toast('☁ « ' + esc(slug) + ' » enregistrée (partie ' + nm + ')', [], 2500); }, function(e2){ toast('☁ ✕ ' + esc(e2.message || 'Échec'), [], 6000); }); } }], 0);
        else toast('☁ ✕ ' + esc(e.message || 'Échec'), [], 6000); }).then(function(){ quickSave.busy = false; }); }
  document.addEventListener('keydown', function(ev){ if (ev.ctrlKey && !ev.altKey && !ev.metaKey && !ev.shiftKey && (ev.key || '').toLowerCase() === 'f'){ ev.preventDefault(); ev.stopPropagation(); quickSave(); } }, true);
  // panneau : enregistrer / ouvrir
  function cloudPanel(){
    var old = $('.cl-pan:not(.fx-pan)'); if (old){ old.remove(); return; }
    var p = el('div', { 'class': 'cl-pan lib-pan' }), bar = $('#soiree'); bar.parentNode.insertBefore(p, bar.nextSibling);
    var so = soLoad(), dflt = lsx(CSK) || slugify((($('#plDate') || {}).value || new Date().toISOString().slice(0, 10)) + ' ' + (so ? so.groups.map(function(g){ return g.name; }).slice(0, 3).join(' ') : (($('#plGroup') || {}).value || 'soiree')));
    var h = el('div', { 'class': 'row' }, p); el('b', null, h).textContent = fbxOn() ? '☁ Soirées sur ta Freebox (chiffrées)' : '☁ Soirées sur GitHub (chiffrées)';
    var f = el('div', { 'class': 'cl-f' }, p);
    el('label', null, f).textContent = 'Nom de la soirée (visible dans le lien)'; var sn = el('input', { value: dflt, placeholder: '2026-12-04-oktobeourfest' }, f);
    el('label', null, f).textContent = 'Mot de passe (chiffre toute la soirée : contacts, notes, setlists)'; var pw = el('input', { type: 'password', autocomplete: 'new-password', value: pwFor(dflt) || '' }, f);
    var rl = el('label', { 'class': 'cl-rm' }, f), rc = el('input', { type: 'checkbox' }, rl); rl.appendChild(document.createTextNode(' mémoriser le mot de passe sur cet appareil')); rl.style.display = 'none';
    sn.oninput = function(){ var v = slugify(sn.value); if (pwFor(v)) pw.value = pwFor(v); };
    var fw = el('div', { 'class': 'cl-tk' }, f);
    function fbDraw(){ fw.innerHTML = '';
      if (fbxOn()){ var s1 = el('span', null, fw); s1.textContent = '🏠 Freebox : ' + fbxU().replace(/^https:\/\//, '') + ' · ';
        var te = el('a', { href: '#' }, fw); te.textContent = 'tester'; te.onclick = function(e){ e.preventDefault(); te.textContent = '…'; fbx('/soirees').then(function(r){ te.textContent = '✓ connectée (' + ((r && r.j) || []).length + ' soirée(s))'; }, function(e2){ te.textContent = '✕ ' + e2.message; }); };
        fw.appendChild(document.createTextNode(' · ')); var rx = el('a', { href: '#' }, fw); rx.textContent = 'retirer de cet appareil'; rx.onclick = function(e){ e.preventDefault(); lsx('fbx-key', null); lsx('fbx-url', null); fbDraw(); };
        var gl = el('label', { 'class': 'cl-rm' }, fw), gc = el('input', { type: 'checkbox' }, gl); gl.appendChild(document.createTextNode(' copie de secours chiffrée sur GitHub (dépôt public)')); gc.checked = lsx('fbx-gh') === '1'; gc.onchange = function(){ lsx('fbx-gh', gc.checked ? '1' : null); };
        return; }
      el('span', null, fw).textContent = '🏠 Stockage sur ta Freebox (réservé à toi) : adresse et clé régie du serveur (voir freebox/README.md).';
      var ui = el('input', { placeholder: 'https://…freeboxos.fr', value: fbxU() }, fw), ki = el('input', { type: 'password', placeholder: 'clé régie', autocomplete: 'off' }, fw), kb = el('button', { type: 'button' }, fw); kb.textContent = 'Connecter';
      kb.onclick = function(){ var u = ui.value.trim().replace(/\/+$/, ''); if (!/^https:\/\//.test(u) && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(u)){ ui.focus(); return; } if (!ki.value.trim()){ ki.focus(); return; }
        lsx('fbx-url', u); lsx('fbx-key', ki.value.trim()); kb.textContent = '…';
        var kl = ki.value.trim().length; fbx('/soirees').then(function(){ fbDraw(); list(); }, function(e2){ lsx('fbx-key', null); kb.textContent = 'Connecter'; el('div', { style: 'color:#C62828' }, fw).textContent = '✕ ' + (e2.message === 'Failed to fetch' ? 'serveur injoignable' : e2.message + (/refusée/.test(e2.message) ? ' (' + kl + ' caractères saisis : vérifie majuscules, 0/O, l/1 ; le plus sûr est de la copier-coller)' : '')); }); }; }
    fbDraw();
    var tk = lsx('gh-token'), tkw = el('div', { 'class': 'cl-tk' }, f);
    function tkDraw(){ tkw.innerHTML = ''; if (lsx('gh-token')){ var s = el('span', null, tkw); s.textContent = '🔑 Jeton GitHub enregistré sur cet appareil · '; var x = el('a', { href: '#' }, tkw); x.textContent = 'retirer'; x.onclick = function(e){ e.preventDefault(); lsx('gh-token', null); tkDraw(); }; return; }
      tkw.innerHTML = '<span>Pour enregistrer, il faut un jeton GitHub (une fois par appareil) : <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">créer un jeton</a> → « Only select repositories » : ' + esc(GH.split('/')[1]) + ' → Permissions : <b>Contents : Read and write</b> → Generate, puis colle-le ici.</span>';
      var ti = el('input', { type: 'password', placeholder: 'github_pat_…', autocomplete: 'off' }, tkw), tb = el('button', { type: 'button' }, tkw); tb.textContent = 'Garder le jeton'; tb.onclick = function(){ if (ti.value.trim()){ lsx('gh-token', ti.value.trim()); tkDraw(); } }; }
    tkDraw();
    var row = el('div', { 'class': 'row' }, f), sv = el('button', { type: 'button', 'class': 'go' }, row); sv.textContent = '☁ Enregistrer cette soirée';
    var fs1 = el('button', { type: 'button', title: 'Télécharger la soirée dans un fichier chiffré (même mot de passe), à garder sur l\'appareil ou une clé USB' }, row); fs1.textContent = '💾 Fichier';
    var fo1 = el('button', { type: 'button', title: 'Ouvrir un fichier de soirée (.soiree.json)' }, row); fo1.textContent = '📂 Ouvrir un fichier';
    var fi1 = el('input', { type: 'file', accept: '.json,application/json', style: 'display:none' }, row); fo1.onclick = function(){ fi1.click(); }; fi1.onchange = function(){ if (fi1.files[0]){ p.remove(); fileOpen(fi1.files[0]); } fi1.value = ''; };
    var st = el('div', { 'class': 'cl-st' }, p);
    fs1.onclick = function(){ var slug = slugify(sn.value), pass = pw.value; if (!slug){ sn.focus(); return; } if (pass.length < 12){ st.textContent = 'Mot de passe : au moins 12 caractères (ou une phrase de passe).'; pw.focus(); return; } st.textContent = 'Chiffrement…'; fileSave(slug, pass, st); };
    var force = false;
    sv.onclick = function(){ var slug = slugify(sn.value), pass = pw.value; if (!slug){ sn.focus(); return; } if (pass.length < 12){ st.textContent = 'Mot de passe : au moins 12 caractères (ou une phrase de passe).'; pw.focus(); return; } if (!lsx('gh-token') && !fbxOn()){ st.textContent = 'Règle d\'abord la Freebox ou ajoute un jeton GitHub.'; return; }
      sv.disabled = true; st.textContent = 'Chiffrement et envoi…';
      cloudPut(slug, pass, force).then(function(){ force = false;
          var base = location.origin + location.pathname, u = base + '#s=' + slug;
          st.innerHTML = '✓ Enregistrée (partie ' + (PART === 'son' ? 'son' : 'lumière') + '). Lien court, le mot de passe sera demandé :';
          var li = el('input', { readonly: '', value: u, 'class': 'cl-l' }, st); li.onfocus = function(){ li.select(); };
          var r2 = el('div', { 'class': 'row' }, st), cp = el('button', { type: 'button' }, r2); cp.textContent = 'Copier'; cp.onclick = function(){ (navigator.clipboard ? navigator.clipboard.writeText(li.value) : Promise.reject()).then(function(){ cp.textContent = 'Copié ✓'; }, function(){ li.select(); }); };
          var qb = el('button', { type: 'button' }, r2); qb.textContent = '▦ QR'; qb.onclick = function(){ loadQR().then(function(){ var o = el('div', { 'class': 'qr-ov' }, document.body), bx = el('div', { 'class': 'qr-box' }, o); el('div', { 'class': 'qr-img' }, bx, qrSvg(li.value)); el('p', null, bx).textContent = slug; var c2 = el('button', { type: 'button' }, bx); c2.textContent = 'Fermer'; c2.onclick = function(){ o.remove(); }; o.onclick = function(e){ if (e.target === o) o.remove(); }; }); };
          var wk = el('label', { 'class': 'cl-rm' }, r2), wc = el('input', { type: 'checkbox' }, wk); wk.appendChild(document.createTextNode(' inclure le mot de passe dans le lien (pour une personne de confiance)'));
          wc.onchange = function(){ li.value = u + (wc.checked ? '&k=' + encodeURIComponent(pass) : ''); cp.textContent = 'Copier'; };
          list(); })
        .catch(function(e){
          if (e.message === 'changed'){ st.innerHTML = '';
            el('div', { style: 'color:#a0520a;font-weight:600' }, st).textContent = '⚠ Cette soirée a été modifiée ailleurs' + (e.at ? ' (le ' + new Date(e.at).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ')' : '') + ' depuis que tu l\'as ouverte ici. Enregistrer maintenant remplacerait ces modifications.';
            var r3 = el('div', { 'class': 'row' }, st), rl = el('button', { type: 'button', 'class': 'go' }, r3); rl.textContent = 'Recharger la version en ligne';
            rl.onclick = function(){ var pp = st.closest('.pop'); if (pp) pp.remove(); location.hash = 's=' + slug; };
            var ov = el('button', { type: 'button' }, r3); ov.textContent = 'Écraser quand même'; ov.onclick = function(){ force = true; sv.click(); };
            return; }
          st.textContent = '✕ ' + (e.message || 'Échec'); })
        .then(function(){ sv.disabled = false; }); };
    el('h3', null, p).textContent = 'Soirées enregistrées';
    var lw = el('div', { 'class': 'lib-ls' }, p);
    var FIL = SHORT;   // filtre de la liste : salle de cette page, l'autre salle, ou non classées
    function list(){ lw.textContent = '…'; var src = {};
      Promise.all([fbxOn() ? fbx('/soirees').then(function(r){ return (r && r.j) || []; }, function(){ return []; }) : [], api(GHDIR).catch(function(){ return null; })]).then(function(rs){
        (rs[0] || []).forEach(function(x){ src[x.name] = '🏠'; }); ((rs[1] || [])).filter(function(x){ return /\.json$/.test(x.name); }).forEach(function(x){ var n = x.name.replace(/\.json$/, ''); src[n] = src[n] ? '🏠 + GitHub' : 'GitHub'; });
        var fs = Object.keys(src).filter(function(n){ return /^[a-z0-9-]{1,60}$/.test(n); }).sort().reverse();
        if (!fs.length){ lw.textContent = 'Aucune pour l\'instant.'; return; }
        var M = salleMap(), todo = fs.filter(function(n){ return !M[n]; });
        draw(fs);
        // salle inconnue sur cet appareil : on lit l'étiquette du fichier (ou on déchiffre si le mot de passe est connu)
        todo.reduce(function(pr, n){ return pr.then(function(){ return getFile(n).then(function(r){ if (!r || !r.f) return; if (r.f.salle) return salleSet(n, String(r.f.salle));
          var pw = pwFor(n); if (pw) return docOpen(r.f, pw).then(function(d){ if (d && d.salle) salleSet(n, d.salle); }, function(){}); }, function(){}); }); }, Promise.resolve()).then(function(){ if (todo.length) draw(fs); });
        function draw(fs){ lw.innerHTML = ''; var M2 = salleMap(), other = SHORT === 'Jack Jack' ? 'Toï Toï' : 'Jack Jack';
          var grp = { }; grp[SHORT] = []; grp[other] = []; grp['?'] = [];
          fs.forEach(function(n){ (grp[M2[n]] || grp['?']).push(n); });
          var tabs = el('div', { 'class': 'row cl-fil', role: 'group', 'aria-label': 'Filtrer par salle' }, lw);
          [[SHORT, SHORT], ['?', 'Non classées']].forEach(function(t){ if (t[0] !== SHORT && (!grp[t[0]].length)) return; var b = el('button', { type: 'button', 'aria-pressed': FIL === t[0] ? 'true' : 'false', 'class': FIL === t[0] ? 'go' : '' }, tabs); b.textContent = t[1] + ' (' + grp[t[0]].length + ')'; b.onclick = function(){ FIL = t[0]; draw(fs); }; });
          var L = grp[FIL] || []; if (!L.length){ el('div', { style: 'padding:6px 0;color:var(--ink-light)' }, lw).textContent = FIL === '?' ? 'Aucune soirée non classée.' : 'Aucune soirée enregistrée pour ' + FIL + '.'; return; }
          L.forEach(function(sl){ var r = el('div', { 'class': 'lib-r' }, lw); el('span', { 'class': 'n' }, r).innerHTML = '<b>' + esc(sl) + '</b> <small>' + esc(src[sl] || '') + '</small>' + (sl === lsx(CSK) ? ' <i>(en cours)</i>' : '');
            var o2 = el('button', { type: 'button' }, r); o2.textContent = 'Ouvrir'; o2.onclick = function(){ location.hash = 's=' + sl; cloudOpen(); p.remove(); };
            if (FIL === SHORT){ var u2 = el('button', { type: 'button' }, r); u2.textContent = 'Reprendre ce nom'; u2.title = 'Enregistrer la soirée affichée sous ce nom'; u2.onclick = function(){ sn.value = sl; sn.oninput(); }; }
            // supprimer : Freebox (mise de côté par le serveur) et / ou copie GitHub (jeton nécessaire)
            var where = src[sl] || '', onF = /🏠/.test(where), onG = /GitHub/.test(where);
            [[onF, '🏠', 'de la Freebox'], [onG, 'GitHub', 'de GitHub']].forEach(function(w){ if (!w[0]) return; var d2 = el('button', { type: 'button', title: 'Supprimer « ' + sl + ' » ' + w[2] }, r); d2.textContent = '✕' + (onF && onG ? ' ' + w[1] : '');
              d2.onclick = function(){ if (!confirm('Supprimer la soirée « ' + sl + ' » ' + w[2] + ' ?' + (onF && onG ? '\nL\'autre copie est gardée.' : '\nC\'est la seule copie.'))) return; d2.disabled = true;
                var job = w[1] === '🏠' ? fbx('/soirees/' + sl, { method: 'DELETE' })
                  : (lsx('gh-token') ? _gfGH(sl).then(function(g){ if (!g) return; return api(GHDIR + '/' + sl + '.json', { method: 'DELETE', body: { message: 'Soirée ' + sl + ' : supprimée', sha: g.sha, branch: GHB } }); }) : Promise.reject(new Error('jeton GitHub nécessaire (plus bas)')));
                job.then(function(){ if (!(onF && onG) && lsx(CSK) === sl) lsx(CSK, null); toast('Soirée « ' + esc(sl) + ' » supprimée ' + esc(w[2]) + '.', [], 4000); list(); },
                  function(e){ d2.disabled = false; toast('✕ ' + esc(e.message || 'Suppression impossible'), [], 6000); }); }; });
            if (FIL === '?'){ var c2 = el('button', { type: 'button', title: 'Ancienne soirée sans étiquette : la ranger dans cette salle (sur cet appareil ; elle sera étiquetée au prochain enregistrement)' }, r); c2.textContent = '→ ' + SHORT; c2.onclick = function(){ salleSet(sl, SHORT); draw(fs); }; } }); } })
      .catch(function(e){ lw.textContent = 'Liste indisponible (' + (e.message || 'réseau') + ').'; }); }
    list();
    if (fbxOn() && !isGuest()) guestAdmin(p, function(){ return slugify(sn.value); }, function(){ return pw.value; });
  }
  // ── panneau régie : créer / retirer des accès invités ──
  function pagePath(pt){ return pt === PART ? location.pathname : otherPage(); }
  function hhmm(t){ return new Date(t * 1000).toLocaleString('fr-FR', { weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  function qrBox(url, cap, warn){ loadQR().then(function(){ var o = el('div', { 'class': 'qr-ov' }, document.body), bx = el('div', { 'class': 'qr-box' }, o);
      el('div', { 'class': 'qr-img' }, bx, qrSvg(url)); el('p', null, bx).textContent = cap;
      if (warn !== '') el('p', { style: 'color:#a0520a' }, bx).textContent = warn || 'Ce QR donne accès à la soirée : ne le montre qu\'à la bonne personne.';
      var cp = el('button', { type: 'button', 'class': 'go' }, bx); cp.textContent = 'Copier le lien'; cp.onclick = function(){ (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function(){ cp.textContent = 'Copié ✓'; }, function(){ prompt('Lien', url); }); };
      var cl = el('button', { type: 'button' }, bx); cl.textContent = 'Fermer'; cl.onclick = function(){ o.remove(); }; o.onclick = function(ev){ if (ev.target === o) o.remove(); }; }); }
  function guestAdmin(p, gs, gp){
    el('h3', null, p).textContent = '👥 Accès invités (temporaires)';
    var f = el('div', { 'class': 'cl-f gu-f' }, p);
    el('label', null, f).textContent = 'Nom de l\'invité (il le verra)'; var nm = el('input', { placeholder: 'Ingé son du groupe, plateau…', maxlength: '60' }, f);
    var row = el('div', { 'class': 'gu-r' }, f);
    function sel(lbl, opts, v){ var w = el('label', null, row); w.appendChild(document.createTextNode(lbl + ' ')); var x = el('select', null, w); opts.forEach(function(o){ el('option', { value: o[0] }, x).textContent = o[1]; }); x.value = v; return x; }
    var RT = [['w', 'modifier'], ['r', 'lire'], ['-', 'aucun']];
    var du = sel('Durée', [['6', '6 h'], ['14', 'ce soir (14 h)'], ['24', '24 h'], ['72', '3 jours'], ['168', '7 jours']], '14');
    var rl = sel('Lumière', RT, PART === 'lum' ? 'w' : 'r'), rs = sel('Son', RT, PART === 'son' ? 'w' : (otherPage() ? 'r' : '-'));
    var kl = el('label', { 'class': 'cl-rm' }, f), kc = el('input', { type: 'checkbox' }, kl); kc.checked = true; kl.appendChild(document.createTextNode(' mettre le mot de passe de la soirée dans le QR (sinon l\'invité devra le taper)'));
    var go = el('button', { type: 'button', 'class': 'go' }, f); go.textContent = '➕ Créer l\'accès et son QR code';
    var out = el('div', { 'class': 'cl-st' }, f), lw = el('div', { 'class': 'lib-ls gu-ls' }, p);
    go.onclick = function(){ var slug = gs(), pass = gp();
      if (!slug){ out.textContent = 'Indique d\'abord le nom de la soirée (en haut).'; return; }
      if (kc.checked && pass.length < 12){ out.textContent = 'Tape le mot de passe de la soirée en haut (ou décoche la case).'; return; }
      if (rl.value === '-' && rs.value === '-'){ out.textContent = 'Donne au moins un droit (lumière ou son).'; return; }
      var page = pagePath(rl.value !== '-' ? 'lum' : 'son'); if (!page){ out.textContent = 'Pas de page son pour cette salle.'; return; }
      go.disabled = true; out.textContent = 'Création…';
      fbx('/users', { method: 'POST', body: { name: nm.value.trim() || 'Invité', hours: +du.value, soirees: [slug], lum: rl.value, son: rs.value } })
        .then(function(r){ var g = r.j; var url = location.origin + page + '#s=' + slug + (kc.checked ? '&k=' + encodeURIComponent(pass) : '') + '&u=' + g.token + '&fx=' + encodeURIComponent(fbxU());
          out.textContent = '✓ Accès créé pour « ' + g.name + ' », jusqu\'à ' + hhmm(g.exp) + '.'; nm.value = ''; qrBox(url, g.name + ' · ' + slug + ' · jusqu\'à ' + hhmm(g.exp)); ls(); })
        .catch(function(e){ out.textContent = '✕ ' + (e.message === 'route inconnue' ? 'mets à jour le serveur de la Freebox (accès invités)' : e.message); })
        .then(function(){ go.disabled = false; }); };
    var RN = { w: 'modif', r: 'lecture', '-': '—' };
    function ls(){ lw.textContent = '…'; fbx('/users').then(function(r){ var L = (r && r.j) || []; lw.innerHTML = ''; if (!L.length){ lw.textContent = 'Aucun invité actif.'; return; }
        L.forEach(function(g){ var it = el('div', { 'class': 'lib-it gu-it' }, lw); el('b', null, it).textContent = g.name;
          el('span', null, it).textContent = (g.soirees || []).join(', ').replace('*', 'toutes') + ' · lumière ' + RN[g.lum] + ' · son ' + RN[g.son] + ' · jusqu\'à ' + hhmm(g.exp);
          var x = el('button', { type: 'button' }, it); x.textContent = 'Retirer'; x.onclick = function(){ x.disabled = true; fbx('/users/' + g.id, { method: 'DELETE' }).then(ls, function(e){ x.disabled = false; out.textContent = '✕ ' + e.message; }); }; }); },
      function(e){ lw.textContent = /route inconnue|réservé|404/.test(e.message) ? 'Accès invités : mets à jour le serveur de la Freebox (voir freebox/README.md).' : 'Liste indisponible (' + e.message + ').'; }); }
    ls(); }
  var _sr5 = soRender; soRender = function(){ _sr5(); var b = el('button', { type: 'button', title: 'Enregistrer / ouvrir des soirées (chiffrées par mot de passe) — Ctrl+F : enregistrer la soirée ouverte' }, null); b.textContent = '☁'; b.onclick = cloudPanel;
    var lib = Array.prototype.find.call(soBar.querySelectorAll('button'), function(x){ return x.textContent === '📚'; }); soBar.insertBefore(b, lib ? lib.nextSibling : null); };
  soRender();
  el('style', null, document.head).textContent = '.cl-f{display:grid;gap:4px;max-width:560px}.cl-f label{font:11px var(--fn,monospace);color:var(--ink-mid);margin-top:4px}.cl-f input{font:13px var(--fn,monospace);padding:7px;border:1px solid var(--rule);border-radius:3px}'
    + '.cl-rm{display:flex;gap:6px;align-items:center;font:12px var(--fn,monospace);color:var(--ink-mid)}.cl-tk{font:11px var(--fn,monospace);color:var(--ink-mid);display:grid;gap:4px;margin-top:6px;padding:6px;border:1px dashed var(--rule)}'
    + '.cl-st{font:12px var(--fn,monospace);margin:8px 0;display:grid;gap:6px}.cl-l{font:12px var(--fn,monospace);padding:6px;width:100%}'
    + '.cl-ov{position:fixed;inset:0;z-index:10002;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:12px}.cl-box{background:var(--paper,#fff);padding:16px;border-radius:8px;display:grid;gap:10px;min-width:280px;font:13px var(--fn,monospace)}.cl-box input[type=password]{font:15px var(--fn,monospace);padding:9px}.cl-box .row{display:flex;gap:8px}.cl-box button{padding:8px 14px;border:1px solid var(--ink);background:var(--paper);border-radius:4px;cursor:pointer}.cl-box button.go{background:var(--ink);color:var(--paper)}';
  cloudOpen(); window.addEventListener('hashchange', function(){ if (/[#&]s=/.test(location.hash)) cloudOpen(); });
  window.CLOUD = { seal: seal, open: open1, slugify: slugify };

  // page son : accès à la setlist (vue son : notes et événements propres au son)
  if (window.PAGE_MODE === 'son'){ var _sr7 = soRender; soRender = function(){ _sr7(); var a = el('a', { 'class': 'so-sl', href: BASE + 'setlist.html?k=' + encodeURIComponent(PL.KEY.replace('son-plateau', 'implantation-sol')) + '&v=son', title: 'Setlist du groupe, vue son : notes, effets, mutes, playback, événements minutés' }, soBar); a.textContent = '🎚 Setlist'; }; soRender();
    el('style', null, document.head).textContent = '.so-sl{font:12px var(--fn,monospace);padding:5px 10px;border:1px solid #00695C;color:#00695C;border-radius:3px;text-decoration:none}'; }
  /* ════════ 18. PRÉPARER POUR CE SOIR (HORS LIGNE) ════════ */
  var OFF_FILES = ['', 'index.html', 'extras.js', 'fond.js', 'ruban.js', 'custom.js', 'outils.js', 'vues.js', 'patch.js', 'exports.js', 'mire.js', 'tour.js', 'demo.js', 'ui.js', 'ui.css', 'qr.js', 'config.js', 'favicon.svg', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
  function offPrep(){
    var old = $('.off-pan'); if (old){ old.remove(); return; }
    var p = el('div', { 'class': 'off-pan lib-pan' }), bar = $('#soiree'); bar.parentNode.insertBefore(p, bar.nextSibling);
    el('b', null, el('div', { 'class': 'row' }, p)).textContent = '📴 Préparer pour ce soir (sans réseau)';
    var ul = el('ul', { 'class': 'off-l' }, p);
    function line(ok, txt){ var li = el('li', { 'class': ok === null ? 'wait' : ok ? 'ok' : 'ko' }, ul); li.textContent = (ok === null ? '… ' : ok ? '✓ ' : '✕ ') + txt; return li; }
    function set(li, ok, txt){ li.className = ok ? 'ok' : 'ko'; li.textContent = (ok ? '✓ ' : '✕ ') + txt; }
    if (!('serviceWorker' in navigator) || !window.caches){ line(false, 'Ce navigateur ne sait pas garder le site hors ligne.'); return; }
    var l1 = line(null, 'Site installé sur cet appareil'), l2 = line(null, 'Pages et scripts gardés'), l3 = line(null, 'Stockage protégé'), l4 = line(null, 'Données de la soirée');
    var to = new Promise(function(res){ setTimeout(function(){ res(null); }, 6000); });
    Promise.race([navigator.serviceWorker.ready, to]).then(function(reg){ set(l1, !!reg, reg ? 'Site installé sur cet appareil (service worker actif)' : 'Service worker pas encore actif : recharge la page une fois en ligne, puis relance.');
      if (!reg) return;
      var here = location.pathname.replace(/^.*?\/(toitoi\/)?([^\/]*)$/, '$1$2'), urls = OFF_FILES.concat([here]).map(function(u){ return BASE + u; });
      // passer chaque fichier par le service worker (il le range en cache), puis vérifier dans le cache
      return Promise.all(urls.map(function(u){ return fetch(u, { cache: 'reload' }).catch(function(){}); }))
        .then(function(){ return fetch('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Playfair+Display:ital,wght@0,700;1,400&family=DM+Sans:wght@400;500&display=swap').catch(function(){}); })
        .then(function(){ return Promise.all(urls.map(function(u){ return caches.match(u, { ignoreSearch: true }).then(function(m){ return !!m; }); })); })
        .then(function(oks){ var miss = urls.filter(function(u, i){ return !oks[i]; }); set(l2, !miss.length, miss.length ? miss.length + ' fichier(s) manquant(s) : ' + miss.map(function(u){ return u.replace(BASE, ''); }).join(', ') : urls.length + ' fichiers gardés (plans, son, setlist, formulaire, QR)'); }); })
    .then(function(){ return navigator.storage && navigator.storage.persist ? navigator.storage.persist() : false; })
    .then(function(pers){ set(l3, !!pers, pers ? 'Stockage protégé : le navigateur ne videra pas les données' : 'Stockage non garanti : installe le site sur l\'écran d\'accueil (Partager → Sur l\'écran d\'accueil) pour le protéger'); })
    .then(function(){ var so = soLoad(), R2 = window.ROUTE ? ROUTE.get() : null, info = [];
      if (so) info.push(so.groups.length + ' groupe' + (so.groups.length > 1 ? 's' : '')); else info.push('groupe en cours');
      if (window.PAGE_MODE !== 'son'){ var n = 0; (so ? so.groups : []).forEach(function(g, i){ var lt = i === so.cur && window.LIGHT ? LIGHT.get() : g.lt; if (lt && lt.sl && lt.sl.length) n++; }); info.push(n + ' setlist' + (n > 1 ? 's' : '')); }
      if (R2 && R2.d) info.push('feuille de route du ' + R2.d.split('-').reverse().join('/'));
      set(l4, true, 'Données sur l\'appareil : ' + info.join(' · '));
      el('p', { 'class': 'off-t' }, p).innerHTML = 'Pour vérifier : passe en <b>mode avion</b>, puis recharge cette page et ouvre le mode concert. Les liens ☁ et la synchro entre appareils ont besoin du réseau ; tout le reste marche sans.'; })
    .catch(function(e){ line(false, 'Erreur : ' + (e && e.message || e)); });
  }
  var _sr6 = soRender; soRender = function(){ _sr6(); var b = el('button', { type: 'button', title: 'Préparer pour ce soir : garder le site et la soirée sur cet appareil, sans réseau' }, null); b.textContent = '📴'; b.onclick = offPrep;
    var cl = Array.prototype.find.call(soBar.querySelectorAll('button'), function(x){ return x.textContent === '☁'; }); soBar.insertBefore(b, cl ? cl.nextSibling : null); };
  soRender();
  el('style', null, document.head).textContent = '.off-l{list-style:none;margin:6px 0;padding:0;font:12px var(--fn,monospace)}.off-l li{padding:3px 0}.off-l li.ok{color:#1A6B1A}.off-l li.ko{color:#A12A1F}.off-l li.wait{color:var(--ink-light)}.off-t{font:12px var(--fn,monospace);color:var(--ink-mid);margin:6px 0 0}';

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
  function qrSafe(d, pdf){ if (!pdf) return d; if (d.rt){ d.rt = JSON.parse(JSON.stringify(d.rt)); var pub = {}; (RDEF.c || []).forEach(function(r){ String(r[2] || '').split('·').forEach(function(x){ x = x.trim().toLowerCase(); if (x) pub[x] = 1; }); });   // contacts publics de la salle (site, annuaires) : on les garde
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

  /* ════════ 24. NOUVELLE SOIRÉE VIERGE ════════ */
  if (typeof soRender === 'function' && typeof PL !== 'undefined'){
    var NBK = PL.KEY + '-avant-nouvelle';
    function soNew(){ var o = soLoad(), nm = o ? o.groups.map(function(g){ return g.name; }).join(', ') : (($('#plGroup') || {}).value || 'le plan actuel');
      if (!confirm('Nouvelle soirée vierge ?\n\nLa soirée actuelle (' + nm + ') est mise de côté sur cet appareil : un bouton permet de la retrouver. Ta sauvegarde ☁ en ligne n\'est pas touchée.')) return;
      try { if (o) soSync(o); } catch(e){}
      var bk = {}; [SOK, PL.KEY, CSK].forEach(function(k){ try { bk[k] = localStorage.getItem(k); } catch(e){} });
      if (window.SON){ bk.son = JSON.stringify(SON.get()); SON.put(null); }
      try { localStorage.setItem(NBK, JSON.stringify(bk)); } catch(e){}
      [SOK, PL.KEY, CSK].forEach(function(k){ try { localStorage.removeItem(k); } catch(e){} });
      try { sessionStorage.setItem('so-new', '1'); sessionStorage.removeItem('so-open'); } catch(e){}
      location.replace(location.pathname + location.search); }
    function soBack(){ var bk = null; try { bk = JSON.parse(localStorage.getItem(NBK) || 'null'); } catch(e){} if (!bk) return;
      Object.keys(bk).forEach(function(k){ if (k === 'son'){ if (window.SON) SON.put(JSON.parse(bk.son || 'null')); return; } try { if (bk[k] == null) localStorage.removeItem(k); else localStorage.setItem(k, bk[k]); } catch(e){} });
      try { localStorage.removeItem(NBK); sessionStorage.setItem('so-open', '1'); } catch(e){} location.replace(location.pathname + location.search); }
    var _srN = soRender; soRender = function(){ _srN(); var b = el('button', { type: 'button', title: 'Repartir d\'une soirée vierge (la soirée actuelle est mise de côté)' }, null); b.textContent = '🆕 Nouvelle';
      b.onclick = soNew; var ref = Array.prototype.find.call(soBar.querySelectorAll('button'), function(x){ return /Dupliquer/.test(x.textContent); }); soBar.insertBefore(b, ref ? ref.nextSibling : null); };
    soRender();
    (function(){ var f = null; try { f = sessionStorage.getItem('so-new'); sessionStorage.removeItem('so-new'); } catch(e){} if (!f) return;
      setTimeout(function(){ toast('🆕 Soirée vierge : renomme le groupe, ajoute les autres avec « + Groupe ». « ☁ » l\'enregistrera sous un nouveau nom.', [{ t: 'Retrouver l\'ancienne', f: soBack }], 12000); }, 300); })();
  }

  /* ════════ 21. CHANGEMENT DE GROUPE FLUIDE (sans rechargement) ════════ */
  window.SO_SOFT = function(){
    var y = window.scrollY; PL.sel = -1; PL.msel = []; plLoad();
    show('sol'); if (!PL.on) plSet(true, true); soRender(); plDraw();
    if (typeof INS !== 'undefined'){ INS.for = -1; plInspector(); }
    window.scrollTo(0, y); document.dispatchEvent(new CustomEvent('so-switch'));
  };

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
    // Freebox joignable ? (null = pas configurée sur cet appareil)
    fbxPing: function(){ if (!fbxOn()) return Promise.resolve(null); var ac = window.AbortController ? new AbortController() : null, t = setTimeout(function(){ if (ac) ac.abort(); }, 5000);
      return fetch(fbxU() + '/soirees', { headers: { Authorization: 'Bearer ' + lsx('fbx-key') }, cache: 'no-store', signal: ac ? ac.signal : undefined }).then(function(r){ clearTimeout(t); return r.ok; }, function(){ clearTimeout(t); return false; }); },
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

  /* ════════ 26. GRILL EN FANTÔME SUR LE PLAN SOL (option) ════════ */
  if (typeof svgs !== 'undefined' && svgs.sol && typeof F !== 'undefined' && typeof sym === 'function'){
    var GG = (function(){ try { return localStorage.getItem('grill-ghost') === '1'; } catch(e){ return false; } })();
    function grillGhost(){ var old = svgs.sol.querySelector('#grill-ghost'); if (old) old.remove(); if (!GG) return;
      var gg = e('g', { id: 'grill-ghost', 'pointer-events': 'none', opacity: '.35' }); svgs.sol.insertBefore(gg, svgs.sol.firstChild.nextSibling);
      /* la structure du grill (truss, perches, emprise), pas les projecteurs : tout ce qui précède la couche des projos dans le plan grill */
      var src = svgs.grill; if (!src) return;
      for (var n = src.firstElementChild; n; n = n.nextElementSibling){ var cl = n.getAttribute('class') || '';
        if (/focus-layer|fixture-group/.test(cl)) break; if (!/^(line|rect|path|circle|ellipse|polyline|polygon)$/i.test(n.tagName)) continue;
        var c = n.cloneNode(true); c.removeAttribute('id'); gg.appendChild(c); } }
    // matériel fixe de la salle : 2 subs d&b 27S-SUB (15" cardio) en avant-scène jardin et cour (Toï Toï)
    function salleFixe(){ var old = svgs.sol.querySelector('#salle-fixe'); if (old) old.remove(); if (SHORT !== 'Toï Toï') return;
      var sg = e('g', { id: 'salle-fixe', 'pointer-events': 'none' }); svgs.sol.appendChild(sg);
      [[400, 'jardin'], [1124, 'cour']].forEach(function(q){ var x = q[0], w = 60, d = 64, y = 490;   // dans les débords, contre le bord de la découpe, juste devant le bord de scène
        e('rect', { x: x - w / 2, y: y, width: w, height: d, rx: 3, fill: '#2B2B2B', stroke: '#111', 'stroke-width': 1 }, sg);
        e('circle', { cx: x, cy: y + d / 2 + 4, r: 19, fill: 'none', stroke: '#777', 'stroke-width': 1 }, sg);
        txt(sg, x, y + 12, 'SUB', { fs: 9, fill: '#EEE', fw: 600 }); txt(sg, x, y + d + 12, '27S-SUB ' + q[1], { fs: 8, fill: '#555' }); }); }
    var _pdG = plDraw; plDraw = function(){ _pdG.apply(this, arguments); grillGhost(); salleFixe(); };
    if (!VISITOR()){ var _srGG = soRender; soRender = function(){ _srGG(); var l = el('label', { 'class': 'gg-tg', title: 'Projecteurs du grill en transparence sur le plan sol' }, soBar), c = el('input', { type: 'checkbox' }, l); c.checked = GG;
      l.appendChild(document.createTextNode(' grill en fantôme')); c.onchange = function(){ GG = c.checked; try { localStorage.setItem('grill-ghost', GG ? '1' : '0'); } catch(er){} grillGhost(); }; if (window.UI_FRISE) UI_FRISE(); };
    soRender(); }
    grillGhost(); salleFixe();
  }

  /* ════════ 27. SOIRÉE EN DIRECT : enregistrement automatique sur la Freebox + modifications des autres appareils ════════
     Actif quand une soirée ☁ est ouverte dans l'onglet (nom + mot de passe connus) et que la Freebox est réglée.
     Chaque modif est enregistrée ~2 s après ; les versions des autres arrivent par attente longue (/wait).
     Fusion à trois voies (dernière version commune / ici / en ligne) : par projecteur (uid), par groupe, par champ ;
     seul un même élément modifié des deux côtés garde la modif la plus récente. Le groupe affiché reste propre à chaque appareil. */
  (function(){
    if (!window.PL || !PL.KEY || (window.RO_MODE && !window.GUEST_RO)) return;
    try { if (sessionStorage.getItem('demo-mode') === '1') return; } catch(e){}
    var LV = { slug: null, pass: null, last: null, etag: '', dirtyAt: 0, saving: false, err: '', at: 0, ro: false, name: '', on: false, wait: true, pend: null };
    var EQ = function(a, b){ return JSON.stringify(a) === JSON.stringify(b); };
    function isO(v){ return v !== null && typeof v === 'object' && !Array.isArray(v); }
    function idKey(arrs){ var ks = ['uid', 'id', 'name'];
      for (var i = 0; i < ks.length; i++){ var k = ks[i], ok = arrs.every(function(a){ var seen = {}; return a.every(function(x){ if (!isO(x) || typeof x[k] !== 'string' || !x[k] || seen[x[k]]) return false; seen[x[k]] = 1; return true; }); }); if (ok) return k; }
      return null; }
    function m3(b, l, r){
      if (EQ(l, r)) return l; if (EQ(b, l)) return r; if (EQ(b, r)) return l;
      if (isO(l) && isO(r)){ var o = {}, bb = isO(b) ? b : {}, ks = {}; Object.keys(l).concat(Object.keys(r)).forEach(function(k){ ks[k] = 1; });
        Object.keys(ks).forEach(function(k){ var v = m3(bb[k], l[k], r[k]); if (v !== undefined) o[k] = v; }); return o; }
      if (Array.isArray(l) && Array.isArray(r)){ var B = Array.isArray(b) ? b : [], key = idKey([B, l, r]);
        if (key){ var mb = {}, mr = {}, out = [], done = {}; B.forEach(function(x){ mb[x[key]] = x; }); r.forEach(function(x){ mr[x[key]] = x; });
          l.forEach(function(x){ var id = x[key]; done[id] = 1; var v = m3(mb[id], x, mr[id]); if (v !== undefined) out.push(v); });
          r.forEach(function(x, i){ var id = x[key]; if (done[id]) return; var v = m3(mb[id], undefined, x); if (v === undefined) return;
            var prev = i > 0 ? r[i - 1][key] : null, at = -1; out.forEach(function(y, j){ if (y[key] === prev) at = j; }); if (at >= 0) out.splice(at + 1, 0, v); else if (i === 0) out.unshift(v); else out.push(v); });
          return out; }
        if (l.length === r.length && r.length === B.length) return l.map(function(x, i){ return m3(B[i], x, r[i]); }); }
      return l;   // même élément changé des deux côtés : la modif d'ici (la plus récente) gagne
    }
    function merge(base, loc, rem){ if (!base) return loc; var m = m3(base, loc, rem);
      if (m && m.so && loc && loc.so && m.so.groups){ m.so.cur = Math.min(m.so.groups.length - 1, Math.max(0, loc.so.cur || 0)); }   // groupe affiché : celui d'ici
      return m; }
    function local(){ try { return JSON.parse(JSON.stringify(packShare(shareData()))); } catch(e){ return null; } }
    function bk(){ return 'live-base:' + LV.slug + ':' + PART; }
    function base(){ try { return JSON.parse(lsx(bk()) || 'null'); } catch(e){ return null; } }
    function setBase(v){ try { localStorage.setItem(bk(), JSON.stringify(v)); } catch(e){} }
    // occupé : on applique les modifs reçues seulement quand personne ne tape / ne déplace / n'a un panneau ouvert
    var lastIn = 0, down = false;
    ['pointerdown', 'keydown', 'wheel'].forEach(function(t){ document.addEventListener(t, function(){ lastIn = Date.now(); if (t === 'pointerdown') down = true; }, true); });
    document.addEventListener('pointerup', function(){ down = false; lastIn = Date.now(); }, true);
    function busy(){ var a = document.activeElement; return down || Date.now() - lastIn < 1500 || (a && (/INPUT|SELECT|TEXTAREA/.test(a.tagName) || a.isContentEditable) && a.type !== 'checkbox') || !!$('.cl-ov,.qr-ov,.sh-modal,.sh-bd,.x-banner'); }
    // b / r : versions de référence ; la fusion est refaite au moment d'appliquer, avec ce qui a pu être modifié ici entre-temps
    function applyRemote(b, r, who){ LV.pend = { b: b, r: r, who: who }; st(); tryApply(); }
    function tryApply(){ if (!LV.pend) return; if (busy()){ clearTimeout(tryApply.t); tryApply.t = setTimeout(tryApply, 700); return; }
      var p = LV.pend, loc = local(); LV.pend = null; var m = merge(p.b, loc, p.r); p.dirty = !EQ(m, p.r) && !LV.ro; if (EQ(m, loc)){ if (p.dirty) LV.dirtyAt = Date.now(); st(); return; }
      var d = unpackShare(JSON.parse(JSON.stringify(m))); if (!d || !d.i) return;
      try { applyShare(d, false); sessionStorage.setItem('live-msg', JSON.stringify({ who: p.who || '', y: scrollY })); if (p.dirty) sessionStorage.setItem('live-dirty', LV.slug); } catch(e){ return; }
      location.reload(); }
    (function(){ var o = null; try { o = JSON.parse(sessionStorage.getItem('live-msg') || 'null'); sessionStorage.removeItem('live-msg'); } catch(e){} if (!o) return;
      setTimeout(function(){ if (o.y) scrollTo(0, o.y); }, 60); toast('🔄 Soirée mise à jour' + (o.who ? ' par ' + esc(o.who) : '') + ' (modifs fusionnées avec les tiennes).', [], 3500); })();
    // indicateur dans la barre de soirée
    function st(){ var e = document.getElementById('liveSt'); if (!e) return; var t, c;
      if (!LV.on){ var sg = lsx(CSK), why = !sg ? '' : VISITOR() ? 'accès régie à donner' : !fbxOn() ? 'clé Freebox à saisir sur cet appareil' : !pwFor(sg) ? 'mot de passe de la soirée à redonner' : '';
        // une soirée ☁ est ouverte mais cet appareil n'est pas en direct : on le dit, et un clic ouvre ☁ Soirées pour régler ça
        if (!why || window.GUEST_PENDING){ e.hidden = true; return; } e.hidden = false; e.textContent = '○ pas en direct'; e.className = 'live-st ko'; e.style.cursor = 'pointer';
        e.title = 'Cet appareil ne partage pas « ' + sg + ' » en direct : ' + why + '. Clique pour ouvrir ☁ Soirées.'; e.onclick = function(){ if (VISITOR() && window.REGIE_ASK) REGIE_ASK('Accès régie pour la soirée en direct.'); else if (!$('.cl-pan:not(.fx-pan)')) cloudPanel(); }; return; }
      e.hidden = false; e.style.cursor = ''; e.onclick = null;
      if (LV.err){ t = '⚠ hors ligne'; c = 'ko'; } else if (LV.saving || LV.dirtyAt){ t = '● enregistrement…'; c = 'busy'; } else if (LV.pend){ t = '● mise à jour…'; c = 'busy'; } else { t = '● en direct'; c = 'ok'; }
      if (LV.ro) t += ' · lecture'; e.textContent = t; e.className = 'live-st ' + c;
      e.title = 'Soirée « ' + LV.slug + ' » en direct sur la Freebox' + (LV.ro ? ' (lecture seule pour toi)' : ' : chaque modif est enregistrée toute seule et partagée avec les autres appareils') + (LV.at ? '\nDernier enregistrement : ' + new Date(LV.at).toLocaleTimeString('fr-FR') : '') + (LV.err ? '\n' + LV.err : ''); }
    var _sr = soRender; soRender = function(){ _sr(); var bar = $('#soiree'); if (!bar || document.getElementById('liveSt')) return st(); var e = el('span', { id: 'liveSt', 'class': 'live-st', role: 'status' }, bar); e.hidden = true; st(); };
    // enregistrement (avec fusion si quelqu'un a enregistré entre-temps)
    function save(tries){ if (LV.ro || LV.saving) return; LV.saving = true; LV.dirtyAt = 0; st(); var loc = local(), x0 = null, merged = null;
      var r0 = null, pb = null;
      getFile(LV.slug).then(function(r){ if (!r) throw new Error('soirée introuvable sur la Freebox'); r0 = r; return docOpen(r.f, LV.pass); })
        .then(function(d){ var mine = lsx('cloud-st:' + LV.slug + ':' + PART), theirs = d.stamp && d.stamp[PART], rem = d.parts && d.parts[PART];
          merged = theirs && theirs !== mine && rem ? merge(base(), loc, rem) : loc; pb = d.by && d.by[PART];
          return docWrite(LV.slug, r0, d, LV.pass, merged, LV.name || 'Régie', theirs, 'Soirée ' + LV.slug + ' (auto)'); })
        .then(function(w){ lsx('cloud-st:' + LV.slug + ':' + PART, w.st); setBase(merged); LV.etag = (w && w.etag) || LV.etag; LV.at = Date.now(); LV.err = ''; LV.saving = false;
          if (!EQ(merged, loc)) applyRemote(loc, merged, pb); else LV.last = JSON.stringify(loc); st(); })
        .catch(function(e){ LV.saving = false; var m = String(e && e.message || e);
          if (/conflit/.test(m) && (tries || 0) < 3) return setTimeout(function(){ save((tries || 0) + 1); }, 300 + Math.random() * 500);
          if (/expir/.test(m)) LV.on = false; LV.err = m; LV.dirtyAt = Date.now(); st(); }); }
    // modifs des autres
    function pull(){ return getFile(LV.slug).then(function(r){ if (!r) return; LV.etag = String(r.sha || '').replace(/^fbx:/, '');
        return docOpen(r.f, LV.pass).then(function(d){ var mine = lsx('cloud-st:' + LV.slug + ':' + PART), theirs = d.stamp && d.stamp[PART], rem = d.parts && d.parts[PART];
          LV.err = ''; if (!theirs || theirs === mine || !rem) return st();
          locPut(LV.slug, r.f); var loc = local(), m = merge(base(), loc, rem);
          var b0 = base(); lsx('cloud-st:' + LV.slug + ':' + PART, theirs); setBase(rem); if (!EQ(m, loc)) applyRemote(b0, rem, d.by && d.by[PART]); else if (!EQ(m, rem) && !LV.ro) LV.dirtyAt = Date.now(); st(); }); }); }
    function loop(){ if (!LV.on) return; var u = fbxU() + '/soirees/' + LV.slug + '/wait?e=' + encodeURIComponent(LV.etag.replace(/"/g, ''));
      (LV.wait ? fetch(u, { headers: { Authorization: 'Bearer ' + lsx('fbx-key') }, cache: 'no-store' }).then(function(r){ if (r.status === 404){ LV.wait = false; return { changed: true }; } if (!r.ok) throw new Error('Freebox : ' + r.status); return r.json(); })
        : new Promise(function(ok){ setTimeout(function(){ ok({ changed: true }); }, 12000); }))   // ancien serveur sans /wait : simple vérification régulière
        .then(function(j){ return j && j.changed ? pull() : null; })
        .then(function(){ setTimeout(loop, 150); }, function(e){ LV.err = String(e.message || e); st(); setTimeout(loop, 5000); }); }
    // détection des modifs d'ici
    function tick(){ if (!LV.on || LV.ro || LV.pend) return; var c = JSON.stringify(local());
      if (LV.last === null){ LV.last = c; return; }
      if (c !== LV.last){ LV.last = c; LV.dirtyAt = Date.now(); st(); }
      else if (LV.dirtyAt && !LV.saving && Date.now() - LV.dirtyAt > 1800) save(); }
    function start(){ if (LV.on) return; var slug = lsx(CSK), pass = slug && pwFor(slug); if (!slug || !pass || !fbxOn() || VISITOR() || window.GUEST_PENDING) return;
      LV.slug = slug; LV.pass = pass; LV.on = true; if (!base()) setBase(local());
      try { if (sessionStorage.getItem('live-dirty') === slug){ sessionStorage.removeItem('live-dirty'); LV.dirtyAt = Date.now(); } } catch(e){}   // fusion appliquée ici, pas encore envoyée
      var g = null; try { g = JSON.parse(lsx('fbx-me') || 'null'); } catch(e){}
      if (g && g.role === 'guest'){ LV.name = g.name || 'Invité'; LV.ro = g[PART] !== 'w'; } else LV.name = 'Régie';
      LV.last = JSON.stringify(local()); if (!document.getElementById('liveSt')) try { soRender(); } catch(e){} st(); setInterval(tick, 1000); getFile(slug).then(function(r){ LV.etag = r ? String(r.sha || '').replace(/^fbx:/, '') : ''; }, function(){}).then(function(){ pull().catch(function(){}).then(loop); }); }
    window.LIVE = { start: start, m3: merge, state: function(){ var o = {}; for (var k in LV) if (k !== 'pass') o[k] = LV[k]; return o; }, dbg: function(){ return { base: base(), local: local() }; }, peek: function(){ return getFile(LV.slug).then(function(r){ return docOpen(r.f, LV.pass); }).then(function(d){ return { theirs: d.stamp && d.stamp[PART], mine: lsx('cloud-st:' + LV.slug + ':' + PART), rem: d.parts[PART], by: d.by }; }); }, save: function(){ LV.dirtyAt = Date.now() - 5000; tick(); } };
    setTimeout(start, 50);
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
  /* ════════ 30. LIEN « FEUILLE DE ROUTE » POUR LES GROUPES, CHECKLIST MONTAGE / DÉMONTAGE, CARNET DE PANNES ════════ */
  (function(){
    if (!$('#route')) return;
    function ns(t, a, p){ var n = document.createElementNS('http://www.w3.org/2000/svg', t); for (var k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; }
    el('style', null, document.head).textContent = [
      '.rt .fr-lk{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.rt .fr-lk label{display:flex;gap:4px;align-items:center;font:11px var(--fn,monospace)}.rt .fr-lk input{width:auto}',
      '.rt .ck{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:4px 18px}.rt .ck h4{margin:4px 0;font:600 11px var(--fn,monospace)}.rt .ck label{display:flex;gap:8px;align-items:flex-start;padding:5px 2px;border-bottom:1px dotted var(--rule);cursor:pointer;font:12px var(--fb,system-ui)}.rt .ck label input{width:auto;margin-top:2px;flex:0 0 auto;transform:scale(1.25)}.rt .ck label.on span{text-decoration:line-through;opacity:.55}.rt .ck .ed{display:flex;gap:4px;margin:2px 0}.rt .ck .ed input{border:1px solid var(--rule)}',
      '.pn-box{margin:8px 0;padding:8px;border:1px solid var(--rule,#ccc);border-radius:4px;font:12px var(--fb,system-ui)}.pn-box b{display:block;font:600 11px var(--fn,monospace);letter-spacing:.06em;text-transform:uppercase;margin-bottom:4px}.pn-box.on{border-color:#C62828;background:rgba(198,40,40,.07)}.pn-box .pn-t{color:#C62828;font-weight:600}.pn-box .row{display:flex;gap:6px;margin-top:4px}.pn-box input{flex:1;min-width:0;font:12px var(--fb,system-ui);padding:5px;border:1px solid var(--rule,#ccc)}.pn-box button{font:12px var(--fb,system-ui);padding:5px 9px;cursor:pointer}',
      '.rt .pn-l td{color:#C62828}.pn-b{pointer-events:none}',
      '.rt-sm{display:flex;flex-wrap:wrap;gap:4px;margin:2px 0 8px}.rt-sm a{font:11px var(--fn,monospace);padding:4px 9px;border:1px solid var(--rule);border-radius:999px;color:var(--ink-mid);text-decoration:none;background:var(--paper)}.rt-sm a:hover{color:var(--ink);border-color:var(--ink)}.rt h3{scroll-margin-top:12px}'
    ].join('\n');

    /* ── carnet de pannes (par salle, gardé sur l'appareil, suit la soirée en direct via l'historique Oops) ── */
    /* Synchro entre appareils : les pannes voyagent dans la feuille de route de la soirée ouverte (R.pn), qui part sur la Freebox
       avec la soirée en direct. Une panne réparée devient une « pierre tombale » datée, pour ne pas revenir par un autre appareil. */
    var PNK = 'pannes:' + SHORT;
    function pnRaw(){ try { return JSON.parse(localStorage.getItem(PNK) || '{}') || {}; } catch(e){ return {}; } }
    function pnAll(){ var o = pnRaw(), r = {}; Object.keys(o).forEach(function(k){ if (o[k] && !o[k].x && o[k].t) r[k] = o[k]; }); return r; }
    function pnMerge(a, b){ var o = {}, lim = Date.now() - 60 * 864e5; [a || {}, b || {}].forEach(function(m){ Object.keys(m).forEach(function(k){ var v = m[k]; if (!v || typeof v !== 'object') return;
        var u = +v.u || +v.d || 0; if (v.x && u < lim) return; if (!o[k] || u > (+o[k].u || +o[k].d || 0)) o[k] = { t: String(v.t || '').slice(0, 160), d: +v.d || u, n: String(v.n || '').slice(0, 160), u: u, x: v.x ? 1 : undefined }; }); });
      Object.keys(o).forEach(function(k){ if (!o[k].x) delete o[k].x; }); return o; }
    function pnSync(){ if (!window.ROUTE) return; var R = ROUTE.get(), loc = pnRaw(), m = pnMerge(loc, R.pn), J1 = JSON.stringify(m);
      if (J1 !== JSON.stringify(loc)){ try { localStorage.setItem(PNK, J1); } catch(e){} pnDraw(); }
      if (J1 !== JSON.stringify(R.pn || {})){ R.pn = m; ROUTE.put(R); return true; } }
    function pnPut(o){ var raw = pnRaw(), now = Date.now(); Object.keys(raw).forEach(function(k){ if (!o[k] && !raw[k].x) raw[k] = { x: 1, u: now }; });
      Object.keys(o).forEach(function(k){ var v = o[k]; if (!raw[k] || raw[k].x || raw[k].t !== v.t) raw[k] = { t: v.t, d: v.d || now, n: v.n || '', u: now }; });
      try { localStorage.setItem(PNK, JSON.stringify(raw)); } catch(e){} pnDraw(); if (!pnSync() && RX) rRender(); }
    var pnSeen = '';   // une panne arrivée d'un autre appareil (fusion de la soirée en direct) : on la reprend
    setInterval(function(){ var R = window.ROUTE && ROUTE.get(); if (!R) return; var cur = JSON.stringify(R.pn || {}); if (cur === pnSeen) return; pnSeen = cur;
      var before = JSON.stringify(pnRaw()); pnSync(); pnSeen = JSON.stringify(ROUTE.get().pn || {});
      var rt = $('#route'); if (JSON.stringify(pnRaw()) !== before && RX && !(rt && rt.contains(document.activeElement) && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) rRender(); }, 3000);
    function fKey(i){ var f = window.F && F[i]; return f ? 'F:' + f.v + ':' + f.t + ':' + f.uni + ':' + f.addr : null; }
    function fLab(i){ var f = F[i], tn = (window.T && T[f.t] && T[f.t].n) || f.t; return (f.pos ? f.pos + ' · ' : '') + tn + ' (' + (f.uni === 'G' ? 'gradué ' : 'U' + f.uni + ' · ') + f.addr + ')'; }
    function iKey(it){ return it && (it.uid ? 'I:' + it.uid : null); }
    function iLab(it){ var tn = (window.T && T[it.t] && T[it.t].n) || it.t; return (it.name || it.pos || 'Sol') + ' · ' + tn + (it.addr ? ' (' + it.addr + ')' : ''); }
    function pnBox(host, key, lab){ if (!host || !key) return; var o = pnAll(), p = o[key], old = host.querySelector('.pn-box'); if (old) old.remove();
      var b = el('div', { 'class': 'pn-box' + (p ? ' on' : '') }, host); el('b', null, b, '🔧 Panne');
      if (p){ el('div', { 'class': 'pn-t' }, b, p.t); el('div', { style: 'opacity:.7;font-size:11px' }, b, 'notée le ' + new Date(p.d).toLocaleDateString('fr-FR'));
        var r = el('div', { 'class': 'row' }, b), ok = el('button', { type: 'button' }, r, '✓ Réparé'); ok.onclick = function(){ var o2 = pnAll(); delete o2[key]; pnPut(o2); pnBox(host, key, lab); }; }
      else { var r2 = el('div', { 'class': 'row' }, b), x = el('input', { placeholder: 'ex. lampe HS, couleur bloquée…', maxlength: '160' }, r2), go = el('button', { type: 'button' }, r2, 'Noter');
        function add(){ var t = x.value.trim(); if (!t) return x.focus(); var o2 = pnAll(); o2[key] = { t: t, d: Date.now(), n: lab }; pnPut(o2); pnBox(host, key, lab); }
        go.onclick = add; x.onkeydown = function(e){ if (e.key === 'Enter') add(); }; } }
    // projecteurs fixes (grill / sol) : dans le panneau de détail
    if (typeof pick === 'function'){ var _pkPn = pick; pick = function(idx){ _pkPn.apply(this, arguments); if (!(window.PL && PL.on)) pnBox($('#ib .ib') || $('#ib'), fKey(idx), fLab(idx)); }; window.pick = pick; }
    // implantation : dans l'inspecteur
    if (typeof plInspector === 'function'){ var _piPn = plInspector; plInspector = function(){ var r = _piPn.apply(this, arguments); var it = PL.on && PL.items[PL.sel];
      if (it && it.t !== 'ext' && !(window.T && T[it.t] && T[it.t].deco)) pnBox($('#ib .ib') || $('#ib'), iKey(it), iLab(it)); return r; }; }
    function badge(svg, x, y, t){ if (!svg) return; var g = ns('g', { 'class': 'pn-b', transform: 'translate(' + (x + 13) + ',' + (y - 13) + ')' }, svg);
      ns('circle', { r: '9', fill: '#C62828', stroke: '#fff', 'stroke-width': '2' }, g); var tx = ns('text', { 'text-anchor': 'middle', y: '5', fill: '#fff', 'font-size': '14', 'font-weight': '700', 'font-family': 'system-ui,sans-serif' }, g); tx.textContent = '!';
      ns('title', {}, g).textContent = '🔧 ' + t; }
    function pnDraw(){ document.querySelectorAll('.pn-b').forEach(function(n){ n.remove(); }); var o = pnAll(); if (!Object.keys(o).length || !window.svgs) return;
      if (window.F) F.forEach(function(f, i){ var p = o[fKey(i)]; if (p && !(window.PL && PL.on && f.v === 'sol')) badge(svgs[f.v], f.x, f.y, p.t); });
      if (window.PL && PL.on && PL.layer) PL.items.forEach(function(it){ var p = o[iKey(it)]; if (p) badge(PL.layer, it.x, it.y, p.t); }); }
    if (typeof plDraw === 'function'){ var _pdPn = plDraw; plDraw = function(){ var r = _pdPn.apply(this, arguments); pnDraw(); return r; }; }
    setTimeout(pnDraw, 0);
    window.PANNES = { all: pnAll, draw: pnDraw, put: pnPut, sync: pnSync, raw: pnRaw };
    window.PANNES_HTML = function(){ var o = pnAll(), k = Object.keys(o); if (!k.length) return '';
      return '<h2>Pannes en cours</h2><table><thead><tr><th>Appareil</th><th>Panne</th><th>Depuis</th></tr></thead><tbody>' + k.map(function(x){ var p = o[x]; return '<tr><td>' + esc(p.n || x) + '</td><td>' + esc(p.t) + '</td><td>' + esc(new Date(p.d).toLocaleDateString('fr-FR')) + '</td></tr>'; }).join('') + '</tbody></table>'; };

    /* ── checklist montage / démontage : liste par salle, cases cochées par soirée (dans la feuille de route) ── */
    var CKK = 'chk:' + SHORT, CKD = { m: ['Régie allumée, show chargé', 'Tous les projecteurs testés', 'Piles neuves dans les micros HF', 'Machine à fumée : liquide et test', 'Câbles au sol gaffés', 'Retours (wedges) branchés et testés', 'Line-check avec le groupe'],
      d: ['Projecteurs et fumée éteints', 'Micros HF rangés, piles retirées', 'Gaffer au sol retiré', 'Show sauvegardé', 'Pannes notées sur le plan', 'Courant scène coupé'] };
    function ckT(){ try { var o = JSON.parse(localStorage.getItem(CKK) || 'null'); if (o && Array.isArray(o.m) && Array.isArray(o.d)) return o; } catch(e){} return { m: CKD.m.slice(), d: CKD.d.slice() }; }
    function ckSet(o){ try { localStorage.setItem(CKK, JSON.stringify(o)); } catch(e){} }
    var ckEdit = false;

    RX = function(){ var rb = $('#route .rt'); if (!rb) return; var R = ROUTE.get();
      /* lien pour les groupes */
      el('h3', null, rb, 'Lien pour les groupes');
      el('p', { style: 'margin:0 0 6px;font:11px var(--fn,monospace);color:var(--ink-mid)' }, rb, 'Page en lecture seule avec leurs horaires, le déroulé, le bloc Pratique et les contacts régie / accueil (jamais les contacts des groupes). À envoyer par SMS ou mail.');
      var lk = el('div', { 'class': 'fr-lk' }, rb), wl = el('label', null, lk), wc = el('input', { type: 'checkbox' }, wl); el('span', null, wl, 'avec le wifi');
      var so = window.SOIREE && SOIREE.load(), gs = so ? so.groups : [];
      gs.forEach(function(g, i){ var b = el('button', { type: 'button' }, lk, '🔗 ' + (g.name || 'Groupe ' + (i + 1))); b.onclick = function(){ frLink(i, wc.checked); }; });
      var ba = el('button', { type: 'button' }, lk, '🔗 Toute la soirée'); ba.onclick = function(){ frLink(null, wc.checked); };
      /* checklist */
      var T0 = ckT(), ck = R.ck = R.ck || {}, all = T0.m.map(function(x){ return 'm:' + x; }).concat(T0.d.map(function(x){ return 'd:' + x; })), n = all.filter(function(k){ return ck[k]; }).length;
      var h3 = el('h3', null, rb, 'Checklist montage / démontage (' + n + '/' + all.length + ')'); h3.id = 'route-ck';
      var cw = el('div', { 'class': 'ck' }, rb);
      [['m', 'Montage'], ['d', 'Démontage']].forEach(function(s){ var col = el('div', null, cw); el('h4', null, col, s[1]);
        T0[s[0]].forEach(function(t, j){ var k = s[0] + ':' + t;
          if (ckEdit){ var ed = el('div', { 'class': 'ed' }, col), x = el('input', { maxlength: '120' }, ed); x.value = t; x.onchange = function(){ var o = ckT(); o[s[0]][j] = x.value.trim() || t; ckSet(o); rRender(); };
            var del = el('button', { type: 'button', title: 'Retirer' }, ed, '✕'); del.onclick = function(){ var o = ckT(); o[s[0]].splice(j, 1); ckSet(o); rRender(); }; return; }
          var lb = el('label', { 'class': ck[k] ? 'on' : '' }, col), c = el('input', { type: 'checkbox' }, lb); c.checked = !!ck[k]; el('span', null, lb, t);
          c.onchange = function(){ if (c.checked) ck[k] = 1; else delete ck[k]; R.ck = ck; ROUTE.put(R); }; });
        if (ckEdit){ var ad = el('div', { 'class': 'ed' }, col), nx = el('input', { placeholder: '+ ajouter une ligne', maxlength: '120' }, ad);
          nx.onchange = function(){ var v = nx.value.trim(); if (!v) return; var o = ckT(); o[s[0]].push(v); ckSet(o); rRender(); }; } });
      var cr = el('div', { 'class': 'row', style: 'margin-top:6px' }, rb), eb = el('button', { type: 'button' }, cr, ckEdit ? '✓ Fin de la modification' : '✎ Modifier la liste (' + SHORT + ')');
      eb.onclick = function(){ ckEdit = !ckEdit; rRender(); };
      if (n && !ckEdit){ var zb = el('button', { type: 'button' }, cr, 'Tout décocher'); zb.onclick = function(){ R.ck = {}; ROUTE.put(R); }; }
      if (ckEdit){ var rs0 = el('button', { type: 'button' }, cr, 'Liste par défaut'); rs0.onclick = function(){ try { localStorage.removeItem(CKK); } catch(e){} rRender(); }; }
      /* pannes en cours */
      var o = pnAll(), pk = Object.keys(o);
      el('h3', null, rb, '🔧 Pannes en cours (' + pk.length + ')');
      if (!pk.length) el('p', { style: 'margin:0;font:11px var(--fn,monospace);color:var(--ink-mid)' }, rb, 'Aucune. Pour en noter une : touche un projecteur sur le plan, puis « 🔧 Panne » dans le détail. Les pannes passent sur tes autres appareils avec la soirée en direct.');
      else { var pt = el('table', { 'class': 'pn-l' }, rb), tb = el('tbody', null, pt);
        pk.forEach(function(k){ var p = o[k], tr = el('tr', null, tb); el('td', null, tr, p.n || k); el('td', null, tr, p.t); el('td', null, tr, new Date(p.d).toLocaleDateString('fr-FR'));
          var bt = el('button', { type: 'button' }, el('td', { 'class': 'x' }, tr), '✓ Réparé'); bt.onclick = function(){ var o2 = pnAll(); delete o2[k]; pnPut(o2); }; }); }
      /* sommaire : la feuille de route est longue, on saute directement à la partie voulue */
      var hs = Array.prototype.slice.call(rb.querySelectorAll('h3')), sm = el('div', { 'class': 'rt-sm' }), first = rb.querySelector('.row'); if (first && first.nextSibling) rb.insertBefore(sm, first.nextSibling); else rb.appendChild(sm);
      hs.forEach(function(h, i){ if (!h.id) h.id = 'rt-' + i; var t = h.textContent.replace(/\s*—.*$/, '').replace(/^🔧\s*/, '').replace(/ montage \/ démontage/i, ''); var a = el('a', { href: '#' + h.id }, sm, t);
        a.onclick = function(e){ e.preventDefault(); h.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; }); };

    function frLink(gi, wifi){ var R = ROUTE.get(), so = window.SOIREE && SOIREE.load(), gs = so ? so.groups : [], RE = routeEv(gs), gn = {};
      gs.forEach(function(g){ if (g.name) gn[g.name.trim().toLowerCase()] = 1; });
      var ev = RE.ev.map(function(e){ var lab = e.c === 'set' ? 'Concert · ' + e.q : e.q; return [e.a || '', e.z || '', e.d != null ? dfmt(e.d) : '', lab, e.c || '', gi != null && e.gi === gi ? 1 : 0]; });
      var p = Object.assign({}, R.p || {}); if (!wifi) delete p.wifi;
      var c = (R.c || []).filter(function(x){ var r = (x[0] || '').trim(); return r && !gn[r.toLowerCase()] && /r[ée]gie|accueil|salle|direction|technique|son|lumi/i.test(r) && !/groupe|lighteux|sondier|à compl/i.test(r + ' ' + (x[2] || '')); }).map(function(x){ return [x[0] || '', x[1] || '', x[2] || '']; });
      var o = { v: 1, s: SHORT, d: R.d || rDate() || '', g: gi != null ? (gs[gi].name || 'Groupe ' + (gi + 1)) : '', ev: ev, todo: RE.todo, p: p, c: c };
      encode(o).then(function(code){ var url = BASE + 'route.html#fr=' + code;
        qrBox(url, 'Feuille de route' + (o.g ? ' pour ' + o.g : ' de la soirée') + ' : le groupe ouvre ce lien sur son téléphone. Si les horaires changent, renvoie un nouveau lien.', c.length ? 'Contacts inclus : ' + c.map(function(x){ return x[0]; }).join(', ') + (wifi ? ' · wifi inclus' : '') + '.' : (wifi ? 'Wifi inclus.' : '')); }); }
    setTimeout(pnSync, 500); rRender();
  })();
})();

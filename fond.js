/* Fond de plan importé (image ou PDF), mis à l'échelle sur une cote connue.
   - gardé sur l'appareil, par projet (clé PL.KEY + '-fond') ;
   - échelle du plan : PPM points = 1 m (81 pt = 1 m, comme le plan d'exemple) ;
   - « plan d'exemple » : le plan du Jack Jack, masquable dès qu'un fond est posé. */
(function(){
  'use strict';
  if (typeof svgs === 'undefined' || !svgs.sol || typeof PL === 'undefined') return;
  var NS = 'http://www.w3.org/2000/svg', SOL = svgs.sol, BASE_VB = SOL.getAttribute('viewBox');
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '');
  var FK = function(){ return PL.KEY + '-fond'; };
  var MAXPX = 2600;   // côté le plus long de l'image gardée (taille du stockage local)
  function $(s, r){ return (r || document).querySelector(s); }
  function el(tag, attrs, parent, text){ var n = document.createElement(tag); for (var k in attrs || {}) n.setAttribute(k, attrs[k]); if (text != null) n.textContent = text; if (parent) parent.appendChild(n); return n; }
  function sv(tag, attrs, parent){ var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function msg(t){ var b = $('#fdMsg'); if (b) b.textContent = t; }

  /* ── plan d'exemple : tout ce qui est dessiné au départ sur le plan sol (murs, règle, prises, projecteurs du Jack Jack) ── */
  Array.prototype.forEach.call(SOL.children, function(n){ n.classList.add('jj-deco'); });
  var st = document.createElement('style');
  st.textContent = '.no-jj #plot-sol .jj-deco{display:none}.no-jj #tab-grill{display:none}'
    + '#fdPan{position:fixed;z-index:7000;right:16px;top:120px;width:min(340px,calc(100vw - 32px));background:var(--paper,#F2EDE0);color:var(--ink,#1C1408);border:1px solid var(--ink,#1C1408);border-radius:8px;padding:12px;box-shadow:0 6px 24px rgba(0,0,0,.25);font:12px var(--fn,monospace);display:grid;gap:8px}'
    + '#fdPan h3{font:600 14px var(--fb,sans-serif);display:flex;justify-content:space-between;align-items:center}#fdPan button{font:12px var(--fn,monospace);padding:6px 9px;border:1px solid var(--rule,#C8B888);border-radius:5px;background:transparent;color:inherit;cursor:pointer}'
    + '#fdPan button.go{background:var(--ink,#1C1408);color:var(--paper,#F2EDE0);border-color:var(--ink,#1C1408)}#fdPan .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}#fdPan input[type=number]{width:90px;font:12px var(--fn,monospace);padding:4px}'
    + '#fdPan [hidden]{display:none!important}.fd-pick #fdPan>*:not(h3):not(#fdMsg),.fd-move #fdPan>*:not(h3):not(#fdMsg):not(.mv){display:none!important}.fd-move #fdPan>.mv>*:not(#fdMove){display:none}@media (max-width:700px){#fdPan{top:auto;bottom:76px}}#fdMsg{color:var(--ink-mid,#5C4A28);min-height:1.2em}.fd-pick #plot-sol{cursor:crosshair}.fd-move #plot-sol{cursor:move}#fd-pts circle{fill:#C62828}#fd-pts line{stroke:#C62828;stroke-width:1.5;stroke-dasharray:4 3}';
  document.head.appendChild(st);

  /* ── données ── */
  var FD = null;
  function load(){ try { FD = JSON.parse(localStorage.getItem(FK()) || 'null'); } catch(e){ FD = null; }
    if (FD && !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(FD.src || '')) FD = null;   // rien d'autre qu'une image en data:
    if (FD){ ['x', 'y', 'k', 'w', 'h', 'op'].forEach(function(p){ FD[p] = +FD[p] || 0; }); if (!FD.k) FD.k = 1; if (!FD.op) FD.op = 0.6; } }
  function save(){ try { if (FD) localStorage.setItem(FK(), JSON.stringify(FD)); else localStorage.removeItem(FK()); return true; }
    catch(e){ msg('Image trop lourde pour le stockage de l\'appareil : essaie une image plus petite.'); return false; } }

  /* ── dessin ── */
  function draw(){
    var old = SOL.querySelector('#fond-plan'); if (old) old.remove();
    document.documentElement.classList.toggle('no-jj', !!(FD && FD.nojj));
    if (FD && FD.nojj && typeof show === 'function' && !$('#tab-sol[aria-selected="true"]')) show('sol');
    if (!FD){ SOL.setAttribute('viewBox', BASE_VB); return; }
    var g = sv('g', { id: 'fond-plan', 'pointer-events': 'none' });
    SOL.insertBefore(g, SOL.firstChild);
    sv('image', { href: FD.src, x: FD.x, y: FD.y, width: FD.w * FD.k, height: FD.h * FD.k, opacity: FD.op, preserveAspectRatio: 'none' }, g);
    if (FD.nojj){ var m = 40; SOL.setAttribute('viewBox', [FD.x - m, FD.y - m, FD.w * FD.k + 2 * m, FD.h * FD.k + 2 * m].map(Math.round).join(' ')); }
    else SOL.setAttribute('viewBox', BASE_VB);
  }

  /* ── import : image, ou première page d'un PDF (pdf.js, chargé à la demande) ── */
  function fromCanvas(cv){ var s = Math.min(1, MAXPX / Math.max(cv.width, cv.height)), c2 = cv;
    if (s < 1){ c2 = document.createElement('canvas'); c2.width = Math.round(cv.width * s); c2.height = Math.round(cv.height * s); c2.getContext('2d').drawImage(cv, 0, 0, c2.width, c2.height); }
    var ctx = c2.getContext('2d'), bg = document.createElement('canvas'); bg.width = c2.width; bg.height = c2.height; var b = bg.getContext('2d'); b.fillStyle = '#fff'; b.fillRect(0, 0, bg.width, bg.height); b.drawImage(c2, 0, 0);
    return { src: bg.toDataURL('image/jpeg', 0.85), w: bg.width, h: bg.height }; }
  function readImage(file){ return new Promise(function(ok, ko){ var u = URL.createObjectURL(file), im = new Image();
    im.onload = function(){ var cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; cv.getContext('2d').drawImage(im, 0, 0); URL.revokeObjectURL(u); ok(fromCanvas(cv)); };
    im.onerror = function(){ URL.revokeObjectURL(u); ko(new Error('image illisible')); }; im.src = u; }); }
  function readPdf(file){ return import(BASE + 'vendor/pdfjs/pdf.min.mjs').then(function(lib){ lib.GlobalWorkerOptions.workerSrc = BASE + 'vendor/pdfjs/pdf.worker.min.mjs';
    return file.arrayBuffer().then(function(buf){ return lib.getDocument({ data: buf, isEvalSupported: false }).promise; }); })
    .then(function(doc){ return doc.getPage(1); })
    .then(function(pg){ var v1 = pg.getViewport({ scale: 1 }), sc = Math.min(4, MAXPX / Math.max(v1.width, v1.height)), vp = pg.getViewport({ scale: sc }), cv = document.createElement('canvas');
      cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
      return pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise.then(function(){ return fromCanvas(cv); }); }); }
  function importFile(file){ if (!file) return;
    var isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    if (!isPdf && !/^image\/(png|jpeg|webp|gif|bmp)$/.test(file.type)){ msg('Format non pris en charge : PDF, PNG, JPEG ou WebP.'); return; }
    msg('Lecture…');
    (isPdf ? readPdf(file) : readImage(file)).then(function(im){
      var prev = FD; FD = { src: im.src, w: im.w, h: im.h, op: prev ? prev.op : 0.6, nojj: true, k: 1150 / im.w, x: 10, y: 55, cal: false };
      if (!save()){ FD = prev; return; }
      draw(); if (window.PL && !PL.on && typeof plSet === 'function'){ show('sol'); plSet(true); }
      if (window.FOND_CLEAR_BASE) FOND_CLEAR_BASE();   // implantation d'exemple jamais modifiée : on part d'un plan vide
      panel(); msg('Fond posé. Mets-le à l\'échelle : « Mettre à l\'échelle », puis clique les deux bouts d\'une cote connue.');
    }, function(e){ msg('Import impossible : ' + (e && e.message || 'fichier illisible') + '.'); });
  }

  /* ── mise à l'échelle : deux points sur une cote connue + sa longueur réelle ── */
  function svgPoint(ev){ var p = SOL.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(SOL.getScreenCTM().inverse()); }
  var PICK = null;
  function marks(){ var o = SOL.querySelector('#fd-pts'); if (o) o.remove(); if (!PICK || !PICK.p.length) return;
    var g = sv('g', { id: 'fd-pts', 'pointer-events': 'none' }, SOL), r = Math.max(3, (SOL.viewBox.baseVal.width || 1150) / 250);
    PICK.p.forEach(function(p){ sv('circle', { cx: p.x, cy: p.y, r: r }, g); });
    if (PICK.p.length === 2) sv('line', { x1: PICK.p[0].x, y1: PICK.p[0].y, x2: PICK.p[1].x, y2: PICK.p[1].y }, g); }
  function onPick(ev){ if (!PICK) return; ev.stopPropagation(); ev.preventDefault();
    PICK.p.push(svgPoint(ev)); marks();
    if (PICK.p.length === 1){ msg('Clique le second bout de la cote.'); return; }
    stopPick(true); var row = $('#fdDist'); if (row){ row.hidden = false; var i = $('input', row); i.focus(); i.select(); }
    msg('Longueur réelle de cette cote, en mètres, puis « Appliquer ».'); }
  function startPick(){ if (!FD) return; stopMove(); PICK = { p: [] }; marks(); document.documentElement.classList.add('fd-pick');
    SOL.addEventListener('pointerdown', onPick, true); msg('Clique le premier bout d\'une cote connue (un mur, une porte, une cote écrite).'); var row = $('#fdDist'); if (row) row.hidden = true; }
  function stopPick(keep){ document.documentElement.classList.remove('fd-pick'); SOL.removeEventListener('pointerdown', onPick, true); if (!keep){ PICK = null; marks(); } }
  function applyScale(m){ if (!PICK || PICK.p.length < 2 || !(m > 0)) { msg('Indique une longueur en mètres.'); return; }
    var a = PICK.p[0], b = PICK.p[1], d = Math.hypot(b.x - a.x, b.y - a.y); if (d < 2){ msg('Les deux points sont trop proches.'); return; }
    var f = m * PPM / d;   // le premier point reste en place
    FD.x = a.x - (a.x - FD.x) * f; FD.y = a.y - (a.y - FD.y) * f; FD.k *= f; FD.cal = true;
    PICK = null; marks(); save(); draw(); panel();
    msg('Échelle appliquée : ' + String(m).replace('.', ',') + ' m. Le plan fait ' + (FD.w * FD.k / PPM).toFixed(1).replace('.', ',') + ' × ' + (FD.h * FD.k / PPM).toFixed(1).replace('.', ',') + ' m.');
    if (typeof plDraw === 'function' && PL.on) plDraw(); }

  /* ── déplacer le fond (glisser) ── */
  var MOVE = false;
  function onMove(ev){ if (!MOVE || !FD) return; ev.stopPropagation(); ev.preventDefault();
    var p0 = svgPoint(ev), x0 = FD.x, y0 = FD.y;
    function mv(e2){ var p = svgPoint(e2); FD.x = x0 + p.x - p0.x; FD.y = y0 + p.y - p0.y; var im = SOL.querySelector('#fond-plan image'); if (im){ im.setAttribute('x', FD.x); im.setAttribute('y', FD.y); } }
    function up(){ window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); save(); }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); }
  function startMove(){ stopPick(); MOVE = true; document.documentElement.classList.add('fd-move'); SOL.addEventListener('pointerdown', onMove, true); msg('Glisse le fond pour le caler. « Terminer » quand c\'est bon.'); var b = $('#fdMove'); if (b) b.textContent = '✓ Terminer'; }
  function stopMove(){ MOVE = false; document.documentElement.classList.remove('fd-move'); SOL.removeEventListener('pointerdown', onMove, true); var b = $('#fdMove'); if (b) b.textContent = '✥ Déplacer'; }

  /* ── panneau ── */
  function panel(){ var old = $('#fdPan'); if (old) old.remove();
    var p = el('div', { id: 'fdPan', role: 'dialog', 'aria-label': 'Fond de plan' }, document.body);
    var h = el('h3', null, p, 'Fond de plan'), x = el('button', { type: 'button', 'aria-label': 'Fermer' }, h, '✕'); x.onclick = close;
    var f = el('input', { type: 'file', accept: 'application/pdf,image/png,image/jpeg,image/webp', hidden: '' }, p); f.onchange = function(){ importFile(f.files[0]); f.value = ''; };
    var r1 = el('div', { 'class': 'row' }, p), bi = el('button', { type: 'button', 'class': 'go' }, r1, FD ? 'Changer le fond…' : 'Importer un plan (PDF ou image)…'); bi.onclick = function(){ f.click(); };
    if (FD){
      var r2 = el('div', { 'class': 'row mv' }, p), bs = el('button', { type: 'button' }, r2, '📏 Mettre à l\'échelle'); bs.onclick = startPick;
      var bm = el('button', { type: 'button', id: 'fdMove' }, r2, '✥ Déplacer'); bm.onclick = function(){ if (MOVE) { stopMove(); msg(''); } else startMove(); };
      var rd = el('div', { 'class': 'row', id: 'fdDist', hidden: '' }, p); el('span', null, rd, 'Cote :'); var di = el('input', { type: 'number', min: '0.01', step: '0.01', value: '1' }, rd); el('span', null, rd, 'm');
      var ba = el('button', { type: 'button', 'class': 'go' }, rd, 'Appliquer'); ba.onclick = function(){ applyScale(parseFloat(String(di.value).replace(',', '.'))); };
      di.addEventListener('keydown', function(e){ if (e.key === 'Enter') ba.click(); });
      var r3 = el('label', { 'class': 'row' }, p); el('span', null, r3, 'Opacité'); var op = el('input', { type: 'range', min: '0.1', max: '1', step: '0.05', value: String(FD.op) }, r3);
      op.oninput = function(){ FD.op = +op.value; var im = SOL.querySelector('#fond-plan image'); if (im) im.setAttribute('opacity', FD.op); }; op.onchange = save;
      var r4 = el('label', { 'class': 'row' }, p), cb = el('input', { type: 'checkbox' }, r4); cb.checked = !!FD.nojj; el('span', null, r4, 'Masquer le plan d\'exemple (Jack Jack)');
      cb.onchange = function(){ FD.nojj = cb.checked; save(); draw(); };
      var r5 = el('div', { 'class': 'row' }, p), br = el('button', { type: 'button' }, r5, '🗑 Retirer le fond'); br.onclick = function(){ FD = null; save(); stopPick(); stopMove(); draw(); panel(); msg('Fond retiré : retour au plan d\'exemple.'); };
      el('div', { 'class': 'row', style: 'color:var(--ink-light,#9B8560)' }, p, (FD.cal ? 'À l\'échelle · ' : 'Pas encore à l\'échelle · ') + (FD.w * FD.k / PPM).toFixed(1).replace('.', ',') + ' × ' + (FD.h * FD.k / PPM).toFixed(1).replace('.', ',') + ' m · gardé sur cet appareil');
    }
    el('div', { id: 'fdMsg', role: 'status' }, p);
  }
  function close(){ stopPick(); stopMove(); var p = $('#fdPan'); if (p) p.remove(); }
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && $('#fdPan')) close(); });

  /* ── bouton dans la barre du plan ── */
  var tg = $('#plToggle');   // à côté de « Mode implantation sol » : visible sans entrer en édition
  if (tg){ var b = el('button', { type: 'button', id: 'fdBtn', title: 'Importer un plan de salle (PDF ou image) et le mettre à l\'échelle' }, null, '🗺 Fond de plan'); tg.parentNode.insertBefore(b, tg.nextSibling); b.onclick = function(){ if ($('#fdPan')) close(); else panel(); }; }
  window.FOND = { panel: panel, get: function(){ return FD; }, reload: function(){ load(); draw(); } };

  if (typeof plBase === 'function'){ var _pbF = plBase; plBase = function(){ return FD && FD.nojj ? [] : _pbF.apply(this, arguments); }; }
  function sameAsBase(){ try { var a = (PL.items || []).map(function(it){ return it.t + '@' + it.x + ',' + it.y; }).sort().join('|'), b = _pbF().map(function(it){ return it.t + '@' + it.x + ',' + it.y; }).sort().join('|'); return a === b; } catch(e){ return false; } }
  window.FOND_CLEAR_BASE = function(){ if (typeof _pbF === 'function' && sameAsBase()){ PL.items = []; PL.sel = -1; if (typeof plSave === 'function') plSave(); if (PL.on && typeof plDraw === 'function') plDraw(); } };
  load(); draw();
  // changement de projet / de plan : le fond suit la clé du projet
  document.addEventListener('so-switch', function(){ load(); draw(); });
})();

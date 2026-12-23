/* Patch et câblage des pixels (v0.3)
   - contrôleurs (nœuds Art-Net / sACN) posés sur le plan, chacun avec ses sorties ;
   - une chaîne data par sortie : les éléments dans l'ordre du câblage (clic sur le plan) ;
   - patch automatique : chaque sortie part sur un univers neuf, un élément n'est jamais coupé entre deux univers
     sauf s'il dépasse 512 canaux (il est alors coupé entre deux pixels) ;
   - contrôles : pixels par sortie, distance contrôleur → 1er pixel, RGB et RGBW mélangés, PowerBox Astera ;
   - bilan : câble data, watts par sortie, nombre d'alimentations, réinjections des rubans.
   Tout est gardé avec le projet (clé PL.KEY + '-cablage'). */
(function(){
  'use strict';
  if (typeof PL === 'undefined' || typeof pxWorld !== 'function' || !svgs || !svgs.sol) return;
  var NS = 'http://www.w3.org/2000/svg', SOL = svgs.sol;
  var DEF_MAT = { alimW: 320, marge: 20, wm: 14.4, wled: 0.3, rmax: 5, intens: 50 };
  var STD = [5, 10, 15];   // longueurs de câble standard (m), comme les câbles combinés Astera
  var OUTC = ['#E65100', '#1565C0', '#2E7D32', '#AD1457', '#6A1B9A', '#00838F', '#9E9D24', '#4E342E'];
  function $(s, r){ return (r || document).querySelector(s); }
  function el(tag, attrs, parent, text){ var n = document.createElement(tag); for (var k in attrs || {}) n.setAttribute(k, attrs[k]); if (text != null) n.textContent = text; if (parent) parent.appendChild(n); return n; }
  function sv(tag, a, p){ var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; }
  function fr(v, d){ return (Math.round(v * Math.pow(10, d || 1)) / Math.pow(10, d || 1)).toString().replace('.', ','); }
  function pad3(n){ return String(n).padStart(3, '0'); }

  /* ── données du projet ── */
  var C = null;
  function key(){ return PL.KEY + '-cablage'; }
  function load(){ try { C = JSON.parse(localStorage.getItem(key()) || 'null'); } catch(e){ C = null; }
    if (!C || typeof C !== 'object') C = {};
    C.z0 = C.z0 === true;   // univers comptés à partir de 0 (Art-Net)
    C.nodes = (Array.isArray(C.nodes) ? C.nodes : []).filter(function(n){ return n && /^[a-z0-9]{3,12}$/.test(n.id); }).map(function(n){
      return { id: n.id, nom: String(n.nom || 'Contrôleur').slice(0, 30), outs: Math.min(64, Math.max(1, Math.round(+n.outs || 4))), pxmax: Math.max(1, Math.round(+n.pxmax || 680)), dmax: Math.max(0, +n.dmax || 0), u0: Math.min(128, Math.max(umin(), isFinite(+n.u0) && n.u0 !== '' && n.u0 != null ? Math.round(+n.u0) : 1)), proto: n.proto === 'sacn' ? 'sacn' : 'artnet', pxmaxw: Math.max(0, Math.round(+n.pxmaxw || 0)), amax: Math.max(0, +n.amax || 0), modele: String(n.modele || '').slice(0, 40), x: +n.x || OX, y: +n.y || OY, z: +n.z || 0, ip: (typeof n.ip === 'string' && /^\d{1,3}(\.\d{1,3}){3}$/.test(n.ip)) ? n.ip : '' }; });
    C.ch = (C.ch && typeof C.ch === 'object') ? C.ch : {};
    Object.keys(C.ch).forEach(function(k){ if (!/^[a-z0-9]{3,12}:\d{1,2}$/.test(k) || !Array.isArray(C.ch[k])) delete C.ch[k]; else C.ch[k] = C.ch[k].filter(function(u){ return typeof u === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(u); }); });
    C.mat = Object.assign({}, DEF_MAT, C.mat || {}); Object.keys(DEF_MAT).forEach(function(k){ C.mat[k] = Math.max(0, +C.mat[k] || DEF_MAT[k]); });
    C.alims = (Array.isArray(C.alims) ? C.alims : []).filter(function(a){ return a && /^[a-z0-9]{3,12}$/.test(a.id); }).slice(0, 64).map(function(a){ var o = { id: a.id, nom: String(a.nom || 'Alim').slice(0, 30), w: Math.max(1, +a.w || 320) };
      if ([5, 12, 24, 48].indexOf(+a.v) >= 0) o.v = +a.v; if (typeof a.modele === 'string' && /^[a-z0-9-]{1,24}$/.test(a.modele)) o.modele = a.modele; if (typeof a.rep === 'string' && /^[a-z0-9-]{1,12}$/.test(a.rep)) o.rep = a.rep;   // tension, modèle et répartiteur (alims-lib.js)
      return o; }); }
  function umin(){ return C && C.z0 ? 0 : 1; }
  function save(){ try { localStorage.setItem(key(), JSON.stringify(C)); } catch(e){} }
  function uid(it){ if (!it.uid) it.uid = 'p' + Math.random().toString(36).slice(2, 10); return it.uid; }
  function byUid(u){ return PL.items.find(function(it){ return it.uid === u; }); }
  function pixelEl(it){ var ty = T[it.t]; return ty && (ty.tube || ty.ruban || it.t === 'custom'); }
  function nPx(it){ var ty = T[it.t] || {}; if (ty.tube) return dmxPx(it); if (it.t === 'ruban') return rbCalc(it).px; if (it.t === 'custom') return cuLeds(it).length; return 0; }
  function cpp(it){ var ty = T[it.t] || {}; return +it.cpp || (ty.tube && ty.tube.cpp) || 3; }
  function watts(it){ var ty = T[it.t] || {}, m = C.mat;
    if (ty.tube) return it.t === 'tubepx' ? (+it.len || ty.tube.len) * m.wm : ty.tube.w;
    if (it.t === 'ruban') return rbCalc(it).len * m.wm;
    if (it.t === 'custom') return cuLeds(it).length * m.wled; return 0; }
  function isAstera(it){ return ['titan', 'helios', 'hyperion'].indexOf(it.t) >= 0; }
  function nodeW(n){ return [(n.x - OX) / PPM, (n.y - OY) / PPM, n.z || 0]; }
  function d3(a, b){ return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
  function chain(n, o){ return (C.ch[n.id + ':' + o] || []).map(byUid).filter(Boolean); }
  function whereIs(it){ var u = it.uid, r = null; Object.keys(C.ch).forEach(function(k){ if (C.ch[k].indexOf(u) >= 0) r = k; }); return r; }

  function wireless(it){ return !!it.crmx && isAstera(it); }
  function cableType(it){ return isAstera(it) ? 'Câble combiné Astera (data + alim)' : it.t === 'tubepx' ? 'Câble XLR (tube maison)' : 'Câble data pixel (3 fils)'; }
  function cut(len){ var L = len * 1.1, o = []; while (L > STD[STD.length - 1]){ o.push(STD[STD.length - 1]); L -= STD[STD.length - 1]; } for (var i = 0; i < STD.length; i++){ if (L <= STD[i]){ o.push(STD[i]); break; } } return o; }   // +10 % de mou
  function materiel(res){ var L = {}, add = function(k, n){ L[k] = (L[k] || 0) + n; };
    if (window.PP_ALIMS) (C.alims || []).forEach(function(a){ var R = PP_ALIMS.rep(a.rep); if (R) add(R.n + ' (' + R.a + ' A)', 1); });   // répartiteurs à fusibles
    res.outs.forEach(function(r){ r.segs.forEach(function(s){ cut(s.len).forEach(function(m){ add(cableType(s.to) + ' · ' + m + ' m', 1); }); });
      var ast = r.items.filter(function(it){ return isAstera(it) && !wireless(it); }).length; if (ast) add('PowerBox Astera (10 tubes)', Math.ceil(ast / 10));
      r.items.forEach(function(it){ if (it.t === 'tubepx' && !wireless(it)) add('Tube maison : connecteurs XLR (entrée + sortie)', 1); }); });
    if (C.nodes.length) add('Contrôleur pixel', C.nodes.length);
    if (res.wl) add('Émetteur CRMX', 1);
    res.byAlim.forEach(function(b){ if (b.n) add(b.a.nom + ' (' + b.a.w + ' W)', 1); });
    if (res.alims) add('Alimentation ' + C.mat.alimW + ' W', res.alims);
    var inj = res.inj.reduce(function(s, j){ return s + j.n; }, 0); if (inj) add('Réinjection d\'alim sur ruban', inj);
    return Object.keys(L).sort().map(function(k){ return { k: k, n: L[k] }; }); }
  window.PP_MATERIEL = function(){ return compute(false).mat; };

  // contrôleurs courants (fiches constructeur) : sorties, pixels max par sortie en RGB et RGBW, distance max au 1er pixel
  var PRESETS = [
    { n: 'Bincolor BC-204', outs: 4, rgb: 680, rgbw: 512, amax: 7, src: 'Art-Net, 4 sorties SPI, 7 A par sortie (fusible 7,5 A), fiche Bincolor' },
    { n: 'ENTTEC OCTO MK2', outs: 2, rgb: 680, rgbw: 512, src: '4 univers par sortie (fiche ENTTEC)' },
    { n: 'ENTTEC OCTO MK2 (overdrive)', outs: 2, rgb: 1360, rgbw: 1024, src: '8 univers par sortie, moins d\'images par seconde' },
    { n: 'ENTTEC OCTO MK3', outs: 2, rgb: 1360, rgbw: 1024, src: 'jusqu\'à 4 sorties en mode split' },
    { n: 'Advatek PixLite A4-S / E4-S Mk3', outs: 4, rgb: 1020, rgbw: 768, dmax: 15, src: '6 univers par sortie, 15 m au 1er pixel (fiche Advatek)' }
  ];
  /* ── calcul : patch + contrôles + bilan ── */
  function compute(apply){ var res = { outs: [], alerts: [], totW: 0, totPx: 0, totCable: 0 };
    C.nodes.forEach(function(n, ni){ var u = n.u0;
      for (var o = 1; o <= n.outs; o++){ var L = chain(n, o); if (!L.length) continue;
        var r = { n: n, o: o, items: L, px: 0, ch: 0, w: 0, cable: 0, u0: u, u1: u, alerts: [], color: OUTC[(ni * 3 + o - 1) % OUTC.length] };
        var ch = 1, kinds = {}, prev = nodeW(n), ast = 0, first = true; r.segs = []; r.wl = 0;
        L.forEach(function(it, i){ var np = nPx(it), cp = cpp(it), xc = Math.min(8, Math.max(0, Math.round(+it.xch || 0))), fp = np * cp + xc, P = pxWorld(it), wl = wireless(it);
          r.px += np; r.ch += fp; if (!wl) r.w += watts(it); kinds[cp] = 1; if (isAstera(it) && !wl) ast++; if (wl) r.wl++;
          if (P.length && !wl){ var dd = d3(prev, P[0]); r.cable += dd; if (first) r.d1 = dd; first = false; r.segs.push({ a: prev, b: P[0], len: dd, to: it }); prev = P[P.length - 1]; }
          if (!fp) return;
          var parts = [];
          if (fp <= 512){ if (ch + fp - 1 > 512){ u++; ch = 1; } parts.push([u, ch, 0, np]); ch += fp; }
          else { if (ch > 1){ u++; ch = 1; } var per = Math.floor(512 / cp), done = 0; while (done < np){ var k = Math.min(per, np - done); parts.push([u, 1, done, k]); done += k; if (done < np){ u++; } else ch = 1 + k * cp; } }
          if (ch > 512){ u++; ch = 1; }
          if (apply){ it.addr = parts[0][0] + '.' + pad3(parts[0][1]); it.uni = Math.min(128, parts[0][0]); if (parts.length > 1) it.uparts = parts; else delete it.uparts; it.chain = n.nom + ' · ' + o; } });
        r.u1 = ch === 1 && u > r.u0 ? u - 1 : u;
        var pmax = kinds[4] && n.pxmaxw ? n.pxmaxw : n.pxmax; if (r.px > pmax) r.alerts.push(r.px + ' pixels pour ' + pmax + ' max par sortie' + (kinds[4] && n.pxmaxw ? ' (RGBW)' : '') + ' : couper sur une autre sortie');
        if (n.dmax && r.d1 > n.dmax) r.alerts.push('1er pixel à ' + fr(r.d1) + ' m du contrôleur (max ' + fr(n.dmax) + ' m) : ajouter un relais de signal');
        if (n.proto === 'sacn' && r.u0 === 0) r.alerts.push('sACN : l\'univers 0 n\'existe pas (1 à 63999), commencer à 1');
        if (Object.keys(kinds).length > 1) r.alerts.push('RGB et RGBW mélangés sur la même sortie');
        if (ast > 10) r.alerts.push(ast + ' tubes Astera câblés : 10 au plus par PowerBox');
        if (n.amax){ var E = window.ELEC, amp = r.items.reduce(function(s, it){ return s + (isAstera(it) || wireless(it) || (E && E.sep(it)) ? 0 : watts(it) / (E ? E.volt(it) : 24)); }, 0); r.amp = amp;   // ruban et tubes maison alimentés par la sortie du contrôleur (tension : elec.js, 24 V sinon)
          if (amp > n.amax) r.alerts.push('≈ ' + fr(amp) + ' A sur la sortie (max ' + fr(n.amax) + ' A) : alimenter le ruban à part (réinjection)'); }
        if (window.PP_ZONES) r.segs.forEach(function(s){ var a = [OX + s.a[0] * PPM, OY + s.a[1] * PPM], b = [OX + s.b[0] * PPM, OY + s.b[1] * PPM]; PP_ZONES.hits(a, b).forEach(function(z){ var m = 'câble vers ' + (s.to.lbl || T[s.to.t].n) + ' : traverse « ' + z + ' »'; if (r.alerts.indexOf(m) < 0) r.alerts.push(m); }); });
        if (window.ELEC) ELEC.out(r, n);   // chute de tension, images/s, longueur data, fusible
        res.outs.push(r); res.totW += r.w; res.totPx += r.px; res.totCable += r.cable;
        u = r.u1 + 1; }   // chaque sortie part sur un univers neuf
    });
    var wired = {}; Object.keys(C.ch).forEach(function(k){ C.ch[k].forEach(function(x){ wired[x] = 1; }); });
    res.free = PL.items.filter(function(it){ return pixelEl(it) && !wired[it.uid]; });
    res.inj = PL.items.filter(function(it){ return it.t === 'ruban'; }).map(function(it){ var L = rbCalc(it).len; return { it: it, n: C.mat.rmax ? Math.max(0, Math.ceil(L / C.mat.rmax) - 1) : 0 }; });
    // alimentations : par alim affectée, le reste en alims « fiche matériel »
    var by = {}; C.alims.forEach(function(a){ by[a.id] = { a: a, w: 0, n: 0 }; }); var rest = 0;
    PL.items.forEach(function(it){ if (!pixelEl(it) || wireless(it)) return; var w = watts(it); if (it.alim && by[it.alim]){ by[it.alim].w += w; by[it.alim].n++; } else rest += w; });
    res.byAlim = C.alims.map(function(a){ var b = by[a.id]; b.over = b.w * (1 + C.mat.marge / 100) > a.w; return b; });
    res.restW = rest; res.alims = rest ? Math.ceil(rest * (1 + C.mat.marge / 100) / C.mat.alimW) : 0;
    res.totW = PL.items.reduce(function(s, it){ return s + (pixelEl(it) && !wireless(it) ? watts(it) : 0); }, 0);
    // Astera sans fil, sur batterie : 1 h 45 à pleine puissance, 20 h au plus (fiches Astera)
    var wl = PL.items.filter(function(it){ return wireless(it); }); res.wl = wl.length; res.auto = Math.min(20, 1.75 / Math.max(0.01, C.mat.intens / 100));
    res.mat = materiel(res);
    if (window.ELEC) ELEC.glob(res, C);   // alims chargées en continu, masse commune
    return res; }

  /* ── dessin sur le plan sol : contrôleurs, chaînes, réinjections ── */
  function drawLayer(){ var old = SOL.querySelector('#pp-cablage'); if (old) old.remove(); if (!C || (!C.nodes.length && !SHOW_INJ())) return;
    var g = sv('g', { id: 'pp-cablage' }, SOL), res = compute(false);
    function toPlan(p){ return [OX + p[0] * PPM, OY + p[1] * PPM]; }
    res.outs.forEach(function(r){ var pts = [[r.n.x, r.n.y]];
      // câble : du contrôleur au 1er pixel, puis du dernier pixel d'un élément au 1er du suivant (pas de câble vers un tube sans fil)
      r.segs.forEach(function(s, i){ var a = i ? toPlan(s.a) : [r.n.x, r.n.y], b = toPlan(s.b); if (!i) pts.push(b); sv('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: r.alerts.length ? '#C62828' : r.color, 'stroke-width': 1.6, 'stroke-dasharray': '6 3', 'pointer-events': 'none' }, g); });
      r.items.forEach(function(it){ if (!wireless(it)) return; var P = pxWorld(it); if (!P.length) return; var q = toPlan(P[0]), t2 = sv('text', { x: q[0] + 6, y: q[1] - 6, 'font-size': 10, 'pointer-events': 'none' }, g); t2.textContent = '📶'; });
      if (pts[1]){ var t = sv('text', { x: (pts[0][0] + pts[1][0]) / 2, y: (pts[0][1] + pts[1][1]) / 2 - 3, 'font-family': 'DM Mono, monospace', 'font-size': 9, fill: r.color, 'text-anchor': 'middle', 'pointer-events': 'none' }, g); t.textContent = r.n.nom + '·' + r.o; } });
    C.nodes.forEach(function(n){ var b = sv('g', { 'class': 'pp-node', 'data-id': n.id }, g);
      sv('rect', { x: n.x - 11, y: n.y - 8, width: 22, height: 16, rx: 2, fill: '#1C1A2B', stroke: '#C9A227', 'stroke-width': 1.2 }, b);
      var t = sv('text', { x: n.x, y: n.y + 3.5, 'font-family': 'DM Mono, monospace', 'font-size': 9, fill: '#F2EDE0', 'text-anchor': 'middle' }, b); t.textContent = n.nom.slice(0, 4);
      b.addEventListener('pointerdown', function(ev){ if (!PL.on) return; ev.stopPropagation(); ev.preventDefault(); var moved = false;
        function mv(e2){ moved = true; var p = svgPt(e2); n.x = Math.round(p.x); n.y = Math.round(p.y); drawLayer(); }
        function up(){ window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); if (moved){ save(); refresh(); } }
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); }); });
    if (SHOW_INJ()) res.inj.forEach(function(j){ if (!j.n) return; var it = j.it, P = rbPts(it), step = C.mat.rmax * PPM;
      for (var k = 1; k <= j.n; k++){ var q = rbAt(P, k * step); sv('circle', { cx: q[0], cy: q[1], r: 4, fill: '#FFC107', stroke: '#1C1408', 'stroke-width': 0.8, 'pointer-events': 'none' }, g);
        var tt = sv('text', { x: q[0], y: q[1] - 6, 'font-family': 'DM Mono, monospace', 'font-size': 8, fill: '#8B6A00', 'text-anchor': 'middle', 'pointer-events': 'none' }, g); tt.textContent = '⚡'; } }); }
  function SHOW_INJ(){ return PL.items.some(function(it){ return it.t === 'ruban'; }); }
  var _pdC = plDraw; plDraw = function(){ var r = _pdC.apply(this, arguments); if (PL.on) drawLayer(); else { var o = SOL.querySelector('#pp-cablage'); if (o) o.remove(); } return r; };

  /* ── mode « chaîner » : clic sur les éléments dans l'ordre du câblage ── */
  var LINK = null;   // { k: 'id:o' }
  function nearest(p){ var best = null, bd = 30;
    PL.items.forEach(function(it){ if (!pixelEl(it)) return; pxWorld(it).forEach(function(q){ var x = OX + q[0] * PPM, y = OY + q[1] * PPM, d = Math.hypot(x - p.x, y - p.y); if (d < bd){ bd = d; best = it; } }); });
    return best; }
  function onLink(ev){ if (!LINK) return; ev.stopPropagation(); ev.preventDefault();
    var it = nearest(svgPt(ev)); if (!it) return; var u = uid(it), w = whereIs(it);
    if (w === LINK.k){ C.ch[w] = C.ch[w].filter(function(x){ return x !== u; }); }   // deuxième clic : on le retire
    else { if (w) C.ch[w] = C.ch[w].filter(function(x){ return x !== u; }); (C.ch[LINK.k] = C.ch[LINK.k] || []).push(u); }
    save(); plSave(); plDraw(); refresh(); }
  function stopClick(ev){ if (LINK || PLACE){ ev.stopPropagation(); ev.preventDefault(); } }
  function startLink(k){ stopModes(); LINK = { k: k }; document.documentElement.classList.add('pp-link'); if (!PL.on){ show('sol'); plSet(true); }
    SOL.addEventListener('pointerdown', onLink, true); SOL.addEventListener('click', stopClick, true); refresh(); }
  var PLACE = null;
  function onPlace(ev){ if (!PLACE) return; ev.stopPropagation(); ev.preventDefault(); var p = svgPt(ev), n = C.nodes.find(function(x){ return x.id === PLACE; });
    if (n){ n.x = Math.round(p.x); n.y = Math.round(p.y); save(); } stopModes(); plDraw(); refresh(); }
  function startPlace(id){ stopModes(); PLACE = id; document.documentElement.classList.add('pp-link'); if (!PL.on){ show('sol'); plSet(true); }
    SOL.addEventListener('pointerdown', onPlace, true); SOL.addEventListener('click', stopClick, true); refresh(); }
  function stopModes(){ LINK = null; PLACE = null; document.documentElement.classList.remove('pp-link');
    SOL.removeEventListener('pointerdown', onLink, true); SOL.removeEventListener('pointerdown', onPlace, true); setTimeout(function(){ SOL.removeEventListener('click', stopClick, true); }, 0); }
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && (LINK || PLACE)){ stopModes(); refresh(); } });

  /* ── panneau ── */
  var st = document.createElement('style');
  st.textContent = '#ppPan{position:fixed;z-index:7000;right:16px;top:110px;width:min(400px,calc(100vw - 32px));max-height:calc(100vh - 140px);overflow:auto;background:var(--paper,#F2EDE0);color:var(--ink,#1C1408);border:1px solid var(--ink,#1C1408);border-radius:8px;padding:12px;box-shadow:0 6px 24px rgba(0,0,0,.25);font:12px var(--fn,monospace);display:grid;gap:7px}'
    + '#ppPan h3{font:600 14px var(--fb,sans-serif);display:flex;justify-content:space-between;align-items:center}#ppPan h4{font:600 11px var(--fn,monospace);text-transform:uppercase;letter-spacing:.06em;color:var(--ink-mid,#5C4A28);margin-top:8px;border-top:1px solid var(--rule,#C8B888);padding-top:8px}'
    + '#ppPan button{font:12px var(--fn,monospace);padding:5px 8px;border:1px solid var(--rule,#C8B888);border-radius:5px;background:transparent;color:inherit;cursor:pointer}#ppPan button.go{background:var(--ink,#1C1408);color:var(--paper,#F2EDE0);border-color:var(--ink,#1C1408)}#ppPan button.on{background:#C9A227;color:#1C1408;border-color:#C9A227}'
    + '#ppPan .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}#ppPan .node{border:1px solid var(--rule,#C8B888);border-radius:6px;padding:7px;display:grid;gap:5px}#ppPan label{display:flex;gap:5px;align-items:center}#ppPan input[type=number]{width:64px;font:12px var(--fn,monospace);padding:3px}#ppPan input[type=text]{width:110px;font:12px var(--fn,monospace);padding:3px}'
    + '#ppPan .out{display:grid;grid-template-columns:auto 1fr auto;gap:6px;align-items:center;font-size:11px}#ppPan .out i{width:10px;height:10px;border-radius:2px;display:inline-block}#ppPan .al{color:#C62828}#ppPan .ok{color:#1A6B1A}#ppPan .mut{color:var(--ink-mid,#5C4A28)}'
    + '.pp-link #plot-sol{cursor:copy}@media (max-width:700px){#ppPan{top:auto;bottom:76px;max-height:calc(100vh - 170px)}}';
  document.head.appendChild(st);
  function refresh(){ if ($('#ppPan')) panel(true); }
  function num(parent, lbl, val, on, attrs){ var l = el('label', null, parent); el('span', null, l, lbl); var i = el('input', Object.assign({ type: 'number', value: String(val) }, attrs || {}), l); i.addEventListener('change', function(){ on(i.value); save(); plDraw(); refresh(); }); return i; }
  function panel(keepScroll){ var old = $('#ppPan'), sc = old && keepScroll ? old.scrollTop : 0; if (old) old.remove();
    var p = el('div', { id: 'ppPan', role: 'dialog', 'aria-label': 'Patch et câblage' }, document.body), res = compute(false);
    var h = el('h3', null, p, 'Patch et câblage'), x = el('button', { type: 'button', 'aria-label': 'Fermer' }, h, '✕'); x.onclick = close;
    if (LINK || PLACE){ var m = el('div', { 'class': 'row', role: 'status' }, p); m.style.cssText = 'background:#1C1A2B;color:#EDE9FF;padding:7px;border-radius:6px';
      el('span', null, m, LINK ? 'Clique les éléments dans l\'ordre du câblage (re-clic = retirer). ' : 'Clique sur le plan pour poser le contrôleur.'); var f = el('button', { type: 'button', 'class': 'on' }, m, 'Terminer'); f.onclick = function(){ stopModes(); refresh(); }; }
    el('h4', null, p, 'Contrôleurs');
    if (!C.nodes.length) el('div', { 'class': 'mut' }, p, 'Ajoute un contrôleur pixel (nœud Art-Net / sACN), puis chaîne les éléments sortie par sortie.');
    C.nodes.forEach(function(n, ni){ var b = el('div', { 'class': 'node' }, p);
      var r1 = el('div', { 'class': 'row' }, b), nm = el('input', { type: 'text', value: n.nom, maxlength: '30', 'aria-label': 'Nom du contrôleur' }, r1); nm.onchange = function(){ n.nom = nm.value.trim().slice(0, 30) || 'Contrôleur'; save(); plDraw(); refresh(); };
      var ps = el('select', { 'aria-label': 'Protocole' }, r1); [['artnet', 'Art-Net'], ['sacn', 'sACN']].forEach(function(o){ el('option', { value: o[0] }, ps, o[1]); }); ps.value = n.proto; ps.onchange = function(){ n.proto = ps.value; save(); refresh(); };
      var pl = el('button', { type: 'button', 'class': PLACE === n.id ? 'on' : '' }, r1, '📍 Placer'); pl.onclick = function(){ if (PLACE === n.id){ stopModes(); refresh(); } else startPlace(n.id); };
      var dl = el('button', { type: 'button', title: 'Retirer ce contrôleur et ses chaînes' }, r1, '🗑'); dl.onclick = function(){ C.nodes = C.nodes.filter(function(z){ return z !== n; }); Object.keys(C.ch).forEach(function(k){ if (k.indexOf(n.id + ':') === 0) delete C.ch[k]; }); save(); plDraw(); refresh(); };
      var rm = el('div', { 'class': 'row' }, b), mo = el('select', { 'aria-label': 'Modèle de contrôleur' }, rm); el('option', { value: '' }, mo, 'Modèle : personnalisé');
      PRESETS.forEach(function(q, qi){ el('option', { value: String(qi) }, mo, q.n); }); mo.value = String(PRESETS.findIndex(function(q){ return q.n === n.modele; })); if (mo.value === '-1') mo.value = '';
      mo.onchange = function(){ var q = PRESETS[+mo.value]; if (mo.value === '' || !q){ n.modele = ''; n.amax = 0; save(); refresh(); return; } n.modele = q.n; n.outs = q.outs; n.pxmax = q.rgb; n.pxmaxw = q.rgbw; n.amax = q.amax || 0; if (q.dmax) n.dmax = q.dmax; save(); plDraw(); refresh(); };
      if (n.modele){ var src = (PRESETS.find(function(q){ return q.n === n.modele; }) || {}).src; if (src) el('span', { 'class': 'mut' }, rm, src); }
      var r2 = el('div', { 'class': 'row' }, b);
      num(r2, 'Sorties', n.outs, function(v){ n.outs = Math.min(64, Math.max(1, Math.round(+v) || 1)); }, { min: '1', max: '64' });
      num(r2, 'Px/sortie', n.pxmax, function(v){ n.pxmax = Math.max(1, Math.round(+v) || 680); }, { min: '1' });
      num(r2, 'Dist. max (m)', n.dmax, function(v){ n.dmax = Math.max(0, +v || 0); }, { min: '0', step: '0.5', title: '0 = pas de contrôle' });
      num(r2, 'Univers départ', n.u0, function(v){ var k = Math.round(+v); n.u0 = Math.min(128, Math.max(umin(), isNaN(k) ? umin() : k)); }, { min: String(umin()), max: '128' });
      num(r2, 'Hauteur (m)', n.z, function(v){ n.z = +v || 0; }, { step: '0.1' });
      for (var o = 1; o <= n.outs; o++) (function(o){ var k = n.id + ':' + o, r = res.outs.find(function(z){ return z.n === n && z.o === o; }), row = el('div', { 'class': 'out' }, b);
        var sw = el('i', null, row); sw.style.background = r ? r.color : 'var(--rule,#C8B888)';
        var tx = el('span', null, row);
        if (r){ tx.textContent = 'Sortie ' + o + ' · ' + r.items.length + ' él. · ' + r.px + ' px · U' + r.u0 + (r.u1 > r.u0 ? '–' + r.u1 : '') + ' · ' + fr(r.cable) + ' m data · ' + Math.round(r.w) + ' W' + (r.amp != null && r.amp > 0.05 ? ' · ≈ ' + fr(r.amp) + ' A sur la sortie' : '');
          r.alerts.forEach(function(a, i){ el('div', { 'class': 'al' }, tx, '⚠ ' + a + (r.fx && r.fx[i] ? ' → ' + r.fx[i] : '')); }); if (r.elec) el('div', { 'class': 'mut' }, tx, '⚡ ' + r.elec); }
        else tx.textContent = 'Sortie ' + o + ' · vide';
        var bt = el('div', { 'class': 'row' }, row), c = el('button', { type: 'button', 'class': LINK && LINK.k === k ? 'on' : '' }, bt, LINK && LINK.k === k ? '✓' : '✚ Chaîner');
        c.onclick = function(){ if (LINK && LINK.k === k){ stopModes(); refresh(); } else startLink(k); };
        if (C.ch[k] && C.ch[k].length){ var v = el('button', { type: 'button', title: 'Vider la chaîne' }, bt, '⌫'); v.onclick = function(){ delete C.ch[k]; save(); plDraw(); refresh(); }; } })(o);
    });
    var zr = el('label', { 'class': 'row', title: 'Art-Net compte ses univers à partir de 0. Coché, le premier univers est U0 (envoyé tel quel) ; décoché, U1.' }, p), zc = el('input', { type: 'checkbox' }, zr); el('span', null, zr, 'Univers à partir de 0 (Art-Net)');
    zc.checked = !!C.z0; zc.onchange = function(){ var on = zc.checked, d = on ? -1 : 1; C.z0 = on;
      C.nodes.forEach(function(n){ n.u0 = Math.min(128, Math.max(umin(), n.u0 + d)); });   // le premier univers suit : U1 → U0, ou U0 → U1
      PL.items.forEach(function(it){ if (it.chain || !it.addr) return; var m = /^(\d+)\.(\d+)$/.exec(it.addr); if (m){ var u = Math.max(umin(), +m[1] + d); it.addr = u + '.' + m[2]; it.uni = u; } });   // adresses posées à la main
      var any = PL.items.some(function(it){ return it.chain; }); save(); if (any) compute(true); if (typeof plSave === 'function') plSave(); plDraw(); refresh(); };
    var ad = el('div', { 'class': 'row' }, p), ab = el('button', { type: 'button' }, ad, '+ Contrôleur'); ab.onclick = function(){
      var L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', nm = L[C.nodes.length % 26] || 'N', last = C.nodes[C.nodes.length - 1], u0 = umin();
      if (last){ var r = compute(false), mx = last.u0; r.outs.forEach(function(z){ if (z.n === last) mx = Math.max(mx, z.u1); }); u0 = mx + 1; }
      var vb = SOL.viewBox.baseVal; C.nodes.push({ id: Math.random().toString(36).slice(2, 9), nom: nm, modele: 'Bincolor BC-204', outs: 4, pxmax: 680, pxmaxw: 512, amax: 7, dmax: 6, u0: Math.min(128, u0), proto: 'artnet', x: Math.round(vb.x + 40), y: Math.round(vb.y + vb.height - 40), z: 0 }); save(); plDraw(); refresh(); };
    var pb = el('button', { type: 'button', 'class': 'go', title: 'Calcule univers et adresses de tous les éléments chaînés' }, ad, '⚡ Patcher'); pb.onclick = function(){ var r = compute(true); plSave(); plDraw(); refresh();
      var m = $('#ppMsg'); if (m) m.textContent = 'Patch fait : ' + r.outs.length + ' sortie' + (r.outs.length > 1 ? 's' : '') + ', ' + r.totPx + ' pixels.'; };
    el('div', { id: 'ppMsg', role: 'status', 'class': 'ok' }, p);
    el('h4', null, p, 'Bilan');
    var bl = el('div', null, p), al = res.outs.reduce(function(s, r){ return s + r.alerts.length; }, 0);
    el('div', null, bl, res.totPx + ' pixels câblés · ' + fr(res.totCable) + ' m de câble data (+10 % : ' + fr(res.totCable * 1.1) + ' m)');
    el('div', null, bl, Math.round(res.totW) + ' W sur secteur (marge ' + C.mat.marge + ' %)');
    res.byAlim.forEach(function(b){ el('div', { 'class': b.over ? 'al' : '' }, bl, (b.over ? '⚠ ' : '· ') + b.a.nom + ' : ' + Math.round(b.w) + ' W / ' + b.a.w + ' W · ' + b.n + ' élément' + (b.n > 1 ? 's' : '') + (b.over ? ' : trop chargée avec la marge' : '')); });
    if (res.restW) el('div', null, bl, (C.alims.length ? '· Non affectés : ' : '· ') + Math.round(res.restW) + ' W → ' + res.alims + ' alim' + (res.alims > 1 ? 's' : '') + ' de ' + C.mat.alimW + ' W');
    if (res.wl) el('div', null, bl, '📶 ' + res.wl + ' Astera sans fil sur batterie : autonomie ≈ ' + fr(res.auto) + ' h à ' + C.mat.intens + ' % (1 h 45 à pleine puissance, 20 h au plus)');
    var inj = res.inj.reduce(function(s, j){ return s + j.n; }, 0); if (res.inj.length) el('div', null, bl, inj + ' réinjection' + (inj > 1 ? 's' : '') + ' sur les rubans (tous les ' + fr(C.mat.rmax) + ' m, ⚡ sur le plan)');
    if (res.free.length) el('div', { 'class': 'al' }, bl, '⚠ ' + res.free.length + ' élément' + (res.free.length > 1 ? 's' : '') + ' pas encore câblé' + (res.free.length > 1 ? 's' : '') + ' : ' + res.free.slice(0, 6).map(function(it){ return it.lbl || T[it.t].n; }).join(', ') + (res.free.length > 6 ? '…' : ''));
    if (window.ELEC) ELEC.bilan(bl, res);
    if (!al && !res.free.length && !(res.elec || []).length && res.outs.length) el('div', { 'class': 'ok' }, bl, '✓ Aucune alerte');
    el('h4', null, p, 'Matériel à sortir');
    var ml = el('div', null, p); if (!res.mat.length) el('div', { 'class': 'mut' }, ml, 'Rien encore : ajoute un contrôleur et chaîne les éléments.');
    res.mat.forEach(function(m){ el('div', null, ml, m.n + ' × ' + m.k); });
    el('div', { 'class': 'mut' }, p, 'Câbles : chaque liaison arrondie à 5, 10 ou 15 m (+10 % de mou), plusieurs câbles au-delà de 15 m.');
    el('h4', null, p, 'Alimentations');
    if (!C.alims.length) el('div', { 'class': 'mut' }, p, 'Ajoute tes alims pour y affecter les éléments (inspecteur → Alimentation) ; sinon le nombre d\'alims est calculé avec la puissance ci-dessous.');
    C.alims.forEach(function(a){ var r = el('div', { 'class': 'row' }, p), nm = el('input', { type: 'text', value: a.nom, maxlength: '30', 'aria-label': 'Nom de l\'alim' }, r); nm.onchange = function(){ a.nom = nm.value.trim().slice(0, 30) || 'Alim'; save(); refresh(); };
      num(r, 'W', a.w, function(v){ a.w = Math.max(1, +v || 320); }, { min: '1' }); var d = el('button', { type: 'button', title: 'Retirer cette alim' }, r, '🗑'); d.onclick = function(){ C.alims = C.alims.filter(function(z){ return z !== a; }); PL.items.forEach(function(it){ if (it.alim === a.id) delete it.alim; }); plSave(); save(); refresh(); }; });
    var aa = el('button', { type: 'button' }, p, '+ Alimentation'); aa.onclick = function(){ C.alims.push({ id: Math.random().toString(36).slice(2, 9), nom: 'Alim ' + (C.alims.length + 1), w: C.mat.alimW }); save(); refresh(); };
    el('h4', null, p, 'Réglages (pour tous les calculs)');
    var mt = el('div', { 'class': 'row' }, p);
    num(mt, 'Alim (W)', C.mat.alimW, function(v){ C.mat.alimW = Math.max(1, +v || 320); }, { min: '1' });
    num(mt, 'Marge (%)', C.mat.marge, function(v){ C.mat.marge = Math.max(0, +v || 0); }, { min: '0' });
    num(mt, 'Ruban / tube maison (W/m)', C.mat.wm, function(v){ C.mat.wm = Math.max(0, +v || 0); }, { min: '0', step: '0.1' });
    num(mt, 'Custom (W/LED)', C.mat.wled, function(v){ C.mat.wled = Math.max(0, +v || 0); }, { min: '0', step: '0.05' });
    num(mt, 'Réinjection tous les (m)', C.mat.rmax, function(v){ C.mat.rmax = Math.max(0.1, +v || 5); }, { min: '0.1', step: '0.5' });
    num(mt, 'Intensité moyenne sur batterie (%)', C.mat.intens, function(v){ C.mat.intens = Math.min(100, Math.max(1, +v || 50)); }, { min: '1', max: '100' });
    if (window.ELEC) ELEC.reglages(p, num, function(){ save(); plDraw(); refresh(); });
    el('div', { 'class': 'mut' }, p, 'Astera : watts de la fiche constructeur (Titan 48 W, Helios 24 W, Hyperion 92 W).');
    if (window.PP_ALIMS) PP_ALIMS.panel(p, refresh);   // bibliothèque d'alims, tension, répartiteur (alims-lib.js)
    if (sc) p.scrollTop = sc; }
  function close(){ stopModes(); var p = $('#ppPan'); if (p) p.remove(); }
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && $('#ppPan') && !LINK && !PLACE) close(); });

  /* ── inspecteur : patch réel de l'élément (sur plusieurs univers s'il le faut) ── */
  var _piC = plInspector; plInspector = function(){ _piC.apply(this, arguments); var it = PL.items[PL.sel]; if (!PL.on || !it || !pixelEl(it)) return;
    var ib = document.getElementById('ib'), box = ib && ib.querySelector('.pli'); if (!box || box.querySelector('.pp-ins')) return;
    var d = el('div', { 'class': 'sep pp-ins' }, box, 'Patch'), s = el('span', { 'class': 'pp-ins' }, box); s.style.cssText = 'font-family:var(--fn);font-size:11px;grid-column:1/-1';
    var np = nPx(it), cp = cpp(it), parts = it.uparts || (it.addr ? [[+it.addr.split('.')[0], +it.addr.split('.')[1], 0, np]] : []);
    s.textContent = (it.chain ? 'Chaîne ' + it.chain + ' · ' : 'pas encore chaîné · ') + (parts.length ? parts.map(function(q){ return 'U' + q[0] + '.' + pad3(q[1]) + '→' + pad3(q[1] + q[3] * cp - 1 + (parts.length === 1 ? Math.min(8, Math.round(+it.xch || 0)) : 0)) + ' (px ' + (q[2] + 1) + '–' + (q[2] + q[3]) + ')'; }).join(' · ') : 'non patché') + ' · ' + Math.round(watts(it)) + ' W';
    function row(lbl){ var l = el('label', { 'class': 'pp-ins' }, box, lbl); l.style.cssText = 'font-size:11px'; var w = el('span', { 'class': 'pp-ins' }, box); return w; }
    if (isAstera(it)){ var w1 = row('Sans fil'), cb = el('input', { type: 'checkbox' }, w1); cb.checked = !!it.crmx; el('span', null, w1, ' CRMX, sur batterie');
      cb.onchange = function(){ if (cb.checked) it.crmx = true; else delete it.crmx; plSave(); plDraw(); refresh(); }; }
    if (!wireless(it)){ var w2 = row('Alimentation'), se = el('select', null, w2); el('option', { value: '' }, se, C.alims.length ? '— non affectée —' : '— (ajouter des alims dans 🔌)'); C.alims.forEach(function(a){ el('option', { value: a.id }, se, a.nom + ' · ' + a.w + ' W'); });
      se.value = it.alim && C.alims.some(function(a){ return a.id === it.alim; }) ? it.alim : ''; se.onchange = function(){ if (se.value) it.alim = se.value; else delete it.alim; plSave(); refresh(); }; } };

  /* ── bouton ── */
  var tg = $('#fdBtn') || $('#plToggle');
  if (tg){ var b = el('button', { type: 'button', id: 'ppBtn', title: 'Contrôleurs, chaînes data, patch automatique, alimentations' }, null, '🔌 Patch & câblage'); tg.parentNode.insertBefore(b, tg.nextSibling); b.onclick = function(){ if ($('#ppPan')) close(); else panel(); }; }
  load();
  document.addEventListener('so-switch', function(){ load(); refresh(); });
  window.PATCH = { compute: function(a){ return compute(a); }, data: function(){ return C; }, panel: panel, watts: function(it){ return watts(it); }, npx: nPx };
})();

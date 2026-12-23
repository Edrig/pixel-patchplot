/* 🗺 Schéma synoptique de câblage : secteur → alims → répartiteur → contrôleurs → sorties → éléments chaînés.
   - liaisons data en couleur par univers, alimentation en paire rouge / noir passée par le haut du schéma (aucun bloc traversé) ;
   - puissance et courant sur chaque bloc, alertes en rouge ;
   - zoom (boutons, Ctrl + molette), déplacement à la souris, défilement au doigt ; export PNG et PDF (impression).
   Tout le texte passe par textContent (noms venus des projets partagés). Exposé en window.PP_SYNO. */
(function(){
  'use strict';
  if (typeof PL === 'undefined' || !window.PATCH) return;
  var NS = 'http://www.w3.org/2000/svg', EFF = 0.9, CTLW = 15, FONT = 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
  var UC = ['#1565C0', '#E65100', '#2E7D32', '#AD1457', '#6A1B9A', '#00838F', '#9E9D24', '#5D4037', '#C62828', '#283593'];
  var PH = '#8D6E63', RED = '#D32F2F', BLK = '#212121', AL = '#C62828', INK = '#1C1408', MID = '#5C4A28';
  function $(s, r){ return (r || document).querySelector(s); }
  function el(tag, attrs, parent, text){ var n = document.createElement(tag); for (var k in attrs || {}) n.setAttribute(k, attrs[k]); if (text != null) n.textContent = text; if (parent) parent.appendChild(n); return n; }
  function sv(tag, a, p, text){ var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); if (text != null) n.textContent = text; if (p) p.appendChild(n); return n; }
  function fr(v, d){ return (Math.round(v * Math.pow(10, d == null ? 1 : d)) / Math.pow(10, d == null ? 1 : d)).toString().replace('.', ','); }
  function cut(s, n){ s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function pad3(n){ return String(n).padStart(3, '0'); }
  function tn(it){ return (T[it.t] || {}).n || it.t; }
  function nm(it){ return String(it.lbl || tn(it)); }
  function isAstera(it){ return ['titan', 'helios', 'hyperion'].indexOf(it.t) >= 0; }
  function wireless(it){ return !!it.crmx && isAstera(it); }
  function cpp(it){ var ty = T[it.t] || {}; return +it.cpp || (ty.tube && ty.tube.cpp) || 3; }
  function voltOf(it){ return window.PP_ALIMS ? PP_ALIMS.voltOf(it) : (it.t === 'ruban' || it.t === 'tubepx' ? 24 : 0); }
  function alimV(a){ return window.PP_ALIMS ? PP_ALIMS.alimV(a) : 0; }
  function proj(){ return String(($('#plGroup') || {}).value || 'pixel-patchplot').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'pixel-patchplot'; }

  /* ── univers de chaque élément, comme le patch automatique (patch.js) ── */
  function unis(res){ var U = {};
    res.outs.forEach(function(r){ var u = r.u0, ch = 1;
      r.items.forEach(function(it){ var np = PATCH.npx(it), cp = cpp(it), fp = np * cp + Math.min(8, Math.max(0, Math.round(+it.xch || 0))), a, b;
        if (!fp){ U[it.uid] = { u: u, ch: ch, u1: u }; return; }
        if (fp <= 512){ if (ch + fp - 1 > 512){ u++; ch = 1; } a = u; b = ch; ch += fp; }
        else { if (ch > 1){ u++; ch = 1; } a = u; b = 1; var per = Math.floor(512 / cp), done = 0; while (done < np){ var k = Math.min(per, np - done); done += k; if (done < np) u++; else ch = 1 + k * cp; } }
        U[it.uid] = { u: a, ch: b, u1: u }; if (ch > 512){ u++; ch = 1; } }); });
    return U; }
  function ucol(u){ var C = PATCH.data(), z = C && C.z0 ? 0 : 1; return UC[((u - z) % UC.length + UC.length) % UC.length]; }

  /* ── modèle du schéma ── */
  function build(){ var res = PATCH.compute(false), C = PATCH.data(), U = unis(res), AL0 = window.PP_ALIMS ? PP_ALIMS.alerts() : [], marge = 1 + (C.mat.marge || 0) / 100;
    var src = [], byId = {};
    (C.alims || []).forEach(function(a){ var s = { a: a, nom: a.nom, items: [], w: 0, v: alimV(a), m: window.PP_ALIMS ? PP_ALIMS.model(a.modele) : null, rep: window.PP_ALIMS ? PP_ALIMS.rep(a.rep) : null, al: [] }; src.push(s); byId[a.id] = s; });
    AL0.forEach(function(x){ var s = byId[x.a.id]; if (s) s.al.push(x.t.replace(/^alim « [^»]*» (: )?/, '')); });
    var vir = null, pbx = null;
    PL.items.forEach(function(it){ if (!PATCH.npx(it) || wireless(it)) return; var w = PATCH.watts(it), s = it.alim && byId[it.alim];
      if (!s){ if (isAstera(it)){ if (!pbx){ pbx = { nom: 'PowerBox Astera', pb: true, items: [], w: 0, al: [] }; } s = pbx; }
        else { if (!vir){ vir = { nom: 'Alims à prévoir', virt: true, items: [], w: 0, al: [] }; } s = vir; } }
      s.items.push(it); s.w += w; });
    if (vir){ vir.n = Math.ceil(vir.w * marge / Math.max(1, C.mat.alimW)); var vs = {}; vir.items.forEach(function(it){ var v = voltOf(it); if (v) vs[v] = 1; }); vir.vs = Object.keys(vs).map(Number); vir.v = vir.vs.length === 1 ? vir.vs[0] : 0; src.push(vir); }
    if (pbx){ pbx.n = Math.ceil(pbx.items.length / 10); src.push(pbx); }
    src.forEach(function(s){ if (s.virt || s.pb) return; s.over = s.w * marge > s.a.w; if (s.over) s.al.unshift('trop chargée : ' + Math.round(s.w * marge) + ' W avec la marge pour ' + s.a.w + ' W'); });
    var groups = [];
    C.nodes.forEach(function(n){ var outs = res.outs.filter(function(r){ return r.n === n; }); groups.push({ n: n, outs: outs }); });
    var free = res.free.slice();
    var ledW = src.reduce(function(t, s){ return t + s.w; }, 0), secW = ledW / EFF + CTLW * C.nodes.length;
    return { badIt: AL0.map(function(q){ return q.it; }).filter(Boolean), res: res, C: C, U: U, src: src, groups: groups, free: free, secW: secW, marge: marge }; }

  /* ── dessin ── */
  function draw(M){ var nS = M.src.length, hasRep = M.src.some(function(s){ return s.rep; });
    var SW = 150, AW = 225, RW = 150, KW = 175, OW = 165, EW = 210, EH = 64, EG = 8, GG = 22, SH = 92, SG = 16, LANE = 9;
    var x = 20, X = {}; X.sec = x; x += SW + 40; X.src = x; x += AW + 30; if (hasRep){ X.rep = x; x += RW + 20; }
    X.chA = x; x += 18 + nS * LANE; X.ctl = x; x += KW + 30; X.out = x; x += OW + 20; X.chB = x; x += 24 + nS * LANE; X.el = x; x += EW + 30; var W = x;
    var y0 = 46 + nS * LANE + 18;
    var svg = sv('svg', { xmlns: NS, 'font-family': FONT, 'font-size': '11', role: 'img', 'aria-label': 'Schéma synoptique de câblage' }), gL = sv('g', null, svg), gB = sv('g', null, svg);
    function head(xx, w, t){ sv('text', { x: xx + w / 2, y: 22, 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '700', fill: MID, 'letter-spacing': '.06em' }, svg, t); }
    head(X.sec, SW, 'SECTEUR'); head(X.src, AW, 'ALIMENTATIONS'); if (hasRep) head(X.rep, RW, 'RÉPARTITEURS'); head(X.ctl, KW, 'CONTRÔLEURS'); head(X.out, OW, 'SORTIES'); head(X.el, EW, 'ÉLÉMENTS');
    function block(xx, yy, w, h, lines, o){ o = o || {}; var g = sv('g', null, gB);
      sv('rect', { x: xx, y: yy, width: w, height: h, rx: 6, fill: o.fill || '#FFFFFF', stroke: o.bad ? AL : (o.stroke || INK), 'stroke-width': o.bad ? 2 : 1.2, 'stroke-dasharray': o.dash || 'none' }, g);
      if (o.tag) sv('rect', { x: xx, y: yy, width: 6, height: h, rx: 3, fill: o.tag }, g);
      var ty = yy + 16; lines.forEach(function(L, i){ if (ty > yy + h - 4) return; var bad = typeof L === 'object' && L.bad, t = typeof L === 'object' ? L.t : L;
        sv('text', { x: xx + (o.tag ? 12 : 8), y: ty, 'font-size': i ? '10.5' : '12', 'font-weight': i ? '400' : '700', fill: bad ? AL : (i ? MID : INK) }, g, cut(t, Math.floor((w - 14) / (i ? 5.6 : 6.8)))); ty += i ? 14 : 16; });
      return g; }
    function line(pts, a){ return sv('polyline', Object.assign({ points: pts.map(function(p){ return p[0] + ',' + p[1]; }).join(' '), fill: 'none', 'stroke-linejoin': 'round' }, a), gL); }
    function pair(pts){ line(pts, { stroke: RED, 'stroke-width': 2 }); line(pts.map(function(p){ return [p[0] + 3, p[1] + 3]; }), { stroke: BLK, 'stroke-width': 1.4 }); }

    // éléments, groupés par sortie ; sorties et contrôleurs alignés sur leurs groupes
    var y = y0, pos = {}, maxY = y0;
    function elBlock(it, yy, r){ var u = M.U[it.uid], np = PATCH.npx(it), w = PATCH.watts(it), v = voltOf(it), wl = wireless(it), ast = isAstera(it);
      var s = M.src.find(function(z){ return z.items.indexOf(it) >= 0; }), bad = M.badIt.indexOf(it) >= 0;
      var l3 = wl ? '📶 sans fil · batterie' : (ast ? 'via PowerBox' : (v ? v + ' V' : 'tension ?') + (v && w ? ' · ≈ ' + fr(w / v) + ' A' : '')) + (s && !s.virt && !s.pb ? ' · ⚡ ' + s.nom : '');
      block(X.el, yy, EW, EH, [nm(it), tn(it) + ' · ' + np + ' px · ' + Math.round(wl ? 0 : w) + ' W', r && u ? 'U' + u.u + '.' + pad3(u.ch) + (u.u1 > u.u ? ' → U' + u.u1 : '') : (r ? '' : 'pas de chaîne data'), { t: l3, bad: bad }], { tag: r && u ? ucol(u.u) : '#BDBDBD', bad: bad });
      pos[it.uid] = yy; }
    M.groups.forEach(function(G){ var gy = y;
      G.outs.forEach(function(r){ var oy = y;
        r.items.forEach(function(it, i){ elBlock(it, y, r); y += EH + EG; });
        var oh = Math.max(EH, y - EG - oy), amp = r.amp != null ? r.amp : 0;
        block(X.out, oy, OW, oh, ['Sortie ' + r.o, 'U' + r.u0 + (r.u1 > r.u0 ? '–' + r.u1 : '') + ' · ' + r.px + ' px', Math.round(r.w) + ' W' + (amp > 0.05 ? ' · ≈ ' + fr(amp) + ' A' : ''), r.alerts.length ? { t: '⚠ ' + r.alerts.length + ' alerte' + (r.alerts.length > 1 ? 's' : ''), bad: true } : fr(r.cable) + ' m de data'], { tag: ucol(r.u0), bad: r.alerts.length > 0 });
        // data : sortie → 1er élément, puis élément → élément (crochet à droite)
        r.items.forEach(function(it, i){ var u = M.U[it.uid], c = u ? ucol(u.u) : '#999', ey = pos[it.uid];
          if (!i) line([[X.out + OW, ey + 14], [X.el, ey + 14]], { stroke: c, 'stroke-width': 2.4 });
          else { var py = pos[r.items[i - 1].uid]; line([[X.el + EW, py + EH / 2], [X.el + EW + 14, py + EH / 2], [X.el + EW + 14, ey + 14], [X.el + EW, ey + 14]], { stroke: c, 'stroke-width': 2.4 }); }
          sv('circle', { cx: X.el, cy: ey + 14, r: 3, fill: c }, gB); });
        y += GG - EG; });
      var n = G.n, kh = Math.max(76, y - gy - (G.outs.length ? GG : 0)), u0 = G.outs.length ? G.outs[0].u0 : n.u0, u1 = G.outs.reduce(function(m, r){ return Math.max(m, r.u1); }, u0);
      block(X.ctl, gy, KW, kh, [n.nom, n.modele || 'contrôleur pixel', (n.proto === 'sacn' ? 'sACN' : 'Art-Net') + (n.ip ? ' · ' + n.ip : ''), G.outs.length ? 'U' + u0 + (u1 > u0 ? '–' + u1 : '') + ' · ' + G.outs.length + '/' + n.outs + ' sorties' : 'aucune sortie chaînée', '≈ ' + CTLW + ' W (électronique)'], { fill: '#1C1A2B0D' });
      G.outs.forEach(function(r){ var oy = pos[r.items[0].uid]; line([[X.ctl + KW, oy + 14], [X.out, oy + 14]], { stroke: ucol(r.u0), 'stroke-width': 2.4 }); });
      if (!G.outs.length) y += 76 + GG; });
    if (M.free.length){ sv('text', { x: X.el, y: y + 4, 'font-size': '11', 'font-weight': '700', fill: AL }, svg, 'Non câblés (pas de chaîne data)'); y += 12;
      M.free.forEach(function(it){ elBlock(it, y, null); y += EH + EG; }); }
    maxY = Math.max(maxY, y);

    // sources, répartiteurs, secteur
    var sy = y0;
    M.src.forEach(function(s, k){ var L, ld = s.v ? s.w / s.v : 0;
      if (s.virt) L = [s.nom, (s.n || 0) + ' × ' + M.C.mat.alimW + ' W (réglages)', s.v ? s.v + ' V' : (s.vs.length ? s.vs.join(' / ') + ' V' : 'tension des éléments'), 'charge ' + Math.round(s.w) + ' W' + (ld ? ' · ≈ ' + fr(ld) + ' A' : ''), s.items.length + ' élément' + (s.items.length > 1 ? 's' : '') + ' non affecté' + (s.items.length > 1 ? 's' : '')];
      else if (s.pb) L = [s.nom, s.n + ' PowerBox (10 tubes au plus)', 'sur le secteur, data + alim', 'charge ' + Math.round(s.w) + ' W', s.items.length + ' tube' + (s.items.length > 1 ? 's' : '')];
      else { var imax = s.m ? s.m.a : (s.v ? s.a.w / s.v : 0); L = [s.nom, s.m ? 'Mean Well ' + s.m.n + ' · ' + s.m.ip : 'saisie libre', (s.v ? s.v + ' V · ' : 'tension ? · ') + s.a.w + ' W' + (imax ? ' · ' + fr(imax) + ' A max' : ''), 'charge ' + Math.round(s.w) + ' W' + (ld ? ' · ' + fr(ld) + ' A' : '') + ' · ' + s.items.length + ' élément' + (s.items.length > 1 ? 's' : ''), { t: 'avec la marge (+' + Math.round((M.marge - 1) * 100) + ' %) : ' + Math.round(s.w * M.marge) + ' / ' + s.a.w + ' W', bad: s.over }].concat(s.al.filter(function(t){ return !/^trop chargée/.test(t); }).slice(0, 1).map(function(t){ return { t: '⚠ ' + t, bad: true }; })); }
      var h = SH + (L.length > 5 ? 14 : 0); s.y = sy; s.h = h;
      block(X.src, sy, AW, h, L, { bad: s.al.length > 0, dash: s.virt ? '5 3' : 'none', fill: s.pb ? '#F3F0FF' : '#FFFFFF' });
      var ex = X.src + AW, ey = sy + 52;
      if (s.rep){ var R = s.rep, ra = ld; block(X.rep, sy, RW, 64, [R.pos + ' départs · ' + R.a + ' A', { t: s.items.length + ' / ' + R.pos + ' départs utilisés', bad: s.items.length > R.pos }, { t: '≈ ' + fr(ra) + ' / ' + R.a + ' A', bad: ra > R.a }], { bad: s.items.length > R.pos || ra > R.a });
        pair([[ex, ey], [X.rep, ey]]); ex = X.rep + RW; }
      // tronc : sortie de l'alim → couloir A → voie du haut → couloir B → descente vers les éléments
      var lane = 40 + k * LANE, xa = X.chA + 8 + k * LANE, xb = X.chB + 10 + k * LANE, ys = s.items.map(function(it){ return pos[it.uid] + EH - 14; }).filter(function(v){ return v != null && !isNaN(v); });
      if (ys.length){ var yl = Math.max.apply(null, ys); pair([[ex, ey], [xa, ey], [xa, lane], [xb, lane], [xb, yl]]);
        ys.forEach(function(yy){ pair([[xb, yy], [X.el - 3, yy]]); }); }
      sy += h + SG; });
    var srcBot = M.src.length ? sy - SG : y0 + 90, secH = 78, secY = M.src.length ? Math.max(y0, (y0 + srcBot) / 2 - secH / 2) : y0;
    block(X.sec, secY, SW, secH, ['Secteur 230 V', '≈ ' + Math.round(M.secW) + ' W au secteur', '≈ ' + fr(M.secW / 230) + ' A en mono', 'rendement alims 90 %'], { fill: '#EFEBE9', stroke: PH });
    M.src.forEach(function(s){ var yy = s.y + 18, xm = X.sec + SW + 20; line([[X.sec + SW, secY + secH / 2], [xm, secY + secH / 2], [xm, yy], [X.src, yy]], { stroke: PH, 'stroke-width': 2 }); });
    maxY = Math.max(maxY, sy, secY + secH + 20);
    var H = Math.ceil(maxY + 20);
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.insertBefore(sv('rect', { x: 0, y: 0, width: W, height: H, fill: '#FBF7EE' }), svg.firstChild);
    return { svg: svg, W: W, H: H }; }

  /* ── fenêtre ── */
  var CSS = '.syn-ov{position:fixed;inset:0;z-index:9000;background:rgba(20,14,4,.45);display:flex;align-items:center;justify-content:center;padding:12px}'
    + '.syn-box{background:var(--bg,#FBF7EE);color:var(--ink,#1C1408);width:min(1400px,100%);height:100%;display:flex;flex-direction:column;border-radius:10px;box-shadow:0 10px 40px rgba(0,0,0,.35);overflow:hidden;font:13px system-ui,sans-serif}'
    + '.syn-hd{display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid #D8CBA8;flex-wrap:wrap}.syn-hd b{margin-right:auto}'
    + '.syn-hd button{font:inherit;font-size:13px;padding:5px 9px;border:1px solid #C8B888;background:transparent;color:inherit;border-radius:6px;cursor:pointer;min-height:32px}.syn-hd .syn-z{min-width:32px}'
    + '.syn-info{padding:6px 12px;font-size:12px;display:grid;gap:3px;border-bottom:1px solid #E2D6B8;max-height:28vh;overflow:auto}.syn-info .al{color:#B3261E}.syn-info .mut{opacity:.8}'
    + '.syn-lg{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center}.syn-lg i{display:inline-block;width:18px;height:0;border-top:3px solid;vertical-align:middle;margin-right:4px}'
    + '.syn-sc{flex:1;overflow:auto;background:#EDE6D3;cursor:grab;-webkit-overflow-scrolling:touch}.syn-sc.drag{cursor:grabbing;user-select:none}.syn-sc svg{display:block;margin:8px}'
    + '.syn-empty{padding:30px 16px;text-align:center;font-size:14px}'
    + '@media (max-width:640px){.syn-ov{padding:0}.syn-box{border-radius:0}.syn-hd button{padding:4px 7px}}'
    + '.syn-print{display:none}';
  el('style', null, document.head).textContent = CSS;
  var OV = null, SC = null, CUR = null, S = 1;
  function setScale(k){ if (!CUR) return; S = Math.min(3, Math.max(0.2, k)); CUR.svg.setAttribute('width', Math.round(CUR.W * S)); CUR.svg.setAttribute('height', Math.round(CUR.H * S)); var z = $('.syn-pct', OV); if (z) z.textContent = Math.round(S * 100) + ' %'; }
  function fit(){ if (!CUR || !SC) return; setScale(Math.min(1, (SC.clientWidth - 20) / CUR.W, (SC.clientHeight - 20) / CUR.H)); }
  function open(){ close(); var M = build();
    OV = el('div', { 'class': 'syn-ov', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Schéma synoptique de câblage' }, document.body);
    var bx = el('div', { 'class': 'syn-box' }, OV), hd = el('div', { 'class': 'syn-hd' }, bx); el('b', null, hd, '🗺 Synoptique de câblage');
    function bt(t, f, a){ var b = el('button', Object.assign({ type: 'button' }, a || {}), hd, t); b.onclick = f; return b; }
    var info = el('div', { 'class': 'syn-info' }, bx), hasEl = PL.items.some(function(it){ return PATCH.npx(it) > 0; });
    if (!hasEl && !M.C.nodes.length){ bt('✕', close, { 'aria-label': 'Fermer' }); info.remove(); el('div', { 'class': 'syn-empty' }, bx, 'Rien à dessiner : pose des éléments (tubes, rubans…) sur le plan, puis ajoute un contrôleur et des alims dans 🔌 Patch & câblage.'); bind(); return; }
    bt('−', function(){ setScale(S / 1.25); }, { 'class': 'syn-z', 'aria-label': 'Dézoomer' }); el('span', { 'class': 'syn-pct', style: 'font-size:12px;min-width:42px;text-align:center' }, hd, '100 %');
    bt('+', function(){ setScale(S * 1.25); }, { 'class': 'syn-z', 'aria-label': 'Zoomer' }); bt('Ajuster', fit, { title: 'Tout le schéma à l\'écran' }); bt('100 %', function(){ setScale(1); });
    bt('⬇ PNG', png, { title: 'Image du schéma (haute définition)' }); bt('🖨 PDF', printIt, { title: 'Imprimer ou enregistrer en PDF' }); bt('✕', close, { 'aria-label': 'Fermer' });
    var lg = el('div', { 'class': 'syn-lg' }, info), us = {}; M.res.outs.forEach(function(r){ for (var u = r.u0; u <= r.u1; u++) us[u] = 1; });
    Object.keys(us).map(Number).sort(function(a, b){ return a - b; }).slice(0, 16).forEach(function(u){ var s = el('span', null, lg), i = el('i', null, s); i.style.borderColor = ucol(u); s.appendChild(document.createTextNode('U' + u)); });
    [['data par univers', null], ['+ alim', RED], ['− alim', BLK], ['230 V', PH]].forEach(function(q){ if (!q[1]) return; var s = el('span', null, lg), i = el('i', null, s); i.style.borderColor = q[1]; s.appendChild(document.createTextNode(q[0])); });
    if (!M.C.nodes.length) el('div', { 'class': 'mut' }, info, 'Aucun contrôleur : les liaisons data apparaîtront quand tu en ajouteras un (🔌 Patch & câblage → + Contrôleur).');
    if (!M.C.alims.length) el('div', { 'class': 'mut' }, info, 'Aucune alim déclarée : le schéma montre les alims calculées avec les réglages. Ajoute tes alims dans 🔌 Patch & câblage pour les répartir et contrôler la tension.');
    var al = []; M.res.outs.forEach(function(r){ r.alerts.forEach(function(a){ al.push(r.n.nom + ' · sortie ' + r.o + ' : ' + a); }); }); M.src.forEach(function(s){ if (s.over) al.push('alim « ' + s.nom + ' » ' + s.al[0]); }); (window.PP_ALIMS ? PP_ALIMS.alerts() : []).forEach(function(x){ al.push(x.t); });
    al.slice(0, 6).forEach(function(a){ el('div', { 'class': 'al' }, info, '⚠ ' + a); }); if (al.length > 6) el('div', { 'class': 'al' }, info, '… et ' + (al.length - 6) + ' autre(s) alerte(s) : voir 🧰 Outils → Contrôle');
    SC = el('div', { 'class': 'syn-sc' }, bx); CUR = draw(M); SC.appendChild(CUR.svg);
    var k0 = Math.max(innerWidth < 700 ? 0.75 : 0.55, Math.min(1, (SC.clientWidth - 20) / CUR.W)); setScale(k0);
    SC.addEventListener('wheel', function(e){ if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); setScale(S * (e.deltaY < 0 ? 1.12 : 1 / 1.12)); }, { passive: false });
    SC.addEventListener('pointerdown', function(e){ if (e.pointerType !== 'mouse' || e.button) return; var x0 = e.clientX, y0 = e.clientY, l0 = SC.scrollLeft, t0 = SC.scrollTop; SC.classList.add('drag');
      function mv(ev){ SC.scrollLeft = l0 - (ev.clientX - x0); SC.scrollTop = t0 - (ev.clientY - y0); }
      function up(){ SC.classList.remove('drag'); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); }
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); });
    bind(); }
  function bind(){ OV.addEventListener('click', function(e){ if (e.target === OV) close(); }); window.addEventListener('keydown', esck, true); }
  function esck(e){ if (e.key === 'Escape'){ e.stopPropagation(); close(); } }
  function close(){ if (OV) OV.remove(); OV = null; SC = null; CUR = null; window.removeEventListener('keydown', esck, true); }

  /* ── export PNG ── */
  function png(){ if (!CUR) return; var k = Math.min(2, 8000 / CUR.W, 8000 / CUR.H, Math.sqrt(36e6 / (CUR.W * CUR.H))), c = CUR.svg.cloneNode(true);
    c.setAttribute('width', Math.round(CUR.W * k)); c.setAttribute('height', Math.round(CUR.H * k));
    var img = new Image(); img.onload = function(){ var cv = document.createElement('canvas'); cv.width = Math.round(CUR ? CUR.W * k : img.width); cv.height = Math.round(CUR ? CUR.H * k : img.height); var g = cv.getContext('2d'); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
      cv.toBlob(function(b){ if (!b) return; var a = el('a', { href: URL.createObjectURL(b), download: proj() + '_synoptique.png' }, document.body); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 800); }, 'image/png'); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c)); }

  /* ── export PDF : impression de la page, schéma seul, A3 paysage ── */
  function printIt(){ if (!CUR) return; var d = el('div', { 'class': 'syn-print' }, document.body), c = CUR.svg.cloneNode(true);
    el('h2', { style: 'font:700 15px system-ui,sans-serif;margin:0 0 4px' }, d, (($('#plGroup') || {}).value || 'Pixel PatchPlot') + ' — synoptique de câblage');
    el('p', { style: 'font:10px system-ui,sans-serif;margin:0 0 6px' }, d, 'Pixel PatchPlot · ' + new Date().toLocaleString('fr-FR') + ' · data en couleur par univers, alimentation en rouge (+) / noir (−), 230 V en marron');
    c.removeAttribute('width'); c.removeAttribute('height'); c.setAttribute('style', 'width:100%;height:auto;max-height:180mm'); d.appendChild(c);
    var st = el('style', null, document.head); st.textContent = '@page{size:A3 landscape;margin:10mm}@media print{body.syn-printing>*:not(.syn-print){display:none!important}.syn-print{display:block!important}}';
    document.body.classList.add('syn-printing');
    var done = function(){ document.body.classList.remove('syn-printing'); d.remove(); st.remove(); window.removeEventListener('afterprint', done); }; window.addEventListener('afterprint', done);
    setTimeout(function(){ window.print(); setTimeout(done, 1500); }, 60); }

  window.PP_SYNO = { open: open, close: close, build: build, draw: function(){ return draw(build()); } };
})();

/* 🧰 Outils de régie, calculés sur l'implantation et son patch (idées reprises du plan feu, adaptées aux tubes LED) :
   ✅ Contrôle : éléments non câblés ou non patchés, canaux qui se chevauchent, sorties et alims surchargées, pannes ; un clic ouvre l'élément.
   ⚡ Phases : alimentations et contrôleurs répartis sur L1 / L2 / L3 (auto ou à la main), calibre, déséquilibre, neutre.
   🌐 Réseau : contrôleurs, univers, Art-Net (net.sub.uni) et sACN, canaux utilisés, adresses IP (gardées sur cet appareil).
   🏷 Étiquettes : éléments (avec QR), contrôleurs, alims, câbles data ; planches Avery, Brother, Dymo, rubans, papier à découper.
   Tout reste dans le navigateur ; CSV et impression / PDF pour chaque feuille. */
(function(){
  'use strict';
  if (typeof PL === 'undefined' || !window.PATCH || !window.EXPORTS) return;
  var V = 230, EFF = .9;   // 230 V par phase ; alimentations LED ≈ 90 % de rendement
  function $(s, r){ return (r || document).querySelector(s); }
  function el(tag, a, p, txt){ var n = document.createElement(tag); if (a) for (var k in a) if (a[k] != null) n.setAttribute(k, a[k]); if (txt != null) n.textContent = txt; if (p) p.appendChild(n); return n; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ls(k, v){ try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch(e){ return null; } }
  function lj(k, d){ try { var o = JSON.parse(ls(k) || ''); return o && typeof o === 'object' ? o : d; } catch(e){ return d; } }
  function nf(x, d){ return (+x).toFixed(d == null ? 1 : d).replace('.', ','); }
  function K(s){ return 'ot-' + s + ':' + PL.KEY; }
  function tn(it){ return (T[it.t] || {}).n || it.t; }
  function nm(it){ return String(it.lbl || tn(it)); }
  function dl(name, text){ var a = el('a', { href: URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' })), download: name }, document.body); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 800); }
  function csv(rows){ return '\ufeff' + rows.map(function(r){ return r.map(function(c){ c = String(c == null ? '' : c); if (/^[=+@\t\r]/.test(c) || /^-(?![\d.,])/.test(c)) c = "'" + c; return /[;"\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(';'); }).join('\n'); }
  function proj(){ return String(($('#plGroup') || {}).value || 'pixel-patchplot').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'pixel-patchplot'; }
  function pixelEl(it){ return PATCH.npx(it) > 0; }
  function wl(it){ return !!it.crmx && /^(titan|helios|hyperion)$/.test(it.t); }   // Astera sans fil (CRMX, sur batterie)
  function pick(it){ var i = PL.items.indexOf(it); if (i < 0) return; close(); if (!PL.on && typeof show === 'function') show('sol'); PL.sel = i; PL.msel = []; plDraw(); if (typeof plInspector === 'function') plInspector(); }

  /* ── fenêtre ── */
  var CSS = '.ot-ov{position:fixed;inset:0;z-index:9000;background:rgba(20,14,4,.45);display:flex;align-items:center;justify-content:center;padding:12px}'
    + '.ot-box{background:var(--bg,#FBF7EE);color:var(--ink,#1C1408);width:min(1100px,100%);max-height:100%;display:flex;flex-direction:column;border-radius:10px;box-shadow:0 10px 40px rgba(0,0,0,.35);overflow:hidden}'
    + '.ot-hd{display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid #D8CBA8;flex-wrap:wrap}.ot-hd b{margin-right:6px}.ot-hd .ot-x{margin-left:auto}'
    + '.ot-tabs{display:flex;gap:4px;flex-wrap:wrap}.ot-tabs button,.ot-bt{font:inherit;font-size:13px;padding:5px 9px;border:1px solid #C8B888;background:transparent;color:inherit;border-radius:6px;cursor:pointer;min-height:32px}.ot-tabs button[aria-selected=true]{background:#1C1408;color:#FBF7EE;border-color:#1C1408}'
    + '.ot-bd{overflow:auto;padding:10px 12px;font-size:13px}.ot-bd table{border-collapse:collapse;width:100%;margin:6px 0}.ot-bd th,.ot-bd td{border-bottom:1px solid #E2D6B8;padding:4px 6px;text-align:left;vertical-align:top}.ot-bd th{font-size:11px;text-transform:uppercase;letter-spacing:.04em;opacity:.75}'
    + '.ot-bd input,.ot-bd select{font:inherit;font-size:13px;padding:3px 5px;border:1px solid #C8B888;border-radius:5px;background:#fff;color:#1C1408;max-width:100%}.ot-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:6px 0}'
    + '.ot-note{font-size:12px;opacity:.8;margin:6px 0}.ot-warn{color:#B3261E;font-weight:600}.ot-ok{color:#1A6B1A;font-weight:600}.ot-mono{font-family:DM Mono,ui-monospace,monospace}'
    + '.ot-ph{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.ot-ph>div{border:1px solid #D8CBA8;border-radius:8px;padding:8px}.ot-ph big{font-size:22px;font-weight:700;display:block}'
    + '.ot-bd tr.ot-go{cursor:pointer}.ot-bd tr.ot-go:hover td{background:rgba(201,162,39,.15)}.ot-lpv{overflow:hidden;padding:2px;margin:6px 0}'
    + '@media (max-width:640px){.ot-ph{grid-template-columns:1fr}.ot-ov{padding:0}.ot-box{border-radius:0;height:100%}}'
    + '@media print{body.ot-printing>*:not(.ot-print){display:none!important}.ot-print{display:block!important;color:#000;font:12px system-ui,sans-serif}.ot-print table{border-collapse:collapse;width:100%}.ot-print th,.ot-print td{border-bottom:1px solid #999;padding:3px 5px;text-align:left}}'
    + '.ot-print{display:none}';
  el('style', null, document.head).textContent = CSS;
  function printHTML(title, html){ var d = el('div', { 'class': 'ot-print' }, document.body); d.innerHTML = '<h2>' + esc(title) + '</h2>' + html + '<p style="font-size:10px">' + esc((($('#plGroup') || {}).value || 'Pixel PatchPlot') + ' · ' + new Date().toLocaleString('fr-FR')) + '</p>'; printNow(d); }
  function printNow(d){ document.body.classList.add('ot-printing'); var done = function(){ document.body.classList.remove('ot-printing'); d.remove(); window.removeEventListener('afterprint', done); }; window.addEventListener('afterprint', done); setTimeout(function(){ window.print(); setTimeout(done, 1500); }, 60); }
  function table(p, rows, go){ var t = el('table', null, p), h = el('tr', null, el('thead', null, t)), b = el('tbody', null, t); rows[0].forEach(function(c){ el('th', null, h, String(c)); });
    rows.slice(1).forEach(function(r, i){ var tr = el('tr', go && go[i] ? { 'class': 'ot-go', title: 'Ouvrir dans l\'inspecteur' } : null, b); r.forEach(function(c){ el('td', null, tr, String(c == null ? '' : c)); }); if (go && go[i]) tr.onclick = function(){ pick(go[i]); }; }); return t; }
  function tHTML(rows){ var d = document.createElement('div'); table(d, rows); return d.innerHTML; }
  function btns(p, list){ var r = el('div', { 'class': 'ot-row' }, p); list.forEach(function(b){ var x = el('button', { type: 'button', 'class': 'ot-bt' }, r, b[0]); x.onclick = b[1]; }); return r; }
  function outs(p, title, file, rows){ btns(p, [['⬇ CSV', function(){ dl(file + '-' + proj() + '.csv', csv(rows)); }], ['🖨 Imprimer / PDF', function(){ printHTML(title, tHTML(rows)); }]]); }

  var TABS = [['chk', '✅ Contrôle'], ['ph', '⚡ Phases'], ['net', '🌐 Réseau'], ['lbl', '🏷 Étiquettes']], R = {}, OV = null, BODY = null, CUR = ls('ot-tab') || 'chk';
  function open(tab){ if (OV) OV.remove();
    OV = el('div', { 'class': 'ot-ov', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Outils' }, document.body); var bx = el('div', { 'class': 'ot-box' }, OV), hd = el('div', { 'class': 'ot-hd' }, bx);
    el('b', null, hd, '🧰 Outils'); var tb = el('div', { 'class': 'ot-tabs', role: 'tablist' }, hd);
    TABS.forEach(function(t){ var b = el('button', { type: 'button', role: 'tab', 'data-t': t[0] }, tb, t[1]); b.onclick = function(){ go(t[0]); }; });
    var x = el('button', { type: 'button', 'class': 'ot-bt ot-x', 'aria-label': 'Fermer' }, hd, '✕'); x.onclick = close;
    BODY = el('div', { 'class': 'ot-bd' }, bx); OV.addEventListener('click', function(e){ if (e.target === OV) close(); }); window.addEventListener('keydown', esck, true);
    go(TABS.some(function(t){ return t[0] === tab; }) ? tab : TABS.some(function(t){ return t[0] === CUR; }) ? CUR : 'chk'); }
  function esck(e){ if (e.key === 'Escape') close(); }
  function close(){ if (OV) OV.remove(); OV = null; window.removeEventListener('keydown', esck, true); }
  function go(t){ CUR = t; ls('ot-tab', t); OV.querySelectorAll('.ot-tabs button').forEach(function(b){ b.setAttribute('aria-selected', b.getAttribute('data-t') === t ? 'true' : 'false'); });
    BODY.innerHTML = ''; try { R[t](BODY); } catch(e){ BODY.textContent = 'Erreur : ' + e.message; if (window.console) console.warn(e); } }

  /* ── occupation des canaux par univers (patch auto et adresses à la main) ── */
  function occupancy(){ var by = {}, P = EXPORTS.pixels();
    P.px.forEach(function(q){ var U = by[q.u] = by[q.u] || { ch: {}, its: [], max: 0 }; if (U.its.indexOf(q.it) < 0) U.its.push(q.it);
      var a = q.ch, b = q.ch + q.cp - 1; if (q.i === 0 && q.xo) a = q.base;   // canaux en plus avant les pixels
      for (var c = a; c <= b; c++){ (U.ch[c] = U.ch[c] || []).indexOf(q.it) < 0 && U.ch[c].push(q.it); } U.max = Math.max(U.max, b); });
    Object.keys(by).forEach(function(u){ var U = by[u], ov = [], seen = {}; U.used = Object.keys(U.ch).length;
      Object.keys(U.ch).forEach(function(c){ var L = U.ch[c]; if (L.length > 1){ var k = L.map(function(it){ return it.uid; }).sort().join('|'); if (!seen[k]){ seen[k] = +c; ov.push({ c: +c, its: L }); } } }); U.ov = ov; });
    return { by: by, miss: P.miss }; }

  /* ── ✅ contrôle ── */
  R.chk = function(p){ var res = PATCH.compute(false), C = PATCH.data(), O = occupancy(), rows = [['', 'Quoi', 'Élément', 'Correction']], go = [], E = window.ELEC;
    function add(g, t, it, fx){ rows.push([g, t, it ? nm(it) + ' · ' + tn(it) : '', fx || (E ? E.fix(t.replace(/^.*? · sortie \d+ : /, '')) : '')]); go.push(it || null); }
    res.outs.forEach(function(r){ r.alerts.forEach(function(a, i){ add('⚠', r.n.nom + ' · sortie ' + r.o + ' : ' + a, (r.ael && r.ael[i]) || r.items[0], r.fx && r.fx[i]); }); });
    (res.elec || []).forEach(function(a){ add('⚡', a.t, a.it, a.fix); });
    res.free.forEach(function(it){ if (!wl(it)) add('⚠', 'non câblé sur un contrôleur (pas de chaîne data)', it); });
    if (window.PP_ALIMS) PP_ALIMS.alerts().forEach(function(x){ add('⚠', x.t, x.it); });   // tension des alims, répartiteurs (alims-lib.js)
    O.miss.forEach(function(it){ add('⚠', 'sans adresse DMX (⚡ Patcher ou adresse à la main)', it); });
    Object.keys(O.by).forEach(function(u){ var U = O.by[u]; U.ov.forEach(function(o){ add('⚠', 'U' + u + ' : canal ' + o.c + ' utilisé par ' + o.its.map(nm).join(' et '), o.its[0]); }); if (U.max > 512) add('⚠', 'U' + u + ' : dépasse 512 canaux', U.its[U.its.length - 1]); });
    res.byAlim.forEach(function(b){ if (b.over) add('⚠', 'alim « ' + b.a.nom + ' » : ' + Math.round(b.w) + ' W pour ' + b.a.w + ' W (marge ' + C.mat.marge + ' % comprise)', null); });
    var pn = window.PANNES ? PANNES.all() : {}; PL.items.forEach(function(it){ var q = pn['I:' + it.uid]; if (q) add('🔧', 'panne : ' + q.t, it); });
    var n = rows.length - 1;
    el('p', { 'class': n ? 'ot-warn' : 'ot-ok' }, p, n ? n + ' point' + (n > 1 ? 's' : '') + ' à vérifier · clic sur une ligne = ouvrir l\'élément' : '✓ Rien à signaler : tout est câblé, patché, sans chevauchement ni surcharge.');
    if (n) table(p, rows, go); outs(p, 'Contrôle de l\'installation', 'controle', rows);
    el('p', { 'class': 'ot-note' }, p, PL.items.filter(pixelEl).length + ' éléments pixel · ' + res.totPx + ' pixels câblés · ' + Math.round(res.totW) + ' W de LED · ' + C.nodes.length + ' contrôleur' + (C.nodes.length > 1 ? 's' : '') + '.'); };

  /* ── ⚡ phases ── */
  function units(){ var res = PATCH.compute(false), C = PATCH.data(), U = [];
    res.byAlim.forEach(function(b){ if (b.n) U.push({ id: 'A' + b.a.id, lbl: b.a.nom + ' (' + b.a.w + ' W)', w: b.w / EFF, n: b.n, z: 'Alim' }); });
    PL.items.forEach(function(it){ if (!pixelEl(it) || wl(it) || (it.alim && C.alims.some(function(a){ return a.id === it.alim; }))) return; var w = PATCH.watts(it); if (w) U.push({ id: 'E' + it.uid, lbl: nm(it) + ' (sans alim affectée)', w: w / EFF, n: 1, z: 'Élément', it: it }); });
    C.nodes.forEach(function(n){ U.push({ id: 'N' + n.id, lbl: n.nom + ' · ' + n.modele, w: 15, n: 0, z: 'Contrôleur' }); });
    return U; }
  function phases(U){ var man = lj(K('ph'), {}), P = { L1: 0, L2: 0, L3: 0 };
    U.forEach(function(u){ if (/^L[123]$/.test(man[u.id])){ u.ph = man[u.id]; u.man = 1; P[u.ph] += u.w; } });
    U.filter(function(u){ return !u.ph; }).sort(function(a, b){ return b.w - a.w; }).forEach(function(u){ var best = ['L1', 'L2', 'L3'].sort(function(a, b){ return P[a] - P[b]; })[0]; u.ph = best; P[best] += u.w; });
    return P; }
  R.ph = function(p){ var U = units(), P = phases(U), A = +ls('ot-phA') || 16, tot = U.reduce(function(s, u){ return s + u.w; }, 0);
    var mx = Math.max(P.L1, P.L2, P.L3), mn = Math.min(P.L1, P.L2, P.L3), deq = mx ? Math.round((mx - mn) / mx * 100) : 0;
    var r = el('div', { 'class': 'ot-row' }, p); el('label', { 'for': 'otA' }, r, 'Calibre par phase (A)'); var ia = el('input', { id: 'otA', type: 'number', min: 6, max: 400, step: 1, value: A, style: 'width:70px' }, r);
    ia.onchange = function(){ ls('ot-phA', String(Math.max(6, Math.min(400, Math.round(+ia.value) || 16)))); go('ph'); };
    var rs = el('button', { type: 'button', 'class': 'ot-bt' }, r, 'Répartition automatique'); rs.onclick = function(){ ls(K('ph'), null); go('ph'); };
    if (!U.length){ el('p', { 'class': 'ot-note' }, p, 'Rien à répartir : ajoute des éléments pixel et des contrôleurs.'); return; }
    var g = el('div', { 'class': 'ot-ph' }, p);
    ['L1', 'L2', 'L3'].forEach(function(k){ var a = P[k] / V, pc = Math.round(a / A * 100), c = el('div', null, g); el('b', null, c, k); el('big', null, c, nf(a) + ' A'); el('div', { 'class': pc > 80 ? 'ot-warn' : '' }, c, Math.round(P[k]) + ' W · ' + pc + ' % de ' + A + ' A' + (pc > 80 ? ' (au-delà de 80 %)' : '')); });
    el('p', { 'class': deq > 20 ? 'ot-warn' : 'ot-ok' }, p, 'Total ' + nf(tot / 1000, 2) + ' kW au secteur · déséquilibre ' + deq + ' %' + (deq > 20 ? ' : ⚠ au-delà de 20 %, change une ligne de phase' : ' : équilibré'));
    var i1 = P.L1 / V, i2 = P.L2 / V, i3 = P.L3 / V, iN = Math.sqrt(Math.max(0, i1 * i1 + i2 * i2 + i3 * i3 - i1 * i2 - i2 * i3 - i1 * i3));
    el('p', null, p, 'Neutre : ' + nf(iN) + ' A d\'après le déséquilibre. Les alimentations à découpage créent des harmoniques : le neutre peut dépasser ce calcul, ne pas le sous-dimensionner.');
    var t = el('table', null, p), h = el('tr', null, el('thead', null, t)); ['Ligne', 'Éléments', 'Au secteur', 'Phase'].forEach(function(x){ el('th', null, h, x); }); var tb = el('tbody', null, t);
    U.forEach(function(u){ var tr = el('tr', null, tb); el('td', null, tr, u.lbl); el('td', null, tr, u.n ? String(u.n) : '—'); el('td', null, tr, Math.round(u.w) + ' W · ' + nf(u.w / V) + ' A');
      var s = el('select', { 'aria-label': 'Phase de ' + u.lbl }, el('td', null, tr)); ['L1', 'L2', 'L3'].forEach(function(k){ var o = el('option', { value: k }, s, k + (u.man ? '' : ' (auto)')); if (u.ph === k) o.selected = true; });
      s.onchange = function(){ var m = lj(K('ph'), {}); m[u.id] = s.value; ls(K('ph'), JSON.stringify(m)); go('ph'); }; });
    el('p', { 'class': 'ot-note' }, p, 'Puissance au secteur = puissance des LED / 0,9 (rendement des alimentations). Contrôleurs ≈ 15 W. Astera sans fil exclus (batterie). 230 V par phase.');
    var rows = [['ligne', 'zone', 'éléments', 'watts au secteur', 'ampères', 'phase']].concat(U.map(function(u){ return [u.lbl, u.z, u.n, Math.round(u.w), nf(u.w / V), u.ph]; }));
    btns(p, [['⬇ CSV', function(){ dl('phases-' + proj() + '.csv', csv(rows)); }], ['🖨 Imprimer / PDF', function(){ printHTML('Répartition sur les phases', tHTML([['phase', 'ampères', 'watts', '% de ' + A + ' A']].concat(['L1', 'L2', 'L3'].map(function(k){ return [k, nf(P[k] / V), Math.round(P[k]), Math.round(P[k] / V / A * 100)]; }))) + tHTML(rows)); }]]); };

  /* ── 🌐 réseau ── */
  function an(u){ u = Math.max(0, u); return (u >> 8 & 127) + '.' + (u >> 4 & 15) + '.' + (u & 15); }
  R.net = function(p){ var res = PATCH.compute(false), C = PATCH.data(), O = occupancy(), ips = lj(K('ip'), {}), rows = [['contrôleur', 'modèle', 'protocole', 'univers', 'art-net (net.sub.uni)', 'canaux', 'ip', 'masque']];
    if (!C.nodes.length){ el('p', { 'class': 'ot-note' }, p, 'Pas encore de contrôleur : 🔌 Patch & câblage → + Contrôleur.'); }
    var t = el('table', null, p), h = el('tr', null, el('thead', null, t)); ['Contrôleur', 'Sorties → univers', 'Art-Net', 'Canaux', 'IP', 'Masque'].forEach(function(x){ el('th', null, h, x); }); var tb = el('tbody', null, t);
    C.nodes.forEach(function(n){ var os = res.outs.filter(function(r){ return r.n === n; }), us = [], tr = el('tr', null, tb), ip = ips[n.id] || ['', '255.0.0.0'];
      os.forEach(function(r){ for (var u = r.u0; u <= r.u1; u++) if (us.indexOf(u) < 0) us.push(u); });
      el('td', null, tr).innerHTML = '<b>' + esc(n.nom) + '</b><br><small>' + esc(n.modele) + ' · ' + (n.proto === 'sacn' ? 'sACN' : 'Art-Net') + '</small>';
      el('td', null, tr, os.length ? os.map(function(r){ return 'S' + r.o + ' → U' + r.u0 + (r.u1 > r.u0 ? '–' + r.u1 : ''); }).join(' · ') : 'rien de câblé');
      el('td', { 'class': 'ot-mono' }, tr, n.proto === 'sacn' ? 'sACN ' + us.join(', ') : us.map(an).join(' · '));
      el('td', null, tr, us.map(function(u){ var U = O.by[u]; return 'U' + u + ' ' + (U ? U.used : 0) + '/512'; }).join(' · '));
      [0, 1].forEach(function(j){ var i = el('input', { value: ip[j], placeholder: j ? '255.0.0.0' : 'ex. 2.0.0.10', 'aria-label': (j ? 'Masque de ' : 'IP de ') + n.nom, style: 'width:120px', inputmode: 'decimal', maxlength: '15' }, el('td', null, tr));
        i.onchange = function(){ var v = i.value.trim(); if (v && !/^\d{1,3}(\.\d{1,3}){3}$/.test(v)){ i.style.borderColor = '#B3261E'; return; } i.style.borderColor = ''; var m = lj(K('ip'), {}); m[n.id] = m[n.id] || ['', '255.0.0.0']; m[n.id][j] = v; ls(K('ip'), JSON.stringify(m)); }; });
      rows.push([n.nom, n.modele, n.proto === 'sacn' ? 'sACN' : 'Art-Net', us.map(function(u){ return 'U' + u; }).join(' '), us.map(an).join(' '), us.map(function(u){ return (O.by[u] ? O.by[u].used : 0); }).join(' '), ip[0], ip[1]]); });
    var ov = []; Object.keys(O.by).forEach(function(u){ O.by[u].ov.forEach(function(o){ ov.push('U' + u + '.' + o.c + ' : ' + o.its.map(nm).join(' / ')); }); });
    el('p', { 'class': ov.length ? 'ot-warn' : 'ot-ok' }, p, ov.length ? '⚠ Chevauchements : ' + ov.join(' · ') : '✓ Aucun canal en double.');
    el('p', { 'class': 'ot-note' }, p, 'Art-Net = numéro d\'univers envoyé sur le réseau (U' + (C.z0 ? '0' : '1') + ' ici = Art-Net ' + (C.z0 ? '0.0.0' : '0.0.1') + '). Réseau conseillé 2.x.x.x ou 10.x.x.x, masque 255.0.0.0, une IP différente par appareil. Les IP restent sur cet appareil (pas dans le lien du plan).');
    outs(p, 'Feuille réseau', 'reseau', rows); };

  /* ── 🏷 étiquettes : planches A4 autocollantes, rouleaux, papier à découper ──
     Planche : [nom, largeur, hauteur (mm), colonnes, lignes, écart horizontal] ; grille centrée sur l'A4 (gabarits Avery). Rouleau : [nom, largeur, hauteur]. */
  var FM = { cut: ['A4 à découper (63 × 38)', 63, 38, 3, 7, 0], l7160: ['A4 21 étiq. 63,5 × 38,1 (Avery L7160)', 63.5, 38.1, 3, 7, 2.54], l7159: ['A4 24 étiq. 63,5 × 33,9 (Avery L7159)', 63.5, 33.9, 3, 8, 2.54], a70: ['A4 24 étiq. 70 × 37 (Avery 3474)', 70, 37, 3, 8, 0],
    l7163: ['A4 14 étiq. 99,1 × 38,1 (Avery L7163)', 99.1, 38.1, 2, 7, 2.54], a48: ['A4 40 étiq. 48,5 × 25,4 (Avery 3657)', 48.5, 25.4, 4, 10, 0], l7651: ['A4 65 étiq. 38,1 × 21,2 (Avery L7651)', 38.1, 21.2, 5, 13, 2.5],
    b62: ['Brother 62 × 29 (DK-11209)', 62, 29], b90: ['Brother 90 × 29 (DK-11201)', 90, 29], d89: ['Dymo 89 × 36 (99012)', 89, 36], d57: ['Dymo 57 × 32 (11354)', 57, 32], t24: ['Ruban 24 mm (longueur 70)', 70, 24], t12: ['Ruban 12 mm (longueur 60)', 60, 12], per: ['Rouleau, taille au choix…', 50, 30] };
  function loadQR(){ return new Promise(function(ok){ if (window.qrcode) return ok(); var src = (($('script[src*="feuilles.js"]') || {}).src || 'feuilles.js').replace(/feuilles\.js[^/]*$/, 'qr.js'); var sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc); }); }
  function qr(txt){ if (!window.qrcode || !txt) return ''; try { var q = qrcode(0, 'M'); q.addData(txt, 'Byte'); q.make(); return q.createSvgTag({ cellSize: 2, margin: 1, scalable: true }); } catch(e){ return ''; } }
  function lbOne(d, W, H, brd){ var pad = H < 15 ? 1 : 2, h = H - 2 * pad, qz = d.q && H >= 18 ? Math.min(h, W * .4) : 0, fb = Math.min(h * (H < 18 ? .52 : .36), H < 18 ? 7 : 11), long = String(d.b).length, wt = W - 2 * pad - 2.5 - (qz ? qz + 1.5 : 0); fb = Math.min(fb, wt / Math.max(2, long) / .6);
    var fs = Math.max(1.7, Math.min(3, (h - fb * 1.1) / (H < 18 ? 1.3 : 4.8))), room = Math.max(1, Math.floor((h - fb * 1.1) / (fs * 1.2) + .05));
    return '<div class="lb" style="width:' + W + 'mm;height:' + H + 'mm;padding:' + pad + 'mm;' + (brd ? 'outline:.2mm dashed #888;outline-offset:-.1mm;' : '') + '"><i style="background:' + esc(d.c || '#777') + '"></i>' + (qz ? '<div style="width:' + qz + 'mm;height:' + qz + 'mm">' + qr(H < 30 ? d.qs : d.q) + '</div>' : '')
      + '<p><b style="font-size:' + fb.toFixed(2) + 'mm">' + esc(d.b) + '</b>' + (H < 18 && d.s ? [d.s + ' · ' + d.l[0]] : d.l.filter(Boolean)).slice(0, room).map(function(t, i){ return '<span style="font-size:' + (fs * (i === 0 ? 1.08 : 1)).toFixed(2) + 'mm' + (i === 0 ? ';font-weight:700' : '') + '">' + esc(t) + '</span>'; }).join('') + '</p></div>'; }
  var LBCSS = '.lbp{position:relative;background:#fff;color:#000;overflow:hidden;box-sizing:border-box}.lbp>div{position:absolute}.lb{box-sizing:border-box;display:flex;gap:1.5mm;align-items:center;overflow:hidden;font-family:system-ui,Arial,sans-serif;color:#000;background:#fff}.lb>i{align-self:stretch;width:1mm;flex:none;-webkit-print-color-adjust:exact;print-color-adjust:exact}.lb>div{flex:none}.lb svg{width:100%;height:100%;display:block}.lb p{margin:0;min-width:0;flex:1;line-height:1.2}.lb b{display:block;line-height:1.1;white-space:nowrap}.lb span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
  function lbPages(D, f, start, brd){ var W = f[1], H = f[2], out = []; if (!f[3]) return D.map(function(d){ return '<div class="lbp" style="width:' + W + 'mm;height:' + H + 'mm"><div style="left:0;top:0">' + lbOne(d, W, H, false) + '</div></div>'; });
    var Cn = f[3], Ln = f[4], gx = f[5], per = Cn * Ln, x0 = (210 - Cn * W - (Cn - 1) * gx) / 2, y0 = (297 - Ln * H) / 2;
    for (var i = start; i < D.length + start; i++){ var pg = Math.floor(i / per), n = i % per; out[pg] = (out[pg] || '') + '<div style="left:' + (x0 + (n % Cn) * (W + gx)).toFixed(2) + 'mm;top:' + (y0 + Math.floor(n / Cn) * H).toFixed(2) + 'mm">' + lbOne(D[i - start], W, H, brd) + '</div>'; }
    return out.filter(Boolean).map(function(h){ return '<div class="lbp" style="width:210mm;height:296.8mm">' + h + '</div>'; }); }
  function lbPrint(pages, f){ var d = el('div', { 'class': 'ot-print' }, document.body); d.innerHTML = '<style>@page{size:' + (f[3] ? 'A4 portrait' : f[1] + 'mm ' + f[2] + 'mm') + ';margin:0}@media print{html,body{margin:0!important;padding:0!important;min-height:0!important;height:auto!important;background:#fff!important}.ot-print{padding:0!important;margin:0!important}.lbp{break-after:page;break-inside:avoid}.lbp:last-child{break-after:auto}}' + LBCSS + '</style>' + pages.join(''); printNow(d); }
  function ucol(u){ return (window.UC && UC[u] && UC[u].c) || '#777'; }
  var LK = { el: 'Éléments (tubes, rubans…)', ctl: 'Contrôleurs', alim: 'Alimentations', cab: 'Câbles data (2 bouts)' };
  function lbData(kd){ var res = PATCH.compute(false), C = PATCH.data(), ips = lj(K('ip'), {}), pr = ($('#plGroup') || {}).value || 'Pixel PatchPlot';
    if (kd === 'ctl') return C.nodes.map(function(n){ var os = res.outs.filter(function(r){ return r.n === n; }), ip = (ips[n.id] || [])[0] || '';
      return { b: n.nom, c: '#1C1A2B', l: [n.modele, (n.proto === 'sacn' ? 'sACN' : 'Art-Net') + (ip ? ' · ' + ip : ''), os.map(function(r){ return 'S' + r.o + ' U' + r.u0 + (r.u1 > r.u0 ? '–' + r.u1 : ''); }).join(' · ')], q: [n.nom, n.modele, ip, pr].filter(Boolean).join('\n'), qs: n.nom }; });
    if (kd === 'alim') return res.byAlim.map(function(b){ var L = PL.items.filter(function(it){ return it.alim === b.a.id; }).map(nm);
      return { b: b.a.nom, c: b.over ? '#C62828' : '#7B5E00', l: [b.a.w + ' W · ' + Math.round(b.w) + ' W branchés', L.join(', ')], q: [b.a.nom, b.a.w + ' W'].concat(L).join('\n'), qs: b.a.nom }; });
    if (kd === 'cab'){ var o = []; res.outs.forEach(function(r){ var tag = r.n.nom + '·S' + r.o, prev = r.n.nom + ' S' + r.o;
      r.segs.forEach(function(s){ var to = nm(s.to), d = { b: tag, c: ucol(r.u0), l: [prev + ' → ' + to, fr(s.len) + ' m · U' + r.u0 + (r.u1 > r.u0 ? '–' + r.u1 : '')] }; o.push(d, d); prev = to; }); }); return o; }
    var go = {}; res.outs.forEach(function(r){ r.items.forEach(function(it, i){ go[it.uid] = r.n.nom + ' · S' + r.o + ' · n°' + (i + 1); }); });
    return PL.items.filter(pixelEl).map(function(it){ var np = PATCH.npx(it), u = it.uparts ? it.uparts.map(function(q){ return q[0] + '.' + ('00' + q[1]).slice(-3); }).join(' + ') : (it.addr || 'à patcher'), al = C.alims.filter(function(a){ return a.id === it.alim; })[0];
      return { b: nm(it), s: u, c: ucol(it.uni), l: [tn(it), u + ' · ' + np + ' px', go[it.uid] || (wl(it) ? 'sans fil' : 'non câblé'), al ? 'Alim ' + al.nom : ''],
        q: [nm(it), tn(it), 'Adresse ' + u, np + ' pixels', go[it.uid] || '', al ? 'Alim ' + al.nom : '', pr].filter(Boolean).join('\n'), qs: [nm(it), u].join('\n') }; }); }
  function fr(x){ return nf(x, 1); }
  R.lbl = function(p){ var kd = LK[ls('ot-lk')] ? ls('ot-lk') : 'el', fk = FM[ls('ot-lf')] ? ls('ot-lf') : 'cut', f = FM[fk].slice(), st = +ls('ot-lst') || 1, cp = +ls('ot-lcp') || 1, mm = lj('ot-lmm', [50, 30]);
    if (fk === 'per'){ f[1] = Math.max(20, Math.min(150, +mm[0] || 50)); f[2] = Math.max(9, Math.min(150, +mm[1] || 30)); }
    var r = el('div', { 'class': 'ot-row' }, p);
    function sel(lb, k, list, v){ var s = el('select', null, el('label', null, r, lb + ' ')); list.forEach(function(o){ var e = el('option', { value: o[0] }, s, o[1]); if (o[0] === v) e.selected = true; }); s.onchange = function(){ ls(k, s.value); go('lbl'); }; }
    function nb(lb, k, v, mn, mx, fn){ var i = el('input', { type: 'number', min: mn, max: mx, value: v, style: 'width:58px' }, el('label', null, r, lb + ' ')); i.onchange = function(){ var n = Math.max(mn, Math.min(mx, +i.value || mn)); if (fn) fn(n); else ls(k, String(Math.round(n))); go('lbl'); }; }
    sel('Étiqueter', 'ot-lk', Object.keys(LK).map(function(k){ return [k, LK[k]]; }), kd);
    sel('Format', 'ot-lf', Object.keys(FM).map(function(k){ return [k, FM[k][0]]; }), fk);
    if (fk === 'per'){ nb('Largeur (mm)', '', f[1], 20, 150, function(n){ ls('ot-lmm', JSON.stringify([n, f[2]])); }); nb('Hauteur (mm)', '', f[2], 9, 150, function(n){ ls('ot-lmm', JSON.stringify([f[1], n])); }); }
    var per = f[3] ? f[3] * f[4] : 1; if (f[3] && fk !== 'cut'){ st = Math.min(st, per); nb('Commencer à l\'étiquette n°', 'ot-lst', st, 1, per); } else st = 1; nb('Exemplaires', 'ot-lcp', cp, 1, 10);
    var act = el('div', { 'class': 'ot-row' }, p), pb = el('button', { type: 'button', 'class': 'ot-bt', style: 'font-weight:700' }, act, '🖨 Imprimer / PDF'), inf = el('span', { 'class': 'ot-note' }, act), box = el('div', { 'class': 'ot-lpv', role: 'img', 'aria-label': 'Aperçu des étiquettes' }, p);
    el('p', { 'class': 'ot-note' }, p, (f[3] ? 'À l\'impression : papier A4, échelle 100 % (« Taille réelle »), marges « Aucune », sans en-tête ni pied de page. ' + (fk === 'cut' ? '' : 'Fais un essai sur papier blanc posé sur la planche devant une lumière ; planche entamée : change le n° de départ. ') : 'Étiqueteuse : choisis le format du rouleau dans la fenêtre d\'impression, marges aucune, 100 %. ') + (kd === 'cab' ? 'Câbles : deux étiquettes par câble, une à chaque bout.' : ''));
    loadQR().then(function(){ var D = []; lbData(kd).forEach(function(d){ for (var i = 0; i < cp; i++) D.push(d); }); if (!box.isConnected) return;
      if (!D.length){ inf.textContent = 'Rien à étiqueter ici.'; pb.disabled = true; return; }
      var pg = lbPages(D, f, st - 1, fk === 'cut'); inf.textContent = D.length + ' étiquette' + (D.length > 1 ? 's' : '') + (f[3] ? ' · ' + pg.length + ' page' + (pg.length > 1 ? 's' : '') + ' · aperçu de la page 1' : ' · aperçu des premières');
      el('style', null, box).textContent = LBCSS + '.ot-lpv .lbp{border:0;box-shadow:0 0 0 1px #B9A97C;flex:none}';
      var w = el('div', { style: 'display:flex;flex-wrap:wrap;gap:3mm;transform-origin:0 0' }, box); w.innerHTML = (f[3] ? pg.slice(0, 1) : pg.slice(0, 6)).join('');
      if (f[3]){ var k = Math.min(1, (box.clientWidth - 4) / ((w.firstElementChild && w.firstElementChild.offsetWidth) || 794)); w.style.width = '210mm'; w.style.transform = 'scale(' + k + ')'; box.style.height = Math.ceil(w.getBoundingClientRect().height) + 4 + 'px'; }
      pb.onclick = function(){ lbPrint(pg, f); }; }); };

  /* ── bouton ── */
  var tg = $('#miBtn') || $('#exBtn') || $('#plToggle');
  if (tg){ var b = el('button', { type: 'button', id: 'otBtn', title: 'Contrôle, phases, réseau, étiquettes' }, null, '🧰 Outils'); tg.parentNode.insertBefore(b, tg.nextSibling); b.onclick = function(){ open(); }; }
  window.OUTILS_PP = { open: open, close: close, units: units, phases: phases, occupancy: occupancy, labels: lbData, formats: FM };
})();

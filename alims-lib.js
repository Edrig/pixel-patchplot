/* Bibliothèque d'alimentations (Mean Well) et répartiteurs à fusibles, pour 🔌 Patch & câblage.
   - choisir un modèle remplit nom, tension et puissance de l'alim ; « Autre » = saisie libre (tension à choisir) ;
   - tension des éléments : réglable dans l'inspecteur, sinon déduite du type (ruban BTF et tube maison 24 V, ruban 60 LED/m 5 V) ;
   - alertes : tension de l'alim différente de celle des éléments branchés, tube Astera sur une alim LED,
     répartiteur trop petit (départs) ou trop chargé (30 A).
   Valeurs des fiches Mean Well (tension, courant nominal, puissance nominale, indice IP de la version standard).
   Données gardées dans les alims du projet (champs v, modele, rep, voir patch.js). Exposé en window.PP_ALIMS. */
(function(){
  'use strict';
  if (typeof PL === 'undefined' || !window.PATCH) return;
  function $(s, r){ return (r || document).querySelector(s); }
  function el(tag, attrs, parent, text){ var n = document.createElement(tag); for (var k in attrs || {}) n.setAttribute(k, attrs[k]); if (text != null) n.textContent = text; if (parent) parent.appendChild(n); return n; }
  function fr(v, d){ return (Math.round(v * Math.pow(10, d == null ? 1 : d)) / Math.pow(10, d == null ? 1 : d)).toString().replace('.', ','); }

  /* ── modèles : [id, nom, tension (V), puissance (W), courant max (A), IP, famille] ── */
  var G = {
    lrs: 'LRS · boîtier ajouré, intérieur (IP20)',
    hlg: 'HLG · étanche, LED, gradable',
    elg: 'ELG · étanche, LED, économique',
    rsp: 'RSP · boîtier ajouré, PFC (IP20)',
    se: 'SE · boîtier ajouré, forte puissance (IP20)'
  };
  var RAW = [
    ['lrs-100-5', 'LRS-100-5', 5, 90, 18, 'IP20', 'lrs'], ['lrs-100-12', 'LRS-100-12', 12, 102, 8.5, 'IP20', 'lrs'], ['lrs-100-24', 'LRS-100-24', 24, 108, 4.5, 'IP20', 'lrs'],
    ['lrs-200-5', 'LRS-200-5', 5, 200, 40, 'IP20', 'lrs'], ['lrs-200-12', 'LRS-200-12', 12, 204, 17, 'IP20', 'lrs'], ['lrs-200-24', 'LRS-200-24', 24, 211.2, 8.8, 'IP20', 'lrs'],
    ['lrs-350-5', 'LRS-350-5', 5, 300, 60, 'IP20', 'lrs'], ['lrs-350-12', 'LRS-350-12', 12, 348, 29, 'IP20', 'lrs'], ['lrs-350-24', 'LRS-350-24', 24, 350.4, 14.6, 'IP20', 'lrs'],
    ['hlg-120h-12', 'HLG-120H-12', 12, 120, 10, 'IP67', 'hlg'], ['hlg-120h-24', 'HLG-120H-24', 24, 120, 5, 'IP67', 'hlg'], ['hlg-120h-48', 'HLG-120H-48', 48, 120, 2.5, 'IP67', 'hlg'],
    ['hlg-240h-12', 'HLG-240H-12', 12, 192, 16, 'IP67', 'hlg'], ['hlg-240h-24', 'HLG-240H-24', 24, 240, 10, 'IP67', 'hlg'], ['hlg-240h-48', 'HLG-240H-48', 48, 240, 5, 'IP67', 'hlg'],
    ['hlg-320h-12', 'HLG-320H-12', 12, 264, 22, 'IP67', 'hlg'], ['hlg-320h-24', 'HLG-320H-24', 24, 320.2, 13.34, 'IP67', 'hlg'], ['hlg-320h-48', 'HLG-320H-48', 48, 320.2, 6.67, 'IP67', 'hlg'],
    // HLG-480H : pas de version 12 V chez Mean Well (la gamme commence à 24 V)
    ['hlg-480h-24', 'HLG-480H-24', 24, 480, 20, 'IP67', 'hlg'], ['hlg-480h-48', 'HLG-480H-48', 48, 480, 10, 'IP67', 'hlg'],
    ['hlg-600h-12', 'HLG-600H-12', 12, 480, 40, 'IP67', 'hlg'], ['hlg-600h-24', 'HLG-600H-24', 24, 600, 25, 'IP67', 'hlg'], ['hlg-600h-48', 'HLG-600H-48', 48, 600, 12.5, 'IP67', 'hlg'],
    ['elg-150-12', 'ELG-150-12', 12, 120, 10, 'IP67', 'elg'], ['elg-240-24', 'ELG-240-24', 24, 240, 10, 'IP67', 'elg'],
    ['rsp-320-5', 'RSP-320-5', 5, 300, 60, 'IP20', 'rsp'], ['rsp-500-12', 'RSP-500-12', 12, 500.4, 41.7, 'IP20', 'rsp'],
    ['se-600-12', 'SE-600-12', 12, 600, 50, 'IP20', 'se'], ['se-600-24', 'SE-600-24', 24, 600, 25, 'IP20', 'se']
  ];
  var MODELS = RAW.map(function(r){ return { id: r[0], n: r[1], v: r[2], w: r[3], a: r[4], ip: r[5], g: r[6] }; });
  // répartiteurs à fusibles sur rail DIN (un départ fusiblé par élément ou réinjection), 30 A en entrée
  var REPS = [{ id: 'rep6', n: 'Répartiteur à fusibles 6 départs', pos: 6, a: 30 }, { id: 'rep12', n: 'Répartiteur à fusibles 12 départs', pos: 12, a: 30 }, { id: 'rep18', n: 'Répartiteur à fusibles 18 départs', pos: 18, a: 30 }];
  var VOLTS = [5, 12, 24, 48];
  function model(id){ return MODELS.find(function(m){ return m.id === id; }) || null; }
  function rep(id){ return REPS.find(function(r){ return r.id === id; }) || null; }

  /* ── tension des éléments ── */
  function isAstera(it){ return ['titan', 'helios', 'hyperion'].indexOf(it.t) >= 0; }
  function autoVolt(it){ if (it.t === 'tubepx') return 24;
    if (it.t === 'ruban'){ var R = (T.ruban && T.ruban.ruban) || {}, d = +it.dens || R.dens, l = +it.lpp || R.lpp; return d === 60 && l === 1 ? 5 : 24; }   // BTF FCOB 24 V ; ruban pixel 60 LED/m (WS2812B) en 5 V
    return 0; }   // custom : inconnue tant qu'on ne la règle pas
  function voltOf(it){ if (isAstera(it)) return 0; var v = +it.volt; return VOLTS.indexOf(v) >= 0 ? v : autoVolt(it); }
  function alimV(a){ if (!a) return 0; var m = model(a.modele); return m ? m.v : (VOLTS.indexOf(+a.v) >= 0 ? +a.v : 0); }
  function alimA(a){ var m = model(a && a.modele); return m ? m.a : (alimV(a) ? a.w / alimV(a) : 0); }
  function nm(it){ return String(it.lbl || (T[it.t] || {}).n || it.t); }

  /* ── alertes, par alim ── */
  function check(){ var C = PATCH.data(), out = [];
    (C.alims || []).forEach(function(a){ var v = alimV(a), its = PL.items.filter(function(it){ return it.alim === a.id; }), R = rep(a.rep), w = 0;
      its.forEach(function(it){ w += PATCH.watts(it);
        if (isAstera(it)) out.push({ a: a, it: it, t: 'alim « ' + a.nom + ' » : ' + nm(it) + ' est un tube Astera, il s\'alimente par sa PowerBox (ou sa batterie), pas par une alim LED' });
        else { var ve = voltOf(it); if (v && ve && ve !== v) out.push({ a: a, it: it, t: 'alim « ' + a.nom + ' » en ' + v + ' V : ' + nm(it) + ' est en ' + ve + ' V' + (ve < v ? ' (risque de griller les LED)' : ' (les LED ne s\'allumeront pas bien)') }); } });
      if (R){ var amp = v ? w / v : 0;
        if (its.length > R.pos) out.push({ a: a, it: null, t: 'alim « ' + a.nom + ' » : ' + its.length + ' éléments pour ' + R.pos + ' départs sur le répartiteur' });
        if (amp > R.a) out.push({ a: a, it: null, t: 'alim « ' + a.nom + ' » : ≈ ' + fr(amp) + ' A sur le répartiteur (' + R.a + ' A max)' }); } });
    return out; }

  /* ── panneau 🔌 : modèle, tension, répartiteur sous chaque alim ── */
  var st = document.createElement('style');
  st.textContent = '#ppPan .pa-lib{display:grid;gap:4px;margin:-2px 0 4px 10px;padding-left:8px;border-left:2px solid var(--rule,#C8B888)}#ppPan .pa-lib select{font:12px var(--fn,monospace);padding:2px;max-width:100%}#ppPan .pa-lib .mut{font-size:11px}';
  document.head.appendChild(st);
  function panel(p, refresh){ var C = PATCH.data(), AL = check(), rows = p.querySelectorAll('input[aria-label="Nom de l\'alim"]');
    function done(){ try { localStorage.setItem(PL.KEY + '-cablage', JSON.stringify(C)); } catch(e){} if (typeof plDraw === 'function') plDraw(); refresh(); }
    Array.prototype.forEach.call(rows, function(inp, i){ var a = C.alims[i]; if (!a) return; var row = inp.parentNode, box = el('div', { 'class': 'pa-lib' }), m = model(a.modele);
      row.parentNode.insertBefore(box, row.nextSibling);
      var r1 = el('div', { 'class': 'row' }, box), se = el('select', { 'aria-label': 'Modèle d\'alim' }, r1); el('option', { value: '' }, se, 'Autre (saisie libre)');
      Object.keys(G).forEach(function(g){ var og = el('optgroup', { label: G[g] }, se); MODELS.forEach(function(q){ if (q.g === g) el('option', { value: q.id }, og, q.n + ' · ' + q.v + ' V · ' + fr(q.w, 0) + ' W'); }); });
      se.value = m ? m.id : '';
      se.onchange = function(){ var q = model(se.value); if (!q){ delete a.modele; done(); return; }
        var base = q.n, k = 1, name = base; while (C.alims.some(function(z){ return z !== a && z.nom === name; })){ k++; name = base + ' n°' + k; }
        a.modele = q.id; a.nom = name.slice(0, 30); a.v = q.v; a.w = Math.round(q.w); done(); };
      if (!m){ var tv = el('select', { 'aria-label': 'Tension de l\'alim' }, r1); el('option', { value: '' }, tv, 'Tension ?'); VOLTS.forEach(function(v){ el('option', { value: String(v) }, tv, v + ' V'); });
        tv.value = a.v ? String(a.v) : ''; tv.onchange = function(){ if (tv.value) a.v = +tv.value; else delete a.v; done(); }; }
      var v = alimV(a); el('div', { 'class': 'mut' }, box, m ? m.v + ' V · ' + fr(m.w, 0) + ' W · ' + fr(m.a) + ' A max · ' + m.ip + ' (fiche Mean Well)' : (v ? v + ' V · ' + a.w + ' W · ' + fr(a.w / v) + ' A max' : 'Choisis la tension pour contrôler les éléments branchés.'));
      var r2 = el('div', { 'class': 'row' }, box), rs = el('select', { 'aria-label': 'Répartiteur à fusibles' }, r2); el('option', { value: '' }, rs, 'Sans répartiteur');
      REPS.forEach(function(R){ el('option', { value: R.id }, rs, R.n + ' (' + R.a + ' A)'); }); rs.value = rep(a.rep) ? a.rep : '';
      rs.onchange = function(){ if (rs.value) a.rep = rs.value; else delete a.rep; done(); };
      AL.forEach(function(x){ if (x.a === a) el('div', { 'class': 'al' }, box, '⚠ ' + x.t.replace(/^alim « [^»]*» (: )?/, '')); }); });
    if (window.PP_SYNO){ var add = Array.prototype.find.call(p.querySelectorAll('button'), function(b){ return b.textContent === '+ Alimentation'; });
      if (add){ var sb = el('button', { type: 'button', title: 'Secteur, alims, contrôleurs, sorties et éléments sur un même schéma' }, null, '🗺 Schéma synoptique'); add.parentNode.insertBefore(sb, add.nextSibling); sb.onclick = function(){ PP_SYNO.open(); }; } } }

  /* ── inspecteur : tension de l'élément ── */
  if (typeof plInspector === 'function'){ var _piA = plInspector; plInspector = function(){ _piA.apply(this, arguments); var it = PL.items[PL.sel]; if (!PL.on || !it || ['ruban', 'tubepx', 'custom'].indexOf(it.t) < 0) return;
    var ib = document.getElementById('ib'), box = ib && ib.querySelector('.pli'); if (!box || box.querySelector('.pa-ins') || window.ELEC) return;   // elec.js a déjà son champ Tension
    var l = el('label', { 'class': 'pa-ins' }, box, 'Tension'); l.style.cssText = 'font-size:11px'; var w = el('span', { 'class': 'pa-ins' }, box), se = el('select', null, w), au = autoVolt(it);
    el('option', { value: '' }, se, au ? 'auto (' + au + ' V)' : '— inconnue —'); VOLTS.forEach(function(v){ el('option', { value: String(v) }, se, v + ' V'); });
    se.value = VOLTS.indexOf(+it.volt) >= 0 ? String(+it.volt) : ''; se.onchange = function(){ if (se.value) it.volt = +se.value; else delete it.volt; plSave(); if ($('#ppPan')) PATCH.panel(true); }; }; }

  window.PP_ALIMS = { models: MODELS, groups: G, reps: REPS, model: model, rep: rep, voltOf: voltOf, alimV: alimV, alimA: alimA, alerts: check, panel: panel };
})();

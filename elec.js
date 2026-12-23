/* ⚡ Calculs électriques (idées reprises de l'outil LEW de LightCode Labs, adaptées au patch) :
   - chute de tension sur le câble d'alim de chaque élément (aller-retour cuivre, ρ = 0,0178 Ω·mm²/m) :
     tension du ruban / tube (5, 12, 24, 48 V), section (0,75 à 6 mm²), longueur du câble ; section conseillée ;
   - images par seconde par sortie pixel (WS2811 / WS2812 à 800 kHz : 10 µs par canal + 300 µs de reset) ;
   - longueur du câble data contrôleur → 1er pixel et entre éléments (seuil d'alerte et maximum) ;
   - fusible conseillé par sortie, alim chargée au-delà de 80 % en continu, masse commune entre alims.
   Accroché à PATCH.compute (patch.js) : alertes par sortie (r.alerts + r.fx = piste de correction, r.ael = élément à ouvrir)
   et alertes générales (res.elec). Réglages gardés avec le câblage du projet (C.mat.el). */
(function(){
  'use strict';
  if (typeof PL === 'undefined' || !window.PATCH) return;
  var RHO = 0.0178, SECS = [0.75, 1, 1.5, 2.5, 4, 6], VOLTS = [5, 12, 24, 48], FUS = [1, 2, 3, 5, 7.5, 10, 15, 20, 25, 30];
  var DEF = { volt: 24, sec: 1.5, lalim: 2, dv5: 3, dv: 5, fps: 30, dwarn: 5, dmax: 10, charge: 80 };
  var US_CH = 10, US_RESET = 300;   // 800 kHz : 8 bits × 1,25 µs par canal ; reset ≈ 300 µs
  function el(tag, a, p, txt){ var n = document.createElement(tag); if (a) for (var k in a) if (a[k] != null) n.setAttribute(k, a[k]); if (txt != null) n.textContent = txt; if (p) p.appendChild(n); return n; }
  function fr(v, d){ return (+v).toFixed(d == null ? 1 : d).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '').replace('.', ','); }
  function nm(it){ return String(it.lbl || (T[it.t] || {}).n || it.t); }
  function isAstera(it){ return /^(titan|helios|hyperion)$/.test(it.t); }
  function wireless(it){ return !!it.crmx && isAstera(it); }
  function powered(it){ return !isAstera(it) && PATCH.npx(it) > 0; }   // ruban, tube maison, custom : alim du pixel à calculer
  function clampIn(v, list, d){ v = +v; return list.indexOf(v) >= 0 ? v : d; }

  /* ── réglages (projet) ── */
  function cfg(){ var C = PATCH.data() || {}, m = C.mat || {}, s = m.el && typeof m.el === 'object' ? m.el : {}, o = {};
    Object.keys(DEF).forEach(function(k){ var v = +s[k]; o[k] = isFinite(v) && v > 0 ? v : DEF[k]; });
    o.volt = clampIn(o.volt, VOLTS, DEF.volt); o.sec = clampIn(o.sec, SECS, DEF.sec);
    o.dv5 = Math.min(50, o.dv5); o.dv = Math.min(50, o.dv); o.charge = Math.min(100, o.charge); o.lalim = Math.min(200, o.lalim);
    o.dmax = Math.min(500, o.dmax); o.dwarn = Math.min(o.dwarn, o.dmax); o.fps = Math.min(240, o.fps);
    return o; }
  function setCfg(k, v){ var C = PATCH.data(); if (!C) return; C.mat = C.mat || {}; var c = cfg(); c[k] = v; C.mat.el = c; }
  function volt(it){ if (VOLTS.indexOf(+it.volt) >= 0) return +it.volt; var a = window.PP_ALIMS ? PP_ALIMS.voltOf(it) : 0; return a || cfg().volt; }   // réglée sur l'élément, sinon auto (ruban 60 LED/m en 5 V…), sinon celle du projet
  function autoV(it){ var a = window.PP_ALIMS ? PP_ALIMS.voltOf(Object.assign({}, it, { volt: undefined })) : 0; return a || cfg().volt; }
  function sec(it){ return clampIn(it.sec, SECS, cfg().sec); }
  function sep(it){ return it.pwr === 'sep'; }   // alimenté à part (réinjection), pas par la sortie du contrôleur
  function lalim(it){ var v = +it.lalim; return isFinite(v) && v > 0 ? Math.min(200, v) : null; }
  function amps(it){ return PATCH.watts(it) / volt(it); }
  function dvMax(V){ var c = cfg(); return V <= 5 ? c.dv5 : c.dv; }
  function secFor(rl, V){ var need = rl / (dvMax(V) / 100 * V); for (var i = 0; i < SECS.length; i++) if (SECS[i] >= need) return SECS[i]; return 0; }   // rl = Σ 2·ρ·L·I (V·mm²)
  function fuse(a){ var x = a * 1.25; for (var i = 0; i < FUS.length; i++) if (FUS[i] >= x) return FUS[i]; return 0; }
  function fps(ch){ return 1e6 / (ch * US_CH + US_RESET); }

  var LAST = {};   // uid → { a, pct, v, L, s } du dernier calcul (pour l'inspecteur)

  /* ── par sortie : appelé par patch.js dans compute() ── */
  function out(r, n){ var c = cfg(); r.fx = r.fx || []; r.ael = r.ael || {};
    function al(t, fix, it){ r.alerts.push(t); r.fx[r.alerts.length - 1] = fix; if (it) r.ael[r.alerts.length - 1] = it; }
    var info = [], segOf = {};
    r.segs.forEach(function(s){ segOf[s.to.uid] = s; });
    // 1. chute de tension : chaîne alimentée par la sortie (le courant des éléments suivants passe par chaque tronçon)
    var P = r.items.filter(function(it){ return powered(it) && !wireless(it); }), I = 0, iout = 0, vs = {};
    P.forEach(function(it){ vs[volt(it)] = 1; if (!sep(it)) iout += amps(it); });
    I = iout; var acc = 0, rl = 0, worst = null, first = null;
    P.forEach(function(it){ var s = segOf[it.uid], V = volt(it), S = sec(it), a = amps(it);
      if (sep(it)){ var L = lalim(it) || c.lalim, d = 2 * RHO * L * a / S, pc = d / V * 100;
        LAST[it.uid] = { a: a, pct: pc, v: d, L: L, s: S, sep: true };
        if (pc > dvMax(V)){ var k = secFor(2 * RHO * L * a, V);
          al('chute de tension ' + fr(pc) + ' % sur l\'alim à part de « ' + nm(it) + ' » (' + V + ' V, ' + fr(L) + ' m en ' + fr(S, 2) + ' mm², max ' + fr(dvMax(V)) + ' %)',
            k ? 'câble d\'alim en ' + fr(k, 2) + ' mm² ou alim plus près' : 'alim plus près de l\'élément ou en plusieurs points', it); }
        return; }
      var L2 = lalim(it) || (s ? Math.max(0.3, s.len) : 0.3), seg = 2 * RHO * L2 * I;
      acc += seg / S; rl += seg; I -= a;
      var pct = acc / V * 100; LAST[it.uid] = { a: a, pct: pct, v: acc, L: L2, s: S };
      if (pct > dvMax(V)){ if (!first) first = { it: it, rl: rl, V: V }; worst = { it: it, pct: pct, V: V, rl: rl }; } });
    if (worst){ var k2 = secFor(worst.rl, worst.V);
      al('chute de tension ' + fr(worst.pct) + ' % en bout de chaîne (« ' + nm(worst.it) + ' », ' + worst.V + ' V, max ' + fr(dvMax(worst.V)) + ' %) avec ' + fr(iout) + ' A par la sortie',
        (k2 ? 'câble d\'alim en ' + fr(k2, 2) + ' mm², ou ' : '') + 'réinjecter à « ' + nm(first.it) + ' » (inspecteur → Alim du pixel : à part)', first.it); }
    if (Object.keys(vs).length > 1) al('tensions différentes sur la même sortie (' + Object.keys(vs).sort(function(a, b){ return a - b; }).join(' / ') + ' V)', 'une sortie par tension, ou alimenter à part', P[0]);
    // 4. fusible conseillé (courant qui passe par la sortie)
    if (iout > 0.05){ var f = fuse(iout); r.fuse = f; r.iout = iout; info.push('≈ ' + fr(iout) + ' A' + (f ? ' · fusible ' + fr(f) + ' A' : ' · plus de 30 A : à répartir'));
      if (!f) al(fr(iout) + ' A par la sortie : au-delà du plus gros fusible (30 A)', 'alimenter à part (réinjection) ou répartir', P[0]); }
    if (P.length){ var mx = Math.max.apply(null, P.map(function(it){ return (LAST[it.uid] || {}).pct || 0; })); if (mx > 0.05) info.push('chute max ' + fr(mx) + ' %'); }
    // 2. images par seconde (pixels SPI) ; Astera = DMX
    var ch = 0; r.items.forEach(function(it){ if (!isAstera(it) && !wireless(it)) ch += PATCH.npx(it) * (+it.cpp || ((T[it.t] || {}).tube || {}).cpp || 3); });
    if (ch){ var f2 = fps(ch); r.fps = f2; info.unshift('≈ ' + Math.round(f2) + ' images/s');
      if (f2 < c.fps){ var maxCh = (1e6 / c.fps - US_RESET) / US_CH, cp = r.px ? ch / r.px : 3, mpx = Math.max(1, Math.floor(maxCh / cp));
        al(Math.round(f2) + ' images/s sur la sortie (' + r.px + ' px, mini ' + c.fps + ')', 'couper la chaîne : ' + mpx + ' px au plus par sortie pour ' + c.fps + ' images/s', r.items[0]); } }
    else if (r.items.some(function(it){ return isAstera(it) && !wireless(it); })) info.unshift('DMX ≈ 44 Hz');
    // 3. longueur data (pas pour les Astera : câble combiné DMX)
    r.segs.forEach(function(s, i){ var it = s.to; if (isAstera(it)) return;
      var mx2 = i === 0 && n.dmax ? n.dmax : c.dmax, wa = Math.min(c.dwarn, mx2), lbl = i === 0 ? 'contrôleur → « ' + nm(it) + ' »' : 'vers « ' + nm(it) + ' »';
      if (s.len > mx2){ if (i === 0 && n.dmax) return;   // déjà signalé par le patch (distance max du contrôleur)
        al('câble data de ' + fr(s.len) + ' m ' + lbl + ' (max ' + fr(mx2) + ' m)', 'booster de signal ou pixel relais, ou contrôleur plus près', it); }
      else if (s.len > wa) al('câble data de ' + fr(s.len) + ' m ' + lbl + ' (au-delà de ' + fr(wa) + ' m : à surveiller)', 'câble data blindé ; booster si ça scintille', it); });
    r.elec = info.join(' · ');
  }

  /* ── général : appelé à la fin de compute() ── */
  function glob(res, C){ var c = cfg(), L = res.elec = [];
    res.byAlim.forEach(function(b){ var ch = b.w / b.a.w * 100; b.charge = ch;
      if (!b.over && ch > c.charge) L.push({ t: 'alim « ' + b.a.nom + ' » chargée à ' + Math.round(ch) + ' % en continu (max ' + c.charge + ' %)', fix: 'alim de ' + Math.ceil(b.w / (c.charge / 100) / 10) * 10 + ' W au moins, ou répartir', it: null }); });
    if (res.alims && C.mat.alimW){ var ch2 = res.restW / (res.alims * C.mat.alimW) * 100; if (ch2 > c.charge) L.push({ t: 'alims « fiche matériel » chargées à ' + Math.round(ch2) + ' % en continu (max ' + c.charge + ' %)', fix: 'prévoir ' + (res.alims + 1) + ' alims de ' + C.mat.alimW + ' W', it: null }); }
    // masse commune : un contrôleur dont les éléments sont sur plusieurs alims
    var ids = {}; C.alims.forEach(function(a){ ids[a.id] = 1; });   // it.alim peut porter d'autres valeurs (« direct »…) : seules les alims du panneau comptent
    C.nodes.forEach(function(n){ var src = {}, its = {};
      res.outs.forEach(function(r){ if (r.n !== n) return; r.items.forEach(function(it){ if (!powered(it) || wireless(it)) return; var k = ids[it.alim] ? 'A:' + it.alim : sep(it) ? 'S:' + it.uid : 'ctrl'; if (!src[k]){ src[k] = 1; its[k] = it; } }); });
      var ks = Object.keys(src); if (ks.length > 1){ var a2 = ks.filter(function(k){ return k !== 'ctrl'; }).map(function(k){ return its[k]; }), it0 = a2[0];
        L.push({ t: 'contrôleur ' + n.nom + ' : éléments sur ' + ks.length + ' alims différentes', fix: 'relier les 0 V (masse commune) entre les alims et le contrôleur', it: it0 }); } });
  }

  /* ── piste de correction pour les autres alertes (patch.js, feuilles.js) ── */
  var FIX = [
    [/max par sortie/, 'couper la chaîne sur une autre sortie'],
    [/1er pixel à/, 'booster de signal ou pixel relais, ou contrôleur plus près'],
    [/univers 0 n'existe pas/, 'univers de départ à 1'],
    [/RGB et RGBW/, 'une sortie par type de LED'],
    [/tubes Astera câblés/, 'ajouter une PowerBox (10 tubes chacune)'],
    [/A en \d+ V sur la sortie|A sur la sortie \(max/, 'alimenter à part : inspecteur → Alim du pixel : à part'],
    [/traverse «/, 'faire le tour de la zone ou passage de câble'],
    [/non câblé/, '🔌 Patch & câblage → ✚ Chaîner'],
    [/sans adresse DMX/, '🔌 → ⚡ Patcher'],
    [/canal \d+ utilisé par/, 'décaler l\'adresse d\'un des éléments ou ⚡ Patcher'],
    [/dépasse 512 canaux/, 'passer la suite sur l\'univers suivant'],
    [/^alim « .* W pour/, 'alim plus puissante ou répartir les éléments'],
    [/^panne/, 'réparer ou remplacer avant le show']
  ];
  function fix(t){ t = String(t || ''); for (var i = 0; i < FIX.length; i++) if (FIX[i][0].test(t)) return FIX[i][1]; return ''; }

  /* ── panneau 🔌 : bilan et réglages ── */
  function bilan(p, res){ (res.elec || []).forEach(function(a){ el('div', { 'class': 'al' }, p, '⚠ ' + a.t + ' → ' + a.fix); }); }
  function reglages(p, num, done){ var c = cfg();
    el('h4', null, p, 'Électrique (chute de tension, data, images/s)');
    var r = el('div', { 'class': 'row' }, p);
    function sel(lbl, list, val, on, f){ var l = el('label', null, r); el('span', null, l, lbl); var s = el('select', { 'aria-label': lbl }, l); list.forEach(function(v){ el('option', { value: String(v) }, s, f(v)); }); s.value = String(val); s.onchange = function(){ on(+s.value); done(); }; }
    sel('Tension', VOLTS, c.volt, function(v){ setCfg('volt', v); }, function(v){ return v + ' V'; });
    sel('Section', SECS, c.sec, function(v){ setCfg('sec', v); }, function(v){ return fr(v, 2) + ' mm²'; });
    num(r, 'Câble alim à part (m)', c.lalim, function(v){ setCfg('lalim', Math.max(0.1, +v || DEF.lalim)); }, { min: '0.1', step: '0.5' });
    num(r, 'Chute max 5 V (%)', c.dv5, function(v){ setCfg('dv5', Math.max(0.5, +v || DEF.dv5)); }, { min: '0.5', step: '0.5' });
    num(r, 'Chute max 12–48 V (%)', c.dv, function(v){ setCfg('dv', Math.max(0.5, +v || DEF.dv)); }, { min: '0.5', step: '0.5' });
    num(r, 'Images/s mini', c.fps, function(v){ setCfg('fps', Math.max(1, +v || DEF.fps)); }, { min: '1' });
    num(r, 'Data : alerte (m)', c.dwarn, function(v){ setCfg('dwarn', Math.max(0.5, +v || DEF.dwarn)); }, { min: '0.5', step: '0.5' });
    num(r, 'Data : max (m)', c.dmax, function(v){ setCfg('dmax', Math.max(0.5, +v || DEF.dmax)); }, { min: '0.5', step: '0.5' });
    num(r, 'Charge alim max (%)', c.charge, function(v){ setCfg('charge', Math.min(100, Math.max(10, +v || DEF.charge))); }, { min: '10', max: '100' });
    el('div', { 'class': 'mut' }, p, 'Tension et section par défaut, modifiables élément par élément (inspecteur). Cuivre aller-retour (ρ = 0,0178 Ω·mm²/m). Images/s : WS2811 / WS2812 à 800 kHz (30 µs par pixel RGB + 300 µs). Fusible = courant × 1,25, calibre au-dessus.'); }

  /* ── inspecteur : tension, alim, câble, section de l'élément ── */
  var _piE = plInspector; plInspector = function(){ _piE.apply(this, arguments); var it = PL.items[PL.sel]; if (!PL.on || !it || !powered(it)) return;
    var ib = document.getElementById('ib'), box = ib && ib.querySelector('.pli'); if (!box || box.querySelector('.pp-el')) return;
    var c = cfg(), st;
    function upd(){ PATCH.compute(false); var q = LAST[it.uid]; st.textContent = q ? '≈ ' + fr(q.a) + ' A · chute ≈ ' + fr(q.pct) + ' % (' + fr(q.v, 2) + ' V) sur ' + fr(q.L) + ' m en ' + fr(q.s, 2) + ' mm²' + (q.pct > dvMax(volt(it)) ? ' ⚠' : '') : '≈ ' + fr(amps(it)) + ' A · chaîne l\'élément pour la chute de tension'; }
    function ch(){ if (typeof plSave === 'function') plSave(); if (document.getElementById('ppPan')) PATCH.panel(true); upd(); }
    function row(lbl){ el('label', { 'class': 'pp-el' }, box, lbl); return el('span', { 'class': 'pp-el' }, box); }
    function sel(lbl, opts, val, on){ var s = el('select', { 'aria-label': lbl }, row(lbl)); opts.forEach(function(o){ el('option', { value: o[0] }, s, o[1]); }); s.value = val; s.onchange = function(){ on(s.value); ch(); }; return s; }
    el('div', { 'class': 'sep pp-el' }, box, 'Électrique');
    sel('Tension', [['', 'auto (' + autoV(it) + ' V)']].concat(VOLTS.map(function(v){ return [String(v), v + ' V']; })), it.volt && VOLTS.indexOf(+it.volt) >= 0 ? String(it.volt) : '', function(v){ if (v) it.volt = +v; else delete it.volt; });
    sel('Alim du pixel', [['', 'par la sortie du contrôleur'], ['sep', 'à part (réinjection)']], sep(it) ? 'sep' : '', function(v){ if (v) it.pwr = 'sep'; else delete it.pwr; });
    var w = row('Câble alim (m)'), i = el('input', { type: 'number', min: '0', step: '0.5', value: lalim(it) == null ? '' : String(lalim(it)), placeholder: 'auto', title: 'Vide = longueur du câble data (par la sortie) ou ' + fr(c.lalim) + ' m (alim à part)' }, w);
    i.style.width = '70px'; i.onchange = function(){ var v = +i.value; if (isFinite(v) && v > 0) it.lalim = Math.min(200, v); else delete it.lalim; ch(); };
    sel('Section', [['', 'projet (' + fr(c.sec, 2) + ' mm²)']].concat(SECS.map(function(v){ return [String(v), fr(v, 2) + ' mm²']; })), it.sec && SECS.indexOf(+it.sec) >= 0 ? String(it.sec) : '', function(v){ if (v) it.sec = +v; else delete it.sec; });
    st = el('span', { 'class': 'pp-el' }, box); st.style.cssText = 'font-family:var(--fn);font-size:11px;grid-column:1/-1'; upd(); };

  window.ELEC = { out: out, glob: glob, fix: fix, bilan: bilan, reglages: reglages, volt: volt, sep: sep, cfg: cfg, fuse: fuse, fps: fps, last: function(u){ return LAST[u]; } };
  // patch.js est chargé avant : on recalcule le panneau s'il est déjà ouvert
  if (document.getElementById('ppPan')) PATCH.panel(true);
})();

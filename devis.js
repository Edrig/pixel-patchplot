/* 💶 Devis (idée reprise de l'onglet « BOM & Quote » de LEW, LightCode Labs) : le matériel à sortir, chiffré.
   - lignes reprises de la liste du matériel (PP_MATERIEL) et des éléments du plan (tubes, rubans au mètre ou en rouleaux, éléments custom) ;
   - prix unitaire HT (achat) et prix de location à la journée, lien fournisseur : retenus par article SUR CET APPAREIL (clé « dv-prix »),
     réutilisés d'un projet à l'autre ;
   - lignes personnalisées, main-d'œuvre (jours d'intermittent ou heures × taux), transport / forfait, marge, remise, TVA (0 / 5,5 / 10 / 20 %,
     ou « TVA non applicable, art. 293 B du CGI »), acompte ;
   - émetteur (nom, adresse, SIRET…) gardé sur cet appareil seulement (clé « dv-emet ») : jamais dans le dépôt ni dans les liens partagés ;
   - le reste du devis (client, numéro, quantités ajustées, options) est gardé avec le projet (clé « dv: » + PL.KEY), hors des liens partagés ;
   - PDF par l'impression du navigateur (page A4 propre) et CSV.
   Tout texte saisi passe par textContent ou esc() ; tous les nombres sont forcés. */
(function(){
  'use strict';
  if (typeof PL === 'undefined' || typeof T === 'undefined') return;
  function $(s, r){ return (r || document).querySelector(s); }
  function el(tag, a, p, txt){ var n = document.createElement(tag); if (a) for (var k in a) if (a[k] != null) n.setAttribute(k, a[k]); if (txt != null) n.textContent = txt; if (p) p.appendChild(n); return n; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ls(k, v){ try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch(e){ return null; } }
  function lj(k, d){ try { var o = JSON.parse(ls(k) || ''); return o && typeof o === 'object' && !Array.isArray(o) ? o : d; } catch(e){ return d; } }
  function sj(k, o){ ls(k, JSON.stringify(o)); }
  function str(v, n){ return String(v == null ? '' : v).slice(0, n || 200); }
  function num(v, lo, hi){ var x = +String(v == null ? '' : v).replace(',', '.').replace(/\s/g, ''); if (!isFinite(x)) x = 0; if (lo != null) x = Math.max(lo, x); if (hi != null) x = Math.min(hi, x); return x; }
  function r2(x){ return Math.round((+x || 0) * 100 + (x >= 0 ? 1e-9 : -1e-9)) / 100; }
  var EUR = (function(){ try { var f = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }); return function(x){ return f.format(r2(x)).replace(/[\u202F\u00A0]/g, '\u00A0'); }; } catch(e){ return function(x){ return nfr(x, 2) + '\u00A0€'; }; } })();
  function nfr(x, d){ var s = (+x || 0).toFixed(d == null ? 2 : d).split('.'), i = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0'); return s[1] ? i + ',' + s[1] : i; }
  function qfr(x){ return String(Math.round((+x || 0) * 100) / 100).replace('.', ','); }   // quantités : 2 ; 12,5
  function slug(s){ return String(s || 'projet').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'projet'; }
  function csvCell(v){ v = String(v == null ? '' : v); if (/^[=+@\t\r-]/.test(v) && !/^-?[\d\s.,]+$/.test(v)) v = "'" + v; return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }   // pas de formule dans un tableur
  function dl(name, text){ var a = el('a', { href: URL.createObjectURL(new Blob(['\uFEFF' + text], { type: 'text/csv;charset=utf-8' })), download: name }, document.body); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 800); }
  function safeUrl(u){ u = String(u || '').trim(); if (!/^https:\/\/[^\s"'<>\\]+$/i.test(u) || u.length > 300) return ''; try { var x = new URL(u); return x.protocol === 'https:' && x.hostname ? x.href : ''; } catch(e){ return ''; } }
  function today(){ var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dfr(iso){ var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; }
  function addDays(iso, n){ var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); if (!m) return ''; var d = new Date(+m[1], +m[2] - 1, +m[3] + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function projName(){ return (($('#plGroup') || {}).value || '').trim(); }
  var TVAS = [0, 5.5, 10, 20];

  /* ── stockage ── */
  var KP = 'dv-prix', KE = 'dv-emet', KD = 'dv-def';
  function SK(){ return 'dv:' + PL.KEY; }
  function prices(){ return lj(KP, {}); }
  function priceOf(k){ var p = prices()[k] || {}; return { pu: num(p.pu, 0, 1e7), pl: num(p.pl, 0, 1e7), url: str(p.url, 300) }; }
  function setPrice(k, f, v){ var P = prices(), o = P[k] = P[k] && typeof P[k] === 'object' ? P[k] : {}; o[f] = v; if (!o.pu && !o.pl && !o.url) delete P[k]; sj(KP, P); }
  var EMET = [['nom', 'Nom / raison sociale', 80], ['adr', 'Adresse', 200, 1], ['siret', 'SIRET', 20], ['tvai', 'N° TVA intracom.', 20], ['ct', 'Contact (mail, tél.)', 120], ['cond', 'Conditions de paiement', 300, 1]];
  var CLI = [['nom', 'Nom', 80], ['adr', 'Adresse', 200, 1], ['ct', 'Contact', 120]];
  function emet(){ var o = lj(KE, {}), r = {}; EMET.forEach(function(f){ r[f[0]] = str(o[f[0]], f[2]); }); return r; }
  function defs(){ var o = lj(KD, {}); return { taux: num(o.taux, 0, 1e6), tva: TVAS.indexOf(+o.tva) >= 0 ? +o.tva : 20, a293: !!o.a293, acompte: o.acompte == null ? 30 : num(o.acompte, 0, 100), valid: o.valid == null ? 30 : Math.round(num(o.valid, 0, 365)) }; }
  function setDef(k, v){ var o = lj(KD, {}); o[k] = v; sj(KD, o); }
  function state(){ var o = lj(SK(), {}), D = defs(), s = {
      mode: o.mode === 'loc' ? 'loc' : 'achat', jours: Math.max(1, Math.round(num(o.jours, 1, 365))) || 1,
      ov: {}, hide: [], notes: {}, perso: [],
      mo: { on: o.mo ? !!o.mo.on : false, lbl: str(o.mo && o.mo.lbl, 80) || 'Régisseur lumière (montage, programmation, exploitation)', pers: Math.round(num(o.mo && o.mo.pers != null ? o.mo.pers : 1, 0, 99)), n: num(o.mo && o.mo.n != null ? o.mo.n : 1, 0, 999), u: o.mo && o.mo.u === 'h' ? 'h' : 'j', taux: o.mo && o.mo.taux != null ? num(o.mo.taux, 0, 1e6) : D.taux },
      tr: { lbl: str(o.tr && o.tr.lbl, 80) || 'Transport', v: num(o.tr && o.tr.v, 0, 1e7) },
      marge: num(o.marge, 0, 1000), remise: num(o.remise, 0, 100), tva: o.tva != null && TVAS.indexOf(+o.tva) >= 0 ? +o.tva : D.tva, a293: o.a293 != null ? !!o.a293 : D.a293,
      acompte: o.acompte != null ? num(o.acompte, 0, 100) : D.acompte, valid: o.valid != null ? Math.round(num(o.valid, 0, 365)) : D.valid,
      roul: num(o.roul, 0, 100), plan: o.plan !== false,
      client: {}, num: str(o.num, 30), date: /^\d{4}-\d{2}-\d{2}$/.test(o.date || '') ? o.date : today(), objet: str(o.objet, 120) };
    if (!s.num) s.num = 'D-' + s.date.replace(/-/g, '') + '-01';
    CLI.forEach(function(f){ s.client[f[0]] = str(o.client && o.client[f[0]], f[2]); });
    if (o.ov && typeof o.ov === 'object') Object.keys(o.ov).slice(0, 500).forEach(function(k){ s.ov[str(k)] = num(o.ov[k], 0, 1e6); });
    if (o.notes && typeof o.notes === 'object') Object.keys(o.notes).slice(0, 500).forEach(function(k){ var v = str(o.notes[k], 200); if (v) s.notes[str(k)] = v; });
    if (Array.isArray(o.hide)) s.hide = o.hide.slice(0, 500).map(function(k){ return str(k); });
    if (Array.isArray(o.perso)) s.perso = o.perso.slice(0, 200).filter(function(x){ return x && typeof x === 'object'; }).map(function(x){
      return { id: String(x.id || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 12) || Math.random().toString(36).slice(2, 9), k: str(x.k, 120), q: num(x.q, 0, 1e6), u: str(x.u, 12) || 'u', pu: num(x.pu, 0, 1e7), pl: num(x.pl, 0, 1e7), url: str(x.url, 300), note: str(x.note, 200) }; });
    return s; }
  function save(s){ sj(SK(), s); }

  /* ── lignes calculées : éléments du plan + liste du matériel ── */
  function planLines(s){ var by = {}, order = [], rub = {}, ro = [];
    function add(k, q, u){ if (!by[k]){ by[k] = { k: k, q: 0, u: u }; order.push(k); } by[k].q += q; }
    PL.items.forEach(function(it){ var ty = T[it.t] || {}; if (it.deco || ty.deco || it.t === 'ext') return;
      if (ty.tube){ if (it.t === 'tubepx') add(ty.n + ' · ' + qfr(+it.len || ty.tube.len) + ' m', 1, 'u'); else add(ty.n, 1, 'u'); }
      else if (it.t === 'ruban' && typeof rbCalc === 'function'){ var dn = Math.round(+it.dens || 60); try { if (rub[dn] == null){ rub[dn] = 0; ro.push(dn); } rub[dn] += +rbCalc(it).len || 0; } catch(e){} }
      else if (it.t === 'custom') add('Élément LED custom : ' + str(it.lbl || 'sans nom', 60), 1, 'u'); });
    var L = order.map(function(k){ return by[k]; });
    ro.forEach(function(dn){ var m = rub[dn], nm = 'Ruban LED pixel ' + dn + ' LED/m'; if (!(m > 0)) return;
      if (s.roul > 0) L.push({ k: nm + ' · rouleau de ' + qfr(s.roul) + ' m', q: Math.ceil(m / s.roul - 1e-9), u: 'rouleau', info: qfr(m) + ' m tracés' });
      else L.push({ k: nm + ' (au mètre)', q: Math.ceil(m * 2 - 1e-9) / 2, u: 'm', info: qfr(m) + ' m tracés, arrondi au demi-mètre' }); });
    return L; }
  function lines(s){ var M = [], seen = {};
    try { M = window.PP_MATERIEL ? PP_MATERIEL() || [] : []; } catch(e){ M = []; }
    var L = [];
    M.forEach(function(m){ if (!m || m.k == null) return; var k = str(m.k, 120); seen[k] = 1; L.push({ k: k, q: num(m.n, 0, 1e6), u: str(m.u || m.unite || 'u', 12), src: 'mat' }); });
    var P = s.plan ? planLines(s).filter(function(l){ l.src = 'plan'; return !seen[l.k]; }) : [];   // une liste du matériel qui contient déjà l'article l'emporte
    return P.concat(L); }

  /* ── calcul ── */
  function calc(s){ var m = 1 + s.marge / 100, J = s.mode === 'loc' ? s.jours : 1, rows = [], hid = [];
    function row(l, perso){ var P = perso ? { pu: l.pu, pl: l.pl, url: l.url } : priceOf(l.k), cost = s.mode === 'loc' ? P.pl : P.pu, puc = r2(cost * m), q = perso ? l.q : (s.ov[l.k] != null ? s.ov[l.k] : l.q);
      return { l: l, perso: perso, q: q, q0: l.q, u: l.u, cost: cost, pu: puc, tot: r2(q * puc * J), url: P.url, note: perso ? l.note : (s.notes[l.k] || '') }; }
    lines(s).forEach(function(l){ if (s.hide.indexOf(l.k) >= 0) hid.push(l); else rows.push(row(l, false)); });
    s.perso.forEach(function(l){ rows.push(row(l, true)); });
    var mat = r2(rows.reduce(function(a, r){ return a + r.tot; }, 0));
    var mo = s.mo.on ? r2(s.mo.pers * s.mo.n * s.mo.taux) : 0, tr = r2(s.tr.v);
    var sous = r2(mat + mo + tr), rem = r2(sous * s.remise / 100), ht = r2(sous - rem), tx = s.a293 ? 0 : s.tva, tva = r2(ht * tx / 100), ttc = r2(ht + tva), ac = r2(ttc * s.acompte / 100);
    return { rows: rows, hid: hid, J: J, mat: mat, mo: mo, tr: tr, sous: sous, rem: rem, ht: ht, tx: tx, tva: tva, ttc: ttc, ac: ac, reste: r2(ttc - ac), cost: r2(rows.reduce(function(a, r){ return a + r.q * r.cost * J; }, 0)) }; }

  /* ── style ── */
  var CSS = '.dv-ov{position:fixed;inset:0;z-index:7600;background:rgba(20,16,8,.45);display:flex;align-items:flex-start;justify-content:center;padding:3vh 12px;overflow:auto}'
    + '.dv-box{background:var(--paper,#F2EDE0);color:var(--ink,#1C1408);border:1px solid var(--ink,#1C1408);border-radius:10px;width:min(1000px,100%);box-shadow:0 10px 40px rgba(0,0,0,.35);font:12px var(--fn,monospace);display:flex;flex-direction:column;max-height:94vh}'
    + '.dv-hd{display:flex;gap:8px;align-items:center;padding:10px 12px;border-bottom:1px solid var(--rule,#C8B888);flex-wrap:wrap}.dv-hd b{font:600 15px var(--fb,sans-serif);flex:1}'
    + '.dv-bd{overflow:auto;padding:10px 12px 14px;display:grid;gap:12px}.dv-bd h4{font:600 13px var(--fb,sans-serif);margin:0 0 4px}.dv-mut{color:var(--ink-mid,#5C4A28);font-size:11px}'
    + '.dv-bt{font:12px var(--fn,monospace);padding:5px 9px;border:1px solid var(--rule,#C8B888);border-radius:5px;background:transparent;color:inherit;cursor:pointer}.dv-bt.go{background:var(--ink,#1C1408);color:var(--paper,#F2EDE0);border-color:var(--ink,#1C1408)}.dv-bt.on{outline:2px solid #C9A227}'
    + '.dv-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.dv-box input,.dv-box select,.dv-box textarea{font:12px var(--fn,monospace);padding:4px 5px;border:1px solid var(--rule,#C8B888);border-radius:4px;background:var(--paper,#fff);color:inherit;min-width:0;box-sizing:border-box}'
    + '.dv-box textarea{resize:vertical;min-height:2.6em}.dv-box label{display:inline-flex;gap:4px;align-items:center}.dv-n{width:78px;text-align:right}.dv-ns{width:56px;text-align:right}'
    + '.dv-hdr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.dv-hdr fieldset{border:1px solid var(--rule,#C8B888);border-radius:6px;padding:6px 8px;display:grid;gap:4px;margin:0;min-width:0}.dv-hdr legend{font-weight:600;padding:0 4px}.dv-hdr label{display:grid;grid-template-columns:1fr;gap:1px}.dv-hdr input,.dv-hdr textarea{width:100%}'
    + '.dv-l{display:grid;grid-template-columns:minmax(0,1fr) 70px 64px 92px 100px 30px;gap:4px 6px;align-items:center;padding:5px 0;border-bottom:1px dashed var(--rule,#C8B888)}.dv-l.th{font-weight:600;border-bottom:1px solid var(--ink,#1C1408)}'
    + '.dv-l .dv-k{min-width:0;overflow-wrap:anywhere}.dv-l .dv-t{text-align:right;font-weight:600}.dv-l .dv-x2{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:4px 6px}.dv-l .dv-x2 input{width:100%}.dv-l .dv-q{width:100%;text-align:right}.dv-l .dv-p{width:100%;text-align:right}.dv-l .dv-u{width:100%}'
    + '.dv-l .dv-cm{font-size:10px;color:var(--ink-mid,#5C4A28)}.dv-l a{color:inherit}.dv-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.dv-opts>div{border:1px solid var(--rule,#C8B888);border-radius:6px;padding:6px 8px;display:grid;gap:6px;min-width:0;align-content:start}'
    + '.dv-tot{display:grid;grid-template-columns:auto auto;justify-content:end;gap:2px 18px;font-size:13px}.dv-tot .r{text-align:right}.dv-tot .big{font-weight:700;font-size:15px;border-top:1px solid var(--ink,#1C1408);padding-top:3px}'
    + '#dvMsg{min-height:1.2em}#dvMsg.al{color:#C62828}'
    + '@media (max-width:760px){.dv-ov{padding:0}.dv-box{border-radius:0;max-height:none;min-height:100%}.dv-hdr,.dv-opts{grid-template-columns:1fr}'
    + '.dv-l{grid-template-columns:minmax(0,1fr) 36px minmax(0,1fr) minmax(0,1.25fr) 30px;gap:4px}.dv-l .dv-k{grid-column:1/-1}.dv-l.th{display:none}.dv-l .dv-x2{grid-template-columns:1fr}}'
    + '.dv-print{display:none}'
    + '@media print{body.dv-printing>*:not(.dv-print){display:none!important}body.dv-printing{background:#fff!important}.dv-print{display:block!important}}'
    + '.dv-print{color:#111;font:10.5pt/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;background:#fff}.dv-print h1{font:700 20pt Georgia,serif;margin:0;letter-spacing:.02em}.dv-print .dp-top{display:flex;justify-content:space-between;gap:20px;margin-bottom:14px}'
    + '.dv-print .dp-who{white-space:pre-line}.dv-print .dp-box{background:#fff;border:1px solid #999;border-radius:4px;padding:8px 10px;min-width:40%;white-space:pre-line}.dv-print .dp-meta{margin:6px 0 12px;color:#333}'
    + '.dv-print table{border-collapse:collapse;width:100%}.dv-print th,.dv-print td{border-bottom:1px solid #bbb;padding:4px 5px;text-align:left;vertical-align:top}.dv-print th{border-bottom:1.5px solid #111;font-size:9pt}.dv-print .dp-n{text-align:right;white-space:nowrap}.dv-print .dp-sm{font-size:8.5pt;color:#444}'
    + '.dv-print .dp-tot{margin:10px 0 0 auto;width:auto}.dv-print .dp-tot td{border:none;padding:2px 6px}.dv-print .dp-tot .dp-big td{border-top:1.5px solid #111;font-weight:700;font-size:12pt}.dv-print .dp-foot{margin-top:16px;font-size:9pt;color:#333;white-space:pre-line}.dv-print .dp-sig{margin-top:18px;display:flex;justify-content:flex-end}.dv-print .dp-sig div{border:1px solid #999;width:46%;height:70px;padding:6px;font-size:9pt}'
    + '.dv-print tr{break-inside:avoid}';
  el('style', null, document.head).textContent = CSS;

  /* ── fenêtre ── */
  var OV = null, BODY = null, S = null;
  function msg(t, bad){ var m = $('#dvMsg'); if (m){ m.textContent = t; m.className = bad ? 'al' : ''; } }
  function open(){ close(); S = state();
    OV = el('div', { 'class': 'dv-ov', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Devis' }, document.body);
    var bx = el('div', { 'class': 'dv-box' }, OV), hd = el('div', { 'class': 'dv-hd' }, bx);
    el('b', null, hd, '💶 Devis');
    var bp = el('button', { type: 'button', 'class': 'dv-bt go' }, hd, '🖨 Imprimer / PDF'); bp.onclick = printDevis;
    var bc = el('button', { type: 'button', 'class': 'dv-bt' }, hd, '⬇ CSV'); bc.onclick = csv;
    var x = el('button', { type: 'button', 'class': 'dv-bt', 'aria-label': 'Fermer' }, hd, '✕'); x.onclick = close;
    BODY = el('div', { 'class': 'dv-bd' }, bx);
    OV.addEventListener('mousedown', function(e){ if (e.target === OV) close(); });
    window.addEventListener('keydown', esck, true);
    render(); }
  function esck(e){ if (e.key === 'Escape' && OV){ e.stopPropagation(); close(); } }
  function close(){ if (OV) OV.remove(); OV = null; BODY = null; window.removeEventListener('keydown', esck, true); }
  function commit(full){ save(S); if (full) render(); else totals(); }

  // petits champs
  function inp(p, a, val, on){ var i = el('input', a, p); i.value = val == null ? '' : String(val); i.addEventListener('change', function(){ on(i.value, i); }); return i; }
  function nIn(p, val, on, a){ a = Object.assign({ type: 'text', inputmode: 'decimal', 'class': 'dv-n' }, a || {}); var i = inp(p, a, String(val).replace('.', ','), function(v, i){ var x = on(v); if (x != null) i.value = String(x).replace('.', ','); }); return i; }
  function lab(p, t, cls){ var l = el('label', cls ? { 'class': cls } : null, p); el('span', null, l, t); return l; }

  function render(){ if (!BODY) return; var keepY = BODY.scrollTop; BODY.innerHTML = ''; var C = calc(S);
    if (window.PP_DEMO) el('div', { 'class': 'dv-mut' }, BODY, '🎬 Démo : rien n\'est gardé, ni les prix ni l\'émetteur.');

    /* en-tête */
    var H = el('div', { 'class': 'dv-hdr' }, BODY), E = emet();
    var f1 = el('fieldset', null, H); el('legend', null, f1, 'Émetteur (sur cet appareil)');
    EMET.forEach(function(f){ if (f[0] === 'cond') return; var l = lab(f1, f[1]), a = { maxlength: String(f[2]), autocomplete: 'off' }; var i = f[3] ? el('textarea', Object.assign({ rows: '2' }, a), l) : el('input', Object.assign({ type: 'text' }, a), l); i.value = E[f[0]];
      i.addEventListener('change', function(){ var o = emet(); o[f[0]] = str(i.value, f[2]); sj(KE, o); }); });
    var f2 = el('fieldset', null, H); el('legend', null, f2, 'Client');
    CLI.forEach(function(f){ var l = lab(f2, f[1]), a = { maxlength: String(f[2]), autocomplete: 'off' }; var i = f[3] ? el('textarea', Object.assign({ rows: '2' }, a), l) : el('input', Object.assign({ type: 'text' }, a), l); i.value = S.client[f[0]];
      i.addEventListener('change', function(){ S.client[f[0]] = str(i.value, f[2]); save(S); }); });
    var f3 = el('fieldset', null, H); el('legend', null, f3, 'Devis');
    inp(lab(f3, 'N° de devis'), { type: 'text', maxlength: '30' }, S.num, function(v){ S.num = str(v, 30).trim() || S.num; save(S); });
    inp(lab(f3, 'Objet'), { type: 'text', maxlength: '120', placeholder: projName() || 'Projet' }, S.objet, function(v){ S.objet = str(v, 120); save(S); });
    inp(lab(f3, 'Date'), { type: 'date' }, S.date, function(v){ if (/^\d{4}-\d{2}-\d{2}$/.test(v)){ S.date = v; save(S); render(); } });
    var lv = lab(f3, 'Validité (jours)'); nIn(lv, S.valid, function(v){ S.valid = Math.round(num(v, 0, 365)); setDef('valid', S.valid); save(S); render(); return S.valid; });
    el('div', { 'class': 'dv-mut' }, f3, S.valid ? 'Valable jusqu\'au ' + dfr(addDays(S.date, S.valid)) : 'Sans date de validité');

    /* mode */
    var md = el('div', { 'class': 'dv-row' }, BODY);
    [['achat', '🛒 Achat'], ['loc', '📅 Location']].forEach(function(o){ var b = el('button', { type: 'button', 'class': 'dv-bt' + (S.mode === o[0] ? ' on go' : ''), 'aria-pressed': S.mode === o[0] ? 'true' : 'false' }, md, o[1]); b.onclick = function(){ S.mode = o[0]; commit(true); }; });
    if (S.mode === 'loc'){ var lj2 = lab(md, 'Nombre de jours'); nIn(lj2, S.jours, function(v){ S.jours = Math.max(1, Math.round(num(v, 1, 365))); commit(true); return S.jours; }, { 'class': 'dv-ns' }); }
    var lr = lab(md, 'Ruban en rouleaux de (m, 0 = au mètre)'); nIn(lr, S.roul, function(v){ S.roul = num(v, 0, 100); commit(true); return S.roul; }, { 'class': 'dv-ns' });
    var lp = el('label', null, md), cp = el('input', { type: 'checkbox' }, lp); el('span', null, lp, 'Éléments du plan (tubes, rubans)'); cp.checked = S.plan; cp.onchange = function(){ S.plan = cp.checked; commit(true); };

    /* lignes */
    el('h4', null, BODY, 'Matériel' + (S.mode === 'loc' ? ' (location à la journée × ' + S.jours + ' j)' : ''));
    var tb = el('div', null, BODY), th = el('div', { 'class': 'dv-l th' }, tb);
    ['Article', 'Qté', 'Unité', S.mode === 'loc' ? 'PU HT / jour' : 'PU HT', 'Total HT', ''].forEach(function(t, i){ el('div', i === 4 ? { 'class': 'dv-t' } : null, th, t); });
    if (!C.rows.length) el('div', { 'class': 'dv-mut' }, tb, 'Aucune ligne : ajoute des éléments au plan, un contrôleur et des chaînes (🔌 Patch & câblage), ou une ligne personnalisée.');
    C.rows.forEach(function(r){ var l = r.l, d = el('div', { 'class': 'dv-l' }, tb);
      var kc = el('div', { 'class': 'dv-k' }, d);
      if (r.perso){ var ki = inp(kc, { type: 'text', maxlength: '120', placeholder: 'Désignation', 'aria-label': 'Désignation', style: 'width:100%' }, l.k, function(v){ l.k = str(v, 120); var P = priceOf(l.k); if (!l.pu && !l.pl && (P.pu || P.pl)){ l.pu = P.pu; l.pl = P.pl; if (!l.url) l.url = P.url; commit(true); } else save(S); }); }
      else { el('span', null, kc, l.k); var cm = l.src === 'plan' ? 'plan' + (l.info ? ' · ' + l.info : '') : 'liste du matériel'; if (r.q !== r.q0) cm += ' · calculé : ' + qfr(r.q0); el('div', { 'class': 'dv-cm' }, kc, cm); }
      nIn(d, r.q, function(v){ var q = num(v, 0, 1e6); if (r.perso) l.q = q; else if (q === r.q0) delete S.ov[l.k]; else S.ov[l.k] = q; commit(true); return q; }, { 'class': 'dv-q', 'aria-label': 'Quantité' });
      if (r.perso) inp(d, { type: 'text', maxlength: '12', 'class': 'dv-u', 'aria-label': 'Unité' }, l.u, function(v){ l.u = str(v, 12).trim() || 'u'; save(S); }); else el('div', null, d, r.u);
      var f = S.mode === 'loc' ? 'pl' : 'pu';
      nIn(d, r.cost, function(v){ var x = r2(num(v, 0, 1e7)); if (r.perso){ l[f] = x; if (l.k) setPrice(l.k, f, x); } else setPrice(l.k, f, x); commit(true); return x; }, { 'class': 'dv-p', 'aria-label': S.mode === 'loc' ? 'Prix de location HT par jour' : 'Prix unitaire HT', title: 'Coût HT, retenu pour cet article sur cet appareil' + (S.marge ? ' ; marge ajoutée au devis' : '') });
      el('div', { 'class': 'dv-t' }, d, EUR(r.tot));
      var del = el('button', { type: 'button', 'class': 'dv-bt', title: r.perso ? 'Supprimer la ligne' : 'Retirer du devis', 'aria-label': r.perso ? 'Supprimer la ligne' : 'Retirer du devis' }, d, '✕');
      del.onclick = function(){ if (r.perso) S.perso = S.perso.filter(function(z){ return z !== l; }); else S.hide.push(l.k); commit(true); };
      var x2 = el('div', { 'class': 'dv-x2' }, d), uw = el('div', { 'class': 'dv-row', style: 'flex-wrap:nowrap' }, x2);
      inp(uw, { type: 'url', maxlength: '300', placeholder: 'Lien fournisseur (https://…)', 'aria-label': 'Lien fournisseur', style: 'flex:1' }, r.url, function(v){ v = str(v, 300).trim(); if (r.perso) l.url = v; if (l.k) setPrice(l.k, 'url', v); commit(true); });
      var su = safeUrl(r.url); if (su){ var a = el('a', { href: su, target: '_blank', rel: 'noopener noreferrer nofollow', title: su }, uw, '↗'); a.style.padding = '0 4px'; }
      else if (r.url) el('span', { 'class': 'dv-cm', title: 'Seuls les liens https:// sont ouverts' }, uw, '(texte)');
      inp(x2, { type: 'text', maxlength: '200', placeholder: 'Note (imprimée sous la ligne)', 'aria-label': 'Note' }, r.note, function(v){ v = str(v, 200); if (r.perso) l.note = v; else if (v) S.notes[l.k] = v; else delete S.notes[l.k]; save(S); });
      if (S.marge && r.cost) el('div', { 'class': 'dv-cm', style: 'grid-column:1/-1' }, d, 'Coût ' + EUR(r.cost) + ' + marge ' + qfr(S.marge) + ' % → ' + EUR(r.pu) + (S.mode === 'loc' ? ' / jour' : '') + ' au devis'); });
    var ar = el('div', { 'class': 'dv-row' }, BODY), ab = el('button', { type: 'button', 'class': 'dv-bt' }, ar, '+ Ligne personnalisée');
    ab.onclick = function(){ S.perso.push({ id: Math.random().toString(36).slice(2, 9), k: '', q: 1, u: 'u', pu: 0, pl: 0, url: '', note: '' }); commit(true); var q = BODY.querySelectorAll('.dv-k input'); if (q.length) q[q.length - 1].focus(); };
    if (C.hid.length){ var rb = el('button', { type: 'button', 'class': 'dv-bt', title: C.hid.map(function(l){ return l.k; }).join(', ') }, ar, '↺ Remettre ' + C.hid.length + ' ligne' + (C.hid.length > 1 ? 's' : '') + ' retirée' + (C.hid.length > 1 ? 's' : '')); rb.onclick = function(){ S.hide = []; commit(true); }; }
    if (Object.keys(S.ov).length){ var rq = el('button', { type: 'button', 'class': 'dv-bt' }, ar, '↺ Quantités calculées'); rq.onclick = function(){ S.ov = {}; commit(true); }; }
    el('div', { 'class': 'dv-mut' }, BODY, 'Prix et liens fournisseurs retenus par article sur cet appareil, pour les prochains devis. Quantités reprises du plan et du câblage : modifiables ici sans toucher au projet.');

    /* options */
    var O = el('div', { 'class': 'dv-opts' }, BODY);
    var o1 = el('div', null, O); el('h4', null, o1, 'Main-d\'œuvre');
    var mr = el('label', null, o1), mc = el('input', { type: 'checkbox' }, mr); el('span', null, mr, 'Ajouter la main-d\'œuvre'); mc.checked = S.mo.on; mc.onchange = function(){ S.mo.on = mc.checked; commit(true); };
    if (S.mo.on){ inp(o1, { type: 'text', maxlength: '80', 'aria-label': 'Intitulé de la main-d\'œuvre', style: 'width:100%' }, S.mo.lbl, function(v){ S.mo.lbl = str(v, 80).trim() || 'Main-d\'œuvre'; save(S); });
      var m2 = el('div', { 'class': 'dv-row' }, o1);
      nIn(lab(m2, 'Personnes'), S.mo.pers, function(v){ S.mo.pers = Math.round(num(v, 0, 99)); commit(); return S.mo.pers; }, { 'class': 'dv-ns' });
      nIn(lab(m2, 'Durée'), S.mo.n, function(v){ S.mo.n = r2(num(v, 0, 999)); commit(); return S.mo.n; }, { 'class': 'dv-ns' });
      var us = el('select', { 'aria-label': 'Unité de durée' }, m2); [['j', 'jour(s)'], ['h', 'heure(s)']].forEach(function(o){ el('option', { value: o[0] }, us, o[1]); }); us.value = S.mo.u; us.onchange = function(){ S.mo.u = us.value === 'h' ? 'h' : 'j'; commit(true); };
      nIn(lab(m2, 'Taux HT / ' + (S.mo.u === 'h' ? 'heure' : 'jour')), S.mo.taux, function(v){ S.mo.taux = r2(num(v, 0, 1e6)); setDef('taux', S.mo.taux); commit(); return S.mo.taux; });
      el('div', { 'class': 'dv-mut' }, o1, 'Par défaut en jours (cachet d\'intermittent) ; le taux saisi est retenu sur cet appareil.'); }
    var o2 = el('div', null, O); el('h4', null, o2, 'Transport, marge, remise');
    var t1 = el('div', { 'class': 'dv-row' }, o2);
    inp(t1, { type: 'text', maxlength: '80', 'aria-label': 'Intitulé du forfait', style: 'flex:1;min-width:120px' }, S.tr.lbl, function(v){ S.tr.lbl = str(v, 80).trim() || 'Transport'; save(S); });
    nIn(t1, S.tr.v, function(v){ S.tr.v = r2(num(v, 0, 1e7)); commit(); return S.tr.v; }, { 'aria-label': 'Montant du forfait HT' }); el('span', null, t1, '€ HT');
    var t2 = el('div', { 'class': 'dv-row' }, o2);
    nIn(lab(t2, 'Marge sur le matériel (%)'), S.marge, function(v){ S.marge = num(v, 0, 1000); commit(true); return S.marge; }, { 'class': 'dv-ns' });
    nIn(lab(t2, 'Remise (%)'), S.remise, function(v){ S.remise = num(v, 0, 100); commit(); return S.remise; }, { 'class': 'dv-ns' });
    var o3 = el('div', null, O); el('h4', null, o3, 'TVA et acompte');
    var v1 = el('div', { 'class': 'dv-row' }, o3), vs = el('select', { 'aria-label': 'Taux de TVA' }, lab(v1, 'TVA'));
    TVAS.forEach(function(t){ el('option', { value: String(t) }, vs, qfr(t) + ' %'); }); vs.value = String(S.tva); vs.disabled = S.a293;
    vs.onchange = function(){ S.tva = TVAS.indexOf(+vs.value) >= 0 ? +vs.value : 20; setDef('tva', S.tva); commit(); };
    var al = el('label', null, v1), ac = el('input', { type: 'checkbox' }, al); el('span', null, al, 'TVA non applicable, art. 293 B du CGI'); ac.checked = S.a293;
    ac.onchange = function(){ S.a293 = ac.checked; setDef('a293', S.a293); commit(true); };
    var v2 = el('div', { 'class': 'dv-row' }, o3); nIn(lab(v2, 'Acompte à la commande (%)'), S.acompte, function(v){ S.acompte = num(v, 0, 100); setDef('acompte', S.acompte); commit(); return S.acompte; }, { 'class': 'dv-ns' });
    var o4 = el('div', null, O); el('h4', null, o4, 'Conditions (imprimées en bas)');
    var ct = el('textarea', { rows: '3', maxlength: '300', 'aria-label': 'Conditions de paiement', placeholder: 'Ex. : paiement à 30 jours par virement. Gardé sur cet appareil.', style: 'width:100%' }, o4); ct.value = emet().cond;
    ct.addEventListener('change', function(){ var o = emet(); o.cond = str(ct.value, 300); sj(KE, o); });

    /* totaux */
    el('div', { 'class': 'dv-tot', id: 'dvTot', 'aria-live': 'polite' }, BODY);
    el('div', { id: 'dvMsg', role: 'status' }, BODY);
    totals(); BODY.scrollTop = keepY; }

  function totLines(C){ var L = [['Matériel HT', C.mat]];
    if (S.mo.on) L.push([S.mo.lbl + ' (' + S.mo.pers + ' × ' + qfr(S.mo.n) + ' ' + (S.mo.u === 'h' ? 'h' : 'j') + ' × ' + EUR(S.mo.taux) + ')', C.mo]);
    if (C.tr) L.push([S.tr.lbl, C.tr]);
    if (C.rem) { L.push(['Sous-total HT', C.sous]); L.push(['Remise ' + qfr(S.remise) + ' %', -C.rem]); }
    L.push(['Total HT', C.ht, 'big']);
    L.push([S.a293 ? 'TVA non applicable, art. 293 B du CGI' : 'TVA ' + qfr(C.tx) + ' %', C.tva]);
    L.push(['Total TTC', C.ttc, 'big']);
    if (S.acompte){ L.push(['Acompte ' + qfr(S.acompte) + ' %', C.ac]); L.push(['Reste dû', C.reste]); }
    return L; }
  function totals(){ var t = $('#dvTot'); if (!t) return; var C = calc(S); t.innerHTML = '';
    totLines(C).forEach(function(l){ el('div', l[2] ? { 'class': l[2] } : null, t, l[0]); el('div', { 'class': 'r' + (l[2] ? ' ' + l[2] : '') }, t, EUR(l[1])); });
    // les totaux des lignes changent avec la marge : mise à jour sans tout redessiner
    if (S.marge && C.cost) { el('div', { 'class': 'dv-mut' }, t, 'Coût du matériel (sans marge)'); el('div', { 'class': 'r dv-mut' }, t, EUR(C.cost)); } }

  /* ── impression ── */
  function html(){ var C = calc(S), E = emet(), J = C.J, ob = S.objet || projName();
    var h = '<div class="dp-top"><div><h1>DEVIS</h1><div class="dp-who"><b>' + esc(E.nom || '') + '</b>' + (E.adr ? '\n' + esc(E.adr) : '') + (E.siret ? '\nSIRET ' + esc(E.siret) : '') + (E.tvai ? '\nTVA ' + esc(E.tvai) : '') + (E.ct ? '\n' + esc(E.ct) : '') + '</div></div>'
      + '<div class="dp-box"><b>' + esc(S.client.nom || 'Client') + '</b>' + (S.client.adr ? '\n' + esc(S.client.adr) : '') + (S.client.ct ? '\n' + esc(S.client.ct) : '') + '</div></div>'
      + '<div class="dp-meta">Devis n° <b>' + esc(S.num) + '</b> · du ' + esc(dfr(S.date)) + (S.valid ? ' · valable jusqu\'au ' + esc(dfr(addDays(S.date, S.valid))) : '') + (ob ? '<br>Objet : ' + esc(ob) : '') + (S.mode === 'loc' ? '<br>Location du matériel : ' + J + ' jour' + (J > 1 ? 's' : '') : '') + '</div>';
    h += '<table><thead><tr><th>Désignation</th><th class="dp-n">Qté</th><th>Unité</th><th class="dp-n">' + (S.mode === 'loc' ? 'PU HT / jour' : 'PU HT') + '</th>' + (S.mode === 'loc' ? '<th class="dp-n">Jours</th>' : '') + '<th class="dp-n">Total HT</th></tr></thead><tbody>';
    C.rows.forEach(function(r){ if (!r.q && !r.tot) return; h += '<tr><td>' + esc(r.l.k || '—') + (r.note ? '<div class="dp-sm">' + esc(r.note) + '</div>' : '') + (r.url ? '<div class="dp-sm">' + esc(r.url) + '</div>' : '') + '</td><td class="dp-n">' + esc(qfr(r.q)) + '</td><td>' + esc(r.u) + '</td><td class="dp-n">' + EUR(r.pu) + '</td>' + (S.mode === 'loc' ? '<td class="dp-n">' + J + '</td>' : '') + '<td class="dp-n">' + EUR(r.tot) + '</td></tr>'; });
    if (S.mo.on) h += '<tr><td>' + esc(S.mo.lbl) + (S.mo.pers > 1 ? '<div class="dp-sm">' + S.mo.pers + ' personnes</div>' : '') + '</td><td class="dp-n">' + esc(qfr(S.mo.pers * S.mo.n)) + '</td><td>' + (S.mo.u === 'h' ? 'heure' : 'jour') + '</td><td class="dp-n">' + EUR(S.mo.taux) + '</td>' + (S.mode === 'loc' ? '<td></td>' : '') + '<td class="dp-n">' + EUR(C.mo) + '</td></tr>';
    if (C.tr) h += '<tr><td>' + esc(S.tr.lbl) + '</td><td class="dp-n">1</td><td>forfait</td><td class="dp-n">' + EUR(C.tr) + '</td>' + (S.mode === 'loc' ? '<td></td>' : '') + '<td class="dp-n">' + EUR(C.tr) + '</td></tr>';
    h += '</tbody></table><table class="dp-tot">' + totLines(C).filter(function(l){ return l[0] !== 'Matériel HT' || S.mo.on || C.tr || C.rem; }).map(function(l){ return '<tr' + (l[2] ? ' class="dp-big"' : '') + '><td>' + esc(l[0]) + '</td><td class="dp-n">' + EUR(l[1]) + '</td></tr>'; }).join('') + '</table>';
    var foot = []; if (S.a293) foot.push('TVA non applicable, art. 293 B du CGI.'); if (E.cond) foot.push(E.cond); if (S.acompte) foot.push('Acompte de ' + qfr(S.acompte) + ' % (' + EUR(C.ac) + ') à la signature.');
    h += '<div class="dp-foot">' + esc(foot.join('\n')) + '</div><div class="dp-sig"><div>Bon pour accord, date et signature du client :</div></div>';
    return h; }
  function printDevis(){ if (!S) S = state(); var d = el('div', { 'class': 'dv-print' }, document.body); d.innerHTML = html();
    var pg = el('style', null, document.head); pg.textContent = '@page{size:A4 portrait;margin:14mm}';
    document.body.classList.add('dv-printing'); var done = function(){ document.body.classList.remove('dv-printing'); d.remove(); pg.remove(); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done); setTimeout(function(){ window.print(); setTimeout(done, 1500); }, 60); }

  /* ── CSV ── */
  function csv(){ if (!S) S = state(); var C = calc(S), L = ['designation;quantite;unite;pu_ht;jours;total_ht;fournisseur;note'], J = C.J;
    function f(x){ return (r2(x)).toFixed(2).replace('.', ','); }
    C.rows.forEach(function(r){ L.push([r.l.k, qfr(r.q), r.u, f(r.pu), J, f(r.tot), r.url, r.note].map(csvCell).join(';')); });
    if (S.mo.on) L.push([S.mo.lbl, qfr(S.mo.pers * S.mo.n), S.mo.u === 'h' ? 'heure' : 'jour', f(S.mo.taux), '', f(C.mo), '', ''].map(csvCell).join(';'));
    if (C.tr) L.push([S.tr.lbl, 1, 'forfait', f(C.tr), '', f(C.tr), '', ''].map(csvCell).join(';'));
    L.push('');
    totLines(C).forEach(function(l){ L.push([l[0], '', '', '', '', f(l[1]), '', ''].map(csvCell).join(';')); });
    dl('devis-' + slug(S.num) + '-' + slug(S.objet || projName() || 'projet') + '.csv', L.join('\r\n')); msg('CSV : ' + C.rows.length + ' ligne(s) de matériel.'); }

  /* ── accès : bouton à côté de « ⬇ Exports » et dans le panneau Exports ── */
  function hook(){ if ($('#dvBtn')) return; var tg = $('#exBtn') || $('#otBtn') || $('#ppBtn'); if (!tg) return;
    var b = el('button', { type: 'button', id: 'dvBtn', title: 'Devis : matériel chiffré, main-d\'œuvre, TVA, PDF' }, null, '💶 Devis'); tg.parentNode.insertBefore(b, tg.nextSibling); b.onclick = function(){ if (OV) close(); else open(); }; }
  hook(); setTimeout(hook, 0);
  document.addEventListener('click', function(e){ var t = e.target; if (!t || !t.closest || !t.closest('#exBtn')) return;
    setTimeout(function(){ var p = $('#exPan'); if (!p || $('#exDevis', p)) return; var b = el('button', { type: 'button', id: 'exDevis' }, null, '💶 Devis (matériel chiffré, PDF / CSV)'); var m = $('#exMsg', p); p.insertBefore(b, m || null); b.onclick = function(){ p.remove(); open(); }; }, 0); });

  window.PP_DEVIS = { open: open, close: close, calc: function(){ return calc(state()); }, state: state, print: printDevis, csv: csv, eur: EUR };
})();

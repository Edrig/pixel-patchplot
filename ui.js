/* Interface à panneaux : rail des vues, barre haute (recherche Ctrl+K, partager), frise de la soirée
   (statut des fiches, relance, changement de plateau), panneau à onglets (Inspecteur / Oops / Calques), pop-ups.
   Ne crée aucune fonction métier : déplace et habille les éléments des pages et d'extras.js.
   Ancienne interface : ajouter ?classic à l'adresse. */
(function(){
  'use strict';
  if (/[?&]classic\b/.test(location.search)) return;
  var $ = function(s, r){ return (r || document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var X = window.XUI || null, B = document.body, VIS = function(){ return document.documentElement.classList.contains('visitor'); };
  var SL = /setlist\.html$/.test(location.pathname), SON = window.PAGE_MODE === 'son';
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); };
  function el(tag, attrs, parent, txt){ var n = document.createElement(tag); if (attrs) for (var k in attrs){ if (k === 'html') n.innerHTML = attrs[k]; else n.setAttribute(k, attrs[k]); } if (txt != null) n.textContent = txt; if (parent) parent.appendChild(n); return n; }
  function toast(t, ms){ if (X) X.toast(esc(t), [], ms || 3000); }
  var ICO = {
    devis: '<path d="M14 4H6v16h12V8zM14 4v4h4M9 12h6M9 16h6"/>',
    tools: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
    plan: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 9h18M8 9v11M16 9v11"/>',
    cons: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    son: '<path d="M6 4v16M12 4v16M18 4v16"/><rect x="4" y="8" width="4" height="3"/><rect x="10" y="13" width="4" height="3"/><rect x="16" y="6" width="4" height="3"/>',
    lum: '<path d="M6 3h12l-3 7H9z"/><path d="M9 10l-3 11M15 10l3 11"/>',
    route: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
    patch: '<path d="M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1"/>',
    mat: '<path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/>',
    setl: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    inbox: '<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
    cloud: '<path d="M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 18z"/>',
    lib: '<path d="M4 4h4v16H4zM10 4h4v16h-4z"/><path d="M16 5l3.5-1 3 15-3.5 1z"/>',
    theme: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01"/>',
    find: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'
  };
  function svg(k){ return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[k] + '</svg>'; }
  // retrouve un bouton existant (souvent recréé par la barre de soirée) au moment du clic
  function findBtn(test, scope){ return $$('button,a', scope || document).filter(function(b){ return !b.closest('#shRail') && test(b); })[0] || null; }
  function byTxt(re, scope){ return findBtn(function(b){ return re.test((b.textContent || '').trim()); }, scope); }
  var P = {   // éléments d'origine, gardés cachés et déclenchés depuis le rail ou les menus
    lib: function(){ return byTxt(/^📚$/, $('#soiree')); }, cloud: function(){ return byTxt(/^☁$/, $('#soiree')); },
    inbox: function(){ return $('#fbxIn'); }, form: function(){ return byTxt(/^✉ Formulaire$/, $('#soiree')); },
    swap: function(){ return $('#soiree .so-x'); }, setl: function(){ return $('#soiree .so-sl'); },
    theme: function(){ return $('#themeBtn'); }, lock: function(){ return $('.rg-btn'); }, help: function(){ return $('#tourBtn'); },
    share: function(){ return $('#shareBtn'); }, fiche: function(){ return $('#ficheBtn'); }, newSo: function(){ return byTxt(/Nouvelle/, document); }
  };
  function hidePx(){ ['lib', 'cloud', 'inbox', 'form', 'swap', 'setl', 'theme', 'lock', 'help', 'share', 'fiche'].forEach(function(k){ var b = P[k](); if (b) b.classList.add('sh-px'); }); }
  function fire(k){ var b = P[k](); if (b){ b.click(); return true; } return false; }

  B.classList.add('sh');

  /* ── pop-ups ── */
  var BD = null;
  function backdrop(on){ if (on && !BD){ BD = el('div', { 'class': 'sh-bd' }, B); BD.onclick = closeAll; } else if (!on && BD){ BD.remove(); BD = null; } }
  function closeAll(){ $$('.sh-modal').forEach(function(m){ m.remove(); }); $$('.lib-pan').forEach(function(p){ if (!p.classList.contains('sh-inl')) p.remove(); }); backdrop(false); }
  function modal(title, cls){ closeAll(); backdrop(true);
    var m = el('div', { 'class': 'sh-modal ' + (cls || ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, B);
    var h = el('div', { 'class': 'sh-mh2' }, m); el('b', null, h, title); var x = el('button', { type: 'button', 'aria-label': 'Fermer' }, h, '✕'); x.onclick = closeAll;
    var bd = el('div', { 'class': 'sh-mbd' }, m); return bd; }
  // les panneaux 📚 ☁ 📥 deviennent des pop-ups avec fond
  var MO = new MutationObserver(function(){ var any = $$('.lib-pan').some(function(p){ return !p.classList.contains('sh-inl'); }) || $$('.sh-modal').length; backdrop(!!any); });
  MO.observe(B, { childList: true });
  window.addEventListener('keydown', function(e){ if (e.key === 'Escape' && BD){ closeAll(); e.stopPropagation(); } }, true);
  function copy(txt, ok){ var done = function(){ toast(ok || 'Copié.'); }; if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(done, function(){ toast('Copie impossible : sélectionne le texte.'); }); else toast('Copie impossible : sélectionne le texte.'); }
  // menus : un seul ouvert à la fois, fermés au clic dehors
  document.addEventListener('click', function(e){ $$('details.sh-menu[open]').forEach(function(d){ if (!d.contains(e.target)) d.removeAttribute('open'); }); });
  function menu(label, cls, left){ var d = el('details', { 'class': 'sh-menu ' + (cls || '') }), s = el('summary', null, d); s.innerHTML = label; var b = el('div', { 'class': 'sh-mb' + (left ? ' l' : '') }, d); return { d: d, s: s, b: b }; }

  /* ── vues ── */
  var V = SL ? [] : [
    { id: 'plan', lbl: 'Plan', ic: 'plan', els: ['#plan', '.plot-wrap'] },
    { id: 'route', lbl: 'Déroulé', ic: 'route', els: ['#route', '#changements'] },
    { id: 'patch', lbl: 'Patch', ic: 'patch', els: ['#patch', '#groupings'] },
    { id: 'mat', lbl: 'Matériel', ic: 'mat', els: ['#carte', '#liste', '#stock', '#types', '#modes'] }
  ];
  if (!SL && !SON){ var cs0 = $('#consignes'); if (cs0) cs0.classList.add('sh-gone'); }
  V.forEach(function(v){ v.nodes = v.els.map(function(s){ return $(s); }).filter(Boolean); v.vis = v.nodes.filter(function(n){ return getComputedStyle(n).display !== 'none' && n.id !== 'changements'; }); });
  V = V.filter(function(v){ return v.vis.length && (v.id !== 'mat' || v.vis.some(function(n){ return n.id !== 'modes'; })); });
  if (V.length && !V.some(function(v){ return v.id === 'mat'; })){ var md = $('#modes'); if (md) V[0].nodes.push(md); }
  var VK = 'ui-v:' + location.pathname, CUR = null;
  function setView(id, keep){ var v = V.filter(function(x){ return x.id === id; })[0] || V[0]; if (!v) return; CUR = v.id;
    V.forEach(function(x){ x.nodes.forEach(function(n){ n.classList.toggle('sh-off', x !== v); }); });
    $$('#shRail [data-v]').forEach(function(b){ if (b.dataset.v === v.id) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    try { sessionStorage.setItem(VK, v.id); } catch(e){}
    if (!keep) window.scrollTo(0, 0); }
  function reveal(n){ if (!n || !V.length) return; var v = V.filter(function(x){ return x.nodes.some(function(m){ return m === n || m.contains(n); }); })[0]; if (v && v.id !== CUR) setView(v.id, true); }
  window.UI_REVEAL = reveal;
  document.addEventListener('click', function(e){ var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return; var id = a.getAttribute('href').slice(1); if (!/^[A-Za-z][\w-]*$/.test(id)) return; var t = document.getElementById(id); if (t) reveal(t); }, true);

  /* ── rail ── */
  var R = el('nav', { id: 'shRail', 'aria-label': 'Vues et outils' });
  B.insertBefore(R, B.firstChild);
  el('div', { 'class': 'sh-brand', 'aria-hidden': 'true' }, R, 'PP');
  function ri(ic, lbl, act, attrs){ var b = el(attrs && attrs.href ? 'a' : 'button', Object.assign(attrs && attrs.href ? {} : { type: 'button' }, attrs || {}), R); b.className = 'sh-ri'; b.innerHTML = svg(ic) + '<span>' + esc(lbl) + '</span>'; if (act) b.addEventListener('click', act); return b; }
  V.forEach(function(v){ ri(v.ic, v.lbl, function(){ setView(v.id); }, { 'data-v': v.id }); });
  var base = (($('script[src*="ui.js"]') || {}).src || '').replace(/ui\.js[^/]*$/, '');
  if (!SL && window.PL && !VIS()){

  }
  if (SL){
    var bk = $('#back'); if (bk){ var a1 = ri('plan', 'Plan', null, { href: bk.getAttribute('href') }); bk.classList.add('sh-px'); }
    $$('.vsw a').forEach(function(a){ ri(/Son/.test(a.textContent) ? 'son' : 'lum', a.textContent.replace(/[^\wÀ-ÿ ]/g, '').trim(), null, a.classList.contains('on') ? { href: a.getAttribute('href'), 'aria-current': 'page' } : { href: a.getAttribute('href') }); });
    var vs = $('.vsw'); if (vs) vs.classList.add('sh-px');
  }
  var RX = {};
  if (!SL && !VIS()){
    el('div', { 'class': 'sh-sep' }, R);
  }
  el('div', { 'class': 'sh-sp' }, R);
  if (window.PP_DEVIS) RX.devis = ri('devis', 'Devis', function(){ PP_DEVIS.open(); }, { title: 'Devis chiffré du matériel' });
  if (window.OUTILS_PP) RX.tools = ri('tools', 'Outils', function(){ OUTILS_PP.open(); }, { title: 'Outils : contrôle, phases, réseau, étiquettes' });
  RX.theme = ri('theme', 'Thème', function(){ fire('theme'); setTimeout(railLabels, 50); });
  RX.lock = ri('lock', 'Régie', function(){ fire('lock'); });
  RX.help = ri('help', 'Aide', function(){ fire('help'); });
  /* téléphone : la barre du bas garde l'essentiel, le reste passe dans « Plus » (sinon les derniers boutons sortent de l'écran) */
  (function(){ var sec = [R.querySelector('[data-v="mat"]'), RX.tools, RX.devis, RX.lib, RX.theme, RX.lock, RX.help].filter(Boolean); if (sec.length < 2) return;
    sec.forEach(function(b){ b.classList.add('sh-2'); });
    var mb = el('button', { type: 'button', 'class': 'sh-ri sh-more', 'aria-haspopup': 'true', 'aria-expanded': 'false' }, R); mb.innerHTML = '<b aria-hidden="true">⋯</b><span>Plus</span>';
    mb.addEventListener('click', function(){ var old = $('.sh-mpop'); if (old){ old.remove(); mb.setAttribute('aria-expanded', 'false'); return; }
      var pop = el('div', { 'class': 'sh-mpop', role: 'menu' }, document.body); mb.setAttribute('aria-expanded', 'true');
      sec.forEach(function(b){ if (b.style.display === 'none') return; var it = el('button', { type: 'button', role: 'menuitem' }, pop); it.innerHTML = b.innerHTML; it.addEventListener('click', function(){ pop.remove(); mb.setAttribute('aria-expanded', 'false'); b.click(); }); });
      setTimeout(function(){ document.addEventListener('click', function off(e){ if (!pop.contains(e.target) && e.target !== mb && !mb.contains(e.target)){ pop.remove(); mb.setAttribute('aria-expanded', 'false'); document.removeEventListener('click', off, true); } }, true); }, 0); }); })();
  function railLabels(){ var t = P.theme(); if (RX.theme){ RX.theme.style.display = t ? '' : 'none'; if (t) RX.theme.querySelector('span').textContent = /Clair/.test(t.textContent) ? 'Clair' : 'Sombre'; }
    var l = P.lock(); if (RX.lock){ RX.lock.style.display = l ? '' : 'none'; if (l) RX.lock.title = l.title || ''; }
    if (RX.help) RX.help.style.display = P.help() ? '' : 'none';
    ['inbox', 'cloud', 'lib'].forEach(function(k){ if (RX[k]) RX[k].style.display = P[k]() ? '' : 'none'; });
    var ib = P.inbox(), n = ib ? parseInt((ib.textContent.match(/\d+/) || [0])[0], 10) : 0, bd = RX.inbox && RX.inbox.querySelector('.sh-bdg');
    if (RX.inbox){ if (n && !bd) bd = el('span', { 'class': 'sh-bdg' }, RX.inbox); if (bd){ if (n) bd.textContent = n; else bd.remove(); } }
    hidePx(); }
  var nav = $('.nav'); if (nav) nav.classList.add('sh-px');

  /* ── barre haute ── */
  var tb = $('.title-block');
  if (tb && !SL){
    var top = el('div', { 'class': 'sh-top' }), meta = $('.title-meta', tb); tb.insertBefore(top, meta || null);
    var kb = el('button', { type: 'button', 'class': 'sh-k', title: 'Chercher une vue, une action, un groupe, un projecteur (Ctrl+K)' }, top); kb.innerHTML = svg('find') + '<span>Chercher…</span><kbd>Ctrl K</kbd>'; kb.onclick = palette;
    // (soirée masquée : pas de lien plateau)
    // état du réseau et de la Freebox, toujours visible (les modifications restent sur l'appareil hors ligne)
    var np = el('span', { 'class': 'sh-net', role: 'status' }, top);
    var netUpd = function(){ var off = !navigator.onLine; if (off){ np.className = 'sh-net ko'; np.textContent = '● Hors ligne'; np.title = 'Pas de réseau : tout reste consultable, les modifications restent sur cet appareil. ☁, liens et synchro reprendront avec le réseau.'; return; }
      if (!X || !X.fbxPing || VIS()){ np.className = 'sh-net'; np.textContent = ''; return; }
      X.fbxPing().then(function(ok){ if (ok === null){ np.className = 'sh-net'; np.textContent = ''; return; }
        np.className = 'sh-net ' + (ok ? 'ok' : 'wa'); np.textContent = ok ? '☁ Freebox' : '☁ Freebox injoignable'; np.title = ok ? 'Freebox joignable : soirées ☁ et boîte de réception à jour.' : 'La Freebox ne répond pas : les soirées ☁ ne se mettent pas à jour, le travail reste sur cet appareil.'; }); };
    window.addEventListener('online', netUpd); window.addEventListener('offline', netUpd); setInterval(netUpd, 60000); setTimeout(netUpd, 1500);
    if (!VIS()){
      var sm = menu('Partager ▾'); sm.s.className = 'sh-b go'; top.appendChild(sm.d);
      [['share', '🔗 Lien du plan']].forEach(function(x){ var b = el('button', { type: 'button' }, sm.b, x[1]); b.onclick = function(){ sm.d.removeAttribute('open'); fire(x[0]); }; });
    }
  }
  function shiftDlg(){ var bd = modal('Décaler la soirée');
    el('p', null, bd, 'Tous les horaires bougent du même écart : balances, sets et feuille de route. Les heures qui passent minuit sont gérées.');
    var r = el('div', { 'class': 'sh-row', style: 'align-items:center;flex-wrap:wrap' }, bd), mi = el('input', { type: 'number', value: '15', step: '5', style: 'width:90px' }, r); el('span', null, r, 'minutes (négatif = avancer)');
    var q = el('div', { 'class': 'sh-row', style: 'flex-wrap:wrap' }, bd); [-30, -15, -5, 5, 15, 30, 60].forEach(function(v){ var b = el('button', { type: 'button', 'class': 'sh-b' }, q, (v > 0 ? '+' : '') + v); b.onclick = function(){ mi.value = v; }; });
    var opt = {}; [['bal', 'Balances'], ['set', 'Sets'], ['route', 'Feuille de route']].forEach(function(x){ var l = el('label', { style: 'display:flex;gap:6px;align-items:center' }, bd), c = el('input', { type: 'checkbox', checked: '' }, l); el('span', null, l, x[1]); opt[x[0]] = c; });
    var go = el('button', { type: 'button', 'class': 'sh-b go', style: 'margin-top:10px' }, bd, 'Décaler');
    go.onclick = function(){ var v = +mi.value || 0; if (!v) return; var n = X.shift(v, { bal: opt.bal.checked, set: opt.set.checked, route: opt.route.checked }); closeAll(); X.toast(n + ' horaire' + (n > 1 ? 's' : '') + ' décalé' + (n > 1 ? 's' : '') + ' de ' + (v > 0 ? '+' : '') + v + ' min.'); }; }
  function roLink(){ if (!X) return; X.roLink().then(function(u){ var bd = modal('Lien plateau — lecture seule');
    el('p', null, bd, 'À envoyer à l\'équipe plateau : elle voit l\'implantation de chaque groupe de la soirée, sans pouvoir rien modifier ni enregistrer. Le lien est une photo du plan : renvoie-le si tu changes quelque chose.');
    var i = el('input', { readonly: '', value: u }, bd); i.onfocus = function(){ i.select(); };
    var r = el('div', { 'class': 'sh-row' }, bd), c = el('button', { type: 'button', 'class': 'sh-b go' }, r, 'Copier le lien'); c.onclick = function(){ copy(u, 'Lien plateau copié.'); };
    if (navigator.share){ var s = el('button', { type: 'button', 'class': 'sh-b' }, r, 'Partager…'); s.onclick = function(){ navigator.share({ title: 'Plateau ' + X.short, url: u }).catch(function(){}); }; }
    var o = el('a', { 'class': 'sh-b', href: u, target: '_blank', rel: 'noopener' }, r, 'Ouvrir'); }); }

  /* ── frise de la soirée ── */
  var bar = $('#soiree');
  if (bar && !SL){ var fr = el('div', { id: 'shFrise' }), hd = $('header'); if (hd) hd.parentNode.insertBefore(fr, hd.nextSibling); else B.insertBefore(fr, B.firstChild); fr.appendChild(bar); MO.observe(fr, { childList: true }); }
  function fmtDate(d){ var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); if (!m) return ''; try { return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); } catch(e){ return d; } }
  var OPEN = null;
  function frise(){ if (!bar) return;
    if ($('.sh-fh', bar) && !Array.prototype.some.call(bar.children, function(k){ return k.classList.contains('so-t'); })) return;   // déjà mis en forme (pas de nouveau rendu de la soirée)
    var o = X ? X.so() : null, kids = Array.prototype.slice.call(bar.children);
    var was = $('details.sh-menu[open]', bar); OPEN = was ? was.dataset.k : null;
    var take = function(f){ var i = kids.findIndex(f); if (i < 0) return null; return kids.splice(i, 1)[0]; };
    var bt = function(re){ return take(function(k){ return k.tagName === 'BUTTON' && re.test(k.textContent.trim()); }); };
    var tabs = kids.filter(function(k){ return k.classList.contains('so-t'); }); kids = kids.filter(function(k){ return tabs.indexOf(k) < 0; });
    var bOff = bt(/^📴$/), gh = kids.filter(function(k){ return k.tagName === 'LABEL' && k.querySelector('input[type=checkbox]'); }); kids = kids.filter(function(k){ return gh.indexOf(k) < 0; });
    var bAdd = bt(/^\+ Groupe/), bDup = bt(/Dupliquer/), bAll = bt(/Implantation à tous/), bNew = bt(/Nouvelle/), bDel = bt(/Retirer/), bPrev = bt(/^◀$/), bNext = bt(/^▶$/);
    var ins = kids.filter(function(k){ return k.tagName === 'INPUT'; }); kids = kids.filter(function(k){ return ins.indexOf(k) < 0 && !k.classList.contains('so-l'); });
    bar.innerHTML = '';
    var fh = el('div', { 'class': 'sh-fh' }, bar); el('span', { 'class': 'so-l' }, fh, 'Soirée');
    if (GH){ GH.innerHTML = ''; gh.forEach(function(l){ l.style.display = 'flex'; l.style.gap = '6px'; GH.appendChild(l); }); GH.parentNode.style.display = gh.length ? '' : 'none'; }
    if (bNew || bAll || bOff || (!GH && gh.length)){ var ms = menu('⋯', '', true); ms.d.dataset.k = 'so'; ms.s.setAttribute('aria-label', 'Actions de la soirée'); fh.appendChild(ms.d); el('div', { 'class': 'sh-mh' }, ms.b, 'Soirée');
      if (bAll){ bAll.className = ''; ms.b.appendChild(bAll); } if (bNew){ bNew.className = ''; ms.b.appendChild(bNew); } if (bOff){ bOff.className = ''; bOff.textContent = '📴 Préparer pour ce soir (hors ligne)'; ms.b.appendChild(bOff); } if (!GH) gh.forEach(function(l){ ms.b.appendChild(l); });
      var rl = el('button', { type: 'button' }, ms.b, '🎭 Lien plateau (lecture seule)'); rl.onclick = roLink; if (SON) rl.remove();
      if (X && X.shift){ var sf = el('button', { type: 'button' }, ms.b, '⏱ Décaler la soirée…'); sf.onclick = function(){ ms.d.removeAttribute('open'); shiftDlg(); }; }
      if (X && X.dossier){ var dz = el('button', { type: 'button', title: 'Un seul PDF : horaires, feuille de route, plans, consignes et setlists, son, patch' }, ms.b, '📘 Dossier technique de la soirée'); dz.onclick = function(){ ms.d.removeAttribute('open'); X.dossier(); }; } }
    var cards = el('div', { 'class': 'sh-cards' }, bar);
    tabs.forEach(function(t, i){ var g = o ? o.groups[i] : { name: ($('#plGroup') || {}).value || 'Groupe 1' }, on = t.classList.contains('on') || tabs.length === 1;
      var c = el('div', { 'class': 'sh-card' + (on ? ' on' : '') }, cards); c.appendChild(t);
      t.innerHTML = '<span class="sh-tm' + (g.set || g.bal ? '' : ' no') + '">' + esc(g.set ? 'Set ' + g.set : (g.bal ? 'Balance ' + g.bal : 'Sans horaire')) + '</span><b>' + (i + 1) + ' · ' + esc(g.name || 'Groupe ' + (i + 1)) + '</b>';
      if (on){ var mg = menu('⋯'); mg.d.dataset.k = 'g'; mg.s.setAttribute('aria-label', 'Options du groupe'); c.appendChild(mg.d); el('div', { 'class': 'sh-mh' }, mg.b, 'Groupe « ' + (g.name || '') + ' »');
        if (ins.length >= 3){ var l0 = el('label', null, mg.b, 'Arrivée '); l0.appendChild(ins[0]); ins = ins.slice(1); } if (ins.length >= 2){ var l1 = el('label', null, mg.b, 'Balance '); l1.appendChild(ins[0]); var l2 = el('label', null, mg.b, 'Set '); l2.appendChild(ins[1]); }
        if (bPrev && bNext){ var rw = el('div', { 'class': 'sh-row' }, mg.b); bPrev.textContent = '◀ Avancer'; bNext.textContent = 'Reculer ▶'; rw.appendChild(bPrev); rw.appendChild(bNext); }
        if (bDup){ bDup.className = ''; mg.b.appendChild(bDup); }
        if (bDel){ bDel.className = ''; bDel.style.color = '#A12A1F'; mg.b.appendChild(bDel); } }
    });
    if (bAdd){ bAdd.className = 'sh-add'; bAdd.textContent = '+ Groupe'; cards.appendChild(bAdd); }
    kids.forEach(function(k){ bar.appendChild(k); });   // 📚 ☁ 📥 ✉ Son/Setlist (cachés, déclenchés par le rail), ⚠ conflits…
    if (OPEN){ var d = $('details.sh-menu[data-k="' + OPEN + '"]', bar); if (d) d.setAttribute('open', ''); }
    railLabels(); }
  window.UI_FRISE = frise;

  /* ── plan : barre d'outils, menu « Plus », panneau à onglets ── */
  var pa = $('.plot-area'), tabsEl = $('#plan.tabs');
  if (pa && tabsEl){ var tbar = el('div', { 'class': 'sh-tb' }); pa.insertBefore(tbar, pa.firstChild); tbar.appendChild(tabsEl); }
  var plt = $('#pltools .grp');
  if (plt && !VIS()){ var mp = menu('⋯ Plus', 'sh-plus'); plt.appendChild(mp.d); mp.s.className = 'sh-b';
    el('div', { 'class': 'sh-mh' }, mp.b, 'Projet');
    ['#plGroup', '#plDate'].forEach(function(s){ var n = $(s); if (n) mp.b.appendChild(n); });
    var mk = $('#plMarks'); if (mk && mk.parentNode) mp.b.appendChild(mk.parentNode);
    el('div', { 'class': 'sh-mh' }, mp.b, 'Fichiers');
    ['#plExport', '#plCsvOut', '#plCsvIn', '#plReset'].forEach(function(s){ var n = $(s); if (n){ n.classList.remove('go'); mp.b.appendChild(n); } }); }
  var insp = $('#inspector'), GH = null, SIDE = null, TABS = {}, PANES = {};
  if (insp){ SIDE = el('aside', { 'class': 'sh-side', 'aria-label': 'Panneau' }); insp.parentNode.insertBefore(SIDE, insp);
    var tl = el('div', { 'class': 'sh-tabs', role: 'tablist' }, SIDE);
    var defs = [['insp', 'Inspecteur']]; if (!VIS() && window.OOPS_INTO) defs.push(['oops', 'Oops']);
    var cq = el('div', { 'class': 'sh-calq' }), lg = $('#legend'), ft = $('.focus-tgl'), hasCalq = false;
    if (ft && getComputedStyle(ft).display !== 'none'){ el('h4', null, cq, 'Affichage'); cq.appendChild(ft); hasCalq = true; }
    if (lg && getComputedStyle(lg).display !== 'none' && layers(cq)) hasCalq = true;
    if (false && !VIS() && $('#soiree')){ var gw = el('div', { style: 'display:none' }, cq); el('h4', null, gw, 'Soirée'); GH = el('div', { style: 'display:flex;flex-direction:column;gap:8px' }, gw); hasCalq = true; }
    if (hasCalq) defs.push(['calq', 'Calques']);
    defs.forEach(function(d){ var b = el('button', { type: 'button', role: 'tab', 'aria-selected': 'false' }, tl, d[1]); b.onclick = function(){ tab(d[0]); }; TABS[d[0]] = b; PANES[d[0]] = el('div', { 'class': 'sh-pane', role: 'tabpanel', hidden: '' }, SIDE); });
    PANES.insp.appendChild(insp); if (PANES.calq) PANES.calq.appendChild(cq);
    if (defs.length < 2) tl.style.display = 'none';
    tab('insp');
    // sélection → Inspecteur ; désélection → retour à l'onglet d'avant (Calques, Oops…) s'il est toujours là
    var ib = $('#ib'), BACK = null; if (ib) new MutationObserver(function(){ var empty = !!ib.querySelector('.iempty');
      if (!empty && SIDE.dataset.t !== 'insp'){ BACK = SIDE.dataset.t; tab('insp'); }
      else if (empty && BACK && SIDE.dataset.t === 'insp'){ var b = TABS[BACK]; if (b && !b.hidden) tab(BACK); BACK = null; }
      else if (empty) BACK = null;
      grpBox(ib); }).observe(ib, { childList: true });
    Object.keys(TABS).forEach(function(k){ TABS[k].addEventListener('click', function(){ BACK = null; }); }); }
  // groupings touchés par la sélection (multi-sélection au plan, ou éléments de l'implantation)
  function grpBox(ib){ var G0 = window.GRP, Fx = window.F; if (!G0 || !Fx || SON) return;
    var fids = [], multi = false;
    if (window.PL && PL.on){ var ks = PL.msel && PL.msel.length > 1 ? PL.msel : (PL.sel >= 0 ? [PL.sel] : []); multi = true; ks.forEach(function(k){ var it = PL.items[k]; if (it && it.fid) fids.push(+it.fid); }); }
    else if (window.MSEL && MSEL.length > 1 && /projecteurs/.test(($('#ich') || {}).textContent || '')){ multi = true; MSEL.forEach(function(i){ if (Fx[i] && Fx[i].fid) fids.push(+Fx[i].fid); }); }
    else if (window.sel && window.groups && !$$('.ilb', ib).some(function(l){ return /Grouping/.test(l.textContent); })){ var si = groups.indexOf(sel); if (si >= 0 && Fx[si] && Fx[si].fid){ multi = true; fids.push(+Fx[si].fid); } }
    var old = $('.sh-grp', ib);
    if (!multi || !fids.length || ib.querySelector('.iempty')){ if (old) old.remove(); return; }
    var hit = []; G0.forEach(function(g){ var mem = gMem(g); var n = mem.filter(function(i){ return fids.indexOf(+Fx[i].fid) >= 0; }).length; if (n) hit.push({ g: g, n: n, tot: mem.length, mem: mem }); });
    var key = hit.map(function(h){ return h.g[1] + ':' + h.n; }).join(',');
    if (old && old.dataset.k === key) return; if (old) old.remove(); if (!hit.length) return;
    var bx = el('div', { 'class': 'sh-grp' }); bx.dataset.k = key; ib.insertBefore(bx, ib.firstChild);
    el('div', { 'class': 'sh-gh' }, bx, hit.length > 1 ? 'Groupings (' + hit.length + ')' : 'Grouping');
    hit.forEach(function(h){ var full = h.n === h.tot, fam = h.g[3] ? (window.GFAM || []).filter(function(x){ return x[0] === h.g[3]; })[0] : null;
      var b = el('button', { type: 'button', title: full ? 'Grouping complet' : 'Sélectionner les ' + h.tot + ' projecteurs du grouping' }, bx);
      b.innerHTML = '<b>' + esc(h.g[0]) + '</b> <span>ID ' + esc(h.g[1]) + (fam ? ' · famille ' + esc(fam[0]) + ' ' + esc(fam[1]) : '') + '</span><em class="' + (full ? 'ok' : '') + '">' + h.n + '/' + h.tot + (full ? ' ✓' : '') + '</em>';
      b.onclick = function(){ selSet(h.mem, h.g[0]); }; }); }
  /* ── calques par univers : bandeau de légende toujours visible + interrupteurs dans « Calques » ── */
  var HK = 'ui-hide:' + location.pathname, HID = {};
  try { HID = JSON.parse(sessionStorage.getItem(HK) || '{}') || {}; } catch(e){}
  function uniOf(it){ return it.t === 'ext' ? 'X' : String(it.uni || 'G'); }
  function applyHide(){ var Fx = window.F || [];
    (window.groups || []).forEach(function(g, i){ var f = Fx[i]; if (f) g.classList.toggle('sh-hid', !!HID[String(f.uni)]); });
    $$('.focus[data-i]').forEach(function(n){ var f = Fx[+n.getAttribute('data-i')]; if (f) n.classList.toggle('sh-hid', !!HID[String(f.uni)]); });
    if (window.PL && PL.on) $$('#pl-layer .plitem').forEach(function(n, k){ var it = PL.items[k]; if (it) n.classList.toggle('sh-hid', !!HID[uniOf(it)]); });
    $$('[data-uni]').forEach(function(b){ var off = !!HID[b.dataset.uni]; b.classList.toggle('off', off); if (b.type === 'checkbox') b.checked = !off; else b.setAttribute('aria-pressed', off ? 'false' : 'true'); });
    var n = Object.keys(HID).length, ab = $('#shLegAll'); if (ab) ab.hidden = !n;
    try { sessionStorage.setItem(HK, JSON.stringify(HID)); } catch(e){} }
  function flip(k){ if (HID[k]) delete HID[k]; else HID[k] = 1; applyHide(); }
  function layers(cq){ var UC0 = window.UC, Fx = window.F; if (!UC0 || !Fx) return false;
    var its = (window.PL && PL.items && PL.items.length) ? PL.items : (function(){ try { return (JSON.parse(localStorage.getItem(PL.KEY) || 'null') || {}).items || []; } catch(e){ return []; } })();
    var keys = Object.keys(UC0).filter(function(k){ return k !== 'X' && k !== 'G' && (Fx.some(function(f){ return String(f.uni) === k; }) || its.some(function(it){ return String(it.uni) === k; })); }); if (!keys.length) return false;
    // bandeau fin au-dessus du plan
    var band = el('div', { 'class': 'sh-leg', role: 'group', 'aria-label': 'Légende : cliquer un univers pour le masquer ou l\'afficher' });
    var pl = $('.plot-area .orient'); if (pl) pl.parentNode.insertBefore(band, pl); else return false;
    keys.forEach(function(k){ var u = UC0[k]; if (!u) return; var b = el('button', { type: 'button', 'data-uni': k, 'aria-pressed': 'true', title: (u.lbl || k) + ' · ' + (u.d || '') + ' — cliquer pour masquer / afficher' }, band);
      b.innerHTML = '<i style="background:' + esc(u.b) + ';border-color:' + esc(u.c) + '"></i>' + esc((u.lbl || k) + (u.d ? ' · ' + String(u.d).split(/[(,+]/)[0].trim().slice(0, 18) : '')); b.onclick = function(){ flip(k); }; });
    var all = el('button', { type: 'button', id: 'shLegAll', 'class': 'all', hidden: '' }, band, 'Tout afficher'); all.onclick = function(){ HID = {}; applyHide(); };
    // interrupteurs détaillés dans Calques
    el('h4', null, cq, 'Univers affichés');
    keys.forEach(function(k){ var u = UC0[k]; if (!u) return; var l = el('label', { 'class': 'sh-lay' }, cq), c = el('input', { type: 'checkbox', 'data-uni': k }, l); c.checked = true; c.onchange = function(){ flip(k); };
      var sw = el('i', { style: 'background:' + u.b + ';border-color:' + u.c }, l); el('span', null, l, (u.lbl || k) + ' · ' + (u.d || '')); });
    var r = el('div', { 'class': 'sh-row' }, cq), a1 = el('button', { type: 'button', 'class': 'sh-b' }, r, 'Tout afficher');
    a1.onclick = function(){ HID = {}; applyHide(); };
    $('#legend').classList.add('sh-px');
    if (typeof window.plDraw === 'function'){ var _pd = window.plDraw; window.plDraw = function(){ var r2 = _pd.apply(this, arguments); applyHide(); return r2; }; }
    setTimeout(applyHide, 0); return true; }
  function tab(k){ if (!PANES[k]) return; SIDE.dataset.t = k; Object.keys(PANES).forEach(function(x){ PANES[x].hidden = x !== k; TABS[x].setAttribute('aria-selected', x === k ? 'true' : 'false'); }); if (k === 'oops' && window.OOPS_INTO) OOPS_INTO(PANES.oops); }
  if (SIDE && PANES.oops) window.UI_TAB = function(k){ if (k === 'oops' && SIDE.dataset.t === 'oops') tab('insp'); else { setView('plan', true); tab(k); } };

  /* ── recherche Ctrl+K ── */
  function norm(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function cmds(){ var L = [];
    V.forEach(function(v){ L.push({ t: v.lbl, k: 'vue', f: function(){ setView(v.id); } }); });
    var A = [['Grill', '#tab-grill'], ['Sol', '#tab-sol'], ['Mode implantation sol', '#plToggle'], ['Éditer le grill', '#geBtn'], ['Exporter le plan en PNG', '#plExport'], ['Exporter le plan en CSV', '#plCsvOut'], ['Importer un CSV', '#plCsvIn'], ['Exporter le patch en CSV', '#patchCsv']];
    A.forEach(function(a){ var n = $(a[1]); if (n && !VIS()) L.push({ t: a[0], k: 'action', f: function(){ setView('plan', true); n.click(); } }); });
    if (!VIS()){
      [['Lien du plan', 'share']].forEach(function(a){ if (P[a[1]]()) L.push({ t: a[0], k: 'action', f: function(){ fire(a[1]); } }); });
      if (window.UI_TAB) L.push({ t: 'Historique des modifications (Oops)', k: 'action', f: function(){ setView('plan', true); tab('oops'); } });
      var o = null; if (o) o.groups.forEach(function(g, i){ L.push({ t: g.name || 'Groupe ' + (i + 1), k: 'groupe', f: function(){ X.go(i); } }); });
    }
    if (P.theme()) L.push({ t: 'Thème clair / sombre néon', k: 'action', f: function(){ fire('theme'); } });
    if (P.help()) L.push({ t: 'Visite guidée', k: 'aide', f: function(){ fire('help'); } });
    var Fx = window.F || [], T0 = window.T || {}, on = !!(window.PL && PL.on);
    if (on) PL.items.forEach(function(it, k){ var ty = T0[it.t]; if (!ty || ty.deco) return; L.push({ t: [it.fid ? '#' + it.fid : '', ty.n, it.lbl || '', it.addr ? 'adr. ' + it.addr : ''].filter(Boolean).join(' · '), k: 'sol', f: function(){ selPl(k); } }); });
    if (!SON && window.GRP && typeof window.pick === 'function'){
      GRP.forEach(function(g){ var ix = gMem(g); if (ix.length) L.push({ t: g[0] + ' · ID ' + g[1] + ' · ' + ix.length + ' proj.', k: 'grouping', f: function(){ selSet(ix, g[0]); } }); });
      (window.GFAM || []).forEach(function(fm){ var ix = []; Fx.forEach(function(f, i){ if (f.grp && f.grp[3] === fm[0]) ix.push(i); }); if (ix.length) L.push({ t: fm[0] + ' (famille) · ID ' + fm[1] + ' · ' + ix.length + ' proj.', k: 'grouping', f: function(){ selSet(ix, fm[0]); } }); }); }
    if (!SON && typeof window.pick === 'function') Fx.forEach(function(f, i){ if (on && f.v === 'sol') return; var ty = T0[f.t] || {}; L.push({ t: [f.fid ? '#' + f.fid : '', f.name || '', ty.n || '', f.uni === 'G' ? 'circuit ' + f.addr : f.addr].filter(Boolean).join(' · '), k: f.v === 'sol' ? 'sol' : 'grill', f: function(){ selFx(i); } }); });
    return L; }
  function gMem(g){ var Fx = window.F || [], L = []; Fx.forEach(function(f, i){ if (f.grp === g || (Array.isArray(g[2]) ? g[2].indexOf(+f.fid) >= 0 && !(f.uni === 'G') === !g[2].every(function(x){ return x < 100; }) : (g[2] === 'G' && f.uni === 'G'))) L.push(i); }); return L; }
  function seeIt(n){ if (!n) return; setTimeout(function(){ n.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' }); }, 30); }
  function selFx(i){ setView('plan', true); window.pick(i); seeIt(window.groups && groups[i]); }
  function selPl(k){ setView('plan', true); if (typeof window.show === 'function') show('sol'); PL.msel = []; PL.sel = k; plDraw(); seeIt($('#pl-layer .plitem.sel')); }
  // sélection d'un grouping : plan qui en a le plus, les autres sont signalés
  function selSet(ix, nm){ setView('plan', true); var by = { grill: [], sol: [] }; ix.forEach(function(i){ (by[F[i].v] || by.grill).push(i); });
    var v = by.grill.length >= by.sol.length ? 'grill' : 'sol', L = by[v], other = by[v === 'grill' ? 'sol' : 'grill'].length;
    if (v === 'sol' && window.PL && PL.on){ var fids = L.map(function(i){ return F[i].fid; }), ks = []; PL.items.forEach(function(it, k){ if (it.fid && fids.indexOf(+it.fid) >= 0) ks.push(k); });
      if (ks.length){ show('sol'); PL.msel = ks.length > 1 ? ks : []; PL.sel = ks[ks.length - 1]; plDraw(); seeIt($('#pl-layer .plitem.sel')); }
      else toast('« ' + nm + ' » : aucun de ces projecteurs dans l\'implantation du groupe.', 4000);
    } else { window.pick(L[0]); if (L.length > 1){ window.MSEL = L.slice(); msRender(); } seeIt(groups[L[0]]); }
    if (other) toast('« ' + nm + ' » : ' + other + ' autre' + (other > 1 ? 's' : '') + ' sur le plan ' + (v === 'grill' ? 'sol' : 'grill') + '.', 4000); }
  // sélection par ID façon console : « 101 thru 108 », « 101 t 108 + 201 », « 101-108 - 105 », « fixture 1 thru 12 »
  function thruIds(q){ q = norm(q).trim().replace(/^(fixture|fi|f|id|projecteurs?)\s+/, '').replace(/#/g, '').replace(/(\d)-(\d)/g, '$1 thru $2');
    if (!/\d/.test(q) || !/(\bthru\b|\bt\b|>|\ba\b|\+|\s-\s|^-|\bjusqu)/.test(q)) return null;
    var tk = q.replace(/jusqu'?a|\bà\b|\ba\b|>|\bt\b/g, ' thru ').replace(/([+-])/g, ' $1 ').split(/\s+/).filter(Boolean), out = [], sign = 1, i = 0, ok = false;
    while (i < tk.length){ var w = tk[i];
      if (w === '+'){ sign = 1; i++; continue; } if (w === '-'){ sign = -1; i++; continue; }
      if (!/^\d+$/.test(w)) return null; var a = +w, b = a;
      if (tk[i + 1] === 'thru' && /^\d+$/.test(tk[i + 2] || '')){ b = +tk[i + 2]; i += 3; ok = true; } else i++;
      if (b < a){ var c = a; a = b; b = c; } if (b - a > 2000) return null;
      for (var n = a; n <= b; n++){ var j = out.indexOf(n); if (sign > 0){ if (j < 0) out.push(n); } else if (j >= 0) out.splice(j, 1); }
      if (sign < 0 || out.length > 1) ok = true; sign = 1; }
    return ok && out.length ? out : null; }
  // sélection combinée : « mac 250 & hd120 », « 101 thru 104 & contre », « par 64, blinder »
  // chaque morceau = des ID (thru, +, -) ou un nom (type, mode, position, étiquette) ; lettres et chiffres comparés à part (hd120 = 120HD)
  function chunks(t){ return (norm(t).match(/[a-z]+|\d+/g) || []).filter(function(c){ return c !== 'thru'; }); }
  function fxText(f){ var ty = (window.T || {})[f.t] || {}; return norm([ty.n, ty.mode, f.pos, f.note, f.lbl, f.t].join(' ')).replace(/[^a-z0-9]+/g, ' '); }
  function partTest(p){ var ids = thruIds(p); if (!ids && /^\s*#?\d+\s*$/.test(p)) ids = [+p.replace(/\D/g, '')];
    if (ids) return { ids: ids, f: function(f){ return f.fid && ids.indexOf(+f.fid) >= 0; } };
    var cs = chunks(p); if (!cs.length) return null;
    return { f: function(f){ var t = fxText(f), sq = t.replace(/ /g, ''); return cs.every(function(c){ return /^\d+$/.test(c) ? new RegExp('(^|\\D)' + c + '(\\D|$)').test(t) : sq.indexOf(c) >= 0; }); } }; }
  function selCmd(q){ if (SON) return null; var parts = q.split(/\s*(?:&|,|;|\bet\b)\s*/i).filter(function(x){ return x.trim(); }); if (!parts.length) return null;
    var multi = parts.length > 1, P = parts.map(partTest); if (P.some(function(x){ return !x; })) return null;
    if (!multi && P[0].ids && !thruIds(parts[0])) return null;   // un seul numéro : les résultats normaux suffisent
    var Fx = window.F || [], edit = window.PL && PL.on, ix = [], ks = [], per = parts.map(function(){ return 0; }), isDeco = function(f){ var ty = (window.T || {})[f.t] || {}; return ty.deco || f.t === 'ext'; };
    Fx.forEach(function(f, i){ if (isDeco(f) || (edit && f.v !== 'grill')) return; var hitP = -1; P.forEach(function(t, j){ if (hitP < 0 && t.f(f)) hitP = j; }); if (hitP >= 0){ ix.push(i); per[hitP]++; } });
    var perK = parts.map(function(){ return 0; });
    if (edit) PL.items.forEach(function(it, k){ if (isDeco(it)) return; var hitP = -1; P.forEach(function(t, j){ if (hitP < 0 && t.f(it)) hitP = j; }); if (hitP >= 0){ ks.push(k); perK[hitP]++; } });
    var useK = edit && ks.length, n = ix.length + (edit ? ks.length : 0), cnt = per.map(function(c, j){ return c + (edit ? perK[j] : 0); });
    if (!multi && !P[0].ids && n < 2) return null;   // un nom qui ne donne qu'un projecteur : déjà dans la liste
    var lbl = parts.map(function(x, j){ return x.trim() + (multi ? ' (' + cnt[j] + ')' : ''); }).join(' + ');
    if (!n) return { t: 'Sélection ' + lbl + ' : aucun projecteur', k: 'sélection', f: function(){} };
    return { t: 'Sélectionner ' + lbl + ' · ' + n + ' projecteur' + (n > 1 ? 's' : '') , k: 'sélection', f: function(){
      if (useK){ setView('plan', true); show('sol'); PL.msel = ks.length > 1 ? ks : []; PL.sel = ks[ks.length - 1]; plDraw(); seeIt($('#pl-layer .plitem.sel'));
        if (ix.length) toast(ks.length + ' sélectionné' + (ks.length > 1 ? 's' : '') + ' au sol ; ' + ix.length + ' autre' + (ix.length > 1 ? 's' : '') + ' au grill (vue grill pour les voir).', 4500); }
      else selSet(ix, lbl); } }; }
  window.UI_SEL = function(q){ var c = selCmd(q); return c ? c.t : null; };
  window.UI_THRU = thruIds;
  function palette(){ var bd = modal('Chercher', 'sh-pal'); bd.style.padding = '0'; bd.style.gap = '0';
    var i = el('input', { type: 'search', placeholder: 'Vue, action, projecteur… « 101 thru 108 », « mac 250 & hd120 »', 'aria-label': 'Chercher' }, bd), ul = el('ul', { 'class': 'sh-pl', role: 'listbox' }, bd), L = cmds(), hit = [], sel = 0;
    function draw(){ var q = norm(i.value).split(/\s+/).filter(Boolean); hit = L.filter(function(c){ var t = norm(c.t + ' ' + c.k); return q.every(function(w){ return t.indexOf(w) >= 0; }); }).slice(0, 40); sel = 0; ul.innerHTML = '';
      var th = selCmd(i.value); if (th) hit.unshift(th);
      hit.forEach(function(c, k){ var li = el('li', { role: 'option', 'aria-selected': k === sel ? 'true' : 'false' }, ul); el('span', null, li, c.t); el('small', null, li, c.k); li.onclick = function(){ run(k); }; });
      if (!hit.length) el('li', null, ul, 'Rien trouvé.'); }
    function run(k){ var c = hit[k]; if (!c) return; closeAll(); c.f(); }
    function mv(d){ if (!hit.length) return; sel = (sel + d + hit.length) % hit.length; $$('li', ul).forEach(function(li, k){ li.setAttribute('aria-selected', k === sel ? 'true' : 'false'); if (k === sel) li.scrollIntoView({ block: 'nearest' }); }); }
    i.oninput = draw; i.onkeydown = function(e){ if (e.key === 'ArrowDown'){ e.preventDefault(); mv(1); } else if (e.key === 'ArrowUp'){ e.preventDefault(); mv(-1); } else if (e.key === 'Enter'){ e.preventDefault(); run(sel); } };
    draw(); setTimeout(function(){ i.focus(); }, 0); }
  if (!SL) document.addEventListener('keydown', function(e){ if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')){ e.preventDefault(); palette(); } });

  /* ── démarrage ── */
  var want = null; try { want = sessionStorage.getItem(VK); } catch(e){}
  var hv = /^#([A-Za-z][\w-]*)$/.exec(location.hash), ht = hv && document.getElementById(hv[1]);
  if (V.length){ setView(want || 'plan', true); if (ht) reveal(ht); }
  if (X){ X.render(); }
  railLabels(); [80, 600, 1500].forEach(function(t){ setTimeout(railLabels, t); }); setInterval(railLabels, 4000);
})();

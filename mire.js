/* Test sur place (v0.5) : la page envoie une mire aux tubes par le pont Python (tools/mire-bridge.py, sur le PC régie).
   Mire : un élément à la fois dans l'ordre des chaînes, pixel 1 en rouge et le reste en blanc, pour vérifier sens et adresses.
   Le navigateur ne sait pas envoyer d'Art-Net : il parle au pont en local (ws://127.0.0.1:20811), qui envoie sur le réseau lumière. */
(function(){
  'use strict';
  if (typeof PL === 'undefined' || !window.EXPORTS || !window.PATCH) return;
  var URL_WS = 'ws://127.0.0.1:20811';
  function $(s, r){ return (r || document).querySelector(s); }
  function el(tag, attrs, parent, text){ var n = document.createElement(tag); for (var k in attrs || {}) n.setAttribute(k, attrs[k]); if (text != null) n.textContent = text; if (parent) parent.appendChild(n); return n; }
  var WS = null, ST = 'off', S = { mode: 'noir', k: 0, auto: false, v: 60, timer: null };

  /* ── connexion au pont ── */
  function connect(){ if (WS && (WS.readyState === 0 || WS.readyState === 1)) return; ST = 'wait'; upd();
    try { WS = new WebSocket(URL_WS); } catch(e){ ST = 'off'; upd(); return; }
    WS.onopen = function(){ ST = 'on'; upd(); send(); };
    WS.onmessage = function(ev){ try { var m = JSON.parse(ev.data); if (m.t === 'err'){ var e = $('#miMsg'); if (e) e.textContent = '⚠ ' + String(m.msg || '').slice(0, 120); } } catch(e){} };
    WS.onclose = function(){ ST = 'off'; WS = null; upd(); };
    WS.onerror = function(){ ST = 'off'; upd(); }; }

  /* ── trames : un tableau de 512 canaux par (protocole, IP, univers) ── */
  function nodeOf(){ var C = PATCH.data(), m = {}; (C.nodes || []).forEach(function(n){ for (var o = 1; o <= n.outs; o++) (C.ch[n.id + ':' + o] || []).forEach(function(u){ m[u] = n; }); }); return m; }
  function order(){ var R = EXPORTS.pixels(), seen = [], by = {}; R.px.forEach(function(x){ if (!by[x.it.uid]){ by[x.it.uid] = []; seen.push(x.it); } by[x.it.uid].push(x); }); return { els: seen, by: by }; }
  function frames(){ var O = order(), N = nodeOf(), F = {}, v = Math.round(S.v * 2.55), cur = O.els[S.k];
    O.els.forEach(function(it){ var n = N[it.uid], key = (n && n.proto === 'sacn' ? 'sacn' : 'artnet') + '|' + ((n && n.ip) || '');
      O.by[it.uid].forEach(function(x){ var fk = key + '|' + x.u, d = F[fk] || (F[fk] = new Uint8Array(512)), on = S.mode === 'tout' || (S.mode === 'mire' && it === cur);
        if (!on) return; var a = x.ch - 1, first = S.mode === 'mire' && x.i === 0;
        if (x.xo && x.i === 0) d[x.base - 1] = 255;   // profil avec dimmer en tête : dimmer à fond
        if (first){ d[a] = v; }                                   // pixel 1 en rouge
        else if (x.cp === 4){ d[a + 3] = v; }                      // RGBW : le blanc
        else { d[a] = v; d[a + 1] = v; d[a + 2] = v; } }); });
    return { F: F, cur: cur, n: O.els.length }; }
  function b64(u8){ var s = ''; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); }
  function send(){ var R = frames(); if (WS && WS.readyState === 1){
      if (S.mode === 'noir') WS.send(JSON.stringify({ t: 'noir' }));
      var G = {}; Object.keys(R.F).forEach(function(k){ var p = k.split('|'), g = p[0] + '|' + p[1]; (G[g] = G[g] || { t: 'dmx', proto: p[0], ip: p[1], u: {} }).u[p[2]] = b64(R.F[k]); });
      Object.keys(G).forEach(function(g){ WS.send(JSON.stringify(G[g])); }); }
    if (R.cur && S.mode === 'mire'){ var i = PL.items.indexOf(R.cur); if (i >= 0 && PL.on){ PL.sel = i; PL.msel = []; plDraw(); } }
    upd(R); }
  function step(d){ var n = order().els.length; if (!n) return; S.mode = 'mire'; S.k = ((S.k + d) % n + n) % n; send(); }
  function auto(on){ S.auto = on; clearInterval(S.timer); if (on) S.timer = setInterval(function(){ step(1); }, 2500); upd(); }

  /* ── panneau ── */
  var st = document.createElement('style');
  st.textContent = '#miPan{position:fixed;z-index:7000;right:16px;top:110px;width:min(380px,calc(100vw - 32px));max-height:calc(100vh - 140px);overflow:auto;background:var(--paper,#F2EDE0);color:var(--ink,#1C1408);border:1px solid var(--ink,#1C1408);border-radius:8px;padding:12px;box-shadow:0 6px 24px rgba(0,0,0,.25);font:12px var(--fn,monospace);display:grid;gap:8px}'
    + '#miPan h3{font:600 14px var(--fb,sans-serif);display:flex;justify-content:space-between;align-items:center}#miPan button{font:12px var(--fn,monospace);padding:6px 9px;border:1px solid var(--rule,#C8B888);border-radius:5px;background:transparent;color:inherit;cursor:pointer}#miPan button.go{background:var(--ink,#1C1408);color:var(--paper,#F2EDE0);border-color:var(--ink,#1C1408)}#miPan button.on{background:#C9A227;color:#1C1408;border-color:#C9A227}'
    + '#miPan .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}#miPan .mut{color:var(--ink-mid,#5C4A28);font-size:11px}#miPan input[type=text]{width:120px;font:12px var(--fn,monospace);padding:3px}#miPan code{font:11px var(--fn,monospace);background:rgba(0,0,0,.06);padding:1px 4px;border-radius:3px}'
    + '#miSt.on{color:#1A6B1A}#miSt.off{color:#C62828}#miCur{font-weight:600}@media (max-width:700px){#miPan{top:auto;bottom:76px}}';
  document.head.appendChild(st);
  function upd(R){ var s = $('#miSt'); if (s){ s.className = ST; s.textContent = ST === 'on' ? '● Pont connecté' : ST === 'wait' ? '… connexion au pont' : '● Pont non joignable'; }
    var c = $('#miCur'); if (c){ R = R || frames(); c.textContent = S.mode === 'mire' ? (R.cur ? (S.k + 1) + ' / ' + R.n + ' · ' + (R.cur.lbl || T[R.cur.t].n) + (R.cur.chain ? ' · ' + R.cur.chain : '') + ' · ' + R.cur.addr : 'rien à tester') : S.mode === 'tout' ? 'Tout allumé' : 'Noir'; }
    var a = $('#miAuto'); if (a) a.className = S.auto ? 'on' : ''; }
  function panel(){ var old = $('#miPan'); if (old) old.remove(); var p = el('div', { id: 'miPan', role: 'dialog', 'aria-label': 'Test sur place' }, document.body);
    var h = el('h3', null, p, 'Test sur place'), x = el('button', { type: 'button', 'aria-label': 'Fermer' }, h, '✕'); x.onclick = close;
    var r0 = el('div', { 'class': 'row' }, p); el('span', { id: 'miSt', role: 'status' }, r0); var cb = el('button', { type: 'button' }, r0, 'Se connecter'); cb.onclick = connect;
    var C = PATCH.data(); if ((C.nodes || []).length){ el('div', { 'class': 'mut' }, p, 'Adresse IP de chaque contrôleur (vide = broadcast Art-Net / multicast sACN) :');
      C.nodes.forEach(function(n){ var r = el('label', { 'class': 'row' }, p); el('span', null, r, n.nom + ' (' + (n.proto === 'sacn' ? 'sACN' : 'Art-Net') + ')'); var i = el('input', { type: 'text', value: n.ip || '', placeholder: 'ex. 2.0.0.50', inputmode: 'decimal' }, r);
        i.onchange = function(){ var v = i.value.trim(); if (v && !/^\d{1,3}(\.\d{1,3}){3}$/.test(v)){ i.value = n.ip || ''; return; } n.ip = v; try { localStorage.setItem(PL.KEY + '-cablage', JSON.stringify(C)); } catch(e){} send(); }; }); }
    else el('div', { 'class': 'mut' }, p, 'Pas encore de contrôleur : passe d\'abord par 🔌 Patch & câblage.');
    el('div', { id: 'miCur' }, p);
    var r1 = el('div', { 'class': 'row' }, p);
    el('button', { type: 'button' }, r1, '◀').onclick = function(){ auto(false); step(-1); };
    el('button', { type: 'button', 'class': 'go' }, r1, 'Mire').onclick = function(){ S.mode = 'mire'; send(); };
    el('button', { type: 'button' }, r1, '▶').onclick = function(){ auto(false); step(1); };
    el('button', { type: 'button', id: 'miAuto' }, r1, '⏵ Auto').onclick = function(){ if (!S.auto){ S.mode = 'mire'; send(); } auto(!S.auto); };
    var r2 = el('div', { 'class': 'row' }, p);
    el('button', { type: 'button' }, r2, 'Tout allumer').onclick = function(){ auto(false); S.mode = 'tout'; send(); };
    el('button', { type: 'button' }, r2, '■ Noir').onclick = function(){ auto(false); S.mode = 'noir'; send(); };
    var r3 = el('label', { 'class': 'row' }, p); el('span', null, r3, 'Intensité'); var iv = el('input', { type: 'range', min: '5', max: '100', step: '5', value: String(S.v) }, r3), ivt = el('span', null, r3, S.v + ' %');
    iv.oninput = function(){ S.v = +iv.value; ivt.textContent = S.v + ' %'; }; iv.onchange = send;
    el('div', { id: 'miMsg', 'class': 'mut', role: 'status' }, p);
    var hp = el('div', { 'class': 'mut' }, p); hp.innerHTML = 'Sur le PC régie, relié au réseau lumière : <code>python3 mire-bridge.py</code> (dossier <code>tools/</code> du dépôt, sans rien à installer). La page envoie au pont, le pont envoie en Art-Net / sACN. ■ Noir avant de fermer.';
    el('a', { href: 'tools/mire-bridge.py', download: 'mire-bridge.py' }, p, '⬇ Télécharger mire-bridge.py');
    upd(); connect(); }
  function close(){ auto(false); var p = $('#miPan'); if (p) p.remove(); }
  document.addEventListener('keydown', function(e){ if (!$('#miPan')) return; if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight' && !/INPUT|SELECT/.test(document.activeElement.tagName)){ e.preventDefault(); auto(false); step(1); } else if (e.key === 'ArrowLeft' && !/INPUT|SELECT/.test(document.activeElement.tagName)){ e.preventDefault(); auto(false); step(-1); } });
  var tg = $('#exBtn') || $('#plToggle');
  if (tg){ var b = el('button', { type: 'button', id: 'miBtn', title: 'Mire tube par tube sur l\'installation (pont Python sur le PC régie)' }, null, '🧪 Test'); tg.parentNode.insertBefore(b, tg.nextSibling); b.onclick = function(){ if ($('#miPan')) close(); else panel(); }; }
  window.MIRE = { connect: connect, step: step, send: send, state: function(){ return { st: ST, mode: S.mode, k: S.k }; } };
})();

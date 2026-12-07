/* Démo (?demo) et visite guidée (?visite) : un projet fictif, rangé à part (préfixe « pp-demo: », voir le script en tête de index.html).
   Rechargé à chaque ouverture : on peut tout modifier, rien n'est gardé et le vrai projet n'est jamais touché.
   Chargé dans <head>, avant le plan : les données sont en place quand la page les lit. */
(function(){
  'use strict';
  if (!window.PP_DEMO || !window.PP_STORE) return;
  var OX = 595, OY = 113, PPM = 81, KEY = 'pp-implantation-sol';
  function P(X, Y){ return [Math.round(OX + X * PPM), Math.round(OY + Y * PPM)]; }
  try { PP_STORE.clearDemo(); } catch(e){}

  /* fond de plan : scène de 12 × 8 m dessinée sur 14 × 10 m (100 px par mètre) */
  var src = '';
  try { var cv = document.createElement('canvas'); cv.width = 1400; cv.height = 1000; var c = cv.getContext('2d');
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, 1400, 1000);
    c.strokeStyle = '#d9d2bf'; c.lineWidth = 1; for (var i = 0; i <= 14; i++){ c.beginPath(); c.moveTo(i * 100, 0); c.lineTo(i * 100, 1000); c.stroke(); } for (var j = 0; j <= 10; j++){ c.beginPath(); c.moveTo(0, j * 100); c.lineTo(1400, j * 100); c.stroke(); }
    c.fillStyle = '#efe8d6'; c.fillRect(100, 100, 1200, 800); c.strokeStyle = '#1C1408'; c.lineWidth = 6; c.strokeRect(100, 100, 1200, 800);
    c.fillStyle = '#8B7A50'; c.fillRect(80, 100, 20, 800); c.fillRect(1300, 100, 20, 800); c.fillRect(100, 80, 1200, 20);
    c.fillStyle = '#5C4A28'; c.font = '28px monospace'; c.textAlign = 'center'; c.fillText('LOINTAIN', 700, 140); c.fillText('FACE / PUBLIC', 700, 960); c.fillText('SCÈNE DE DÉMO · 12 × 8 m', 700, 520);
    c.save(); c.translate(40, 500); c.rotate(-Math.PI / 2); c.fillText('JARDIN', 0, 0); c.restore(); c.save(); c.translate(1360, 500); c.rotate(Math.PI / 2); c.fillText('COUR', 0, 0); c.restore();
    src = cv.toDataURL('image/jpeg', 0.85); } catch(e){}
  if (src) localStorage.setItem(KEY + '-fond', JSON.stringify({ src: src, w: 1400, h: 1000, k: PPM / 100, x: OX - 7 * PPM, y: OY - 1 * PPM, op: 0.7, nojj: true, cal: true }));

  /* éléments */
  var items = [];
  [-5, -3, -1, 1, 3, 5].forEach(function(X, i){ var p = P(X, 1); items.push({ uid: 'demo-t' + (i + 1), t: 'titan', uni: 1, addr: '', x: p[0], y: p[1], z: 0.52, rot: 0, pose: 'v', len: 1.035, px: 16, cpp: 3, dir: 1, lbl: 'Titan ' + (i + 1) }); });
  [-3, 3].forEach(function(X, i){ var p = P(X, 3); items.push({ uid: 'demo-h' + (i + 1), t: 'hyperion', uni: 2, addr: '', x: p[0], y: p[1], z: 4.5, rot: 0, pose: 'h', len: 2.031, px: 32, cpp: 3, dir: i ? -1 : 1, lbl: 'Hyperion ' + (i ? 'cour' : 'jardin') }); });
  var ring = [], R = 0.75 * PPM; for (var k = 0; k < 36; k++){ var a = (-90 + k * 10) * Math.PI / 180; ring.push([Math.round(R * Math.cos(a) * 100) / 100, Math.round(R * Math.sin(a) * 100) / 100]); }
  var ol = []; for (var m = 0; m <= 72; m++){ var b = m * 5 * Math.PI / 180; ol.push([Math.round(R * Math.cos(b) * 100) / 100, Math.round(R * Math.sin(b) * 100) / 100]); }
  var pa = P(0, 1.5); items.push({ uid: 'demo-a1', t: 'custom', uni: 3, addr: '', x: pa[0], y: pa[1], z: 3, rot: 0, pose: 'v', lbl: 'Anneau', leds: ring, outline: ol, closed: true, cpp: 3, dir: 1 });
  var grid = [], s = 0.08 * PPM; for (var r = 0; r < 8; r++) for (var q = 0; q < 8; q++){ var cc = r % 2 ? 7 - q : q; grid.push([Math.round((cc - 3.5) * s * 100) / 100, Math.round((r - 3.5) * s * 100) / 100]); }
  var pg = P(-4.5, 2.2), h = 4 * s; items.push({ uid: 'demo-p1', t: 'custom', uni: 3, addr: '', x: pg[0], y: pg[1], z: 2, rot: 0, pose: 'v', lbl: 'Panneau 8 × 8', leds: grid, outline: [[-h, -h], [h, -h], [h, h], [-h, h]], closed: true, cpp: 3, dir: 1 });
  var pr = P(-6, 8.6); items.push({ uid: 'demo-r1', t: 'ruban', uni: 4, addr: '', x: pr[0], y: pr[1], z: 0, rot: 0, pose: 'h', lbl: 'Ruban nez de scène', pts: [[0, 0], [12 * PPM, 0]], dens: 720, lpp: 36, cut: 36, cpp: 3, coins: 'soudure', dir: 1 });
  localStorage.setItem(KEY, JSON.stringify({ items: items, group: 'Démo — scène 12 × 8 m', date: '' }));

  /* contrôleur et chaînes */
  var n = P(-6.6, 0.6);
  localStorage.setItem(KEY + '-cablage', JSON.stringify({ nodes: [{ id: 'demoa', nom: 'A', modele: 'Bincolor BC-204', outs: 4, pxmax: 680, pxmaxw: 512, amax: 7, dmax: 10, u0: 1, proto: 'artnet', x: n[0], y: n[1], z: 0 }],
    ch: { 'demoa:1': ['demo-t1', 'demo-t2', 'demo-t3', 'demo-t4', 'demo-t5', 'demo-t6'], 'demoa:2': ['demo-h1', 'demo-h2'], 'demoa:3': ['demo-p1', 'demo-a1'], 'demoa:4': ['demo-r1'] },
    mat: { alimW: 320, marge: 20, wm: 14.4, wled: 0.3, rmax: 5 } }));
  // le patch est calculé au chargement par tour.js (une fois le plan prêt)
})();

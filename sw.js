/* Service worker : Pixel PatchPlot consultable hors ligne.
   Même origine que les autres sites edrig.github.io : on ne touche qu'aux caches qui commencent par « pixelpatchplot- ». */
var V = 'pixelpatchplot-v20';
var CORE = ['./', 'index.html', 'extras.js', 'fond.js', 'ruban.js', 'custom.js', 'outils.js', 'vues.js', 'patch.js', 'elec.js', 'alims-lib.js', 'synoptique.js', 'exports.js', 'devis.js', 'mvr.js', 'mire.js', 'feuilles.js', 'tour.js', 'demo.js', 'ui.js', 'ui.css', 'qr.js', 'favicon.svg', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(V).then(function(c){ return Promise.all(CORE.map(function(u){ return c.add(u).catch(function(){}); })).then(function(){
    // scripts versionnés appelés par les pages (extras.js?v=…) : en cache tout de suite, pour un rechargement instantané
    return Promise.all(['index.html'].map(function(pg){
      return c.match(pg).then(function(m){ return m ? m.text() : ''; }).then(function(t){ var base = new URL(pg, self.registration.scope), re = /src="([^"]+\?v=\d+)"/g, x, l = [];
        while ((x = re.exec(t))) l.push(new URL(x[1], base).href); return Promise.all(l.map(function(u){ return c.add(u).catch(function(){}); })); }); })); }); })
    .then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k !== V && k.indexOf('pixelpatchplot-') === 0; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); }));
});
// Stratégie de chargement :
//  · scripts versionnés (?v=…), pdf.js, GDTF, icônes : cache d'abord (le ?v change à chaque mise en ligne) ;
//  · pages et autres fichiers : réseau d'abord, mais si le réseau traîne plus de 2,5 s on sert la copie en cache
//    (la copie est mise à jour en arrière-plan dès que le réseau répond) ;
//  · polices Google : cache d'abord.
function put(r, res){ if (res && res.ok){ var cp = res.clone(); caches.open(V).then(function(c){ c.put(r, cp); }); } return res; }
function cacheFirst(r){ return caches.match(r).then(function(m){ return m || fetch(r).then(function(res){ return put(r, res); }); }); }
function netFirst(r, url){
  var net = fetch(r, { cache: 'no-cache' }).then(function(res){ return put(r, res); });
  var old = function(){ return caches.match(r, { ignoreSearch: true }).then(function(m){ return m || (r.mode === 'navigate' ? caches.match(url.pathname.replace(/[^\/]*$/, '') + 'index.html') : undefined); }); };
  var slow = new Promise(function(ok){ setTimeout(function(){ old().then(function(m){ if (m) ok(m); }); }, 2500); });
  return Promise.race([net.catch(function(){ return old().then(function(m){ if (m) return m; throw new Error('offline'); }); }), slow]);
}
self.addEventListener('fetch', function(e){
  var r = e.request; if (r.method !== 'GET') return;
  var url = new URL(r.url);
  if (url.origin === location.origin){
    if (/[?&]v=\d/.test(url.search) || /\/(vendor|mvr)\/|\.(png|svg|gdtf|woff2?)$/i.test(url.pathname)) e.respondWith(cacheFirst(r));
    else e.respondWith(netFirst(r, url));
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) e.respondWith(cacheFirst(r));
});

/* Export MVR (v0.7) : l'implantation et son patch, à ouvrir dans Capture, grandMA3, Vectorworks, Depence…
   - un tube = une fixture, avec son GDTF généré ici (un corps + un « Beam » par pixel DMX, canaux R G B (W) par pixel,
     canaux en plus avant ou après les pixels : le 1er en dimmer) ; tubes identiques = même GDTF ;
   - ruban et élément custom (ou tube coupé sur deux univers) : une fixture « Pixel » par pixel, rangées dans un groupe par élément ;
   - positions en mm (X vers cour, Y vers le lointain, Z en haut, public côté −Y), pixels tournés vers le public (debout) ou vers le haut (à plat) ;
   - adresse absolue = (univers − 1) × 512 + canal : U1 d'ici = univers 1 de la console ; avec « univers à partir de 0 », U0 = univers 1 (comme grandMA : Art-Net 0 = univers 1). */
(function(){
  'use strict';
  if (typeof PL === 'undefined' || typeof pxWorld !== 'function' || !window.EXPORTS || !window.PATCH) return;

  /* ── zip sans compression (MVR et GDTF sont des zip) ── */
  var CRC = (function(){ var t = new Uint32Array(256); for (var n = 0; n < 256; n++){ var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u){ var c = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  var enc = new TextEncoder();
  function zip(files){ // [{name, data: Uint8Array | string}] → Uint8Array
    var parts = [], cd = [], off = 0, d = new Date(), size = 0;
    var tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    files.forEach(function(f){
      var data = typeof f.data === 'string' ? enc.encode(f.data) : f.data, nm = enc.encode(f.name), c = crc32(data), n = data.length;
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(10, tm, true); h.setUint16(12, dt, true);
      h.setUint32(14, c, true); h.setUint32(18, n, true); h.setUint32(22, n, true); h.setUint16(26, nm.length, true);
      parts.push(new Uint8Array(h.buffer), nm, data);
      var e = new DataView(new ArrayBuffer(46));
      e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x0800, true); e.setUint16(12, tm, true); e.setUint16(14, dt, true);
      e.setUint32(16, c, true); e.setUint32(20, n, true); e.setUint32(24, n, true); e.setUint16(28, nm.length, true); e.setUint32(42, off, true);
      cd.push(new Uint8Array(e.buffer), nm); off += 30 + nm.length + n;
    });
    var cs = cd.reduce(function(a, b){ return a + b.length; }, 0), z = new DataView(new ArrayBuffer(22));
    z.setUint32(0, 0x06054b50, true); z.setUint16(8, files.length, true); z.setUint16(10, files.length, true); z.setUint32(12, cs, true); z.setUint32(16, off, true);
    var all = parts.concat(cd, [new Uint8Array(z.buffer)]); all.forEach(function(a){ size += a.length; });
    var out = new Uint8Array(size), p = 0; all.forEach(function(a){ out.set(a, p); p += a.length; }); return out;
  }
  function uuid(){ var b = crypto.getRandomValues(new Uint8Array(16)); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function(x){ return ('0' + x.toString(16)).slice(-2); }).join('').toUpperCase();
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20); }
  function x(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]; }).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); }
  function n6(v){ return String(Math.round(v * 1e6) / 1e6); }
  function vnorm(v){ var l = Math.hypot(v[0], v[1], v[2]); return l < 1e-9 ? null : [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b){ return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b){ return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function fname(s){ return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 60) || 'fixture'; }

  /* ── GDTF ── */
  var COLS = { 1: ['Dimmer'], 3: ['ColorAdd_R', 'ColorAdd_G', 'ColorAdd_B'], 4: ['ColorAdd_R', 'ColorAdd_G', 'ColorAdd_B', 'ColorAdd_W'],
    5: ['ColorAdd_R', 'ColorAdd_G', 'ColorAdd_B', 'ColorAdd_RY', 'ColorAdd_W'], 6: ['ColorAdd_R', 'ColorAdd_G', 'ColorAdd_B', 'ColorAdd_W', 'ColorAdd_RY', 'ColorAdd_UV'] };
  var ATTR = { Dimmer: ['Dim', 'Dimmer.Dimmer', 'LuminousIntensity', ''], Shutter1: ['Sh1', 'Beam.Beam', 'Frequency', ''],
    ColorAdd_R: ['R', 'Color.RGB', 'ColorComponent', '0.7347,0.2653,0.2126'], ColorAdd_G: ['G', 'Color.RGB', 'ColorComponent', '0.1596,0.8404,0.7152'],
    ColorAdd_B: ['B', 'Color.RGB', 'ColorComponent', '0.1260,0.0389,0.0722'], ColorAdd_W: ['W', 'Color.RGB', 'ColorComponent', '0.3127,0.3290,1'],
    ColorAdd_RY: ['Amber', 'Color.RGB', 'ColorComponent', '0.5948,0.3932,0.4'], ColorAdd_UV: ['UV', 'Color.RGB', 'ColorComponent', '0.1721,0.0050,0.01'] };
  for (var i = 1; i <= 6; i++) ATTR['Control' + i] = ['Ctrl' + i, 'Control.Control', 'None', ''];
  function colsOf(cp){ if (COLS[cp]) return COLS[cp]; var c = COLS[3].slice(); for (var k = 3; k < cp; k++) c.push('Control' + (k - 2)); return c; }
  function extraAttrs(n){ var a = []; for (var k = 0; k < n; k++) a.push(k === 0 ? 'Dimmer' : k === 1 ? 'Shutter1' : 'Control' + (k - 1)); return a; }
  function mat4(tx){ return '{1,0,0,' + n6(tx) + '}{0,1,0,0}{0,0,1,0}{0,0,0,1}'; }
  // spec : { name, len (m), xs: [positions des pixels le long de X, m], cp, xn (canaux en plus), xafter, pxSize (m) }
  function gdtf(spec){
    var used = {}, chans = [], ex = extraAttrs(spec.xn), cols = colsOf(spec.cp);
    function chan(geo, attr, off){ used[attr] = 1; var nm = attr;
      chans.push('<DMXChannel DMXBreak="1" Offset="' + off + '" InitialFunction="' + x(geo + '_' + attr + '.' + attr + '.' + nm) + '" Highlight="' + (attr === 'Dimmer' || /^ColorAdd/.test(attr) ? '255/1' : 'None') + '" Geometry="' + x(geo) + '">'
        + '<LogicalChannel Attribute="' + attr + '" Snap="No" Master="None" MibFade="0" DMXChangeTimeLimit="0">'
        + '<ChannelFunction Name="' + nm + '" Attribute="' + attr + '" OriginalAttribute="" DMXFrom="0/1" Default="0/1" PhysicalFrom="0" PhysicalTo="1" RealFade="0" RealAcceleration="0"/>'
        + '</LogicalChannel></DMXChannel>'); }
    var off = 1;
    if (!spec.xafter) ex.forEach(function(a){ chan('Body', a, off++); });
    spec.xs.forEach(function(_, k){ cols.forEach(function(a){ chan(spec.xs.length > 1 ? 'Pixel' + (k + 1) : 'Pixel1', a, off++); }); });
    if (spec.xafter) ex.forEach(function(a){ chan('Body', a, off++); });
    var feats = {}, attrs = Object.keys(used).map(function(a){ var d = ATTR[a]; feats[d[1]] = 1;
      return '<Attribute Name="' + a + '" Pretty="' + d[0] + '"' + (/^ColorAdd/.test(a) ? ' ActivationGroup="ColorRGB"' : '') + ' Feature="' + d[1] + '" PhysicalUnit="' + d[2] + '"' + (d[3] ? ' Color="' + d[3] + '"' : '') + '/>'; });
    var fg = {}; Object.keys(feats).forEach(function(f){ var p = f.split('.'); (fg[p[0]] = fg[p[0]] || []).push(p[1]); });
    var ps = spec.pxSize || .02, len = Math.max(ps, spec.len || ps);
    var beams = spec.xs.map(function(px, k){ return '<Beam Name="Pixel' + (k + 1) + '" Model="Pixel" Position="' + mat4(px) + '" LampType="LED" PowerConsumption="1" LuminousFlux="30" ColorTemperature="6500" BeamAngle="120" FieldAngle="120" ThrowRatio="1" RectangleRatio="1.7777" BeamRadius="' + n6(ps / 2) + '" BeamType="Wash" ColorRenderingIndex="100" EmitterSpectrum=""/>'; }).join('');
    var mode = spec.xs.length + ' px ' + cols.map(function(a){ return ATTR[a][0]; }).join('') + (spec.xn ? ' + ' + spec.xn : '');
    var xml = '<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n<GDTF DataVersion="1.2">'
      + '<FixtureType Name="' + x(spec.name) + '" ShortName="' + x(spec.name.slice(0, 20)) + '" LongName="' + x(spec.name) + '" Manufacturer="Pixel PatchPlot" Description="Généré par Pixel PatchPlot" FixtureTypeID="' + uuid() + '" Thumbnail="" RefFT="" CanHaveChildren="Yes">'
      + '<AttributeDefinitions><ActivationGroups><ActivationGroup Name="ColorRGB"/></ActivationGroups><FeatureGroups>'
      + Object.keys(fg).map(function(g){ return '<FeatureGroup Name="' + g + '" Pretty="' + g + '">' + fg[g].map(function(f){ return '<Feature Name="' + f + '"/>'; }).join('') + '</FeatureGroup>'; }).join('')
      + '</FeatureGroups><Attributes>' + attrs.join('') + '</Attributes></AttributeDefinitions>'
      + '<Wheels/><PhysicalDescriptions/>'
      + '<Models><Model Name="Body" Length="' + n6(len) + '" Width="' + n6(ps * 1.5) + '" Height="' + n6(ps * 1.5) + '" PrimitiveType="Cube"/><Model Name="Pixel" Length="' + n6(ps) + '" Width="' + n6(ps) + '" Height="' + n6(ps / 4) + '" PrimitiveType="Cube"/></Models>'
      + '<Geometries><Geometry Name="Body" Model="Body" Position="' + mat4(0) + '">' + beams + '</Geometry></Geometries>'
      + '<DMXModes><DMXMode Name="' + x(mode) + '" Geometry="Body"><DMXChannels>' + chans.join('') + '</DMXChannels><Relations/><FTMacros/></DMXMode></DMXModes>'
      + '<Revisions><Revision Text="Pixel PatchPlot" Date="' + new Date().toISOString().slice(0, 19) + '" UserID="0"/></Revisions><FTPresets/><Protocols/>'
      + '</FixtureType></GDTF>';
    return { file: 'PixelPatchPlot@' + fname(spec.name) + '.gdtf', mode: mode, data: zip([{ name: 'description.xml', data: xml }]), ch: off - 1 };
  }

  /* ── orientation : X local le long de l'élément, pixels (−Z du GDTF) vers le public (debout) ou vers le haut (à plat) ── */
  function toMvr(p){ return [p[0] * 1000, -p[1] * 1000, p[2] * 1000]; }
  function frame(it, P){ // P : positions MVR (mm) des pixels, dans l'ordre
    var a = (it.rot || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), up = it.pose === 'v';
    var tb = T[it.t] && T[it.t].tube, A = P.length > 1 ? vnorm([P[P.length - 1][0] - P[0][0], P[P.length - 1][1] - P[0][1], P[P.length - 1][2] - P[0][2]]) : null;
    if (!A) A = up && tb ? [0, 0, it.dir === -1 ? -1 : 1] : [c, -s, 0];
    var F = up ? [-s, -c, 0] : [0, 0, 1], k = dot(F, A);
    F = vnorm([F[0] - k * A[0], F[1] - k * A[1], F[2] - k * A[2]]) || vnorm(cross(A, [0, 0, 1])) || [0, -1, 0];
    var w = [-F[0], -F[1], -F[2]], v = cross(w, A); return { u: A, v: v, w: w };
  }
  function mtx(f, p){ function q(a){ return '{' + a.map(n6).join(',') + '}'; } return q(f.u) + q(f.v) + q(f.w) + q(p); }

  /* ── construction ── */
  function build(opt){
    opt = opt || {}; var R = EXPORTS.pixels(), byIt = [], idx = new Map();
    R.px.forEach(function(p){ var g = idx.get(p.it); if (!g){ g = { it: p.it, px: [] }; idx.set(p.it, g); byIt.push(g); } g.px.push(p); });
    var specs = {}, files = [], fid = Math.max(1, Math.round(+opt.fid0 || 1)), nFx = 0, nTube = 0, nPix = 0, body = [];
    function spec(key, mk){ if (!specs[key]){ var g = gdtf(mk()); specs[key] = g; files.push({ name: g.file, data: g.data }); } return specs[key]; }
    function fixture(name, m, g, addr, id){ nFx++;
      return '<Fixture name="' + x(name) + '" uuid="' + uuid() + '"><Matrix>' + m + '</Matrix><GDTFSpec>' + x(g.file) + '</GDTFSpec><GDTFMode>' + x(g.mode) + '</GDTFMode>'
        + '<FixtureID>' + id + '</FixtureID><FixtureIDNumeric>' + id + '</FixtureIDNumeric><UnitNumber>0</UnitNumber>'
        + '<Addresses><Address break="0">' + addr + '</Address></Addresses><CustomId>0</CustomId></Fixture>'; }
    var z0 = !!(PATCH.data() || {}).z0;   // univers à partir de 0 : U0 = univers 1 de la console (grandMA : Art-Net 0 = univers 1)
    function abs(u, ch){ return Math.max(0, u + (z0 ? 1 : 0) - 1) * 512 + ch; }
    byIt.forEach(function(g){
      var it = g.it, px = g.px.slice().sort(function(a, b){ return a.i - b.i; }), ty = T[it.t] || {}, name = String(it.lbl || ty.n || it.t);
      var P = px.map(function(p){ return toMvr(p.p); }), f = frame(it, P), cp = px[0].cp;
      var xn = Math.min(8, Math.max(0, Math.round(+it.xch || 0))), xafter = it.xpos === 'apres';
      var oneUni = px.every(function(p){ return p.u === px[0].u; }) && px.length === px[0].n;
      if (ty.tube && oneUni){
        var C = [0, 0, 0]; P.forEach(function(q){ C[0] += q[0] / P.length; C[1] += q[1] / P.length; C[2] += q[2] / P.length; });
        var xs = P.map(function(q){ return Math.round(dot([q[0] - C[0], q[1] - C[1], q[2] - C[2]], f.u)) / 1000; });
        var len = +it.len || ty.tube.len || 1, pitch = len / Math.max(1, px.length);
        var key = [it.t, ty.tube ? (Math.round(len * 1000)) : 0, px.length, cp, xn, xafter ? 'a' : 'b'].join('|');
        var gd = spec(key, function(){ return { name: (ty.n || 'Tube') + ' ' + String(Math.round(len * 100) / 100).replace('.', ',') + ' m ' + px.length + 'px' + (cp === 4 ? ' RGBW' : '') + (xn ? ' +' + xn + 'ch' : ''), len: len, xs: xs, cp: cp, xn: xn, xafter: xafter, pxSize: Math.min(.05, Math.max(.01, pitch * .8)) }; });
        body.push(fixture(name, mtx(f, C), gd, abs(px[0].u, px[0].base), fid++)); nTube++; return;
      }
      // pixel par pixel, rangés dans un groupe
      var pg = spec('px|' + cp, function(){ return { name: 'Pixel ' + colsOf(cp).map(function(a){ return ATTR[a][0]; }).join(''), len: .02, xs: [0], cp: cp, xn: 0, pxSize: .02 }; });
      var kids = px.map(function(p, j){ nPix++; return fixture(name + ' · ' + (p.i + 1), mtx(f, P[j]), pg, abs(p.u, p.ch), fid++); }).join('');
      if (opt.flat) body.push(kids);   // Capture / MagicQ : pas de groupe (Capture ne lit pas les fixtures rangées dans un groupe)
      else body.push('<GroupObject name="' + x(name) + '" uuid="' + uuid() + '"><Matrix>{1,0,0}{0,1,0}{0,0,1}{0,0,0}</Matrix><ChildList>' + kids + '</ChildList></GroupObject>');
    });
    var gp = (document.getElementById('plGroup') || {}).value || 'Pixel PatchPlot';
    var scene = '<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n<GeneralSceneDescription verMajor="1" verMinor="6" provider="Pixel PatchPlot" providerVersion="0.7">'
      + '<UserData/><Scene><AUXData/><Layers><Layer name="' + x(gp) + '" uuid="' + uuid() + '"><Matrix>{1,0,0}{0,1,0}{0,0,1}{0,0,0}</Matrix><ChildList>' + body.join('') + '</ChildList></Layer></Layers></Scene></GeneralSceneDescription>';
    return { data: zip([{ name: 'GeneralSceneDescription.xml', data: scene }].concat(files)), fixtures: nFx, tubes: nTube, pixels: nPix, gdtf: files.length, total: R.px.length, miss: R.miss, lastId: fid - 1 };
  }
  function download(opt){ var r = build(opt); if (!r.total) return r;
    var nm = String((document.getElementById('plGroup') || {}).value || 'pixel-patchplot').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'pixel-patchplot';
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([r.data], { type: 'application/octet-stream' })); a.download = nm + (opt && opt.flat ? '_sans-groupes' : '') + '.mvr'; document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 800); return r; }
  window.PP_MVR = { build: build, download: download, gdtf: gdtf, zip: zip };
})();

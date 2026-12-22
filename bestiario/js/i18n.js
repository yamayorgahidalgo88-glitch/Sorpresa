// Idioma: español (por defecto) o inglés. En inglés, el texto en español se traduce con un diccionario
// (js/en.js: clave = texto en español, {0},{1}… = partes variables). Los nombres de personajes no se tocan.
(function () {
  var lang = 'es';
  try { lang = (JSON.parse(localStorage.getItem('bdb_ajustes_v1')) || {}).lang === 'en' ? 'en' : 'es'; } catch (e) { }
  window.LANG = lang;
  document.documentElement.lang = lang;
  if (lang !== 'en') { window.tr = function (s) { return s; }; return; }
  var EN = window.EN || {}, exact = new Map(), pats = [];
  var esc = function (s) { return s.replace(/[.*+?^$()|[\]\\]/g, '\\$&'); };
  Object.keys(EN).forEach(function (k) {
    var kk = k.trim(), v = EN[k].trim();
    if (!kk) return;
    if (/\{\d+\}/.test(kk)) {
      var parts = kk.split(/\{\d+\}/), idx = kk.match(/\{\d+\}/g).map(function (m) { return +m.slice(1, -1); });
      var re = new RegExp('^' + parts.map(function (p) { return esc(p).replace(/\{/g, '\\{').replace(/\}/g, '\\}'); }).join('(.+?)') + '$');
      pats.push({ re: re, idx: idx, v: v, n: kk.replace(/\{\d+\}/g, '').length });
    } else exact.set(kk, v);
  });
  pats.sort(function (a, b) { return b.n - a.n; });
  var cache = new Map(), HAS = /[A-Za-zÁ-ÿ¡¿]/;
  function tr(s) {
    if (typeof s !== 'string' || !s || !HAS.test(s)) return s;
    var c = cache.get(s); if (c !== undefined) return c;
    var m = s.match(/^(\s*)([\s\S]*?)(\s*)$/), core = m[2], out = core;
    var e = exact.get(core) || exact.get(core.replace(/\s+/g, ' '));
    if (e !== undefined) out = e;
    else {
      for (var i = 0; i < pats.length; i++) {
        var p = pats[i], r = p.re.exec(core);
        if (!r) continue;
        out = p.v.replace(/\{(\d+)\}/g, function (_, n) { var j = p.idx.indexOf(+n); return j < 0 ? '' : tr(r[j + 1]); });
        break;
      }
    }
    out = m[1] + out + m[3];
    if (cache.size > 6000) cache.clear();
    cache.set(s, out); return out;
  }
  window.tr = tr;
  var ATTR = ['title', 'placeholder', 'alt', 'aria-label'], SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1 };
  function text(n) {
    var p = n.parentNode; if (p && SKIP[p.nodeName]) return;
    var v = n.nodeValue, t = tr(v); if (t !== v) n.nodeValue = t;
  }
  var IMGEN = /assets\/(luchar|btn_luchar|btn_cancelar)\.webp$/;
  function attrs(el) {
    if (el.nodeName === 'IMG') { var sr = el.getAttribute('src'); if (sr && IMGEN.test(sr)) el.setAttribute('src', sr.replace('.webp', '_en.webp')); }   // botones con el texto dibujado (LUCHAR / Cancelar) → versión en inglés
    for (var i = 0; i < ATTR.length; i++) { var v = el.getAttribute(ATTR[i]); if (v) { var t = tr(v); if (t !== v) el.setAttribute(ATTR[i], t); } }
  }
  function walk(root) {
    if (root.nodeType === 3) return text(root);
    if (root.nodeType !== 1 || SKIP[root.nodeName]) return;
    attrs(root);
    var w = document.createTreeWalker(root, 5), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) text(n); else if (!SKIP[n.nodeName]) attrs(n); }
  }
  var mo = new MutationObserver(function (list) {
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (m.type === 'characterData') text(m.target);
      else if (m.type === 'attributes') attrs(m.target);
      else for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
    }
  });
  function start() {
    walk(document.documentElement); document.title = tr(document.title);
    mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR.concat(['src']) });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  // texto dibujado en canvas y avisos del navegador
  var P = CanvasRenderingContext2D.prototype;
  ['fillText', 'strokeText', 'measureText'].forEach(function (f) {
    var o = P[f]; P[f] = function (t) { arguments[0] = tr(String(t)); return o.apply(this, arguments); };
  });
  ['alert', 'confirm', 'prompt'].forEach(function (f) { var o = window[f]; window[f] = function (m) { arguments[0] = tr(m); return o.apply(window, arguments); }; });
})();

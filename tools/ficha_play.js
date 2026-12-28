// Imágenes de la ficha de Google Play (icono, cabecera y capturas). Servidor: cd bestiario && python3 -m http.server 8124
// uso: node tools/ficha_play.js cabecera | montar <carpeta con las capturas crudas 1170×2100: n_es.png, n_en.png>
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', 'entregables', 'google_play'), B = 'http://127.0.0.1:8124/', [, , que, dir] = process.argv;
const FUENTE = `@font-face{font-family:L;src:url(${B}assets/fuente/lilita.woff2)}`;
const CAB = [['cromwan', 8, 70, 330], ['nelu', 168, 28, 285], ['jess', 78, 232, 258], ['serafo', 700, 26, 290], ['sevora', 818, 96, 310], ['bushi', 706, 236, 256]];   // [personaje, x, y, alto, del revés]
const cabecera = () => `<style>*{margin:0}body{width:1024px;height:500px;overflow:hidden;position:relative;background:#3a1f8f}
.f{position:absolute;inset:-30px;background:url(${B}assets/lobby_salvaje.webp) center 62%/cover;filter:blur(5px) saturate(1.15)}
.r{position:absolute;inset:0;background:radial-gradient(circle at 50% 46%,rgba(150,130,255,.95),rgba(98,52,220,.8) 45%,rgba(60,24,160,.72))}
.y{position:absolute;left:-200px;top:-500px;width:1424px;height:1460px;background:repeating-conic-gradient(rgba(255,255,255,.09) 0 7deg,transparent 7deg 15deg);-webkit-mask:radial-gradient(circle,#000 12%,transparent 52%)}
img.p{position:absolute;filter:drop-shadow(0 8px 10px rgba(10,0,40,.55))}.l{position:absolute;left:287px;top:138px;width:450px;filter:drop-shadow(0 10px 18px rgba(10,0,50,.7))}</style>
<div class=f></div><div class=r></div><div class=y></div>${CAB.map(([n, x, y, h, v]) => `<img class=p src="${B}assets/${n}_pose.webp" style="left:${x}px;top:${y}px;height:${h}px${v ? ';transform:scaleX(-1)' : ''}">`).join('')}<img class=l src="${B}assets/logo_grevos.webp">`;
const CAP = JSON.parse(fs.existsSync(path.join(__dirname, 'ficha_play.json')) ? fs.readFileSync(path.join(__dirname, 'ficha_play.json')) : '[]');   // [archivo, color 1, color 2, texto es, texto en]
const captura = (u, c1, c2, t) => `<style>${FUENTE}*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;position:relative;background:linear-gradient(170deg,${c1},${c2});font-family:L,sans-serif}
.y{position:absolute;left:-1460px;top:-1300px;width:4000px;height:4000px;background:repeating-conic-gradient(rgba(255,255,255,.08) 0 7deg,transparent 7deg 15deg)}
h1{position:absolute;left:40px;right:40px;top:0;height:300px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:84px;line-height:1.02;font-weight:400;color:#fff;-webkit-text-stroke:14px #1c1038;paint-order:stroke fill;text-wrap:balance}
img{position:absolute;left:90px;top:300px;width:900px;border-radius:52px;border:10px solid #1c1038;box-shadow:0 24px 60px rgba(10,0,40,.55)}</style><div class=y></div><h1>${t}</h1><img src="${u}">`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const saca = async (html, w, h, f) => { await p.setViewportSize({ width: w, height: h }); await p.goto(B + 'manifest.webmanifest'); await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: f }); };
  if (que === 'cabecera') await saca(cabecera(), 1024, 500, path.join(R, 'cabecera_1024x500.png'));
  if (que === 'montar') for (const L of ['es', 'en']) for (const [i, c] of CAP.entries()) { const f = path.join(dir, `${c[0]}_${L}.png`); if (fs.existsSync(f)) await saca(captura('data:image/png;base64,' + fs.readFileSync(f).toString('base64'), c[1], c[2], c[L === 'es' ? 3 : 4]), 1080, 1920, path.join(R, L, `${i + 1}_${c[0]}.png`)); }
  await b.close();
})();

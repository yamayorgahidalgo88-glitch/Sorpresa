// Emoji (un planeta con anillo que gira, se asusta de un cometa y guiña, 30 cuadros) y marco de la colección galáctica. Uso: NODE_PATH=$(npm root -g) node tools/galaxia_img.js <carpeta> y luego python3 tools/galaxia_img.py <carpeta> [llave_galaxia.png]
const { chromium } = require('playwright'), out = process.argv[2], N = '#1c1438', NF = 30;
const P = (d, f, w = 2.6, x = '') => `<path d="${d}" fill="${f}" stroke="${N}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const est = (x, y, R, c, w = 2.4, g = 0) => { let d = 'M'; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + g, r = i % 2 ? R * .5 : R; d += (i ? 'L' : '') + (x + r * Math.sin(a)).toFixed(1) + ' ' + (y - r * Math.cos(a)).toFixed(1); } return P(d + 'Z', c, w); };
const bri = (x, y, r, o = 1) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="#fff" opacity="${o}"/>`;
// planeta en (0,0) con radio 1 = 30; giro = desplazamiento de las manchas; cara: función
const planeta = (id, giro, cara, w = 2.8) => {
  const man = [[-20, -14, 9], [16, 12, 8], [44, -10, 10], [70, 14, 7], [96, -14, 9]].map(([x, y, r]) => { const X = ((x + giro + 60) % 116 + 116) % 116 - 60; return `<ellipse cx="${X.toFixed(1)}" cy="${y}" rx="${r}" ry="${r * .8}" fill="#37c6f2"/><ellipse cx="${(X - r * .2).toFixed(1)}" cy="${y - r * .2}" rx="${r * .55}" ry="${r * .4}" fill="#8fe9ff"/>`; }).join('');
  const an = lado => { const b = lado < 0 ? 'M-46 0A46 14 0 0 1 46 0' : 'M-46 0A46 14 0 0 0 46 0'; return `<path d="${b}" fill="none" stroke="${N}" stroke-width="${10 + w}" stroke-linecap="butt"/><path d="${b}" fill="none" stroke="#ffc42a" stroke-width="10"/><path d="${b}" fill="none" stroke="#fff0a0" stroke-width="3" transform="translate(0 -2.200)"/>`; };
  return `<g transform="rotate(-18)">${an(-1)}</g><clipPath id="${id}"><circle r="30"/></clipPath><circle r="30" fill="#7a3df0"/><g clip-path="url(#${id})">${man}<path d="M-30 6A30 30 0 0 0 30 0V34H-30Z" fill="#4a1fb0" opacity=".45"/></g><circle r="30" fill="none" stroke="${N}" stroke-width="${w}"/><path d="M-22-13A26 26 0 0 1-6-25" fill="none" stroke="#e3ccff" stroke-width="3.600" stroke-linecap="round"/>${cara}<g transform="rotate(-18)">${an(1)}</g>`; };
const suave = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const emoji = f => {
  const t = f / NF, q = 2 * Math.PI * t, sus = f >= 9 && f < 17, gui = f >= 20 && f < 27, y = Math.sin(q) * 2.4 - (sus ? 4 : 0), ojo = (x, r, c) => c ? `<path d="M${x - 5}-5Q${x}-10 ${x + 5}-5" fill="none" stroke="${N}" stroke-width="3" stroke-linecap="round"/>` : `<ellipse cx="${x}" cy="-6" rx="${r}" ry="${r * 1.25}" fill="#fff" stroke="${N}" stroke-width="1.600"/><circle cx="${x + (sus ? 1 : 0)}" cy="${sus ? -8 : -5}" r="${r * .5}" fill="${N}"/>`;
  const cara = ojo(-9, sus ? 7 : 5.500, false) + ojo(9, sus ? 7 : 5.500, gui) ;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="336" height="336" viewBox="0 0 100 100">`;
  s += [[14, 20, 5, 0], [86, 74, 6, 2], [20, 82, 4, 4], [80, 14, 4, 1]].map(([a, b, r, k]) => bri(a, b, r * (.65 + .35 * Math.sin(q * 2 + k)), .95)).join('');
  s += `<g transform="translate(50 ${(53 + y).toFixed(2)}) rotate(${(Math.sin(q) * 5).toFixed(2)}) scale(${sus ? '.86 .92' : '.9'})">${planeta('c', f * 116 / NF, cara)}</g>`;
  const k = (f - 7) / 9; if (k > 0 && k < 1) { const x = 108 - k * 122, yy = -2 + k * 34; s += `<g transform="translate(${x.toFixed(1)} ${yy.toFixed(1)}) rotate(-16)"><path d="M4-6L40-3L30 0L40 4L4 6Z" fill="#c9f45a" stroke="${N}" stroke-width="2" stroke-linejoin="round"/>${est(0, 0, 9, '#ffe14a', 2.400, f)}</g>`; }
  if (gui) s += est(82, 40, 6 * suave((f - 20) / 2), '#c9f45a', 2);
  return s + '</svg>'; };
// marco: nave morada con luces, planeta, estrellas y hojas de la planta espacial
const hoja = (x, y, a, s, c, d) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${P('M0 8C-20-4-18-34 0-52C18-34 20-4 0 8Z', c, 6)}<path d="M0 0V-38" stroke="${d}" stroke-width="5" stroke-linecap="round"/></g>`;
const luz = (x, y, c = '#c9f45a') => `<circle cx="${x}" cy="${y}" r="7" fill="${c}" stroke="${N}" stroke-width="4.500"/><circle cx="${x - 2}" cy="${y - 2}" r="2" fill="#fff"/>`;
const marco = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 320 320"><defs><linearGradient id="a" x2="0" y2="1"><stop offset="0" stop-color="#8a4cff"/><stop offset=".55" stop-color="#5a2cc8"/><stop offset="1" stop-color="#34178a"/></linearGradient></defs>
${hoja(44, 62, -52, .95, '#29b8ea', '#0f7fc0')}${hoja(58, 44, -20, .8, '#8a4cff', '#5a2cc8')}${hoja(276, 254, 122, .9, '#29b8ea', '#0f7fc0')}${hoja(258, 266, 160, .72, '#8a4cff', '#5a2cc8')}
<path fill-rule="evenodd" d="M72 40H248L284 76V244L248 280H72L36 244V76ZM88 70A18 18 0 0 0 70 88V232A18 18 0 0 0 88 250H232A18 18 0 0 0 250 232V88A18 18 0 0 0 232 70Z" fill="url(#a)" stroke="${N}" stroke-width="7" stroke-linejoin="round"/>
<path d="M76 49H244L274 79V180" fill="none" stroke="#c9a6ff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><path d="M46 140V240L76 270H200" fill="none" stroke="#241060" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>
<path d="M64 88A24 24 0 0 1 88 64H232A24 24 0 0 1 256 88V232A24 24 0 0 1 232 256H88A24 24 0 0 1 64 232Z" fill="none" stroke="#38d0f5" stroke-width="3.500" opacity=".9"/>
${[110, 210].map(x => luz(x, 55)).join('')}${[120, 160, 200].map(y => luz(53, y, y === 160 ? '#ffc42a' : '#c9f45a')).join('')}${[120, 160, 200].map(y => luz(267, y, y === 160 ? '#ffc42a' : '#c9f45a')).join('')}
${P('M124 282L112 262L122 246H198L208 262L196 282Z', '#241060', 6)}${est(138, 264, 9, '#ffc42a', 4)}${est(160, 263, 12, '#ffe14a', 4.500)}${est(182, 264, 9, '#ffc42a', 4)}
<g transform="translate(254 62) scale(1.050)">${planeta('m', 0, '', 6)}</g>${est(58, 262, 25, '#ffc42a', 6.500, -.2)}<path d="M48 254L54 244" stroke="#fff0a0" stroke-width="5" stroke-linecap="round"/>${est(160, 42, 15, '#c9f45a', 5.500)}${bri(92, 50, 7)}${bri(228, 266, 8)}${bri(44, 96, 7)}</svg>`;
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 640 } }); require('fs').mkdirSync(out, { recursive: true });
  const f = async (n, s, w) => { await p.setViewportSize({ width: w, height: w }); await p.setContent(`<body style="margin:0;background:transparent">${s.replace('<svg', '<svg style="display:block"')}`); await p.screenshot({ path: `${out}/${n}.png`, omitBackground: true }); };
  await f('marco', marco, 640); for (let i = 0; i < NF; i++) await f('e' + String(i).padStart(2, '0'), emoji(i), 336); await b.close(); })();

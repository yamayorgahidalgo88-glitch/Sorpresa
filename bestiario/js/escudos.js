// Escudos de club en SVG: 11 marcos x 22 dibujos; color de marco, principal (dibujo) y secundario (fondo).
export const SH_FRAMES = ['cuadrado', 'escudo', 'circulo', 'rombo', 'joya', 'hexagono', 'estrella', 'trebol', 'placa', 'estandarte'];
export const SH_DRAWS = ['rayas', 'cuadros', 'espiral', 'camuflaje', 'corona', 'llama', 'calavera', 'olas', 'dragon', 'huella', 'rayo', 'barras',
  'hojas', 'montana', 'corazon', 'destello', 'copo', 'rosa', 'luna', 'galones', 'espadas', 'biopeligro'];
export const SH_COLORS = ['#f2b21f', '#ffffff', '#c9ced8', '#444a5a', '#1c1730', '#2a2045', '#e03a3a', '#ef8a1c', '#f2d21f', '#7cd13b', '#2f9e4a',
  '#2fd0e0', '#2f8cf0', '#2443b8', '#8b4be0', '#e04aa8', '#ff6fb1', '#8a5a2b'];
export const SH_DEF = { f: 'escudo', d: 'corona', fc: '#f2b21f', pc: '#f2b21f', sc: '#2a2045' };
const hex = c => /^#[0-9a-f]{6}$/i.test(c || '');
export const cleanSh = x => {
  x = x || {}; const o = { ...SH_DEF };
  if (SH_FRAMES.includes(x.f)) o.f = x.f; else if (x.s) o.f = { redondo: 'circulo', hexagono: 'hexagono', rombo: 'rombo', estrella: 'estrella' }[x.s] || 'escudo';
  if (SH_DRAWS.includes(x.d)) o.d = x.d;
  for (const k of ['fc', 'pc', 'sc']) if (hex(x[k])) o[k] = x[k];
  if (x.e > 0) o.e = Math.min(10, x.e | 0);   // estrellas: una por cada 3 guerras de clanes ganadas (las pone el servidor)
  if (!x.pc && hex(x.c)) o.pc = x.c;   // escudos antiguos {s,c,i}
  return o;
};
const star = (n, R, r, cx = 50, cy = 50, rot = -90) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = (rot + i * 180 / n) * Math.PI / 180, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(1) + ' ' + (cy + q * Math.sin(a)).toFixed(1); } return d + 'Z'; };
const FRAME = {
  cuadrado: 'M26 12H74Q88 12 88 26V74Q88 88 74 88H26Q12 88 12 74V26Q12 12 26 12Z',
  escudo: 'M50 9C62 15 76 16 87 15V50C87 72 69 84 50 92C31 84 13 72 13 50V15C24 16 38 15 50 9Z',
  circulo: 'M50 10A40 40 0 1 1 49.9 10Z',
  rombo: 'M50 7L93 50L50 93L7 50Z',
  joya: 'M26 13H74L91 38L50 90L9 38Z',
  hexagono: 'M50 8L87 29V71L50 92L13 71V29Z',
  estrella: star(5, 44, 21, 50, 53),
  trebol: 'M35 35A18 18 0 1 1 65 35A18 18 0 1 1 65 65A18 18 0 1 1 35 65A18 18 0 1 1 35 35Z',
  placa: 'M50 7L82 21V79L50 93L18 79V21Z',
  estandarte: 'M15 10H85V91L50 73L15 91Z',
};
// dibujos: P = color principal; la función recibe (P, S) y devuelve el SVG interior (área útil ~ 22..78)
const ART = {
  rayas: P => `<g fill="${P}">${[-60, -36, -12, 12, 36, 60, 84].map(x => `<path d="M${x} 0h12L${x - 40} 100h-12Z" transform="translate(40 0)"/>`).join('')}</g>`,
  cuadros: P => { let s = ''; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) s += `<rect x="${x * 12.5}" y="${y * 12.5}" width="12.5" height="12.5"/>`; return `<g fill="${P}">${s}</g>`; },
  espiral: P => { let d = 'M50 50'; for (let a = 0; a < 6 * Math.PI; a += .2) { const r = 1.5 + a * 1.75; d += `L${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`; } return `<path d="${d}" fill="none" stroke="${P}" stroke-width="7" stroke-linecap="round"/>`; },
  camuflaje: P => `<g fill="${P}"><path d="M5 20q15-12 28 0t20 14-10 14-28-2-10-26Z"/><path d="M55 8q18-4 30 8t-6 20-22-4-2-24Z"/><path d="M50 52q20-6 32 6t-4 26-26 0-2-32Z"/><path d="M8 66q16-8 26 4t-4 24-22-6Z"/></g><g fill="${P}" opacity=".55"><path d="M30 38q14-6 22 6t-8 16-18-6 4-16Z"/><path d="M72 40q14 2 18 14t-16 6-2-20Z"/><path d="M30 80q10-10 22-4t-2 22-20-18Z"/></g>`,
  corona: P => `<path d="M24 62L20 32L36 46L50 26L64 46L80 32L76 62Z" fill="${P}"/><rect x="24" y="64" width="52" height="9" rx="2" fill="${P}"/><g fill="${P}"><circle cx="20" cy="30" r="4"/><circle cx="50" cy="24" r="4"/><circle cx="80" cy="30" r="4"/><path d="M50 79l4 5-4 5-4-5Z"/><path d="M36 80l3 4-3 4-3-4Z"/><path d="M64 80l3 4-3 4-3-4Z"/></g>`,
  llama: P => `<path d="M50 82C33 82 25 70 27 57C29 45 38 40 37 27C47 33 52 42 50 52C55 47 57 40 56 33C68 42 75 54 73 64C71 76 63 82 50 82Z" fill="${P}"/><path d="M50 82C43 82 39 76 40 70C41 64 46 62 46 55C52 60 55 64 54 69C57 67 58 64 58 62C62 66 62 72 60 76C58 80 54 82 50 82Z" fill="#000" opacity=".25"/>`,
  calavera: (P, S) => `<path d="M50 20C33 20 22 32 22 47C22 56 27 62 33 65V76H67V65C73 62 78 56 78 47C78 32 67 20 50 20Z" fill="${P}"/><path d="M30 46Q38 40 46 47Q44 58 34 56Q29 52 30 46Z" fill="${S}"/><path d="M70 46Q62 40 54 47Q56 58 66 56Q71 52 70 46Z" fill="${S}"/><path d="M50 58L45 66H55Z" fill="${S}"/><g stroke="${S}" stroke-width="2.5"><path d="M42 70V77M50 70V77M58 70V77"/></g>`,
  olas: P => `<g fill="none" stroke="${P}" stroke-width="7" stroke-linecap="round"><path d="M6 36Q18 24 30 34T54 34Q62 24 56 18"/><path d="M14 60Q26 46 40 56T66 54Q76 44 70 36"/><path d="M4 84Q18 70 32 80T60 78T90 72"/></g><g fill="${P}"><circle cx="76" cy="20" r="5"/><circle cx="88" cy="46" r="4"/></g>`,
  dragon: P => `<path d="M22 48L36 40L30 28L44 34L46 20L56 32L66 24L66 38L80 36L72 48L84 54L70 58L74 70L62 64L58 80L50 68L40 80L40 64L28 66L34 56L18 58L28 52Z" fill="${P}"/><path d="M30 52L56 46L48 54Z" fill="#000" opacity=".3"/><circle cx="60" cy="44" r="3" fill="#fff"/>`,
  huella: P => `<g fill="${P}"><ellipse cx="50" cy="64" rx="17" ry="14"/><ellipse cx="30" cy="46" rx="7" ry="9" transform="rotate(-20 30 46)"/><ellipse cx="43" cy="34" rx="7" ry="10"/><ellipse cx="57" cy="34" rx="7" ry="10"/><ellipse cx="70" cy="46" rx="7" ry="9" transform="rotate(20 70 46)"/></g>`,
  rayo: P => `<path d="M58 14L28 54H46L38 86L72 42H54L64 14Z" fill="${P}"/>`,
  barras: P => `<g fill="${P}">${[8, 30, 52, 74].map(x => `<rect x="${x}" y="0" width="11" height="100"/>`).join('')}</g>`,
  hojas: P => `<g fill="${P}"><path d="M50 82C46 64 46 44 50 22C56 44 56 64 50 82Z"/><path d="M48 80C38 70 28 58 24 40C38 48 46 62 48 80Z"/><path d="M52 80C62 70 72 58 76 40C62 48 54 62 52 80Z"/><path d="M47 80C38 78 28 74 20 64C32 64 42 70 47 80Z"/><path d="M53 80C62 78 72 74 80 64C68 64 58 70 53 80Z"/></g>`,
  montana: P => `<path d="M8 80L38 30L50 48L62 34L92 80Z" fill="${P}"/><path d="M38 30L30 44L36 42L40 48L44 40ZM62 34L56 44L61 43L64 48L67 42Z" fill="#fff" opacity=".8"/>`,
  corazon: P => `<path d="M50 80C30 66 18 54 18 40C18 30 26 22 35 22C42 22 47 26 50 32C53 26 58 22 65 22C74 22 82 30 82 40C82 54 70 66 50 80Z" fill="${P}"/>`,
  destello: P => `<path d="${star(8, 34, 13)}" fill="${P}"/>`,
  copo: P => `<g stroke="${P}" stroke-width="6" stroke-linecap="round" fill="none">${[0, 60, 120].map(a => `<path d="M50 18V82M50 30L42 22M50 30L58 22M50 70L42 78M50 70L58 78" transform="rotate(${a} 50 50)"/>`).join('')}</g>`,
  rosa: P => `<circle cx="50" cy="50" r="30" fill="${P}"/><g fill="none" stroke="#000" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"><path d="M50 40C58 40 60 50 52 54C44 56 40 48 46 44"/><path d="M38 38C30 50 36 66 52 66C64 66 70 54 66 42"/><path d="M30 56C34 74 64 80 74 60"/><path d="M40 26C52 22 64 28 68 36"/></g>`,
  luna: (P, S) => `<circle cx="46" cy="52" r="28" fill="${P}"/><circle cx="60" cy="42" r="23" fill="${S}"/><g fill="${P}"><path d="${star(4, 7, 2, 72, 70, 0)}"/><path d="${star(4, 5, 1.6, 30, 24, 0)}"/></g>`,
  galones: P => `<g fill="${P}"><path d="M14 40L50 14L86 40V54L50 28L14 54Z"/><path d="M14 64L50 38L86 64V78L50 52L14 78Z"/><path d="M30 86L50 72L70 86Z"/></g>`,
  espadas: P => `<g fill="${P}">${[45, -45].map(a => `<g transform="rotate(${a} 50 50)"><path d="M47 14H53V64H47Z"/><path d="M47 14L50 8L53 14Z"/><rect x="40" y="64" width="20" height="5" rx="2"/><rect x="47.5" y="69" width="5" height="12"/><circle cx="50" cy="84" r="4"/></g>`).join('')}</g>`,
  biopeligro: (P, S) => { const at = (r, a) => [50 + r * Math.cos(a * Math.PI / 180), 52 + r * Math.sin(a * Math.PI / 180)].map(v => v.toFixed(1)); const A = [-90, 30, 150];
    return `<g fill="${P}">${A.map(a => { const [x, y] = at(15, a); return `<circle cx="${x}" cy="${y}" r="15"/>`; }).join('')}</g><g fill="${S}">${A.map(a => { const [x, y] = at(20, a); return `<circle cx="${x}" cy="${y}" r="10.5"/>`; }).join('')}${A.map(a => { const [x, y] = at(8, a + 60); return `<circle cx="${x}" cy="${y}" r="2.6"/>`; }).join('')}<circle cx="50" cy="52" r="5"/></g><circle cx="50" cy="52" r="15" fill="none" stroke="${P}" stroke-width="3.5"/><circle cx="50" cy="52" r="3" fill="${P}"/>`; },
};
// estrellas doradas encima del escudo, en arco: 1 en el medio, 2 separadas, 3 con la del medio más alta… hasta 10
const estrellas = n => { const dx = n < 2 ? 0 : n === 2 ? 38 : n === 3 ? 34 : 94 / (n - 1), R = n < 4 ? 15 : Math.max(7.5, dx * .5), L = []; for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * dx; L.push([50 + u, -11 + u * u * .0085]); }
  return L.map(([x, y]) => `<path d="${star(5, R, R * .47, x, y)}" fill="#ffc92e" stroke="#4a2408" stroke-width="${R * .32}" stroke-linejoin="round" paint-order="stroke"/><path d="${star(5, R * .55, R * .27, x, y - R * .06)}" fill="#fff3b0"/>`).join(''); };
let _uid = 0;
export function shieldSvg(sh, px = 48) {
  const s = cleanSh(sh), id = 'shc' + (++_uid), d = FRAME[s.f];
  return `<svg class="cshield" viewBox="${s.e ? '-15 -30 130 130' : '0 0 100 100'}" width="${px}" height="${px}" aria-hidden="true"><defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs>`
    + `<path d="${d}" fill="${s.sc}" stroke="#14101f" stroke-width="15" stroke-linejoin="round"/>`
    + `<g clip-path="url(#${id})"><path d="${d}" fill="${s.sc}"/>${ART[s.d](s.pc, s.sc)}</g>`
    + `<path d="${d}" fill="none" stroke="${s.fc}" stroke-width="8" stroke-linejoin="round"/>`
    + `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linejoin="round" transform="translate(50 50) scale(.97) translate(-50 -50)"/>${s.e ? estrellas(s.e) : ''}</svg>`;
}

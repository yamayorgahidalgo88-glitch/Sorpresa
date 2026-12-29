// ¿Hay alguna vez dos personajes vivos y quietos en la misma casilla? Uso: NODE_PATH=$(npm root -g) node tools/prueba_casilla_unica.js <partidas> [estrellas] [tipos,siempre,dentro]
// Juega equipos al azar de 6 contra 6 y mira cada paso del combate. Escribe quién coincide, dónde y qué pasó justo antes.
const { chromium } = require('playwright'), fs = require('fs'), [, , N = 20, ST = 3, F = ''] = process.argv;
const CH = [...fs.readFileSync(__dirname + '/../bestiario/js/game.js', 'utf8').matchAll(/^  (\w+): \{ name: '[^']*', cost: (\d+)/gm)].filter(m => +m[2] > 0).map(m => m[1]);
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); p.on('pageerror', e => console.log('ERR', e.message.slice(0, 200)));
  await p.addInitScript(() => localStorage.setItem('bdb_progreso_v1', JSON.stringify({ name: 'Tester' }))); await p.goto('http://localhost:' + (process.env.PUERTO || 8124) + '/index.html'); await p.addStyleTag({ content: '#nameGate,.overlay{display:none!important}' }); await p.waitForTimeout(2500); await p.evaluate(() => __game.setSpeed(0));
  const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, T = {}; let mal = 0;
  for (let g = 0; g < +N; g++) {
    const fj = F ? mix(F.split(',')) : [], al = mix(CH.filter(t => !fj.includes(t))), eq = [[...fj.slice(0, 3), ...al.splice(0, 6)].slice(0, 6), [...fj.slice(3, 6), ...al.splice(0, 6)].slice(0, 6)], sitio = e => mix([...Array(20)].map((_, i) => [i % 5, (i / 5 | 0) + (e ? 4 : 0)])).slice(0, 6), pos = [sitio(0), sitio(1)];
    await p.evaluate(([E, s]) => __game.sandboxPlay({ p: E[0].map(t => ({ t, s, l: 1 })), e: E[1].map(t => ({ t, s, l: 1 })) }), [eq, +ST]);
    for (let i = 0; i < 50 && !await p.evaluate(() => !!document.getElementById('sbStart')); i++) await p.waitForTimeout(50);
    const r = await p.evaluate(pos => { const G = __game; G.setSpeed(0); const U = G.getUnits(), H = {}, out = []; [['p', 0], ['e', 1]].forEach(([tm, k]) => U.filter(u => u.team === tm).forEach((u, i) => { u.hc = u.c = pos[k][i][0]; u.hr = u.r = pos[k][i][1]; u.gx = u.c + .5; u.gy = u.r + .5; }));
      document.getElementById('sbStart').click(); const n = {}, ult = {};
      for (let k = 0; k < 3900 && G.G.state !== 'result'; k++) {
        G.step(); const V = G.getUnits().filter(u => u.alive && !(u.dying > 0));
        for (const u of V) { const q = u.c + ',' + u.r + (u.move ? '>' + u.move.c + ',' + u.move.r : ''); if (ult[u.id] !== q) { (H[u.id] = H[u.id] || []).push((k / 60).toFixed(2) + ':' + q); ult[u.id] = q; } }
        for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) { const a = V[i], b = V[j], id = a.id + '-' + b.id; if (!a.move && !b.move && a.c === b.c && a.r === b.r) { n[id] = (n[id] || 0) + 1; if (n[id] === 6) out.push([a.type, b.type, a.team === b.team ? 'aliados' : 'rivales', (k / 60).toFixed(2), a.type + ' ' + H[a.id].slice(-4).join(' '), b.type + ' ' + H[b.id].slice(-4).join(' '), 'occ ' + a.occKey + '/' + b.occKey, [a, b].map(x => [x.stun > 0 && 'stun', x.root > 0 && 'root', x.diveT > 0 && 'dive', x.moltT > 0 && 'molt', x.throned && 'trono', x.balloon && 'globo', x.ingr && 'ingr', x.summon && 'summon'].filter(Boolean).join('+')).join('/')]); } else n[id] = 0; }
      } return out; }, pos);
    for (const x of r) { mal++; const k = x.slice(0, 3).join(' '); T[k] = (T[k] || 0) + 1; if (T[k] <= 2) console.log(JSON.stringify(x)); }
  }
  console.log('partidas', N, 'coincidencias', mal, JSON.stringify(T)); await b.close(); })().catch(e => { console.log('FALLO', e.message.slice(0, 300)); process.exit(1); });

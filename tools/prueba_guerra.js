// Equilibrio de la guerra de clanes:  node tools/prueba_guerra.js casillas|jefes <nivel de carta del jugador> <segundos> [puerto]
// casillas: % de victorias comprando sin pensar, según lo cerca que está la casilla del centro (la última es dorada) · jefes: % de vida que quita cada ataque
const { chromium } = require('playwright'), [Q, NV, SG, PU = 8130] = process.argv.slice(2); (async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 200, height: 360 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.addInitScript(() => { localStorage.bdb_ajustes_v1 = JSON.stringify({ low: true, sfx: 0, music: 0 }); localStorage.bdb_progreso_v1 = JSON.stringify({ epoch: 'r3', news: 'n8', navi26: 1, dosLl: 'x' }); });
  await p.goto(`http://127.0.0.1:${PU}/`); await p.waitForFunction(() => window.__guerra && window.__game && document.querySelector('#loading.hide'), null, { timeout: 50000 });
  const r = await p.evaluate(async ([Q, NV, SG]) => {
    const g = __game, TY = g.TYPES.filter(t => g.CHARS[t].cost > 0), azar = a => a[Math.random() * a.length | 0], D = {}, fin = Date.now() + SG * 1000, esp = ms => new Promise(r => setTimeout(r, ms));
    while (Date.now() < fin) {
      const mz = TY.slice().sort(() => Math.random() - .5).slice(0, 6), M = { seed: Math.random() * 1e6 | 0, n: {} }, k = Q === 'jefes' ? 0 : azar([2, 64, 157, 480, 249, 341, 403, 434]), F = Q === 'jefes' ? null : __guerra.rivales(M, k); let w = null;
      const sp = Q === 'jefes' ? { club: true, guerra: { k }, boss: azar(TY), lv: 500, elixir: 50, deck: mz, name: 'x' } : { guerra: { k }, foes: F, elixir: __guerra.elixir(F, 1 - __guerra.dureza(k)), cap: 99, fijo: 1, winRounds: 1, loseRounds: 1, deck: mz, name: 'x' }; sp.myLv = +NV; sp.probe = x => { w = x; g.G.state = 'result'; };
      __sapi.storyFight(sp); for (let i = 0; i < 80 && g.G.state !== 'plan'; i++) await esp(25); for (let i = 0; i < 70 && g.G.elixir.p >= 1; i++) { for (let j = 0; j < 3; j++) try { g.buy(j); } catch (e) { } g.reroll(); }
      g.startFight(); for (let i = 0; i < 80 && g.G.state !== 'fight'; i++) await esp(25); const J = g.units().find(u => u.boss); g.simRun(); if (Q === 'jefes') { (D[sp.boss] = D[sp.boss] || []).push(+(100 * (1 - Math.max(0, Math.min(J.hp, J.low ?? J.hp)) / J.maxHp)).toFixed(1)); } else { const q = D[k] = D[k] || [0, 0]; q[1]++; if (w === 'p') q[0]++; } __sapi.stopMatch();
    } return D; }, [Q, NV, SG]);
  if (Q === 'jefes') { const T = Object.values(r).flat().sort((a, b) => a - b); console.log('nivel', NV, 'n', T.length, 'mediana', T[T.length >> 1], 'p10', T[T.length * .1 | 0], 'p90', T[T.length * .9 | 0]); } else for (const k in r) console.log('nivel', NV, 'casilla', k, k % 30 + '-' + (k / 30 | 0), r[k].join('/')); await b.close(); })();

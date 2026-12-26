// Dificultad del modo historia con un jugador normal (sin buscar la colocación perfecta). Servidor: cd bestiario && python3 -m http.server 8124
//   node tools/dificultad_historia.js puzles 0/3 [muestras]   % de colocaciones al azar que ganan con 0, 1, 2… estrellas repartidas
//   node tools/dificultad_historia.js jefes 0/3 [muestras] [nivel de tus cartas]   % de veces que un equipo al azar gana al jefe, según los intentos fallidos
const { chromium } = require('playwright'); const [modo, par = '0/1', N = 30, LV = 8] = process.argv.slice(2), [pi, pn] = par.split('/').map(Number);
//   node tools/dificultad_historia.js oleadas 0/3 [muestras]   último nivel: % de veces que se aguantan las 3 oleadas con el trío colocado al azar
//   KS=1,1.3,1.6 …  prueba varios multiplicadores de vida y daño (el `k` del jefe o el `wk` de las oleadas); BOSS=jess,artur solo esos jefes
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 120, height: 200 } });
  p.on('pageerror', e => console.log('ERROR', e.message)); await p.route('**/api/**', r => r.fulfill({ json: { ok: false } }));
  await p.addInitScript(() => { localStorage.setItem('bdb_ajustes_v1', JSON.stringify({ low: true, sfx: 0, music: 0 })); localStorage.setItem('bdb_progreso_v1', JSON.stringify({ epoch: 'r3', coins: 1, packs: 0, news: 'n7', name: 'P', labGift: 'ok', chars: {}, account: { name: 'P', token: 'x', code: 'TESTAAAA' } })); });
  await p.goto('http://127.0.0.1:8124/'); await p.waitForFunction(() => window.__story && window.__game, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  const L = await p.evaluate(modo => { window.requestAnimationFrame = () => 0; return __story.test.STORIES.flatMap(h => h.levels.flatMap((l, i) => modo === 'oleadas' ? (l.waves ? [{ h: h.name, i, sp: { deck: h.team, mine: h.team, waveT: l.waveT, waveJ: l.waveJ, wk: l.wk, myLv: 100, botLv: 25, waves: 1, winRounds: 3, keepHp: true, name: '' } }] : []) : modo === 'jefes' ? (l.boss ? [{ h: h.name, team: h.team, i, boss: l.boss, lv: l.lv || 200, k: l.k }] : []) : l.fight && l.fight.puz ? l.fight.puz.map((Z, k) => ({ h: h.name, i, k, me: l.fight.deck[0], gris: l.fight.botGray, lv: l.fight.myLv || 8, Z })) : [])); }, modo);
  for (const x of L.filter(x => (!process.env.SOLO || x.h === process.env.SOLO) && (!process.env.BOSS || process.env.BOSS.split(',').includes(x.boss))).filter((_, i) => i % pn === pi)) {
    const t0 = Date.now(), R = [];
    if (modo === 'oleadas') { const r = []; for (const K of (process.env.KS || String(x.sp.wk || 1)).split(',').map(Number)) r.push(await p.evaluate(([x, N, K]) => { const o = [0, 0, 0, 0]; for (let j = 0; j < N; j++) { const T = Array.from({ length: 20 }, (_, i) => [i % 5, i / 5 | 0]).sort(() => Math.random() - .5).slice(0, 3); o[__game.oleadasTry({ ...x.sp, wk: K }, T)[0]]++; } return `×${K} gana ${Math.round(o[3] / N * 100)} % (cae en 1/2/3: ${o.slice(0, 3)})`; }, [x, +N, K])); console.log(`${x.h} n${x.i + 1} oleadas: ${r.join(' · ')}  (${(Date.now() - t0) / 1000 | 0} s)`); continue; }
    if (modo === 'puzles') { const cabe = x.Z.n * (3 - (x.Z.s || 1)); for (let e = 0; e <= cabe; e++) {
      const r = await p.evaluate(([x, e, N]) => { let g = 0; for (let j = 0; j < N; j++) { const T = Array.from({ length: 20 }, (_, i) => [i % 5, i / 5 | 0]).sort(() => Math.random() - .5).slice(0, x.Z.n).sort((a, b) => a[1] - b[1] || a[0] - b[0]).map(q => [...q, x.Z.s || 1]); for (let q = e; q > 0;) { const o = T.filter(t => t[2] < 3)[0]; o[2]++; q--; } if (__game.puzTry({ puz: [x.Z], me: x.me, myLv: x.lv, name: '', botGray: x.gris }, T)[0] === 'p') g++; } return Math.round(g / N * 100); }, [x, e, +N]); R.push(r); if (r >= 97) break; }
      console.log(`${x.h} n${x.i + 1} p${x.k + 1} ${x.me}×${x.Z.n} es${x.Z.es || 0}: ${R.join(' ')}  (${(Date.now() - t0) / 1000 | 0} s)`);
    } else { for (const K of (process.env.KS || String(x.k || 1)).split(',').map(Number)) for (const fl of (process.env.FL || '0,1,2').split(',').map(Number)) { x.k = K;
      const r = await p.evaluate(([x, N, LV, fl]) => { let g = 0, m = 0, C = __game.CHARS; for (let j = 0; j < N; j++) {   // equipo: gasta 100 de elíxir al azar, como un jugador que mezcla copias y estrellas; delante los que pegan de cerca
        const U = []; let el = 100; for (let q = 0; q < 60; q++) { const t = x.team[Math.random() * 3 | 0], up = U.filter(u => u[0] === t && u[3] < 3), o = up[0], c = C[t].cost; if (o && (Math.random() < .55 || U.length >= 10)) { const pr = c + (o[3] === 2 ? 1 : 0); if (el >= pr) { el -= pr; o[3]++; } } else if (U.length < 10 && el >= c) { el -= c; U.push([t, 0, 0, 1]); } }
        const libre = Array.from({ length: 20 }, (_, i) => [i % 5, i / 5 | 0]); for (const u of U) { const cerca = (C[u[0]].range || 1) <= 1, q = libre.sort((a, b) => (cerca ? b[1] - a[1] : a[1] - b[1]) || Math.random() - .5).splice(Math.random() * 4 | 0, 1)[0]; u[1] = q[0]; u[2] = q[1]; }
        const r = __game.jefeTry({ boss: x.boss, lv: x.lv, k: x.k, elixir: 100, deck: x.team, myLv: LV, name: '', fl }, U); if (!r[0]) g++; m += r[0]; } return Math.round(g / N * 100) + '% (le queda ' + Math.round(m / N * 100) + ')'; }, [x, +N, +LV, fl]); R.push(`×${K} ` + r); }
      console.log(`${x.h} n${x.i + 1} jefe ${x.boss} ${x.lv}: ${R.join(' · ')}  (${(Date.now() - t0) / 1000 | 0} s)`);
    }
  }
  await b.close();
})();

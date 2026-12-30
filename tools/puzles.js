// Puzles de la historia: prueba TODAS las colocaciones y cuenta cuántas ganan. Servidor: cd bestiario && python3 -m http.server 8124
//   contar:  node tools/puzles.js contar            (repasa los puzles que hay en el juego; QUIEN=osko: solo los de ese personaje)
//   buscar:  node tools/puzles.js buscar <personaje> <n> <min%> <max%> <segundos> <salida.json> '<receta>'
//            receta: {"fijos":["muneco"], "bolsa":["cristal","totem"], "k":3, "lv":8, "s":1, "el":[5,8], "gray":1}  → pone los fijos y k de la bolsa en sitios al azar;
//            si es fácil añade rivales y si es imposible los quita, y guarda los que quedan en ese % de aciertos
const { chromium } = require('playwright'), fs = require('fs');
const [modo, ...A] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 120, height: 200 } });
  p.on('pageerror', e => console.log('ERROR', e.message)); await p.route('**/api/**', r => r.fulfill({ json: { ok: false } }));
  await p.addInitScript(() => { localStorage.setItem('bdb_ajustes_v1', JSON.stringify({ low: true, sfx: 0, music: 0 })); localStorage.setItem('bdb_progreso_v1', JSON.stringify({ epoch: 'r3', coins: 1, packs: 0, news: 'n7', name: 'P', labGift: 'ok', chars: {}, account: { name: 'P', token: 'x', code: 'TESTAAAA' } })); });
  await p.goto('http://127.0.0.1:8124/'); await p.waitForFunction(() => window.__story && window.__game, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    window.COMB = n => { const T = []; for (let i = 0; i < 20; i++) T.push([i % 5, i / 5 | 0]); const o = []; const f = (k, a) => { if (a.length === n) return o.push(a); for (let i = k; i < 20; i++) f(i + 1, [...a, T[i]]); }; f(0, []); return o; };
    window.PRUEBA = (me, lv, Z, pos) => __game.puzTry({ puz: [Z], me, myLv: lv, name: '', botGray: window.GRIS || Z.gris }, pos);
  });
  if (modo === 'contar') {
    const L = await p.evaluate(() => __story.test.STORIES.flatMap(h => h.levels.flatMap((l, i) => l.fight && l.fight.puz ? l.fight.puz.map((Z, k) => ({ h: h.name, i, k, me: l.fight.deck[0], gris: l.fight.botGray, lv: l.fight.myLv || 8, Z })) : [])));
    const parte = A[0] ? A[0].split('/').map(Number) : [0, 1];
    for (const x of L.filter(x => !process.env.QUIEN || x.me === process.env.QUIEN).filter((_, i) => i % parte[1] === parte[0])) { const t0 = Date.now(), g = []; let n = 0, tot = 1; for (; n < tot; n += 60) { const q = await p.evaluate(([x, n]) => { window.GRIS = x.gris; const P = COMB(x.Z.n); return [P.length, P.slice(n, n + 60).filter(q => PRUEBA(x.me, x.lv, x.Z, q)[0] === 'p')]; }, [x, n]); tot = q[0]; g.push(...q[1]); } const r = [g.length, tot, JSON.stringify(g.slice(0, 3)), (Date.now() - t0) / 1000 | 0]; console.log(`${x.h} nivel ${x.i + 1} puzle ${x.k + 1} (${x.me}×${x.Z.n}): ganan ${r[0]} de ${r[1]}  ej. ${r[2]}  ${r[3]} s`); }
  } else {
    const [me, n, mi, ma, seg, sal, rec] = A, R = JSON.parse(rec), t0 = Date.now(), out = []; let vistos = 0;
    while (Date.now() - t0 < seg * 1000 && out.length < 12) {
      const r = await p.evaluate(([me, n, mi, ma, R]) => {
        window.K = window.K ?? (R.k || 0); const used = new Set(), al = a => a[Math.random() * a.length | 0], L = [...(R.fijos || []), ...Array.from({ length: K }, () => al(R.bolsa))], foes = L.map(f => { f = [].concat(f); let c, r; do { c = Math.random() * 5 | 0; r = 4 + (Math.random() * 4 | 0); } while (used.has(c + ',' + r)); used.add(c + ',' + r); return f[1] > 1 ? [f[0], c, r, f[1]] : [f[0], c, r]; }), sube = d => { if (R.bolsa && Math.random() < .7) K = Math.max(0, Math.min(R.max || 12, K + d)); };
        window.GRIS = R.gray; const Z = { n: +n, foes, seed: 1 + (Math.random() * 9999 | 0) }; if (R.s) Z.s = R.s; if (R.el) Z.el = Array.isArray(R.el) ? R.el[Math.random() * R.el.length | 0] : R.el;
        const P = COMB(+n).sort(() => Math.random() - .5).slice(0, 330), M = Math.min(P.length, 60); let g = 0, k = 0; const ok = [];
        for (; k < P.length; k++) { const w = PRUEBA(me, R.lv || 8, Z, P[k]); if (w[0] === 'p') { g++; ok.push([P[k], w[1], w[2]]); } if (k === 14 && g > 7) { sube(1); return { no: 1, f: g / 15 * 100, K }; } if (k === M && g / M > ma / 100 * 2 + .02) { sube(1); return { no: 1, f: g / M * 100, K }; } if (k === 110 && !g) { sube(-1); return { no: 1, f: 0, K }; } }
        const f = g / P.length * 100; if (f < mi) sube(-1); if (f > ma) sube(1); const dur = ok.reduce((a, o) => a + o[1], 0) / Math.max(1, ok.length); if (R.dur && dur > R.dur) return { no: 1, f: dur, K: "largo" }; return { K, dur, no: f < mi || f > ma || !g, f, g, tot: P.length, Z, ok };
      }, [me, n, +mi, +ma, R]);
      vistos++; if (process.env.V) console.log(r.no ? 'no' : 'SI', (r.f || 0).toFixed(1), 'k' + r.K, ((Date.now() - t0) / 1000).toFixed(0)); if (!r.no) { out.push(r); fs.writeFileSync(sal, JSON.stringify(out)); }
    }
    console.log(`${me}×${n}: ${out.length} puzles buenos de ${vistos} · ${out.map(o => o.g + '/' + o.tot).join(' ')}`);
  }
  await b.close();
})().catch(e => { console.log('FALLO', e.message.slice(0, 400)); process.exit(1); });

// OJO: la animación de choque de campos (__game.choque) se quitó del juego en 20261230e; para regrabar esas escenas hay que usar la versión 20261230d (commit 39968da)
// Escenas para el vídeo de TikTok. pon = preparar; cada = en cada fotograma; mide = datos que se guardan
const LIMPIO = '#sbStart{opacity:0!important}.overlay:not([id]),.calv,#calV,#top,#bottom,#hint,.toast,#nav{visibility:hidden!important}';
const OCULTO = '#gl,#fx,#labels{transform:translateX(200vw)}', saca = p => p.evaluate(() => ['gl', 'fx', 'labels'].forEach(i => document.getElementById(i).style.setProperty('transform', 'none', 'important')));   // los personajes no se ven hasta que los campos se juntan
const pelea = (P, E, est, L = 3) => async p => {
  await p.evaluate(([P, E, L]) => __game.sandboxPlay({ p: P.map(x => ({ t: x[0], s: L, l: 8 })), e: E.map(x => ({ t: x[0], s: L, l: 8 })) }), [P, E, L]); await p.waitForSelector('#sbStart', { state: 'attached', timeout: 20000 });
  await p.evaluate(([P, E, est]) => { const G = __game; if (est) G.ponArena(est); const U = G.getUnits(), pon = (us, X) => us.forEach((u, i) => Object.assign(u, { hc: X[i][1], hr: X[i][2], c: X[i][1], r: X[i][2], gx: X[i][1] + .5, gy: X[i][2] + .5 })); pon(U.filter(u => u.team === 'p'), P); pon(U.filter(u => u.team === 'e'), E); }, [P, E, est]); await p.waitForTimeout(6000);
};
module.exports = {
  // choque de los dos campos al entrar (prueba): EST=mix:arriba|abajo
  choque: { seg: 2.4, w: +process.env.VW || 390, h: +process.env.VH || 844, css: '.overlay:not([id]){display:none!important}', pon: async p => { await p.evaluate(() => __sapi.storyFight({ name: 'x', st: 'nada', deck: __sapi.PROG.decks[0], bot: ['tanko'], lvIdx: 0 })); await p.waitForTimeout(1200); await p.evaluate(k => __game.ponArena(k), process.env.EST || 'mix:est_infierno|est_cielo'); await p.waitForTimeout(2500); },
    cada: (p, t, i) => i === 1 && p.evaluate(() => __game.choque()) },
  // ángeles contra demonios: los campos chocan (0,07 s), se funden (0,6 s) y a los 2,3 s empieza la pelea
  duelo: { seg: +process.env.SEG || 20, css: LIMPIO + OCULTO, pon: pelea([['egis', 4, 3], ['egis', 1, 3], ['nimbo', 1, 1], ['serafo', 3, 1], ['egis', 0, 1]], [['cerbi', 2, 4], ['cerbi', 3, 4], ['caros', 2, 5], ['baltor', 1, 5], ['caros', 0, 5]], 'mix:est_infierno|est_cielo', 3),
    cada: async (p, t, i) => { if (i === 2) await p.evaluate(() => __game.choque()); if (i === 19) await saca(p); if (i === 69) await p.evaluate(() => { __tk.sem(61); document.getElementById('sbStart').click(); }); },
    mide: () => ({ e: __game.G.state, s: +(__game.sim() || {}).t || 0, u: __game.getUnits().filter(u => !u.summon).map(u => [u.type, u.team, u.alive ? Math.round(100 * u.hp / u.maxHp) : 0, Math.round(u.sx), Math.round(u.sy)]) }) },
  // la plaza: coges a Clomny y patalea
  plaza: { seg: 3.2, css: LIMPIO + '#friends .back,.socback{visibility:hidden}', pon: async p => { await p.evaluate(() => document.querySelector('#nav [data-tab=friends]').click()); await p.waitForTimeout(600);
      await p.evaluate(() => window.__plaza.monta(document.querySelector('#socV'), 'plaza', ['clomny', 'rix', 'ayew', 'dirk', 'nelu', 'jess', 'tanko'].map(t => ({ t })))); await p.waitForFunction(() => window.__plaza.act.P.length > 6 && window.__plaza.act.P.every(P => P.listo), null, { timeout: 60000 }); },
    cada: async (p, t, i) => { const f = await p.evaluate(i => { const A = window.__plaza.act, P = A.P[0], r = document.querySelector('#socV').getBoundingClientRect(); if (!i) { P.x = 470; P.y = 1130; } if (i < 9) { A.quieto = P; P.est = 'para'; P.espera = 9; } return [r.left + (P.x - A.ox) * A.esc, r.top + (P.y - A.oy - P.h * .4) * A.esc]; }, i);
      if (i === 8) { p.q = f; await p.mouse.move(...f); await p.mouse.down(); } if (i > 8 && i < 90) await p.mouse.move(p.q[0] + Math.sin((i - 8) / 14) * 70, p.q[1] - Math.min(150, (i - 8) * 9)); if (i === 92) await p.mouse.up(); } },
  // choque de estadios con dos equipos (EST, QP, QE)
  campos: { seg: 2.2, css: LIMPIO + OCULTO, pon: p => { const q = v => process.env[v].split(',').map((t, i) => [t, [2, 0, 4, 1, 3][i], v === 'QP' ? [2, 1, 1, 3, 3][i] : [5, 6, 6, 4, 4][i]]); return pelea(q('QP'), q('QE'), process.env.EST, 3)(p); },
    cada: (p, t, i) => i === 1 ? p.evaluate(() => __game.choque()) : i === 17 ? saca(p) : i === 21 && p.evaluate(() => document.getElementById('sbStart').click()) },
  // una partida de verdad contra un bot, desde la pantalla VS (comprueba la entrada: choque, letrero y barra)
  entrada: { seg: 7, w: +process.env.VW || 390, h: +process.env.VH || 844, css: '.overlay:not([id]){display:none!important}', pon: async p => { await p.evaluate(() => __tk.bots()); await p.waitForTimeout(400); },
    mide: () => { const b = document.querySelector('#planBar'); return [__game.G.planT, !!__game.G.espera, b.classList.contains('hide'), __game.G.state, document.body.className]; } },
};

// Escenas para el vídeo de TikTok. pon = preparar; cada = en cada fotograma; mide = datos que se guardan
const LIMPIO = '#top,#bottom,#hint,.toast,#nav{visibility:hidden!important}';
const pelea = (P, E, est, L = 3) => async p => {
  await p.evaluate(([P, E, L]) => __game.sandboxPlay({ p: P.map(x => ({ t: x[0], s: L, l: 8 })), e: E.map(x => ({ t: x[0], s: L, l: 8 })) }), [P, E, L]); await p.waitForSelector('#sbStart', { state: 'attached', timeout: 20000 });
  await p.evaluate(([P, E, est]) => { const G = __game; if (est) G.ponArena(est); const U = G.getUnits(), pon = (us, X) => us.forEach((u, i) => Object.assign(u, { hc: X[i][1], hr: X[i][2], c: X[i][1], r: X[i][2], gx: X[i][1] + .5, gy: X[i][2] + .5 })); pon(U.filter(u => u.team === 'p'), P); pon(U.filter(u => u.team === 'e'), E); }, [P, E, est]); await p.waitForTimeout(6000);
};
module.exports = {
  duelo: { seg: 26, css: LIMPIO, pon: pelea([['cerbi', 2, 3], ['clomny', 0, 2], ['duno', 4, 2], ['nimbo', 1, 0], ['dirk', 3, 1]], [['baltor', 2, 4], ['carl', 4, 6], ['artur', 1, 4], ['feiron', 3, 5], ['jess', 0, 7]], 'est_infierno'),
    cada: (p, t, i) => i === 60 && p.evaluate(() => document.getElementById('sbStart').click()), mide: () => ({ e: __game.G.state, s: +(__game.sim() || {}).t || 0, u: __game.getUnits().filter(u => !u.summon).map(u => [u.type, u.team, u.alive ? Math.round(100 * u.hp / u.maxHp) : 0, Math.round(u.sx), Math.round(u.sy)]) }) },
};

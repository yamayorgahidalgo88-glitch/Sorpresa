// Partida de clasificatoria REAL entre dos navegadores (PeerJS local en :9000). Uso: node tools/prueba_online.js [puerto=8124] [segundos=240] [caso]
// caso: '' normal · 'corte' = se corta la conexión directa a mitad · 'error' = un fallo de dibujo en un fotograma · 'pierde' = se pierde 1 de cada 3 mensajes · 'lento' = un móvil muy lento · 'servidor' = nunca hay conexión directa · 'wifi' / 'wifi2' = uno o los dos cambian de red sin parar · 'recarga' / 'recarga2' = uno o los dos cierran el juego y lo vuelven a abrir varias veces · 'cierra' = uno lo cierra y no vuelve a tiempo · 'sinred' = uno se queda sin red más de 30 s
// Necesita: npx peerjs --port 9000 --path /   y PEERJS=<ruta a peerjs.min.js>
const { chromium } = require('playwright'), fs = require('fs');
process.env.GREVOS_DATA = fs.mkdtempSync('/tmp/grevos-online-'); const API = require('../bestiario/api/cuenta.js');   // servidor de verdad, con datos en una carpeta temporal
const llama = body => new Promise(r => { const o = { setHeader() { }, statusCode: 200, end: s => r({ status: o.statusCode, body: s }) }; API({ method: 'POST', body }, o); });
const PORT = +process.argv[2] || 8124, SECS = +process.argv[3] || 240, CASO = process.argv[4] || '', LIB = fs.readFileSync(process.env.PEERJS, 'utf8');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=WebRtcHideLocalIpsWithMdns'] });
  let relN = 0; const T0 = Date.now(), t = () => ((Date.now() - T0) / 1000).toFixed(0).padStart(3), TK = n => n + '-ficha-de-prueba-0123456789';
  const pool = 'bushi bolab ogul rogue osko gloop tanko denton pomona jess ayew paira jaspe peipo orion sevora rix kairo clomny fix istian barny cromwan barwinn dirk kogi nelu feiron batisko sise eiv caros baltor cerbi yuki cryo glacius egis serafo nimbo gabriel plumbo willson dollix maxer duno glop mauna artur cali terrer pyro dionea puff ankor datura lumo torvo amonra'.split(' ').filter(x => !['cali', 'terrer', 'pyro', 'dionea', 'puff', 'ankor'].includes(x)).sort(() => Math.random() - .5);
  const mk = async (name, deck) => {
    const c = await b.newContext({ viewport: { width: 200, height: 380 } }), p = await c.newPage();
    p.on('pageerror', e => console.log(t(), name, 'ERR', String(e.stack || e.message).slice(0, 300)));
    await llama({ op: 'register', name, token: TK(name), profile: {} });
    await p.addInitScript(([name, deck, tk]) => { if (localStorage.bdb_progreso_v1) return; const chars = {}; deck.forEach(x => chars[x] = { level: 5, cards: 0 }); localStorage.setItem('bdb_progreso_v1', JSON.stringify({ epoch: 'r3', coins: 1, trophies: 100, packs: 0, news: 'n7', labGift: 'ok', name, chars, decks: [deck], deck: 0, account: { name, token: tk, code: name } })); localStorage.setItem('bdb_ajustes_v1', JSON.stringify({ low: true })); }, [name, deck, TK(name)]);
    await c.route('**/peerjs*.js', r => r.fulfill({ contentType: 'application/javascript', body: LIB }));
    await c.route('**/api/**', async r => {
      let d = {}; try { d = JSON.parse(r.request().postData()); } catch (e) { }
      if (r.request().url().includes('/api/turn')) return r.fulfill({ json: { iceServers: [] } });
      if (p._sinred) { await new Promise(r => setTimeout(r, 20000)); return r.abort().catch(() => { }); }   // sin red: la petición se queda colgada
      const res = await llama(d); if (d.op === 'rel') relN++; await r.fulfill({ status: res.status, contentType: 'application/json', body: res.body }).catch(() => { });
    });
    if (CASO === 'servidor') await p.addInitScript(() => { window.RTCPeerConnection = class extends window.RTCPeerConnection { setRemoteDescription() { return new Promise(() => { }); } }; });   // la conexión directa nunca llega a abrirse
    p._abre = async () => { await p.goto(`http://localhost:${PORT}/index.html?peer=localhost:9000`); await p.waitForFunction(() => window.__game && /home|battle/.test(window.__game.G.screen), null, { timeout: 90000 }); };
    await p._abre(); await p.waitForTimeout(2500);
    p._juega = () => p.evaluate(caso => {   // «jugador»: en cada ronda compra lo que puede y le da a Luchar a su ritmo
      const g = window.__game; g.MM; let rd = 0, next = 0; window.__fr = 0; (function f() { window.__fr++; requestAnimationFrame(f); })();
      setInterval(() => { if (g.G.state !== 'plan' || g.G.screen !== 'battle') return; if (g.G.round !== rd) { rd = g.G.round; next = performance.now() + 3000 + Math.random() * 6000; window.__compras = 0; }
        for (let i = 0; i < 5; i++) { const n = g.getUnits().length; try { window.__sapi.buy(i); } catch (e) { } if (g.getUnits().length > n) window.__compras++; }
        if (performance.now() > next) window.__sapi.startFight(); }, 700);
    }, CASO);
    await p._juega(); return p;
  };
  const [A, B] = await Promise.all([mk('Ana', pool.slice(0, 6)), mk('Beto', pool.slice(6, 12))]);
  for (const p of [A, B]) await p.evaluate(() => { document.querySelectorAll('.overlay:not([id])').forEach(x => x.remove()); window.__game.onlineSearch(); });
  if (CASO === 'pierde') for (const p of [A, B]) await p.evaluate(() => { const w = () => { const c = window.__game.NET.conn; if (c && !c._z) { c._z = 1; const s = c.send.bind(c); c.send = m => { if (window.__game.G.round && Math.random() < .34) return; s(m); }; } }; setInterval(w, 200); });
  if (CASO === 'lento') await B.evaluate(() => setInterval(() => { const t = performance.now(); while (performance.now() - t < 180); }, 260));
  // wifi: A (y en «wifi2», B) cambia de red cada pocos segundos: se cae la conexión directa y el servidor no responde durante un rato
  const VICT = CASO === 'wifi' ? [A] : CASO === 'wifi2' ? [A, B] : [];
  for (const [k, p] of VICT.entries()) (async () => { for (let i = 0; ; i++) { await p.waitForTimeout(9000 + k * 4000); p._sinred = true; console.log(t(), 'SIN RED', k ? 'Beto' : 'Ana'); const f = p.evaluate(async ms => { const g = window.__game, z = performance.now(); while (performance.now() - z < ms) { try { const c = g.NET.conn; if (c && c.open) { if (c.peerConnection) c.peerConnection.close(); c.close(); } } catch (e) { } await new Promise(r => setTimeout(r, 150)); } }, 8000 + (i % 3) * 7000).catch(() => { }); await f; p._sinred = false; } })().catch(() => { });
  for (const p of [A, B]) await p.evaluate(() => setInterval(() => { if (window.__game.G.screen === 'battle' && !document.querySelector('#modes').classList.contains('hide')) window.__modos = 1; }, 60));
  const est = p => p.evaluate(() => { const g = window.__game, G = g.G; return { sr: G.screen, st: G.state, r: G.round, sc: G.score.p + '-' + G.score.e, t: G.state === 'fight' ? +g.sim().t.toFixed(1) : G.planT == null ? null : +G.planT.toFixed(1), copas: window.__sapi.PROG.trophies || 0, aus: (document.querySelector('#ausente') || {}).textContent }; });
  if (/^recarga/.test(CASO)) (async () => { await Promise.all([A, B].map(p => p.waitForFunction(() => window.__game.G.round >= 1 && window.__game.G.state !== 'idle', null, { timeout: 60000 }))); for (let i = 0; ; i++) { const k = CASO === 'recarga2' ? i % 2 : 0, p = [A, B][k], o = [B, A][k]; await A.waitForTimeout(7000 + (i % 4) * 2600); const a = await est(p); if (a.st === 'end') return; const z = Date.now(); p._viejo = true; await p.goto('about:blank'); await A.waitForTimeout(1500); console.log(t(), 'CIERRA', k ? 'Beto' : 'Ana', JSON.stringify(a), '· el otro ve:', (await est(o)).aus); await A.waitForTimeout(2000 + (i % 3) * 3000); await p._abre(); await p._juega(); await A.waitForTimeout(1500); const [x, y] = await Promise.all([est(p), est(o)]); p._viejo = false; console.log(t(), 'VUELVE tras', ((Date.now() - z) / 1000).toFixed(0) + ' s', JSON.stringify(x), '| rival', JSON.stringify(y)); } })().catch(e => console.log('recarga', e.message.slice(0, 200)));
  if (CASO === 'cierra' || CASO === 'sinred') {
    await A.waitForFunction(() => window.__game.G.round >= 1 && window.__game.G.state !== 'idle', null, { timeout: 60000 }); await A.waitForTimeout(6000); const c0 = [await est(A), await est(B)], z = Date.now();
    if (CASO === 'cierra') await A.goto('about:blank'); else { A._sinred = true; A.evaluate(() => { const g = window.__game, P = g.NET.peer; if (P) { P._re = P.reconnect; P.reconnect = () => { }; P.disconnect(); } window.__c = setInterval(() => { try { const c = g.NET.conn; if (c && c.open) { if (c.peerConnection) c.peerConnection.close(); c.close(); } } catch (e) { } }, 150); }); }
    let y; do { await B.waitForTimeout(500); y = await est(B); } while (y.st !== 'end' && Date.now() - z < 70000); console.log('B gana a los', ((Date.now() - z) / 1000).toFixed(1), 's', JSON.stringify(y), await B.evaluate(() => document.querySelector('#endTitle').textContent), 'antes', c0[1].copas);
    if (CASO === 'cierra') { await A._abre(); await A.waitForTimeout(3000); } else { A._sinred = false; await A.evaluate(() => { clearInterval(window.__c); const P = window.__game.NET.peer; if (P && P._re) { P.reconnect = P._re; P.reconnect(); } }); await A.waitForTimeout(9000); }
    const x = await est(A); console.log('A vuelve:', JSON.stringify(x), await A.evaluate(() => document.querySelector('#endTitle').textContent + ' / ' + ([...document.querySelectorAll('.lobwarn,.lbwarn,#lobbyWarn,.toast')].map(e => e.textContent).join(' ') || '')), 'antes', c0[0].copas); await b.close(); process.exit(0);
  }
  let hecho = false, igual = 0, prev = '', fin = 0;
  for (let i = 0; i < SECS / 2; i++) {
    const s = await Promise.all([A, B].map(p => p.evaluate(() => { const g = window.__game, G = g.G; return { h: g.NET.host, on: g.NET.on, st: G.state, r: G.round, sc: G.score && G.score.p + '-' + G.score.e, u: g.getUnits().length, t: G.state === 'fight' ? g.sim().t.toFixed(0) : G.planT == null ? '-' : G.planT.toFixed(0), sr: G.screen, end: document.querySelector('#endTitle').textContent }; }).catch(() => p._s || { st: 'fuera', sc: '', end: '' }).then(x => p._s = x)));
    const f = x => `${x.h ? 'H' : 'I'} ${x.st} r${x.r} ${x.sc} t${x.t} u${x.u}${x.sr !== 'battle' ? ' [' + x.sr + ']' : ''}`, l = f(s[0]) + '  |  ' + f(s[1]); console.log(t(), l);
    if (!hecho && s[0].r === 2 && s[0].st === 'plan') { hecho = true;
      if (CASO === 'corte') { const hay = await A.waitForFunction(() => window.__game.NET.conn, null, { timeout: 15000 }).then(() => 1, () => 0); console.log(hay ? '--- corte' : '--- corte: no había conexión directa (la partida va por el servidor)'); if (hay) await A.evaluate(() => { const c = window.__game.NET.conn; if (!c) return; if (c.peerConnection) c.peerConnection.close(); c.close(); }); }
      if (CASO === 'error') { console.log('--- error de dibujo'); await B.evaluate(() => { const g = window.__game, r = g.B3.renderer, o = r.render; r.render = function () { r.render = o; throw new Error('prueba de fallo'); }; }); } }
    if (s.every(x => x.st === 'end')) { console.log('modos encima:', await A.evaluate(() => window.__modos || 0), await B.evaluate(() => window.__modos || 0)); console.log('FIN', 'mensajes por servidor:', relN, '·', s[0].end, '|', s[1].end, '|', s[0].sc, s[1].sc, s[0].sc.split('-').reverse().join('-') === s[1].sc ? 'BIEN' : 'MARCADOR DISTINTO'); fin = 1; break; }
    igual = l === prev ? igual + 1 : 0; prev = l; if (igual > 30) { console.log('ATASCADO'); break; }
    await A.waitForTimeout(2000);
  }
  if (!fin) console.log('NO TERMINÓ'); await b.close(); process.exit(fin ? 0 : 1);
})();

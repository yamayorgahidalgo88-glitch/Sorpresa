/* MODO HISTORIA. «Los del Último Minuto» (Paira, Ayew e Intian) está aquí; las demás historias, en su archivo (js/historia_prof.js, js/historia_nieves.js…), que se añade a window.__historias.
   Diálogos con retratos y fondos hechos en Blender (tools/blender/historia_fondos.py), combates especiales y minijuegos (los 3D, en js/historia3d.js).
   Se engancha a game.js mediante window.__sapi (datos y motor de combate) y le da window.__story.
   Textos: T(es, en) elige el idioma. */
(() => {
  'use strict';
  const EN = () => window.LANG === 'en';
  const T = (es, en) => (EN() ? en : es);
  const S = () => window.__sapi;
  const IMG = n => `assets/historia/${n}.webp?28`;
  const FONDO = n => `assets/historia/fondos/${n}.webp?29`, VER = (document.currentScript && document.currentScript.src.split('?')[1]) || '';
  let ST = null;   // historia abierta: { name, team, levels }
  const idxOf = n => S().TRIOS.findIndex(t => t[0] === n), trioIdx = () => idxOf(ST.name);

  /* ------------------------------------------------------------------ estilos */
  const css = document.createElement('style');
  css.textContent = `
  #stDlg,#stMini{position:fixed;inset:0;z-index:5200;display:flex;justify-content:center;background:#0b1430}
  .stcol{position:relative;width:min(100vw,calc(100dvh*.62));height:100dvh;overflow:hidden;font-family:'Lilita One',system-ui;color:#fff}
  #stDlg .stcol{background:linear-gradient(180deg,#fff7df 0%,#dff0ff 55%,#bcd9f7 100%)}
  #stDlg{--h:30%}#stDlg .stbg{bottom:var(--h)!important;background-position:50% 100%!important}
  #stDlg .stbg,#stMini .stbg{position:absolute;inset:0;background-size:cover;background-position:center;animation:stfade .5s}@keyframes stfade{from{opacity:0}}
  .sttitle{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top) + 12px);text-align:center;color:#fff;font-size:20px;letter-spacing:.5px;text-shadow:0 2px 0 #1b1030,0 0 8px #1b1030;z-index:2;padding:0 96px 0 12px}
  .stskip{position:absolute;right:12px;top:calc(env(safe-area-inset-top) + 10px);z-index:3;background:#2b3a67;color:#fff;border:0;border-radius:14px;padding:6px 12px;font:inherit;font-size:15px;opacity:.85}
  .stwho{position:absolute;bottom:calc(var(--h,30%) + 2.5%);width:50%;display:flex;flex-direction:column;align-items:center;transition:opacity .25s,transform .25s,filter .25s}
  .stwho::before{content:'';position:absolute;left:14%;right:14%;bottom:-1.3dvh;height:2.8dvh;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.5),rgba(0,0,0,.28) 60%,transparent)}.stwho img{position:relative}
  .stwho.l{left:2%}.stwho.r{right:2%}
  .stwho img{max-width:100%;max-height:40dvh;object-fit:contain;filter:drop-shadow(0 6px 8px rgba(0,0,0,.28))}
  .stwho .emo{font-size:min(30vw,22dvh);line-height:1;filter:drop-shadow(0 6px 8px rgba(0,0,0,.28))}
  .stwho.dim{opacity:.55;filter:grayscale(.35) brightness(.85);transform:scale(.93)}
  .stwho.talk{animation:stbob .5s ease-out}
  @keyframes stbob{0%{transform:translateY(10px)}60%{transform:translateY(-6px)}100%{transform:none}}
  .stbox{position:absolute;left:0;right:0;bottom:0;box-sizing:border-box;min-height:var(--h,30%);background:#fff;color:#1c2447;border:0;border-top:5px solid #2b3a67;padding:26px 20px calc(env(safe-area-inset-bottom) + 16px);font-family:Inter,system-ui,sans-serif;font-weight:700;font-size:clamp(18px,5.1vw,24px);line-height:1.35;box-shadow:0 -6px 14px rgba(0,0,0,.28)}
  .stbox b.nm{position:absolute;left:16px;top:-18px;background:var(--c,#2f7de1);color:#fff;border:3px solid #2b3a67;border-radius:14px;padding:3px 14px;font:400 19px 'Lilita One',system-ui}
  .stbox i.nx{position:absolute;right:16px;bottom:8px;font-style:normal;color:#2f7de1;animation:stbl 1s infinite}
  @keyframes stbl{50%{opacity:.2}}
  .stbox.nar{background:#fff8dd;font-style:italic}
  #stMini .stcol{background:linear-gradient(180deg,#10224f,#1d4a8c 60%,#2a6bb5)}
  .stmhd{position:absolute;top:calc(env(safe-area-inset-top) + 10px);left:12px;right:12px;display:flex;justify-content:space-between;align-items:center;font-size:19px;z-index:3}
  .stmhd button{background:#2b3a67;color:#fff;border:0;border-radius:14px;padding:6px 12px;font:inherit;font-size:15px}
  .stmhint{text-shadow:0 2px 4px #0b1430,0 0 8px #0b1430;position:absolute;left:5%;right:5%;top:calc(env(safe-area-inset-top) + 52px);text-align:center;font:700 15px Inter,system-ui,sans-serif;color:#dbe9ff;z-index:3}
  #stMini canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
  .stmsg{position:absolute;left:0;right:0;top:36%;text-align:center;font-size:34px;text-shadow:0 3px 0 #0b1430,0 0 18px #000;pointer-events:none;z-index:4;white-space:pre-line}
  .rps{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:calc(env(safe-area-inset-top) + 84px) 14px 24px}
  .rpsarena{display:flex;align-items:center;justify-content:space-around;width:100%}
  .rpsslot{width:36%;aspect-ratio:1;background:rgba(255,255,255,.12);border:4px solid rgba(255,255,255,.35);border-radius:24px;display:grid;place-items:center;font-size:56px}
  .rpsslot img{width:86%;height:86%;object-fit:contain}
  .rpsslot.win{border-color:#6ee26e;background:rgba(110,226,110,.25)}.rpsslot.lose{border-color:#ff7a7a;opacity:.7}
  .rpsbtns{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;width:100%}
  .rpsbtns button{background:#fff;border:4px solid #2b3a67;border-radius:20px;padding:10px 4px 8px;font:400 15px 'Lilita One',system-ui;color:#2b3a67;display:flex;flex-direction:column;align-items:center;gap:4px}
  .rpsbtns button img{width:100%;height:84px;object-fit:contain}
  .rpsbtns button:active{transform:translateY(3px)}
  .rpsrule{font:700 13px Inter,system-ui,sans-serif;color:#cfe0ff;text-align:center;line-height:1.5}
  .mpbox{position:absolute;left:0;right:0;top:17%;bottom:25%;display:flex;flex-direction:column;align-items:center;justify-content:space-between;color:#5a3414}
  .mpn{font-size:24px;font-weight:400}.mpgrid{width:min(54%,33dvh)}.mpg{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:4%;aspect-ratio:1;width:100%}
  .mpg i{aspect-ratio:1;border-radius:18%;background:rgba(122,74,30,.2);box-shadow:inset 0 0 0 2px rgba(110,64,24,.55);display:grid;place-items:center}.mpg i:has(img){background:#5b2aa0;box-shadow:inset 0 0 0 2px #2c1060}.mpg i img{width:86%;height:86%;object-fit:contain;animation:mpop .2s}@keyframes mpop{from{transform:scale(.2)}}.mpg.off{opacity:.55}
  .mpbar{width:54%;height:12px;border-radius:8px;border:3px solid #5a3414;overflow:hidden;opacity:0}.mpbar i{display:block;height:100%;background:#a64dff;transform-origin:left}.mpbar.run{opacity:1}.mpbar.run i{animation:mpt 2s linear forwards}@keyframes mpt{to{transform:scaleX(0)}}
  .mpopts{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;width:80%;min-height:21dvh}.mpopts button{align-self:end;padding:7px 7px 3px;border:4px solid #5a3414;border-radius:16px;background:#fff3d2;color:#5a3414;font:400 19px 'Lilita One',system-ui;cursor:pointer}.mpopts button.ok{background:#aef09a;border-color:#2f8a3a}.mpopts button.ko{background:#ffb0a8;border-color:#b02a2a}.mpopts button.no{opacity:.5}
  .stlist .mdbox{max-width:440px} .stlist .mdbox h2{padding:0 34px}
  .stlvrow{display:flex;align-items:center;gap:10px;width:100%;margin:7px 0;padding:8px 12px;border-radius:16px;border:3px solid var(--ink,#1b1030);background:rgba(255,255,255,.08);color:#fff;font:400 17px 'Lilita One',system-ui;text-align:left}
  .stlvrow .n{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--trio,#2f7de1);border:3px solid var(--ink,#1b1030)}
  .stlvrow small{display:block;font:600 12.5px Inter,system-ui,sans-serif;opacity:.8}
  .stlvrow.lock{opacity:.4}.stlvrow.done .n{background:#3fae4a}
  .stlvrow .ic{margin-left:auto;font-size:22px}
  `;
  document.head.appendChild(css);

  /* ------------------------------------------------------------------ personajes de las escenas */
  const P = () => S();
  const SPK = {
    ayew: { name: 'Ayew', c: '#2f7de1', img: () => P().src('ayew', 'pose') },
    paira: { name: 'Paira', c: '#d9552b', img: () => P().src('paira', 'pose') },
    istian: { name: 'Intian', c: '#2fb3d8', img: () => P().src('istian', 'pose') },
    baltor: { name: 'Báltor', c: '#b8323a', img: () => P().src('baltor', 'pose') },
    cerbi: { name: 'Cerbi', c: '#e0301e', img: () => P().src('cerbi', 'pose') },
    nino: { name: () => T('Matón', 'Bully'), c: '#5a5f78', img: () => IMG('maton') },
    hombre: { name: () => T('Entrenador', 'Coach'), c: '#5a5f78', img: () => IMG('entrenador') },
    mujer: { name: () => T('Vecina', 'Neighbor'), c: '#5a5f78', img: () => IMG('vecina') },
    nina: { name: () => T('Niña', 'Girl'), c: '#5a5f78', img: () => IMG('nina') },
    esq: { name: () => T('Esqueleto', 'Skeleton'), c: '#8a7f6a', img: () => IMG('esq') },
    voz: { name: '', c: '#555', narr: 1 },
  };
  for (const h of window.__historias || []) for (const [k, d] of Object.entries(h.spk || {})) SPK[k] = { pj: d.pj, name: d.t ? () => T(...d.t) : d.name, c: d.c, sil: d.sil, img: d.pj && !d.im ? () => P().src(d.pj, 'pose') : () => IMG(d.im) };
  const spk = k => SPK[k] || { name: k, c: '#555' };
  const nmOf = s => (typeof s.name === 'function' ? s.name() : s.name);

  // hacia dónde mira cada dibujo: 1 = a la derecha, -1 = a la izquierda (los que no están miran de frente). Al hablar se miran: si hace falta se da la vuelta al dibujo
  const MIRA = { efurt: -1, ealma: -1, leo: -1, martin: -1, hugo: -1, padre: -1, jdoc: -1, jciervo: -1, jgato: -1, jgato2: -1, jgato3: -1, nena: -1, nene: -1, senora: -1, cprofe: -1, cbolso: -1, cturi: -1, cinv: -1, cpil2: -1, mory: 1, rix: 1, moryp: -1, cuida: -1, segur: -1, ganzua: -1, furtivo: -1, vecina: -1, nimbo: 1, nimbin: 1, dragona: 1, micho: -1, gato: -1, barwinin: 1, abuela: -1, profeC: -1, madre: -1, dardosG: 1, nino: -1, hombre: -1, mujer: -1, profe: -1, guia: -1, abuson: -1, feiron: 1, critica: -1, gorron: -1, agente: -1, cobrador: -1, paira: 1, istian: 1, barny: 1, batisko: 1, glacius: 1, yuki: 1, baltor: 1, cerbi: 1, esq: 1, jaspe: -1, eco: -1, nina: -1, jefep: -1, soldp: -1, cria: -1, maestro: -1, ninjav: -1, bandido: -1, mjefe: -1, enroque: -1, clienta: -1, cliente: -1, amigo: -1, crupier: -1, ladron: -1, donRuleta: -1, ciervo: -1, filib: -1, pirata: -1, osko: 1 };
  const NOVOLTEAR = { paira: 1, nene: 1 };   // llevan letras o números en la ropa
  // a qué altura del suelo tiene los ojos cada dibujo (parte de su alto): en los diálogos todos los tienen a la misma, sin contar espadas, sombreros ni cuernos. Quien no está (los pequeños y los vecinos) sale como venga
  const OJOS = { terrer: .72, pyro: .66, puff: .67, artur: .58, ayew: .7, baltor: .67, barny: .57, barwinn: .6, batisko: .65, bushi: .57, carl: .72, caros: .55, clomny: .64, cromwan: .58, cryo: .72, denton: .72, dirk: .7, dollix: .66, duno: .72, egis: .71, eiv: .59, feiron: .6, fix: .59, gabriel: .71, glacius: .72, gloop: .72, glop: .58, istian: .66, jaspe: .65, jess: .63, joki: .65, kairo: .64, kogi: .72, mauna: .69, maxer: .71, nelu: .61, ogul: .58, orion: .72, osko: .71, paira: .6, peipo: .61, pomona: .72, rogue: .69, serafo: .69, sevora: .61, sise: .72, syle: .67, tanko: .72, treason: .62, willson: .69, yuki: .65 };
  const talla = (im, e, col) => { if (e) { im.style.maxWidth = '126%'; im.style.maxHeight = 'none'; im.style.height = Math.min(innerHeight * .264, col.clientWidth * .475) / e + 'px'; } };
  function lados(lines, order) {   // reparte izquierda (0) y derecha (1): los que se contestan, enfrente; y con los menos dibujos girados posible
    const N = order.length, par = []; let prev = null; for (const l of lines) { if (l[0] === '#') { prev = null; continue; } if (spk(l[0]).narr) continue; if (prev && prev !== l[0]) par.push([order.indexOf(prev), order.indexOf(l[0])]); prev = l[0]; }
    let best = 0, bc = 1e9; for (let m = 0; m < 1 << N; m++) { let c = 0; for (const [a, b] of par) if ((m >> a & 1) === (m >> b & 1)) c += 10; order.forEach((k, i) => { const q = MIRA[k] || 0; if (q && q !== (m >> i & 1 ? -1 : 1)) c += NOVOLTEAR[k] ? 6 : 1; else if (!q && (m >> i & 1) !== i % 2) c += .1; }); if (c < bc) { bc = c; best = m; } }
    return new Map(order.map((k, i) => [k, best >> i & 1]));
  }

  /* ------------------------------------------------------------------ diálogos */
  let dlgEl = null;
  function pisa(im) {   // algunas imágenes traen aire debajo de los pies: se baja justo eso para que pisen el suelo
    try {
      const c = document.createElement('canvas'), w = c.width = 48, h = c.height = 120, x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h);
      const a = x.getImageData(0, 0, w, h).data; let y = h - 1;
      for (; y > 0; y--) { let n = 0; for (let i = 0; i < w; i++) if (a[(y * w + i) * 4 + 3] > 120) n++; if (n > 1) break; }
      im.style.transform = `translateY(${((h - 1 - y) / h * 100).toFixed(1)}%)` + (im.dataset.gira ? ' scaleX(-1)' : '');
    } catch (e) {}
  }
  // al cerrar un diálogo, el mismo toque no puede pulsar lo que aparece debajo (abría un nivel cualquiera de la lista): una capa invisible se lo come
  let dedo = false; for (const [e, v] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false]]) addEventListener(e, () => { dedo = v; }, true);
  function tapa() {
    const t = document.createElement('div'); t.className = 'sttapa'; t.style.cssText = 'position:fixed;inset:0;z-index:99999;touch-action:none'; document.body.appendChild(t);
    const t0 = Date.now(), k = setInterval(() => { if (dedo && Date.now() - t0 < 2500) return; clearInterval(k); setTimeout(() => t.remove(), 320); }, 40);
  }
  function dialog(title, lines) {   // lines: [quién, es, en] o ['#', fondo]; devuelve una promesa al terminar o saltar
    for (const l of lines) if (l[0] === '#') new Image().src = FONDO(l[1]);
    return new Promise(done => {
      closeDlg();
      const el = dlgEl = document.createElement('div'); el.id = 'stDlg';
      el.innerHTML = `<div class="stcol"><div class="stbg"></div><div class="sttitle">${title}</div><button class="stskip">${T('Saltar ⏭', 'Skip ⏭')}</button><div class="stbox"><b class="nm"></b><span class="tx"></span><i class="nx">▶</i></div></div>`;
      document.body.appendChild(el);
      const col = el.querySelector('.stcol'), box = el.querySelector('.stbox'), nm = box.querySelector('.nm'), tx = box.querySelector('.tx');
      const who = new Map(), order = [];   // personaje → elemento
      lines.forEach(l => { if (l[0] !== '#' && !spk(l[0]).narr && !order.includes(l[0])) order.push(l[0]); });
      const lado = lados(lines, order), cara = [null, null];   // cara: quién está ahora a la izquierda y a la derecha
      const mk = k => {
        const s = spk(k), sd = lado.get(k), side = sd ? 'r' : 'l', gira = MIRA[k] && MIRA[k] !== (sd ? -1 : 1);
        const d = document.createElement('div'); d.className = 'stwho ' + side;
        d.innerHTML = s.emo ? `<div class="emo">${s.emo}</div>` : `<img src="${s.img()}" alt="" ${gira ? 'data-gira="1" ' : ''}${s.sil ? 'style="filter:drop-shadow(0 4px 6px rgba(0,0,0,.25))"' : ''}>`;
        const im = d.querySelector('img'); if (im) talla(im, OJOS[s.pj || k], col); if (im && gira) im.style.transform = 'scaleX(-1)'; if (im) im.complete && im.naturalWidth ? pisa(im) : im.onload = () => pisa(im);
        col.insertBefore(d, box); who.set(k, d); return d;
      };
      let i = -1, typing = null, full = '', finished = true;
      const next = () => {
        if (!finished) { clearInterval(typing); tx.textContent = full; finished = true; return; }
        i++;
        while (lines[i] && lines[i][0] === '#') { const b = document.createElement('div'), old = col.querySelectorAll('.stbg'); b.className = 'stbg'; b.style.backgroundImage = `url(${FONDO(lines[i][1])})`; old[old.length - 1].after(b); setTimeout(() => old.forEach(x => x.remove()), 550); cara[0] = cara[1] = null; i++; }
        if (i >= lines.length) { closeDlg(); return done(); }
        const [k, es, en] = lines[i], s = spk(k);
        full = T(es, en); nm.textContent = nmOf(s) || ''; nm.style.display = nmOf(s) ? '' : 'none'; box.style.setProperty('--c', s.c); box.classList.toggle('nar', !!s.narr);
        if (!s.narr) {
          if (!who.has(k)) mk(k); cara[lado.get(k)] = k;   // enfrente se queda el último que habló desde el otro lado
          who.forEach((d, kk) => { const on = kk === k; d.classList.toggle('dim', !on); d.style.display = cara.includes(kk) ? '' : 'none'; d.classList.remove('talk'); if (on) { void d.offsetWidth; d.classList.add('talk'); } });
        } else who.forEach((d, kk) => { d.classList.add('dim'); d.style.display = cara.includes(kk) ? '' : 'none'; });
        tx.textContent = ''; finished = false; let n = 0;
        typing = setInterval(() => { n += 2; tx.textContent = full.slice(0, n); if (n >= full.length) { clearInterval(typing); finished = true; } }, 22);
        S().sfx.click && S().sfx.click();
      };
      col.addEventListener('pointerdown', e => { if (e.target.closest('.stskip')) return; next(); });
      el.querySelector('.stskip').onclick = e => { e.stopPropagation(); clearInterval(typing); closeDlg(); done(); };
      next();
    });
  }
  function closeDlg() { if (dlgEl) { dlgEl.remove(); dlgEl = null; tapa(); } }

  /* ------------------------------------------------------------------ minijuego: piedra-papel-tijera de voleibol */
  function miniShell(title, hint) {
    const el = document.createElement('div'); el.id = 'stMini';
    el.innerHTML = `<div class="stcol"><div class="stmhd"><b>${title}</b><button class="xq">${T('Salir', 'Exit')}</button></div><div class="stmhint">${hint}</div></div>`;
    document.body.appendChild(el); return el;
  }
  function playRps() {
    return new Promise(done => {
      const el = miniShell(T('🏐 Voleibol', '🏐 Volleyball'), T('Al mejor de 5 puntos: el primero en llegar a 3 gana', 'First to 3 points wins'));
      const col = el.querySelector('.stcol');
      const MOVES = [{ k: 'toque', n: T('Toque de dedos', 'Finger set'), img: 'mano_toque' }, { k: 'tapon', n: T('Tapón', 'Block'), img: 'mano_tapon' }, { k: 'remate', n: T('Remate', 'Spike'), img: 'mano_remate' }];
      const BEATS = { tapon: 'remate', toque: 'tapon', remate: 'toque' };   // clave gana a valor
      col.insertAdjacentHTML('beforeend', `<div class="rps"><div class="rpsarena"><div class="rpsslot" id="rpsP">❔</div><b id="rpsSc" style="font-size:38px">0 - 0</b><div class="rpsslot" id="rpsE">❓</div></div>
        <div class="stmsg" id="rpsMsg" style="top:38%"></div>
        <div><div class="rpsrule">${T('🛡 Tapón gana a Remate · 🤲 Toque de dedos gana a Tapón · 💥 Remate gana a Toque de dedos', '🛡 Block beats Spike · 🤲 Finger set beats Block · 💥 Spike beats Finger set')}</div>
        <div class="rpsbtns" style="margin-top:12px">${MOVES.map(m => `<button data-k="${m.k}"><img src="${IMG(m.img)}" alt="">${m.n}</button>`).join('')}</div></div></div>`);
      let sp = 0, se = 0, busy = false, last = null, rep = 0;
      const msg = col.querySelector('#rpsMsg'), slotE = col.querySelector('#rpsE'), slotP = col.querySelector('#rpsP'), sc = col.querySelector('#rpsSc');
      const imgOf = k => `<img src="${IMG(MOVES.find(m => m.k === k).img)}" alt="">`;
      const close = r => { el.remove(); done(r); };
      el.querySelector('.xq').onclick = () => close('exit');
      let fails = 0;
      col.querySelectorAll('.rpsbtns button').forEach(b => b.onclick = () => {
        if (busy) return; busy = true;
        const mine = b.dataset.k; let ai;
        if (last && Math.random() < .35) ai = Object.keys(BEATS).find(k => BEATS[k] === last) /* intenta ganar a tu jugada anterior */ || 'tapon'; else ai = MOVES[Math.floor(Math.random() * 3)].k;
        if (ai === last && ++rep >= 2) ai = MOVES.find(m => m.k !== ai).k; else if (ai !== last) rep = 0;
        last = mine;
        slotE.innerHTML = '🏐'; slotP.innerHTML = '🏐'; msg.textContent = '…';
        setTimeout(() => {
          slotE.innerHTML = imgOf(ai); slotP.innerHTML = imgOf(mine);
          const w = mine === ai ? 0 : BEATS[mine] === ai ? 1 : -1;
          slotP.className = 'rpsslot' + (w > 0 ? ' win' : w < 0 ? ' lose' : ''); slotE.className = 'rpsslot' + (w < 0 ? ' win' : w > 0 ? ' lose' : '');
          if (w > 0) sp++; if (w < 0) se++;
          sc.textContent = `${sp} - ${se}`; msg.textContent = w > 0 ? T('¡Punto para ti!', 'Point for you!') : w < 0 ? T('Punto del rival', 'Point for the rival') : T('¡Empate! Otra vez', 'Draw! Again');
          S().sfx[w > 0 ? 'win' : w < 0 ? 'no' : 'click']();
          setTimeout(() => {
            msg.textContent = '';
            if (sp >= 3) { msg.textContent = T('¡Ganaste el set! 🏆', 'You won the set! 🏆'); return setTimeout(() => close('win'), 1300); }
            if (se >= 3) { fails++; msg.textContent = T('Perdiste el set…\nVuelve a empezar', 'You lost the set…\nTry again'); return setTimeout(() => { sp = se = 0; sc.textContent = '0 - 0'; msg.textContent = ''; slotE.className = slotP.className = 'rpsslot'; slotE.textContent = '❓'; slotP.textContent = '❔'; busy = false; }, 1500); }
            slotE.className = slotP.className = 'rpsslot'; slotE.textContent = '❓'; slotP.textContent = '❔'; busy = false;
          }, 1100);
        }, 650);
      });
    });
  }

  /* ------------------------------------------------------------------ minijuego: béisbol (golpear en el momento justo) */
  function load(src) { return new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(i); i.src = src; }); }
  function fitCanvas(col) {
    const cv = document.createElement('canvas'); col.appendChild(cv);
    const dpr = Math.min(2, window.devicePixelRatio || 1); const r = col.getBoundingClientRect();
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr); return { cv, ctx, W: r.width, H: r.height };
  }
  function playBaseball() {
    return new Promise(async done => {
      const el = miniShell(T('⚾ Béisbol', '⚾ Baseball'), T('Toca la pantalla (o pulsa Espacio) cuando la bola esté en el cuadrado. 5 lanzamientos: acierta 4. A la 2.ª falla, vuelves a empezar', 'Tap the screen (or press Space) when the ball is in the square. 5 pitches: hit 4. On your 2nd miss, you start over'));
      const col = el.querySelector('.stcol'), { cv, ctx, W, H } = fitCanvas(col);
      const [bat, ball, campo] = await Promise.all([load(IMG('bate')), load(IMG('pelota')), load(IMG('campo_beisbol'))]);
      const msg = document.createElement('div'); msg.className = 'stmsg'; col.appendChild(msg);
      let stop = false, hits = 0, miss = 0, pitch = 0, pt = 0, dur = 1.5, curve = 0, state = 'wait', swing = -1, fly = null, wait = .8, sw = false, resultT = 0;
      const ZONE = { t0: .84, t1: .99, y: H * .81 }, plateX = W * .5;
      let wob = 0, ph = 0, wind = 0;
      const px = t => plateX + curve * Math.sin(Math.min(1, t) * Math.PI) * (1 - t) * W * .22 + wind * Math.sin(Math.min(1, t) * 7 + ph) * (1 - t) * W * .05, py = t => H * .5 + (ZONE.y - H * .5) * (t * t * .6 + t * .4);   // sale del montículo
      const sz = t => 22 + 70 * t * t;
      const newPitch = () => { pitch++; pt = 0; sw = false; state = 'fly'; dur = 1.55 - Math.min(.5, pitch * .08) + (Math.random() - .5) * .3; curve = (Math.random() - .5) * 2.2; wob = Math.min(.45, .08 * pitch) * Math.random(); ph = Math.random() * 6.28; wind = Math.min(1.4, .3 + pitch * .3) * (Math.random() < .5 ? 1 : -1); };   // el viento y los cambios de ritmo aumentan con los lanzamientos
      const say = (t, ms = 900) => { msg.textContent = t; setTimeout(() => { if (msg.textContent === t) msg.textContent = ''; }, ms); };
      let fails = 0, missed = 0; const restart = why => { fails++; say(why, 1500); setTimeout(() => { hits = miss = pitch = 0; state = 'wait'; wait = 1.2; }, 1500); state = 'idle'; };
      const hit = () => {
        if (state !== 'fly' || sw) return; sw = true; swing = 0;
        if (pt >= ZONE.t0 && pt <= ZONE.t1) { hits++; const perfect = Math.abs(pt - .915) < .03; fly = { x: px(pt), y: py(pt), vx: (Math.random() - .5) * 300, vy: -520, s: sz(pt) }; state = 'hit'; resultT = 0; say(perfect ? T('¡PERFECTO!', 'PERFECT!') : T('¡Bien!', 'Nice!')); S().sfx.win(); }
        else { miss++; missed++; state = 'miss'; resultT = 0; say(pt < ZONE.t0 ? T('¡Muy pronto!', 'Too early!') : T('¡Tarde!', 'Too late!')); S().sfx.no(); }
      };
      const key = e => { if (e.code === 'Space') { e.preventDefault(); hit(); } };
      window.addEventListener('keydown', key); cv.addEventListener('pointerdown', hit);
      const close = r => { stop = true; window.removeEventListener('keydown', key); el.remove(); done(r); };
      el.querySelector('.xq').onclick = () => close('exit');
      let last = performance.now();
      (function loop(now) {
        if (stop) return; const dt = Math.min(.05, (now - last) / 1000); last = now;
        // lógica
        if (state === 'wait') { wait -= dt; if (wait <= 0) newPitch(); }
        else if (state === 'fly') { pt += dt / dur * (1 + wob * Math.sin(pt * 11 + ph)); if (pt > ZONE.t1 + .05 && !sw) { miss++; missed++; state = 'miss'; resultT = 0; say(T('¡Strike!', 'Strike!')); S().sfx.no(); } }
        else if (state === 'hit' || state === 'miss') {
          resultT += dt; if (fly) { fly.x += fly.vx * dt; fly.y += fly.vy * dt; fly.vy += 900 * dt; fly.s *= .985; }
          if (resultT > 1) {
            fly = null;
            if (hits >= 4) { state = 'idle'; say(T('¡Home run! 🏆', 'Home run! 🏆'), 1500); setTimeout(() => close('win'), 1400); }
            else if (miss >= 2) restart(T('Fallaste dos veces…\nVuelve a empezar', 'Two misses…\nStart over'));
            else if (pitch >= 5) restart(T('Necesitas 4 aciertos de 5\nVuelve a empezar', 'You need 4 hits out of 5\nStart over'));
            else { state = 'wait'; wait = .7; }
          }
        }
        if (swing >= 0) { swing += dt * 5; if (swing > 1) swing = -1; }
        // dibujo
        ctx.clearRect(0, 0, W, H);
        ctx.drawImage(campo, 0, 0, W, H);
        // aro del golpe
        const rz = sz(.915) * .8, glow = state === 'fly' && pt >= ZONE.t0 && pt <= ZONE.t1;
        ctx.lineWidth = glow ? 7 : 4; ctx.strokeStyle = glow ? '#7dff7d' : 'rgba(255,255,255,.65)'; ctx.setLineDash(glow ? [] : [10, 8]); ctx.strokeRect(plateX - rz, ZONE.y - rz, rz * 2, rz * 2); ctx.setLineDash([]);   // casilla de strike (cuadrada)
        // bola
        if (state === 'fly' || (state === 'miss' && !fly)) { const t = Math.min(1.1, pt), s = sz(t); ctx.drawImage(ball, px(t) - s / 2, py(t) - s / 2, s, s); }
        if (fly) ctx.drawImage(ball, fly.x - fly.s / 2, fly.y - fly.s / 2, fly.s, fly.s);
        // bate
        const a = swing >= 0 ? -1.1 + swing * 2.3 : -1.1, bw = W * .62, bh = bw * bat.height / bat.width;
        ctx.save(); ctx.translate(W * .78, H * .93); ctx.rotate(a * .8 + .5); ctx.drawImage(bat, -bw * .08, -bh * .92, bw, bh); ctx.restore();
        // marcador
        ctx.fillStyle = '#fff'; ctx.font = "400 20px 'Lilita One',system-ui"; ctx.textAlign = 'left';
        ctx.shadowColor = '#3a1a08'; ctx.shadowBlur = 6; ctx.fillText(T(`Aciertos ${hits}/4 · Fallos ${miss}/2 · Lanzamiento ${Math.min(5, pitch || 1)}/5`, `Hits ${hits}/4 · Misses ${miss}/2 · Pitch ${Math.min(5, pitch || 1)}/5`), 14, H - 14); ctx.shadowBlur = 0;
        requestAnimationFrame(loop);
      })(performance.now());
    });
  }

  /* ------------------------------------------------------------------ minijuego: baloncesto (flappy con canastas) */
  function playBasket() {
    return new Promise(async done => {
      const GOAL = 6, TIME = 45;
      const el = miniShell(T('🏀 Baloncesto', '🏀 Basketball'), T(`Toca para saltar y mete la bola en la canasta. ${GOAL} canastas en ${TIME} s. ¡Con la bola en llamas pesa más!`, `Tap to bounce and sink the ball in the hoop. ${GOAL} baskets in ${TIME} s. A flaming ball is heavier!`));
      const col = el.querySelector('.stcol'), { cv, ctx, W, H } = fitCanvas(col);
      const [ballI, fireI, hoopI] = await Promise.all([load(IMG('balon')), load(IMG('balon_fuego')), load(IMG('canasta'))]);
      const msg = document.createElement('div'); msg.className = 'stmsg'; col.appendChild(msg);
      let stop = false, score = 0, left = TIME, started = false, over = false;
      const R = 20, HW = 84, HH = HW * hoopI.height / hoopI.width;
      const ball = { x: W * .3, y: H * .55, vx: 150, vy: 0 };
      let hoop, fire = false, parts = [], fl = 0;
      const nextHoop = () => { const side = hoop ? (hoop.x < W / 2 ? 1 : 0) : 1; hoop = { x: side ? W - 52 : 52, y: H * (.34 + Math.random() * .3), side, vy: score >= 4 ? (Math.random() < .5 ? 38 : -38) : 0, y0: 0 }; hoop.y0 = hoop.y; ball.vx = side ? Math.abs(ball.vx) : -Math.abs(ball.vx); fire = score > 0 && score % 3 === 2; };
      nextHoop();
      const say = (t, ms = 1000) => { msg.textContent = t; setTimeout(() => { if (msg.textContent === t) msg.textContent = ''; }, ms); };
      const tap = () => { if (over) return; started = true; ball.vy = fire ? -360 : -520; S().sfx.click(); };
      const key = e => { if (e.code === 'Space') { e.preventDefault(); tap(); } };
      window.addEventListener('keydown', key); cv.addEventListener('pointerdown', tap);
      const close = r => { stop = true; window.removeEventListener('keydown', key); el.remove(); done(r); };
      el.querySelector('.xq').onclick = () => close('exit');
      let fails = 0; const restart = () => { fails++; score = 0; left = TIME; started = false; over = false; ball.x = W * .3; ball.y = H * .55; ball.vy = 0; ball.vx = 150; hoop = null; nextHoop(); msg.textContent = ''; };
      let last = performance.now();
      (function loop(now) {
        if (stop) return; const dt = Math.min(.04, (now - last) / 1000); last = now; fl += dt;
        if (started && !over) {
          left -= dt;
          const gr = fire ? 1900 : 1450, py = ball.y;
          ball.vy += gr * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt;
          if (ball.x < R) { ball.x = R; ball.vx = Math.abs(ball.vx); } if (ball.x > W - R) { ball.x = W - R; ball.vx = -Math.abs(ball.vx); }
          if (ball.y > H - R - 10) { ball.y = H - R - 10; ball.vy = -Math.abs(ball.vy) * .55; } if (ball.y < R + 60) { ball.y = R + 60; ball.vy = Math.abs(ball.vy) * .3; }
          if (hoop.vy) { hoop.y += hoop.vy * dt; if (hoop.y > hoop.y0 + 60 || hoop.y < hoop.y0 - 60) hoop.vy *= -1; }
          // el borde del aro: si la bola lo toca sin entrar, rebota
          for (const sx of [-1, 1]) { const rx = hoop.x + sx * HW * .36, dx = ball.x - rx, dy = ball.y - hoop.y, d = Math.hypot(dx, dy);
            if (d < R * .6 && d > .01) { const nx = dx / d, ny = dy / d, vn = ball.vx * nx + ball.vy * ny; if (vn < 0) { ball.vx -= 1.75 * vn * nx; ball.vy -= 1.75 * vn * ny; } ball.x = rx + nx * R * .6; ball.y = hoop.y + ny * R * .6; S().sfx.no && S().sfx.no(); } }
          // canasta: cruzar el aro hacia abajo dentro de su anchura
          if (ball.vy > 0 && py < hoop.y && ball.y >= hoop.y && Math.abs(ball.x - hoop.x) < HW * .36) {
            score++; S().sfx.win(); parts.push(...Array.from({ length: 16 }, () => ({ x: hoop.x, y: hoop.y + 10, vx: (Math.random() - .5) * 260, vy: -Math.random() * 220, l: 1 })));
            if (score >= GOAL) { over = true; say(T('¡Partidazo! 🏆', 'What a game! 🏆'), 1500); setTimeout(() => close('win'), 1400); }
            else { nextHoop(); if (fire) say(T('¡Bola en llamas! 🔥\nPesa más', 'Flaming ball! 🔥\nIt\'s heavier')); }
          }
          if (left <= 0 && !over) { over = true; say(T('¡Se acabó el tiempo!\nVuelve a intentarlo', 'Time\'s up!\nTry again'), 1600); setTimeout(restart, 1700); }
        }
        parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; p.l -= dt * 1.6; }); parts = parts.filter(p => p.l > 0);
        // dibujo
        ctx.clearRect(0, 0, W, H);
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b1055'); g.addColorStop(.7, '#7a3fa0'); g.addColorStop(1, '#c0689a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#a9672e'; ctx.fillRect(0, H - 10, W, 10); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(W / 2 - 2, 60, 4, H - 70);
        if (hoop) { ctx.drawImage(hoopI, hoop.x - HW / 2, hoop.y - HH * .18, HW, HH); }
        if (fire) { for (let i = 0; i < 7; i++) { const a = fl * 9 + i, r = R * (1.7 - i * .12) + Math.sin(a) * 3; const gg = ctx.createRadialGradient(ball.x - ball.vx * .02 * i, ball.y - ball.vy * .02 * i + i * 4, 2, ball.x - ball.vx * .02 * i, ball.y - ball.vy * .02 * i + i * 4, r); gg.addColorStop(0, `rgba(255,${200 - i * 18},40,${.55 - i * .06})`); gg.addColorStop(1, 'rgba(255,80,0,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(ball.x - ball.vx * .02 * i, ball.y - ball.vy * .02 * i + i * 4, r, 0, 7); ctx.fill(); } }
        ctx.save(); ctx.translate(ball.x, ball.y); ctx.rotate(ball.x * .03); ctx.drawImage(fire ? fireI : ballI, -R, -R, R * 2, R * 2); ctx.restore();
        parts.forEach(p => { ctx.fillStyle = `rgba(255,220,90,${p.l})`; ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, 7); ctx.fill(); });
        ctx.fillStyle = '#fff'; ctx.font = "400 22px 'Lilita One',system-ui"; ctx.textAlign = 'left'; ctx.fillText(`🏀 ${score}/${GOAL}`, 14, H - 22); ctx.textAlign = 'right'; ctx.fillText(`⏱ ${Math.max(0, left).toFixed(0)} s`, W - 14, H - 22);
        if (!started) { ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillText(T('¡Toca para empezar!', 'Tap to start!'), W / 2, H * .3); }
        requestAnimationFrame(loop);
      })(performance.now());
    });
  }

  /* ------------------------------------------------------------------ niveles */
  const HERE = () => `📖 ${ST.name}`;
  const MY = (extra = {}) => Object.assign({ boss: false }, extra);
  const LEVELS = [
    { ic: '⚔️', t: ['Un sueño de barrio', 'A neighborhood dream'], s: ['Puzles · Solo Ayew', 'Puzzles · Ayew only'],
      pre: [['voz', 'Ayew creció en un barrio humilde, entre bloques altos y una vieja pista con la valla llena de grafitis.', 'Ayew grew up in a poor neighborhood, among tall blocks and an old court with a graffiti-covered fence.'],
        ['voz', 'Desde pequeño soñaba con ser futbolista… aunque el balón nunca parecía querer obedecerle.', 'Ever since he was little he dreamed of being a footballer… though the ball never seemed to obey him.'],
        ['mujer', 'Ayew, hijo, que ya es de noche. ¿Otra vez dándole patadas a esa pared?', 'Ayew, dear, it\'s already dark. Kicking that wall again?'],
        ['ayew', 'Cinco minutos más, ¡por favor! Mañana juegan los mayores y quiero estar listo.', 'Five more minutes, please! The big kids play tomorrow and I want to be ready.'],
        ['voz', 'Al día siguiente se plantó en la pista con sus zapatillas rotas y una sonrisa enorme.', 'The next day he showed up at the pitch with torn sneakers and a huge smile.'],
        ['ayew', '¡Hoy sí! ¡Hoy voy a marcar el gol de la victoria!', 'Today\'s the day! Today I\'m scoring the winning goal!'],
        ['nino', 'Jajaja, ¿tú? Si no le das ni una al balón. Anda, deja el campo a los que sabemos jugar.', 'Hahaha, you? You can\'t even hit the ball. Go on, leave the pitch to those of us who can play.'],
        ['ayew', 'Solo necesito una oportunidad… Una sola.', 'I just need one chance… just one.'],
        ['nino', '¿Una oportunidad? Te la doy: gana tú solo a mis amigos y te dejamos jugar. ¡A ver qué tal!', 'A chance? Here\'s one: beat my friends all by yourself and we\'ll let you play. Let\'s see!'],
        ['ayew', 'Trato hecho. Aunque sean más… no pienso retroceder.', 'Deal. Even if there are more of them… I\'m not backing down.']],
      fight: { deck: ['ayew'], name: 'Los chicos del barrio', puz: [
          { n: 2, es: 1, seed: 6640, foes: [['matonJefe',3,5],['maton',4,7],['maton',4,4],['maton',3,7],['maton',0,7]] },
          { n: 3, es: 2, seed: 6034, foes: [['matonJefe',3,5],['maton',2,4],['maton',4,6],['maton',1,7],['maton',3,7],['maton',0,5],['maton',2,5],['maton',1,5],['maton',3,4]] },
          { n: 2, es: 1, seed: 5497, foes: [['matonJefe',2,4],['maton',4,4],['maton',0,7],['maton',4,5],['maton',1,7]] }] },
      post: [['nino', 'Tch… has tenido suerte. Pero en el fútbol sigues siendo malísimo.', 'Tch… you got lucky. But at football you\'re still terrible.'],
        ['ayew', '¡Has dicho que si ganaba me dejabais jugar!', 'You said if I won you\'d let me play!'],
        ['nino', '¿Eso dije? Pues ya no me acuerdo. Lárgate, patapalo.', 'Did I? I don\'t remember. Get lost, peg leg.'],
        ['ayew', '…Quizá este deporte no es lo mío.', '…Maybe this sport just isn\'t for me.'],
        ['voz', 'Esa tarde, de vuelta a casa, Ayew pasó junto a un gimnasio. Dentro, unos chicos saltaban y golpeaban un balón por encima de una red.', 'That afternoon, on his way home, Ayew walked past a gym. Inside, some kids were jumping and hitting a ball over a net.']] },
    { ic: '🏐', t: ['Un deporte nuevo', 'A new sport'], s: ['Minijuego: voleibol', 'Minigame: volleyball'],
      pre: [['voz', 'Se quedó pegado a la ventana hasta que alguien abrió la puerta desde dentro.', 'He stayed glued to the window until someone opened the door from inside.'],
        ['ayew', '¿Esto es… voleibol? ¡Parece que todos vuelan!', 'Is this… volleyball? It looks like everyone\'s flying!'],
        ['hombre', 'Llevas media hora con la nariz en el cristal. ¿Quieres probar, chaval?', 'You\'ve had your nose on the glass for half an hour. Want to try, kid?'],
        ['ayew', 'No sé… se me dan mal los balones.', 'I don\'t know… I\'m bad with balls.'],
        ['hombre', 'Con los pies, quizá. Aquí se juega con las manos. Antes de nada, hay tres jugadas que debes conocer: el toque de dedos, el tapón y el remate.', 'With your feet, maybe. Here we play with our hands. First, you need to know three plays: the set, the block and the spike.'],
        ['hombre', 'El tapón frena al remate, el toque de dedos esquiva al tapón y el remate revienta el toque de dedos. Todo es leer al rival. ¿Echamos una?', 'The block stops the spike, the set dodges the block and the spike smashes the set. It\'s all about reading your rival. Shall we play?']],
      mini: 'rps',
      post: [['hombre', '¡Tienes ojo, chaval! Y esos brazos… ¿has pensado en entrenar con nosotros?', 'You\'ve got an eye, kid! And those arms… ever thought of training with us?'],
        ['ayew', '¿Yo? ¿En un equipo? ¿De verdad?', 'Me? On a team? Really?'],
        ['hombre', 'Lunes, miércoles y viernes. Y tráete ganas, que zapatillas ya te busco yo.', 'Monday, Wednesday and Friday. Bring the will, I\'ll find you some shoes.'],
        ['ayew', '¡Sí! ¡Por fin algo se me da bien!', 'Yes! Finally something I\'m good at!'],
        ['voz', 'Ayew se enamoró del voleibol. Saltaba más alto que nadie y su remate crecía cada día.', 'Ayew fell in love with volleyball. He jumped higher than anyone and his spike got stronger every day.']] },
    { ic: '🏐', t: ['El remate', 'The spike'], s: ['Minijuego: el partido', 'Minigame: the match'],
      pre: [['voz', 'Pasaron los años. Y llegó el día del partido contra el instituto del barrio… el de su antiguo acosador.', 'Years went by. Then came the day of the match against the neighborhood school… his old bully\'s school.'],
        ['nino', 'Vaya, vaya… Si es el chico del balón. ¿Aún sigues tropezando con tus propios pies?', 'Well, well… if it isn\'t the ball kid. Still tripping over your own feet?'],
        ['ayew', 'Ya no soy el de antes. Hoy vas a verlo.', 'I\'m not who I was. Today you\'ll see.'],
        ['nino', 'Para mí siempre serás el patapalo que lloraba en la pista.', 'To me you\'ll always be the peg leg crying on the pitch.'],
        ['hombre', 'Ni caso, Ayew. Respira. Juega al balón, no a sus palabras.', 'Ignore him, Ayew. Breathe. Play the ball, not his words.']],
      mini: 'voley',
      post: [['voz', 'Último punto del partido. El balón subió. Ayew saltó. Y en su cabeza sonaron todas las burlas de su infancia.', 'Last point of the match. The ball went up. Ayew jumped. And in his head rang every taunt of his childhood.'],
        ['voz', '¡¡BOOM!! El remate fue tan brutal que el matón cayó al suelo sin moverse.', 'BOOM! The spike was so brutal that the bully dropped to the floor and didn\'t move.'],
        ['ayew', '¿Qué… qué he hecho? ¡Despierta! ¡Despierta, por favor!', 'What… what have I done? Wake up! Please, wake up!'],
        ['mujer', 'Está en coma… ¡y han llamado a la policía! Si te encuentran, te llevarán preso.', 'He\'s in a coma… and they\'ve called the police! If they find you, they\'ll take you away.'],
        ['voz', 'El gimnasio se quedó en silencio. Todos le miraban como a un extraño.', 'The gym went silent. Everyone looked at him like a stranger.'],
        ['hombre', 'Ayew… espera. No te vayas así.', 'Ayew… wait. Don\'t leave like this.'],
        ['voz', 'Pero Ayew corrió y corrió hasta que la ciudad quedó atrás. Sin rumbo, con el miedo pegado a la espalda.', 'But Ayew ran and ran until the city was far behind him. Without direction, with fear clinging to his back.'],
        ['ayew', 'No quería hacerle daño… no quería.', 'I didn\'t want to hurt him… I didn\'t.']] },
    { ic: '⚔️', t: ['El hijo del rey', 'The king\'s son'], s: ['Puzles · Solo Paira', 'Puzzles · Paira only'],
      pre: [['voz', 'En lo más hondo del inframundo, donde el fuego nunca se apaga, el rey Báltor hablaba con su hijo.', 'Deep in the underworld, where the fire never dies, King Báltor spoke with his son.'],
        ['baltor', 'Paira, algún día yo ya no estaré. Tú serás el rey del inframundo.', 'Paira, one day I\'ll be gone. You will be king of the underworld.'],
        ['baltor', 'Para empezar, te regalo a este esqueletito: será tu compañero de juegos.', 'To begin with, I give you this little skeleton: it will be your playmate.'],
        ['esq', '¡Clac, clac! ¡A su servicio, alteza!', 'Clack, clack! At your service, your highness!'],
        ['paira', 'No lo quiero. Ni a él, ni a esta corona. No quiero nada que ver contigo, padre.', 'I don\'t want him. Nor this crown. I want nothing to do with you, Father.'],
        ['baltor', 'Cerbi guarda las puertas y Caros las barcas. De aquí no sale nadie sin mi permiso.', 'Cerbi guards the gates and Caros the boats. No one leaves here without my permission.'],
        ['paira', 'Entonces tendré que abrirme paso yo solo.', 'Then I\'ll have to make my way out on my own.'],
        ['baltor', '¿Cómo te atreves? ¡Guardias! ¡Que no salga de aquí!', 'How dare you? Guards! Don\'t let him leave!']],
      fight: { deck: ['paira'], name: 'La guardia del rey', puz: [
          { n: 2, es: 2, el: 13, seed: 9413, foes: [['caros',2,7],['caros',3,7],['cerbi',4,5]] },
          { n: 3, es: 2, el: 7, seed: 2430, foes: [['baltor',2,6],['cerbi',1,6],['cerbi',2,5],['cerbi',3,6],['cerbi',1,7],['cerbi',0,7],['cerbi',2,7]] },
          { n: 2, es: 2, el: 14, seed: 122, foes: [['baltor',2,7],['cerbi',2,4],['cerbi',0,7]] }] },
      post: [['paira', 'Me voy. Voy a subir al mundo de arriba… y a elegir mi propio camino.', 'I\'m leaving. I\'m going up to the world above… and I\'ll choose my own path.'],
        ['baltor', 'Allí arriba nadie te conoce. Nadie te querrá por quien eres.', 'Up there nobody knows you. Nobody will love you for who you are.'],
        ['paira', 'Eso ya lo veremos.', 'We\'ll see about that.'],
        ['baltor', '…Volverás. Todos vuelven.', '…You\'ll be back. They all come back.']] },
    { ic: '⚾', t: ['Una afición propia', 'A hobby of his own'], s: ['Minijuego: béisbol', 'Minigame: baseball'],
      pre: [['voz', 'Un día, vagando por un bosque, Paira se encontró con alguien que corría sin mirar atrás.', 'One day, wandering through a forest, Paira ran into someone who was running without looking back.'],
        ['ayew', 'Eh… ¿quién eres? ¿Me persigues?', 'Uh… who are you? Are you chasing me?'],
        ['paira', 'No. Yo también huyo, de mi padre. Y de un trono que no quiero.', 'No. I\'m running too, from my father. And from a throne I don\'t want.'],
        ['ayew', '¿Un trono? Pues yo huyo de algo peor: de lo que hice con mis propias manos.', 'A throne? I\'m running from something worse: from what I did with my own hands.'],
        ['voz', 'Junto a una hoguera se contaron sus historias. Ninguno juzgó al otro.', 'By a campfire they shared their stories. Neither judged the other.'],
        ['voz', 'Y Ayew decidió ayudar a Paira a encontrar algo que le gustara de verdad.', 'And Ayew decided to help Paira find something he truly enjoyed.'],
        ['ayew', 'Probemos deportes. ¿Fútbol? ¿Voleibol? ¿Qué tal… esto?', 'Let\'s try some sports. Football? Volleyball? How about… this?'],
        ['paira', '¿Un bate? Mi padre me enseñó a manejar uno desde pequeño… para los que se portaban mal. Tengo práctica.', 'A bat? My father taught me to swing one when I was little… for those who misbehaved. I\'ve had practice.'],
        ['ayew', 'Esta vez solo se golpea la pelota, ¿eh?', 'This time you only hit the ball, okay?']],
      mini: 'baseball',
      post: [['paira', '¡Esto me encanta! Es la primera vez que un bate sirve para algo bueno.', 'I love this! It\'s the first time a bat has been used for something good.'],
        ['ayew', '¡Has mandado la pelota más allá de los árboles!', 'You sent the ball past the trees!'],
        ['paira', 'Nadie me había aplaudido antes por dar un golpe.', 'Nobody ever cheered me for hitting something before.'],
        ['ayew', 'Pues ya tienes tu afición, Paira.', 'Then you\'ve found your hobby, Paira.']] },
    { ic: '👑', t: ['Mejores amigos', 'Best friends'], s: ['Minijuego: saber parar', 'Minigame: knowing when to stop'],
      pre: [['voz', 'Los dos se hicieron inseparables. Entrenaban de día y reían de noche.', 'The two became inseparable. They trained by day and laughed by night.'],
        ['voz', 'Pero Paira guardaba un miedo.', 'But Paira carried a fear.'],
        ['paira', 'Ayew, anoche soñé que llevaba la corona de mi padre… y me gustaba.', 'Ayew, last night I dreamed I was wearing my father\'s crown… and I liked it.'],
        ['ayew', 'Solo era un sueño.', 'It was only a dream.'],
        ['paira', 'Necesito saber algo. Pelea conmigo en serio. Si soy como él… prefiero saberlo ya.', 'I need to know something. Fight me for real. If I\'m like him… I\'d rather know now.'],
        ['ayew', 'No eres como él. Y yo sé lo que es tener miedo de uno mismo. Pero si necesitas demostrártelo… ¡adelante!', 'You\'re not like him. And I know what it\'s like to fear yourself. But if you need to prove it… go ahead!']],
      mini: 'frena',
      post: [['paira', 'Has caído… y he parado. Ni un golpe de más.', 'You fell… and I stopped. Not one blow too many.'],
        ['ayew', '¿Lo ves? Tú sabes parar. A mí todavía me cuesta creerme que yo también.', 'See? You know how to stop. I still find it hard to believe that I can too.'],
        ['paira', 'Pues lo aprenderemos juntos. Gracias, Ayew.', 'Then we\'ll learn it together. Thank you, Ayew.'],
        ['ayew', 'Para eso están los amigos.', 'That\'s what friends are for.'],
        ['voz', 'Desde ese día, Paira y Ayew fueron mejores amigos.', 'From that day on, Paira and Ayew were best friends.']] },
    { ic: '⚡', t: ['La fábrica abandonada', 'The abandoned factory'], s: ['Minijuego: corriente a la fábrica', 'Minigame: power up the factory'],
      pre: [['voz', 'Un día, persiguiendo una pelota perdida, Ayew y Paira dieron con una fábrica abandonada.', 'One day, chasing a lost ball, Ayew and Paira came across an abandoned factory.'],
        ['paira', 'Parece un buen sitio para investigar…', 'Looks like a good place to investigate…'],
        ['ayew', '¿Buen sitio? Hay cristales rotos, cadenas y un cartel de «no pasar».', 'Good place? There\'s broken glass, chains and a “keep out” sign.'],
        ['paira', 'En mi casa, eso es el recibidor.', 'Back home, that\'s the entrance hall.'],
        ['ayew', 'Es una fábrica de robots. Mira, queda uno solo, en una caja… «Proyecto Fireball».', 'It\'s a robot factory. Look, there\'s just one left, in a crate… “Project Fireball”.'],
        ['paira', 'Está apagado. Y la caja solo se abre con corriente. ¿Tú entiendes de cables?', 'It\'s switched off. And the crate only opens with power. Do you know anything about wiring?'],
        ['ayew', 'Una vez arreglé una tostadora. Bueno… la apagué. Con un extintor.', 'I fixed a toaster once. Well… I put it out. With a fire extinguisher.']],
      mini: 'cables',
      post: [['voz', 'Las luces se encendieron una tras otra. Las cintas se movieron, la caja se abrió… y el robot abrió los ojos.', 'The lights came on one after another. The belts moved, the crate opened… and so did the robot\'s eyes.'],
        ['istian', 'Sistema defectuoso… falta un disco… ¿Amenaza? No. Dos… niños.', 'System faulty… a disc is missing… Threat? No. Two… kids.'],
        ['paira', 'Oye, que yo soy príncipe.', 'Hey, I\'m a prince.'],
        ['istian', 'Memoria incompleta. No recuerdo mi nombre. No recuerdo… para qué fui creado.', 'Memory incomplete. I don\'t remember my name. I don\'t remember… what I was made for.'],
        ['ayew', 'En la caja pone «Intian». Ese puede ser tu nombre.', 'The crate says “Intian”. That can be your name.'],
        ['ayew', 'Y lo que te falta es un disco. ¡Busquemos uno de repuesto por toda la fábrica!', 'And what you\'re missing is a disc. Let\'s search the whole factory for a spare!']] },
    { ic: '🏀', t: ['El disco de repuesto', 'The spare disc'], s: ['Minijuego: baloncesto', 'Minigame: basketball'],
      pre: [['voz', 'Tras revolver almacenes y taquillas, encontraron un disco de repuesto. Pero era un disco de deporte… para jugar al baloncesto.', 'After searching storerooms and lockers, they found a spare disc. But it was a sports disc… for playing basketball.'],
        ['paira', '¿Seguro que sirve cualquiera?', 'Are you sure any disc will do?'],
        ['istian', 'Instalando disco… calibrando… Nueva función detectada: diversión.', 'Installing disc… calibrating… New function detected: fun.'],
        ['istian', 'Necesito practicar tiros para completar la instalación.', 'I need to practice shots to complete the installation.'],
        ['paira', '¡Eso está hecho! ¡A encestar!', 'We can do that! Let\'s shoot some hoops!'],
        ['ayew', 'Yo pongo el aro. Bueno… lo que queda de él.', 'I\'ll set up the hoop. Well… what\'s left of it.']],
      mini: 'basket',
      post: [['istian', 'Instalación completa. Gracias… amos.', 'Installation complete. Thank you… masters.'],
        ['ayew', '¿Amos? Nosotros no somos tus amos.', 'Masters? We\'re not your masters.'],
        ['istian', 'Error. Todo robot tiene amos.', 'Error. Every robot has masters.'],
        ['paira', 'Este no. Somos tus amigos.', 'Not this one. We\'re your friends.']] },
    { ic: '👑', t: ['Amigos, no amos', 'Friends, not masters'], s: ['Minijuego: ¿amo o amigo?', 'Minigame: master or friend?'],
      pre: [['voz', 'Intian pasó la noche entera mirando el aro, sin moverse.', 'Intian spent the whole night staring at the hoop, motionless.'],
        ['istian', 'Error de protocolo. Un robot sin dueño es un robot sin propósito. Necesito un propósito.', 'Protocol error. A robot without an owner is a robot without a purpose. I need a purpose.'],
        ['ayew', 'Tu propósito es el que tú elijas, Intian.', 'Your purpose is whatever you choose, Intian.'],
        ['paira', 'A mí quisieron elegírmelo. Créeme, es mucho mejor así.', 'Someone tried to choose mine for me. Trust me, it\'s much better this way.'],
        ['istian', '«Elegir» no figura en mi manual. Conflicto de datos… Sobrecarga…', '“Choose” is not in my manual. Data conflict… Overload…'],
        ['istian', 'Activando «Proyecto Fireball». ¡Prueben que no me equivoco!', 'Activating “Project Fireball”. Prove to me I\'m not wrong!']],
      mini: 'datos',
      post: [['istian', 'Datos actualizados: amigos ≠ amos. Me gusta el nuevo concepto.', 'Data updated: friends ≠ masters. I like the new concept.'],
        ['istian', 'Elijo propósito: encestar. Y cuidar de vosotros.', 'Purpose chosen: scoring hoops. And looking after you.'],
        ['ayew', 'Trato hecho. Pero en mi equipo se reparten los remates.', 'Deal. But on my team we share the spikes.'],
        ['paira', '¡Bienvenido al equipo, Intian!', 'Welcome to the team, Intian!']] },
    { ic: '💀', t: ['El ejército del rey', 'The king\'s army'], s: ['Defensa · Los tres juntos', 'Defense · All three together'],
      pre: [['voz', 'Una tarde, Intian, Ayew y Paira jugaban al baloncesto en el patio de la fábrica.', 'One afternoon, Intian, Ayew and Paira were playing basketball in the factory yard.'],
        ['voz', 'De pronto el suelo tembló y el cielo se tiñó de rojo.', 'Suddenly the ground shook and the sky turned red.'],
        ['istian', 'Alerta. Se detecta un gran número de siluetas esqueléticas aproximándose.', 'Alert. A large number of skeletal silhouettes detected approaching.'],
        ['paira', '…Mi padre. Báltor ha enviado a su ejército para llevarme de vuelta.', '…My father. Báltor sent his army to bring me back.'],
        ['paira', 'Marchaos. Es a mí a quien buscan.', 'Go. It\'s me they want.'],
        ['ayew', 'La última vez que tuve miedo, salí corriendo. Hoy no. Tendrán que pasar por nosotros.', 'Last time I was afraid, I ran. Not today. They\'ll have to go through us.'],
        ['istian', 'Probabilidad de victoria: baja. Probabilidad de abandonarte: cero.', 'Probability of victory: low. Probability of abandoning you: zero.'],
        ['esq', '¡Clac, clac, clac! ¡Por el rey!', 'Clack, clack, clack! For the king!']],
      waves: 1, dk: 2.05,
      post: [['voz', 'El último esqueleto cayó y, entre el humo, apareció el propio rey.', 'The last skeleton fell and, through the smoke, the king himself appeared.'],
        ['baltor', 'He visto cómo te defienden. A mí nadie me ha defendido así sin que yo se lo ordenara.', 'I saw how they defend you. No one has ever defended me like that without being ordered to.'],
        ['paira', 'No voy a volver para reinar, padre. Pero… puedes venir a vernos jugar.', 'I\'m not coming back to rule, Father. But… you can come and watch us play.'],
        ['baltor', '…Así que mi hijo ha encontrado una familia. Quizá no sea tan mal destino.', '…So my son has found a family. Perhaps that\'s not such a bad fate.'],
        ['paira', '¿Padre…?', 'Father…?'],
        ['voz', 'Los esqueletos regresaron a las sombras. Y los tres amigos volvieron al baloncesto, sin saber que su historia no había hecho más que empezar.', 'The skeletons returned to the shadows. And the three friends went back to basketball, not knowing their story had only just begun.']] },
  ];
  // fondos de «Los del Último Minuto» (imagen del usuario, recortada en 5): [antes, después] de cada nivel; { línea: fondo }
  [[{ 0: 'patiofab' }, { 0: 'patiofab', 4: 'gimnasio' }], [{ 0: 'gimnasio' }, { 0: 'gimnasio' }], [{ 0: 'gimnasio' }, { 0: 'gimnasio', 6: 'patiofab' }], [{ 0: 'trono' }, { 0: 'trono' }], [{ 0: 'bosque' }, { 0: 'bosque' }],
    [{ 0: 'bosque' }, { 0: 'bosque' }], [{ 0: 'fabrica' }, { 0: 'fabrica' }], [{ 0: 'fabrica' }, { 0: 'fabrica' }], [{ 0: 'fabrica' }, { 0: 'fabrica' }], [{ 0: 'patiofab' }, { 0: 'patiofab' }]]
    .forEach((m, i) => ['pre', 'post'].forEach((k, j) => { LEVELS[i][k] = LEVELS[i][k].flatMap((l, n) => (m[j][n] ? [['#', m[j][n]], l] : [l])); }));
  const STORIES = [{ name: 'Los del Último Minuto', team: ['paira', 'ayew', 'istian'], levels: LEVELS }, ...(window.__historias || [])];
  const storyOf = i => STORIES.find(h => idxOf(h.name) === i);
  ST = STORIES[0];

  /* ------------------------------------------------------------------ minijuego de Barny: memorizar el mapa */
  const MAPAS = [[3, 2, 9], [4, 4, 3], [4, 5, 2], [5, 6, 2], [5, 7, 1]];   // [lado, cristales, cuántos cambian de sitio en las opciones falsas]
  function mapaRonda(k) {   // casillas buenas y 3 opciones distintas
    const [n, q, dif] = MAPAS[k], N = n * n, mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, all = [...Array(N).keys()], ok = mix(all).slice(0, q), key = a => [...a].sort((x, y) => x - y).join();
    const opts = [ok], seen = new Set([key(ok)]); while (opts.length < 3) { const d = Math.min(dif, q), keep = mix(ok).slice(0, q - d), free = mix(all.filter(c => !ok.includes(c))).slice(0, d), o = [...keep, ...free]; if (!seen.has(key(o))) { seen.add(key(o)); opts.push(o); } }
    return { n, ok, opts: mix(opts), good: a => key(a) === key(ok) };
  }
  function playMapa() {
    return new Promise(done => {
      const el = miniShell(T('🗺️ El mapa', '🗺️ The map'), ''), col = el.querySelector('.stcol'), hint = col.querySelector('.stmhint');
      col.insertAdjacentHTML('afterbegin', `<div class="stbg" style="background-image:url(${FONDO('dmapa')})"></div>`);
      col.insertAdjacentHTML('beforeend', '<div class="mpbox"><b class="mpn"></b><div class="mpgrid"></div><div class="mpbar"><i></i></div><div class="mpopts"></div></div><div class="stmsg"></div>');
      const grid = (n, cells) => `<div class="mpg" style="--n:${n}">${Array.from({ length: n * n }, (_, i) => `<i>${cells.includes(i) ? `<img src="${IMG('gema')}" alt="">` : ''}</i>`).join('')}</div>`;
      const box = col.querySelector('.mpbox'), G1 = box.querySelector('.mpgrid'), bar = box.querySelector('.mpbar'), O = box.querySelector('.mpopts'), msg = col.querySelector('.stmsg'), say = t => { msg.textContent = t; };
      let k = 0, fails = 0, dead = false; const tm = (f, ms) => setTimeout(() => { if (!dead) f(); }, ms), close = r => { dead = true; el.remove(); done(r); };
      el.querySelector('.xq').onclick = () => close('exit');
      const round = () => {
        const r = mapaRonda(k); el.ronda = r; say(''); O.innerHTML = ''; box.querySelector('.mpn').textContent = T(`Sala ${k + 1} de 5`, `Chamber ${k + 1} of 5`); hint.textContent = T('¡Fíjate bien dónde están los cristales!', 'Look closely at where the crystals are!');
        G1.innerHTML = grid(r.n, []); bar.className = 'mpbar';
        tm(() => { G1.innerHTML = grid(r.n, r.ok); S().sfx.place && S().sfx.place(); void bar.offsetWidth; bar.className = 'mpbar run'; }, 800);
        tm(() => {
          G1.innerHTML = grid(r.n, []).replace('mpg', 'mpg off'); bar.className = 'mpbar'; hint.textContent = T('¿Cuál era?', 'Which one was it?');
          O.innerHTML = r.opts.map((o, i) => `<button data-i="${i}">${grid(r.n, o)}<b>${'ABC'[i]}</b></button>`).join('');
          O.querySelectorAll('button').forEach(b => b.onclick = () => {
            const good = r.good(r.opts[+b.dataset.i]); O.querySelectorAll('button').forEach((x, i) => { x.disabled = true; x.classList.add(r.good(r.opts[i]) ? 'ok' : x === b ? 'ko' : 'no'); }); G1.innerHTML = grid(r.n, r.ok); S().sfx[good ? 'win' : 'no']();
            if (good) { k++; if (k >= MAPAS.length) { say(T('¡Mapa completo! 🏆', 'Map complete! 🏆')); return tm(() => close('win'), 1600); } say(T('¡Eso es!', 'That\'s it!')); return tm(round, 1100); }
            fails++; say(T('Ese no era…\nEl mapa se ha estropeado:\nempezáis de nuevo', 'That wasn\'t it…\nThe map is ruined:\nstart over')); tm(() => { k = 0; round(); }, 2400);
          });
        }, 2800);
      };
      round();
    });
  }
  const M3 = {   // minijuegos 3D: [archivo, título, ayuda]
    frena: ['historia3d_jefes', ['🥊 Saber parar', '🥊 Knowing when to stop'], ['Toca el lado donde salga la diana. Si Ayew dice PARA, ¡no toques nada!', 'Tap the side where the target appears. If Ayew says STOP, don\'t touch anything!']],
    datos: ['historia3d_jefes', ['💾 ¿Amo o amigo?', '💾 Master or friend?'], ['Lee la tarjeta y desliza: a la izquierda si es de un amo, a la derecha si es de un amigo', 'Read the card and swipe: left if it sounds like a master, right if it sounds like a friend']],
    sopa: ['historia3d_jefes', ['🍲 La sopa de la paz', '🍲 The peace soup'], ['Arrastra el dedo para llevar la sopa. Si corres mucho se derrama; ¡y apártate de las sombras rojas!', 'Drag to carry the soup. Run too fast and it spills; and keep off the red shadows!']],
    eco: ['historia3d_jefes', ['🦇 A oscuras', '🦇 In the dark'], ['Toca para gritar: el eco ilumina la cueva un momento. Arrastra para andar y no choques con los murciélagos', 'Tap to shout: the echo lights up the cave for a moment. Drag to walk and don\'t bump into the bats']],
    rebota: ['historia3d_jefes', ['⭐ La estrella que vuelve', '⭐ The star comes back'], ['Arrastra a los lados para devolver las estrellas de Yuki. Si le das con el borde, salen más torcidas', 'Drag sideways to send Yuki\'s stars back. Hit them off-centre for sharper angles']],
    desobedece: ['historia3d_jefes', ['🙅 Llevar la contraria', '🙅 Do the opposite'], ['Rojo, manda el jefe: desliza al lado CONTRARIO. Azul, tus amigos: hazles caso', 'Red, the chief\'s orders: swipe the OPPOSITE way. Blue, your friends: do as they say']],
    parejas: ['historia3d_jefes', ['🃏 Parejas con truco', '🃏 Tricky pairs'], ['Toca dos cartas para encontrar parejas. Cada tres fallos, Carl tira el dado y cambia dos cartas de sitio', 'Tap two cards to find pairs. Every three misses, Carl rolls the die and swaps two cards']],
    cuatro: ['historia3d_jefes2', ['🔴 Cuatro en raya', '🔴 Four in a row'], ['Toca una columna para soltar tu ficha. Gana quien junte cuatro en línea, también en diagonal', 'Tap a column to drop your chip. Four in a line wins, diagonals too']],
    platos: ['historia3d_jefes2', ['🍽️ Cuarenta platos', '🍽️ Forty plates'], ['Toca un grupo de platos del mismo color para romperlos. Tienes pocos toques: busca grupos grandes', 'Tap a group of plates of the same colour to smash them. You only get a few taps: look for big groups']],
    fogones: ['historia3d_jefes2', ['🔥 Fogón contra fogón', '🔥 Stove against stove'], ['Toca cada olla cuando la marca pase por lo verde. Justo en el centro vale doble', 'Tap each pot when the mark is in the green. Dead centre counts double']],
    desenfunda: ['historia3d_jefes2', ['⚔️ El duelo', '⚔️ The duel'], ['No toques hasta que ponga ¡YA! Después, toca las dianas en orden antes de que Jess dispare', 'Don\'t touch until it says GO! Then tap the targets in order before Jess fires']],
    apagafuego: ['historia3d_jefes2', ['💧 Fuego frío', '💧 Cold fire'], ['Toca las llamas azules para apagarlas. Aguanta hasta que a Artur se le pase la furia', 'Tap the blue flames to put them out. Hold on until Artur calms down']],
    equilibrio: ['historia3d_jefes2', ['🎪 El gran equilibrio', '🎪 The great balancing act'], ['Arrastra a los lados para mover la bola y que Clomny no se caiga. ¡Cada vez lleva más cosas encima!', 'Drag sideways to move the ball and keep Clomny up. The pile on top keeps growing!']],
    rebote: ['historia3d_circuito', ['👁️ El rayo que rebota', '👁️ The bouncing beam'], ['Arrastra para apuntar y suelta para disparar. El rayo rebota en los espejos: dales a todos con los rayos que tienes', 'Drag to aim and let go to fire. The beam bounces off mirrors: hit everyone with the shots you have']],
    sombreros: ['historia3d_circuito', ['🎩 Tres sombreros', '🎩 Three hats'], ['Fíjate en qué sombrero se esconde la bolita y no lo pierdas de vista. Toca el que creas. ¡Cuidado con los que se cruzan por detrás!', 'Watch which hat hides the ball and don\'t lose it. Tap the one you think. Mind the ones that swap behind!']],
    almas: ['historia3d_circuito', ['👻 Trescientas almas', '👻 Three hundred souls'], ['Arrastra el dedo para mover a Ogul. Mete las almas en la red y llévalas al círculo. Si Caros te alcanza, suelta las que lleves', 'Drag to move Ogul. Net the souls and take them to the circle. If Caros reaches you, you drop the ones you\'re carrying']],
    circuito: ['historia3d_circuito', ['🏁 La última carrera', '🏁 The last race'], ['Mantén pulsado para acelerar y suelta antes de las curvas: si entras muy rápido, te sales. ¡Llega el primero!', 'Hold to accelerate and let go before the corners: too fast and you fly off. Finish first!']],
    sombras: ['historia3d_circuito', ['🔦 Sombras en la pared', '🔦 Shadows on the wall'], ['Arrastra para girar los trastos hasta que su sombra encaje con el dibujo de la pared', 'Drag to turn the pile of junk until its shadow matches the drawing on the wall']],
    enredo: ['historia3d_circuito', ['🪡 El enredo', '🪡 The tangle'], ['Arrastra a cada uno a otro sitio hasta que ningún hilo se cruce con otro. Los hilos rojos aún están enredados', 'Drag everyone around until no string crosses another. Red strings are still tangled']],
    apaga: ['historia3d_circuito', ['🔴 Apaga el ojo rojo', '🔴 Put out the red eye'], ['Cada botón cambia también a sus vecinos. Apágalos todos antes de que el ojo se cargue', 'Each button also flips its neighbours. Switch them all off before the eye charges up']],
    bolanieve: ['historia3d_manada', ['⚪ La bola que crece', '⚪ The growing snowball'], ['Arrastra el dedo para rodar la bola por nieve limpia: crece. Derriba los muñecos de aro verde; con los rojos aún se rompe. ¡Cuidado con las rocas!', 'Drag to roll the ball over fresh snow: it grows. Knock down dummies with green rings; red ones still break it. Mind the rocks!']],
    hielofino: ['historia3d_manada', ['🧊 Hielo fino', '🧊 Thin ice'], ['Desliza el dedo por la calle para helarla: los del círculo rojo resbalan (los grandes, a la segunda). Los verdes son clientes: toca un hielo para derretirlo', 'Swipe across the street to freeze it: red circles slip (big ones need two). Green ones are customers: tap ice to melt it']],
    saltos: ['historia3d_manada', ['🦖 Hacia la luz', '🦖 Towards the light'], ['Mantén pulsado para coger impulso y suelta para saltar a la siguiente roca. ¡No te pares mucho, que se hunden!', 'Hold to build up and let go to jump to the next rock. Don\'t wait too long: they sink!']],
    casita: ['historia3d_manada', ['🏠 La casa perfecta', '🏠 The perfect house'], ['Arrastra el dedo para mover a Rexy. Recoge hasta 3 cosas y llévalas al círculo antes de que anochezca. ¡Que no vea las mariposas!', 'Drag to move Rexy. Pick up to 3 things and take them to the circle before nightfall. Don\'t let her see the butterflies!']],
    piruetas: ['historia3d_manada', ['🌊 El espectáculo de Lodon', '🌊 Lodon\'s show'], ['Dibuja con el dedo el salto de Lodon: que pase por todas las estrellas y por ningún cohete. Llena los aplausos', 'Draw Lodon\'s jump with your finger: through every star and no rockets. Fill up the applause']],
    atasco: ['historia3d_manada', ['🔓 La pecera no cabe', '🔓 Fishbowl jam'], ['Arrastra carros, bancos y cajas para abrir camino a Lodon hasta la puerta de arriba. Mordisquín puede comerse una caja en cada zona', 'Slide carts, benches and crates to clear Lodon\'s way to the top gate. Chompy can eat one crate per area']],
    equipo: ['historia3d_manada', ['🎯 A cada uno, el suyo', '🎯 To each their own'], ['Arrastra a los tres amigos para cambiarlos de camino: el copo es de Mory, el hueso de Rix y la aleta de Lodon', 'Drag the three friends to swap lanes: snowflake is Mory\'s, bone is Rix\'s and fin is Lodon\'s']],
    tunel: ['historia3d', ['🌀 El descenso', '🌀 The descent'], ['Arrastra hacia los lados para esquivar. La máquina aguanta 3 golpes', 'Drag sideways to dodge. The machine can take 3 hits']],
    campo: ['historia3d', ['🎒 Sin que te vea', '🎒 Don\'t get caught'], ['Arrastra las cosas hasta el agua. Si Batisko se gira y estás arrastrando algo, te pilla. ¡Lo que pesa va más lento!', 'Drag things into the water. If Batisko turns around while you\'re dragging something, you\'re caught. Heavy things move slower!']],
    dianas: ['historia3d_nieves', ['🎯 Bolas de nieve', '🎯 Snowballs'], ['Toca los pingüinos con diana. El de la corona vale 3. ¡A las crías, no!', 'Tap the target penguins before they hide. The one with the crown is worth 3. Don\'t hit the chicks!']],
    copas: ['historia3d_nieves', ['🥷 La huida', '🥷 The escape'], ['Toca la pantalla para saltar de rama en rama y esquivar los nunchakus', 'Tap the screen to jump from branch to branch and dodge the nunchaku']],
    trampas: ['historia3d_nieves', ['❄️ El valle de las trampas', '❄️ The valley of traps'], ['Toca para avanzar un paso. Desliza el dedo para ir a los lados o hacia atrás', 'Tap to take a step. Swipe to move sideways or back']],
    ajedrez: ['historia3d_casino', ['♟️ La final', '♟️ The final'], ['Toca una ficha blanca y luego una casilla marcada. Gana dando jaque mate… o dejándole sin piezas', 'Tap a white piece, then a marked square. Win by checkmate… or by leaving him without pieces']],
    ruleta: ['historia3d_casino', ['🎡 La banca gana', '🎡 The house wins'], ['Suelta la bola cuando pase por la flecha una casilla SIN fichas', 'Drop the ball when a tile with NO chips passes the arrow']],
    control: ['historia3d_casino', ['🪪 Carné, por favor', '🪪 ID, please'], [`Hoy es ${new Date().getFullYear()}. ¿Es la persona del carné? Mira la cara, el pelo y la fecha`, `It's ${new Date().getFullYear()}. Is it the person on the card? Check the face, the hair and the date`]],
    apagon: ['historia3d_casino', ['🔦 Se ha ido la luz', '🔦 Lights out'], ['Arrastra la linterna y alumbra a los ladrones antes de que lleguen al tesoro', 'Drag the flashlight and shine it on the thieves before they reach the treasure']],
    cartas: ['historia3d_casino', ['🃏 Veintiuna', '🃏 Twenty-one'], ['Acércate a 21 sin pasarte. La carta de la manga cambia tu última carta… ¡úsala solo cuando el crupier no mire!', 'Get close to 21 without going over. The sleeve card swaps your last card… use it only when the dealer isn\'t looking!']],
    luz: ['historia3d_trios', ['💎 La luz de los cristales', '💎 Crystal light'], ['Toca los cristales para girarlos y llevar la luz hasta todas las geodas', 'Tap the crystals to turn them and guide the light to every geode']],
    vuelos: ['historia3d_trios', ['🦇 Cada uno a su nido', '🦇 Everyone to their nest'], ['Arrastra desde cada murciélago hasta el nido de su color. ¡Los vuelos no se pueden cruzar!', 'Drag from each bat to the nest of its colour. Flights can\'t cross!']],
    hielo: ['historia3d_trios', ['🧊 Hielo resbaladizo', '🧊 Slippery ice'], ['Desliza el dedo: Glacius resbala hasta chocar. Recoge a todas las crías y llega al iglú sin caer en las grietas', 'Swipe: Glacius slides until he hits something. Pick up every chick and reach the igloo without falling into a crevasse']],
    canones: ['historia3d_trios', ['💥 A cañonazos', '💥 Cannon fire'], ['Arrastra a los lados: Cryo dispara solo. Esquiva las bolas de nieve y sal de las franjas rojas', 'Drag sideways: Cryo fires on his own. Dodge the snowballs and leave the red strips']],
    voley: ['historia3d_trios', ['🏐 El partido', '🏐 The match'], ['Toca el campo para ir al círculo del balón y pulsa REMATE cuando se ponga verde: ¡así se hacen los puntos! Si solo la devuelves, el matón casi siempre llega', 'Tap the court to reach the ball\'s circle and hit SPIKE when it turns green: that\'s how you score! If you just return it, the bully almost always gets there']],
    cables: ['historia3d_trios', ['⚡ Corriente a la fábrica', '⚡ Power up the factory'], ['Toca las piezas para girarlas y lleva la corriente de la pila a todas las bombillas', 'Tap the tiles to turn them and bring power from the battery to every bulb']],
    cocina: ['historia3d_fogon', ['🍔 La primera comanda', '🍔 The first order'], ['Toca los ingredientes en el orden del pedido, de abajo arriba, acaba con el pan de arriba y luego toca al cliente para servirle', 'Tap the ingredients in the order shown, from bottom to top, finish with the top bun, then tap the customer to serve them']],
    cortar: ['historia3d_fogon', ['🔪 Ocho cuchillos', '🔪 Eight knives'], ['Desliza el dedo para cortar las verduras en el aire. ¡No cortes las botas!', 'Swipe to slice the vegetables in mid-air. Don\'t slice the boots!']],
    facturas: ['historia3d_fogon', ['🧾 Pagar justo', '🧾 Exact change'], ['Suma JUSTO lo que pide la factura. Toca otra vez una moneda para quitarla', 'Add up EXACTLY what the bill asks for. Tap a coin again to take it back']],
    camarero: ['historia3d_fogon', ['🍽️ A servir mesas', '🍽️ Waiting tables'], ['Toca un plato de la barra para cogerlo y luego la mesa que lo ha pedido. Recoge los platos sucios y llévalos al fregadero', 'Tap a dish on the bar to pick it up, then the table that ordered it. Collect dirty plates and take them to the sink']],
    olla: ['historia3d_fogon', ['🍲 El cocinero de la olla', '🍲 The cook in the pot'], ['Mantén pulsado para cocinar mientras Peipo está de espaldas. ¡Suelta si se gira!', 'Hold to cook while Peipo has his back turned. Let go if he turns around!']],
    manzanas: ['historia3d_descanso', ['🍎 Un amigo en el bosque', '🍎 A friend in the forest'], ['Toca el arbusto donde se asome el ciervo para lanzarle una manzana. ¡A los furtivos, no!', 'Tap the bush where the deer peeks out to throw it an apple. Not the poachers!']],
    galope: ['historia3d_descanso', ['🦌 Al galope', '🦌 At a gallop'], ['Desliza a los lados para cambiar de carril y hacia arriba (o toca) para saltar los troncos', 'Swipe sideways to change lanes and swipe up (or tap) to jump over logs']],
    runas: ['historia3d_descanso', ['🔮 El conjuro', '🔮 The spell'], ['Mira qué runas se encienden y tócalas después en el mismo orden', 'Watch which runes light up, then tap them in the same order']],
    rayas: ['historia3d_circo', ['🎨 De gato a tigre', '🎨 From cat to tiger'], ['Pinta las rayas con el dedo y gira a Micho para llegar a todas. Si avisa de que tiene cosquillas, ¡no le toques!', 'Paint the stripes with your finger and turn Micho to reach them all. When he gets ticklish, hands off!']],
    aros: ['historia3d_circo', ['🔥 Por el aro', '🔥 Through the hoop'], ['Toca para restallar el látigo y que Micho salte por el aro. Si el aro está alto, toca otra vez en el aire', 'Tap to crack the whip so Micho jumps through the hoop. If the hoop is high, tap again in mid-air']],
    malabares: ['historia3d_circo', ['🤹 Que no se caiga nada', '🤹 Don\'t drop a thing'], ['Arrastra a Clomny y ponla debajo de cada cosa: el círculo del suelo te dice dónde va a caer', 'Drag Clomny under each object: the circle on the floor shows where it will land']],
    dardos: ['historia3d_circo', ['🔪 Noche de cuchillos', '🔪 Knife night'], ['La mira no se está quieta: toca cuando pase por el centro. Tienes 3 cuchillos por ronda', 'The aim never stays still: tap when it crosses the center. You get 3 knives per round']],
    rueda: ['historia3d_circo', ['🔪 La rueda de la valiente', '🔪 The wheel of the brave'], ['Toca para lanzar al círculo amarillo cuando pase un globo. ¡Ni a la cabeza ni a los pies de Clomny!', 'Tap to throw at the yellow circle when a balloon passes by. Never near Clomny\'s head or feet!']],
    entreno: ['historia3d_celestiales', ['🛡️ El entrenamiento', '🛡️ Training day'], ['Desliza a los lados para cambiar de carril y embiste los maniquíes. ¡Los jarrones y las rocas, no! Las vallas se saltan deslizando hacia arriba o tocando', 'Swipe sideways to change lanes and ram the dummies. Not the vases or the rocks! Swipe up or tap to jump over barriers']],
    huida: ['historia3d_celestiales', ['🪽 La huida', '🪽 The escape'], ['Mantén pulsado para subir y suelta para bajar. Pasa entre las torres y esquiva las redes: el círculo rojo te avisa', 'Hold to rise and let go to drop. Fly between the towers and dodge the nets: the red circle warns you']],
    nido: ['historia3d_celestiales', ['🥚 Ladrones de huevos', '🥚 Egg thieves'], ['Toca a los monstruos para que mamá dragona les dispare antes de que cojan un huevo. ¡Si se llevan uno, dale antes de que salga! Los rojos aguantan dos golpes', 'Tap the monsters so mother dragon shoots them before they grab an egg. If one gets away with an egg, hit it before it leaves! Red ones take two hits']],
    nana: ['historia3d_celestiales', ['🎵 Una nana para el huevo', '🎵 A lullaby for the egg'], ['Toca cada cuerda justo cuando la nota llegue a su aro. Si aciertas, el huevo entra en calor', 'Tap each string just as the note reaches its ring. Every hit warms up the egg']],
    escondite: ['historia3d_celestiales', ['🙈 Un, dos, tres…', '🙈 One, two, three…'], ['Mantén pulsado para avanzar mientras Egis cuenta de espaldas. Antes de que se gire, para en un círculo verde, detrás de algo. ¡Si estás al descubierto, te ve!', 'Hold to move while Egis counts with his back turned. Before he turns around, stop on a green circle, behind something. If you\'re out in the open, he\'ll see you!']],
    escudos: ['historia3d_celestiales', ['⭐ La muralla de luz', '⭐ The wall of light'], ['Arrastra alrededor para que Egis gire y pare lo que tiran. Las estrellas rosas son regalos: ¡déjalas pasar!', 'Drag around so Egis turns and blocks what they throw. Pink stars are gifts: let them through!']],
    balsa: ['historia3d_condenados', ['🛶 La barca que vuelca', '🛶 The tipping boat'], ['Toca un asiento para sentar al alma. Cuanto más pesa y más lejos del centro, más se inclina la barca', 'Tap a seat to seat the soul. The heavier it is and the farther from the middle, the more the boat tips']],
    coronas: ['historia3d_condenados', ['👑 La torre de coronas', '👑 The crown tower'], ['Toca para soltar la corona justo encima de la torre. Con cuatro perfectas seguidas recuperas una vida', 'Tap to drop the crown right on top of the tower. Four perfect drops in a row give you back a life']],
    correa: ['historia3d_condenados', ['🐾 El primer paseo', '🐾 The first walk'], ['Mantén pulsado para tirar de la correa y suelta para aflojar. Que la marca blanca siga en lo verde', 'Hold to pull the leash and release to loosen it. Keep the white mark in the green']],
    fuga: ['historia3d_condenados', ['🤫 La salida a escondidas', '🤫 The secret way out'], ['Dibuja con el dedo el camino hasta la puerta. Que no te alumbren los guardias: las rocas te tapan. Toca para pararte', 'Draw the path to the door with your finger. Stay out of the guards\' light: rocks hide you. Tap to stop']],
    pulso: ['historia3d_condenados', ['🌋 Fuego contra fuego', '🌋 Fire against fire'], ['Toca muy rápido para empujar el fuego. Cuando venga la llamarada, mantén pulsado para aguantar', 'Tap fast to push the fire. When the big blast comes, hold to resist']],
    tresbocas: ['historia3d_condenados', ['🍖 Tres bocas y una barriga', '🍖 Three mouths, one belly'], ['Toca la cabeza que quiera lo que tienes en el plato. Si nadie lo quiere, toca el cuenco para guardarlo', 'Tap the head that wants what\'s on your plate. If nobody wants it, tap the bowl to save it']],
    pelea: ['historia3d_elementales', ['🌪️ Pelea de hermanos', '🌪️ Sibling fight'], ['La tierra apaga el fuego, el fuego se come el aire y el aire se lleva la tierra. Toca el que le gane al que llega', 'Earth puts out fire, fire eats up air and air blows earth away. Tap the one that beats what\'s coming']],
    soplo: ['historia3d_elementales', ['🌬️ Que no se rompa', '🌬️ Don\'t let it break'], ['Mantén pulsado para soplar: el huevo se aparta de tu dedo. Bájalo sin que se dé contra nada', 'Hold to blow: the egg drifts away from your finger. Bring it down without hitting anything']],
    cosquillas: ['historia3d_elementales', ['🤧 Cosquillas', '🤧 Tickles'], ['Mantén pulsado para hacerle cosquillas a Nimbo. ¡Suelta antes de que Serafo se dé la vuelta!', 'Hold to tickle Nimbo. Let go before Serafo turns around!']],
    raiz: ['historia3d_elementales', ['🌿 Por debajo', '🌿 Underneath'], ['Arrastra a los lados para llevar la raíz. Esquiva las piedras y los topos, y bebe agua para crecer', 'Drag sideways to steer the root. Dodge rocks and moles, and drink water to keep growing']],
    hoguera: ['historia3d_elementales', ['🪵 A fuego lento', '🪵 Low heat'], ['Toca para avivar la hoguera. Mantén la llama en lo verde: si sube mucho los despiertas, si baja se apaga', 'Tap to stoke the fire. Keep the flame in the green: too high wakes them up, too low and it goes out']],
    escapa: ['historia3d_juguetes', ['🔑 Escapar de la casa', '🔑 Escape the house'], ['Toca las cosas para buscar la llave. Cuando se acabe el tiempo, Leo se asoma: TODO tiene que estar como al principio', 'Tap things to look for the key. When time runs out, Leo peeks in: EVERYTHING must be just as it was']],
    bu: ['historia3d_juguetes', ['🐈 ¡Bu!', '🐈 Boo!'], ['Toca a los gatos solo cuando se agachan con los ojos ROJOS. Si están amarillos, es un amago', 'Tap the cats only when they crouch with RED eyes. If they\'re yellow, it\'s a fake-out']],
    mirilla: ['historia3d_juguetes', ['🎯 El francotirador', '🎯 The sniper'], ['Arrastra para apuntar y suelta para disparar. Dales antes de que se les ponga la luz roja del todo', 'Drag to aim and let go to fire. Get them before their red light fills up']],
    hogar: ['historia3d_juguetes', ['🏠 ¿Dónde vive Martín?', '🏠 Where does Martín live?'], ['Lee los recuerdos y toca la única casa que los cumple todos. Si se te olvida uno, tócalo', 'Read the memories and tap the only house that fits them all. If you forget one, tap it']],
    abrazo: ['historia3d_juguetes', ['🧸 Abrazos a medida', '🧸 Custom-fit hugs'], ['Mantén pulsado para abrazar y suelta en lo verde. Ni flojo ni fuerte: cada niño es distinto', 'Hold to hug and let go in the green. Not too soft, not too tight: every child is different']],
    caseta: ['historia3d_juguetes', ['🎪 La caseta de tiro', '🎪 The shooting stall'], ['Arrastra a los lados para que no te den las flechas y coge los boletos', 'Drag sideways to dodge the arrows and grab the tickets']],
    costura: ['historia3d_juguetes', ['🧵 Remiendos', '🧵 Patches'], ['Lleva la aguja por los puntitos, sin salirte. Espera a que se aparten los alfileres', 'Guide the needle along the dots without straying. Wait for the pins to move aside']],
    trespuertas: ['historia3d_guardianes', ['🚪 Tres puertas, un guardián', '🚪 Three doors, one guard'], ['Toca una puerta y Crowan irá corriendo a darles. Los del círculo verde tienen permiso: déjalos pasar. ¡Y si se duerme, toca para despertarle!', 'Tap a door and Crowan runs over to hit them. Green circles have permission: let them through. If he dozes off, tap to wake him!']],
    duelo: ['historia3d_guardianes', ['🛡️ La entrevista', '🛡️ The interview'], ['Amarillo: mantén pulsado para cubrirte. Rojo: desliza al lado contrario. Azul: es un amago, no hagas nada. Cuando se canse, ¡toca muy rápido!', 'Yellow: hold to block. Red: swipe to the other side. Blue: it\'s a feint, do nothing. When he gets tired, tap fast!']],
    cargamento: ['historia3d_guardianes', ['🎰 El cargamento', '🎰 The cargo'], ['Desliza para girar en las esquinas. Recoge todos los sacos y sube al almacén. El dado de Carl para los coches un rato', 'Swipe to turn at corners. Pick up every sack, then head up to the warehouse. Carl\'s dice freezes the cars for a while']],
    pomos: ['historia3d_guardianes', ['🍎 A manzanazo limpio', '🍎 Apple barrage'], ['Arrastra hacia atrás para apuntar y suelta. Dales a los del círculo rojo antes de que tiren. ¡A los vecinos, no!', 'Drag back to aim, then let go. Hit the red circles before they throw. Not the neighbours!']],
    espejo: ['historia3d_guardianes', ['💞 Al revés', '💞 Mirror walk'], ['Rogue va hacia donde deslizas y Pomona al revés a los lados. Júntalos en la misma losa sin caer al agua', 'Rogue goes where you swipe and Pomona mirrors him sideways. Bring them to the same tile without falling in the water']],
    carga: ['historia3d_guardianes', ['📦 Que quepa todo', '📦 Make it all fit'], ['Arrastra cada encargo a la carreta y no dejes ningún hueco antes de que se haga de noche', 'Drag every order onto the cart and leave no gaps before night falls']],
    barca: ['historia3d_descanso', ['🛶 El río de las almas', '🛶 The river of souls'], ['Toca a la izquierda o a la derecha justo cuando el alma llegue al aro. ¡Las calaveras rojas, no!', 'Tap left or right just as the soul reaches the ring. Not the red skulls!']],
  };
  const mini3d = n => async () => {
    const [f, t, h] = M3[n], el = miniShell(T(...t), T(...h));
    try { const m = await import(`./${f}.js?${VER}`); return await m[n]({ el, T, S: S(), FONDO, fit: () => el.querySelector('.stcol').getBoundingClientRect() }); } catch (e) { console.error('minijuego', e); el.remove(); return 'exit'; }
  };
  const MINIS = { rps: playRps, baseball: playBaseball, basket: playBasket, mapa: playMapa, ...Object.fromEntries(Object.keys(M3).map(n => [n, mini3d(n)])) };

  /* ------------------------------------------------------------------ progreso y flujo */
  const prog = () => { const p = S().PROG; p.story = p.story || {}; return p.story; };
  const done = () => prog()[trioIdx()] || 0;
  const setDone = n => { const p = prog(), i = trioIdx(); if ((p[i] || 0) < n) { p[i] = n; S().saveProg(); } };
  const isDev = () => S().isDevAcc();
  let current = null;

  function fightSpec(lv, L) {
    const base = { name: '', lvIdx: lv, st: ST.name }, team = ST.team.slice();
    if (L.fight) return Object.assign(base, { solo: L.fight.deck.length === 1 && !L.fight.puz, deck: L.fight.deck, bot: L.fight.bot, botLv: L.fight.botLv, botMax: L.fight.botMax, botDup: L.fight.botDup, botGray: L.fight.botGray, gang: L.fight.gang, gangT: L.fight.gangT, fijo: L.fight.fijo, puz: L.fight.puz, me: L.fight.deck[0], myLv: L.fight.puz ? L.fight.myLv || 8 : undefined, name: T(...(L.fight.nameT || [L.fight.name, L.fight.name])) });
    if (L.boss) return Object.assign(base, { boss: L.boss, k: L.k, lv: L.lv || 200, elixir: 100, deck: team, name: SPK[L.boss].name });
    if (L.waves) return Object.assign(base, { deck: team, def: 1, waveT: L.waveT, waveJ: L.waveJ, dk: L.dk, bot: [], myLv: 10, botLv: 25, winRounds: 1, loseRounds: 1, name: T(...(L.wname || ['Ejército de Báltor', 'Báltor\'s army'])) });   // último nivel: defensa (los rivales no pueden pisar tu última fila)
    return base;
  }
  async function playLevel(lv) {
    const L = ST.levels[lv]; current = lv;
    closeList();
    const title = `${HERE()} · ${lv + 1}/10`;
    await dialog(title, L.pre);
    if (L.mini) {
      for (;;) {
        const r = await MINIS[L.mini]();
        if (r === 'win') break; if (r === 'exit') return openList();
      }
      await finish(lv, title);
    } else if (!L.fight && !L.boss && !L.waves) await finish(lv, title);   // nivel de solo conversación
    else {
      const sp = fightSpec(lv, L); sp.story = true; S().storyFight(sp);   // al ganar, game.js llama a __story.won(sp)
    }
  }
  async function finish(lv, title) {
    const fin = lv === ST.levels.length - 1 && done() < ST.levels.length, n = ST.name; await dialog(title, ST.levels[lv].post); setDone(lv + 1); if (fin) await S().premioEst(n);   // al terminar la historia por primera vez, el estadio del trío
    openList();
  }

  /* ------------------------------------------------------------------ lista de niveles */
  let listEl = null;
  function closeList() { if (listEl) { listEl.remove(); listEl = null; } document.querySelectorAll('.overlay.storybox').forEach(x => x.remove()); }
  function openList() {
    closeList(); const i = trioIdx(), [n, c, l] = S().TRIOS[i], open = S().storyOpen(i), d = done();
    const el = listEl = document.createElement('div'); el.className = 'overlay storybox stlist';
    el.innerHTML = `<div class="mdbox" style="--trio:${c}"><button class="stback" aria-label="${T('Volver a las historias', 'Back to the stories')}"><svg viewBox="0 0 24 24"><path d="M14.5 5 7.5 12l7 7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button class="mdx" aria-label="Cerrar">✕</button><h2 class="o">${n}</h2>
      <div class="stchars">${l.map(t => `<img src="${S().src(t, 'pose')}" alt="">`).join('')}</div>
      ${open ? `<p class="cuhint">${T(`Capítulo completado: ${d}/10`, `Chapter progress: ${d}/10`)}</p>` : `<div class="stmaint lock o">${T('Bloqueado', 'Locked')} ${window.iTip(T('Se desbloquea al tener a los 3 personajes del trío a nivel 8.', 'Unlocked when all 3 characters of the trio are at level 8.'))}</div>`}
      ${ST.levels.map((L, k) => { const lock = !open || (k > d && !isDev()), dn = k < d; return `<button class="stlvrow${lock ? ' lock' : ''}${dn ? ' done' : ''}" data-k="${k}" ${lock ? 'disabled' : ''}><span class="n">${dn ? '✓' : k + 1}</span><span>${T(...L.t)}<small>${T(...L.s)}</small></span><span class="ic">${lock ? window.__ic('candado') : ''}</span></button>`; }).join('')}</div>`;
    document.body.appendChild(el);
    el.querySelector('.mdx').onclick = closeList; el.querySelector('.stback').onclick = () => { S().sfx.click(); closeList(); S().openStoryList(); }; el.onclick = e => { if (e.target === el) closeList(); };
    el.querySelectorAll('.stlvrow:not(.lock)').forEach(b => b.onclick = () => { S().sfx.click(); playLevel(+b.dataset.k); });
  }

  window.__story = {
    has: i => !!storyOf(i),
    open: i => { ST = storyOf(i) || ST; openList(); },
    won: async sp => { ST = STORIES.find(h => h.name === sp.st) || ST; const lv = sp.lvIdx; if (lv == null) return; closeList(); await finish(lv, `${HERE()} · ${lv + 1}/10`); },
    back: sp => { if (sp && sp.st) ST = STORIES.find(h => h.name === sp.st) || ST; if (sp && sp.lvIdx != null) openList(); },
    test: { dialog, MINIS, STORIES, mapaRonda, playLevel },
  };
})();

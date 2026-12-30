// GREVOS · lo que hace falta para publicar en Google Play: aceptar condiciones y normas al entrar, denunciar, bloquear, probabilidades,
// documentos legales, borrar la cuenta y la pantalla de moderación. El servidor está en api/_normas.js. Textos: [español, inglés].
export const NORMAS_V = 1;   // igual que en api/_normas.js: al subirlo, todo el mundo tiene que volver a aceptar
const EN = window.LANG === 'en', T = (a, b) => EN ? b : a, esc = t => String(t == null ? '' : t).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
const FLAG = '<svg class="ici" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 22V3" fill="none" stroke="#1c1740" stroke-width="5" stroke-linecap="round"/><path d="M6 22V3" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M7 4c4-2.6 7 2.4 12 0v9c-5 2.4-8-2.6-12 0z" fill="#ff5a66" stroke="#1c1740" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const MOT = [['insultos', 'Insultos u odio', 'Insults or hate'], ['acoso', 'Acoso o amenazas', 'Bullying or threats'], ['sexual', 'Contenido sexual', 'Sexual content'], ['nombre', 'Nombre ofensivo', 'Offensive name'], ['spam', 'Spam o datos personales', 'Spam or personal data'], ['trampas', 'Hace trampas', 'Cheating'], ['otro', 'Otra cosa', 'Something else']];
let X = null;
const caja = (html, cls = '') => { const el = document.createElement('div'); el.className = 'overlay misbox nrbox ' + cls; el.innerHTML = `<div class="mdbox"><button class="mdx" aria-label="${T('Cerrar', 'Close')}">✕</button>${html}</div>`; el.querySelector('.mdx').onclick = () => { X.sfx.click(); el.remove(); }; document.body.appendChild(el); return el; };
export const bandera = (tipo, who, t) => `<button class="nrflag" data-nr="${tipo}" data-who="${esc(who)}"${t ? ` data-t="${t}"` : ''} aria-label="${T('Denunciar o bloquear', 'Report or block')}">${FLAG}</button>`;

/* ---------- documentos: se abren dentro del juego ---------- */
export function documento(p) {
  X.sfx.click(); const el = document.createElement('div'); el.className = 'overlay nrdoc'; el.innerHTML = `<div><button class="mdx" aria-label="${T('Cerrar', 'Close')}">✕</button><iframe src="${p}.html?l=${EN ? 'en' : 'es'}&dentro=1" title="GREVOS"></iframe></div>`;
  el.querySelector('.mdx').onclick = () => { X.sfx.click(); el.remove(); }; document.body.appendChild(el);
}
/* ---------- al entrar por primera vez (y si cambian las condiciones): edad y aceptar. No se puede saltar ---------- */
export const aceptado = () => navigator.webdriver && !window.__probarNormas || !!(X.prog().normas && X.prog().normas.v >= NORMAS_V);   // las pruebas automáticas no pasan por aquí
export function puerta(sigue) {
  if (document.querySelector('.nrgate')) return; const P = X.prog(), pideEdad = !P.normas, hoy = new Date(), Y = hoy.getFullYear(), MES = Array.from({ length: 12 }, (_, i) => new Date(2020, i, 15).toLocaleDateString(EN ? 'en' : 'es', { month: 'long' }));
  const el = document.createElement('div'); el.className = 'overlay nrbox nrgate';
  el.innerHTML = `<div class="mdbox"><h2 class="o">${pideEdad ? T('Antes de jugar', 'Before you play') : T('Han cambiado las condiciones', 'Our terms have changed')}</h2>
    ${pideEdad ? `<p class="ngtxt">${T('¿Cuándo naciste?', 'When were you born?')}</p><div class="nredad"><select id="nrM" aria-label="${T('Mes', 'Month')}"><option value="">${T('Mes', 'Month')}</option>${MES.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('')}</select><select id="nrY" aria-label="${T('Año', 'Year')}"><option value="">${T('Año', 'Year')}</option>${Array.from({ length: 100 }, (_, i) => `<option>${Y - i}</option>`).join('')}</select></div>` : ''}
    <ul class="nrlist"><li>${T('Respeta a todo el mundo: nada de insultos, odio, acoso ni contenido sexual.', 'Respect everyone: no insults, hate, bullying or sexual content.')}</li><li>${T('No des datos personales: ni tu nombre real, ni tu teléfono, ni dónde vives.', 'Never share personal data: real name, phone number or address.')}</li><li>${T('Nada de trampas. Quien no cumpla puede quedarse sin chat o sin cuenta.', 'No cheating. Breaking the rules can cost you the chat or your account.')}</li></ul>
    <div class="nrlinks"><button class="btn blue" data-d="condiciones">${T('Leer condiciones y normas', 'Read terms and rules')}</button><button class="btn blue" data-d="privacidad">${T('Leer privacidad', 'Read privacy policy')}</button></div>
    <label class="nrok"><input type="checkbox" id="nrOk"><span>${T('He leído y acepto las condiciones y las normas, y he leído la política de privacidad. Si soy menor de edad, tengo permiso de mi madre, padre o tutor.', 'I have read and accept the terms and rules, and I have read the privacy policy. If I am a minor, I have permission from my parent or guardian.')}</span></label>
    <button class="btn green" id="nrGo" disabled>${T('Aceptar y jugar', 'Accept and play')}</button>${pideEdad && !P.account ? `<button class="btn blue nrya" id="nrYa">${T('Ya tengo cuenta', 'I already have an account')}</button>` : ''}</div>`;
  const q = s => el.querySelector(s), go = q('#nrGo'), mira = () => { go.disabled = !q('#nrOk').checked || pideEdad && !(q('#nrM').value && q('#nrY').value); };
  el.querySelectorAll('input,select').forEach(i => i.onchange = mira); el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => documento(b.dataset.d));
  const ya = q('#nrYa'); if (ya) ya.onclick = () => X.entrar();   // quien ya tiene cuenta entra directamente
  go.onclick = () => {
    X.sfx.merge(); let cat14 = P.normas ? P.normas.cat14 || '' : ''; if (pideEdad) { const m = +q('#nrM').value, c = `${+q('#nrY').value + 14}-${String(m).padStart(2, '0')}`; cat14 = c >= hoy.toISOString().slice(0, 7) ? c : ''; }   // solo se guarda si aún no tiene 14 años: el mes en que los cumple
    P.normas = { v: NORMAS_V, t: Date.now(), cat14 }; X.save(); el.remove(); sincroniza(X.fr()); sigue();
  };
  document.body.appendChild(el);
}
export const alta = () => { const n = X.prog().normas || {}; return { normas: n.v || 0, cat14: n.cat14 || '' }; };   // lo que se manda al crear la cuenta
let enviando = false;
export async function sincroniza(me) {   // el servidor también tiene que saberlo (sin eso no deja escribir en el chat)
  const P = X.prog(); if (!P.account || !me || me.normas == null) return;
  if (!P.normas && me.normas >= NORMAS_V) { P.normas = { v: me.normas, t: Date.now(), cat14: me.cat14 || '' }; X.save(); }
  if (P.normas && me.normas < P.normas.v && !enviando) { enviando = true; try { const j = await X.api('normas', { v: P.normas.v, cat14: P.normas.cat14 || '' }); X.setFr(j.me); } catch (e) { } enviando = false; }
  if (me.baja && !document.querySelector('.nrbaja')) avisoBaja(me.baja);
}
const fecha = t => new Date(t).toLocaleDateString(EN ? 'en' : 'es', { day: 'numeric', month: 'long', year: 'numeric' });
function avisoBaja(t) {
  const el = caja(`<h2 class="o">${T('Tu cuenta se va a borrar', 'Your account will be deleted')}</h2><p class="ngtxt">${T('Alguien lo pidió desde la web. Se borrará el', 'Someone requested it on the website. It will be deleted on')} <b>${fecha(t)}</b>.</p><button class="btn green" id="nrNo">${T('No, quiero conservarla', 'No, keep my account')}</button><button class="btn gray" id="nrSi">${T('Sí, que se borre', 'Yes, let it be deleted')}</button><p class="note snote" id="nrMsg"></p>`, 'nrbaja');
  el.querySelector('.mdx').remove(); el.querySelector('#nrSi').onclick = () => { el.style.display = 'none'; };   // no vuelve a preguntar hasta que abra otra vez el juego
  el.querySelector('#nrNo').onclick = async () => { try { const j = await X.api('borrarNo'); X.setFr(j.me); el.remove(); X.warn(T('Tu cuenta sigue aquí', 'Your account stays')); } catch (e) { el.querySelector('#nrMsg').textContent = e.message; } };
}
/* ---------- denunciar y bloquear ---------- */
export function opciones({ tipo, who, t, manda }, cambio) {   // tipo: mensaje, jugador o clan
  X.sfx.click(); if (!X.prog().account) return; const clan = tipo === 'clan', bl = !clan && (X.fr().blk || []).some(n => n.toLowerCase() === who.toLowerCase());
  const el = caja(`<h2 class="o">${esc(who)}</h2>${tipo === 'mensaje' ? `<button class="btn red" data-a="mensaje">${T('Denunciar este mensaje', 'Report this message')}</button>${manda ? `<button class="btn gold" data-a="quita">${T('Borrar este mensaje', 'Delete this message')}</button>` : ''}` : ''}<button class="btn red" data-a="${clan ? 'clan' : 'jugador'}">${clan ? T('Denunciar este clan', 'Report this clan') : T('Denunciar a esta persona', 'Report this player')}</button>${clan ? '' : `<button class="btn gray" data-a="bloq">${bl ? T('Desbloquear', 'Unblock') : T('Bloquear a esta persona', 'Block this player')}</button><p class="note snote">${T('Si bloqueas a alguien no verás sus mensajes, no podrá mandarte solicitudes y no te tocará en Online. No se le avisa.', 'If you block someone you won\'t see their messages, they can\'t send you requests and you won\'t meet them online. They are not told.')}</p>`}<p class="note snote" id="nrMsg"></p>`);
  const msg = e => { el.querySelector('#nrMsg').textContent = e.message; X.sfx.no(); };
  el.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => {
    const a = b.dataset.a; X.sfx.click();
    if (a === 'quita') { try { await X.api('clubChatDel', { t, who }); el.remove(); cambio && cambio(); } catch (e) { msg(e); } return; }
    if (a === 'bloq') { b.disabled = true; try { const j = await X.api(bl ? 'desbloquear' : 'bloquear', { who }); X.setFr(j.me); el.remove(); X.warn(bl ? T('Desbloqueado', 'Unblocked') : T('Bloqueado', 'Blocked') + `<small>${T('Puedes deshacerlo en Ajustes', 'You can undo it in Settings')}</small>`); cambio && cambio(); } catch (e) { b.disabled = false; msg(e); } return; }
    el.remove(); denuncia(a, who, t, cambio);
  });
}
function denuncia(tipo, who, t, cambio) {
  let mo = ''; const el = caja(`<h2 class="o">${T('¿Qué ha pasado?', 'What happened?')}</h2><p class="ngtxt"><b>${esc(who)}</b></p><div class="nrmot">${MOT.map(m => `<button class="btn blue" data-m="${m[0]}">${T(m[1], m[2])}</button>`).join('')}</div><textarea id="nrNota" rows="2" maxlength="200" placeholder="${T('Si quieres, cuéntalo (opcional)', 'Tell us more (optional)')}"></textarea><button class="btn green" id="nrGo" disabled>${T('Enviar denuncia', 'Send report')}</button><p class="note snote" id="nrMsg"></p>`), go = el.querySelector('#nrGo');
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { X.sfx.click(); mo = b.dataset.m; el.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === b)); go.disabled = false; });
  go.onclick = async () => { go.disabled = true; try { const j = await X.api('denunciar', { tipo, who, t, motivo: mo, nota: el.querySelector('#nrNota').value }); X.sfx.merge(); el.remove(); X.warn(T('Denuncia enviada', 'Report sent') + `<small>${T(j.msg, 'Thank you. We will review it as soon as we can')}</small>`); cambio && cambio(); } catch (e) { go.disabled = false; el.querySelector('#nrMsg').textContent = e.message; X.sfx.no(); } };
}
/* ---------- probabilidades de los cofres (salen de la misma tabla que usa el juego) ---------- */
export function probabilidades() {
  X.sfx.click(); const O = X.cofres(), N = { normal: T('Normal', 'Normal'), azul: T('Azul', 'Blue'), roja: T('Rojo', 'Red'), dorada: T('Dorado', 'Golden'), arcoiris: T('Arcoíris', 'Rainbow') }, p = n => (Math.round(n * 100) / 100).toLocaleString(EN ? 'en' : 'es') + ' %';
  caja(`<h2 class="o">${T('Probabilidades', 'Odds')}</h2><h3 class="o">${T('Cofres', 'Chests')}</h3><div class="nrtab"><b>${T('Cofre', 'Chest')}</b><b>${T('Sale', 'Chance')}</b><b>${T('Personaje nuevo', 'New character')}</b><b>${T('Cartas', 'Cards')}</b><b>${T('Monedas', 'Coins')}</b>${O.tiers.map(t => `<i class="nr-${t.id}">${N[t.id]}</i><span>${p(t.p)}</span><span>${t.nuevo == null ? p(100) : p(t.nuevo)}</span><span>${t.cards}</span><span>${t.coins.join('–')}</span>`).join('')}</div>
    <p class="note">${T(`En cualquier cofre hay un ${p(O.llave)} de que salga una llave del laboratorio en lugar del personaje o de las cartas. Con un personaje nuevo o una llave vienen ${O.extra} cartas en vez de las de la tabla. El arcoíris es distinto: si te falta algún personaje, da siempre uno nuevo y además las 30 cartas. Si ya tienes todos los personajes, salen cartas. Los cofres «mínimo dorado» son dorados el 90 % de las veces y arcoíris el 10 %; en los demás cofres con mínimo, lo de los peores se suma a ese mínimo.`, `Any chest has a ${p(O.llave)} chance of a lab key instead of the character or cards. With a new character or a key you get ${O.extra} cards instead of those in the table. The rainbow chest is different: if you are missing a character it always gives a new one plus all 30 cards. If you own every character you get cards. "Golden or better" chests are golden 90% of the time and rainbow 10%; in other chests with a minimum, the odds of the worse ones go to that minimum.`)}</p>
    <h3 class="o">${T('Llaves del laboratorio', 'Lab keys')}</h3><p class="note">${T('Cada premio que te falta tiene su porcentaje exacto. Míralo aquí:', 'Every prize you are missing shows its exact chance. See it here:')}</p><div class="nrkeys">${O.keys.map(k => `<button data-k="${k}" aria-label="${k}"><img src="assets/lab/llave_${k}.webp" alt=""></button>`).join('')}</div>`, 'nrodds').querySelectorAll('[data-k]').forEach(b => b.onclick = () => X.keyInfo(b.dataset.k));
}
/* ---------- Ajustes › Cuenta y privacidad ---------- */
export function ajustes(box) {
  const r = (t, s, id, b, c = 'blue') => `<div class="setrow"><div class="stxt"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</div><button class="btn ${c} sbtn" data-x="${id}">${b}</button></div>`, V = T('Ver', 'View'), acc = !!X.prog().account;
  box.innerHTML = (X.fr().mod ? r(T('Moderación', 'Moderation'), T('Denuncias y mensajes de contacto', 'Reports and contact messages'), 'mod', T('Abrir', 'Open'), 'gold') : '')
    + (acc ? r(T('Personas bloqueadas', 'Blocked players'), T('Mira a quién has bloqueado y desbloquéalo si quieres', 'See who you blocked and unblock them'), 'blk', V) : '') + r(T('Probabilidades', 'Odds'), T('Qué puede salir en los cofres y con las llaves', 'What chests and keys can give you'), 'prob', V)
    + r(T('Privacidad', 'Privacy policy'), T('Qué datos guardamos y para qué', 'What data we keep and why'), 'privacidad', V) + r(T('Condiciones y normas', 'Terms and rules'), T('Lo que se puede y no se puede hacer', 'What is and isn\'t allowed'), 'condiciones', V) + r(T('Contacto', 'Contact'), T('Dudas, quejas o reclamar una sanción', 'Questions, complaints or appeals'), 'contacto', T('Escribir', 'Write')) + r(T('Licencias', 'Licences'), T('De quién es cada cosa que usa el juego', 'Who made the things the game uses'), 'licencias', V)
    + (acc ? r(T('Borrar mi cuenta', 'Delete my account'), T('Se borra todo y no se puede recuperar', 'Everything is erased and cannot be recovered'), 'borrar', T('Borrar', 'Delete'), 'red') : '');
  box.querySelectorAll('[data-x]').forEach(b => b.onclick = () => ({ mod: moderacion, blk: bloqueados, prob: probabilidades, borrar })[b.dataset.x]?.() ?? (['mod', 'blk', 'prob', 'borrar'].includes(b.dataset.x) || documento(b.dataset.x)));
}
function bloqueados() {
  X.sfx.click(); const el = caja(`<h2 class="o">${T('Personas bloqueadas', 'Blocked players')}</h2><div id="nrL"></div>`), pinta = () => {
    const L = X.fr().blk || []; el.querySelector('#nrL').innerHTML = L.length ? L.map(n => `<div class="frrow"><b class="o">${esc(n)}</b><span><button class="btn gray" data-n="${esc(n)}">${T('Desbloquear', 'Unblock')}</button></span></div>`).join('') : `<p class="note snote">${T('No has bloqueado a nadie', 'You haven\'t blocked anyone')}</p>`;
    el.querySelectorAll('[data-n]').forEach(b => b.onclick = async () => { b.disabled = true; try { const j = await X.api('desbloquear', { who: b.dataset.n }); X.setFr(j.me); X.sfx.merge(); pinta(); } catch (e) { b.disabled = false; X.sfx.no(); } });
  }; pinta();
}
function borrar() {
  X.sfx.click(); const W = T('BORRAR', 'DELETE'), el = caja(`<h2 class="o">${T('Borrar mi cuenta', 'Delete my account')}</h2><p class="ngtxt">${T('Se borran <b>para siempre</b> tu nombre, tu código, tus personajes, monedas, cofres, skins y copas, tu partida en la nube, tus amigos y tus mensajes. Sales de tu clan. No se puede deshacer.', 'Your name, code, characters, coins, chests, skins, cups, cloud save, friends and messages are erased <b>forever</b>. You leave your clan. This can\'t be undone.')}</p><p class="ngtxt">${T('Escribe', 'Type')} <b>${W}</b> ${T('para confirmar:', 'to confirm:')}</p><input id="nrW" maxlength="8" autocomplete="off" autocapitalize="characters"><button class="btn red" id="nrGo" disabled>${T('Borrar para siempre', 'Delete forever')}</button><p class="note snote" id="nrMsg"></p>`), go = el.querySelector('#nrGo'), w = el.querySelector('#nrW');
  w.oninput = () => { go.disabled = w.value.trim().toUpperCase() !== W; };
  go.onclick = async () => { go.disabled = true; el.querySelector('#nrMsg').textContent = T('Borrando…', 'Deleting…'); try { await X.api('borrar'); X.olvida(); el.innerHTML = `<div class="mdbox"><h2 class="o">${T('Cuenta borrada', 'Account deleted')}</h2><p class="ngtxt">${T('Ya no queda nada tuyo. ¡Gracias por jugar!', 'Nothing of yours is left. Thanks for playing!')}</p><button class="btn green" onclick="location.reload()">${T('Vale', 'OK')}</button></div>`; } catch (e) { go.disabled = false; el.querySelector('#nrMsg').textContent = e.message; X.sfx.no(); } };
}
/* ---------- moderación: solo cuentas de desarrollo ---------- */
async function moderacion() {
  X.sfx.click(); const el = caja(`<h2 class="o">${T('Moderación', 'Moderation')}</h2><div id="nrL"><p class="note snote">${T('Cargando…', 'Loading…')}</p></div>`, 'nrmod'), box = el.querySelector('#nrL'), M = k => { const m = MOT.find(x => x[0] === k); return m ? T(m[1], m[2]) : k; }, B = (id, q, t, c) => `<button class="btn ${c}" data-i="${id}" data-q="${q}">${t}</button>`;
  const pinta = async () => {
    let j; try { j = await X.api('modLista'); } catch (e) { box.innerHTML = `<p class="note snote">${esc(e.message)}</p>`; return; }
    box.innerHTML = `<h3 class="o">${T('Denuncias', 'Reports')} (${j.den.length})</h3>` + (j.den.map(d => `<div class="nrden"><b class="o">${esc(d.n || d.clan)}</b> <small>${d.tipo === 'clan' ? T('Clan', 'Clan') : esc(d.clan || '')} · ${fecha(d.t)}</small>${d.m ? `<p>«${esc(d.m)}»</p>` : ''}${d.por.map(p => `<small>${esc(p.de)}: ${M(p.motivo)}${p.nota ? ' — ' + esc(p.nota) : ''}</small>`).join('')}<div>${B(d.id, 'nada', T('Está bien', 'It\'s fine'), 'green')}${d.tipo === 'clan' ? B(d.id, 'clan', T('Cambiar nombre', 'Change name'), 'gold') : `${d.m ? B(d.id, 'mensaje', T('Quitar mensaje', 'Remove message'), 'gold') : ''}${B(d.id, 'callar', T('Sin chat 7 días', 'Mute 7 days'), 'gold')}${B(d.id, 'nombre', T('Cambiar nombre', 'Change name'), 'gold')}${B(d.id, 'suspender', T('Fuera 30 días', 'Ban 30 days'), 'red')}${B(d.id, 'expulsar', T('Expulsar', 'Ban forever'), 'red')}`}</div></div>`).join('') || `<p class="note snote">${T('No hay ninguna', 'None')}</p>`)
      + `<h3 class="o">${T('Mensajes de contacto', 'Contact messages')} (${j.con.length})</h3>` + (j.con.map(c => `<div class="nrden"><small>${esc(c.asunto)} · ${fecha(c.t)}${c.correo ? ' · ' + esc(c.correo) : ''}</small><p>${esc(c.texto)}</p><div>${B(c.id, 'leido', T('Hecho', 'Done'), 'green')}</div></div>`).join('') || `<p class="note snote">${T('No hay ninguno', 'None')}</p>`);
    box.querySelectorAll('[data-q]').forEach(b => b.onclick = async () => { if (['expulsar', 'suspender'].includes(b.dataset.q) && !confirm(b.textContent + '?')) return; b.disabled = true; X.sfx.click(); try { await X.api('modHaz', { id: b.dataset.i, que: b.dataset.q }); pinta(); } catch (e) { b.disabled = false; X.warn(esc(e.message)); } });
  }; pinta();
}
export function arranca(ctx) {
  X = ctx; window.__normas = { puerta, opciones, probabilidades, ajustes, aceptado };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.nrflag'); if (!b) return; e.stopPropagation(); e.preventDefault(); opciones({ tipo: b.dataset.nr, who: b.dataset.who, t: +b.dataset.t || 0, manda: b.dataset.manda }, () => X.refresca()); }, true);
}

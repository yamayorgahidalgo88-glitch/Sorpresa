// páginas legales. RESP y CORREO: quién responde del juego y su correo de contacto. Se rellenan aquí una sola vez cuando el usuario los dé (Google Play los pide)
const RESP = '', CORREO = '';
(function () {
  const Q = new URLSearchParams(location.search), H = document.documentElement; let l = Q.get('l') || (/^es/i.test(navigator.language || 'es') ? 'es' : 'en'); if (Q.get('dentro')) H.classList.add('dentro');
  const T = (a, b) => l === 'en' ? b : a, pon = () => {
    l = l === 'en' ? 'en' : 'es'; H.dataset.l = l; H.lang = l; const b = document.getElementById('idi'); if (b) b.textContent = T('English', 'Español');
    document.querySelectorAll('[data-es]').forEach(e => { const t = l === 'en' ? e.dataset.en : e.dataset.es; if (e.tagName === 'INPUT' || e.tagName === 'TEXTAREA') e.placeholder = t; else e.textContent = t; });
    document.querySelectorAll('.resp').forEach(e => { e.textContent = RESP || T('el desarrollador independiente de GREVOS', 'the independent developer of GREVOS'); });
    document.querySelectorAll('.correo').forEach(e => { e.innerHTML = CORREO ? T(' o en ', ' or at ') + `<a href="mailto:${CORREO}">${CORREO}</a>` : ''; });
  };
  const d = Q.get('dentro') ? '&dentro=1' : ''; const go = p => p + '.html?l=' + l + d;
  document.body.insertAdjacentHTML('afterbegin', '<header><img src="assets/logo_grevos.webp" alt="GREVOS"><button id="idi"></button></header>');
  const F = [['privacidad', 'Privacidad', 'Privacy'], ['condiciones', 'Condiciones y normas', 'Terms and rules'], ['borrar-cuenta', 'Borrar cuenta', 'Delete account'], ['contacto', 'Contacto', 'Contact'], ['licencias', 'Licencias', 'Licences']];
  document.body.insertAdjacentHTML('beforeend', '<footer>' + F.map(f => `<a href="${f[0]}" data-p="${f[0]}" data-es="${f[1]}" data-en="${f[2]}"></a>`).join('') + '</footer>');
  document.addEventListener('click', e => { const a = e.target.closest('a[data-p]'); if (a) { e.preventDefault(); location.href = go(a.dataset.p); } });
  document.getElementById('idi').onclick = () => { l = l === 'en' ? 'es' : 'en'; pon(); }; pon();
  window.LEGAL = { T, api: async (op, x) => { let j = null; try { j = await (await fetch('/api/cuenta', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op, ...x }) })).json(); } catch (e) { } if (!j) throw new Error(T('No hay conexión con el servidor', 'Could not reach the server')); if (!j.ok) throw new Error(l === 'en' ? 'It didn\'t work: check the details and try again' : j.msg); return j; }, fecha: t => new Date(t).toLocaleDateString(l, { day: 'numeric', month: 'long', year: 'numeric' }) };
})();

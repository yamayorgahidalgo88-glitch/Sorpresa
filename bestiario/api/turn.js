// Credenciales TURN de corta duración (Cloudflare): permiten jugar en directo entre redes distintas (wifi de casa, datos móviles...)
// Variables en Vercel: CF_TURN_KEY_ID y CF_TURN_TOKEN. Sin ellas devuelve una lista vacía y el juego usa solo STUN.
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const id = process.env.CF_TURN_KEY_ID, tk = process.env.CF_TURN_TOKEN;
  // otra opción sin tarjeta (ExpressTURN, Metered...): TURN_URLS (separadas por comas), TURN_USER y TURN_PASS (si hay dudas con la contraseña se pueden poner varias separadas por |)
  const U = process.env.TURN_URLS;
  if (!id || !tk) return res.status(200).json({ iceServers: U ? (process.env.TURN_PASS || '').split('|').map(pw => ({ urls: U.split(',').map(x => x.trim()).filter(Boolean), username: process.env.TURN_USER || '', credential: pw })) : [] });
  try {
    const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${id}/credentials/generate-ice-servers`, { method: 'POST', headers: { Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, body: JSON.stringify({ ttl: 86400 }) });
    const j = await r.json();
    // quitar el puerto 53: los navegadores lo bloquean y hace esperar
    const ice = (j.iceServers || []).map(s => ({ ...s, urls: [].concat(s.urls).filter(u => !/:53(\?|$)/.test(u)) }));
    res.status(200).json({ iceServers: ice });
  } catch (e) { res.status(200).json({ iceServers: [] }); }
};

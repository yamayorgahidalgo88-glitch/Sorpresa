// GREVOS · compras con Stripe (solo el Pase Plus). La clave va en el servidor como secreto STRIPE_KEY: nunca aquí ni en el juego.
// Sin clave, nadie puede comprar. Con clave de prueba (sk_test_…) o ABIERTO = false, solo las cuentas de desarrollo.
// comprar: crea la página de pago. pagos: pregunta a Stripe si lo pendiente está pagado y lo apunta en la cuenta (u.plus = { pase: { t, s } }).
const ABIERTO = false, PRECIO = 499, WEBS = ['https://juega.grevos.workers.dev', 'https://batalla-de-bestias.vercel.app'];
const BASE = process.env.STRIPE_TEST_URL && !process.env.VERCEL ? process.env.STRIPE_TEST_URL : 'https://api.stripe.com';   // STRIPE_TEST_URL: solo pruebas en local
const clave = () => process.env.STRIPE_KEY || '';
// el pase empieza el 18 de enero, marzo, mayo… (igual que passKey en game.js); se admite un día de diferencia por la zona horaria
const pase = d => { const m = d.getUTCMonth() - (d.getUTCDate() < 18 ? 1 : 0), a = new Date(Date.UTC(d.getUTCFullYear(), m - Math.abs(m % 2), 18)); return 'p' + a.getUTCFullYear() + '-' + (a.getUTCMonth() + 1); };
const vale = k => [-1, 0, 1].some(n => pase(new Date(Date.now() + n * 864e5)) === k);
module.exports = ({ Err, auth, isDev, guarda }) => {
  const stripe = async (ruta, datos) => {
    const r = await fetch(BASE + '/v1/checkout/sessions' + ruta, { method: datos ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + clave(), ...(datos ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) }, body: datos ? new URLSearchParams(datos).toString() : undefined });
    const j = await r.json().catch(() => null); if (!r.ok || !j) { console.error('stripe', r.status, j && j.error && j.error.code); throw new Err(502, 'No se pudo conectar con la página de pago'); }
    return j;
  };
  const puede = u => !!clave() && ((ABIERTO && clave().includes('_live_')) || isDev(u));
  async function repasa(u) {   // mira lo pendiente; devuelve una página de pago todavía abierta, si la hay
    let abierta = null, cambio = false; const queda = [];
    for (const p of u.pagos || []) {
      let s; try { s = await stripe('/' + encodeURIComponent(p.s)); } catch (e) { queda.push(p); continue; }
      if (s.payment_status === 'paid' && s.client_reference_id === u.code) { u.plus = { ...(u.plus || {}), [p.k]: { t: Date.now(), s: p.s } }; cambio = true; }
      else if (s.status === 'expired') cambio = true;
      else { queda.push(p); if (s.status === 'open' && s.url) abierta = { k: p.k, url: s.url }; }
    }
    if (cambio) { u.pagos = queda; await guarda(u); }
    return abierta;
  }
  return {
    async pagos({ name, token }) { const u = await auth(name, token); if (clave() && (u.pagos || []).length) await repasa(u); return { ok: true, on: puede(u), plus: Object.keys(u.plus || {}) }; },
    async comprar({ name, token, pase: k, web }) {
      const u = await auth(name, token); if (!puede(u)) throw new Err(403, 'Las compras todavía no están abiertas');
      if (!vale(k)) throw new Err(400, 'Ese pase ya ha terminado');
      const ab = await repasa(u); if (u.plus && u.plus[k]) throw new Err(409, 'Ya tienes el Pase Plus');
      if (ab && ab.k === k) return { ok: true, url: ab.url };   // ya había una página de pago abierta: la misma, para no cobrar dos veces
      if ((u.pagos || []).some(p => p.k === k)) throw new Err(409, 'Tu pago se está confirmando. Espera unos minutos');
      const w = WEBS.includes(web) ? web : WEBS[0];
      const s = await stripe('', { mode: 'payment', 'line_items[0][quantity]': 1, 'line_items[0][price_data][currency]': 'eur', 'line_items[0][price_data][unit_amount]': PRECIO, 'line_items[0][price_data][product_data][name]': 'GREVOS · Pase Plus', client_reference_id: u.code, 'metadata[pase]': k, success_url: w + '/?pago=ok', cancel_url: w + '/?pago=no' });
      u.pagos = [...(u.pagos || []), { s: s.id, k }].slice(-10); await guarda(u);
      return { ok: true, url: s.url };
    },
  };
};

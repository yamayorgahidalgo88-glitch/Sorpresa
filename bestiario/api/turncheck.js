// PRUEBA TEMPORAL: comprueba qué contraseña TURN acepta el servidor (Allocate por TCP). Devuelve solo índices, nunca contraseñas.
const net = require('net'), crypto = require('crypto');
const attr = (t, v) => { const pad = (4 - v.length % 4) % 4, b = Buffer.alloc(4 + v.length + pad); b.writeUInt16BE(t, 0); b.writeUInt16BE(v.length, 2); v.copy(b, 4); return b; };
function msg(attrs, key) {
  const tid = crypto.randomBytes(12); let body = Buffer.concat(attrs);
  const head = len => { const h = Buffer.alloc(20); h.writeUInt16BE(0x0003, 0); h.writeUInt16BE(len, 2); h.writeUInt32BE(0x2112A442, 4); tid.copy(h, 8); return h; };
  if (key) { const mi = crypto.createHmac('sha1', key).update(Buffer.concat([head(body.length + 24), body])).digest(); body = Buffer.concat([body, attr(0x0008, mi)]); }
  return Buffer.concat([head(body.length), body]);
}
function parse(b) { const out = { type: b.readUInt16BE(0), a: {} }; let i = 20; const len = b.readUInt16BE(2); while (i < 20 + len) { const t = b.readUInt16BE(i), l = b.readUInt16BE(i + 2); out.a[t] = b.slice(i + 4, i + 4 + l); i += 4 + l + ((4 - l % 4) % 4); } return out; }
function conn(host, port) {   // una sola conexión TCP para las dos peticiones (el nonce va ligado a la conexión)
  return new Promise((res, rej) => { const s = net.connect(port, host); let d = Buffer.alloc(0), wait = null;
    s.on('data', c => { d = Buffer.concat([d, c]); if (wait && d.length >= 20 && d.length >= 20 + d.readUInt16BE(2)) { const n = 20 + d.readUInt16BE(2), m = d.slice(0, n); d = d.slice(n); const w = wait; wait = null; w(parse(m)); } });
    s.on('error', rej); s.on('connect', () => res({ ask: buf => new Promise((ok, ko) => { wait = ok; setTimeout(() => ko(new Error('timeout')), 6000); s.write(buf); }), end: () => s.destroy() })); });
}
module.exports = async (req, res) => {
  const U = (process.env.TURN_URLS || '').split(',')[0].replace(/^turns?:/, '').split('?')[0], [host, port] = U.split(':'), user = process.env.TURN_USER || '';
  const pws = (process.env.TURN_PASS || '').split('|'), rt = attr(0x0019, Buffer.from([17, 0, 0, 0])), out = [];
  for (let i = 0; i < pws.length; i++) {
    try {
      const c = await conn(host, +port || 3478), r1 = await c.ask(msg([rt]));
      const realm = r1.a[0x0014], nonce = r1.a[0x0015]; if (!realm) { out.push({ i, r: 'sin realm ' + r1.type.toString(16) }); continue; }
      const key = crypto.createHash('md5').update(user + ':' + realm.toString() + ':' + pws[i]).digest();
      const r2 = await c.ask(msg([rt, attr(0x0006, Buffer.from(user)), attr(0x0014, realm), attr(0x0015, nonce)], key)); c.end();
      const ec = r2.a[0x0009]; out.push({ i, r: r2.type === 0x0103 ? 'OK' : 'error ' + (ec ? ec[2] * 100 + ec[3] : r2.type.toString(16)) });
    } catch (e) { out.push({ i, r: e.message }); }
  }
  res.status(200).json({ host, out });
};

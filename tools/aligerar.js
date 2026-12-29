// Aligera los modelos animados (.glb) para que el juego vaya fluido en móviles flojos. Pasarlo a todo modelo nuevo.
//   node tools/aligerar.js glb <archivo.glb>…   junta vértices repetidos y quita las normales (los materiales son sin luz): misma malla, mucho menos peso
//   node tools/aligerar.js lod <archivo.glb>…   crea assets/models/lod/<nombre>.bin: los mismos vértices con ~7.000 triángulos, para el campo y la plaza
// Necesita `npm i meshoptimizer` fuera del repo: NODE_PATH=<carpeta>/node_modules. Las texturas de 2048 se bajan a 1024 con tools/aligerar_tex.py.
const fs = require('fs'), path = require('path'); const [, , modo, ...F] = process.argv, OBJ = +process.env.TRIS || 7000;
const TAM = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }, NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const lee = f => { const b = fs.readFileSync(f), n = b.readUInt32LE(12); return { j: JSON.parse(b.slice(20, 20 + n).toString()), bin: b.slice(20 + n + 8) }; };
const datos = (G, i) => { const a = G.j.accessors[i], v = G.j.bufferViews[a.bufferView], e = TAM[a.componentType] * NC[a.type], s = v.byteStride || e, o = (v.byteOffset || 0) + (a.byteOffset || 0), r = Buffer.alloc(e * a.count); if (s === e) G.bin.copy(r, 0, o, o + r.length); else for (let k = 0; k < a.count; k++) G.bin.copy(r, k * e, o + k * s, o + k * s + e); return { r, e, a }; };
const prim = G => { const P = G.j.meshes.flatMap(m => m.primitives); return P.length === 1 && P[0].indices != null && (P[0].mode ?? 4) === 4 ? P[0] : null; };
const indices = (G, p) => { const { r, a } = datos(G, p.indices); return Uint32Array.from({ length: a.count }, (_, k) => a.componentType === 5125 ? r.readUInt32LE(k * 4) : a.componentType === 5123 ? r.readUInt16LE(k * 2) : r[k]); };
(async () => {
  const { MeshoptSimplifier: M } = require('meshoptimizer'); await M.ready;
  for (const f of F) {
    const G = lee(f), p = prim(G); if (!p) { console.log(path.basename(f), 'varias piezas: se deja'); continue; }
    if (modo === 'glb') {
      const ks = Object.keys(p.attributes).filter(k => k !== 'NORMAL' && k !== 'TANGENT'), D = ks.map(k => datos(G, p.attributes[k])), n = D[0].a.count, I = indices(G, p), mp = new Map(), re = new Uint32Array(n).fill(0xffffffff), qu = [];
      for (const i of I) { if (re[i] !== 0xffffffff) continue; const c = D.map(d => d.r.toString('latin1', i * d.e, i * d.e + d.e)).join('|'); let k = mp.get(c); if (k == null) { k = qu.length; mp.set(c, k); qu.push(i); } re[i] = k; }
      const usa = new Set(), marca = i => i != null && usa.add(i); G.j.accessors.forEach((a, i) => {}); G.j.skins.forEach(s => marca(s.inverseBindMatrices)); (G.j.animations || []).forEach(a => a.samplers.forEach(s => { marca(s.input); marca(s.output); }));
      const T = [], BV = [], AC = [], na = {}; let off = 0; const mete = (b, ex = {}) => { const pad = (4 - off % 4) % 4; if (pad) { T.push(Buffer.alloc(pad)); off += pad; } BV.push({ buffer: 0, byteOffset: off, byteLength: b.length, ...ex }); T.push(b); off += b.length; return BV.length - 1; };
      D.forEach((d, q) => { const b = Buffer.alloc(d.e * qu.length); qu.forEach((i, k) => d.r.copy(b, k * d.e, i * d.e, i * d.e + d.e)); const a = { ...d.a, bufferView: mete(b, { target: 34962 }), count: qu.length }; delete a.byteOffset; p.attributes[ks[q]] = AC.push(a) - 1; });
      for (const k of ['NORMAL', 'TANGENT']) delete p.attributes[k];
      const c16 = qu.length < 65536, ib = Buffer.alloc(I.length * (c16 ? 2 : 4)); I.forEach((i, k) => c16 ? ib.writeUInt16LE(re[i], k * 2) : ib.writeUInt32LE(re[i], k * 4)); p.indices = AC.push({ bufferView: mete(ib, { target: 34963 }), componentType: c16 ? 5123 : 5125, count: I.length, type: 'SCALAR' }) - 1;
      const pon = i => { if (i == null) return i; if (na[i] == null) { const d = datos(G, i), a = { ...d.a, bufferView: mete(d.r) }; delete a.byteOffset; na[i] = AC.push(a) - 1; } return na[i]; };
      G.j.skins.forEach(s => { s.inverseBindMatrices = pon(s.inverseBindMatrices); }); (G.j.animations || []).forEach(a => a.samplers.forEach(s => { s.input = pon(s.input); s.output = pon(s.output); }));
      (G.j.images || []).forEach(im => { const v = G.j.bufferViews[im.bufferView]; im.bufferView = mete(G.bin.slice(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength)); });
      if (off % 4) { T.push(Buffer.alloc(4 - off % 4)); off += 4 - off % 4; }
      G.j.accessors = AC; G.j.bufferViews = BV; G.j.buffers = [{ byteLength: off }]; let js = Buffer.from(JSON.stringify(G.j)); if (js.length % 4) js = Buffer.concat([js, Buffer.alloc(4 - js.length % 4, 32)]);
      const h = Buffer.alloc(20), h2 = Buffer.alloc(8); h.write('glTF'); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + js.length + off, 8); h.writeUInt32LE(js.length, 12); h.write('JSON', 16); h2.writeUInt32LE(off, 0); h2.write('BIN\0', 4); const an = fs.statSync(f).size;
      const out = Buffer.concat([h, js, h2, ...T]); if (out.length < an * .93) { fs.writeFileSync(f, out); console.log(path.basename(f), n, '→', qu.length, 'vértices ·', an >> 10, '→', out.length >> 10, 'KB'); } else console.log(path.basename(f), 'ya estaba bien');
    } else {
      const I = indices(G, p), dst = path.join(path.dirname(f), 'lod', path.basename(f, '.glb') + '.bin'); if (I.length / 3 < OBJ * 1.4) continue;
      const fl = k => { const d = datos(G, k), a = new Float32Array(d.r.length / d.e * NC[d.a.type]); for (let i = 0; i < a.length; i++) a[i] = d.a.componentType === 5126 ? d.r.readFloatLE(i * 4) : d.a.componentType === 5123 ? d.r.readUInt16LE(i * 2) / 65535 : d.r[i] / 255; return a; };
      const P = fl(p.attributes.POSITION), U = fl(p.attributes.TEXCOORD_0), n = P.length / 3; let [R, e] = M.simplifyWithAttributes(I, P, 3, U, 2, [.6, .6], null, OBJ * 3, .02, []);
      if (R.length / 3 > OBJ * 1.6) { const [R2, e2] = M.simplify(I, P, 3, OBJ * 3, .03, []); if (R2.length < R.length) { R = R2; e = e2; } }
      const g = n > 65535, b = Buffer.alloc(8 + R.length * (g ? 4 : 2)); b.writeUInt32LE(n, 0); b.writeUInt32LE(R.length, 4); R.forEach((v, k) => g ? b.writeUInt32LE(v, 8 + k * 4) : b.writeUInt16LE(v, 8 + k * 2)); fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.writeFileSync(dst, b);
      console.log(path.basename(f), I.length / 3, '→', R.length / 3, 'err', e.toFixed(4));
    }
  }
  const L = path.join(__dirname, '../bestiario/assets/models/lod'); fs.writeFileSync(path.join(__dirname, '../bestiario/js/lod.js'), "// modelos que tienen versión ligera en assets/models/lod (lo escribe tools/aligerar.js)\nexport const LOD = new Set('" + fs.readdirSync(L).map(x => x.slice(0, -4)).sort().join(' ') + "'.split(' '));\n");
})();

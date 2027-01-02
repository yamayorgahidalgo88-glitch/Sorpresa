// Personas esculpidas en blender/personas.py. Todas comparten esqueleto y una tabla de posturas en una textura:
// la tarjeta gráfica las anima, así que treinta visitantes cuestan lo mismo que treinta árboles.
import * as T from '../../vendor/three.module.min.js';
const LIB = {}; let META, POSES;
const image = async (b, srgb) => { const t = new T.Texture(await createImageBitmap(new Blob([b], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); t.flipY = false; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; if (srgb) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; };
// pose = (postura A, postura B, mezcla, altura del suelo bajo los pies)
const HEAD = `attribute vec4 bone; attribute vec4 weight; attribute vec4 pose; uniform sampler2D poses;
mat4 bonePose(float r, int b) { int y = int(r + .5); vec4 a = texelFetch(poses, ivec2(b * 3, y), 0), c = texelFetch(poses, ivec2(b * 3 + 1, y), 0), d = texelFetch(poses, ivec2(b * 3 + 2, y), 0); return mat4(a.x, c.x, d.x, 0., a.y, c.y, d.y, 0., a.z, c.z, d.z, 0., a.w, c.w, d.w, 1.); }
mat4 body() { mat4 m = mat4(0.); for (int i = 0; i < 4; i++) { if (weight[i] > .001) m += weight[i] * (bonePose(pose.x, int(bone[i] + .5)) * (1. - pose.z) + bonePose(pose.y, int(bone[i] + .5)) * pose.z); } return m; }`;
const wire = m => { m.onBeforeCompile = s => { s.uniforms.poses = { value: POSES }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <uv_vertex>', '#include <uv_vertex>\nmat4 bodyM = body();').replace('#include <beginnormal_vertex>', 'vec3 objectNormal = mat3(bodyM) * normal;').replace('#include <begin_vertex>', 'vec3 transformed = (bodyM * vec4(position, 1.)).xyz;'); }; m.customProgramCacheKey = () => 'gente'; return m; };
export async function loadPeople(url = 'assets/gente/gente.glb') {
  if (META) return; const res = await fetch(url); if (!res.ok) throw new Error(url + ' ' + res.status); const buf = await res.arrayBuffer(), nj = new DataView(buf).getUint32(12, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, nj))), base = 28 + nj, cut = ([o, n]) => buf.slice(base + o, base + o + n);
  POSES = new T.DataTexture(new Uint16Array(cut(j.anim)), j.bones * 3, j.rows, T.RGBAFormat, T.HalfFloatType); POSES.minFilter = POSES.magFilter = T.NearestFilter; POSES.needsUpdate = true;
  await Promise.all(Object.entries(j.people).map(async ([k, p]) => {
    const g = new T.BufferGeometry(), at = (n, A, s, norm) => g.setAttribute(n, new T.BufferAttribute(new A(cut(p[s])), n === 'uv' ? 2 : n === 'position' || n === 'normal' ? 3 : 4, norm)); const pos = Float32Array.from(new Int16Array(cut(p.pos)), v => v / 16000), nor = new Int8Array(cut(p.nor)), N = new Float32Array(p.n * 3); for (let i = 0; i < p.n; i++) for (let a = 0; a < 3; a++) N[i * 3 + a] = nor[i * 4 + a] / 127;
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); at('uv', Uint16Array, 'uv', true); at('bone', Uint8Array, 'bone', false); at('weight', Uint8Array, 'wei', true); g.setIndex(new T.BufferAttribute(new Uint16Array(cut(p.idx)), 1)); g.boundingSphere = new T.Sphere(new T.Vector3(0, .95, 0), 1.4);
    if (!p.color) { LIB[k] = { geo: g }; return; } const [map, normalMap] = await Promise.all([image(cut(p.color), true), image(cut(p.normal))]); LIB[k] = { geo: g, scale: p.scale, skirt: p.skirt, mat: wire(new T.MeshStandardMaterial({ map, normalMap, normalScale: new T.Vector2(.65, -.65), roughness: .78 })), depth: wire(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking })) };
  })); META = j;
}
// Un grupo de personas del mismo aspecto. put() coloca a cada una con su animación.
const o3 = new T.Object3D();
export class Crowd {
  constructor(kind, max = 1) {
    const L = LIB[kind], own = L => { const g = new T.BufferGeometry(); for (const n in L.geo.attributes) g.setAttribute(n, L.geo.attributes[n]); g.setIndex(L.geo.index); g.boundingSphere = L.geo.boundingSphere.clone(); g.setAttribute('pose', this.pose); return g; };
    this.kind = kind; this.scale = L.scale; this.pace = 1 / (META.stride * L.scale);   // pace: ciclos de andar por metro
    this.pose = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); this.pose.setUsage(T.DynamicDrawUsage); this.near = own(L); this.far = LIB[kind + '_lejos'] && own(LIB[kind + '_lejos']); const m = this.mesh = new T.InstancedMesh(this.near, L.mat, max); m.customDepthMaterial = L.depth; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; this.n = 0;
  }
  begin(away) { this.n = 0; this.mesh.geometry = away && this.far || this.near; }
  put(x, y, z, ry, clip, t, size = 1) { const [r0, k] = META.clips[clip], f = ((t % 1) + 1) % 1 * k, i = Math.floor(f) % k, n = this.n++; this.pose.setXYZW(n, r0 + i, r0 + (i + 1) % k, f - Math.floor(f), 0); o3.position.set(x, y, z); o3.rotation.set(0, ry, 0); o3.scale.setScalar(this.scale * size); o3.updateMatrix(); this.mesh.setMatrixAt(n, o3.matrix); }
  end() { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = this.pose.needsUpdate = true; }
  dispose() { this.near.dispose(); this.far?.dispose(); this.mesh.dispose(); }
}
// Una sola persona: un objeto normal que se puede colgar de otro. set(clip, t) cambia la postura.
export function onePerson(kind, clip = 'idle', size = 1) { const c = new Crowd(kind), g = new T.Group(); const set = (k, t = 0) => { c.begin(); c.put(0, 0, 0, 0, k, t, size); c.end(); }; set(clip); c.mesh.frustumCulled = true; c.mesh.boundingSphere = new T.Sphere(new T.Vector3(0, .5, 0), 1); g.add(c.mesh); return { root: g, set, mesh: c.mesh }; }

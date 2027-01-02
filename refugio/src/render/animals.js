// Animales: cuerpo esculpido y horneado en blender/, con esqueleto y seis animaciones. Miran hacia +Z y pisan y=0.
import * as T from '../../vendor/three.module.min.js';
import { readGLB } from './glb.js';
const LIB = {}, EYE = new T.MeshStandardMaterial({ vertexColors: true, roughness: .12 });
export async function loadAnimals(list, tick = () => {}) {
  let n = 0; await Promise.all(list.map(async sp => { const g = await readGLB(`assets/animales/${sp}.glb`); g.mat = new T.MeshStandardMaterial({ map: g.tex.color, normalMap: g.tex.normal, normalScale: new T.Vector2(1.15, -1.15), roughness: sp === 'tortuga' ? .62 : .84 }); if (sp === 'ciervobrasa') { g.mat.emissive.set('#fff'); g.mat.emissiveMap = g.tex.color; g.mat.emissiveIntensity = .55; } LIB[sp] = g; tick(++n / list.length); }));
}
// hundirse en el agua: cuánto baja el cuerpo y qué hace mientras
const SWIM = { capibara: [.19, 'walk', .55], flamenco: [.13, 'eat', 1], pinguino: [.3, 'walk', .6], tortuga: [.1, 'walk', .5] };
const CLIP = { walk: 'walk', idle: 'idle', wait: 'idle', eat: 'eat', sleep: 'sleep', play: 'play', run: 'run' };
export function makeAnimal(sp) {
  const L = LIB[sp], root = new T.Group(), rig = new T.Group(), { roots, skel } = L.skeleton(), part = (g, m, sh) => { const o = new T.SkinnedMesh(g, m); o.bind(skel, new T.Matrix4()); o.castShadow = sh; rig.add(o); return o; };
  root.add(rig); rig.add(...roots); root.updateMatrixWorld(true); const near = part(L.geos.baja, L.mat, true), far = part(L.geos.lejos, L.mat, true), eyes = part(L.geos.ojos, EYE, false); near.receiveShadow = true; far.visible = false;
  if (!L.sphere) { L.geos.baja.computeBoundingSphere(); L.sphere = L.geos.baja.boundingSphere.clone(); L.sphere.radius *= 1.45; } for (const o of [near, far, eyes]) o.boundingSphere = L.sphere.clone();
  const mixer = new T.AnimationMixer(rig), act = {}; for (const k in L.clips) { act[k] = mixer.clipAction(L.clips[k]); } act.idle.play(); act.idle.time = Math.random() * 4;
  return { root, rig, head: skel.bones.find(b => b.name === 'head'), sp, near, far, eyes, mixer, act, cur: 'idle', wait: 0, stride: L.extras };
}
// b = estado de la IA; elige y mezcla la animación según lo que está haciendo. El paso va al ritmo de lo que avanza de verdad.
export function animateAnimal(o, b, dt, away) {
  const sw = b.st === 'swim' ? SWIM[o.sp] : null, rate = b.v / ((o.stride.walk || .5) * o.root.scale.x); let want = sw ? sw[1] : CLIP[b.st] || 'idle'; if (want === 'walk' && !sw && b.v < .03) want = 'idle';
  if (want !== o.cur) { const a = o.act[want], p = o.act[o.cur]; a.reset(); if (want === 'idle' || want === 'eat') a.time = Math.random() * 2; a.enabled = true; a.setEffectiveWeight(1).play(); p.crossFadeTo(a, want === 'sleep' || o.cur === 'sleep' ? .9 : .3, false); o.cur = want; }
  if (want === 'walk') o.act.walk.timeScale = sw ? sw[2] : Math.max(.35, Math.min(2.6, rate));
  if (want === 'run') o.act.run.timeScale = Math.max(.6, Math.min(2.2, b.v / ((o.stride.run || 1.2) * o.root.scale.x)));
  o.rig.position.y += ((sw ? -sw[0] + Math.sin(b.phase * 2) * .012 : 0) - o.rig.position.y) * Math.min(1, dt * 4);
  if (o.near.visible === away) { o.near.visible = o.eyes.visible = !away; o.far.visible = away; }
  o.wait += dt; if (away && o.wait < .045) return; o.mixer.update(o.wait); o.wait = 0;                // de lejos basta con 20 poses por segundo
}

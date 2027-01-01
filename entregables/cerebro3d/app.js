import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import T1 from './datos1.js';import T2 from './datos2.js';
import {NUCLEOS,HACES,TUBOS,HOZ} from './esquema.js';
import {CIRCUITOS,TEMAS,REDES,CASOS} from './lecciones.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
// ---------- fichas
const GR=[],E={};
for(const l of (T1+T2).split('\n')){
  const r=l.slice(1).split('|'),k=l[0];
  if(k==='#')GR.push({id:r[0],n:r[1],c:r[2],ids:[]});
  else if(k==='@'){const g=GR.at(-1);E[r[0]]={id:r[0],n:r[1],s:r[2]||'',g,m:[]};g.ids.push(r[0])}
  else if(l[1]===':')E[GR.at(-1).ids.at(-1)][k]=l.slice(3);
}
const CORTEZA=new Set(['frontal','parietal','temporal','occipital','limbico','insula']);
// «envolturas»: lo que se vuelve transparente para ver lo de dentro
const env=e=>CORTEZA.has(e.g.id)||/^(mesen|pedun|puente|bulbo|hipot|wm|cbwm|cb\d.*|cbc\d|vm.*|hoz|tentorio)$/.test(e.id);
const OCULTA=new Set(['ctx17','ctx18','ctx33','ctx35','ctx36','ctx48','ctx49','ctx50','ctx75']);
// ---------- escena
const visor=$('#visor'),esc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,5,2000);cam.up.set(0,0,1);
const ren=new THREE.WebGLRenderer({antialias:true,alpha:true});ren.localClippingEnabled=true;ren.setPixelRatio(Math.min(devicePixelRatio,innerWidth<861?1.6:2));visor.prepend(ren.domElement);
const CEN=new THREE.Vector3(0,-18,2);
cam.position.set(-330,190,110);
const ctr=new OrbitControls(cam,ren.domElement);ctr.target.copy(CEN);ctr.enableDamping=!quieto;ctr.minDistance=40;ctr.maxDistance=800;ctr.addEventListener('change',()=>sucio=true);
esc.add(new THREE.HemisphereLight('#fff6ee','#3f6e6a',1.5));
const luz=new THREE.DirectionalLight('#fff3e6',2.3),luz2=new THREE.DirectionalLight('#a8e0dc',.9);cam.add(luz,luz2);luz.position.set(-120,160,120);luz2.position.set(200,-60,-40);esc.add(cam);
let sucio=true;
const plano=new THREE.Plane(new THREE.Vector3(1,0,0),0);
const fant=new THREE.ShaderMaterial({transparent:true,depthWrite:false,clipping:true,uniforms:{f:{value:1}},
 vertexShader:`varying vec3 n,v;
#include <clipping_planes_pars_vertex>
void main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-mvPosition.xyz;
#include <clipping_planes_vertex>
gl_Position=projectionMatrix*mvPosition;}`,
 fragmentShader:`varying vec3 n,v;uniform float f;
#include <clipping_planes_pars_fragment>
void main(){
#include <clipping_planes_fragment>
float k=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(.86,.97,.95,f*(.025+.34*k*k*k));}`});
// ---------- mallas
const mallas=[];
// laminillas del cerebelo: surcos finos dibujados en el sombreado
function laminillas(mt){mt.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <color_fragment>','#include <color_fragment>\nfloat an=atan(vP.z+34.,-(vP.y+50.))+.012*sin(vP.x*.33)+.008*sin(vP.x*.9+vP.y*.4);float lm=abs(sin(an*34.+abs(vP.x)*.05));diffuseColor.rgb*=mix(.5,1.,smoothstep(0.,.42,lm));')}}
function tono(e){const g=e.g,i=g.ids.indexOf(e.id),c=new THREE.Color(g.c),h={};c.getHSL(h);
  const surco=/surco|cisura/i.test(e.n)&&CORTEZA.has(g.id);
  return new THREE.Color().setHSL((h.h+((i*7)%5-2)*.014+1)%1,h.s*(surco?.72:.95),THREE.MathUtils.clamp(h.l+((i*5)%7-3)*.022-(surco?.09:0),.2,.88))}
function malla(id,lado,geo,extra={}){
  const e=E[id];if(!e)return;
  const col=extra.c?new THREE.Color(extra.c):tono(e);
  const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:col,roughness:.52,metalness:0,vertexColors:!!geo.attributes.color,side:THREE.DoubleSide}));
  if(/^(cb(\d.*|c\d)|vm.*)$/.test(id))laminillas(m.material);
  geo.computeBoundingSphere();geo.computeBoundingBox();
  const b=geo.boundingBox.getCenter(new THREE.Vector3());let c=b,d=1e9;const p=geo.attributes.position;
  // centro que cae sobre la propia pieza (las hay en forma de C)
  const me=new THREE.Vector3(),q=new THREE.Vector3();const pa=Math.max(1,p.count/400|0);let k=0;for(let i=0;i<p.count;i+=pa){me.add(q.fromBufferAttribute(p,i));k++}me.divideScalar(k);
  for(let i=0;i<p.count;i+=pa){q.fromBufferAttribute(p,i);const s=q.distanceToSquared(me);if(s<d){d=s;c=q.clone()}}
  Object.assign(m.userData,{e,lado,col,solido:m.material,cen:d>30?c:me.clone(),tam:geo.boundingSphere.radius,alfa:extra.alfa});
  m.visible=false;esc.add(m);mallas.push(m);e.m.push(m);return m}
let vol=null;
async function cargar(){
  const ix=await (await fetch('mallas.json')).json(),r=await fetch('cerebro.json');if(!r.ok)throw Error('Falta cerebro.json');
  // las mallas viajan como texto base64 (trozos de 60 000 bytes) para que carguen también en enlaces públicos
  const tot=ix.vol.o+ix.vol.d[0]*ix.vol.d[1]*ix.vol.d[2],rd=r.body.getReader(),td=new TextDecoder();let tx='',n=0;
  for(;;){const{done,value}=await rd.read();if(done)break;tx+=td.decode(value,{stream:true});n+=value.length;$('#carga b').style.width=Math.min(100,75*n/tot)+'%'}
  const buf=new Uint8Array(tot+16);n=0;for(const c of JSON.parse(tx)){const b=atob(c);for(let i=0;i<b.length;i++)buf[n++]=b.charCodeAt(i)}
  const A=buf.buffer,pal=REDES.map(x=>new THREE.Color(x[0]).convertLinearToSRGB());
  for(const[id,la,nv,nf,op,on,os,oi,oy]of ix.m){
    const g=new THREE.BufferGeometry(),P=new Float32Array(nv*3),q=new Int16Array(A,op,nv*3);for(let i=0;i<nv*3;i++)P[i]=q[i]/100;
    const S=new Uint8Array(A,os,nv),C=new Uint8Array(nv*3);for(let i=0;i<nv;i++){C[3*i]=S[i];C[3*i+1]=S[i]*.95;C[3*i+2]=S[i]*.94}
    g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(A,on,nv*3),3,true));
    g.setAttribute('color',new THREE.BufferAttribute(C,3,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(A,oi,nf*3),1));
    const m=malla(id,la,g);
    if(oy&&m){const Y=new Uint8Array(A,oy,nv),R=new Uint8Array(nv*3);for(let i=0;i<nv;i++){const c=Y[i]?pal[Y[i]-1]:{r:.5,g:.5,b:.5},s=S[i];R[3*i]=c.r*s;R[3*i+1]=c.g*s;R[3*i+2]=c.b*s}m.userData.red=new THREE.BufferAttribute(R,3,true);m.userData.nor=g.attributes.color}
  }
  const[a,b,c]=ix.vol.d,t=new THREE.Data3DTexture(new Uint8Array(A,ix.vol.o,a*b*c),a,b,c);t.format=THREE.RedFormat;t.minFilter=t.magFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;
  vol={o:new THREE.Vector3(...ix.vol.org),t:new THREE.Vector3(a*ix.vol.paso[0],b*ix.vol.paso[1],c*ix.vol.paso[2]),tex:t};
}
const ref=(p,s)=>[p[0]*s,p[1],p[2]];
const tubo=(pts,r,n=pts.length*5,k=8)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),n,r,k);
function bola(b,s){const g=new THREE.IcosahedronGeometry(1,3);g.scale(b[3],b[4],b[5]);g.translate(b[0]*s,b[1],b[2]);g.deleteAttribute('uv');g.computeVertexNormals();return g}
const limpia=g=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');return g};
function esquema(){
  const lados=o=>o.lados===1?[['M',1]]:[['L',1],['R',-1]];
  for(const id in NUCLEOS){const o=NUCLEOS[id];for(const[l,s]of lados(o))malla(id,l,mergeGeometries([...(o.bolas||[]).map(b=>suave(bola(b,s))),...(o.tubo?[limpia(tubo(o.tubo.map(p=>ref(p,s)),o.r))]:[])]),o)}
  for(const id in TUBOS){const o=TUBOS[id];for(const[l,s]of lados(o))malla(id,l,mergeGeometries([...o.t.map(t=>limpia(tubo(t.map(p=>ref(p,s)),o.r))),...(o.bolas||[]).map(b=>suave(bola(b,s)))]),o)}
  let sem=7;const az=()=>(sem=(sem*16807)%2147483647)/2147483647;
  for(const id in HACES){const o=HACES[id],hil=[];
    for(let i=0;i<o.n;i++){let v;do v=[az()*2-1,az()*2-1,az()*2-1];while(Math.hypot(...v)>1);hil.push(v)}
    for(const[l,s]of lados(o))malla(id,l,mergeGeometries(hil.map(v=>limpia(tubo(o.p.map(p=>ref([p[0]+v[0]*p[3],p[1]+v[1]*p[4],p[2]+v[2]*p[5]],s)),o.r,22,5)))),o)}
  const P=[],I=[];HOZ.forEach(([a,b],i)=>{P.push(0,a[0],a[1],0,b[0],b[1]);if(i)I.push(2*i-2,2*i-1,2*i,2*i,2*i-1,2*i+1)});
  const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(P,3));h.setIndex(I);h.computeVertexNormals();malla('hoz','M',h,{alfa:.75});
}
function suave(g){ // normales de elipsoide
  const p=g.attributes.position,n=g.attributes.normal,b=new THREE.Box3().setFromBufferAttribute(p),c=b.getCenter(new THREE.Vector3()),t=b.getSize(new THREE.Vector3()).multiplyScalar(.5),v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).sub(c).divide(t).divide(t).normalize();n.setXYZ(i,v.x,v.y,v.z)}return g}
// ---------- corte con resonancia
const corte={on:false,eje:0,pos:0,inv:false};let lam;
function crearLamina(){
  lam=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,uniforms:{t:{value:vol.tex},o:{value:vol.o},d:{value:vol.t}},
   vertexShader:'out vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:`precision highp float;precision highp sampler3D;in vec3 w;out vec4 c;uniform sampler3D t;uniform vec3 o,d;void main(){vec3 q=(w-o)/d;if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))discard;float v=texture(t,q).r;if(v<.16)discard;v=pow(smoothstep(.15,1.,v),1.5);c=vec4(mix(vec3(.16,.09,.09),vec3(1.,.94,.89),v),1.);}`}));
  lam.visible=false;esc.add(lam)}
function ponCorte(){
  lam.visible=corte.on;const a=corte.eje,s=corte.inv?1:-1;
  plano.normal.set(0,0,0).setComponent(a,s);plano.constant=-s*corte.pos;
  const c=vol.o.clone().addScaledVector(vol.t,.5);c.setComponent(a,corte.pos-s*.25);lam.position.copy(c);lam.scale.set(260,260,1);lam.rotation.set(0,0,0);
  if(a===0)lam.rotation.y=Math.PI/2;if(a===1)lam.rotation.x=Math.PI/2;
  const p=corte.on?[plano]:null;for(const m of mallas)if(!!m.userData.solido.clippingPlanes!==corte.on){m.userData.solido.clippingPlanes=p;m.userData.solido.needsUpdate=true}
  if(!!fant.clippingPlanes!==corte.on){fant.clippingPlanes=p;fant.needsUpdate=true}sucio=true}
// ---------- estado visible
const nivel={};let bloque=false,lado='A',color='partes',explo=0,foco=null,presetAct='fuera',soloLado=null,hover=null;
const CX=[...CORTEZA],TR=['mesencefalo','puente','bulbo'];
const PRE={
 fuera:['Por fuera',{2:[...CX,'cerebelo',...TR]}],
 dentro:['Por dentro',{1:[...CX,'cerebelo',...TR,'hipotalamo'],2:['hipocampo','ganglios','talamo']}],
 corte:['Corte',{2:[...CX,'cerebelo',...TR,'hipocampo','ganglios','talamo','hipotalamo']}],
 ganglios:['Ganglios y tálamo',{1:CX,2:['ganglios','talamo']}],
 limbico:['Límbico',{1:['frontal','parietal','temporal','occipital','hipotalamo'],2:['limbico','hipocampo']}],
 tronco:['Tronco y nervios',{1:[...TR,'hipotalamo'],2:['nervios']}],
 cables:['Tractos',{1:[...CX,...TR,'cerebelo'],2:['blanca']}],
 vasos:['Arterias y venas',{1:[...CX,...TR,'cerebelo'],2:['arterias','venas']}],
 liquido:['Ventrículos',{1:[...CX,...TR,'cerebelo'],2:['ventriculos']}],
 blanca:['Sin corteza',{2:['cerebelo',...TR]}]};
function preset(k){presetAct=k;for(const g of GR)nivel[g.id]=0;for(const n in PRE[k][1])for(const g of PRE[k][1][n])nivel[g]=+n;bloque=k==='blanca';corte.on=k==='corte';if(corte.on&&corte.pos===0)corte.pos=-4;foco=null;soloLado=null;ponCorte();pinta();botones()}
function pinta(){
  const f=foco&&new Set(foco),fe=f&&foco.map(i=>E[i]);
  const sup=f&&!circ&&fe.every(e=>(CORTEZA.has(e.g.id)||/^(cb(\d|c)|vm)/.test(e.id)||['mesen','puente','bulbo'].includes(e.id))&&!OCULTA.has(e.id));
  const chico=f&&!sup&&foco.length===1&&fe[0].m[0].userData.tam<16;fant.uniforms.f.value=chico?.45:f?.8:1;
  for(const m of mallas){
    const u=m.userData,e=u.e,en=f?.has(e.id);let v=nivel[e.g.id]||0,x=env(e);if(e.id==='wm')v=bloque?2:0;
    let modo=v===0?0:v===1&&x?1:2; // 0 oculto, 1 fantasma, 2 sólido, 3 vecino tenue
    if(f){if(en)modo=2;
      else if(sup)modo=CORTEZA.has(e.g.id)||e.g.id==='cerebelo'||TR.includes(e.g.id)&&x?2:modo;
      else if(e.id==='wm'||e.id==='cbwm'||e.g.id==='venas')modo=0;
      else if(x)modo=1;
      else modo=fe.some(y=>y.g===e.g)&&foco.length<2&&!['blanca','nervios','arterias'].includes(e.g.id)?3:0}
    if(soloLado&&!modo&&(e.g.id==='talamo'||e.g.id==='hipotalamo'||/^(cc.|cant|fornix)$/.test(e.id)))modo=2;
    if(lado!=='A'&&u.lado!=='M'&&u.lado!==lado&&!(en&&f&&foco.length>1&&circ))modo=0;
    if(soloLado&&u.lado!=='M'&&u.lado!==soloLado)modo=0;
    m.visible=modo>0;m.userData.modo=modo;if(!modo)continue;
    if(modo===1){m.material=fant;m.renderOrder=5;continue}
    m.material=u.solido;m.renderOrder=0;const a=modo===3?.2:u.alfa&&!en?u.alfa:1;u.solido.depthWrite=modo!==3;if(u.solido.transparent!==a<1){u.solido.transparent=a<1;u.solido.needsUpdate=true}u.solido.opacity=a;
    if(u.red){const b=color==='redes'?u.red:u.nor;if(m.geometry.attributes.color!==b)m.geometry.setAttribute('color',b)}
    const c=u.solido.color;
    if(color==='redes'&&u.red)c.set('#fff');else if(color==='natural'&&x)c.set(e.g.id==='cerebelo'?'#d99a86':CORTEZA.has(e.g.id)?'#eeb5a3':'#efd9c3');else if(color==='lobulos')c.set(e.g.c);else c.copy(u.col);
    if(f&&!en)c.lerp(new THREE.Color('#a9a29b'),.72);
    u.solido.emissive.set(en&&foco.length<2?'#e4523f':'#000');u.solido.emissiveIntensity=.42;
  }
  for(const m of mallas){const d=m.userData.cen.clone().sub(CEN);m.position.copy(d.multiplyScalar(explo*.55))}
  etiquetas();sucio=true}
// ---------- cámara
let vuelo=null;
function volar(dir,dist,obj){
  const d=dir.clone().normalize();if(Math.abs(d.z)>.995)d.y-=.02*Math.sign(d.z||1);
  const asp=cam.aspect<1?1/cam.aspect**.85:1,a={p:cam.position.clone(),t:ctr.target.clone()},fin=obj.clone().addScaledVector(d.normalize(),dist*asp);
  const t0=performance.now(),dur=quieto?1:750;vuelo=()=>{const k=Math.min(1,(performance.now()-t0)/dur),s=k*k*(3-2*k);
    ctr.target.lerpVectors(a.t,obj,s);const r0=a.p.clone().sub(a.t),r1=fin.clone().sub(obj);const l=r0.length()*(1-s)+r1.length()*s;cam.position.copy(r0.normalize().lerp(r1.normalize(),s).normalize().multiplyScalar(l)).add(ctr.target);if(k===1)vuelo=null};vuelo.fin=[fin,obj.clone()];sucio=true}
const VIS={izq:['Izquierda',[-1,.05,.06]],der:['Derecha',[1,.05,.06]],del:['Delante',[0,1,.08]],det:['Detrás',[0,-1,.1]],arr:['Arriba',[0,-.02,1]],aba:['Abajo',[0,.02,-1]],med:['Cara medial',[1,.02,.05]]};
function vista(k){soloLado=k==='med'?'L':null;if(k!=='med'||foco)foco=k==='med'?null:foco;pinta();volar(new THREE.Vector3(...VIS[k][1]),430,CEN)}
function enfoca(ids){
  const ms=ids.flatMap(i=>E[i].m).filter(m=>lado==='A'||m.userData.lado==='M'||m.userData.lado===lado);if(!ms.length)return;
  if(corte.on){const f=foco;preset('dentro');$('#ajustes').hidden=true;botones();foco=f}
  const m0=ms[0],e=m0.userData.e,pl=lado==='R'?'R':'L';soloLado=null;
  if(ids.length===1&&CORTEZA.has(e.g.id)){
    const m=ms.find(x=>x.userData.lado===pl)||m0,s=m.userData.lado==='L'?-1:1,N=m.geometry.attributes.normal,a=new THREE.Vector3(),q=new THREE.Vector3();for(let i=0;i<N.count;i+=3)a.add(q.fromBufferAttribute(N,i));a.normalize();
    const c=m.userData.cen,out=c.clone().sub(new THREE.Vector3(s*22,-18,8)).normalize();
    const medial=Math.abs(c.x)<16&&Math.abs(c.y+15)<88;
    let d;if(OCULTA.has(e.id))d=new THREE.Vector3(s,.15,.35);else if(medial){soloLado=m.userData.lado;d=new THREE.Vector3(-s,c.y>40?.25:c.y<-60?-.25:0,c.z>50?.35:c.z<-10?-.35:.06)}else d=a.multiplyScalar(.6).add(out);
    pinta();volar(d,410,CEN);return}
  const b=new THREE.Box3();for(const m of ms)b.expandByObject(m);const c=b.getCenter(new THREE.Vector3()),t=b.getSize(new THREE.Vector3()).length();
  const pos=c.y<-45&&/^(cb|vm)/.test(e.id)?new THREE.Vector3(-.45,-1,c.z<-45?-.45:.3):new THREE.Vector3(-.8,.62,.28);
  if(['csup','cinf','pineal','n4','k4'].includes(e.id))pos.set(-.5,-1,.35);if(['arterias','hipotalamo'].includes(e.g.id))pos.set(-.75,.8,-.3);
  pinta();volar(pos,THREE.MathUtils.clamp(t*4.2,190,430),t<90?c.lerp(CEN,.15):c.lerp(CEN,.5))}
// ---------- etiquetas
const et=$('#etiq');let marcas=[];
function etiquetas(){et.textContent='';marcas=[];if(!foco||prueba)return;
  for(const id of foco.slice(0,9)){const l=E[id].m.filter(m=>m.visible),m=l.find(m=>m.userData.lado===(soloLado||(circ?circ.lado:lado==='A'?'L':lado)))||l[0];if(!m)continue;const s=document.createElement('span');s.textContent=E[id].n;et.append(s);marcas.push([s,m])}}
const v3=new THREE.Vector3();
function colocar(){const w=visor.clientWidth,h=visor.clientHeight,y0=[];for(const[s,m]of marcas){v3.copy(m.userData.cen).add(m.position).project(cam);let x=(v3.x+1)/2*w+12,y=(1-v3.y)/2*h-30;s._w??=s.offsetWidth;x=Math.max(6,Math.min(w-s._w-6,x));for(const q of y0)if(Math.abs(q[1]-y)<26&&x<q[0]+q[2]&&q[0]<x+s._w)y=q[1]+27;y0.push([x,y,s._w]);s.style.transform=`translate(${x|0}px,${y|0}px)`}}
// ---------- impulso animado
let circ=null,ruta=null;const grupo=new THREE.Group();esc.add(grupo);
function impulso(r,l){grupo.clear();ruta=null;if(!r)return;const pts=[];
  for(const x of r){const[id,s]=x.split(':');const sd=s||l,m=E[id].m.find(m=>m.userData.lado===sd)||E[id].m[0];
    if(HACES[id]){let q=HACES[id].p.map(p=>new THREE.Vector3(p[0]*(sd==='R'?-1:1),p[1],p[2]));const u=pts.at(-1);if(u&&u.distanceTo(q[0])>u.distanceTo(q.at(-1)))q.reverse();pts.push(...q)}
    else pts.push(m.userData.cen.clone())}
  const lim=pts.filter((p,i)=>!i||p.distanceTo(pts[i-1])>1.5);if(lim.length<2){return}
  const c=new THREE.CatmullRomCurve3(lim,false,'centripetal'),mat=new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.55,depthTest:false});
  const lin=new THREE.Mesh(new THREE.TubeGeometry(c,lim.length*14,.45,6),mat);lin.renderOrder=9;grupo.add(lin);
  const g=new THREE.SphereGeometry(1.9,14,10),b=[];for(let i=0;i<4;i++){const s=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:'#ffef9e',depthTest:false}));s.renderOrder=10;grupo.add(s);b.push(s)}
  ruta={c,b,d:Math.max(1600,c.getLength()*17)};sucio=true}
// ---------- bucle (solo dibuja si algo cambia)
function medir(){const w=visor.clientWidth,h=visor.clientHeight;if(!w||!h)return;ren.setSize(w,h);cam.aspect=w/h;const col=innerWidth<861;cam.setViewOffset(w,h,0,col?h*.07:h*.05,w,h);cam.updateProjectionMatrix();sucio=true}
const roV=new ResizeObserver(medir);roV.observe(visor);
function bucle(t){requestAnimationFrame(bucle);if(vuelo){vuelo();sucio=true}ctr.update();
  if(ruta){ruta.b.forEach((s,i)=>s.position.copy(ruta.c.getPointAt(quieto?(i+1)/4:(t/ruta.d+i/4)%1)));if(!quieto)sucio=true}
  if(!sucio)return;sucio=false;ren.render(esc,cam);colocar()}
// ---------- tocar
const ray=new THREE.Raycaster(),mou=new THREE.Vector2();
function toca(ev){const r=ren.domElement.getBoundingClientRect();mou.set((ev.clientX-r.left)/r.width*2-1,1-(ev.clientY-r.top)/r.height*2);ray.setFromCamera(mou,cam);
  const ok=h=>!corte.on||plano.distanceToPoint(h.point)>=-.01,vis=mallas.filter(m=>m.visible);
  let h=ray.intersectObjects(vis.filter(m=>m.userData.modo===2),false).find(ok);
  if(corte.on){const l=ray.intersectObject(lam)[0];if(l&&(!h||l.distance<h.distance)){const e=cercana(l.point);if(e)return e}}
  h??=ray.intersectObjects(vis.filter(m=>m.userData.modo===1),false).find(ok);return h?.object.userData}
function cercana(p){let d=49,o=null;const q=new THREE.Vector3();for(const m of mallas){const u=m.userData;if(u.e.id==='wm'||u.e.id==='cbwm'||['venas','arterias'].includes(u.e.g.id)||HACES[u.e.id])continue;const s=m.geometry.boundingSphere;if(s.center.distanceTo(p)>s.radius+7)continue;const P=m.geometry.attributes.position,k=env(u.e)?1.6:1;for(let i=0;i<P.count;i+=2){const a=q.fromBufferAttribute(P,i).distanceToSquared(p)*k;if(a<d){d=a;o=u}}}return o}
let ab=null;const cv=ren.domElement;
cv.addEventListener('pointerdown',e=>{ab=[e.clientX,e.clientY];vuelo=null});
cv.addEventListener('pointerup',e=>{if(!ab||Math.hypot(e.clientX-ab[0],e.clientY-ab[1])>7)return;ab=null;const u=toca(e);if(prueba?.tipo==='busca')return responde(u?.e.id);if(prueba)return;if(u)abrir(u.e.id,false);else if(foco&&!circ){foco=null;soloLado=null;pinta()}});
let tm=0;const sob=document.createElement('span');sob.className='sobre';
cv.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.buttons||prueba||performance.now()-tm<70)return;tm=performance.now();const u=toca(e);if(!u){sob.remove();return}const r=visor.getBoundingClientRect();sob.textContent=u.e.n;et.append(sob);sob.style.transform=`translate(${Math.min(r.width-sob.offsetWidth-6,e.clientX-r.left+14)|0}px,${e.clientY-r.top+14|0}px)`});
cv.addEventListener('pointerleave',()=>sob.remove());
// ---------- controles
function botones(){
  $('#presets').innerHTML=Object.entries(PRE).map(([k,v])=>`<button data-p="${k}" aria-pressed="${k===presetAct}">${v[0]}</button>`).join('');
  $('#vistas').innerHTML=`<button id="aj" aria-expanded="${!$('#ajustes').hidden}" aria-pressed="${!$('#ajustes').hidden}">Ajustes</button>`+Object.entries(VIS).map(([k,v])=>`<button data-v="${k}">${v[0]}</button>`).join('');
  const r=[[-65,65],[-100,68],[-60,75]][corte.eje],sel=(id,ops,v)=>`<select id="${id}">${ops.map(([a,b])=>`<option value="${a}"${a==v?' selected':''}>${b}</option>`).join('')}</select>`;
  $('#ajustes').innerHTML=`<label>Hemisferio ${sel('s-lado',[['A','Los dos'],['L','Solo izquierdo'],['R','Solo derecho']],lado)}</label><label>Colores ${sel('s-col',[['partes','Cada parte'],['lobulos','Por regiones'],['natural','Natural'],['redes','Redes funcionales']],color)}</label><label>Separar piezas <input type="range" id="s-exp" min="0" max="1" step=".01" value="${explo}"></label>`+(corte.on?`<label>Plano ${sel('s-eje',[[0,'Sagital'],[1,'Coronal'],[2,'Axial']],corte.eje)}</label><label>Posición <input type="range" id="s-pos" min="${r[0]}" max="${r[1]}" step=".5" value="${corte.pos}"></label><button class="b" id="s-inv">Cortar por el otro lado</button>`:'')}
$('#presets').onclick=e=>{const k=e.target.dataset.p;if(!k||!listo)return;const enC=circ;salirCirc();preset(k);if(enC)circuitos();if(prueba&&/nombra|vista/.test(prueba.tipo)){foco=[prueba.bien];pinta()}if(k!=='corte'&&!$('#ajustes').hidden){$('#ajustes').hidden=true;botones()}if(k==='corte'){$('#ajustes').hidden=innerWidth<861;botones();volar(new THREE.Vector3(1,.35,.25),430,CEN)}else volar(new THREE.Vector3(...({tronco:[-.9,.6,-.1],vasos:[-.8,.7,-.25],limbico:[-.9,.5,.2]}[k]||[-.85,.5,.3])),k==='tronco'?270:430,k==='tronco'?new THREE.Vector3(0,-20,-32):CEN)};
$('#vistas').onclick=e=>{if(!listo)return;if(e.target.id==='aj'){$('#ajustes').hidden=!$('#ajustes').hidden;botones()}else if(e.target.dataset.v)vista(e.target.dataset.v)};
$('#ajustes').addEventListener('input',e=>{const v=e.target.value;switch(e.target.id){case's-lado':lado=v;soloLado=null;pinta();break;case's-col':color=v;pinta();break;case's-exp':explo=+v;pinta();break;case's-pos':corte.pos=+v;ponCorte();break;case's-eje':corte.eje=+v;corte.pos=[-4,-18,4][v];corte.inv=false;ponCorte();botones();volar(new THREE.Vector3(...[[1,.35,.25],[-.3,1,.25],[-.25,-.5,1]][v]),430,CEN)}});
$('#ajustes').addEventListener('click',e=>{if(e.target.id==='s-inv'){corte.inv=!corte.inv;ponCorte();cam.position.sub(ctr.target).setComponent(corte.eje,-cam.position.clone().sub(ctr.target).getComponent(corte.eje)).add(ctr.target);sucio=true}});
// ---------- panel
const C=$('#cuerpo');let pila=[],tab='partes',listo=false;
const guarda={get:k=>{try{return JSON.parse(localStorage.getItem('cerebro3d.'+k))}catch{return null}},set:(k,v)=>{try{localStorage.setItem('cerebro3d.'+k,JSON.stringify(v))}catch{}}};
const sabe=new Set(guarda.get('sabe')||[]);let abierto=new Set(['frontal']),texto='';
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const item=e=>`<button class="it${sabe.has(e.id)?' ok':''}" data-id="${e.id}">${e.n}${e.s?`<small>${e.s}</small>`:''}</button>`;
function ir(t){tab=t;pila=[];salirCirc();finTest();$$('nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));C.scrollTop=0;({partes:lista,circuitos,aprender,test})[t]()}
$('nav').onclick=e=>e.target.dataset.t&&ir(e.target.dataset.t);
function lista(){const n=Object.keys(E).length;
  C.innerHTML=`<input id="busca" type="search" placeholder="Busca: memoria, área 17, afasia…" aria-label="Buscar una estructura o función" value="${texto.replace(/"/g,'&quot;')}"><p class="sub">${n} estructuras. Toca cualquiera en el modelo. Llevas ${sabe.size} aprendidas.</p><div id="lis"></div><p class="nota">Las fichas marcadas como «posición esquemática», «trayecto esquemático» o «límites aproximados» no salen de un escáner: están colocadas a mano en su sitio aproximado. Material de estudio, no de diagnóstico.</p><details><summary>De dónde sale el modelo</summary><p class="nota">Corteza: fsaverage de FreeSurfer con la división de Destrieux (2010) y redes de Yeo (2011). Núcleos profundos: atlas MASSP 2.0 (Bazin y col., CC BY 4.0). Cerebelo: Diedrichsen y col. (2009, CC BY). Resonancia: plantilla MNI ICBM 152 2009c, vía TemplateFlow. Vasos, tronco, ventrículos e hipófisis: BodyParts3D, © The Database Center for Life Science, CC BY 4.0. Las mallas se han alineado, simplificado y divididas en partes.</p><p class="nota">Cifras contrastadas con Azevedo y col. (2009), StatPearls (líquido cefalorraquídeo), Stoodley y Schmahmann (2010, cerebelo), Tremblay y Dick (2016, lenguaje) y Atilgan y col. (2022, claustro). El resto de las fichas es neuroanatomía general de manual.</p></details>`;
  pintaLista()}
function pintaLista(){const q=norm(texto.trim());
  $('#lis').innerHTML=q?(()=>{const p=q.split(/\s+/),r=Object.values(E).map(e=>{const a=norm(e.n+' '+e.s),b=norm([e.D,e.F,e.C,e.L].join(' '));return[e,p.every(x=>a.includes(x))?2:p.every(x=>(a+b).includes(x))?1:0]}).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);return r.length?r.slice(0,60).map(x=>item(x[0])).join(''):'<p>No aparece. Prueba con una función («equilibrio») o un síntoma («temblor»).</p>'})()
  :GR.map(g=>`<details data-g="${g.id}"${abierto.has(g.id)?' open':''}><summary><span class="mota" style="background:${g.c}"></span>${g.n}<small>${g.ids.filter(i=>sabe.has(i)).length}/${g.ids.length}</small></summary><div class="capa">${['Oculta','Rayos X','Sólida'].map((t,i)=>`<button data-niv="${i}" aria-pressed="${nivel[g.id]===i}">${t}</button>`).join('')}</div>${g.ids.map(i=>item(E[i])).join('')}</details>`).join('')}
C.addEventListener('input',e=>{if(e.target.id==='busca'){texto=e.target.value;pintaLista()}});
C.addEventListener('toggle',e=>{const g=e.target.dataset?.g;if(g)e.target.open?abierto.add(g):abierto.delete(g)},true);
// nombres de otras estructuras dentro del texto → enlaces
const ENL=[['hipocampo','ca1'],['amígdala','amgb'],['núcleo mediodorsal','tmd'],['tálamo anterior','tant'],['accumbens','accumbens'],['locus coeruleus','locus'],['colículo superior','csup'],['colículo inferior','cinf'],['área tegmental ventral','atv'],['fascículo uncinado','tunc'],['arqueado','tarc'],['cuerpos mamilares','mamilar'],['fórnix','fornix'],['pulvinar','tpul'],['precúneo','ctx30'],['giro de Heschl','ctx33'],['giro postcentral','ctx28'],['lemnisco medial','tlem'],['núcleo solitario','ksol'],['sustancia gris periacueductal','sgpa'],['globo pálido interno','gpi'],['subtalámico','stn'],['putamen','putamen'],['núcleo rojo','rojo'],['radiación óptica','trop'],['estría terminal','stterm'],['tracto espinotalámico','tesp'],['quiasma','quiasma'],['hipotálamo','hipot'],['acueducto','acued'],['oliva inferior','oliva'],['cápsula interna','cip'],['ínsula anterior','ctx18'],['sustancia negra','sn'],['habénula','habenula']];
function enl(t,id){if(!t)return'';const ya=[];for(const[a,b]of ENL){if(b===id)continue;const i=t.indexOf(a);if(i<0||ya.some(y=>i<y[1]&&i+a.length>y[0]))continue;ya.push([i,i+a.length,b])}ya.sort((a,b)=>b[0]-a[0]);for(const[i,j,b]of ya)t=t.slice(0,i)+`<button class="lin" data-id="${b}">${t.slice(i,j)}</button>`+t.slice(j);return t}
// flecha de volver: cada ficha recuerda la pantalla y la vista del modelo desde las que se abrió
const enFicha=()=>!!C.querySelector('[data-a=atras]');
function foto(){const[p,o]=vuelo?.fin||[cam.position,ctr.target];return{tab,circ,prueba,foco,soloLado,presetAct,bloque,nivel:{...nivel},corte:{...corte},p:p.clone(),o:o.clone(),id:enFicha()?C.dataset.id:'',sc:C.scrollTop,nodos:[...C.childNodes]}}
function atras(){const s=pila.pop();if(!s){foco=null;soloLado=null;pinta();lista();C.scrollTop=0;return}
  ({tab,circ,prueba,foco,soloLado,presetAct,bloque}=s);Object.assign(nivel,s.nivel);Object.assign(corte,s.corte);
  $$('nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===tab));ponCorte();pinta();botones();
  if(circ)impulso(circ.c.p[circ.n].r,circ.lado);
  C.replaceChildren(...s.nodos);if($('#lis'))lista();C.querySelectorAll('.it').forEach(b=>b.classList.toggle('ok',sabe.has(b.dataset.id)));
  C.dataset.id=s.id;C.scrollTop=s.sc;try{history.replaceState(null,'',s.id?'#'+s.id:location.pathname+location.search)}catch{}
  const d=s.p.clone().sub(s.o);volar(d,d.length()/(cam.aspect<1?1/cam.aspect**.85:1),s.o)}
function abrir(id,vuela=true,lateral=false){const e=E[id];if(!e||!listo)return;
  const p=lateral||enFicha()&&C.dataset.id===id?pila:[...pila,foto()].slice(-60);if(tab!=='partes'||circ)ir('partes');pila=p;foco=[id];
  if(vuela)enfoca([id]);else pinta();
  const g=e.g.ids,i=g.indexOf(id);
  C.innerHTML=`<div class="vuelta"><button data-a="atras" aria-label="Volver atrás"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button><button class="lin" data-a="volver">Todas las partes</button></div><p class="sub"><span class="mota" style="display:inline-block;background:${e.g.c};vertical-align:-2px"></span> ${e.g.n}</p><h2>${e.n}</h2>${e.s?`<p class="sub">${e.s}</p>`:''}<dl class="f">${[['D','Dónde está'],['F','Qué hace'],['C','Con qué se conecta']].map(([k,t])=>e[k]?`<dt>${t}</dt><dd>${enl(e[k],id)}</dd>`:'').join('')}${e.L?`<div class="les"><dt>Si se daña</dt><dd>${enl(e.L,id)}</dd></div>`:''}${e.T?`<div class="tru"><dt>Truco para recordarlo</dt><dd>${e.T}</dd></div>`:''}</dl><div class="acc"><button class="b p" data-a="se">${sabe.has(id)?'Aprendida ✓':'Ya me la sé'}</button><button class="b" data-a="centra">Centrar</button><button class="b" data-lat="1" data-id="${g[(i+g.length-1)%g.length]}">Anterior</button><button class="b" data-lat="1" data-id="${g[(i+1)%g.length]}">Siguiente</button></div>${(c=>c.length?`<h3>Aparece en</h3>${c.map(c=>`<button class="circ" data-c="${c.id}"><b>${c.n}</b><small>${c.s}</small></button>`).join('')}`:'')(CIRCUITOS.filter(c=>c.p.some(p=>p.i.includes(id))))}`;
  C.scrollTop=0;C.dataset.id=id;try{history.replaceState(null,'','#'+id)}catch{}}
C.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.niv){nivel[b.closest('details').dataset.g]=+d.niv;foco=null;presetAct='';pinta();botones();b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));return}
  if(d.id)return abrir(d.id,true,!!d.lat);if(d.c)return empieza(d.c);if(d.v){foco=TEMAS[d.v].v;enfoca(foco);return}
  if(d.red){preset('fuera');color='redes';pinta();botones();return}
  switch(d.a){case'atras':atras();break;case'volver':pila=[];foco=null;soloLado=null;pinta();lista();break;case'centra':enfoca([C.dataset.id]);break;
   case'se':{const i=C.dataset.id;sabe.has(i)?sabe.delete(i):sabe.add(i);guarda.set('sabe',[...sabe]);b.textContent=sabe.has(i)?'Aprendida ✓':'Ya me la sé';break}
   case'ant':paso(circ.n-1);break;case'sig':circ.n+1<circ.c.p.length?paso(circ.n+1):ir('circuitos');break;case'circs':ir('circuitos')}
  if(d.q)pregunta(d.q);if(d.op)responde(d.op,b)});
// ---------- circuitos
function circuitos(){C.innerHTML=`<h2>Cómo funciona</h2><p>Elige un circuito y sigue la señal paso a paso en el modelo.</p>${CIRCUITOS.map(c=>`<button class="circ" data-c="${c.id}"><b>${c.n}</b><small>${c.s}</small></button>`).join('')}`}
function empieza(id){if(!listo)return;if(tab!=='circuitos'){ir('circuitos')}finTest();if(presetAct!=='dentro')preset('dentro');lado='A';explo=0;botones();const c=CIRCUITOS.find(c=>c.id===id);circ={c,n:0,lado:c.lado};const s=c.lado==='R'?1:-1;volar(new THREE.Vector3(s*.95,.42,.25),400,CEN);paso(0)}
function paso(n){if(n<0)return;const{c}=circ;circ.n=n;const p=c.p[n];foco=p.i;soloLado=null;pinta();impulso(p.r,c.lado);
  C.innerHTML=`<button class="lin" data-a="circs">Todos los circuitos</button><h2 style="margin-top:14px">${c.n}</h2><p class="sub">${c.s}</p><div class="pasos" role="img" aria-label="Paso ${n+1} de ${c.p.length}">${c.p.map((_,i)=>`<i class="${i<=n?'y':''}"></i>`).join('')}</div><p class="paso">${p.t}</p><div class="acc"><button class="b" data-a="ant"${n?'':' disabled'}>Atrás</button><button class="b p" data-a="sig">${n+1<c.p.length?'Siguiente paso':'Terminar'}</button></div><h3>En este paso</h3>${p.i.map(i=>item(E[i])).join('')}`;C.scrollTop=0}
function salirCirc(){if(circ){circ=null;impulso(null);foco=null;if(listo)pinta()}}
// ---------- lecciones
function aprender(){C.innerHTML=`<h2>Lo básico para entenderlo todo</h2><p class="sub">Diez lecciones cortas.</p>${TEMAS.map((t,i)=>`<details${i?'':' open'}><summary>${t.t}</summary>${t.h}${t.v.length?`<div class="acc"><button class="b" data-v="${i}">Ver en el modelo</button></div>`:t.redes?'<div class="acc"><button class="b" data-red="1">Colorear redes en el modelo</button></div>':''}</details>`).join('')}`;
  $('.redes').innerHTML=REDES.map(r=>`<li><span class="mota" style="background:${r[0]}"></span><b>${r[1]}:</b> ${r[2]}</li>`).join('')}
// ---------- test
let prueba=null,amb='';const pts=guarda.get('puntos')||{b:0,t:0};
const azar=a=>a[Math.random()*a.length|0],baraja=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
function marcador(){return`<p class="sub" id="marca">${pts.t?`Aciertos: ${pts.b} de ${pts.t} (${Math.round(100*pts.b/pts.t)} %)`:'Aún no has respondido ninguna.'}</p>`}
function test(){C.innerHTML=`<h2>Ponte a prueba</h2>${marcador()}<h3>Tema</h3><select id="amb" aria-label="Tema del test"><option value="">Todo el cerebro</option>${GR.map(g=>`<option value="${g.id}"${g.id===amb?' selected':''}>${g.n}</option>`).join('')}</select><h3>Tipo de pregunta</h3>${[['nombra','¿Cómo se llama?','Se ilumina una parte y eliges su nombre'],['busca','Encuéntrala','Tócala en el modelo'],['funcion','¿Quién hace esto?','Lees la función y eliges la estructura'],['caso','Casos clínicos','Un paciente, una lesión: ¿dónde está? (usa todo el cerebro)']].map(([k,a,b])=>`<button class="circ" data-q="${k}"><b>${a}</b><small>${b}</small></button>`).join('')}`;$('#amb').onchange=e=>amb=e.target.value}
function finTest(){if(prueba){prueba=null;foco=null;if(listo)pinta()}}
const tapa=(t,e)=>{for(const w of e.n.split(/[\s,():]+/).filter(w=>w.length>4&&!/^(giro|surco|núcleo|arteria|lóbulo|parte|lobulillo|nervio|cuerpo|corteza|superior|inferior|anterior|posterior|medial|lateral|medio)$/i.test(w)))t=t.replace(new RegExp(w,'gi'),'…');return t};
function pregunta(tipo){if(!listo)return;let bien,op,enun,ex='';
  if(tipo==='caso'){let c;do c=azar(CASOS);while(prueba?.caso===c);bien=c[1];op=baraja([c[1],...c[3]]);enun=c[0];ex=c[2];prueba={tipo,bien,ex,caso:c}}
  else{const l=Object.values(E).filter(e=>(!amb||e.g.id===amb)&&e.m.length&&(tipo!=='busca'||!/^(wm|cbwm|ccentral|fmonro|infund)$/.test(e.id))&&(tipo!=='funcion'||e.F?.length>45));
    let e;do e=azar(l);while(l.length>1&&prueba?.bien===e.id);bien=e.id;const otros=baraja(e.g.ids.filter(i=>i!==bien&&E[i].n!==e.n)).slice(0,3);while(otros.length<3){const x=azar(Object.keys(E));if(x!==bien&&!otros.includes(x))otros.push(x)}
    op=baraja([bien,...otros]);enun=tipo==='funcion'?tapa(e.F,e):'';prueba={tipo,bien,ex:e.F}}
  const e=E[bien];presetAct='';impulso(null);
  if(tipo==='nombra'){if(lado!=='A')lado='A';foco=[bien];enfoca([bien])}
  else{foco=null;soloLado=null;
    if(tipo==='busca'){preset(CORTEZA.has(e.g.id)&&!OCULTA.has(bien)||/^(cb(\d|c)|vm)/.test(bien)?'fuera':'dentro');for(const g of CX)nivel[g]=OCULTA.has(bien)?(g===e.g.id?2:0):nivel[g];if(!CORTEZA.has(e.g.id)&&!/^(cb(\d|c)|vm)/.test(bien)){for(const g of GR)nivel[g.id]=CORTEZA.has(g.id)?1:0;nivel[e.g.id]=env(e)?2:1;for(const t of TR)nivel[t]||=1}pinta();botones();volar(new THREE.Vector3(-.85,.5,.3),CORTEZA.has(e.g.id)||e.g.id==='cerebelo'?430:330,CEN)}
    else{preset('fuera');volar(new THREE.Vector3(-.85,.5,.3),430,CEN)}}
  C.innerHTML=`<button class="lin" data-t2="1" onclick="document.querySelector('[data-t=test]').click()">Salir del test</button>${marcador()}<h2 style="font-size:24px;margin:10px 0">${tipo==='nombra'?'¿Cómo se llama la parte iluminada?':tipo==='busca'?`Toca en el modelo: ${e.n}`:tipo==='funcion'?'¿Qué estructura hace esto?':'¿Dónde está el problema?'}</h2>${enun?`<p class="paso" style="min-height:0">${enun}</p>`:''}${tipo==='busca'?`<p class="sub">Gira el modelo si hace falta. Está en: ${e.g.n}.</p><div class="acc"><button class="b" data-op="nose">No la encuentro</button></div>`:op.map(i=>`<button class="op" data-op="${i}">${E[i].n}</button>`).join('')}<div id="sol"></div>`;C.scrollTop=0}
function responde(id,b){if(!prueba||prueba.hecha||!id)return;const p=prueba,ok=id===p.bien;p.hecha=true;pts.t++;if(ok)pts.b++;guarda.set('puntos',pts);
  $$('.op').forEach(o=>{if(o.dataset.op===p.bien)o.classList.add('si');else if(o===b)o.classList.add('no')});
  const t=p.tipo;prueba={...p,tipo:'vista'};foco=[p.bien];enfoca([p.bien]);
  $('#marca').outerHTML=marcador();$('#sol').innerHTML=`<h3>${ok?'Correcto':`Era: ${E[p.bien].n}`}</h3>${!ok&&t==='busca'&&E[id]?`<p class="sub">Has tocado: ${E[id].n}</p>`:''}<p>${p.ex||E[p.bien].D}</p><div class="acc"><button class="b p" data-q="${t}">Otra pregunta</button><button class="b" data-id="${p.bien}">Ver ficha</button></div>`;$('#sol').scrollIntoView({block:'nearest'})}
// ---------- inicio
ir('partes');botones();
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(E[h]&&C.dataset.id!==h)abrir(h)});
addEventListener('keydown',e=>{if(e.target.matches('input,select'))return;if(circ&&e.key==='ArrowRight')C.querySelector('[data-a=sig]')?.click();if(circ&&e.key==='ArrowLeft')C.querySelector('[data-a=ant]')?.click()});
cargar().then(()=>{esquema();crearLamina();listo=true;$('#carga').remove();preset('fuera');if(tab==='partes')pintaLista();medir();
  const a=cam.aspect<1?1/cam.aspect**.85:1;cam.position.copy(CEN).addScaledVector(new THREE.Vector3(-.86,.48,.24).normalize(),430*a);requestAnimationFrame(bucle);const h=location.hash.slice(1);if(E[h])abrir(h);window.__atlas={E,mallas,abrir,empieza,ren}})
 .catch(e=>{console.error(e);$('#carga').innerHTML='<span>No se ha podido cargar el modelo 3D. Recarga la página; las fichas y lecciones sí funcionan.</span>'});

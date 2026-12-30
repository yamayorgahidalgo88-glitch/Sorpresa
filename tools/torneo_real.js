// Torneo REALISTA (29-12). Uso: PARTE=k/n node tools/torneo_real.js duel|team N salida.json estrellas
// Cada personaje empieza donde lo pondría el juego (autoTile): los de alcance 1 en primera fila y el resto en la fila desde la que su básico llega a la primera fila rival (2 → 2.ª, 3 → 3.ª, 4 o más e Intian → la del fondo).
// team: 5 contra 5, mismo elixir (±1), de 2 a 3 que aguanten delante en cada equipo; todos juegan las mismas veces (se eligen siempre los que menos llevan).
// FORCE=pyro (o varios: FORCE=rix,peipo): juegan todas las partidas, repartidos al azar entre los dos equipos (para afinar rápido). CAMBIA='{"rix":{"hp":800}}' prueba números sin tocar el juego.
// duel: todos contra todos, 4 veces cada pareja (cambiando de lado y con una columna de diferencia).
const {chromium}=require('playwright');const fs=require('fs');
const [mode,N,out,ST]=process.argv.slice(2);const STARS=+(ST||2);
const SRC=fs.readFileSync(__dirname+'/../bestiario/js/game.js','utf8'),COSTS={};for(const m of SRC.matchAll(/^  (\w+): \{ name: '[^']*', cost: (\d+)/gm))if(+m[2]>0)COSTS[m[1]]=+m[2];const CH=Object.keys(COSTS);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.addInitScript(()=>localStorage.setItem('bdb_progreso_v1',JSON.stringify({name:'Tester'})));
await p.goto('http://localhost:'+(process.env.PUERTO||8124)+'/index.html');await p.addStyleTag({content:'#nameGate,.overlay{display:none!important}'});await p.waitForTimeout(3000);
await p.evaluate(()=>window.__game.setSpeed(0));if(process.env.CAMBIA)await p.evaluate(o=>{for(const t in o)Object.assign(window.__game.CHARS[t],o[t])},JSON.parse(process.env.CAMBIA));
const cost=await p.evaluate(()=>{const o={};const T=window.__game.TYPES;return null});
async function battle(P,E){ // P,E: [{t,c,r}]
  await p.evaluate(([P,E,S])=>window.__game.sandboxPlay({p:P.map(x=>({t:x.t,s:S,l:1})),e:E.map(x=>({t:x.t,s:S,l:1}))}),[P,E,STARS]);
  for(let i=0;i<50;i++){ if(await p.evaluate(()=>!!document.getElementById('sbStart')))break; await p.waitForTimeout(50);}
  return await p.evaluate(([P,E])=>{const G=window.__game;G.setSpeed(0);const U=G.getUnits();
    const ps=U.filter(u=>u.team==='p'),es=U.filter(u=>u.team==='e');
    ps.forEach((u,i)=>{u.hc=P[i].c;u.hr=P[i].r;u.c=u.hc;u.r=u.hr;u.gx=u.hc+.5;u.gy=u.hr+.5});
    es.forEach((u,i)=>{u.hc=E[i].c;u.hr=E[i].r;u.c=u.hc;u.r=u.hr;u.gx=u.hc+.5;u.gy=u.hr+.5});
    document.getElementById('sbStart').click();
    let k=0;for(;k<3900&&G.G.state!=='result';k++)G.step();
    const f=tm=>{const T=U.filter(u=>u.team===tm&&!u.summon);return T.reduce((s,u)=>s+Math.max(0,u.alive?u.hp:0),0)/T.reduce((s,u)=>s+u.maxHp,0)};
    const pa=U.some(u=>u.team==='p'&&u.alive),ea=U.some(u=>u.team==='e'&&u.alive);
    return {w:pa&&!ea?'p':ea&&!pa?'e':(f('p')>f('e')?'p':'e'),t:+(k/60).toFixed(1),hp:+(pa?f('p'):f('e')).toFixed(2)};
  },[P,E]);
}
const res=[];const t0=Date.now();
const INFO={};for(const m of SRC.matchAll(/^  (\w+): \{ name: '([^']*)', cost: (\d+).*? hp: (\d+), atk: \d+, range: (\d+)/gm))if(+m[3]>0)INFO[m[1]]={cost:+m[3],hp:+m[4],rg:+m[5]};
const row=t=>Math.max(0,4-INFO[t].rg),front=t=>INFO[t].rg===1||(INFO[t].rg===2&&INFO[t].hp>=800);
const [pk,pn]=(process.env.PARTE||'0/1').split('/').map(Number);const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
if(mode==='duel'){
  const L=[];for(let i=0;i<CH.length;i++)for(let j=i+1;j<CH.length;j++)for(const sw of [0,1])for(const of of [0,1])L.push(sw?[CH[j],CH[i],of]:[CH[i],CH[j],of]);
  for(const [a,b,of] of L.filter((q,i)=>i%pn===pk).slice(0,+N||1e9))res.push({a,b,...await battle([{t:a,c:2,r:row(a)}],[{t:b,c:2+of,r:7-row(b)}])});
}else{
  const n={};CH.forEach(t=>n[t]=0);
  const coloca=(T,e)=>{   // los de delante en el centro; los de atrás, detrás de alguien que aguante si pueden
    const us=new Set(),out=[],F=mix(T.filter(front)),B=mix(T.filter(t=>!front(t))),fc=[];
    const pon=(t,cs)=>{for(const r of [row(t),row(t)-1,row(t)+1,row(t)-2,row(t)+2])if(r>=0&&r<4)for(const c of cs)if(!us.has(c+','+r)){us.add(c+','+r);out.push({t,c,r:e?7-r:r});return c}};
    const C=mix([1,2,3]);F.forEach((t,i)=>fc.push(pon(t,[C[i%3],...mix([0,1,2,3,4])])));B.forEach((t,i)=>pon(t,[fc[i%fc.length],...mix([0,1,2,3,4])]));return out};
  for(let g=0;g<+N;g++){
    let A,B;for(let tr=0;;tr++){
      const o=mix(CH.slice()).sort((x,y)=>n[x]-n[y]+(Math.random()-.5)*(tr>40?6+tr/10:1.5)),Z=process.env.FORCE,P=Z?[...Z.split(','),...o.filter(t=>!Z.split(',').includes(t)).slice(0,10-Z.split(',').length)]:o.slice(0,10);let ok=0;
      for(let q=0;q<60&&!ok;q++){mix(P);A=P.slice(0,5);B=P.slice(5);const c=T=>T.reduce((s,t)=>s+INFO[t].cost,0),f=T=>T.filter(front).length;ok=Math.abs(c(A)-c(B))<=1&&f(A)>=2&&f(A)<=3&&f(B)>=2&&f(B)<=3}
      if(ok)break;}
    [...A,...B].forEach(t=>n[t]++);res.push({A,B,...await battle(coloca(A,0),coloca(B,1))});
  }
}
fs.writeFileSync(out,JSON.stringify(res));console.log('SUPERS',JSON.stringify(await p.evaluate(()=>window.__supN||{})));console.log('hechas',res.length,'s',((Date.now()-t0)/1000).toFixed(0),'errores',errs.slice(0,3));await b.close();})();

// uso: node torneo.js modo(duel|team) N salida.json [estrellas]
// Servidor: cd bestiario && python3 -m http.server 8124. Ej.: node tools/torneo.js duel 0 duel.json 2 ; node tools/torneo.js team 700 team_a.json 2 ; python3 tools/torneo_resumen.py <carpeta>
const {chromium}=require('playwright');const fs=require('fs');
const [mode,N,out,ST]=process.argv.slice(2);const STARS=+(ST||2);
const CH=['artur','barwinn','bolab','fix','orion','glop','bushi','cromwan','duno','jaspe','jess','kogi','denton','peipo','pomona','rogue','umbra','osko','gloop','ayew','barny','dirk','feiron','istian','kairo','mauna','tanko','ogul','rix','clomny','nelu','paira','sevora','batisko','sise'];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:120,height:200}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.addInitScript(()=>localStorage.setItem('bdb_progreso_v1',JSON.stringify({name:'Tester'})));
await p.goto('http://localhost:8124/index.html');await p.addStyleTag({content:'#nameGate,.overlay{display:none!important}'});await p.waitForTimeout(3000);
await p.evaluate(()=>window.__game.setSpeed(0));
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
const costs={artur:2,barwinn:2,bolab:2,fix:2,orion:2,glop:3,bushi:3,cromwan:3,duno:3,jaspe:3,jess:3,kogi:3,denton:3,peipo:3,pomona:3,rogue:3,umbra:3,osko:3,gloop:4,ayew:4,barny:4,dirk:4,feiron:4,istian:4,kairo:4,mauna:4,tanko:4,ogul:4,rix:4,clomny:5,nelu:5,paira:5,sevora:5,batisko:4,sise:4};
const RANGED=t=>!['bushi','cromwan','jaspe','jess','denton','peipo','rogue','umbra','gloop','barny','rix','paira','bolab','barwinn'].includes(t);
if(mode==='duel'){
  const pairs=[];for(let i=0;i<CH.length;i++)for(let j=i+1;j<CH.length;j++)pairs.push([CH[i],CH[j]]);
  const L0=process.env.ONLY?pairs.filter(q=>q.includes(process.env.ONLY)):pairs; const L=+N?L0.slice(0,+N):L0;
  for(const [a,c] of L){ for(const sw of [0,1]){ const A=sw?c:a,B=sw?a:c; const r=await battle([{t:A,c:2,r:2}],[{t:B,c:2,r:5}]); res.push({a:A,b:B,...r}); } }
}else{
  const FR=[[1,3],[3,3],[2,3],[0,3],[4,3]],BK=[[2,1],[1,2],[3,2],[0,1],[4,1]];
  const pickTeam=()=>{for(;;){const t=[];const pool=CH.slice();while(t.length<4){t.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);}const c=t.reduce((s,x)=>s+costs[x],0);if(c>=12&&c<=14)return t;}};
  const place=(t,mir)=>{let f=0,k=0;return t.map(x=>{const s=RANGED(x)?BK[k++]:FR[f++];return {t:x,c:s[0],r:mir?7-s[1]:s[1]}})};
  for(let i=0;i<+N;i++){ let A=pickTeam(),B; const ca=A.reduce((s,x)=>s+costs[x],0); for(;;){B=pickTeam();if(B.reduce((s,x)=>s+costs[x],0)===ca&&!B.some(x=>A.includes(x)))break;}
    const r=await battle(place(A,0),place(B,1)); res.push({A,B,...r}); if(i%10==0)fs.writeFileSync(out,JSON.stringify(res)); }
}
fs.writeFileSync(out,JSON.stringify(res));console.log('hechas',res.length,'s',((Date.now()-t0)/1000).toFixed(0),'errores',errs.slice(0,3));await b.close();})();

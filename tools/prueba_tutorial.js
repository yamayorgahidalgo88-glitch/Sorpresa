// juega el tutorial entero como cuenta nueva, tocando SOLO lo iluminado. node tu.js <semilla> [ancho alto] [en]
const {chromium}=require('playwright'),S=process.env.S||'/tmp',[,,id='1',W='390',H='844',L='es',foto='1']=process.argv;(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const c=await b.newContext({viewport:{width:+W,height:+H}}),p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('response',r=>{if(r.status()===404&&!r.url().includes('api'))console.log('404',r.url())});
await c.route('**/api/**',r=>{let d={};try{d=JSON.parse(r.request().postData())||{}}catch(e){}r.fulfill({json:d.op==='register'?{ok:true,me:{name:d.name,code:'TESTAAAA',friends:[],requests:[],sent:[]}}:{ok:true,me:{name:'Prueba',code:'TESTAAAA',friends:[],requests:[],sent:[]}}})});
await p.addInitScript(L=>localStorage.setItem('bdb_ajustes_v1',JSON.stringify({lang:L,dmgNums:true,master:0})),L);
await p.goto('http://127.0.0.1:8124/');await p.waitForSelector('#nameGate:not(.hide)',{timeout:60000});await p.fill('#ngName','Prueba');await p.click('#ngOk');
await p.waitForSelector('#stage');const t0=Date.now();if(process.env.FASE){await p.evaluate(f=>{const P=window.__game.PROG(),g=window.__game;delete P.stage;P.tut=f;P.packs=1;P.packQ=['nuevo:azar'];window.__sapi.saveProg()},process.env.FASE);await p.reload();await p.waitForTimeout(6000)}
await p.evaluate(()=>{const o=window.__game.setSpeed;window.__v=setInterval(()=>{if(window.__game.G.state==='fight')o(8)},200)});
for(let i=0;i<60&&!process.env.FASE&&await p.evaluate(()=>!!window.__game.PROG().stage);i++){await p.waitForTimeout(500);await p.evaluate(()=>{const n=document.querySelector('#stgNext');n.classList.contains('show')?n.click():document.querySelector('#stgSpot').click()})}
let last='',n=0,rep=0,still=Date.now();
while(Date.now()-t0<+(process.env.MAX||280)*1000){await p.waitForTimeout(250);
 const s=await p.evaluate(()=>{const T=window.__tut,G=window.__game.G,P=window.__game.PROG();const o={tut:P.tut,on:T.on,scr:G.screen,st:G.state,r:G.round,sc:G.score,nch:Object.keys(P.chars).length,packs:P.packs,deck:(P.decks[P.deck]||[]).length,rew:!!document.querySelector('#reward,.sobre,#sobre,[id*=sobre],.sb-root')};
  if(T.on&&T.s&&!T.el.classList.contains('gap')){const h=T.el.querySelector('.tut-hole').getBoundingClientRect(),x=T.el.querySelector('.tut-box').getBoundingClientRect(),s=T.s;Object.assign(o,{i:T.i,tx:T.el.querySelector('.tut-txt').textContent,free:!!s.free,mira:!!s.mira,click:!!s.click,wait:!!s.wait,drag:s.dragTo?s.dragTo():null,h:[h.left,h.top,h.right,h.bottom],hv:!T.el.classList.contains('todo'),bx:[x.left,x.top,x.right,x.bottom],nt:T.el.classList.contains('notext')})}return o});
 if(!s.tut&&!s.on){console.log('FIN',((Date.now()-t0)/1000).toFixed(0)+'s','personajes',s.nch,'mazo',s.deck);await p.waitForTimeout(1500);await p.screenshot({path:`${S}/tu${id}_fin.png`});break}
 if(!s.on||s.i===undefined){ if(process.env.DBG){console.log(JSON.stringify(s));await p.screenshot({path:S+'/dbg.png'})} if(s.rew){if(await p.evaluate(()=>!!document.querySelector('.sb-root'))&&!await p.evaluate(()=>!!document.querySelector('#reward'))){if(!global.fx){global.fx=1;await p.waitForTimeout(900);await p.screenshot({path:`${S}/tu${id}_00sobre.png`})}await p.mouse.move(+W/2-90,+H/2-60);await p.mouse.down();await p.mouse.move(+W/2+90,+H/2+60,{steps:6});await p.mouse.up()}else{await p.mouse.move(+W/2,+H/2);await p.mouse.down();await p.waitForTimeout(60);await p.mouse.up()}} continue}
 if(s.free){ // batalla sola: coloca lo que pueda y lucha
  if(s.tut==='C'&&s.st==='plan'&&s.i!==3){await p.evaluate(()=>{const g=window.__game;for(let k=0;k<3;k++)g.buy(k);g.reroll();for(let k=0;k<3;k++)g.buy(k);g.startFight()});await p.waitForTimeout(400)}continue}
 const k=s.tut+s.i+s.tx+s.scr;if(k!==last){last=k;n++;rep=0;still=Date.now();await p.waitForTimeout(500);
  const ov=s.hv&&!s.nt&&s.bx[3]>s.h[1]+4&&s.bx[1]<s.h[3]-4;const off=s.hv&&(s.h[1]<0||s.h[3]>+H);console.log(String(n).padStart(2,'0'),s.tut+s.i,s.click?'toca':s.drag?'arrastra':s.wait?'espera':'sigue',s.hv?'':'(sin recuadro)',ov?'TAPA':'',off?'FUERA':'',s.tx.slice(0,70));
  if(foto==='1')await p.screenshot({path:`${S}/tu${id}_${String(n).padStart(2,'0')}.png`});continue}
 if(s.mira)continue;
 if(Date.now()-still>15000){console.log('ATASCO',JSON.stringify(s));await p.screenshot({path:`${S}/tu${id}_at.png`});break}
 const x=(s.h[0]+s.h[2])/2,y=(s.h[1]+s.h[3])/2;rep++;
 if(rep===1&&s.wait&&!s.drag){await p.mouse.click(4,+H/2)} // tocar fuera no debe hacer nada
 if(s.drag){await p.mouse.move(x,s.h[3]-14);await p.mouse.down();await p.mouse.move((x+s.drag[0])/2,(y+s.drag[1])/2,{steps:4});await p.mouse.move(s.drag[0],s.drag[1]-(s.tx.includes('mover')||s.tx.includes('move')?26:0),{steps:4});await p.waitForTimeout(200);if(foto==='1')await p.screenshot({path:`${S}/tu${id}_${String(n).padStart(2,'0')}d.png`});await p.mouse.up()}
 else await p.mouse.click(x-(s.h[2]-s.h[0]>250?(s.h[2]-s.h[0])/3:0),y-(s.h[3]-s.h[1]>150&&/cambiar|swap/.test(s.tx)&&s.wait?60:0));
}
await b.close()})().catch(e=>{console.log('FALLO',e.message.slice(0,300));process.exit(1)})

// simula carreras con un jugador automático "normalito"
const {chromium}=require('playwright');(async()=>{const n=+process.argv[2],b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:120,height:200}});p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,400)));await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(1200);
for(let k=n;k<12;k+=4){const r=await p.evaluate(async k=>{
 const {Carrera}=await import('./js/race.js');const D=juego.D,i=k/3|0,j=k%3,m=D.MUNDOS[i],ps=m.pistas[j];const out=[];
 for(const modo of ['flojo','bueno']){const ev={};const c=new Carrera({codigo:ps[1],vueltas:ps[2],mundo:m.id,bestia:j==2?m.bestia:null,baron:j==2,dif:.9+i*.022+j*.012,coche:D.coche('colmillo'),piloto:D.PILOTOS[0],avisar:(t,v)=>{const q=t=='msg'?v.slice(0,12):t;ev[q]=(ev[q]||0)+1}});
 const inp={dir:0};let t=0,maxv=0,roce=0,esp=c.esc.bestia?1:0;
 while(c.estado!='fin'&&t<200){const y=c.yo;if(modo=='flojo'){if((t*60|0)%18==0){const f={P:y.m.position.clone(),T:y.m.position.clone(),U:y.m.position.clone(),R:y.m.position.clone()};c.tr.at(y.s+12,f);const e=f.k*60-y.d*.3-y.yaw*2;inp.dir=e>.5?1:e<-.5?-1:0;inp.turbo=Math.random()<.25}}
 else{const a=c.ia(y,1/60);y.mult=1;inp.dir=a.dir;const k=c.tr.at(y.s+8,c.f2).k;inp.deriva=(Math.abs(k)>.03&&!y.aire)||(y.aire&&!y.truco&&t*60%2<1);if(inp.deriva&&!y.aire)inp.dir=Math.sign(k);inp.turbo=y.medidor>30&&Math.abs(k)<.01;if(y.obj)c.usar(y)}
 c.paso(1/60,inp);t+=1/60;maxv=Math.max(maxv,y.v);if(y.roce>0)roce+=1/60;if(!isFinite(y.s))return 'NaN '+t}
 out.push(modo+': '+(c.yo.puesto||'-')+'º '+(c.yo.fin||0).toFixed(0)+'s roce'+roce.toFixed(0)+' tu'+c.tuercas+' vol'+(c.volante?1:0)+' '+JSON.stringify(ev)+' caidasIA');c.tirar()}
 return ps[0]+' best:'+(j==2)+' | '+out.join(' | ')},k);console.log(k,r)}await b.close()})()

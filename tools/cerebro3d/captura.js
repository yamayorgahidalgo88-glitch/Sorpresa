const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const R='/home/user/Sorpresa/entregables/cerebro3d',mt={'.js':'text/javascript','.html':'text/html','.json':'application/json','.bin':'application/octet-stream'};
const srv=http.createServer((q,r)=>{const f=path.join(R,q.url==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[path.extname(f)]||'text/plain'});fs.createReadStream(f).pipe(r)}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const [W,H]=(process.argv[2]||'1280x800').split('x').map(Number);const p=await b.newPage({viewport:{width:W,height:H},reducedMotion:'reduce'});
 p.on('console',m=>['error','warning'].includes(m.type())&&!/GPU stall|GL Driver/.test(m.text())&&console.log(m.type(),m.text().slice(0,300)));p.on('pageerror',e=>console.log('ERR',e.message,e.stack?.slice(0,300)));
 const {execFileSync}=require('child_process');await p.route(/^https:/,async r=>{const u=r.request().url();try{const k='/tmp/claude-0/s/073880111002/scratchpad/c_'+u.replace(/\W/g,'_').slice(-150);if(!fs.existsSync(k))fs.writeFileSync(k,execFileSync('curl',['-sfL','-A','Mozilla/5.0 Chrome/130',u]));await r.fulfill({body:fs.readFileSync(k),contentType:/css2/.test(u)?'text/css':/\.js$/.test(u)?'text/javascript':'font/woff2',headers:{'access-control-allow-origin':'*'}})}catch(e){r.abort()}});
 await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.__atlas,null,{timeout:40000});await p.waitForTimeout(500);
 for(const a of process.argv.slice(3)){const[n,...c]=a.split('=');if(c.length)await p.evaluate(c.join('='));await p.waitForTimeout(700);await p.screenshot({path:`/tmp/claude-0/s/073880111002/scratchpad/s_${n}.png`})}
 await b.close();srv.close()});

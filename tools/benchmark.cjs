// Run from the Git checkout. See V2.1-validation.md for prerequisites.
// All test hooks are injected into a local page, never the shipped game.
const {chromium}=require('playwright'),path=require('node:path');
const fs=require('node:fs'),cp=require('node:child_process'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..')+path.sep;
const out=path.resolve(process.env.BENCH_OUT||'bench-results')+path.sep;
const three=path.join(path.dirname(require.resolve('three')),'three.module.js');
const peer=process.env.PEER_JS||require.resolve('peerjs/dist/peerjs.min.js');
fs.mkdirSync(out,{recursive:true});
const file=(v,path)=>v==='v2'?cp.execFileSync('git',['show','e0117cb:'+path],{cwd:root,encoding:'utf8'}):fs.readFileSync(root+path,'utf8');
async function run(v,b,w,h,n,tag){
 const scripts={'visuals.js':file(v,'visuals.js')}; const html=file(v,'index.html').replace('const visuals=await','performance.mark("textures");const visuals=await').replace('function build(m){','performance.mark("assetsReady");function build(m){').replace('build(m);thumbnail(m)','performance.mark("build"+m.id);build(m);performance.mark("thumb"+m.id);thumbnail(m)').replace('lastFrame=now();frame();',`lastFrame=now();preview(arena,0);
 function syncGPU(){const gl=renderer.getContext();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))}
 syncGPU();performance.mark('ready');window.syncGPU=syncGPU;
 window.preload=async()=>{const start=now();while(preparation&&now()-start<6){await new Promise(requestAnimationFrame);schedulePreparation()}return [!!preparation,now()-start,navigator.deviceMemory]};
 window.setup=id=>{
  if(game)toMenu();selectMap(id);
  role='bot';locked=true;begin();game.phase='live';game.t=63;syncPhase();frozen=true;clock=1.2;
  renderer.info.autoReset=false;
 };
 window.draw=i=>{
  renderer.info.reset();const p=me();
  const [x,z,yaw]=[[-3.3,11.82,.09],[.48,17.26,-.42],[-2.05,25.4,-.24],[2.2,15.8,.12]][mapId];
  p.x=x;p.z=z;p.yaw=yaw+.35*Math.sin(i*Math.PI/12);
  playFrame(.016,.016,now());
  return [renderer.info.render.calls,renderer.info.render.triangles,renderer.info.memory.textures,renderer.info.memory.geometries,renderer.info.programs.length];
 };`);
 const touch=w===812;const p=await b.newPage({viewport:{width:w,height:touch?375:h},hasTouch:touch,isMobile:touch});
 const errors=[];p.on('pageerror',e=>{errors.push(e);console.log(e)});p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(-2000));errors.push(m.text())}});
 await p.addInitScript(touch=>localStorage.setItem('breachline.visual.v1',JSON.stringify({quality:touch?'fast':'full',reducedMotion:false})),touch);
 await p.route('**/*',r=>{
   const path=new URL(r.request().url()).pathname.slice(1);
   if(path.endsWith('three.module.js'))return r.fulfill({path:three,contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'}});
   if(path.endsWith('peerjs.min.js'))return r.fulfill({path:peer,contentType:'text/javascript'});
   if(path.endsWith('.js'))return r.fulfill({body:scripts[path]||file(v,path),contentType:'text/javascript'});
   if(path.startsWith('assets/'))return r.fulfill({path:root+path,contentType:'image/webp'});
   return r.fulfill({contentType:'text/html',body:html});
 });
 const c=await p.context().newCDPSession(p);
 await p.goto('http://localhost:18274');await p.waitForFunction(()=>!!window.draw);
 const key=tag+'-'+v+'-'+w;
 const data=await p.evaluate(()=>{const gl=document.getElementById('world').getContext('webgl2');return {gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),aa:gl.getContextAttributes().antialias,buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],marks:Object.fromEntries(performance.getEntriesByType('mark').map(m=>[m.name,m.startTime])),maps:[]}});
 data.edge=b.version();console.log(key,data);
 async function memory(){await c.send('HeapProfiler.collectGarbage');return c.send('Runtime.getHeapUsage')}
 data.start=await memory();
 if(tag.startsWith('idle')&&v==='v21')data.warm=await p.evaluate(()=>preload());
 for(let id=0;id<4;id++){
  const first=await p.evaluate(i=>{const start=performance.now();setup(i);draw(0);syncGPU();return performance.now()-start},id);
  if(tag==='profile'){await c.send('Profiler.enable');await c.send('Profiler.start')}
  const report=await p.evaluate(async n=>{
   const tick=()=>new Promise(requestAnimationFrame);
   for(let i=0;i<Math.min(36,n/4);i++){draw(i);await tick()}
   const samples=[],counts=[],cpu=[];let last=await tick();
   for(let i=0;i<n;i++){const a=performance.now();counts.push(draw(i));cpu.push(performance.now()-a);let end=await tick();samples.push(end-last);last=end}
   const avg=a=>a.reduce((x,y)=>x+y,0)/n;
   return {fps:1000/avg(samples),ms:avg(samples),p95:samples.sort((a,b)=>a-b)[Math.ceil(n*.95)-1],cpu:avg(cpu),counts:counts[0].map((_,i)=>avg(counts.map(c=>c[i])))};
  },n);
  if(tag==='profile'){const {profile}=await c.send('Profiler.stop');report.hot=profile.nodes.sort((a,b)=>b.hitCount-a.hitCount).slice(0,10).map(a=>[a.callFrame.functionName,a.hitCount]);}
  report.first=first;report.heap=await memory();console.log(id,report);data.maps.push(report);
  if(tag==='d'&&w===1920){await p.evaluate(()=>draw(0));await p.screenshot({path:out+key+'-'+id+'.png'})}
 }
 data.cycles=[];
 if(!data.warm)for(let i=0;i<4;i++){await p.evaluate(()=>{for(let j=0;j<4;j++){setup(j);draw(0)}});data.cycles.push([await memory(),await p.evaluate(()=>draw(0))])}
 console.log('cycles',data.cycles);
 fs.writeFileSync(out+key+'.json',JSON.stringify(data,null,2));assert.equal(errors.length,0);await p.close();
}
(async()=>{const [tag='d,e,f',v='v2,v21',n='288',w='1920']=process.argv.slice(2);const b=await chromium.launch({channel:'msedge',args:['--enable-gpu','--use-angle=d3d11']});
 try{for(const key of tag.split(','))for(const version of (key==='e'?v.split(',').reverse():v.split(',')))await run(version,b,+w,+w*9/16,+n,key)}finally{await b.close()}})()

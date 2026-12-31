// Local test copy only. Install Playwright, Three 0.170.0 and ws. PEER_JS may point to peerjs.min.js 1.5.4.
// node tools/v3-browser.cjs active v3 180 C   (also v24, or bench for the frozen 720p sweep)
// Profile samples GPU queries separately. Neon and island run 10 repeat pairs.
// 'baseline' reads V3.1 from Git. 'v3' reads this working tree. Set BENCH_OUT to save artifacts.
const fs=require('node:fs'),cp=require('node:child_process'),assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright');
const three=path.join(path.dirname(require.resolve('three')),'three.module.js');
const peer=process.env.PEER_JS||require.resolve('peerjs/dist/peerjs.min.js');
const target=process.argv[2]||'shots',v=process.argv[3]||'v3';
const base=path.join(__dirname,'..'),out=path.resolve(process.env.BENCH_OUT||'bench-results');
fs.mkdirSync(out,{recursive:true});
assert(['controls','profile','neon','island','lifts','runtime','gpu','routes','hud','active','bench','network','worker','input','shots'].includes(target));
const read=f=>v!=='v24'&&v!=='baseline'?fs.readFileSync(path.join(base,f),'utf8'):cp.execFileSync('git',['show',(v==='baseline'?'ffe2e290752fd30a900da3c76f375ebfcf7c9487':'20dd44b')+':'+f],{cwd:base,encoding:'utf8'});
const active=target==='active'||['routes','profile','neon','island','lifts'].includes(target);
let setup;
if(target==='network'||target==='worker'){
// Local development relay for PeerJS offer/answer and ICE.
const {WebSocketServer}=require('ws');
const sessions=new Map();
const server=new WebSocketServer({host:'127.0.0.1',port:18515});
server.on('connection',(ws,req)=>{
 const id=new URL(req.url,'http://localhost').searchParams.get('id');
 sessions.set(id,ws);
 ws.send(JSON.stringify({type:'OPEN'}));
 ws.on('close',()=>{sessions.delete(id)});
 ws.on('message',raw=>{
  const d=JSON.parse(raw);if(d.type==='HEARTBEAT')return;
  const link=sessions.get(d.dst);
  if(link)link.send(JSON.stringify({...d,src:id}));
  else ws.send(JSON.stringify({type:'EXPIRE',src:d.dst}));
 });
});
setup=async p=>p.addInitScript(()=>{
 let Real;
 Object.defineProperty(window,'Peer',{configurable:true,set(v){Real=v},get(){return Real&&class extends Real{
 constructor(id,opt){super(typeof id==='string'?id:'guest-'+crypto.randomUUID(),{...opt,host:'127.0.0.1',port:18515,path:'/',secure:false,config:{iceServers:[]}})}
 }}});
});

}
const err=[];let served=false,index='';
async function open(b,width=1280,height=720,touch=false,network=false){
 const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch});
 p.setDefaultTimeout(12000);
 p.on('pageerror',e=>{err.push(e.stack);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'){err.push(m.text());console.log(m.text().slice(0,900))}});
 await p.addInitScript(q=>{if(!localStorage.getItem('breachline.graphics.v1'))localStorage.setItem('breachline.graphics.v1',JSON.stringify({preset:q,adaptive:false,metrics:false,fpsCap:'Uncapped'}))},network?'Low':'High');
 if(active)await p.addInitScript(()=>{let seed=872;window.reseed=n=>seed=n;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)});
 if(network)await setup(p);
 await p.route('**/*',r=>{
  const f=new URL(r.request().url()).pathname.slice(1),js={contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'}};
  if(f.endsWith('three.module.js'))return r.fulfill({...js,path:three});
  if(f.endsWith('peerjs.min.js'))return r.fulfill({...js,path:peer});
  if(new URL(r.request().url()).hostname!=='127.0.0.1')return r.continue();
  if(f.startsWith('assets/'))return r.fulfill({contentType:'image/webp',path:path.join(base,f)});
  if(f.endsWith('.js'))return r.fulfill({...js,body:read(f)});
  const ext=`window.probe={T,world,showShot,${v==='v3'?'controller,get autoRun(){return autoRun},get panel(){return panel},get members(){return members},get self(){return selfMember()},get pref(){return pref},actors,eyes,':''}
 squad(i,ffa){
  if(game)toMenu();selectMap(i);role='host';locked=true;freeMode=ffa;teamRace=!ffa;
  lineup=Array.from({length:6},(_,i)=>({id:i,team:i%2,name:'Seat '+i,ai:false,skins:[i%6,1,2]}));
  begin();advance(3.01);game.t=12;game.safe.fill(0);
  players.forEach((p,i)=>Object.assign(p,{x:[-6,14,0,-8,-2,6][i],z:[-3,-4,1,9,-4,10][i]}));
  players[4].y=arena.H;
 },
 get ping(){return ping},renderDue,selectMap,playFrame,preview,me,foe,step,pad,advance,keys,taps,binds,localCommand,layoutHUD,enterGame,renderer,graphics,pressInput,showPanel,applyState,capture,chooseSize,begin,now,think,get mapId(){return mapId},get players(){return players},get game(){return game},get arena(){return arena},toMenu,get role(){return role},get locked(){return locked},
 setup(i){if(game)toMenu();selectMap(i);role='bot';locked=true;begin();game.phase='live';game.t=63;syncPhase();frozen=true;clock=1.2;renderer.info.autoReset=false},
 play(i,dt=1/60){renderer.info.reset();const p=me();look=p.yaw=p.startYaw+.5*Math.sin(i*Math.PI/60);playFrame(dt,dt,now(),true);return [renderer.info.render.calls,renderer.info.render.triangles]},
 at(x,z,y=0,yaw=0,pitch=0){Object.assign(me(),{x,z,y,yaw,pitch,startYaw:yaw});look=yaw;tilt=pitch},
 run(on){frozen=!on;locked=true;showPanel(null)},end(){game.phase='end';game.winner=0;game.s=[5,0];syncPhase();snapshot();openBallot()},
 netmap(i){selectMap(i);broadcastLobby(true)}, tick(dt){playFrame(dt,dt,now(),false)},get bot(){return bot}};
 `;
  let src=read('index.html');
  if(target==='runtime')src=src.replace(' sampleFrames(t);',' window.drawCount++;sampleFrames(t);')
   .replace('lastFrame=now();frame();','window.drawCount=0;window.idleDone=()=>!preparation;lastFrame=now();frame();');
  const html=src.replace('lastFrame=now();frame();',ext+(network||target==='runtime'?'lastFrame=now();frame();':'lastFrame=now();'));
  if(network){
   index=html;if(!served){served=true;require('node:http').createServer((req,res)=>{const f=req.url.slice(1);if(['world.js','levels.js','navigation.js','arena.js','match-worker.js','three.module.js'].includes(f)){
    res.writeHead(200,{'Content-Type':'text/javascript'});
    return res.end(f==='three.module.js'?fs.readFileSync(three):read(f).replace('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js','./three.module.js'))
   }res.writeHead(200,{'Content-Type':'text/html'});res.end(index)}).listen(18513,'127.0.0.1')}
   return r.continue()
  }
  return r.fulfill({contentType:'text/html',body:html})
 });
 await p.goto('http://127.0.0.1:18513/'+(network?'#online':''));await p.waitForFunction(()=>window.probe!==undefined);
 return p;
}
const write=(n,data)=>fs.writeFileSync(path.join(out,n),data);
(async()=>{
 const b=await chromium.launch({channel:'msedge',args:['--enable-gpu','--use-angle=d3d11']});
 try{
 if(target==='controls')await require('./controls-test.cjs')(await open(b),await open(b,812,375,true),out);
 if(target==='runtime'){
  const p=await open(b,1280,720);
  if(await p.evaluate(()=>navigator.deviceMemory>4))await p.waitForFunction(()=>idleDone(),null,{timeout:45000});
  console.log('idle preparation complete',await p.evaluate(()=>idleDone()));
  for(const cap of [30,60,120,'Uncapped']){
   const measured=await p.evaluate(async cap=>{
    probe.setup(1);probe.run(true);
    const el=document.querySelector('#fpsCap');el.value=String(cap);el.dispatchEvent(new Event('input'));
    await new Promise(r=>setTimeout(r,350));
    const t=performance.now(),start=drawCount;
    await new Promise(r=>setTimeout(r,1600));
    return (drawCount-start)*1000/(performance.now()-t);
   },cap);
   console.log('cap',cap,'rendered',measured);
   assert(measured>0&&(cap==='Uncapped'||measured<=cap+2));
  }
  await p.close();
  const q=await open(b,344,882,true);
  await q.evaluate(()=>{probe.setup(3);probe.run(true)});
  for(const [width,height] of [[717,901],[901,717],[344,882]]){
   await q.setViewportSize({width,height});await q.waitForTimeout(350);
   const ok=await q.evaluate(()=>{
    const m=document.getElementById('minimap').getBoundingClientRect();
    return probe.mapId===3&&m.width>50&&m.right<=innerWidth&&m.bottom<=innerHeight&&
     [...document.querySelectorAll('#touchDeck .hudItem')].every(e=>{
      const r=e.getBoundingClientRect();return !r.width||r.left>=m.right||r.right<=m.left||r.top>=m.bottom||r.bottom<=m.top;
     });
   });
   assert(ok);console.log('in-match resize',width,height);
  }
 }
 if(target==='gpu'){
  const p=await open(b,1920,1080);
  await require('./gpu.cjs')(p);
 }
 if(['routes','profile','neon','island','lifts'].includes(target)){
  const p=await open(b,1920,1080);
  // Optional single-factor diagnostics use the same route with a test-only CSS change.
  if(process.env.DIAG==='banner')await p.addStyleTag({content:'#banner h3{text-shadow:none!important}'});
  if(process.env.DIAG==='motion')await p.addStyleTag({content:'#killFeed>div{animation:none!important}'});
  if(process.env.DIAG==='edge')await p.addStyleTag({content:'#killFeed>div{border-radius:0!important;border:0!important}'});
  if(process.env.DIAG==='feed')await p.addStyleTag({content:'#killFeed{display:none!important}'});
  if(process.env.DIAG==='ui')await p.addStyleTag({content:'#hud{visibility:hidden!important}'});
  const data=await require('./routes.cjs')(p,b.version(),target);
  write(target+'-'+v+'-'+(process.argv[4]||'1')+'.json',JSON.stringify(data))
 }else if(target==='bench'||active){
  const p=active?await open(b,1920,1080):await open(b);
  const data=await p.evaluate(()=>{const gl=probe.renderer.getContext();return {gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),settings:probe.graphics,size:[gl.drawingBufferWidth,gl.drawingBufferHeight]}});
  data.edge=b.version();console.log(v,data);data.maps=[];
  const count=+(process.argv[4]||120);
  for(let i=0;i<(v==='v24'?4:5);i++){
   const r=await p.evaluate(async([i,count,active])=>{
    probe.setup(i);if(active)probe.run(true);probe.me().startYaw=probe.me().yaw;
    const next=()=>new Promise(requestAnimationFrame);
    for(let j=0;j<36;j++){probe.play(j);await next()}
    const rows=[];let prev=await next();
    for(let j=0;j<count;j++){
     const start=performance.now(),[calls,tris]=probe.play(j),cpu=performance.now()-start,end=await next();
     rows.push([end-prev,cpu,calls,tris]);prev=end
    }
    const avg=i=>rows.reduce((s,r)=>s+r[i],0)/count;
    return {phase:probe.game.phase,playerHP:probe.me().hp,fps:1000/avg(0),ms:avg(0),p95:rows.map(r=>r[0]).sort((a,b)=>a-b)[Math.ceil(count*.95)-1],cpu:avg(1),calls:avg(2),triangles:avg(3),frames:rows};
   },[i,count,active]);
   const {frames,...rest}=r;console.log(i,rest);data.maps.push(r)
  }
  write((active?'active-':'')+v+'-'+(process.argv[5]||'test')+'.json',JSON.stringify(data))
 }
 if(target==='hud')await require('./hud-test.cjs')(await open(b),out);
 if(target==='shots'){
 const p=await open(b);
 for(let i=0;i<5;i++){
  const result=await p.evaluate(i=>{
   probe.setup(i);const p=probe.me();probe.run(true);
   let maxY=0,minHP=100,dist=0,last={x:probe.foe().x,z:probe.foe().z};
   for(let j=0;j<60*28&&probe.game.phase==='live';j++){
    probe.tick(1/60);const q=probe.foe();
    maxY=Math.max(maxY,q.y);minHP=Math.min(minHP,p.hp);
    dist+=Math.hypot(last.x-q.x,last.z-q.z);last={x:q.x,z:q.z};
   }
   return [minHP,dist,maxY,probe.game.phase,probe.bot.state,last];
  },i);
  console.log('solo',i,result);assert(result[0]<100&&result[1]>1);
  await p.evaluate(i=>{
   probe.setup(i);
   const v=[[-6.72,-1.13,0,-2.09,-.18],[-4.4,-2.55,0,-2.08,-.06],[0,-4,4.8,-1.94,-.2],[4.44,3.61,0,-1.45,-.1],[-8.23,3.1,0,-2.25,-.11]][i];
   probe.at(...v);probe.me().startYaw=probe.me().yaw;probe.advance(.01);probe.play(0);
  },i);
  await p.screenshot({path:path.join(out,'play-'+i+'.jpg'),quality:91});
 }
 }
 if(target==='input'){
 for(const [w,h,touch] of [[1280,720,false],[812,375,true],[390,844,true],[717,901,true],[740,740,true],[344,882,true],[568,320,true],[1024,768,true]]){
 const p=await open(b,w,h,touch);
 if(w===740)await p.evaluate(()=>{Object.defineProperty(window,'getWindowSegments',{configurable:true,value:()=>[{x:0,y:0,width:359,height:740},{x:381,y:0,width:359,height:740}]});Object.defineProperty(window,"viewport",{configurable:true,value:{segments:window.getWindowSegments()}});dispatchEvent(new Event("resize"))});
 const hit=async s=>touch?p.tap(s):p.click(s);
 await hit('#menu [data-open=settings]');await hit('#fullscreen');await p.waitForFunction(()=>document.fullscreenElement!=null);await hit('#fullscreen');await p.waitForFunction(()=>!document.fullscreenElement);await hit('#settings [data-close]');
 for(const id of [0,1,2,3,4,5]){
  await hit('#arenas button:nth-child('+(id+1)+')');
  await p.evaluate(i=>{probe.setup(i);probe.run(true);probe.tick(1/60)},id);
  const report=await p.evaluate(()=>{
   const hud=document.querySelector('#hud').getBoundingClientRect(),buttons=[...document.querySelectorAll('#touchDeck .hudItem')].filter(n=>n.offsetWidth).map(b=>[b.id,b.getBoundingClientRect()]);
   const m=document.getElementById('minimap')?.getBoundingClientRect();
   return {map:probe.mapId,width:hud.width,overlap:buttons.filter(([,r])=>m&&m.right>r.left&&m.left<r.right&&m.bottom>r.top&&m.top<r.bottom).map(([id])=>id),outside:buttons.filter(([,r])=>r.left<hud.left-1||r.top<hud.top-1||r.bottom>hud.bottom+1||r.right>hud.right+1).map(([id])=>id)}});
  assert.deepEqual(report.overlap,[],w+' '+JSON.stringify(report));assert.deepEqual(report.outside,[]);if(w===740)assert(report.width<=360);
  if(id===0){
   await p.evaluate(()=>{probe.at(-7.72,0,0,Math.PI/2);probe.play(0);probe.run(true)});
   if(touch)await hit('#useBtn');else await p.keyboard.press('KeyE');
   await p.evaluate(()=>{for(let j=0;j<69;j++)probe.tick(1/60)});
   assert(await p.evaluate(()=>probe.arena.devices[0].amount===1), JSON.stringify(await p.evaluate(()=>[probe.me(),probe.locked,probe.game.phase,probe.arena.devices.map(d=>d.amount)])));
   if(touch){await p.tap('#leap')}else await p.keyboard.press('Space');
   assert(await p.evaluate(()=>{probe.tick(1/60);return probe.me().vy>0}));
  }
  if(id===5)assert(report.map>=0&&report.map<4,'random repeated Island');
  if(id===3||id===4){
   await p.evaluate(i=>{probe.at(...(i===3?[4.44,3.61,0,-1.45,-.1]:[-8.23,3.1,0,-2.25,-.11]));probe.playFrame(1/60,1/60,probe.now()+.1,true)},id);
   await p.screenshot({path:path.join(out,'layout-'+w+'-'+id+'.jpg'),quality:92});
  }
  await p.evaluate(()=>probe.toMenu());
 }
 if(!touch){await p.evaluate(()=>{const binds=probe.binds;delete binds.use;binds.inspect=['KeyF',''];binds.reload=['KeyE',''];localStorage.setItem('breachline.bindings.v2',JSON.stringify(binds))});await p.reload();await p.waitForFunction(()=>!!window.probe);
 const v=await p.evaluate(()=>probe.binds);assert.equal(v.reload[0],'KeyE');assert(!['KeyQ','KeyF','KeyE',v.inspect[0]].includes(v.use[0]))}
 console.log('layout',w,h,touch,'ok');await p.close()
 }
 }
 if(target==='network'){
 const p=await open(b,812,375,true,true),q=await open(b,812,375,true,true);
 const pages=[p,q],click=(p,s)=>p.locator(s).evaluate(e=>e.click()),wait=(p,fn)=>p.waitForFunction(fn,null,{timeout:22000});
 for(const [i,map] of [0,1,2,3,4,5].entries()){
  const f=['#sizes button:nth-child(1)','#sizes button:nth-child(2)','#sizes button:nth-child(3)','#sizes button:nth-child(4)','#ffaBtn','#tdmBtn'][i];
  if(await p.locator(f).count())await click(p,f);
  await click(p,'#arenas button:nth-child('+(map+1)+')');
  await click(p,'#host');await p.waitForSelector('#room');
  const code=await p.innerText('#room');await q.fill('#code',code);await click(q,'#join');await q.waitForSelector('#ready');
  if(i>0){await p.selectOption('#fill','full');await q.waitForTimeout(400)}
  if(v==='v3'&&i<=1){
   const first=pages[i],last=pages[1-i];
   await click(first,'#enter');
   await wait(first,()=>probe.self.ready);
   const roomState=x=>x.evaluate(()=>[probe.self.id,probe.self.team,probe.self.ready,document.querySelector('#room').textContent]);
   for(const x of pages){
    const before=await roomState(x);
    await x.screenshot({path:path.join(out,'room-'+i+'-'+(x===p?'host':'guest')+'.png')});
    await click(x,'#roomSettings');
    await click(x,'[aria-controls=controls]');await click(x,'#touchTab');
    await x.fill('#touchAds','1.35');await click(x,'[aria-controls=graphics]');await x.selectOption('#fpsCap','60');
    await click(x,'[aria-controls=hudPrefs]');await click(x,'#hudPrefs [data-edit]');await click(x,'#hudSave');
    await click(x,'#settings [data-close]');await x.waitForSelector('#ready');
    assert.deepEqual(await roomState(x),before);
   }
   await click(first,'#roomSettings');await click(last,'#enter');
   console.log('settings, HUD, ready state and start from settings passed',i);
  }else{await click(p,'#enter');await click(q,'#enter')}
  await Promise.all(pages.map(x=>wait(x,()=>probe.game?.phase==='live')));
  const snapshot=()=>Promise.all(pages.map(x=>x.evaluate(()=>[probe.mapId,probe.players.length,probe.game.ffa,probe.game.tdm])));
  const res=await snapshot();assert.deepEqual(res[0],res[1]);if(map!==5)assert.equal(res[0][0],i);else assert.notEqual(res[0][0],4);
  console.log('WebRTC',i,res,'loopback ping ms',await Promise.all(pages.map(x=>x.evaluate(()=>probe.ping))));
  if(i===0){
   if(v==='v3'){
    await q.tap('#proneBtn');
    await Promise.all(pages.map(x=>wait(x,()=>probe.players[1].prone>.94)));
    await q.tap('#proneBtn');
    await Promise.all(pages.map(x=>wait(x,()=>probe.players[1].prone===0)));
    await q.tap('#peekRight');
    await Promise.all(pages.map(x=>wait(x,()=>probe.players[1].lean>.85)));
    await q.tap('#peekRight');
    await Promise.all(pages.map(x=>wait(x,()=>probe.players[1].lean===0)));
    console.log('predicted stance and authoritative snapshots passed');
   }
   await p.evaluate(()=>Object.assign(probe.players[1],{x:7.9,z:.25}));
   await q.waitForSelector('#useBtn');await q.tap('#useBtn');
   await Promise.all(pages.map(x=>wait(x,()=>probe.arena.devices.some(d=>d.amount===1))));
   console.log('guest opened shutter');
  }
  if(i===2){
   await p.evaluate(()=>Object.assign(probe.players[1],{x:-4,z:-3,y:-8.1}));
   await Promise.all(pages.map(x=>wait(x,()=>probe.game.stats[1][1]===1)));
   console.log('fall on both');
  }
  if(i===3){
   await p.evaluate(()=>{const d=probe.arena.devices[0];Object.assign(probe.players[1],{x:d.part.x,z:d.part.z,y:0,vx:0,vz:0})});
   await q.waitForSelector('#useBtn');await q.tap('#useBtn');
   await Promise.all(pages.map(x=>wait(x,()=>probe.players[1].y>4.19)));
   console.log('guest rode to roof');
  }
  if(i===4){
   await p.evaluate(()=>Object.assign(probe.players[1],{x:-8,z:3,y:0}));
   await Promise.all(pages.map(x=>wait(x,()=>probe.players[1].burn>0)));
   await p.evaluate(()=>Object.assign(probe.players[1],{x:0,z:8,y:0}));
   await Promise.all(pages.map(x=>wait(x,()=>probe.players[1].cooled>0)));
   console.log('burn cleared on both');
  }
  await p.evaluate(()=>probe.end());await q.waitForSelector('#candidates button');
  const choice=i===5?0:5;
  for(const x of pages)await click(x,'#candidates button:nth-child('+(choice+1)+')');
  await wait(p,()=>!document.getElementById('again').disabled);await click(p,'#again');
  await Promise.all(pages.map(x=>x.waitForSelector('#ready')));
  const maps=await Promise.all(pages.map(x=>x.evaluate(()=>probe.mapId)));
  assert.equal(maps[0],maps[1]);if(choice===5)assert.notEqual(maps[0],res[0][0]);else assert.equal(maps[0],choice);
  console.log('vote',maps);
  await q.evaluate(()=>probe.toMenu());await p.evaluate(()=>probe.toMenu());
  await Promise.all(pages.map(x=>x.waitForSelector('#host')));
 }
 }
if(target==='worker'){
 const a=await open(b,812,375,true,true),c=await open(b,812,375,true,true);
 const click=(p,s)=>p.locator(s).evaluate(e=>e.click());
 for(const mode of ['playServer','goServer']){
  await click(a,'#tdmBtn');await click(a,'#arenas button:nth-child(6)');
  await click(a,'#serverOption');await click(a,'#'+mode);const stand=mode==='goServer',codeId=stand?'#serviceCode':'#room';
  try{await a.waitForSelector(codeId,{timeout:26000})}catch(e){console.log('fail',mode,await a.innerText('#status'),await a.innerText('#serverHint'));throw e}
  const code=await a.innerText(codeId);await c.fill('#code',code);await click(c,'#join');await c.waitForSelector('#ready');
  const lead=stand?c:a;
  await lead.selectOption('#fill',stand?'full':'off');await lead.waitForFunction(()=>!document.getElementById('enter').disabled);
  if(!stand)await click(a,'#enter');await click(c,'#enter');
  await c.waitForFunction(()=>probe.game?.phase==='live');
  const result=await c.evaluate(()=>[probe.mapId,probe.players.length,probe.game.tdm]);
  assert(result[0]<5&&result[2]);
  if(!stand)assert.deepEqual(result,await a.evaluate(()=>[probe.mapId,probe.players.length,probe.game.tdm]));
  console.log(mode,result);
  await c.tap('#menuBtn');await click(c,'#pause [data-leave]');
  if(stand){await click(a,'#stopServer');await click(a,'#exitServer')}
  else {await a.tap('#menuBtn');await click(a,'#pause [data-leave]')}
  await Promise.all([a,c].map(p=>p.waitForSelector('#host')));
 }
}
 assert.deepEqual(err,[]);
 }finally{await b.close()}
})().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)})

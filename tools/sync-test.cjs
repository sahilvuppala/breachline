// Two headless clients with local signaling and real WebRTC data channels.
// Test-only code forces two shots. No game server or public peer is contacted.
const {chromium}=require('playwright'),path=require('node:path');
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http');
const three=path.join(path.dirname(require.resolve('three')),'three.module.js');
const peer=process.env.PEER_JS||require.resolve('peerjs/dist/peerjs.min.js');
const root=path.resolve(__dirname,'..')+path.sep;
const url='http://127.0.0.1:18513/',errors=[];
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
const setup=async p=>p.addInitScript(()=>{
 let Real;
 Object.defineProperty(window,'Peer',{configurable:true,set(v){Real=v},get(){return Real&&class extends Real{
 constructor(id,opt){super(typeof id==='string'?id:'guest-'+crypto.randomUUID(),{...opt,host:'127.0.0.1',port:18515,path:'/',secure:false,config:{iceServers:[]}})}
 }}});
});
http.createServer((req,res)=>{
 const file=req.url==='/'?'index.html':req.url.slice(1);
 if(/^assets\/[a-z-]+\.webp$/.test(file)){res.writeHead(200,{'Content-Type':'image/webp'});res.end(fs.readFileSync(root+file));return} if(!['controller.js','minimap.js','levels.js','scenery.js','world.js','navigation.js','visuals.js','feedback.js','index.html','match-worker.js','arena.js'].includes(file)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',file.endsWith('html')?'text/html; charset=utf-8':'text/javascript');
 let src=fs.readFileSync(root+file,'utf8');
 // Controlled shots on the genuine host / worker using each client's saved loadout.
 const fixture=`if(game.t>1.1&&game.frags===0||game.t>4.4&&game.frags===1){
  const i=game.frags, j=players.findIndex((q,k)=>k>=2&&q.team!==players[i].team);
  players.forEach((p,k)=>{p.x=6;p.z=-6+k});
  Object.assign(players[i],{x:-12.13,z:1.9,y:0,yaw:0,pitch:-.095,w:0,punch:0});
  Object.assign(players[j],{x:-12.13,z:-1.9,y:0,yaw:Math.PI,hp:1});
  if(i===1)game.s[players[i].team]=39;
  trace(i,players);
 }`;
 if(file==='index.html')src=src.replace("if(game.phase==='live')onlineBots(dt);","if(game.phase==='live'){"+fixture+"}")
 .replace('function showShot(ev){','window.shots=[];window.revives=[];function showShot(ev){if(ev.kill)shots.push([ev.i,ev.out[0][0],ev.finish??null]);')
 .replace('function resetView(i){','function resetView(i){revives.push(i);')
 .replace('lastFrame=now();frame();','window.state=()=>[game?.phase,burst?.active&&burst.sprite.visible,burst?.atlasId,game?.winner];lastFrame=now();frame();');
 if(file==='arena.js')src=src.replace('onlineBots(elapsed);',fixture);
 res.end(src);
}).listen(18513,'127.0.0.1');
(async()=>{
const b=await chromium.launch({channel:'msedge',args:['--enable-gpu','--use-angle=d3d11']});
try{
async function open(id){
 const p=await b.newPage({viewport:{width:700,height:375},hasTouch:true,isMobile:true});
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.setDefaultTimeout(45000);

  await p.route('**/three.module.js',r=>r.fulfill({path:three,contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
  await p.route('**/peerjs.min.js',r=>r.fulfill({path:peer,contentType:'text/javascript'}));
 await p.addInitScript(id=>localStorage.setItem('breachline.armory.v1',JSON.stringify({skins:[id,0,0]})),id);
 await setup(p);await p.goto(url+'#online');console.log(await p.title());
 await p.waitForSelector('#menu nav button svg');await p.waitForSelector('#host');
 return p;
}
const a=await open(2),c=await open(5),both=fn=>Promise.all([a,c].map(fn));
const click=(p,s)=>p.locator(s).evaluate(e=>e.click());
for(const mode of ['host','playServer']){
 await both(p=>p.evaluate(()=>{shots.length=revives.length=0}));
 await click(a,'#tdmBtn');await click(a,'#arenas button:nth-child(1)');
 if(mode!=='host')await click(a,'#serverOption');
 await click(a,'#'+mode);
 const codeId='#room';
 try{await a.waitForSelector(codeId,{timeout:26000})}catch(e){console.log('fail',mode,await a.innerText('#status'),await a.innerText('#serverHint'));throw e}
 const code=await a.innerText(codeId);console.log(mode,code.length);
 await c.fill('#code',code);await click(c,'#join');await c.waitForSelector('#ready');

 await a.selectOption('#fill','full');await a.waitForFunction(()=>!document.getElementById('enter').disabled);
 await click(a,'#enter');await click(c,'#enter');
 await both(p=>p.waitForFunction(()=>state()[1]===true,null,{timeout:14000}));
 const reports=await both(p=>p.evaluate(()=>({shots,revives,state:state()})));
 console.log(mode,JSON.stringify(reports));
 assert.deepEqual(reports[0].shots,reports[1].shots);
 for(const report of reports){
  assert.equal(report.shots.length,2);
  assert.equal(report.shots[0][2],null);
  assert.equal(report.shots[1][2],5);
  assert(report.revives.includes(report.shots[0][1]));
  assert.equal(report.state[2],5);
 }
 await both(p=>p.waitForSelector('#finish'));
 await click(c,'#finish [data-leave]');await click(a,'#finish [data-leave]');
 await both(p=>p.waitForSelector('#host'));
 console.log('PASS',mode)
}
assert.deepEqual(errors,[]);
}finally{await b.close()}
})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)})

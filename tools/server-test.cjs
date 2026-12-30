// Exercise the standalone HTTP/WebSocket server without injecting game hooks.
const {chromium}=require('playwright'),{spawn}=require('node:child_process');
const {once}=require('node:events'),path=require('node:path'),assert=require('node:assert/strict');
const peer=process.env.PEER_JS||require.resolve('peerjs/dist/peerjs.min.js');
const three=path.join(path.dirname(require.resolve('three')),'three.module.js');
(async()=>{
 const server=spawn(process.execPath,['server.mjs'],{cwd:path.join(__dirname,'..'),env:{...process.env,PORT:'0',HOST:'127.0.0.1'},windowsHide:true});
 let browser;
 try{
  server.stderr.pipe(process.stderr);
  const url=String((await once(server.stdout,'data'))[0]).match(/http:\/\/127.0.0.1:\d+\//)[0];
  browser=await chromium.launch({channel:'msedge',args:['--enable-gpu','--use-angle=d3d11']});
  const errors=[];
  async function client(){
   const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
   p.on('pageerror',e=>errors.push(e.message));
   p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))errors.push(r.url())});
   for(const [file,resource] of [['three.module.js',three],['peerjs.min.js',peer]])
    await p.route('**/'+file,r=>r.fulfill({path:resource,contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
   await p.goto(url+'#online');await p.waitForSelector('#host');
   return p;
  }
  const a=await client(),b=await client();
  await a.tap('#tdmBtn');await a.tap('#arenas button:nth-child(4)');await a.tap('#host');
  await a.waitForSelector('#room');await b.fill('#code',await a.innerText('#room'));await b.tap('#join');
  await b.waitForSelector('#ready');await a.tap('#enter');await b.tap('#enter');
  for(const p of [a,b]){
   await p.waitForSelector('#minimap');await p.waitForFunction(()=>document.getElementById('banner').hidden);
   assert(await p.evaluate(()=>document.getElementById('minimap').getContext('2d').getImageData(10,10,1,1).data[3]>0));
  }
  assert.deepEqual(errors,[]);
  console.log('Standalone server / two browser clients / TDM / Neon Row / live HUD passed');
 }finally{await browser?.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});

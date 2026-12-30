// Local browser regression harness. All hooks are injected into a test copy.
const {chromium}=require('playwright'),path=require('node:path');
const fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const out=path.resolve(process.env.BENCH_OUT||'bench-results');
const three=path.join(path.dirname(require.resolve('three')),'three.module.js');
const peer=process.env.PEER_JS||require.resolve('peerjs/dist/peerjs.min.js');
fs.mkdirSync(out,{recursive:true});

function hooks(){
 const check=(v,why)=>{if(!v)throw Error(why)};
 function setup(mode=0){
  if(game)toMenu();
  role=mode?'host':'bot';locked=true;freeMode=mode===5;teamRace=mode===6;
  lineup=Array.from({length:Math.min(4,mode)*2},(_,i)=>({id:i,team:i%2,name:'Seat '+i,ai:i>=2,skins:[i%6,1,2]}));
  begin();advance(3.01);
  if(deathmatch()){game.t=12;game.safe.fill(0)}
  players.forEach((p,i)=>{p.x=6;p.z=-6+i});
 }
 function aim(i,j,w){
  players.forEach((p,k)=>{if(k!==i&&k!==j){p.x=6;p.z=-6+k}});
  Object.assign(players[i],{x:-12.13,z:1.9,y:0,yaw:0,pitch:-.095,w,punch:0});
  Object.assign(players[j],{x:-12.13,z:-1.9,y:0,yaw:Math.PI,hp:1});
  actors[j]&&(actors[j].remote=null);
 }
 function fire(i,j,w){
  aim(i,j,w);fireFeedback(players[i]);trace(i,online()?players:players[j]);
  check(players[j].hp===0,'missed '+[i,j,w,game.r]);
 }
 function tick(dt){
  const viewer=cameraPlayer();
  actors.forEach((a,i)=>drawSoldier(dt,players[i],a,viewer));updateSignature(dt);
 }
 window.qa={
  get candidate(){return candidate},get spin(){return turn},get saved(){return kit.skins},
  get audio(){return Object.keys(gates)},get motion(){return reducedMotion},
  capture(id,k){
   candidate=id;currentGun=k;turn=pitch=0;displayKit();
   const el=$('turntable'),fx=$('signatureView');
   signature(fx.getContext('2d'),id,.44);
   return [el.toDataURL(),fx.toDataURL()];
  },
  demo(id){
   setup();kit.skins[0]=id;equip(0);aim(0,1,0);tick(0);
   playFrame(.016,.016,now());fire(0,1,0);
  },
  draw(t){
   tick(t);hit=flash=kick=shake=0;updateEffects(Infinity);frozen=true;playFrame(.016,.016,now());frozen=false;
  },
  async soundTest(){
   // Render through the production mixer without relying on a sound device.
   const factory=window.AudioContext,defaults={...pref};
   await ac?.close();
   window.AudioContext=class extends OfflineAudioContext{constructor(){super(2,72000,48000)}};
   const results={};
   async function measure(events,changes={}){
    Object.assign(pref,defaults,changes);
    ac=master=null;
    for(const k in gates)delete gates[k];
    audio();for(const event of events)sfx(event);
    const buffer=await ac.startRendering(),samples=buffer.getChannelData(0);
    let peak=0,power=0;
    for(const v of samples){peak=Math.max(peak,Math.abs(v));power+=v*v}
    check(Number.isFinite(peak)&&peak<1,'clipped or invalid signal '+events);
    return [Number(peak.toFixed(5)),Number(Math.sqrt(power/samples.length).toFixed(5))];
   }
   try{
    for(const event of ['rifle','shotgun','sniper','reload','hit','head','confirm','streak','spree','win','loss','draw',0,1,2,3,4,5]){
     const result=await measure([event]);check(result[1]>0,'silent '+event);
     results[event]=result;
    }
    for(const [name,events] of [['weapons',['rifle','reload']],['cosmetics',[2]],['feedback',['head','win']],['volume',['rifle','step',0]],['mute',['step','win',3]]]){
     check((await measure(events,{[name]:name==='mute'?true:0}))[0]===0,'mute '+name);
    }
    results.stack=await measure(['sniper','head','confirm','spree',2,'win'],{cosmetics:65});
    return results;
   }finally{window.AudioContext=factory}
  },
  combat(){
   const summaries=[];
   for(let w=0;w<3;w++)for(let id=0;id<6;id++){
    setup();kit.skins[w]=id;equip(w);fire(0,1,w);tick(.32);
    const a=actors[1];
    check(a.root.visible&&a.torso.position.y<.9,'pose');
    check(game.phase==='break'&&game.t===2.45&&game.s[0]===1&&burst.active&&burst.id===id,'pair '+id);
    tick(.48);check(a.fading.length&&a.fading.every(([o,m])=>o.material!==m&&o.material.opacity<m.opacity),'opacity');
    tick(.45);check(!a.root.visible&&!burst.active,'cleanup');
    advance(2.46);check(game.phase==='ready'&&game.t===3&&a.fall===0&&!a.fading.length,'reset');
    advance(3);check(game.phase==='live'&&game.t===75,'clock');
    endRound(0,false,'time');check(!burst.active,'timeout');
   }
   summaries.push('18 decisive bot defeats, fades, clock resets and timeout exclusions');
   setup();fire(1,0,0);playFrame(.04,.04,now());check(localFall>0&&!burst.active&&game.winner===1,'first person');
   advance(2.5);check(localFall===0&&me().hp===100,'local reset');
   for(let n=1;n<=4;n++){
    setup(n);
    for(let j=1;j<2*n;j+=2){
     fire(0,j,0);tick(.1);
     check(burst.active===(j===2*n-1),'only last elimination '+n);
    }
    check(game.winner===0&&game.stats[0][0]===n,'team score');
   }
   summaries.push('First-person defeat, 1v1 through 4v4 last opponent only');
   for(const n of [5,6]){
    setup(n);
    for(const j of [1,3,0]){
     const i=j===0?1:0;
     fire(i,j,0);tick(.8);
     check(!burst.active&&game.phase==='live','early finisher');
     advance(2.99);check(!players[j].hp,'early revive');
     advance(.011);check(players[j].hp===100&&protectedPlayer(j)&&(!actors[j]||actors[j].fall===0),'revive');
     advance(1.601);check(!protectedPlayer(j),'protection');
    }
    if(n===5)game.stats[0][0]=19;else game.s[0]=39;
    fire(0,3,2);check(game.phase==='break'&&game.winner===0&&burst.active&&burst.id===2,'target');
    advance(2.46);check(game.phase==='end','race end');
   }
   summaries.push('FFA and TDM human, bot and local revives at 3 s, 1.6 s shield, goals 20/40');
   pref.finishers=false;setup();fire(0,1,0);check(!burst.active,'off');
   pref.finishers=true;reducedMotion=true;setup();fire(0,1,1);tick(.33);
   const version=burst.frame;tick(.2);
   check(burst.active&&burst.frames===1&&burst.frame===version&&actors[1].torso.position.y===.97,'reduced');
   setup();fire(1,0,0);playFrame(.05,.05,now());
   check(view.fading.length>0,'first person fade');advance(2.46);check(!view.fading.length,'first person restored');
   reducedMotion=false;setup();fire(0,1,0);Object.assign(foe(),{ground:false,y:1.2});
   tick(.22);const y=actors[1].root.position.y;tick(.22);
   check(y>actors[1].root.position.y&&actors[1].root.position.y>=0,'airborne defeat');
   graphics.effects='Low';setup();fire(0,1,0);tick(.1);
   const v=burst.frame;tick(.03);check(burst.frames===12&&v===burst.frame,'low');
   summaries.push('Toggle, static reduced-motion frame and throttled Low effect');
   toMenu();return summaries;
  }
 };
}
const html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace('lastFrame=now();frame();','('+hooks.toString()+')();preview(arena,0);');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu','--use-angle=d3d11']});
 const errors=[];
 try{
 const p=await browser.newPage({viewport:{width:1366,height:850},hasTouch:true,deviceScaleFactor:1,reducedMotion:'no-preference'});
 p.setDefaultTimeout(12000);
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text());errors.push(m.text())}});
 await p.route('**/*',r=>{
  const f=new URL(r.request().url()).pathname.slice(1);
  if(f.endsWith('three.module.js'))return r.fulfill({path:three,contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'}});
  if(f.endsWith('peerjs.min.js'))return r.fulfill({path:peer,contentType:'text/javascript'});
  if(f.endsWith('.js')||f.startsWith('assets/'))return r.fulfill({path:path.join(root,f),contentType:f.endsWith('js')?'text/javascript':'image/webp'});
  return r.fulfill({body:html,contentType:'text/html'});
 });
 await p.addInitScript(()=>{if(!localStorage.getItem('breachline.armory.v1'))localStorage.setItem('breachline.armory.v1',JSON.stringify({skins:[4,3,5]}))});
 await p.goto('http://localhost:18274');await p.waitForFunction(()=>!!window.qa);
 const open=()=>p.click('nav [data-open=locker]');
 await open();assert.deepEqual(await p.evaluate(()=>qa.saved),[4,3,5]);
 await p.locator('#turntable').press('ArrowRight');assert(await p.evaluate(()=>qa.spin>0));
 await p.locator('#turntable').press('Home');assert.equal(await p.evaluate(()=>qa.spin),0);
 for(let id=0;id<6;id++){
  await p.tap('#swatches button:nth-child('+(id+1)+')');await p.tap('#playFx');
  assert(await p.isVisible('#signatureView'));assert.equal(await p.evaluate(()=>qa.candidate),id);
  assert.deepEqual(await p.evaluate(()=>qa.saved),[4,3,5]);
 }
 console.log('Preview audio gates',await p.evaluate(()=>qa.audio));
 assert.equal(await p.evaluate(()=>qa.audio.filter(k=>/^\d/.test(k)).length),6);
 await p.locator('#equip').press('Enter');await p.reload();await p.waitForFunction(()=>!!window.qa);
 assert.deepEqual(await p.evaluate(()=>qa.saved),[5,3,5]);await open();
 const shot=name=>p.screenshot({path:path.join(out,name+'.png'),animations:'disabled'});
 for(const [width,height] of [[280,653],[344,882],[568,320],[653,280],[720,720],[812,375],[1366,850]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(200);
  await p.click('#swatches button:nth-child(2)');
  const over=await p.evaluate(()=>[locker,...locker.querySelectorAll('button')].filter(b=>b.scrollWidth-b.clientWidth>1).map(b=>b.id||b.textContent));
  assert.deepEqual(over,[]);await shot('locker-'+width);
 }
 for(let k=0;k<3;k++)for(let i=0;i<6;i++){
  const [gun,fx]=await p.evaluate(([i,k])=>qa.capture(i,k),[i,k]);
  for(const [name,data] of [['gun-'+k+'-'+i,gun],['fx-'+i,fx]])fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(data.split(',')[1],'base64'));
 }
 await p.keyboard.press('Escape');await p.click('nav [data-open=settings]');
 await p.uncheck('#finishers');await p.fill('#cosmetics','24');await p.reload();await p.waitForFunction(()=>!!window.qa);
 assert.equal(await p.isChecked('#finishers'),false);assert.equal(await p.inputValue('#cosmetics'),'24');
 await p.click('nav [data-open=settings]');await p.check('#finishers');await p.click('#settings [data-close]');
 console.log('Saved skins, preview without equip, keyboard, touch, settings and 7 layouts PASS');
 for(let i=0;i<6;i++){
  await p.evaluate(i=>qa.demo(i),i);
  await p.evaluate(()=>qa.draw(.48));await shot('combat-'+i);
 }
 console.log(await p.evaluate(()=>qa.combat()));
 console.log('Web Audio [peak, RMS] at 48 kHz',await p.evaluate(()=>qa.soundTest()));
 assert.deepEqual(errors,[]);console.log('PASS');
 }finally{await browser.close()}
})()

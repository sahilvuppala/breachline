// Synthetic standard Gamepad + Playwright key and touch events. Real browser, no USB device.
const assert=require('node:assert/strict'),path=require('node:path');
module.exports=async(p,m,out)=>{
 const snap=(page,name)=>page.screenshot({animations:'disabled',path:path.join(out,name+'.png')});
 const load=async page=>{await page.reload();await page.waitForFunction(()=>!!window.probe)};
 const live=async page=>page.evaluate(()=>{probe.setup(0);probe.at(-12,2);probe.run(true)});
 const tick=async(page,n=1)=>page.evaluate(n=>{
  for(let i=0;i<n;i++)probe.tick(1/60);
  probe.playFrame(.016,.016,probe.now()+.2,true);
  return {...probe.me(),auto:probe.autoRun};
 },n);
 const pad=async(buttons=[],axes=[0,0,0,0])=>p.evaluate(([buttons,axes])=>{
  const g=window.testPad;g.axes=axes;
  g.buttons.forEach((b,i)=>b.pressed=buttons.includes(i));
  probe.controller.poll(1/60,window.padTime+=.12);
 },[buttons,axes]);
 const tap=async(...buttons)=>{await pad(buttons);await pad()};
 const focus=()=>p.evaluate(()=>document.activeElement.id||document.activeElement.textContent.trim());
 const nav=async(selector)=>{
  for(let n=0;n<80;n++){
   if(await p.evaluate(selector=>document.activeElement.matches(selector),selector))return;
   await tap(13);
  }
  throw Error(selector+' unreachable. Focus '+await focus());
 };
 const connect=async()=>{
  await p.evaluate(()=>{
   window.padTime=0;
   window.testPad={id:'Simulated standard pad',index:0,mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))};
   Object.defineProperty(navigator,'getGamepads',{value:()=>[testPad],configurable:true});
   dispatchEvent(Object.assign(new Event('gamepadconnected'),{gamepad:testPad}));
  });await pad();await tap(0);
 };
 await p.evaluate(()=>{
  const b=probe.binds;
  for(const id of ['prone','peekLeft','peekRight','autoRun'])delete b[id];
  b.inspect=['KeyF','KeyQ'];b.reload=['KeyZ','CapsLock'];
  localStorage.setItem('breachline.bindings.v2',JSON.stringify(b));
  localStorage.setItem('breachline.input',JSON.stringify({mode:'auto',sense:1.45}));
 });
 await load(p);
 const kb=await p.evaluate(()=>probe.binds);
 assert.deepEqual(kb.inspect,['KeyF','KeyQ']);assert.deepEqual(kb.reload,['KeyZ','CapsLock']);
 assert.notEqual(kb.autoRun[0],'CapsLock');assert.notEqual(kb.prone[0],'KeyZ');
 await p.click('#menu [data-open=settings]');await p.click('[aria-controls=controls]');
 await p.click('#resetBinds');await p.fill('#sensitivity','1.3');await p.fill('#mouseAds','0.75');
 await p.click('#touchTab');assert.equal(await p.inputValue('#touchAds'),'1.45');
 await p.fill('#touchSense','1.1');await p.fill('#touchAds','0.65');
 await p.click('#padTab');await p.fill('#padSense','1.5');await p.fill('#padAds','0.95');await p.fill('#leftDead','0.23');await p.fill('#rightDead','0.17');
 await load(p);
 assert.deepEqual(await p.evaluate(()=>['sensitivity','mouseAds','touchSense','touchAds','padSense','padAds','leftDead','rightDead'].map(k=>+document.getElementById(k).value)),[1.3,.75,1.1,.65,1.5,.95,.23,.17]);
 await live(p);await p.keyboard.press('CapsLock');
 let a=await tick(p,14);assert(a.auto&&a.sprinting);
 await p.keyboard.press('KeyC');a=await tick(p);assert(!a.auto&&a.slide>0);
 await live(p);await p.keyboard.press('CapsLock');await p.keyboard.press('KeyZ');
 a=await tick(p,28);assert(a.prone>.98&&!a.auto&&!a.sprinting);
 await p.keyboard.press('Space');a=await tick(p,45);assert(a.prone===0&&a.ground);
 await p.keyboard.down('KeyX');assert((await tick(p,20)).lean<-.85);await p.keyboard.up('KeyX');
 await p.keyboard.down('KeyV');assert((await tick(p,23)).lean>.85);await p.keyboard.up('KeyV');
 await p.keyboard.press('CapsLock');await p.evaluate(()=>probe.me().hp=0);assert(!(await tick(p)).auto);
 await p.evaluate(()=>probe.toMenu());await connect();assert.equal(await focus(),'start');
 await nav('#arenas button:nth-child(4)');await tap(0);assert.equal(await p.evaluate(()=>probe.mapId),3);
 await nav('#menu [data-open=settings]');await tap(0);await tap(5);await tap(5);await tap(5);
 await nav('#padSense');await tap(15);assert.equal(await p.inputValue('#padSense'),'1.55');
 await snap(p,'controller');
 await nav('[data-pad=jump]');await tap(0);await tap(1);
 assert.equal(await p.innerText('[data-pad=jump]'),'B');assert.equal(await p.innerText('[data-pad=crouch]'),'A');
 assert.match(await p.innerText('#padHint'),/Swapped/);
 await load(p);assert.equal(await p.innerText('[data-pad=jump]'),'B');
 await connect();await nav('#menu [data-open=settings]');await tap(0);await tap(5);await tap(5);await tap(5);
 await nav('#resetBinds');await tap(0);assert.equal(await p.innerText('[data-pad=jump]'),'A');
 await tap(4);await nav('#hudPrefs [data-edit]');await tap(0);await pad();
 await nav('#partChoice');await tap(15);
 const item=await p.inputValue('#partChoice'),pos=await p.locator('#'+item).boundingBox();
 await pad([],[0,0,-1,0]);await pad();
 assert((await p.locator('#'+item).boundingBox()).x<pos.x);
 await nav('#hudSave');await tap(0);
 assert(await p.evaluate(id=>JSON.parse(localStorage.getItem('breachline.hud.1.desktop.landscape'))[id].x>0,item));
 await tap(1);await nav('#menu [data-open=locker]');await tap(0);
 await nav('#swatches button:nth-child(2)');await tap(0);await nav('#equip');await tap(0);
 assert(await p.evaluate(()=>JSON.parse(localStorage.getItem('breachline.armory.v1')).skins[0]===1));
 await tap(1);await nav('#modes button:nth-child(2)');await tap(0);await nav('#code');await tap(0);await tap(0);
 await tap(14);assert.equal(await focus(),'Done');await tap(0);assert.equal(await p.inputValue('#code'),'A');
 await nav('#modes button:first-child');await tap(0);await nav('#start');await tap(0);await pad();
 await p.evaluate(()=>probe.advance(3.01));assert(await p.evaluate(()=>probe.locked&&probe.game.phase==='live'));
 const cmd=()=>p.evaluate(()=>probe.localCommand());
 const orig=await cmd();await pad([],[.04,-.1,.04,.02]);assert.deepEqual(await cmd(),orig);
 await pad([10],[0,-1,.7,0]);const moving=await cmd();assert(moving.f===1&&moving.sprint&&moving.yaw<orig.yaw);
 await pad();await tap(11);assert((await tick(p,24)).prone>.95);
 await tap(11);await tick(p,43);await pad([4]);assert((await tick(p,18)).lean<-.9);
 await pad([5,6,7]);const shot=await cmd();assert(shot.ads&&shot.fire&&shot.lean===1);
 await pad();await tap(8,2);assert.equal((await cmd()).w,1);
 await tap(8,10);assert(await p.evaluate(()=>probe.autoRun));await tap(9);assert(await p.evaluate(()=>probe.panel==='pause'&&!probe.autoRun));
 await nav('#resume');await tap(0);await pad();
 await p.keyboard.down('KeyW');assert(!await p.evaluate(()=>probe.controller.active));await p.keyboard.up('KeyW');
 await tap(8,10);assert(await p.evaluate(()=>probe.autoRun));
 await p.evaluate(()=>{testPad.connected=false;dispatchEvent(Object.assign(new Event('gamepaddisconnected'),{gamepad:testPad}))});
 assert(await p.evaluate(()=>probe.panel==='pause'&&!probe.autoRun&&!probe.controller.active));
 await connect();await nav('#resume');await tap(0);
 await p.evaluate(()=>{probe.game.phase='break';probe.game.s=[5,0];probe.game.t=.01;probe.advance(.02)});
 await pad();await nav('#finish [data-leave]');await tap(0);
 assert(await p.isVisible('#start'));
 console.log('Profiles, keyboard, gamepad menus, text entry, swapping, gameplay, switching, disconnect and results passed');
 // Pose the second actor using the same transition and collision code as a remote input.
 for(const pose of ['prone','peek']){
  await p.evaluate(pose=>{
   probe.setup(0);
   probe.at(-12.13,1.35,0,0,pose==='prone'?-.38:-.22);
   const q=Object.assign(probe.foe(),{x:-12.13,z:-1.85,y:0,yaw:pose==='prone'?1.94:Math.PI,pitch:0});
   for(let i=0;i<45;i++)probe.world.move(probe.arena,q,{x:0,f:0,c:0,prone:pose==='prone',lean:pose==='peek'?1:0},1/60);
   probe.controller.native();probe.play(0);
   const a=probe.actors[1],head=a.helmet.getWorldPosition(new probe.T.Vector3());
   const error=head.distanceTo(probe.eyes(q));
   if(error>.04)throw Error('Head offset '+error);
  },pose);
  await snap(p,'operator-'+pose);
 }
 await live(m);
 const drag=async()=>{
  const stick=await m.locator('#stick').boundingBox();
  const [x,y]=[stick.x+stick.width/2,stick.y+stick.height/2];
  const c=await m.context().newCDPSession(m);
  for(const type of ['touchStart','touchMove','touchEnd'])await c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:type==='touchStart'?y:y-stick.width*.75}]});
  await c.detach();return tick(m,16);
 };
 a=await drag();assert(a.auto&&a.sprinting);await snap(m,'auto-run');
 await m.tap('#autoZone');assert(!(await tick(m)).auto);
 await m.tap('#proneBtn');assert((await tick(m,30)).prone>.98);await snap(m,'mobile-prone');
 await m.tap('#proneBtn');await tick(m,43);
 await m.tap('#peekLeft');assert((await tick(m,18)).lean<-.88);
 await m.tap('#peekRight');assert((await tick(m,23)).lean>.88);await snap(m,'mobile-peek');
 await m.tap('#menuBtn');await m.tap('#pause [data-edit]');
 for(const id of ['proneBtn','peekLeft','peekRight','autoZone']){
  await m.selectOption('#partChoice',id);await m.fill('#itemScale','110');await m.fill('#itemAlpha','85');
 }
 await snap(m,'touch-editor');await m.tap('#hudSave');
 await m.tap('#pause [data-tab=controls]');await m.tap('#touchTab');await m.uncheck('#autoTouch');
 await load(m);await live(m);assert(!(await drag()).auto);assert(await m.isHidden('#autoZone'));
 assert(await m.evaluate(()=>['proneBtn','peekLeft','peekRight','autoZone'].every(k=>{
  const v=JSON.parse(localStorage.getItem('breachline.hud.1.touch.landscape'))[k];return v.s===1.1&&v.a===.85;
 })));
 console.log('Touch gesture lock, stop, disabled auto-run, prone and both peek buttons passed');
};

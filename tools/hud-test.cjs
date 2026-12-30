const assert=require('node:assert/strict'),path=require('node:path');
module.exports=async(p,out)=>{
 const snap=label=>p.screenshot({path:path.join(out,label+'.png')});
 const prefs=async()=>{
  await p.click('#menu [data-open=settings]');
  await p.click('[aria-controls=hudPrefs]');
 };
 const reload=async()=>{await p.reload();await p.waitForFunction(()=>!!window.probe)};
 const hud='breachline.hud.1.desktop.landscape';
 const health={x:.15,y:.78,s:.85,a:.95};
 await p.evaluate(([k,health])=>localStorage.setItem(k,JSON.stringify({health})),[hud,health]);
 await reload();await prefs();
 await p.uncheck('#showMap');await reload();
 await p.evaluate(()=>{probe.setup(0);probe.play(0)});
 assert(await p.isHidden('#minimap'));
 await p.evaluate(()=>probe.toMenu());await prefs();await p.check('#showMap');
 await p.click('#hudPrefs [data-edit]');await p.selectOption('#partChoice','minimap');
 await p.fill('#itemScale','120');await p.fill('#itemAlpha','90');
 const pos=await p.locator('#minimap').boundingBox();
 await p.mouse.move(pos.x+60,pos.y+60);await p.mouse.down();await p.mouse.move(pos.x+115,pos.y+105);await p.mouse.up();
 await p.click('#hudSave');await reload();
 const saved=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),hud);
 assert.deepEqual(saved.health,health);assert.equal(saved.minimap.s,1.2);
 assert.equal(saved.minimap.a,.9);assert(saved.minimap.x>.13&&saved.minimap.y>.16);
 console.log('saved per-layout adjustments',saved);
 await p.evaluate(()=>{probe.setup(0);probe.play(0)});
 assert(await p.isVisible('#minimap'));
 await p.evaluate(()=>probe.toMenu());
 await p.click('#menu [data-open=settings]');await p.click('[aria-controls=graphics]');
 for(const quality of ['Low','Medium','High','Ultra']){
  await p.selectOption('#preset',quality);
  await p.evaluate(()=>probe.preview(probe.arena,1));
  assert.equal(await p.evaluate(()=>probe.graphics.preset),quality);
 }
 await p.selectOption('#preset','High');await p.fill('#renderScale','77');
 for(const cap of [30,60,90,120,144,165,180,240,'Uncapped']){
  await p.selectOption('#fpsCap',String(cap));
  const count=await p.evaluate(()=>{
   let count=0;
   for(let i=0;i<960;i++)if(probe.renderDue(1+i/480,Number(probe.graphics.fpsCap)))count++;
   return count;
  });
  assert.equal(count,cap==='Uncapped'?960:2*cap);
 }
 await p.selectOption('#fpsCap','60');await reload();
 const graphics=await p.evaluate(()=>probe.graphics);
 assert.equal(graphics.renderScale,77);assert.equal(graphics.preset,'Custom');assert.equal(+graphics.fpsCap,60);
 console.log('all presets rendered, cap scheduler and graphics persistence passed');
 await p.evaluate(()=>document.querySelector('#resetGraphics').click());
 const check=async(ffa)=>{
  const result=await p.evaluate(ffa=>{
   probe.squad(2,ffa);
   probe.at(-12,-4,4.8,-1.55,-.18);
   const map=document.getElementById('minimap'),c=map.getContext('2d');
   const cyan=()=>probe.players.map(q=>{
    const k=Math.min(180/probe.arena.sx,136/probe.arena.sz);
    const rgb=c.getImageData(200+q.x*k,204+q.z*k,1,1).data;
    return rgb[0]===93&&rgb[1]===238&&rgb[2]===255;
   });
   const t=probe.now()+.5;
   probe.playFrame(.001,.001,t,true);
   const frame=cyan();
   // Change one friend and one hostile within a single marker interval.
   probe.players[2].team=1;probe.players[1].team=0;
   probe.playFrame(.001,.001,t+.001,true);
   const swapped=cyan();
   probe.players[1].hp=0;
   probe.playFrame(.001,.001,t+.002,true);
   const removed=cyan();
   probe.players[1].hp=100;probe.players[1].team=1;probe.players[2].team=ffa?2:0;
   probe.playFrame(.001,.001,t+.004,true);
   return [frame,swapped,removed];
  },ffa);
  const rows=result.map(row=>row.flatMap((v,i)=>v?[i]:[]));
  assert.deepEqual(rows,ffa?[[],[],[]]:[[2,4],[1,4],[4]]);
  console.log(ffa?'FFA':'team','cyan marker indices',rows);
 };
 await check(false);await snap('team-bridge');
 await check(true);await snap('ffa-bridge');
 await p.evaluate(()=>{
  probe.setup(3);
  const d=probe.arena.devices[0];
  probe.at(d.part.x,d.part.z,0,1.1,-.25);
  if(!probe.world.interact(probe.arena,probe.me(),probe.players))throw Error('boarding');
  probe.world.advanceDevices(probe.arena,probe.players,1);
  probe.playFrame(1/60,1/60,probe.now()+1,true);
 });
 await snap('lift');
 await p.evaluate(()=>{
  for(let id=0;id<5;id++){
   probe.setup(id);probe.play(0);
   probe.showShot({i:0,w:0,origin:[0,1.65,0],rays:[[0,1,-2,1]]});
   probe.play(1);
  }
 });
 console.log('wall impacts on every arena passed');
};

import {layout,names} from '../levels.js';
import * as w from '../world.js';
import * as nav from '../navigation.js';
import assert from 'node:assert/strict';
for(let id=0;id<5;id++){
 const m=layout(id);w.resetDevices(m);nav.graph(m);
 for(const hz of [30,60,144])for(const s of m.stairs){
  const [dx,dz]={e:[1,0],w:[-1,0],n:[0,-1],s:[0,1]}[s.dir];
  const len=dx?s.w:s.d;
  const p=Object.assign(w.spawnAt(m,0),{x:s.x-dx*(len/2+.45),z:s.z-dz*(len/2+.45),yaw:0});
  for(let i=0;i<hz*(len+1)/5.85;i++)w.move(m,p,{x:dx,f:-dz,c:0},1/hz);
  assert(Math.abs(p.y-m.H)<.01,names[id]+' '+hz+' Hz '+s.dir);
 }
 if(id===0){
  const p={...w.spawnAt(m,0),x:-8.34,z:-3.21};
  assert.equal(w.nearby(m,p).kind,'door');
  const u={};nav.steer(m,p,{path:[],state:'SEEK'},u);
  assert(u.use&&w.interact(m,p,[p]));
  assert.equal(m.devices[1].to,1);assert.equal(m.devices[0].to,0);
 }
 if(id===3){
  assert.equal(w.receiveDevices(m,[[1,1],[NaN,0]]),false);
  assert.deepEqual(w.packDevices(m),[[0,0],[0,0]]);
  assert(w.receiveDevices(m,[[1,1],[1,1]]));
  for(const {part:b} of m.devices){
   const path=nav.plan(m,{x:b.x-2,z:b.z,y:0},{x:b.x+2,z:b.z,y:0},false);
   assert(path.length>2&&path.at(-1).x>b.x+1.6);
   assert(path.every(n=>!w.overlap(n.x,n.z,b,.339)),'route crossed an empty shaft');
  }
  w.resetDevices(m);
 }
 const a=w.spawnAt(m,0),b=w.spawnAt(m,1);
 const start=performance.now();
 for(let i=0;i<100;i++)nav.plan(m,a,b,false);
 console.log(names[id],(performance.now()-start).toFixed(1),'ms / 100 cross-map plans');
}

// First V3 gate. Run this before adding other arena mechanics.
import assert from 'node:assert/strict';
import {layout} from '../levels.js';
import {spawnAt,move,hazard,surfaceAt} from '../world.js';
const m=layout(2);
const at=(x,z,y=0)=>Object.assign(spawnAt(m,0),{x:x-m.sx,z:z-m.sz,y,yaw:0});
for(const hz of [30,60,144,240]){
 const tick=(p,x,f)=>{move(m,p,{x,f,c:0},1/hz);return hazard(m,p,1/hz)};
 function walk(p,x,z,y){
  x-=m.sx;z-=m.sz;
  for(let t=0;t<6*hz;t++){
   const a=x-p.x,b=p.z-z,l=Math.hypot(a,b);
   if(l<.15)break;
   assert.ok(!tick(p,a/l,b/l));
  }
  assert.ok(Math.hypot(p.x-x,p.z-z)<.21&&Math.abs(p.y-y)<.03,JSON.stringify({x,z,y,p}));
 }
 const upper=at(2.4,6.5);
 for(const t of [[12,6.5],[12,15],[38,15],[38,22.5]])walk(upper,...t,m.H);
 const lower=at(14,9);
 for(const t of [[20,9],[20,11.6],[25,11.6],[25,20],[37,20]])walk(lower,...t,0);
 for(const x of [25,21]){
  const p=at(x,15,m.H),events=[];
  for(let i=0;i<hz*4;i++){const ev=tick(p,0,i<hz*.5?-1:0);if(ev)events.push(ev)}
  if(x===25){assert.equal(p.y,0);assert.ok(p.ground);assert.equal(p.hp,100);assert.deepEqual(events,[])}
  else{assert.deepEqual(events,['Fall']);assert.equal(p.hp,0)}
 }
 const ice=at(12,29);assert.equal(surfaceAt(m,ice).type,'ice');
 for(let i=0;i<hz;i++)move(m,ice,{x:1,f:0,c:0},1/hz);
 assert.ok(ice.vx>6.6&&ice.vx<6.8);
 const start=ice.x;
 for(let i=0;i<hz;i++)tick(ice,0,0);
 assert.ok(ice.x-start>1&&ice.x-start<2);
 const sprint=at(12,30);sprint.yaw=-Math.PI/2;
 for(let i=0;i<hz;i++)move(m,sprint,{x:0,f:1,c:0,sprint:true},1/hz);
 assert.ok(sprint.vx>10.7&&sprint.vx<10.82);
 move(m,sprint,{x:0,f:1,c:1,sprint:true},1/hz);
 assert.ok(sprint.vx>11.8&&sprint.vx<=12&&sprint.slide>.96);
 const exit=at(40,32);exit.vx=10;
 for(let i=0;i<hz*.65;i++)tick(exit,1,0);
 assert.equal(surfaceAt(m,exit),null);assert.ok(Math.abs(exit.vx-5.85)<.01);
 console.log(hz,'Hz | stairs, bridge, underpass, safe drop, single fatal fall, ice braking passed');
}

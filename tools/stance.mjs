import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import * as world from '../world.js';
import {layout} from '../levels.js';

const floor={x0:-100,x1:100,z0:-100,z1:100,y0:-1,y1:0};
const wall={x0:.36,x1:1,z0:-2,z1:2,y0:0,y1:2};
const roof={...floor,y0:.72,y1:2};
const range={starts:[{}],boxes:[floor],floors:[],walls:[],zones:[],devices:[]};
const eye=p=>world.eyes(p,new T.Vector3());
for(const file of ['index.html','arena.js']){
 const src=readFileSync(new URL('../'+file,import.meta.url),'utf8');
 const slab=Function('return '+src.match(/function slab\([^]*?\n}/)[0])();
 const hit=(p,x,y)=>world.rayPlayer(slab,new T.Vector3(x,y,-4),new T.Vector3(0,0,1),p,10,0);
 for(const rate of [30,60,144,240]){
  const p=world.spawnAt(range,0);
  const run=(u,n=rate)=>{while(n--)world.move(range,p,{x:0,f:0,c:0,...u},1/rate)};
  run({lean:1},1);assert(p.lean>0&&p.lean<1);
  run({lean:1,sprint:true});assert(eye(p).x>.37&&!p.sprinting);
  assert(hit(p,.38,eye(p).y).head);assert.equal(hit(p,0,eye(p).y).t,Infinity);
  range.boxes.push(wall);run({lean:1});assert(eye(p).x<=.131);
  p.yaw=-Math.PI/2;run({prone:true,lean:1,sprint:true});
  assert(p.prone>.99&&p.lean===0&&!p.sprinting&&eye(p).x<=.131);
  range.boxes.pop();p.yaw=0;run({prone:true});
  assert(Math.abs(eye(p).y-.46)<.01);assert.equal(hit(p,0,1).t,Infinity);
  assert(hit(p,0,.46).head);assert(hit(p,0,.15).t<4);
  range.boxes.push(roof);run({});assert(eye(p).y+.19<=roof.y0+.001);
  range.boxes.pop();run({c:1});assert(p.prone===0&&p.c>.99);
  run({sprint:true,f:1});assert(p.sprinting);
  run({sprint:true,f:1,c:1},1);assert(p.slide);
  run({lean:-1,prone:true},1);assert(!p.lean&&!p.prone);
  run({});run({prone:true,f:1,sprint:true});
  assert(Math.abs(p.vz)<1.31&&!p.sprinting);
  run({j:true},1);assert(p.ground);
 }
 console.log(file,'head, torso, wall, ceiling, posture and slide checks passed at 30/60/144/240 Hz');
}
for(let i=0;i<5;i++){
 const m=layout(i),p=world.spawnAt(m,0);
 for(let j=0;j<720;j++){
  p.yaw+=.028;
  world.move(m,p,{x:.35,f:1,prone:j%240<120,lean:j%240>150?1:0,c:0},1/60);
  const e=eye(p);
  assert(Number.isFinite(e.x+e.y+e.z));
  assert(!m.boxes.some(b=>e.y>b.y0&&e.y<b.y1&&world.inside(e,b)),i+' eye in solid');
 }
 for(const d of m.devices){
  world.resetDevices(m);
  Object.assign(p,{x:d.part.x+(d.gate?0:1),z:d.part.z,y:0,vx:0,vy:0,vz:0,ground:true});
  for(let j=0;j<50;j++)world.move(m,p,{x:0,f:0,c:0,prone:true},1/60);
  assert(world.interact(m,p,[p]));
  for(let j=0;j<130;j++)world.advanceDevices(m,[p],1/60);
  assert(d.amount===1&&!p.ride);
 }
}
console.log('All arenas, door, shutter and lift interactions passed');

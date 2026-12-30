import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import * as world from '../world.js';
import * as nav from '../navigation.js';
import {names,layout} from '../levels.js';
const T=createRequire(import.meta.url)('three');
const src=readFileSync(new URL('../arena.js',import.meta.url),'utf8').replace(/^import .*$/gm,'').replace('export function createArena','function createArena');
// Inject inspection only into this in-memory test copy.
const factory=Function('world','nav','names','layout',src.replace('return {join,leave,message,tick,status:',`return {join,leave,message,tick,advance,onlineBots,think,step,brain,applyInput,pack,unpack,environment,get m(){return arena},get g(){return game},get p(){return players},start(size,format){
 teamSize=size;teamRace=format==='tdm';freeMode=format==='ffa';fillMode='full';
 members=[member(0,'P1',0),member(1,'P2',1)];
 lineup=plannedTeams();begin();advance(3.01);
},status:`)+';return createArena')(world,nav,names,layout);
const close=(v,target,tol=.001)=>assert.ok(Math.abs(v-target)<tol,v+' expected '+target);
for(let last=-1;last<5;last++){
 const histogram=[0,0,0,0,0];
 for(let t=0;t<200;t++)histogram[world.drawMap(last,()=>(t+.5)/200)]++;
 histogram.forEach((n,i)=>assert.equal(n,i===last?0:last===-1?40:50));
}
let cases=0;
for(let id=0;id<5;id++){
 const room=factory(T,{map:id}),m=room.m;
 assert.equal(m.nodes.length,m.reachable.size);assert.equal(m.respawns.length,32);
 const clear=p=>!m.walls.some(b=>b.y1>p.y+.001&&b.y0<p.y+1.84&&world.overlap(p.x,p.z,b,.339));
 for(const fmt of [1,2,3,4,'ffa','tdm']){
  room.start(typeof fmt==='number'?fmt:4,fmt);
  assert.equal(room.g.phase,'live');
  assert.equal(room.p.length,typeof fmt==='number'?fmt*2:8);
  for(const p of room.p){
   assert.ok(clear(p),names[id]+' blocked start '+JSON.stringify(p));assert.equal(world.surfaceAt(m,p),null);
   assert.ok(room.unpack(room.pack(p)));assert.ok(room.p.every(q=>p===q||Math.hypot(p.x-q.x,p.z-q.z)>.7));
  }
  for(let frame=0;frame<300;frame++){room.advance(1/60);room.onlineBots(1/60)}
  for(const p of room.p)assert.ok(Number.isFinite(p.x+p.y+p.z+p.hp));
  cases++;
 }
 for(const d of m.devices){
  world.resetDevices(m);
  const p=Object.assign(world.spawnAt(m,0),{x:d.part.x+(d.gate?0:1),z:d.part.z});
  assert.ok(world.interact(m,p,[p]));
  for(let j=0;j<125;j++)world.advanceDevices(m,[p],1/60);
  assert.equal(d.amount,1);
  if(d.gate){close(p.y,m.H);assert.equal(p.ride,0);assert.ok(clear(p))}
  assert.ok(world.interact(m,p,[p]));
  if(!d.gate)p.x=d.part.x;
  for(let j=0;j<125;j++)world.advanceDevices(m,[p],1/60);
  if(d.gate){
   close(p.y,0);assert.ok(clear(p));
   const edge={...p,x:d.part.x1-.08};
   assert.equal(world.interact(m,p,[p,edge]),false,'Partially boarded player must block departure');
   const waiting={...p,x:d.part.x1+.34,y:m.H};
   assert.ok(world.interact(m,waiting,[waiting]),'Call from other landing at gate edge');
   for(let j=0;j<125;j++)world.advanceDevices(m,[waiting],1/60);
   close(d.part.y1,m.H);assert.equal(waiting.ride,0);
   const u={},ai={path:[d.landings[1],d.landings[0]],state:'SEEK'};
   Object.assign(waiting,{x:d.part.x});nav.steer(m,waiting,ai,u);assert.equal(u.use,true);
   assert.ok(world.interact(m,waiting,[waiting]));
   for(let j=0;j<125;j++)world.advanceDevices(m,[waiting],1/60);
   close(waiting.y,0);assert.equal(waiting.ride,0);
  }
  else{assert.equal(d.amount,1);assert.ok(clear(p))}
 }
 if(id===0){
  const p=Object.assign(world.spawnAt(m,0),{x:-5.3,z:-1.13});
  for(let j=0;j<60;j++)world.move(m,p,{x:0,f:0,c:0},1/60);
  assert.ok(p.x>-4.3&&p.x<-3.85);
  for(let j=0;j<20;j++)world.move(m,p,{x:1,f:0,c:0},1/60);
  assert.equal(p.carry,0);
 }
 if(id===1){
  const p=Object.assign(world.spawnAt(m,0),{x:-4,z:-2.9});
  for(let j=0;j<30;j++)world.move(m,p,{x:0,f:1,c:0},1/60);
  close(p.vx,5.85*.75);
  p.z=0;for(let j=0;j<30;j++)world.move(m,p,{x:0,f:1,c:0},1/60);
  close(p.vx,5.85);
 }
 if(id===4){
  for(const b of m.zones.filter(b=>b.type==='lava')){
   for(const v of [.01,.5,.99]){
    const probe={ground:true,y:0,z:b.z0+v*b.d,x:b.x0+b.dx*v+.01};
    assert.equal(world.surfaceAt(m,probe)?.type,'lava');
    probe.x-=.02;assert.notEqual(world.surfaceAt(m,probe)?.type,'lava');
   }
  }
  for(const b of m.floors.filter(b=>b.type==='plank')){
   const walker={...world.spawnAt(m,0),x:b.x,y:b.y1,z:b.z};
   assert.equal(world.hazard(m,walker,1),'');assert.equal(walker.hp,100);
  }
 }
 if(id===2||id===4){
  for(const fmt of [1,4,'ffa','tdm']){
   room.start(fmt===1?1:4,fmt);
   const p=room.p[0],race=typeof fmt==='string';
   if(id===2)p.y=-9;
   else{
    Object.assign(p,{x:-8,z:3});room.environment(1);close(p.hp,82);close(p.burn,3);
    p.x=0;room.environment(1);close(p.hp,78);
    p.z=8;room.environment(.03);close(p.burn,0);assert.ok(p.cooled>0);
    p.z=3;p.x=-8;room.environment(1);p.x=0;room.environment(4);close(p.hp,48);close(p.burn,0);
    p.x=-8;p.hp=1;
   }
   room.advance(.1);room.advance(.1);assert.equal(room.g.stats[0][1],1);assert.equal(room.g.frags,1);assert.equal(p.hp,0);
   assert.equal(room.g.phase,fmt===1?'break':'live');
   if(race){assert.deepEqual(room.g.s,[0,0]);room.advance(3.1);assert.equal(room.p[0].hp,100);assert.equal(room.p[0].burn,0)}
  }
 }
 console.log(names[id],m.nodes.length,'connected nodes, spawns and gameplay passed')
}
console.log('Passed',cases,'map / mode combinations');

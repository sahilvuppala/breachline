import * as world from '../world.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// Exercise production movement and packet decoding on an unobstructed floor.
function fixture(file){
 const src=readFileSync(new URL('../'+file,import.meta.url),'utf8');
 const fn=name=>src.match(new RegExp('function '+name+'\\([^]*?\\n}'))[0];
 const code=[src.match(/const R=\.34,.*/)[0],src.match(/const eye=.*/)[0],
  ...['spawn','move','applyInput'].map(fn)].join('\n');
 return Function("world",`
  const arena={starts:[{x:0,z:0}],floors:[],zones:[],walls:[],boxes:[{x0:-100,x1:100,z0:-100,z1:100,y0:-1,y1:0}]};
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),pi=Math.PI;
  const mix=(a,b,t)=>a*(1-t)+b*t,${src.match(/(approach=.+?\)),angle=/)[1]};
  ${code}
  const game={phase:'live',id:1,r:1},lineup=[{id:1}],players=[spawn(0)];
  let time=0;
  const now=()=>time,deathmatch=()=>false,link={ack:0,id:1,lastCredit:0,credit:0};
  function step(p,u,dt){p.yaw=u.yaw;move(p,u,dt)}
  return {spawn,move,packet(cmd){
   time+=cmd[1];
   applyInput(link,{id:1,r:1,type:'input',cmd:[cmd]});
   return players[0];
  }};
 `)(world);
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' vs '+b);
const speed=p=>Math.hypot(p.vx,p.vz);
for(const file of ['index.html','arena.js']){
 const {spawn,move,packet}=fixture(file);
 let id=0;
 for(const fps of [30,60,90,120,144,240]){
  for(const x of [-1,0,1])for(const f of [-1,0,1])for(const sprint of [true,false]){
   const p=spawn(0),yaw=p.yaw=1.13,u={x,f,sprint,c:0};
   const n=Math.max(1,Math.hypot(x,f)),side=x*5.85/n,forward=f*(sprint&&f>0?8.65:5.85)/n;
   let remote;
   for(let i=0;i<fps;i++){
    move(p,u,1/fps);
    remote=packet([++id,1/fps,yaw,0,x,f,sprint?2:0,0,0]);
   }
   near(p.vx*Math.cos(yaw)-p.vz*Math.sin(yaw),side);
   near(-p.vx*Math.sin(yaw)-p.vz*Math.cos(yaw),forward);
   near(remote.vx,p.vx);near(remote.vz,p.vz);
   assert.equal(remote.sprinting,sprint&&f>0);
   const start=[p.x,p.z];
   for(let i=0;i<fps;i++)move(p,u,1/fps);
   near(Math.hypot(p.x-start[0],p.z-start[1]),Math.hypot(side,forward));
   move(p,{...u,c:1},1/fps);
   assert.equal(p.slide>0,sprint&&f>0);
  }
 }
 for(let i=0;i<360;i++){
  const p=spawn(0),x=Math.sin(i*Math.PI/180),f=Math.cos(i*Math.PI/180);
  for(let j=0;j<60;j++)move(p,{x,f,sprint:true,c:0},1/60);
  assert.ok(speed(p)<=8.65+1e-8);
  near(p.vx,5.85*x);
  if(f<=0)near(speed(p),5.85);
 }
 const bot=spawn(0);
 for(let i=0;i<60;i++)move(bot,{x:1,f:0,dodge:true,c:0},1/60);
 near(speed(bot),8.65);
 console.log(file,'passed movement, packet validation, slide eligibility, analog sweep and bot dodge');
}

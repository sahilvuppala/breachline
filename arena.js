// Generated from the same rules as the browser build.
export function createArena(T,config={}){
const V=T.Vector3, vec=(x=0,y=0,z=0)=>new V(x,y,z),clamp=T.MathUtils.clamp, mix=T.MathUtils.lerp,pi=Math.PI, rand=Math.random;
const approach=(a,b,k,t)=>mix(a,b,1-Math.exp(-k*t)),angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),lerpAngle=(a,b,f)=>a+angle(a,b)*f;
const now=()=>performance.now()/1000;

const names=["Killhouse","Courtyard","Frostline","Neon Row"];

const sizes=[[13,15,12.85],[17,23,18.8],[24,31,26.8],[16,19,16.25]];
// Both new arenas have rotational symmetry. The only non-colliding art is
// outside the enclosure or suspended above the highest playable surface.
function frostline(add){
 const bunker=(x,z,w,d,h=4.15)=>{
  add(x,0,z,w,h,d,'station');
  add(x,h,z,w+.22,.25,d+.22,'snow');
 };
 const pod=(x,z,w=3,d=2)=>add(x,0,z,w,1.38,d,'rescue');
 for(const s of [-1,1]){
  add(0,0,s*31.3,49.2,4.6,.6,'barrier');
  add(s*24.3,0,0,.6,4.6,62,'barrier');
  add(0,4.6,s*31.3,49.2,.19,.74,'snow');
  add(s*24.3,4.6,0,.74,.19,62,'snow');
  bunker(0,s*30.5,15,1,6.8);
  // Two routes from each end to the insulated walkway and the open ridge.
  for(const a of [-1,1]){
   bunker(a*14.2,s*22.5,6.4,3.4);
   pod(a*6.3,s*22,3.7,2.1);
   pod(a*21.6,s*18.5,3.6,2.2);
   bunker(a*8.9,s*12.9,3.8,7.2,4.75);
   pod(a*6,s*7.2);
   pod(a*17.1,s*4,2.2,3.8);
   // Raised, enclosed skybridges with a passable undercroft.
   add(a*15.4,3.75,s*13.5,9.4,2.85,3.5,'glass');
   add(a*15.4,6.6,s*13.5,9.6,.2,3.7,'snow');
   bunker(a*22.05,s*13.5,3.9,3.5,6.6);
  }
  // Offset radio screens break the long angles from the team exits.
  bunker(s*1.85,s*16.3,4.6,2.25,3.15);
  pod(-s*3.3,s*12.7,2.2,3.2);
  bunker(s*11.2,0,4.55,5.8,3.95);
  bunker(s*22.15,0,3.7,5.2,3.4);
  pod(-s*13.7,s*8.7);
  pod(s*19.4,-s*24.5,2.25,3.1);
  add(s*11.2,4.2,0,4.1,2.6,4.1,s>0?'bayEast':'bayWest');
  add(s*11.2,6.8,0,4.3,.19,4.3,'snow');
 }
 // Raised antenna plinth with a low skirt for vaulting.
 bunker(0,0,6.8,6.8,4.4);
 for(const s of [-1,1])add(0,0,s*4.3,5.4,1.26,1.8,'rescue');
}
function neonRow(add){
 const screen=(x,z,w,d,h=3.95)=>{
  add(x,0,z,w,h,d,'slats');
  add(x,h,z,w+.16,.12,d+.16,'aqua');
 };
 const fan=(x,z,w=2.5,d=1.8)=>add(x,0,z,w,1.36,d,'fan');
 for(const s of [-1,1]){
  add(0,0,s*19.3,33.2,3.85,.6,'rail');
  add(s*16.3,0,0,.6,3.85,38,'rail');
  add(0,3.85,s*19.3,33.2,.085,.6,'pink');
  add(s*16.3,3.85,0,.6,.085,38,'aqua');
  screen(0,s*18.6,9,.8,5);
  // Staggered food stalls make a short route through the market and
  // a continuous outside flank with a sheltered entrance on each side.
  for(const a of [-1,1]){
   fan(a*5.1,s*12.5,3.3);
   screen(a*10.3,s*9.6,2.65,5.6);
   add(a*10.3,3.1,s*9.6,3.65,.26,6.5,'pink');
   add(a*10.3,3.36,s*9.6,3.7,.25,6.55,'rail');
   fan(a*14.7,s*7.3,2.6,2.1);
  }
  add(s*10.3,4.07,s*9.6,2.6,2.6,2.65,'drink');
  screen(s*14.55,0,2.9,4.8,4.75);
  add(s*14.55,4.87,0,2.68,3.1,4,'sushi');
  screen(s*5.6,s*3.95,3.25,2.6,3.35);
  fan(-s*6.2,s*2.2,2,3.1);
  fan(s*9.65,0,2.5,2);
  add(-s*1.15,0,s*8.45,4.15,1.24,1.7,'counter');
  screen(-s*5.35,s*17.4,2.4,3.2,3.7);
  add(s*9.45,0,s*17.25,3,3.6,3.5,'drink');
 }
 // Central kiosk with a canopy on all four sides.
 add(0,0,0,4.5,3.4,3.8,'slats');
 add(0,3.4,0,6.65,.32,5.95,'rail');
 add(0,3.72,0,6.69,.14,5.99,'pink');
 add(0,3.86,0,5.9,.22,5.1,'slats');
 add(0,4.08,0,4.5,3.85,3.75,'ramen');
 for(const s of [-1,1])add(0,0,s*2.37,4.5,1.21,.94,'counter');
}
// Box centers are world coordinates. Faces, walkable tops, cover and visibility all
// derive from these bounds. The factory accepts a bottom elevation for readability.
function layout(id){
 const boxes=[],[sx,sz,spawn]=sizes[id];
 function add(x,b,z,w,h,d,type){
  const y=b+h/2;
  boxes.push({x,y,z,w,h,d,type,x0:x-w/2,x1:x+w/2,y0:b,y1:b+h,z0:z-d/2,z1:z+d/2});
 }
 add(0,-.4,0,2*sx,.4,2*sz,'floor');
 if(id>=2){
  (id===2?frostline:neonRow)(add);
  return {boxes,sx,sz,spawn,id};
 }
 for(const s of [-1,1]){
  if(!id){
   add(0,0,s*15.3,26.8,9.3,.6,'wall');
   add(s*13.3,0,0,.6,9.3,30,'wall');
   add(0,0,s*14.91,7.6,4.55,.18,'shutter');
   for(const a of [-1,1]){
    add(a*4,0,s*14.82,.35,5,.36,'beam');
    add(a*8.1,0,s*14.89,6.1,6.35,.22,'sector'+(s>0?'2':'1'));
    add(s*12.87,0,a*7.5,.26,8.85,.45,'beam');
    add(a*9,0,s*5,2.8,2.95,6.6,'cargo');
    add(a*5.35,0,s*8.25,2.72,1.28,1.72,'crate');
    add(a*2.9,0,s*2.85,1.55,5.95,1.55,'pillar');
    add(a*2.9,5.95,s*2.85,1.55,3.04,1.55,'beam');
    add(a*2.9,8.64,s*2.85,1.92,.36,1.92,'steel');
    add(a*11.35,0,s*10.45,1.48,1.38,1.55,'box');
    add(s*12.93,5.72,a*7.5,.14,2.3,14.45,'window');
   }
   add(0,4.55,s*14.75,8.55,.5,.5,'beam');
   add(0,6.62,s*14.92,24.8,1.86,.16,'window');
   add(s*12.76,0,0,.48,9.3,.53,'beam');
   add(s*12.8,5.36,0,.4,.3,30,'beam');
   add(s*12.67,8.09,0,.66,.24,30,'steel');
   add(s*2.9,8.85,0,.52,.5,30,'beam');
   add(s*7.86,9.36,0,4.6,.24,30,'roof');
   add(s*11.75,9.36,0,2.1,.24,30,'roof');
   add(s*3.02,0,0,1.78,1.43,4.18,'box');
   add(s*8.65,0,0,2.28,1.16,2.4,'crate');
   add(s*1.42,0,s*10.55,3.55,1.18,1.68,'box');
   add(s*5.47,0,-s*4,2.4,1.46,1.76,'crate');
   add(s*4.54,0,s*1.4,1.66,1.25,1.8,'crate');
   add(s*12.87,0,0,.26,4.25,6,'sign'+(s>0?'B':'A'));
  }else{
   add(s*17.4,0,0,.8,6.8,46,'stone');
   add(0,0,s*23.4,35,7,.8,'stone');
   add(0,6.82,s*23,35,.36,1.25,'cap');
   add(s*17,6.66,0,1.2,.36,46,'cap');
   add(0,0,s*22.82,6.5,4.8,.36,'gate');
   add(s*16.9,2,0,.25,3.8,5,'banner');
   add(s*14,4.2,0,6,.65,25,'cap');
   for(const a of [-1,1]){
    add(8*a,0,s*21.6,5.5,9,2.8,'stone');add(8*a,8.94,s*21.6,5.9,.45,3.25,'cap');
    add(8*a,2,s*20.14,3.4,4.25,.12,'banner');
    add(11.55*a,0,s*5,1.75,4.2,6.45,'stone');
    add(11.55*a,3.62,s*5.95,1.83,.6,12,'stone');
    add(11.55*a,0,s*11.87,2,4.2,1.74,'stone');
    add(6.46*a,0,s*11.87,1.65,4.2,1.74,'stone');
    add(8.96*a,3.62,s*11.87,6.9,1.36,1.74,'stone');
    for(let i=0;i<4;i++){
     const w=.16+i*.19;
     for(const j of [-1,1])add((8.92+j*(1.54-w/2))*a,2.66+.24*i,s*11.87,w,.24,1.74,'stone');
    }
    add(8.94*a,3.75,s*11.87,6.85,.92,1.81,'gate');
    add(a*8.94,4.95,s*11.87,7.26,.32,2.04,'cap');
    add(a*11.55,0,s*1.58,2.1,3.64,.64,'cap');
    add(a*5.4,0,s*4.62,2.38,3.12,2.54,'stone');add(a*5.4,1.22,s*4.62,2.42,1.5,2.58,'banner');add(a*5.4,3.12,s*4.62,2.58,.23,2.73,'cap');
    add(a*14.55,0,s*6.9,1.95,1.35,2,'box');
    add(a*3.7,0,s*14.75,3.82,1.4,1.9,'crate');
   }
   add(s*7.6,0,0,3.3,1.4,2.12,'crate');
   add(s*2.33,1.14,0,1.87,1.26,3.8,'box');
   add(s*4.8,0,0,2.4,.65,3.8,'stone');
   add(s*.9,0,s*8.75,3.95,1.28,1.86,'box');
   add(s*12.9,0,-s*15.3,3.35,2.5,1.95,'stone');
  }
 }
 if(!id){
  // An opaque mid-lane stack breaks the spawn-to-spawn headshot.
  add(0,0,0,1.78,1.22,1.88,'box');
  add(0,1.22,0,1.62,1.18,1.67,'crate');
  add(0,9.36,0,4.5,.24,30,'roof');
  for(let z=-14;z<=14;z+=2){
   add(0,9.13,z,26,.18,.16,'steel');
   if(z%4===0){add(0,8.52,z,26,.35,.32,'beam');
    for(const x of [-8,0,8])add(x,8.43,z,3.8,.09,.18,'lamp')}
  }
 }else{
  add(0,0,0,7.2,1.14,6,'stone');
  add(0,1.14,0,1.85,1.21,1.85,'crate');
 }
 return {boxes,sx,sz,spawn,id};
}
const maps=names.map((_,i)=>layout(i));

let arena=maps[0],orbitTime=0;

const guns=[
 {name:'Rifle',cap:24,body:24,head:48,pellets:1,interval:.106,reload:1.55,spread:.012,zoom:1.46,kick:.027,shape:'M0 9h18v3h8V7h7V4h15v3h6v3h27v3h17v4H60v3H49l5 12-10 2-5-14H32l-4 11h-7l2-13-9-1-14 6z'},
 {name:'Shotgun',cap:6,body:16,head:28,pellets:7,interval:.86,reload:2.1,spread:.064,zoom:1.3,kick:.078,shape:'M1 14h22l9-4h65v4H54v2h38v4H71v3H46v-4H31L8 29H1z'},
 {name:'Sniper',cap:4,body:80,head:150,pellets:1,interval:1.28,reload:2.28,spread:.021,zoom:3.95,kick:.092,shape:'M0 13h16l5 3 8-4h7V9H26V4h12V2h7v2h8l7-3v10l-7-2h-5v3h17v2h27v-2h8v6H64v2H46v7H35v-7h-6l-6 11h-6l2-11L0 25z'}
];
const R=.34,WALK=5.85,SPRINT=8.65,SLIDE_TIME=.68,LIMIT=75;
let game=null,players=[],local=0,role='menu',frozen=false,locked=false,bot=null,clock=0;
const me=()=>players[local],foe=()=>players[1-local],online=()=>role==='host'||role==='guest';
function spawn(i,w=0){
 return {x:0,y:0,z:(i?-1:1)*arena.spawn,yaw:i?pi:0,pitch:0,vx:0,vz:0,vy:0,c:0,ads:0,hp:100,w,ammo:[24,6,4],cd:0,load:0,draw:0,sprinting:false,crouchHeld:false,slide:0,runBlend:0,slideBlend:0,ground:true,coyote:.1,walk:0,punch:0};
}
const eye=p=>1.65-p.c*.55, height=p=>eye(p)+.19, eyes=p=>vec(p.x,p.y+eye(p),p.z);
const aimDir=(yaw,pitch)=>vec(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
function slab(o,d,b,range){
 let lo=0,hi=range;
 for(const k of ['x','y','z']){
  const v=d[k],a=b[k+'0']-o[k],z=b[k+'1']-o[k];
  if(Math.abs(v)<1e-8){if(a>0||z<0)return Infinity;continue}
  let near=a/v,far=z/v;if(near>far)[near,far]=[far,near];
  lo=Math.max(lo,near);hi=Math.min(hi,far);if(lo>hi)return Infinity;
 }
 return lo;
}
function wallRay(o,d,max=100){
 let t=max,box=null;
 for(const b of arena.boxes){
  if((d.y>=0&&o.y>b.y1)||(d.y<=0&&o.y<b.y0)||(d.x>=0&&o.x>b.x1)||(d.x<=0&&o.x<b.x0)||(d.z>=0&&o.z>b.z1)||(d.z<=0&&o.z<b.z0))continue;
  const q=slab(o,d,b,t);if(q<t){t=q;box=b}}
 return {t,box};
}
function sight(a,b){
 const d=b.clone().sub(a),length=d.length();return !wallRay(a,d.normalize(),length-.002).box;
}
function rayPlayer(o,d,p,max,pad){
 const e=eye(p),h=p.y+e,wide=R+pad,small=.208+pad*.72;
 const bounds=(r,y0,y1)=>({x0:p.x-r,x1:p.x+r,z0:p.z-r,z1:p.z+r,y0,y1});
 const head=slab(o,d,bounds(small,h-.213,h+.19+pad*.4),max);
 const body=slab(o,d,bounds(wide,p.y,h-.213),max);
 return {t:Math.min(head,body),head:head<body};
}
function overlap(x,z,b,r=R){
 const dx=x-clamp(x,b.x0,b.x1),dz=z-clamp(z,b.z0,b.z1);return dx*dx+dz*dz<r*r-1e-9;
}
function resolveWalls(p,oldX,oldZ){
 const h=height(p);
 for(let i=0;i<5;i++){
  let blocked=false;
  for(const b of arena.walls){
   if(p.y>=b.y1-.0001||p.y+h<=b.y0+.0001||!overlap(p.x,p.z,b))continue;
   let x=p.x-clamp(p.x,b.x0,b.x1),z=p.z-clamp(p.z,b.z0,b.z1),l=Math.hypot(x,z);
   if(l<.00001){
    const a=[p.x-b.x0,b.x1-p.x,p.z-b.z0,b.z1-p.z],s=Math.min(...a),j=a.indexOf(s);
    x=[-1,1,0,0][j];z=[0,0,-1,1][j];l=-s;
   }else{x/=l;z/=l}
   p.x+=x*(R-l);p.z+=z*(R-l);
   const dot=Math.min(0,x*p.vx+z*p.vz);p.vx-=x*dot;p.vz-=z*dot;blocked=true;
  }
  if(!blocked)return;
 }
 // Concave corners can push the cylinder back into the previous solid.
 if(arena.walls.some(b=>p.y<b.y1-.0001&&p.y+h>b.y0+.0001&&overlap(p.x,p.z,b,R-.00001))){p.x=oldX;p.z=oldZ}
}
function move(p,u,dt,sound){
 const play=(n,v=1)=>{if(sound)soundAt(p,n,v)};
 // Normalize before scaling so only the forward component earns the bonus.
 const l=Math.hypot(u.x,u.f),scale=Math.max(1,l),side=u.x/scale,forward=u.f/scale;
 if(p.ground)p.coyote=.1;else p.coyote=Math.max(0,p.coyote-dt);
 if(u.j&&p.coyote>0){p.vy=8.16;p.ground=false;p.coyote=0;play('jump')}
 // Start only on a new crouch press with ground speed from a real sprint.
 // The host and prediction replay this same transition from the previous tick.
 const running=(u.sprint&&forward>.05)||!!u.dodge,velocity=Math.hypot(p.vx,p.vz);
 if(!p.ground)p.slide=0;
 if(p.ground&&p.sprinting&&running&&u.c&&!p.crouchHeld){
  const boost=Math.min(SPRINT+2,velocity+2)/velocity;
  p.vx*=boost;p.vz*=boost;p.slide=SLIDE_TIME;play('slide');
 }
 p.crouchHeld=!!u.c;
 const before=p.c;
 p.c=approach(p.c,p.slide?1:u.c,p.slide?26:17,dt);
 if(p.c<before&&arena.boxes.some(b=>b.y0>p.y&&b.y0<p.y+height(p)&&overlap(p.x,p.z,b)))p.c=before;
 const run=running&&!u.c&&p.c<.25;
 if(p.slide){
  // Carry momentum independent of aim. Friction and wall normals dissipate it.
  const friction=Math.max(0,1-10*dt/Math.max(.01,Math.hypot(p.vx,p.vz)));
  p.vx*=friction;p.vz*=friction;
 }else{
  const speed=(1-.49*p.c)*(1-.29*p.ads),grip=p.ground?(l?22:27):6;
  // Only AI generates dodge commands. Network inputs cannot request one.
  const x=side*(run&&u.dodge?SPRINT:WALK),f=forward*(run?SPRINT:WALK);
  const sin=Math.sin(p.yaw),cos=Math.cos(p.yaw);
  p.vx=approach(p.vx,(x*cos-f*sin)*speed,grip,dt);p.vz=approach(p.vz,(-x*sin-f*cos)*speed,grip,dt);
 }
 const oldX=p.x,oldZ=p.z,was=p.ground,n=Math.ceil(dt/.009),step=dt/n;
 for(let i=0;i<n;i++){
  const ox=p.x,oz=p.z;
  p.x+=p.vx*step;p.z+=p.vz*step;resolveWalls(p,ox,oz);
  const prev=p.y,h=height(p);p.vy-=20*step;p.y+=p.vy*step;p.ground=false;
  for(const b of arena.boxes){
   if(!overlap(p.x,p.z,b))continue;
   if(prev>=b.y1-.0001&&p.y<=b.y1&&p.vy<=0){p.y=b.y1;p.ground=true;p.vy=0}
   else if(prev+h<=b.y0+.0001&&p.y+h>=b.y0&&p.vy>0){p.y=b.y0-h;p.vy=0}
  }
 }
 if(!was&&p.ground)play('land');
 const speed=Math.hypot(p.vx,p.vz);
 p.sprinting=run&&p.ground&&!p.slide&&speed>WALK;
 p.runBlend=approach(p.runBlend,+p.sprinting,11,dt);
 p.slideBlend=approach(p.slideBlend,p.slide?1:0,17,dt);
 if(p.ground&&!p.slide){
  const last=Math.floor(p.walk/pi);
  p.walk+=Math.hypot(p.x-oldX,p.z-oldZ)*2.12;
  if(Math.floor(p.walk/pi)>last)play('step',p.sprinting?1.2:1-.7*p.c);
 }
 p.slide=p.ground&&speed>3?Math.max(0,p.slide-dt):0;
}
// Build a visibility graph of walkable waypoints, with diagonal links only when
// a swept cylinder fits. Path planning never needs to approximate the 3D art.
function lane(a,b,m=arena){
 const o=vec(a.x,1,a.z),d=vec(b.x-a.x,0,b.z-a.z),length=d.length();d.normalize();
 const x0=Math.min(a.x,b.x),x1=Math.max(a.x,b.x),z0=Math.min(a.z,b.z),z1=Math.max(a.z,b.z);
 for(const box of m.navWalls){
  if(x1<box.x0||x0>box.x1||z1<box.z0||z0>box.z1)continue;
  if(slab(o,d,box,length)!==Infinity)return false;
 }
 return true;
}
function graph(m){
 m.navWalls=m.boxes.filter(b=>b.y0<1.9&&b.y1>0).map(b=>({x0:b.x0-.405,x1:b.x1+.405,z0:b.z0-.405,z1:b.z1+.405,y0:0,y1:2}));
 const nodes=m.nodes=[],grid=new Map();
 for(let x=1-m.sx;x<m.sx;x++)for(let z=1-m.sz;z<m.sz;z++){
  const n={x,z,links:[],id:nodes.length};
  if(!lane(n,n,m))continue;
  for(const [dx,dz] of [[-1,-1],[-1,0],[-1,1],[0,-1]]){
   const from=grid.get((x+dx)+','+(z+dz));if(!from||!lane(n,from,m))continue;
   n.links.push(from);from.links.push(n);
  }
  grid.set(x+','+z,n);nodes.push(n);
 }
}
function plan(a,b,hide){
 // A single pass avoids sorting thousands of waypoints for every bot.
 let start,nearest,closestNode=Infinity,visibleDist=Infinity;
 for(const n of arena.nodes){
  const d=(n.x-a.x)**2+(n.z-a.z)**2;
  if(d<closestNode){nearest=n;closestNode=d}
  if(d<visibleDist&&d<=9&&lane(a,n)){start=n;visibleDist=d}
 }
 start??=nearest;
 const cost=new Map([[start,0]]),prev=new Map(),open=new Set([start]);
 let end=start,closest=Infinity;
 const origin=eyes(b);
 while(open.size){
  let n,best=Infinity;
  for(const q of open){
   const f=cost.get(q)+(hide?0:dist(q,b));
   if(f<best){best=f;n=q}
  }
  open.delete(n);
  const d=dist(n,b);
  if(hide){
   if(d>4&&!sight(origin,vec(n.x,1.18,n.z))&&!sight(origin,vec(n.x,.78,n.z))){end=n;break}
  }else if(d<closest){closest=d;end=n;if(d<1.2)break}
  for(const next of n.links){
   const c=cost.get(n)+dist(n,next);
   if(c<(cost.get(next)??Infinity)){cost.set(next,c);prev.set(next,n);open.add(next)}
  }
 }
 const path=[];
 for(let node=end;node;node=prev.get(node))path.unshift(node);
 return path;
}
const levels=[
 {reaction:.62,track:3.9,error:.064,head:.06,burst:3,rest:.75,cover:.24,dodge:.14,pace:.63},
 {reaction:.34,track:6.8,error:.031,head:.19,burst:5,rest:.39,cover:.65,dodge:.45,pace:.81},
 {reaction:.19,track:11,error:.015,head:.38,burst:8,rest:.19,cover:.95,dodge:.78,pace:.98}
];
function brain(){
 return {state:'SEEK',side:rand()>.5?1:-1,visible:0,strafe:0,retreat:0,nextCover:0,dodge:0,duck:0,jump:0,shot:0,wait:0,goal:0,path:[],repath:0,stuck:0,lastX:0,lastZ:0};
}
function think(p,q,dt,a=bot,level=difficulty){
 const k=levels[level],o=eyes(p),target=eyes(q),chest=target.clone();chest.y-=.52-.18*q.c;
 const head=sight(o,target),body=sight(o,chest),seen=head||body,d=dist(p,q);
 a.visible=seen?a.visible+dt:0;
 for(const f of ['strafe','retreat','dodge','duck','wait','jump','nextCover','repath','goal'])a[f]=Math.max(0,a[f]-dt);
 if(!a.strafe){a.strafe=.45+rand()*.83;a.side*=-1;if(seen&&rand()<.26)a.duck=.2+rand()*.42}
 if(!a.nextCover&&seen&&(p.hp<43||p.load||p.ammo[p.w]===0)){
  if(rand()<k.cover)a.retreat=1.5+rand()*.75;
  a.nextCover=3.2;
 }
 // A shotgunner keeps using the flank graph until there is a useful angle.
 const closing=p.w===1&&d>7&&!lane(p,q);
 const state=a.dodge?'DODGE':a.retreat?'TAKE_COVER':seen&&!closing?'STRAFE_ENGAGE':'SEEK';
 const enter=state!==a.state;a.state=state;
 if(!a.goal||enter){a.head=rand()<k.head;a.errX=(rand()-.5)*k.error*2;a.errY=(rand()-.5)*k.error*1.45;a.goal=.14+rand()*.18}
 const v=(head&&(a.head||!body)?target:chest).clone().sub(o);
 const want=-Math.atan2(v.x,-v.z)+a.errX,up=Math.atan2(v.y,Math.hypot(v.x,v.z))+a.errY;
 p.yaw=lerpAngle(p.yaw,want,1-Math.exp(-dt*k.track));p.pitch=approach(p.pitch,up,k.track,dt);
 const u={yaw:p.yaw,pitch:p.pitch,f:0,x:0,sprint:false,c:0,j:false,ads:seen&&d>9?1:0,w:p.w,fire:false,r:false};
 if(state==='SEEK'||state==='TAKE_COVER'){
  const hide=state==='TAKE_COVER';
  if(enter||!a.repath||a.stuck>.36){a.path=plan(p,q,hide);a.repath=hide?1.4:.67;a.stuck=0}
  while(a.path.length>1&&(dist(p,a.path[0])<.32||lane(p,a.path[1])))a.path.shift();
  let n=a.path[0];
  if(!hide&&lane(p,q))n=q;
  if(n&&dist(p,n)>.22){
   const dx=n.x-p.x,dz=n.z-p.z,L=Math.hypot(dx,dz);
   u.x=(dx*Math.cos(p.yaw)-dz*Math.sin(p.yaw))/L*k.pace;
   u.f=(-dx*Math.sin(p.yaw)-dz*Math.cos(p.yaw))/L*k.pace;
   if(Math.hypot(p.x-a.lastX,p.z-a.lastZ)<dt*.45)a.stuck+=dt;else a.stuck=0;
   if(a.stuck>.3)u.j=true;
  }else if(hide)u.c=1;
  if(!seen&&p.ammo[p.w]<=guns[p.w].cap*.4)u.r=true;
 }else{
  const gap=[8,3,15][p.w];
  u.f=clamp((d-gap)*.24,-.65,.87);u.x=a.side*k.pace*.77;u.c=a.duck?1:0;
  if(!lane(p,{x:p.x+Math.cos(p.yaw)*u.x*1.5,z:p.z-Math.sin(p.yaw)*u.x*1.5})){u.x*=-1;a.side*=-1}
  if(state==='DODGE'){u.dodge=true;u.f=0;u.x=a.side;u.c=+(a.dodge<.15);u.ads=0}
  else if(!p.slide&&!a.jump&&rand()<dt*(.12+.08*level)){u.j=true;a.jump=2.6}
 }
 a.lastX=p.x;a.lastZ=p.z;
 if(!p.ammo[p.w])u.r=true;
 if(seen&&(p.w!==1||d<13)&&a.visible>k.reaction&&!a.wait&&state!=='DODGE'&&!p.load&&!p.cd&&Math.abs(angle(p.yaw,want))<.095&&Math.abs(p.pitch-up)<.08){
  u.fire=true;if(++a.shot>=k.burst){a.wait=k.rest+rand()*.18;a.shot=0}
 }
 return u;
}


function trace(i,target,ray){
 const p=players[i],w=p.w,g=guns[w],o=eyes(p),dir=aimDir(p.yaw,p.pitch+p.punch);
 // Client rays are accepted only at the simulated eye and matching rotation.
 if(ray){
  if(!validVector(ray.rayOrigin)||!validVector(ray.rayDir))return;
  const origin=vec(...ray.rayOrigin),direction=vec(...ray.rayDir).normalize();
  if(origin.distanceTo(o)>.65||direction.dot(dir)<.998)return;
  dir.copy(direction);
 }
 const right=vec(Math.cos(p.yaw),0,-Math.sin(p.yaw)),up=right.clone().cross(dir);
 const velocity=Math.min(1,Math.hypot(p.vx,p.vz)/6);
 const spread=g.spread*(1+velocity*.66+(p.ground?0:1.5))*(1-.31*p.c)*(1-p.ads*[.83,.34,.997][w]);
 const ev={type:'shot',out:[],id:game.id,round:game.r,i,w,origin:o.toArray(),rays:[],hits:{},damage:0,headshot:false};
 if(deathmatch())game.safe[i]=0;
 const heads=new Set();
 for(let n=0;n<g.pellets;n++){
  const r=w===1?(n===0?0:spread*(.47+rand()*.53)):Math.sqrt(rand())*spread;
  const a=w===1?n*1.0472+rand()*.42:rand()*2*pi;
  const rayDir=dir.clone().addScaledVector(right,Math.cos(a)*r).addScaledVector(up,Math.sin(a)*r).normalize();
  const wall=wallRay(o,rayDir);
  let nearest=wall.t,hitIndex=-1,head=false;
  for(let j=0;j<players.length;j++){
   const victim=players[j];
   if(j===i||victim.hp<=0||protectedPlayer(j)||online()&&victim.team===p.team)continue;
   const pos=online()?target[j]:target;
   const hitbox=rayPlayer(o,rayDir,pos,nearest,online()?.046:0);
   if(hitbox.t<nearest){nearest=hitbox.t;hitIndex=j;head=hitbox.head}
  }
  const end=o.clone().addScaledVector(rayDir,nearest);
  if(hitIndex>=0){
   const amount=head?g.head:g.body;
   if(head)heads.add(hitIndex);
   ev.damage+=amount;ev.headshot||=head;ev.hits[hitIndex]=(ev.hits[hitIndex]||0)+amount;
  }
  ev.rays.push([...end.toArray(),hitIndex>=0?(head?3:2):wall.box?1:0]);
 }
 let killed=false;
 for(const [key,amount] of Object.entries(ev.hits)){
  if(game.tdm&&game.s[p.team]>=TEAM_GOAL||game.ffa&&game.stats[i][0]>=GOAL)break;
  const victim=players[key];victim.hp=Math.max(0,victim.hp-amount);
  const j=Number(key);
  damageCredit[j].add(i);
  if(!victim.hp){
   killed=true;elimination(i,j,w,heads.has(j));ev.out.push([j,heads.has(j),game.streaks[i]]);
  }
  const ai=online()?minds[key]:i===0?bot:null;
  if(ai&&!victim.slide&&!ai.dodge&&rand()<levels[online()?1:difficulty].dodge)ai.dodge=.33;
 }
 ev.kill=killed;
 // Only a decisive shot carries a finish ID. Resolve it before any loadout changes.
 const decisive=killed&&(game.tdm?game.s[p.team]>=TEAM_GOAL:game.ffa?game.stats[i][0]>=GOAL:!online()||!liveOn(1-p.team).length);
 if(decisive){
  ev.finish=game.skins[i][w];
 }
 showShot(ev);if(role==='host')send(ev);
 if(deathmatch()){
  if(game.tdm&&game.s[p.team]>=TEAM_GOAL)finishRace(p.team);
  else if(game.ffa&&game.stats[i][0]>=GOAL)finishRace(i);
  else if(killed)snapshot();
  return;
 }
 if(decisive){
  game.lastGun=w;
  endRound(online()?p.team:i,ev.headshot,'kill');
 }else if(killed)snapshot();
}
function step(p,u,dt,replay=false,packet=null){
 if(p.hp<=0)return null;
 p.yaw=u.yaw;p.pitch=u.pitch;
 const active=game.phase==='live';
 if((active||game.phase==='ready')&&p.w!==u.w){
  p.w=u.w;p.load=0;p.ads=0;p.draw=.2;
  if(!replay&&p===me())sfx('click');
 }
 const g=guns[p.w];
 p.draw=Math.max(0,p.draw-dt);p.cd=Math.max(0,p.cd-dt);p.punch=approach(p.punch,0,10,dt);
 p.ads=approach(p.ads,(p.load||p.draw)?0:u.ads,17,dt);
 if(!active)return null;
 move(p,u,dt,!replay);
 if(p.load>0){
  p.load=Math.max(0,p.load-dt);
  if(!p.load)p.ammo[p.w]=g.cap;
  return null;
 }
 if((u.r||u.fire&&!p.ammo[p.w])&&p.ammo[p.w]<g.cap){
  p.load=g.reload;if(!replay)soundAt(p,'reload');return null;
 }
 if(!u.fire||p.cd>0||p.draw||!p.ammo[p.w])return null;
 p.ammo[p.w]--;p.cd=g.interval;
 const ray={rayOrigin:eyes(p).toArray(),rayDir:aimDir(p.yaw,p.pitch+p.punch).toArray()};
 if(!replay){
  if(p===me())fireFeedback(p);
  if(role!=='guest')trace(players.indexOf(p),packet?rewind(u.stamp):online()?players:foeOf(p),packet);
 }
 p.punch=Math.min(.17,p.punch+g.kick*(1-.4*p.ads)*(1-.36*p.c));
 return ray;
}
function foeOf(p){return p===players[0]?players[1]:players[0]}

// Match slots stay fixed until everyone returns to the lobby, even when a
// disconnected guest is replaced. Bot paths, aim and trigger timers are private.
let minds=[],botClock=0;
const liveOn=team=>players.filter(p=>p.team===team&&p.hp>0);
// Match totals have the same stable indices as the authoritative roster.
// Damage credit belongs to the victim's current life, not the entire match.
const GOAL=20,RESPAWN=3,PROTECT=1.6;
const deathmatch=()=>!!(game?.ffa||game?.tdm);
const TEAM_GOAL=40;
let damageCredit=[],scoreKey='',eliminationNote='';
function newTotals(){
 game.stats=players.map(()=>[0,0,0]);
 game.streaks=players.map(()=>0);
 game.skins=players.map((p,i)=>cleanSkins(lineup[i]?.skins));
 game.frags=0;
 if(deathmatch()){
  game.revive=players.map(()=>0);
  game.safe=players.map(()=>1);
 }
}
function protectedPlayer(i){
 return deathmatch()&&game.phase==='live'&&game.safe[i]>game.t&&players[i]?.hp>0;
}
function seatName(i){return players[i]?.name||(i===0?'You':'Bot')}
function elimination(i,j,w,head){
 const s=game.stats;
 s[i][0]++;s[j][1]++;game.frags++;
 if(game.tdm)game.s[players[i].team]++;
 game.streaks[i]++;game.streaks[j]=0;
 for(const helper of damageCredit[j]){
  if(helper!==i&&helper!==j)s[helper][2]++;
 }
 damageCredit[j].clear();
 if(deathmatch()){
  game.revive[j]=game.t+RESPAWN;
  game.safe[j]=0;
 }
}

// Space players around a ring of reachable, standing-height navigation nodes.
// Favor blocked sightlines, distance from live enemies and room to move.
function spawnChoices(m){
 if(m.starts)return m.starts;
 const points=m.nodes.filter(n=>!m.walls.some(b=>b.y0<1.95&&overlap(n.x,n.z,b,.78)));
 const starts=[];
 for(let i=0;i<32;i++){
  const a=2*pi*i/32,rad=i%2?.74:.88;
  const x=Math.sin(a)*m.sx*rad,z=Math.cos(a)*m.sz*rad;
  let best,ds=Infinity;
  for(const n of points){
   const d=(n.x-x)**2+(n.z-z)**2;
   if(d<ds&&!starts.includes(n)){best=n;ds=d}
  }
  if(best)starts.push(best);
 }
 return m.starts=starts;
}
function soloSpawn(i,w=0){
 const others=players.filter((p,k)=>k!==i&&p.hp>0);
 let best=-Infinity,point;
 for(const n of spawnChoices(arena)){
  const at=vec(n.x,1.65,n.z);
  let near=50,seen=0;
  for(const p of others){
   const d=dist(n,p);near=Math.min(near,d);
   if((!game.tdm||p.team!==lineup[i].team)&&sight(eyes(p),at))seen+=1+Math.max(0,1-d/16);
  }
  const score=near-6*seen+(game.tdm?clamp((lineup[i].team?-1:1)*n.z/arena.sz,-1,1)*7:0)+(near<5?-55:0)+rand()*1.2;
  if(score>best){best=score;point=n}
 }
 const v=lineup[i],{x,z}=point;
 return Object.assign(spawn(0,w),{x,z,yaw:Math.atan2(x,z),team:game.tdm?v.team:i,ai:!!v.ai,name:v.name});
}
function spawnAll(){
 players=[];minds=[];botClock=0;
 lineup.forEach((v,i)=>{players.push(soloSpawn(i,v.ai?i%3:0));minds.push(v.ai?brain():null)});
}

function respawns(){
 let changed=false;
 for(let i=0;i<players.length;i++){
  const p=players[i];
  if(p.hp||game.t<game.revive[i])continue;
  players[i]=soloSpawn(i,p.ai?(i+game.stats[i][1])%3:p.w);
  game.safe[i]=game.t+PROTECT;game.revive[i]=0;
  if(p.ai)minds[i]=brain();
  resetView(i);changed=true;
 }
 if(changed)snapshot();
}
function finishRace(winner){
 game.winner=winner;game.phase='break';game.reason='target';game.t=2.45;
 syncPhase();snapshot('roundEnd');
}
function spawnTeam(){
 const used=[0,0],sides=counts(lineup),old=players;
 // Stagger the larger squads so every player begins behind central cover.
 const offsets=arena.id===2?[[],[0],[-2.1,2.1],[-3,0,3],[-3,-1,1,3]]:arena.id===3?[[],[0],[-1.1,1.1],[-1.75,0,1.75],[-1.83,-.61,.61,1.83]]:[[],[0],[-.58,.58],[-.71,0,.71],[-.73,.26,-.26,.73]];
 players=lineup.map((v,i)=>{
  const p=spawn(v.team,v.ai?[0,1,0,2,0][(i+game.r-1)%5]:old[i]?.w??0);
  const seat=used[v.team]++,count=sides[v.team],sign=v.team?-1:1;
  p.x=offsets[count][seat]*sign;
  if(count===4)p.z+=sign*(seat<2?-.46:.46);
  if(count===3&&seat===1)p.z+=sign*.45;
  return Object.assign(p,{team:v.team,ai:!!v.ai,name:v.name});
 });
 minds=lineup.map(v=>v.ai?brain():null);botClock=0;
}
function onlineBots(dt){
 botClock+=dt;if(botClock<1/40)return;
 const elapsed=Math.min(.05,botClock);botClock=0;
 for(const [i,p] of players.entries()){
  if(!p.ai||p.hp<=0||game.phase!=='live')continue;
  const a=minds[i];a.seekTime=(a.seekTime||0)-elapsed;
  if(a.seekTime<=0||!players[a.target]?.hp){
   a.seekTime=.17+rand()*.12;
   let best=Infinity,index=-1;
   players.forEach((q,j)=>{
    if(q.hp<=0||p.team===q.team||protectedPlayer(j))return;
    const cost=dist(p,q)+(sight(eyes(p),eyes(q))?0:65)-(j===a.target?2.5:0);
    if(cost<best){index=j;best=cost}
   });
   if(index!==a.target){a.target=index;a.visible=0;a.goal=0;a.repath=0}
  }
  if(!players[a.target])continue;
  const cmd=think(p,players[a.target],elapsed,a,1);
  step(p,cmd,elapsed);
 }
}
function timeoutSide(){
 if(!online())return players[0].hp===players[1].hp?-1:players[0].hp>players[1].hp?0:1;
 const a=liveOn(0),b=liveOn(1),hp=list=>list.reduce((n,p)=>n+p.hp,0);
 const diff=a.length-b.length||hp(a)-hp(b);
 return diff>0?0:diff<0?1:-1;
}

let phaseText='',phaseSub='',count=-1,lastFrame=now(),matchId=0;

function newRound(){
 game.r++;game.phase='ready';game.t=3;game.winner=-1;game.head=false;game.reason='';
 if(game.ffa)spawnAll();else if(online())spawnTeam();else players=[spawn(0,players[0]?.w??0),spawn(1,[0,1,0,2,0][(game.r-1)%5])];
 if(game.r===1)newTotals();
 damageCredit=players.map(()=>new Set());
 bot=brain();clearRound();syncPhase();snapshot();
}
function begin(){
 matchId++;game={id:matchId,r:0,s:[0,0],ffa:online()&&freeMode,tdm:online()&&teamRace};players=[];local=0;
 enterGame();newRound();
}

function endRound(i,head,reason){
 if(game.phase!=='live')return;
 if(i>=0)game.s[i]++;
 game.winner=i;game.head=head;game.reason=reason;game.phase='break';game.t=2.45;
 syncPhase();snapshot('roundEnd');
}

function advance(dt){
 if(deathmatch()&&game.phase==='live'){
  game.t+=dt;
  if(role==='host')respawns();
  return;
 }
 if(role==='guest'){game.t=Math.max(0,game.t-dt);return}
 game.t-=dt;
 if(game.t>0)return;
 if(game.phase==='ready'){game.phase='live';game.t=deathmatch()?0:LIMIT;syncPhase();snapshot()}
 else if(game.phase==='live')endRound(timeoutSide(),false,'time');
 else if(game.phase==='break'){
  if(deathmatch()||game.s.includes(5)){game.phase='end';game.t=0;syncPhase();snapshot();if(hosting)openBallot()}
  else newRound();
 }
}

// A room has stable participant IDs. The host alone changes teams and creates
// the match roster. A human joining a lobby always takes priority over a bot.
const sideNames=['Alpha','Bravo'];
let teamSize=1,fillMode='off',members=[],lineup=[],selfId=0,nextMember=1,swapFrom=null,revision=0,awaitingVote=null;
const selfMember=()=>members.find(m=>m.id===selfId);
const humanCount=side=>members.filter(m=>m.team===side).length;
const ourSide=()=>me()?.team??selfMember()?.team??0;
const cleanName=s=>typeof s==='string'?s.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,14):'';

function member(id,name,team){
 let label=cleanName(name)||'Player '+(id+1);
 if(members.some(m=>m.name===label))label=label.slice(0,10)+' #'+(id+1);
 return {id,name:label,team,ready:false,skins:[0,0,0]};
}
function updateSkins(id,values){
 const player=members.find(p=>p.id===id);if(!player)return;
 const skins=player.skins=cleanSkins(values);const i=lineup.findIndex(p=>p.id===id);
 if(i<0||!game?.skins)return;
 lineup[i].skins=game.skins[i]=skins;
 if(actors[i])remotePaint(actors[i],i);snapshot('loadout');
}

function cleanSkins(v){
 return [0,1,2].map(i=>Number.isInteger(v?.[i])&&v[i]>=0&&v[i]<6?v[i]:0);
}
// Only the authority resolves the vote and chooses the next map.
let votes=new Map(),voteEnds=0;
function openBallot(){
 votes.clear();voteEnds=now()+10;
 broadcastVotes();
}
function castVote(id,d){
 if(game?.phase!=='end'||d.id!==game.id||!members.some(m=>m.id===id)||!Number.isInteger(d.map)||!maps[d.map])return;
 votes.set(id,d.map);broadcastVotes();
}
function broadcastVotes(){
 const tally=maps.map(()=>0);
 for(const m of members)if(votes.has(m.id))tally[votes.get(m.id)]++;
 const state={type:'votes',owner,id:game.id,tally,total:members.length,wait:members.length===1||tally.reduce((s,n)=>s+n,0)===members.length?0:Math.max(0,voteEnds-now())};
 for(const link of links.values())if(link.joined)write(link,{...state,mine:votes.get(link.id)});
 showBallot({...state,mine:votes.get(0)});
}
function nextArena(){
 const scores=maps.map(()=>0);
 for(const m of members)if(votes.has(m.id))scores[votes.get(m.id)]++;
 const top=Math.max(...scores),tied=scores.map((v,i)=>v===top?i:-1).filter(i=>i>=0);
 if(top)selectMap(tied[Math.floor(rand()*tied.length)]);
 votes.clear();
}

let freeMode=false,slotsFFA=8;
let teamRace=false;

function deathmatchList(){
 const list=members.map((v,i)=>({...v,team:i}));
 if(fillMode==='full')while(list.length<slotsFFA){
  const n=list.length-members.length+1;
  list.push({id:-n,name:'Bot '+n,team:list.length,ai:true,ready:true});
 }
 return list;
}

function plannedTeams(){
 if(freeMode)return deathmatchList();
 const list=members.map(m=>({...m})),target=teamSize===1||fillMode==='off'?0:fillMode==='balance'?Math.max(humanCount(0),humanCount(1)):teamSize;
 let n=0;
 for(let team=0;team<2;team++){
  for(let j=humanCount(team);j<target;j++){
   n++;list.push({team,id:-n,ai:true,name:'Bot '+n,ready:true});
  }
 }
 return list;
}
function counts(list){return [0,1].map(team=>list.filter(m=>m.team===team).length)}

function broadcastLobby(changed=false,note=''){
 if(changed){
  revision++;swapFrom=null;
  for(const m of members)m.ready=false;
 }
 for(const link of links.values()){
  if(link.joined)write(link,{type:'lobby',map:mapId,capacity:teamSize,tdm:teamRace,free:freeMode,seats:slotsFFA,fill:fillMode,list:members,self:link.id,server:true,owner,revision,swapFrom,note});
 }
 renderLobby(note);
}
function updateLobby(id,d){
 const m=members.find(v=>v.id===id),n=d.value;
 if(!hosting||!m||game||d.revision!==revision)return;
 if(freeMode&&!['ready','fill','seats'].includes(d.action))return;
 switch(d.action){
  case 'seats':
   if(!freeMode||id!==owner||!Number.isInteger(n)||n<Math.max(2,members.length)||n>8)return;
   slotsFFA=n;break;
  case 'size':
   if(id!==owner||!Number.isInteger(n)||n<1||n>4||Math.max(humanCount(0),humanCount(1))>n)return;
   teamSize=n;if(n===1)fillMode='off';break;
  case 'fill':
   if(id!==owner||teamSize<2||freeMode&&n==='balance'||!['off','balance','full'].includes(n))return;
   fillMode=n;break;
  case 'random':{
   if(id!==owner)return;
   const shuffled=members.slice();
   for(let i=shuffled.length-1;i>0;i--){
    const j=Math.floor(rand()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
   }
   let first=rand()<.5?0:1;
   if(shuffled.every((v,i)=>v.team===(i+first)%2))first=1-first;
   shuffled.forEach((v,i)=>v.team=(i+first)%2);break;
  }
  case 'side':
   if(n!==1-m.team)return;
   if(humanCount(n)>=teamSize){
    swapFrom=id;
    for(const v of members)v.ready=false;
    revision++;broadcastLobby(false);return;
   }
   m.team=n;break;
  case 'swap':{
   const who=members.find(v=>v.id===swapFrom);
   if(swapFrom!==n||!who||who.team===m.team)return;
   [who.team,m.team]=[m.team,who.team];break;
  }
  case 'cancelSwap':
   swapFrom=null;broadcastLobby();return;
  case 'ready':
   if(n===true&&(swapFrom!==null||(freeMode?plannedTeams().length<2:counts(plannedTeams()).includes(0))))return;
   m.ready=n===true;
   broadcastLobby();
   if(members.every(v=>v.ready)){lineup=plannedTeams();begin()}
   return;
  default:return;
 }
 broadcastLobby(true,d.action==='random'?'Teams randomized. Ready up when you’re happy with your side.':'');
}

const links=new Map();
let lastSend=0,lastSnap=0,batch=[],pending=[],sequence=0,history=[],lastStamp=0;
const validVector=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);

function write(link,data){
 if(!link?.c.open)return;
 try{link.c.send(data)}catch{}
}
function send(data){for(const link of links.values())if(link.joined)write(link,data)}

// Compact numeric snapshots keep four-player teams practical for the host.
const numericFields='x y z yaw pitch vx vz vy c ads hp w cd load draw coyote walk punch slide runBlend slideBlend'.split(' ');
function pack(p){
 return [p.team,p.name,+p.ai,p.ammo,(+p.ground)|(p.sprinting<<1)|(p.crouchHeld<<2),...numericFields.map(k=>Math.round(p[k]*100000))];
}
function unpack(a){
 if(!Array.isArray(a)||a.length!==5+numericFields.length||!Number.isInteger(a[0])||a[0]<0||a[0]>7||!validVector(a[3])||!a.slice(4).every(Number.isFinite))return null;
 const p={team:a[0],name:cleanName(a[1]),ai:!!a[2],ammo:a[3],ground:!!(a[4]&1),sprinting:!!(a[4]&2),crouchHeld:!!(a[4]&4)};
 numericFields.forEach((k,i)=>p[k]=a[i+5]/100000);
 return Number.isInteger(p.w)&&guns[p.w]?p:null;
}

function snapshot(type='state'){
 if(role!=='host'||!connected||!game)return;
 lastSnap=now();
 const revision=[game.id,game.r,game.phase,game.frags,game.revive,game.safe,players.map(p=>+p.ai)].join('/');
 let packet,movement;
 for(const link of links.values()){
  if(!link.joined)continue;
  const slot=lineup.findIndex(v=>v.id===link.id);
  if(slot<0)continue;
  const same=type==='state'&&link.revisionSent===revision;
  if(same&&(link.c.dataChannel?.bufferedAmount||0)>24576)continue;
  packet??={type,g:game,p:players.map(pack),stamp:lastSnap};
  if(same&&link.c.metadata?.compact&&lastSnap<link.refresh){
   movement??={type:'motion',id:game.id,r:game.r,t:game.t,p:packet.p.map(row=>row.slice(3)),stamp:lastSnap};
   write(link,{...movement,ack:link.ack||0});
  }else{
   link.revisionSent=revision;link.refresh=lastSnap+1;
   write(link,{...packet,slot,ack:link.ack||0});
  }
 }
}

function rewind(stamp){
 const t=clamp(stamp-.037,now()-.235,now());
 let prev=null;
 for(const q of history){
  if(q.t>=t){
   if(!prev)return deathmatch()?q.positions.map((p,i)=>p.life===game.stats[i][1]?p:players[i]):q.positions;
   const f=clamp((t-prev.t)/Math.max(.001,q.t-prev.t),0,1);
   return q.positions.map((p,i)=>{
    const v=prev.positions[i];
    if(deathmatch()&&v.life!==game.stats[i][1])return players[i];
    return {x:mix(v.x,p.x,f),y:mix(v.y,p.y,f),z:mix(v.z,p.z,f),c:mix(v.c,p.c,f)};
   });
  }
  prev=q;
 }
 return players;
}

function applyInput(link,d){
 if(!game||game.id!==d.id||game.r!==d.r||!['live','ready'].includes(game.phase)||!Array.isArray(d.cmd)||d.cmd.length>48)return;
 const i=lineup.findIndex(v=>v.id===link.id),p=players[i];
 if(!p||p.ai||p.hp<=0||deathmatch()&&d.life!==game.stats[i][1])return;
 const t=now();link.credit=Math.min(.3,link.credit+(t-link.lastCredit)*1.03);link.lastCredit=t;
 for(const cmd of d.cmd){
  if(!Array.isArray(cmd)||cmd.length!==9||!cmd.every(Number.isFinite))continue;
  const [id,delta,yaw,pitch,x,f,flags,w,stamp]=cmd;
  if(!Number.isSafeInteger(id)||id<=link.ack||!Number.isInteger(w)||w<0||w>2||delta<=0||delta>.051)continue;
  link.ack=id;const dt=Math.min(link.credit,delta);link.credit-=dt;
  if(dt<.00001)continue;
  const u={yaw:yaw%(2*pi),pitch:clamp(pitch,-1.48,1.48),x:clamp(x,-1,1),f:clamp(f,-1,1),c:flags&1,sprint:!!(flags&2),j:!!(flags&4),fire:d.type==='fire'&&!!(flags&8)&&cmd===d.cmd.at(-1),r:!!(flags&16),ads:(flags>>5)&1,w,stamp};
  step(p,u,dt,false,d);
  if(game.phase==='break')break;
 }
}

// Dedicated room. All human inputs pass through the same validation path.
let owner=0,previous=now(),mapId=0,difficulty=1;
const hosting=true,connected=true,actors=[];
role='host';
const sfx=()=>{},soundAt=sfx,fireFeedback=sfx,showShot=sfx,resetView=sfx,enterGame=sfx,renderLobby=sfx,showBallot=sfx,syncPhase=sfx;
function selectMap(i){
 mapId=i;arena=maps[i];arena.walls??=arena.boxes.filter(b=>b.y1>0);
 if(!arena.nodes)graph(arena);
}
function clearRound(){
 history=[];local=-1;
 for(const link of links.values()){link.ack=0;link.credit=.18;link.lastCredit=now()}
}
function reset(){
 members=[];lineup=[];players=[];game=null;history=[];nextMember=0;local=-1;swapFrom=null;
 selectMap(Number.isInteger(config.map)&&maps[config.map]?config.map:0);
 freeMode=config.mode==='ffa';teamRace=config.mode==='tdm';
 teamSize=freeMode?4:[1,2,3,4].includes(config.size)?config.size:4;
 slotsFFA=8;fillMode='off';votes.clear();revision++;
}
function join(c,metadata){
 const reject=reason=>{c.send({type:'reject',reason});setTimeout(()=>c.close(),350);return false};
 if(!metadata?.arsenal)return reject('Refresh the game before joining this server.');
 if(game)return reject('Match in progress. Join after the match.');
 if(members.length>=(freeMode?slotsFFA:teamSize*2))return reject('Room full.');
 const id=nextMember++,m=member(id,metadata.name,freeMode||humanCount(0)<=humanCount(1)?0:1);
 if(!members.length)owner=id;
 m.skins=cleanSkins(metadata.skins);members.push(m);
 links.set(c,{id,c,joined:true,lastPong:now(),nextPing:0,quota:150,stamp:now()});
 broadcastLobby(true);return true;
}
function leave(c){
 const link=links.get(c);if(!link)return;
 links.delete(c);members=members.filter(m=>m.id!==link.id);
 if(!members.length){reset();return}
 if(owner===link.id)owner=members[0].id;
 if(!game){broadcastLobby(true);return}
 if(game.phase==='end'){broadcastVotes();return}
 const i=lineup.findIndex(m=>m.id===link.id);
 if(i>=0){
  lineup[i]={...lineup[i],ai:true,name:'Bot '+(i+1)};
  players[i].ai=true;players[i].name=lineup[i].name;minds[i]=brain();snapshot();
 }
}
function message(c,d){
 const link=links.get(c);
 if(!link||!d||typeof d!=='object')return;
 const t=now();
 link.quota=Math.min(150,link.quota+(t-link.stamp)*90);link.stamp=t;
 if(--link.quota<0){leave(c);c.close();return}
 if(d.type==='ping'&&Number.isFinite(d.t)){write(link,{type:'pong',t:d.t});return}
 if(d.type==='pong'){link.lastPong=t;return}
 if(d.type==='bye'){leave(c);c.close();return}
 if(d.type==='fire'||d.type==='input'){applyInput(link,d);return}
 if(d.type==='lobbyAction')updateLobby(link.id,d);
 if(d.type==='paint')updateSkins(link.id,d.skins);
 if(d.type==='mapVote')castVote(link.id,d);
 if(d.type==='reopen'&&link.id===owner&&game?.phase==='end'&&game.id===d.id&&(t>=voteEnds||members.length===1||members.every(m=>votes.has(m.id)))){
  nextArena();game=null;players=[];lineup=[];clearRound();broadcastLobby(true);
 }
}
function tick(){
 const t=now(),elapsed=clamp(t-previous,0,.15);previous=t;
 for(const link of links.values()){
  if(t-link.lastPong>22){leave(link.c);link.c.close();continue}
  if(t>=link.nextPing){link.nextPing=t+2;write(link,{type:'ping',t})}
 }
 if(!game||game.phase==='end')return;
 advance(elapsed);
 if(game.phase==='end')return;
 if(game.phase==='live'){
  onlineBots(elapsed);
  history.push({t,positions:players.map(({x,y,z,c},i)=>({x,y,z,c,life:game.stats[i][1]}))});
  while(history.length&&history[0].t<t-.32)history.shift();
 }
 if(t-lastSnap>=1/30-.001)snapshot();
}
reset();
return {join,leave,message,tick,status:()=>({count:links.size,phase:game?.phase||'Lobby',map:names[mapId]})};

}
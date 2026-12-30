// Shared by the browser, PeerJS room worker and Node authority.
const R=.34,WALK=5.85,SPRINT=8.65,SLIDE_TIME=.68,pi=Math.PI;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),height=p=>1.84-.55*p.c;
const approach=(a,b,k,t)=>a+(b-a)*(1-Math.exp(-k*t));
export const inside=(p,b,pad=0)=>p.x>=b.x0-pad&&p.x<=b.x1+pad&&p.z>=b.z0-pad&&p.z<=b.z1+pad;
export function surfaceAt(m,p){
 if(!p.ground||Math.abs(p.y)>.03)return null;
 return m.zones.find(z=>{
  if(p.z<z.z0||p.z>z.z1)return false;
  const offset=z.dx?(p.z-z.z0)*z.dx/z.d:0;
  return p.x>=z.x0+offset&&p.x<=z.x1+offset;
 })||null;
}
export function spawnAt(arena,i,w=0){
 return {x:0,z:0,y:0,yaw:0,...arena.starts[i],burn:0,cooled:0,carry:0,ride:0,pitch:0,vx:0,vz:0,vy:0,c:0,ads:0,hp:100,w,ammo:[24,6,4],cd:0,load:0,draw:0,sprinting:false,crouchHeld:false,slide:0,runBlend:0,slideBlend:0,ground:true,coyote:.1,walk:0,punch:0};
}
export function overlap(x,z,b,r=R){
 const dx=x-clamp(x,b.x0,b.x1),dz=z-clamp(z,b.z0,b.z1);return dx*dx+dz*dz<r*r-1e-9;
}
// Grid entries include a .4 m margin for the .34 m body. Re-query after a push.
const cellAt=(m,p)=>m.cells?.get(Math.floor(p.x/3)*100+Math.floor(p.z/3));
function resolveWalls(arena,p,oldX,oldZ){
 const h=height(p);
 for(let i=0;i<5;i++){
  let blocked=false;
  for(const b of cellAt(arena,p)?.solids||arena.walls){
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
export function move(arena,p,u,dt,play=()=>{}){
 if(p.ride)return;
 const zone=surfaceAt(arena,p),ice=zone?.type==='ice',wet=zone?.type==='water';
 const belt=zone?.dir||0;
 p.carry=belt?approach(p.carry,belt*1.4,5.6,dt):0;
 // Normalize before scaling so only the forward component earns the bonus.
 const l=Math.hypot(u.x,u.f),scale=Math.max(1,l),side=u.x/scale,forward=u.f/scale;
 if(p.ground)p.coyote=.1;else p.coyote=Math.max(0,p.coyote-dt);
 if(u.j&&p.coyote>0){p.vy=8.16;p.ground=false;p.coyote=0;play('jump')}
 // Start only on a new crouch press with ground speed from a real sprint.
 // The host and prediction replay this same transition from the previous tick.
 const running=(u.sprint&&forward>.05)||!!u.dodge,velocity=Math.hypot(p.vx,p.vz);
 if(!p.ground)p.slide=0;
 if(p.ground&&p.sprinting&&running&&u.c&&!p.crouchHeld){
  const boost=Math.min(ice?12:SPRINT+2,velocity+(ice?3:2))/Math.max(.001,velocity);
  p.vx*=boost;p.vz*=boost;p.slide=ice?1.02:SLIDE_TIME;play('slide');
 }
 p.crouchHeld=!!u.c;
 const before=p.c;
 p.c=approach(p.c,p.slide?1:u.c,p.slide?26:17,dt);
 if(p.c<before&&arena.boxes.some(b=>b.y0>p.y&&b.y0<p.y+height(p)&&overlap(p.x,p.z,b)))p.c=before;
 const run=running&&!u.c&&p.c<.25;
 if(p.slide){
  // Carry momentum independent of aim. Friction and wall normals dissipate it.
  const friction=Math.max(0,1-(ice?4.5:10)*dt/Math.max(.01,Math.hypot(p.vx,p.vz)));
  p.vx*=friction;p.vz*=friction;
 }else{
  const speed=(wet?.75:1)*(1-.49*p.c)*(1-.29*p.ads),grip=ice?(l?6.3:4.2):p.ground?(l?22:27):6;
  // Only AI generates dodge commands. Network inputs cannot request one.
  const walk=WALK*(ice?1.15:1),x=side*(run&&u.dodge?SPRINT:walk),f=forward*(run?SPRINT*(ice?1.25:1):walk);
  const sin=Math.sin(p.yaw),cos=Math.cos(p.yaw);
  p.vx=approach(p.vx,(x*cos-f*sin)*speed,grip,dt);p.vz=approach(p.vz,(-x*sin-f*cos)*speed,grip,dt);
 }
 const cap=wet?(p.slide?7.98:SPRINT*.75):ice?12:SPRINT+2;
 const v=Math.hypot(p.vx,p.vz);
 if(v>cap&&p.ground){p.vx*=cap/v;p.vz*=cap/v}
 if(!ice&&p.slide>SLIDE_TIME)p.slide=SLIDE_TIME;
 const oldX=p.x,oldZ=p.z,was=p.ground,n=Math.ceil(dt/.009),step=dt/n;
 for(let i=0;i<n;i++){
  const ox=p.x,oz=p.z;
  p.x+=(p.vx+p.carry)*step;p.z+=p.vz*step;
  // Climb one tread at a time. Never step up a sheer cliff or a wall.
  if(p.ground)for(const b of cellAt(arena,p)?.floors||arena.floors){
   const rise=b.y1-p.y;
   if(rise>.0001&&rise<=.285&&overlap(p.x,p.z,b)&&
      !arena.walls.some(q=>q.y0>=p.y+height(p)-.001&&q.y0<b.y1+height(p)&&overlap(p.x,p.z,q)))p.y=b.y1;
  }
  resolveWalls(arena,p,ox,oz);
  const prev=p.y,h=height(p);p.vy-=20*step;p.y+=p.vy*step;p.ground=false;
  for(const b of cellAt(arena,p)?.boxes||arena.boxes){
   if(!overlap(p.x,p.z,b))continue;
   if(prev>=b.y1-.0001&&p.y<=b.y1&&p.vy<=0){p.y=b.y1;p.ground=true;p.vy=0}
   else if(prev+h<=b.y0+.0001&&p.y+h>=b.y0&&p.vy>0){p.y=b.y0-h;p.vy=0}
  }
 }
 if(!was&&p.ground&&p.vy<.01)play('land');
 const speed=Math.hypot(p.vx,p.vz);
 p.sprinting=run&&p.ground&&!p.slide&&speed>WALK*(wet?.75:1);
 p.runBlend=approach(p.runBlend,+p.sprinting,11,dt);
 p.slideBlend=approach(p.slideBlend,p.slide?1:0,17,dt);
 if(p.ground&&!p.slide){
  const last=Math.floor(p.walk/pi);
  p.walk+=Math.hypot(p.x-oldX,p.z-oldZ)*2.12;
  if(Math.floor(p.walk/pi)>last)play('step',p.sprinting?1.2:1-.7*p.c);
 }
 p.slide=p.ground&&speed>3?Math.max(0,p.slide-dt):0;
}

export function hazard(m,p,dt){
 if(p.hp<=0)return '';
 let cause='',damage=0;
 if(p.y < -8){p.hp=0;return 'Fall'}
 const tile=surfaceAt(m,p)?.type;
 p.cooled=Math.max(0,p.cooled-dt);
 if(tile==='lava'){
  damage=18*dt;p.burn=3;p.cooled=0;cause='Lava';
 }else if(p.burn>0){
  if(tile==='spring'){p.burn=0;p.cooled=1.65}
  else{damage=4*Math.min(dt,p.burn);p.burn=Math.max(0,p.burn-dt);cause='Burn'}
 }
 p.hp=Math.max(0,p.hp-damage);
 if(p.hp<1e-7)p.hp=0;
 if(p.burn<1e-7)p.burn=0;
 return p.hp?'':cause;
}


// Only the room clock changes devices. Guests replay movement, never Use or damage.
function place(b,y){b.y0=y;b.y1=y+b.h;b.y=y+b.h/2}
function syncDevice(m,d){
 const y=m.H*d.amount;
 if(d.gate){
  place(d.part,y-d.part.h);
  place(d.gate,d.amount===0?-5:0);
  place(d.guard,d.amount===1?-5:m.H);
 }else place(d.part,2.78*d.amount);
}
export function resetDevices(m){
 for(const d of m.devices){d.cool=d.amount=d.to=0;syncDevice(m,d)}
}
export function packDevices(m){return m.devices.map(d=>[d.amount,d.to])}
export function receiveDevices(m,rows){
 // A partial update can leave a rider at a different height from the car.
 if(!Array.isArray(rows)||rows.length!==m.devices.length)return false;
 for(const r of rows)if(!Array.isArray(r)||!Number.isFinite(r[0])||r[0]<0||r[0]>1||r[1]!==0&&r[1]!==1)return false;
 for(let i=0;i<rows.length;i++){
  const d=m.devices[i],r=rows[i];d.amount=r[0];d.to=r[1];syncDevice(m,d);
 }
 return true;
}
export function nearby(m,p){
 if(!p||!p.hp)return;
 if(p.ride)return m.devices[p.ride-1];
 // Door and shutter activation areas overlap. Target the closest panel edge.
 let best,dist=Infinity;
 for(const d of m.devices){
  const b=d.part;
  if(d.gate?!(inside(p,b,1.42)&&p.ground&&(Math.abs(p.y-m.H)<.1||p.y<.1)):p.y>=2||!inside(p,b,1.85))continue;
  const r=(p.x-clamp(p.x,b.x0,b.x1))**2+(p.z-clamp(p.z,b.z0,b.z1))**2;
  if(r<dist){best=d;dist=r}
 }
 return best;
}
export function action(m,d,p){
 if(d.amount!==d.to)return d.gate?(d.to?'Going up':'Going down'):(d.to?'Opening':'Closing');
 if(!d.gate)return (d.to?'Close ':'Open ')+d.kind;
 if(Math.abs(p.y-d.part.y1)>.24)return 'Call lift';
 if(!inside(p,d.part,-R))return 'Board lift';
 return d.to?'↓  01  Street':'↑  02  Roof'
}
export function interact(m,p,players){
 const d=nearby(m,p);
 if(!d||d.cool>0||d.to!==d.amount)return false;
 if(d.gate){
  const riders=players.filter(q=>q.hp>0&&overlap(q.x,q.z,d.part));
  // Never raise a deck with a foot across its edge. Calling from another
  // landing must not pull a player out of the middle of boarding.
  if(riders.some(q=>!q.ground||!inside(q,d.part,-R)||Math.abs(q.y-d.part.y1)>.04))return false;
  if(Math.abs(p.y-d.part.y1)<.24&&!riders.includes(p))return false;
  for(const q of riders){q.ride=m.devices.indexOf(d)+1;q.slide=q.vx=q.vy=q.vz=0}
 }
 d.to=1-d.to;d.cool=.42;return true;
}
export function advanceDevices(m,players,dt){
 for(let i=0;i<m.devices.length;i++){
  const d=m.devices[i];
  d.cool=Math.max(0,d.cool-dt);
  if(d.to===d.amount)continue;
  const occupants=players.filter(p=>p.hp>0&&p.ride!==i+1&&(d.gate?overlap(p.x,p.z,d.part):inside(p,d.part,R+.025)));
  if(!d.gate&&occupants.some(p=>p.y<2.8||p.y<=d.part.y1+.05&&p.y>=d.part.y0)){
   d.to=1;
   if(occupants.some(p=>p.y>=d.part.y1-.02))continue;
  }
  if(d.gate&&occupants.some(p=>p.y<d.part.y1+.15&&p.y+height(p)>d.part.y0-.3)){
   // A late entrant cannot be caught under a descending platform.
   if(!d.to)d.to=1;
   else if(occupants.some(p=>p.y>=d.part.y1-.05&&p.ground))continue;
  }
  const delta=dt/(d.gate?1.68:d.kind==='door'?.48:.94);
  d.amount=d.to?Math.min(1,d.amount+delta):Math.max(0,d.amount-delta);
  syncDevice(m,d);
  if(d.gate)for(const p of players)if(p.ride===i+1){
   p.y=d.part.y1;p.ground=true;p.vy=0;
   if(d.to===d.amount)p.ride=0;
  }
 }
}
export function drawMap(previous,random=Math.random){
 const skip=Number.isInteger(previous)&&previous>=0&&previous<5;
 const n=Math.floor(random()*(skip?4:5));
 return skip&&n>=previous?n+1:n;
}

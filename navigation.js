import {inside,overlap,surfaceAt,nearby} from './world.js';
const horizontal=(a,b)=>Math.sqrt((a.x-b.x)**2+(a.z-b.z)**2);
const climb=(a,b)=>Math.abs(a.y-b.y);
const distance=(a,b)=>horizontal(a,b)+climb(a,b);
// Use the same standing clearance as the cylinder. Treads overlap a foot
// radius before the riser, matching the moment the player steps up.
function ground(m,x,z,y){
 let best=null;
 const area=m.cells.get(Math.floor(x/3)*100+Math.floor(z/3));
 if(!area)return;
 for(const b of area.floors){
  if(!inside({x,z},b,b.type==='step'||b.type==='plank'?.36:.01)||Math.abs(b.y1-y)>.64)continue;
  if(!best||best.y1<b.y1)best=b;
 }
 if(!best||area.walls.some(b=>b.y1>best.y1+.001&&b.y0<best.y1+1.87&&overlap(x,z,b,.36)))return;
 const n={x,z,y:best.y1,ground:true};
 n.tile=surfaceAt(m,n)?.type;
 if(n.tile!=='lava')return n;
}
export function lane(m,a,b,planning=false){
 const count=Math.max(1,Math.ceil(horizontal(a,b)/.28));
 let last=a;
 for(let i=1;i<=count;i++){
  const x=a.x+(b.x-a.x)*i/count,z=a.z+(b.z-a.z)*i/count;
  const n=ground(m,x,z,last.y);
  if(!n||!planning&&m.devices.some(d=>inside(n,d.part,.35)&&(d.gate?Math.abs(d.part.y1-n.y)>.15:n.y<2&&d.amount<.72)))return false;
  last=n;
 }
 return Math.abs(last.y-(b.y??a.y))<.6;
}
export function graph(m){
 if(m.nodes)return;
 m.fixed=m.walls.filter(b=>!b.dynamic);
 // Local candidates keep long sightline and path checks independent of distant buildings.
 m.cells=new Map();
 for(const [key,items] of [['floors',m.floors],['walls',m.fixed],['boxes',m.boxes]])for(const b of items){
  for(let x=Math.floor((b.x0-.4)/3);x<=Math.floor((b.x1+.4)/3);x++){
   for(let z=Math.floor((b.z0-.4)/3);z<=Math.floor((b.z1+.4)/3);z++){
    const cell=x*100+z;
    if(!m.cells.has(cell))m.cells.set(cell,{floors:[],walls:[],boxes:[],nodes:[]});
    m.cells.get(cell)[key].push(b);
   }
  }
 }
 // Keep collision order and dynamic box references, including the lift gates.
 for(const cell of m.cells.values())cell.solids=cell.boxes.filter(b=>b.dynamic||b.y1>0);
 const nodes=m.nodes=[],grid=new Map();
 function link(n,q){n.links.push(q);q.links.push(n)}
 // Retain one node per walkable layer at each sample, including underpasses.
 for(let x=.25-m.sx;x<m.sx;x+=.5)for(let z=.25-m.sz;z<m.sz;z+=.5){
  const area=m.cells.get(Math.floor(x/3)*100+Math.floor(z/3));
  if(!area)continue;
  const heights=new Set(),here=[];
  for(const b of area.floors)if(inside({x,z},b))heights.add(b.y1);
  grid.set(x*200+z,here);
  for(const y of heights){
   const n=ground(m,x,z,y);
   if(!n||here.some(q=>climb(q,n)<.1))continue;
   n.id=nodes.length;n.links=[];nodes.push(n);here.push(n);
   for(const offset of [-.5,-100,-100.5,-99.5])for(const q of grid.get(x*200+z+offset)||[]){
    if(climb(q,n)<.62&&lane(m,q,n,true))link(q,n);
   }
  }
 }
 for(const d of m.devices)if(d.gate){
  const {x,z}=d.part;
  const landings=[0,m.H].map(y=>{
   const n={x,z,y,lift:d,links:[],id:nodes.length};
   for(const q of nodes)if(!q.lift&&climb(n,q)<.1&&horizontal(q,n)<2.05&&
    (y===0||Math.abs(q.x-x)<1.05||Math.abs(q.z-z)<1.05)&&!m.fixed.some(b=>b.y0<y+1.86&&b.y1>y+.01&&overlap((x+q.x)*.5,(z+q.z)*.5,b)))link(n,q);
   nodes.push(n);return n
  });
  link(...landings);d.landings=landings;
  for(const n of nodes)if(!n.lift&&n.y===0&&overlap(n.x,n.z,d.part,.36))n.shaft=d;
 }
 for(const n of nodes)m.cells.get(Math.floor(n.x/3)*100+Math.floor(n.z/3)).nodes.push(n);
 // Deathmatch respawns stay on connected, dry, stable ground.
 const visited=new Set(),queue=[nearest(m,m.starts[0])];
 for(const n of queue){if(visited.has(n))continue;visited.add(n);for(const q of n.links)if(!visited.has(q))queue.push(q)}
 m.reachable=visited;
 const valid=nodes.filter(n=>visited.has(n)&&!n.y&&!n.lift&&!n.tile&&n.links.length>=5&&
  !m.devices.some(d=>inside(n,d.part,1))&&!m.stairs.some(d=>inside(n,d,.66))&&
  !m.fixed.some(b=>b.y0<1.94&&overlap(n.x,n.z,b,.73))&&
  [[.8,0],[-.8,0],[0,.8],[0,-.8]].every(([x,z])=>ground(m,n.x+x,n.z+z,0)));
 m.respawns=[];
 for(let i=0;i<32&&valid.length;i++){
  const r=i%2?.75:.91,t=i*Math.PI/16,p={x:r*Math.cos(t)*m.sx,z:r*Math.sin(t)*m.sz};
  let index=0;
  for(let j=1;j<valid.length;j++)if(horizontal(valid[j],p)<horizontal(valid[index],p))index=j;
  m.respawns.push(...valid.splice(index,1));
 }
}
function nearest(m,p){
 let start,best=Infinity;
 const x=Math.floor(p.x/3),z=Math.floor(p.z/3);
 const scan=list=>{
  for(const n of list){
   const w=(p.x-n.x)**2+(p.z-n.z)**2+4*((p.y||0)-n.y)**2;
   if(w<best||w===best&&n.id<start.id){best=w;start=n}
  }
 };
 for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
  const cell=m.cells.get(i*100+j);if(cell)scan(cell.nodes);
 }
 if(best>=9)scan(m.nodes);
 return start;
}
export function plan(m,p,target,hide,visible){
 const start=nearest(m,p),goal=nearest(m,target);
 // One synchronous search at a time. Paths retain nodes, never this scratch space.
 const {costs,prev,heap,seen}=m.search??={costs:new Float32Array(m.nodes.length),prev:[],heap:[],seen:new Uint8Array(m.nodes.length)};
 costs.fill(Infinity);seen.fill(0);prev[start.id]=null;
 let count=0;
 // Minimum estimated remaining cost first. Skip old entries after a cheaper route wins.
 function push(n,key){
  let i=count++;
  const entry=heap[i]??{};entry.n=n;entry.key=key;
  while(i){
   const j=(i-1)>>1;if(heap[j].key<=key)break;
   heap[i]=heap[j];i=j;
  }
  heap[i]=entry;
 }
 function pop(){
  const first=heap[0],last=heap[--count];heap[count]=first;
  if(count){
   let i=0;
   for(;;){
    let j=i*2+1;
    if(j>=count)break;
    if(j+1<count&&heap[j+1].key<heap[j].key)j++;
    if(heap[j].key>=last.key)break;
    heap[i]=heap[j];i=j;
   }
   heap[i]=last;
  }
  return first.n;
 }
 costs[start.id]=0;push(start,0);
 let end=start;
 while(count){
  const n=pop();
  if(seen[n.id])continue;seen[n.id]=1;
  if(hide&&distance(n,target)>4&&!visible(n)){end=n;break}
  if(distance(n,goal)<distance(end,goal))end=n;
  if(n===goal)break;
  for(const q of n.links){
   if(seen[q.id])continue;
   // Street nodes inside a raised car's footprint hit the lower gate.
   // Keep the call node available for journeys between floors only.
   if(q.shaft&&(q.shaft.amount||q.shaft.to))continue;
   if(q.lift&&!q.y&&!n.lift&&(q.lift.amount||q.lift.to)&&!goal.y)continue;
   const price=costs[n.id]+distance(q,n)*(q.tile==='water'?1.35:q.tile==='ice'?1.12:1)+(n.lift&&q.lift?3:0);
   if(price>=costs[q.id]-.0001)continue;
   prev[q.id]=n;costs[q.id]=price;push(q,price+(hide?0:distance(q,goal)));
  }
 }
 const path=[];for(let n=end;n;n=prev[n.id])path.push(n);
 return path.reverse()
}
// Robots request devices through the same validated Use channel as players.
export function steer(m,p,a,u){
 if(p.ride){u.x=u.f=0;u.j=false;return}
 const goal=m.id===3&&a.path.find(n=>n.lift),d=nearby(m,p);
 if(d&&!d.gate&&d.amount===0&&d.to===0)u.use=true;
 if(d?.gate&&goal?.lift===d&&Math.abs(a.path.at(-1).y-p.y)>2){
  if(Math.abs(p.y-d.part.y1)>.1||d.amount!==d.to){u.f=u.x=0;u.j=false;u.use=d.amount===d.to;return}
  const dx=d.part.x-p.x,dz=d.part.z-p.z;
  if(Math.hypot(dx,dz)<.46){u.use=true;u.x=u.f=0;u.j=false;return}
  u.x=dx*Math.cos(p.yaw)-dz*Math.sin(p.yaw);u.f=-dx*Math.sin(p.yaw)-dz*Math.cos(p.yaw);u.j=false;return;
 }
 if(a.state==='SEEK'||a.state==='TAKE_COVER'){
  if(surfaceAt(m,p)?.type==='ice'){u.f*=.8;u.x*=.8}
  return;
 }
 const sin=Math.sin(p.yaw),cos=Math.cos(p.yaw),ice=surfaceAt(m,p)?.type==='ice',reach=ice?2.15:1.22;
 const q={x:p.x+(cos*u.x-sin*u.f)*reach+p.vx*(ice?.21:.07),z:p.z+(-sin*u.x-cos*u.f)*reach+p.vz*(ice?.21:.07),y:p.y};
 if(!lane(m,p,q)){u.f=u.x=0;u.j=false;a.side*=-1;a.strafe=.1}
 if(ice||m.id===2||m.id===4)u.j=false
}

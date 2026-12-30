// Dimensions in metres. Plans use east and south from the NW corner.
// Simulation and render space share an origin at the centre of each site.
export const names=['Killhouse','Courtyard','Frostline','Neon Row','Volcanic Island'];
const plans=[[28,22,3.6],[38,30,3.2],[50,38,4.8],[34,26,4.2],[44,34,2.8]];
export function layout(id){
 const [width,depth,H]=plans[id],sx=width/2,sz=depth/2;
 const m={id,sx,sz,H,boxes:[],floors:[],zones:[],devices:[],stairs:[],starts:[],props:[]};
 const bounds=(x,z,w,d)=>({x:x+w/2-sx,z:z+d/2-sz,x0:x-sx,z0:z-sz,x1:x+w-sx,z1:z+d-sz,w,d});
 function block(x,z,w,d,h,type,y=0){
  const b={...bounds(x,z,w,d),type,y:y+h/2,y0:y,y1:y+h,h};
  m.boxes.push(b);return b;
 }
 function floor(x,z,w,d,y=0,type='floor'){
  const b=block(x,z,w,d,y?.24:.52,type,y-(y?.24:.52));b.deck=true;m.floors.push(b);return b
 }
 function zone(x,z,w,d,type,dir=0){m.zones.push({...bounds(x,z,w,d),type,dir})}
 function stairs(x,z,w,d,dir){
  const n=Math.ceil(H/.265),east=dir==='e'||dir==='w',reverse=dir==='n'||dir==='w';
  m.stairs.push({...bounds(x,z,w,d),dir});
  for(let i=0;i<n;i++){
   const a=(reverse?n-1-i:i)/n;
   const b=block(x+(east?w*a:0),z+(east?0:d*a),east?w/n:w,east?d:d/n,H*(i+1)/n,'step');
   b.dir=dir;b.deck=true;m.floors.push(b);
  }
 }
 const prop=(type,x,z,y=0,s=1)=>m.props.push({type,x:x-sx,z:z-sz,y,s});
 const spawn=(x,z,X,Z)=>{m.starts=[{x:x-sx,z:z-sz,yaw:-Math.PI/2},{x:X-sx,z:Z-sz,yaw:Math.PI/2}]};
 const add=(type,h,list,y=0)=>{for(const b of list)block(...b,h,type,y)};
 function perimeter(type,h){
  add(type,h,[[-.35,-.35,width+.7,.35],[-.35,depth,width+.7,.35],[-.35,0,.35,depth],[width,0,.35,depth]]);
 }
 function device(type,x,z,w,d){
  const lift=type==='lift',high=lift?.19:2.75;
  const part=block(x,z,w,d,high,type,lift?-high:0);part.dynamic=true;
  const gate=lift?block(x,z,w,d,2.85,'gate',-3):null;
  if(gate)gate.dynamic=true;
  const guard=lift?block(x,z,w,d,2,'gate',H):null;
  if(guard)guard.dynamic=true;
  m.devices.push({kind:type,part,gate,guard,amount:0,to:0,cool:0});
 }
 if(id===0){
  floor(0,0,28,22);perimeter('wall',8.7);
  block(0,0,28,22,.28,'ceiling',8.7);
  for(const x of [5,22.7]){
   for(const [z,d] of [[0,1.9],[4.15,1.2],[7.32,2.14],[12.54,2.14],[16.65,1.2],[20.1,1.9]])block(x,z,.3,d,H,'wall');
   for(const [z,d] of [[5.35,1.97],[9.46,3.08],[14.68,1.97]])block(x,z,.3,d,.85,'beam',2.75);
   device('shutter',x,9.46,.3,3.08);device('door',x,x===5?5.35:14.68,.3,1.97);
  }
  for(const z of [4.72,17])for(const x of [5.2,16.25]){
   block(x,z,6.55,.28,1.07,'wall');block(x,z,6.55,.28,.96,'wall',2.64);
   block(x,z,1.4,.28,1.57,'wall',1.07);block(x+3.95,z,2.6,.28,1.57,'wall',1.07);
   block(x+1.4,z,2.55,.12,1.57,'window',1.07);
  }
  add('wall',3.6,[[12.8,0,.26,3.19],[14.94,18.8,.26,3.2]]);
  add('rack',2.92,[[6.85,1.52,4.4,1.6],[16.75,18.88,4.4,1.6],[6.75,14.48,5.72,1.45],[15.53,6.05,5.72,1.45]]);
  add('cargo',2.56,[[7.35,6.22,4.62,2.04],[16.03,13.74,4.62,2.04]]);
  add('crate',1.24,[[1,16.7,1.5,1.35],[25.35,3.95,1.5,1.35],[14.94,1.02,1.65,1.1],[11.41,19.88,1.65,1.1]]);
  add('box',2.3,[[2.72,9.44,1.2,3.12],[24.08,9.44,1.2,3.12],[13.1,9.48,1.8,3.04]]);
  add('forklift',1.95,[[7.1,11.29,1.67,1.9],[19.23,8.7,1.67,1.9]]);
  zone(6.97,9.17,5.55,1.3,'belt',1);zone(15.48,11.53,5.55,1.3,'belt',-1);
  stairs(1,2.15,4,1.8,'e');stairs(23,18.05,4,1.8,'w');
  for(const [x,z] of [[5,1],[16.5,14.4]]){
   floor(x,z,6.5,6.6,H,'office');
   for(const j of [z,z+6.4]){
    block(x,j,6.5,.2,1,'wall',H);block(x,j,6.5,.13,1.45,'window',H+1);block(x,j,6.5,.2,.6,'wall',H+2.45)
   }
   add('wall',3.05,[[x,z,.2,.88],[x,z+3.02,.2,3.5],[x+6.3,z,.2,4.3]],H);
   block(x,z,6.5,6.6,.2,'ceiling',H+3.05);
   block(x+2,z+3,2,.78,1.1,'crate',H);
  }
  floor(11.5,5.6,4,2,H,'steelDeck');floor(13.3,7.6,2.2,7,H,'steelDeck');floor(13.3,14.6,3.2,2,H,'steelDeck');
  add('rail',.95,[[11.5,5.6,4,.11],[13.3,7.6,.1,9],[15.4,5.6,.1,9],[13.3,16.5,3.2,.1]],H);
  spawn(1.48,11,26.52,11);
 }
 if(id===1){
  floor(0,0,38,30);perimeter('stone',5.8);
  for(const z of [0,23.6]){
   floor(10.9,z,16.2,6.4,H,'balcony');
   floor(14.9,z?21.75:6.4,8.2,1.85,H,'balcony');
   for(const x of [7.45,11.3,15.15,19,22.85,26.7,30.55])block(x-.51,z?23.6:5.4,1.02,1.02,H,'pier');
   for(const x of [15.12,20.48])block(x,z?21.8:7.58,2.4,.6,.96,'stone',H);
   for(const x of [12.1,22.5])block(x,z?27.32:1,3.4,1.68,H-.25,'stone');
   stairs(6.3,z?25.4:2.4,4.6,2.2,'e');stairs(27.1,z?25.4:2.4,4.6,2.2,'w');
   for(const x of [15,22.52])block(x,z?25:1,.42,3.6,3,'stone',H);
   block(14.6,z?24.6:.6,8.8,4.4,.32,'roof',H+3);
   for(const x of [0,32.8])block(x,z,5.2,6.4,7.2,'villa');
  }
  for(const x of [3.05,30.55]){
   block(x,6.34,4.4,17.32,.24,'roof',H-.24);
   for(const z of [9.3,20.7])block(x+1.7,z-.52,1.04,1.04,H,'pier');
   block(x+1.7,12.85,1.04,4.3,H,'stone');
  }
  for(const x of [8.7,25.7])for(const z of [8.02,18.49]){block(x,z,3.6,3.49,.9,'garden');block(x+1.26,z+1.28,1,1,2.45,'treeTrunk',.9)}
  for(const z of [7.94,20.63])block(15.25,z,7.5,1.43,.96,'garden');
  for(const x of [1.45,36.55])for(const z of [10.78,19.27])block(x-.53,z-.53,1.06,1.06,2.2,'treeTrunk');
  for(const z of [10.4,16])zone(13.24,z,11.52,3.6,'water');
  block(20.9,11.4,2.44,2.45,1.74,'fountain');
  spawn(2.18,15,35.82,15);
 }
 if(id===3){
  floor(0,0,34,26);perimeter('city',10.5);
  add('shop',H-.24,[[5.45,7.35,5.53,.31],[13.27,7.35,3.11,.31],[5.45,7.35,.31,2.81],[5.45,12.55,.31,.71],[5.45,12.95,4.63,.31],[12.71,12.95,3.67,.31],[16.07,7.35,.31,1.63],[16.07,11.26,.31,2],[18.62,3.04,3.86,.31],[24.68,3.04,2.62,.31],[18.62,3.04,.31,2.01],[18.62,7.09,.31,2.84],[18.62,9.62,2.77,.31],[23.74,9.62,3.56,.31],[26.99,3.04,.31,6.89],[15.78,18.44,3.54,.32],[21.99,18.44,2.72,.32],[15.78,18.44,.31,2.58],[15.78,23.21,.31,.91],[15.78,23.81,8.93,.31],[24.4,18.44,.31,1.2],[24.4,21.99,.31,2.13]]);
  add('stall',2.56,[[3.12,7.44,1.08,2.45],[3.43,10.96,1.25,3.77],[29.52,10.7,1.5,3.72],[10.9,2.25,4.13,1.62],[12.52,18.87,1.2,2.6],[30.91,6.08,2.41,2.83],[26.75,16.66,5.61,1.66]]);
  block(3.51,17.59,6.98,4.04,9.2,'city');
  add('counter',1.18,[[7.24,8.36,3.29,.97],[23.68,5.16,2.19,.95],[19.22,21.82,3.99,1.06],[18.75,12.06,2.21,1.09],[13.91,15.21,2.34,1.27]]);
  for(const b of [[5.2,7.09,11.38,6.48],[9.3,4.3,2.98,2.79],[18.48,3,9.02,7.07],[27.5,3,2,1.65],[15.51,17.92,10.17,6.35],[15,13.57,2.9,4.35],[20.6,10.07,2.31,5.35],[17.9,15.42,5.01,2.5]])floor(...b,H,'roofDeck');
  add('fan',1.36,[[6,8.35,1.9,3.27],[9.13,7.85,1.94,1.71],[19.63,3.64,2.61,1.21],[24.25,7.11,2.55,1.13],[18.81,16.79,1.48,1.04],[16.44,21.44,2.81,1.86],[22.44,22.18,1.65,1.34]],H);
  stairs(3.65,4.62,5.65,2.06,'e');stairs(25.68,19.25,5.65,2.06,'w');stairs(27.5,4.65,2,5.5,'n');
  device('lift',12.28,4.54,2.55,2.55);device('lift',22.91,15.37,2.55,2.55);
  spawn(1.65,12.45,32.48,12.25);
 }
 if(id===4){
  // The shelf follows the coastline. Bridges sit above the hazard surface.
  for(const b of [[0,12,44,10],[3,7,38,5],[7,4,30,3],[17,1,11,3],[3,22,38,6],[7,28,30,3],[16,31,13,3]])floor(...b);
  const flows=[[14.3,4,15.6,8.3,12.6,14.9,14.2,20.3,11.8,25,14.62,31],[31.4,4,28.9,10.3,31.7,16.1,29.3,21,32.5,25.4,30.25,31]];
  for(const path of flows)for(let i=0;i<path.length-2;i+=2){
   const [x,z,X,Z]=path.slice(i,i+4);
   // Render and sample the same continuous trapezoid, including the bends.
   m.zones.push({...bounds(x-1.54,z,3.08,Z-z),type:'lava',dx:X-x});
  }
  zone(17.15,22.32,9.86,7.46,'spring');
  for(const b of [[9.9,15.66,6.8,2.4],[9,23.9,6.8,2.4],[27.65,16.45,6.95,2.4],[28.7,24.1,6.78,2.4]])floor(...b,.16,'plank');
  for(const b of [[9.9,5.15,2.8,7.4],[31.35,5.58,2.8,7.3],[17.8,5.5,9.6,5.25],[12.7,6.31,5.1,2.65],[27.4,7.37,3.95,2.61]])floor(...b,H,'ridge');
  stairs(5.7,9.6,4.2,2.45,'e');stairs(34.15,9.6,4.2,2.45,'w');stairs(20.82,10.75,2.45,4.2,'n');
  for(const [x,z,r] of [[5.5,16.2,1.55],[6.45,18.2,1],[38.23,17,1.65],[37,15.3,1],[10.17,13.6,.95],[8.4,22.35,1.34],[34.43,13.85,1],[35,21.9,1.3],[17.63,13,1.45],[26.85,14.56,1],[23.84,18.21,1.84],[22,17.13,.89],[17.4,20.31,.89],[26.1,20.11,.9],[22,3.56,2.2],[24.6,4.02,1.6],[11.82,7.2,1.07],[33.5,6.59,1.33],[19,30.1,.89]])block(x-r,z-r,2*r,2*r,1.42*r+.24,'basalt');
  add('basalt',H-.24,[[9.9,5.15,1.58,6.73],[32.53,5.58,1.62,7.3]]);
  add('basalt',1.35,[[19.5,5.95,1.25,1.38],[24.73,9.31,1.57,1.24],[10.16,5.7,1.47,1.36],[32.74,5.84,1.26,1.29]],H);
  for(const [x,z] of [[4.6,8.52],[6.9,7.94],[8.8,6.9],[4.88,23.4],[6.47,24.84],[8.22,28.1],[9.74,28.5],[18.61,6.7],[28.07,5.6],[36,7.4],[38.5,8.3],[39.56,23.45],[37.92,26.78],[36.64,27.56],[26.49,29.58],[24.54,31.22],[16.87,28.68]])block(x-.36,z-.36,.72,.72,2.1,'palm');
  spawn(2.63,17.1,41.65,17.1);
 }
 if(id===2){
  // There is deliberately no plane beneath the research bridge.
  floor(0,2,15,27);floor(35,2,15,27);
  floor(3,25,44,9);floor(10,34,30,3);
  floor(15,6.8,7.3,3.9);floor(18.5,10.7,3.8,2.6);
  floor(22.3,9.5,4.7,3.8);floor(23,13.3,4,8.8);floor(27,18.2,8,3.9);
  zone(8,26.4,34,6.6,'ice');zone(14,33,20,2.5,'ice');
  for(const x of [6,36]){
   const west=x===6;
   floor(x,9.5,8,10.5,H,'labDeck');
   floor(west?9.8:36,4.6,4.2,4.9,H,'labDeck');
   floor(west?10.8:36,20,3.2,4.3,H,'labDeck');
   for(const j of [0,7.66]){
    add('lab',H-.24,[[x+j,9.5,.34,3.2],[x+j,16,.34,4]]);
   }
   for(const z of [9.5,19.65])block(x+(west?0:3.45),z,4.55,.35,H-.24,'lab');
   block(x,9.5,8,10.5,.3,'roof',H+3.5);
   add('lab',3.5,[[x+(west?0:7.67),9.5,.33,10.5],[x+(west?0:4.2),9.5,3.8,.32],[x+(west?7.68:0),9.5,.32,3.6],[x+(west?7.68:0),17,.32,3],[x+(west?0:3.15),19.68,4.85,.32]],H);
   block(x+2.55,16,2.9,1.25,1.2,'rescue');
   block(x+1.4,11.05,1.9,1.48,1.25,'rescue',H);
  }
  stairs(3,5.35,6.8,2.7,'e');stairs(40,5.35,6.8,2.7,'w');
  stairs(4,21.14,6.8,2.7,'e');stairs(39.2,21.14,6.8,2.7,'w');
  floor(14,13.1,22,3.9,H,'bridge');
  for(const x of [14,31])for(const z of [13.1,16.88])block(x,z,5,.12,1,'rail',H);
  add('rescue',1.15,[[16,13.33,1.8,1.3],[32.2,15.5,1.8,1.3]],H);
  add('lab',2.68,[[4.5,10.5,1.35,4.35],[44.15,14.5,1.35,4.35]]);
  add('rescue',1.2,[[19.2,7.1,1.55,1.2],[31,20.7,1.55,1.22],[11,25.1,2.7,1.13],[35,25.1,2.7,1.13],[12,3.1,2.2,1.32],[35.8,3.1,2.2,1.32]]);
  add('cliff',2.7,[[0,2,1.2,6.2],[48.8,2,1.2,6],[3,28.3,3.3,3],[43.5,28.4,3.5,3],[14,34.9,3,2],[33,34.52,2.6,2.4]]);
  prop('aerial',9.1,15,H+3.8);prop('aerial',40,15,H+3.8);
  spawn(2.35,14.85,47.65,14.85);
 }
 m.walls=m.boxes.filter(b=>b.y1>0||b.dynamic);
 return m;
}

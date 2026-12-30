// Bake static details into the existing material batches. Collision dimensions
// come from levels.js. Only the machinery and the liquid shaders move.
export function dress(m,{block:B,quad,poly,pipe,faces,metal,arch,facility,market,freight,halo,rand}){
 const {id,H}=m,ink='#29323b',cream='#f4dec0',amber='#ffac33',cyan='#50eeff',pink='#ff4285',white='#f6f9ff',stone='#fff1db';
 function rock(x,y,z,w,h,d,snow=false){
  let base;
  const a=rand()*.65;
  for(let k=0;k<3;k++){
   const ring=Array.from({length:9},(_,i)=>{
    const f=.55*(k===2?.61+rand()*.2:1)*(.87+rand()*.23),ang=i*Math.PI*2/9+a;
    return [x+w*Math.cos(ang)*f,y+h*(k===0?-.1:k===1?.7+rand()*.19:1),z-d*Math.sin(ang)*f]
   });
   if(base)ring.forEach((p,i)=>{
    const j=(i+1)%9;
    quad('cement',snow?'#8997a6':i%3?'#504342':'#393739',base[i],base[j],ring[j],p)
   });
   if(k===2)ring.forEach((p,i)=>poly(snow?'snow':'cement',[[x,y+h,z],p,ring[(i+1)%9]],snow?white:'#71615a'));
   base=ring;
  }
 }
 for(const b of m.boxes){
  const {x,y,z,y0,y1,w,h,d,type}=b;
  if(type==='floor'||b.dynamic)continue;
  if(['crate','cargo','box','rescue','fan'].includes(type)){freight(b);continue}
  if(type==='step'){
   B(id===1||id===4?'stone':'steel',id===1?cream:id===4?'#776455':'#77899a',x,y,z,w,h,d);
   const horizontal=w<d;
   B(id===3?'light':'trim',id===3?cyan:id===1?'#aa8055':amber,x,y1+.006,z,horizontal?.045:w,.012,horizontal?d:.045);continue
  }
  if(type==='rail'){
   const long=w>d,L=long?w:d;
   for(const dy of [.39,.94])metal(ink,x,y0+dy,z,w,.09,d);
   for(let j=0;j<=Math.ceil(L/1.5);j++){
    const u=L*(j/Math.ceil(L/1.5)-.5);metal('#596a72',x+(long?u:0),y,z+(long?0:u),.085,h,.085)
   }continue
  }
  if(type==='window'){
   B('glass','#c7dfef',x,y,z,w,h,d);
   for(let i=0;i<w;i+=1.1)metal(ink,b.x0+i,y,z,.06,h,d+.06);
   metal(ink,x,y,z,w,.046,d+.08);continue
  }
  if(type==='rack'){
   for(const dz of [-.46,.46])for(let j=0;j<=3;j++)metal('#1d4564',b.x0+w*j/3,y,z+dz*d,.096,h,.085);
   for(let k=0;k<3;k++){
    const l=.17+k*.89;
    metal('#d57232',x,l,z,w,.12,d);
    for(let j=0;j<6;j++){
     const W=w/6,hh=.46+rand()*.32,xx=b.x0+(j+.5)*W;
     B('cedar',j%3?'#c29059':'#e0c18f',xx,l+.06+hh/2,z,W-.06,hh,d-.12);
     metal('#886742',xx,l+.08+hh,z,.085,.018,d-.1);
     metal('#eedbc1',xx,l+.32,z,W*.42,.15,d-.106);
    }
   }continue
  }
  if(type==='forklift'){
   B('steel','#ec9221',x,.63,z,w,.78,d,.065);
   for(const side of [-1,1]){
    for(const dz of [-.64,.64])pipe([x+side*.62,.36,z+dz],[x+side*.86,.36,z+dz],.36,'#20252b','trim',12);
    metal(ink,x+side*.62,1.4,z,.11,1.08,.12);
    metal(ink,x+side*.42,1.04,z-.88,.08,2,.13);
    metal(ink,x+side*.42,.16,z-1.11,.12,.08,.63);
   }
   metal(ink,x,1.94,z,1.52,.11,1.6);metal(ink,x,1.32,z+.35,.68,.64,.3);continue
  }
  if(type==='wall'||type==='beam'||type==='ceiling'){
   B(type==='wall'?'wall':'steel',type==='wall'?'#b2c0c7':'#576069',x,y,z,w,h,d);
   if(type==='wall')faces(b,({w,slab,sign,nx,nz})=>{
    if(w<1.1||h<2)return;
    slab('steel','#3a4b54',0,.54,w,1.08);slab('trim','#e59134',0,1.24,w,.16);
    if(w>10){
     for(let a=-w/2+2;a<w/2;a+=4)slab('trim','#454f56',a,4.3,.19,8.6,.14);
     slab('clerestory',white,0,6.21,w,1.4);
     if(nx)for(const dz of [-5,0,5]){
      slab('steel','#596776',dz,1.95,3.44,3.9,.07,.06);
      for(let t=0;t<18;t++)slab('trim',ink,dz,.15+t*.21,3.4,.026,.04,.116);
      sign(nx>0?0:1,dz,2.03,1.2,1.2,.145)
     }else sign(nz>0?2:3,0,3.62,2.96,2.96,.11)
    }
   });continue
  }
  if(type==='stone'||type==='villa'||type==='garden'||type==='pier'||type==='fountain'){
   B('stone',type==='garden'?'#ccb587':stone,x,y,z,w,h,d,.042);
   for(const y of [y0+.14,y1-.12])B('wall','#ddbd8e',x,y,z,w+.08,.2,d+.08,.032);
   if(type==='villa'||h>5)faces(b,({slab,panel,w,nx,nz})=>{
    if(w<2||nx*x+nz*z>0)return;
    for(let u=-w/2+1.3;u<w/2;u+=3.18){
     slab('cedar','#5e4232',u,h-1.66,1.12,1.96);
     slab('trim','#e4c396',u,h-2.62,1.42,.14,.19);
     if(Math.abs(u)<2.4)panel('banner',white,u,2.06,1.14,2.86,.134);
    }
   });
   if(type==='garden'){
    B('trim','#46603e',x,y1,z,w-.16,.18,d-.2);
    for(let j=0;j<14;j++){
     const a=b.x0+rand()*w,t=b.z0+rand()*d;
     poly('ivy',[[a-.35,y1-.28,t],[a+.35,y1-.28,t],[a+.35,y1+.5,t],[a-.35,y1+.5,t]],white)
    }
   }
   if(type==='fountain'){pipe([x,y1,z],[x,y1+1.03,z],.2,cream);pipe([x,y1+.7,z],[x,y1+1,z],.26,cream,'trim',16,1.02)}
   continue
  }
  if(type==='treeTrunk'||type==='palm'){
   pipe([x,y0,z],[x,y1+1,z],.24,'#604431','cedar',8,.138);
   for(let j=0;j<5;j++){
    const a=j*Math.PI/5;
    const at=(u,v)=>[x+u*Math.cos(a),y1+v,z+u*Math.sin(a)];
    if(type==='palm')for(const s of [-1,1]){
     const mid=at(1.25*s,1.22+rand()*.5),tip=at(2.68*s,.18+rand()*.55);
     const side=[mid[0]-.52*Math.sin(a),mid[1]-.18,mid[2]+.52*Math.cos(a)];
     poly('ivy',[at(0,1),side,tip,mid],j%2?'#94cd61':'#6e9941');
    }else poly('tree',[at(-1.7,-2.15),at(1.7,-2.15),at(1.7,4),at(-1.7,4)],white)
   }continue
  }
  if(type==='lab'){facility(b);continue}
  if(type==='cliff'||type==='basalt'){rock(x,y0,z,w,h,d,type==='cliff');continue}
  if(type==='counter'){market(b);continue}
  if(type==='city'){
   B('facade','#e4ccf1',x,y,z,w,h,d);
   B('light',z>0?pink:cyan,x,3.66,z,w+.032,.09,d+.032);
   B('steel','#403854',x,1.77,z,w+.012,3.52,d+.012);
   faces(b,({w,sign,nx,nz})=>{if(w>=5&&nx*x+nz*z<=0)for(let u=-w/2+2;u<w/2-1;u+=5)sign(8+Math.floor(rand()*4),u,2,1.88,1.88)});
   continue
  }
  if(type==='stall'||type==='shop'){
   market({...b,type:type==='shop'?'slats':'drink'});
   faces(b,({w,sign,nx,slab,at})=>{
    if(w<1.44)return;
    const col=nx?cyan:pink;
    slab('light',col,0,h-.1,w,.09,.03,.06);
    if(h>3&&w>2.2)sign(x<0?8:10,0,3.37,.84,.84,.34);
    halo(at(0,h-.3,.16),2,col,.18);
   });continue
  }
  const wood=type==='plank',rocky=type==='ridge',sand=id===1;
  B(wood?'cedar':rocky?'cement':sand?'stone':'steel',wood?'#c18a58':rocky?'#7d6556':sand?cream:'#657793',x,y,z,w,h,d);
  if(wood||type==='bridge'||type==='steelDeck'){
   for(let i=b.x0+.14;i<b.x1;i+=.32)metal(ink,i,y1+.006,z,.024,.012,d);
   for(const s of [-1,1])B('light',wood?'#eccc85':amber,x,y1+.012,z+s*(d/2-.09),w,.017,.1);
  }
  if(type==='roofDeck')B('light',z>0?pink:cyan,x,y,z,w+.035,.069,d+.035);
  if(type==='roof'||type==='office'||type==='labDeck'||type==='roofDeck'){
   B('light',id===3?'#ffa870':white,x,y0-.045,z,w*.62,.065,.25);
  }
 }
 if(id===1){
  for(const {x,z,w,d} of m.zones){
   for(const s of [-1,1]){
    B('stone',cream,x,.028,z+s*d/2,w+.25,.055,.16);
    B('stone',cream,x+s*w/2,.028,z,.16,.055,d);
   }
  }
  for(const b of m.boxes)if(b.type==='fountain'){
   const {x,z,y1}=b;
   pipe([x,y1+.72,z],[x,y1+1.04,z],.45,'#a96f40','trim',24,.97);
   for(let j=0;j<18;j++){
    const a=j*Math.PI/9,at=(r,y)=>[x+r*Math.cos(a),y,z+r*Math.sin(a)];
    poly('trim',[at(0,y1+1.04),at(.96,y1+1.04),[x+.96*Math.cos(a-.35),y1+1.04,z+.96*Math.sin(a-.35)]],'#54c7d5');
    for(let q=0;q<7;q++){
     const path=t=>at(.24+1.36*t,y1+1.14+.62*t-3.5*t*t);
     pipe(path(q/7),path((q+1)/7),.02,'#acebfa','light',4)
    }
   }
  }
 }
 if(id===1)for(const z of [-9.1,9.1])for(let j=0;j<6;j++)arch(-9.625+3.85*j,1.98,z,1.15,1.56,1.12,cream);
 if(id===2){
  // A deep, visible basin below the kill plane has no collision.
  B('light','#8ba7bf',0,-18,0,134,.05,134);
  for(let j=-5;j<=5;j++){
   const x=j*6.4;
   rock(x,-19,-26,11,17+rand()*11,12,true);
   rock(x,-19,26,10,18+rand()*9,11,true);
  }
  for(const x of [-27,27])for(const z of [-17,0,17])rock(x,-19,z,6,21+rand()*3.5,10,true);
  for(const side of [-1,1]){
   for(let x=-10;x<=10;x+=2){
    pipe([x,H-.24,side>0?-2.21:-5.8],[x+1,H-.85,side>0?-2.21:-5.8],.064,ink);
    pipe([x+1,H-.85,side>0?-2.21:-5.8],[x+2,H-.24,side>0?-2.21:-5.8],.064,ink)
   }
   metal(ink,0,H-.88,side>0?-2.21:-5.8,22,.14,.17);
  }
  for(const p of m.props){
   const {x,z,y}=p;
   pipe([x,y,z],[x,y+5,z],.24,amber,'trim',8,.12);
   for(let k=0;k<6;k++)metal(k%2?'#ef5227':white,x,y+.45+k*.77,z,2.36-.25*k,.12,.18)
  }
  for(const b of m.floors)if(b.type==='floor'){
   for(let x=b.x0+.34;x<b.x1;x+=.65)for(const [z,s] of [[b.z0,-1],[b.z1,1]]){
    if(!m.floors.some(q=>q.y1===0&&x>=q.x0&&x<=q.x1&&z+s*.06>q.z0&&z+s*.06<q.z1))
     B('light','#ff5423',x,.008,z-s*.15,.43,.017,.18);
   }
   for(let z=b.z0+.28;z<b.z1;z+=.65)for(const [x,s] of [[b.x0,-1],[b.x1,1]]){
    if(!m.floors.some(q=>q.y1===0&&z>=q.z0&&z<=q.z1&&x+s*.06>q.x0&&x+s*.06<q.x1))B('light','#ff5423',x-s*.15,.008,z,.18,.017,.43);
   }
  }
 }
 if(id===3)for(const {part:b} of m.devices)for(const dir of [-1,1]){
  const z=b.z+dir*(b.d/2+.02);
  for(const sx of [-1,1]){
   const x=b.x+sx*b.w*.5;
   metal(ink,x,(H+2.7)/2,z,.09,H+2.7,.09);
   B('light',cyan,x,(H+2.7)/2,z+dir*.047,.023,H+2.7,.012);
  }
  for(const y of [0,H])metal(ink,b.x,y+2.68,z,b.w+.12,.11,.1);
 }
 if(id===4){
  B('light','#196076',0,-5,0,126,.28,126);
  for(let i=0;i<28;i++){const a=i*.23;rock(46*Math.cos(a),-8,44*Math.sin(a),8+rand()*11,5+rand()*7,14)}
  // Broken cinder cone with glowing seams and a jagged summit.
  const cx=-16,cz=-39;
  let prev;
  const spokes=45;
  for(let j=0;j<10;j++){
   const ring=Array.from({length:spokes},(_,i)=>{
    const a=i*Math.PI*2/spokes,r=(21-j*1.87)*(.92+rand()*.18);
    return [cx+r*Math.cos(a),-6+j*2.18+rand()*.98,cz-r*Math.sin(a)]
   });
   if(prev)for(let i=0;i<spokes;i++){
    const k=(i+1)%spokes,lava=j>=8&&i%6===0;
    quad(lava?'light':'cement',lava?'#ff4f14':i%3?'#5a4037':'#392e33',prev[i],prev[k],ring[k],ring[i]);
    if(j===9)pipe(ring[i],ring[k],.21,'#ffa334','light',5)
   }
   prev=ring;
  }
 }
}

export function devices(m,T,scene,canvas,tex){
 const movers=[],tiles=new Map(),panels=new Map();
 // The four faces of a landing change together. Submit them in one draw.
 function group(material,parts){
  const object=new T.InstancedMesh(new T.BoxGeometry(),material,parts.length),pose=new T.Object3D();
  parts.forEach(([x,y,z,w,h,d,turn],i)=>{
   pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.y=turn||0;
   pose.updateMatrix();object.setMatrixAt(i,pose.matrix);
  });
  scene.add(object);return object;
 }
 const mesh=(geo,mat,x,y,z)=>{
  const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);scene.add(obj);return obj;
 };
 for(const d of m.devices){
  const b=d.part,lift=!!d.gate;
  const map=panels.get(d.kind)||canvas(256,256,(c,r)=>{
   r(0,0,256,256,lift?'#16334c':d.kind==='door'?'#825523':'#475b6a');
   for(let y=0;y<256;y+=16){r(0,y,256,2,'#27303a');r(0,y+2,256,1,'#93a5ad')}
   for(let j=0;j<16;j++){
    c.save();c.translate(j*25-36,230);c.rotate(-.52);r(0,0,12,40,lift?'#52ffd7':'#ffba26');c.restore();
   }
   r(32,95,192,63,'#161d24');c.textAlign='center';c.fillStyle=lift?'#69ffdb':'#ffd482';c.font='bold 31px Arial';
   c.fillText(lift?'LIFT':d.kind.toUpperCase(),128,135,177);
  });
  panels.set(d.kind,map);
  const panel=mesh(new T.BoxGeometry(b.w,b.h,b.d),new T.MeshBasicMaterial({map}),b.x,b.y,b.z);
  const lamp=new T.MeshBasicMaterial({color:'#ff8e34'});
  if(lift){
   // Mark both entrances with the car's current floor or direction.
   const label=canvas(256,64,()=>{}),ctx=label.image.getContext('2d');
   const indicator=new T.MeshBasicMaterial({map:label});
   let last='';
   movers.push(()=>{
    const floor=d.to===d.amount?(d.amount?'02   ROOF':'01   STREET'):(d.to?'↑   UP':'↓   DOWN');
    if(last===floor)return;
    last=floor;ctx.fillStyle='#0a2234';ctx.fillRect(0,0,256,64);
    ctx.fillStyle=d.to===d.amount?'#74ffe6':'#ffe358';ctx.font='bold 37px Arial';ctx.textAlign='center';
    ctx.fillText(floor,128,46);label.needsUpdate=true;
   });
   const signs=[];
   for(const y of [0,m.H]){
    for(const dir of [-1,1])signs.push([b.x,y+2.48,b.z+dir*(b.d/2+.02),1.31,.33,.076,dir<0?Math.PI:0]);
    const bars=group(lamp,[[0,1],[0,-1],[1,0],[-1,0]].map(([dx,dz])=>
     [b.x+dx*b.w*.5,y+1.08,b.z+dz*b.d*.5,dx?.066:b.w,.15,dz?.066:b.d]));
    movers.push(()=>bars.visible=Math.abs(b.y1-y)>.015);
   }
   group(indicator,signs);
  }
  const light=mesh(new T.BoxGeometry(b.w+.1,.115,b.d+.09),lamp,b.x,lift?.01:2.78,b.z);
  let amount,to;
  movers.push(()=>{
   if(amount===d.amount&&to===d.to)return;
   amount=d.amount;to=d.to;
   panel.position.y=b.y+(lift?.012:0);
   if(lift)light.position.y=b.y-.03;
   lamp.color.setHex(d.to!==d.amount?0xffda64:d.amount?0x42ffe2:0xff7f38)
  });
 }
 for(const t of m.zones){
  const key=t.type+t.dir;
  if(!tiles.has(key))tiles.set(key,[]);
  tiles.get(key).push(t)
 }
 for(const group of tiles.values()){
  const {type,dir}=group[0],belt=type==='belt',lava=type==='lava',ice=type==='ice';
  const texel=canvas(512,512,(c,r)=>{
   let seed=411;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   if(belt){
    r(0,0,512,512,'#1f2a35');
    for(let i=0;i<512;i+=32){r(i,0,2,512,'#566670');r(i+2,0,3,512,'#10191e')}
    c.strokeStyle='#ffc357';c.lineWidth=26;
    for(let i=0;i<4;i++){c.beginPath();c.moveTo(25+i*128,92);c.lineTo(97+i*128,256);c.lineTo(25+i*128,420);c.stroke()}
    r(0,0,512,32,'#ffbc3d');r(0,480,512,32,'#ffbc3d');return
   }
   r(0,0,512,512,lava?'#ff6412':ice?'#89cae4':'#109fba');
   for(let i=0;i<2100;i++){
    const x=rand()*512,y=rand()*512,w=rand()*(lava?36:29),h=rand()*(lava?16:4);
    c.fillStyle=lava?(i%3?'#ffde473d':'#b522162b'):i%2?'#c6fcff36':'#12579129';
    c.beginPath();c.ellipse(x,y,w,h,rand()*.72,0,2*Math.PI);c.fill();
   }
   if(lava)for(let i=0;i<100;i++){
    const x=rand()*512,y=rand()*512,w=rand()*38;
    c.fillStyle=i%2?'#a72412c5':'#432630d6';c.strokeStyle='#ffb91b';c.lineWidth=2;c.beginPath();
    for(let k=0;k<7;k++){const a=k*.898;c.lineTo(x+Math.sin(a)*w*rand(),y+Math.cos(a)*w)}
    c.closePath();c.stroke();c.fill()
   }
   else for(let i=0;i<58;i++){
    const x=rand()*512,y=rand()*512;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+28,y+16);c.lineTo(x+(ice?100:48),y+(ice?34:8));c.lineTo(x+(ice?116:75),y+21);
    c.strokeStyle=ice?'#efffff8a':'#a2fcff88';c.lineWidth=ice?1.8:2.5;c.stroke()
   }
  });
  texel.wrapS=texel.wrapT=T.RepeatWrapping;
  const pos=[],uv=[];
  for(const b of group){
   for(const [u,v] of [[0,1],[1,1],[1,0],[1,0],[0,0],[0,1]]){
    const x=b.x0+u*b.w+v*(b.dx||0),z=b.z0+v*b.d;
    pos.push(x,belt?.036:.018,z);uv.push(belt?u*dir*2:x/(ice?8:3),belt?v:z/(ice?8:3))
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const material=belt||lava?new T.MeshBasicMaterial({map:texel}):new T.MeshPhongMaterial({map:texel,specular:0x98e6ff,shininess:48,normalMap:tex[ice?'snow-nr':'road-nr'],normalScale:new T.Vector2(.19,.19)});
  const tile=mesh(geo,material,0,0,0);tile.receiveShadow=true;
  // Avoid shading hidden ground a second time under water, ice and lava.
  tile.renderOrder=1;
  if(!ice)movers.push(t=>{texel.offset.x=-t*(belt?.5:lava?.034:.022);if(!belt)texel.offset.y=t*.037});
 }
 m.animate=t=>{for(const update of movers)update(t)};m.animate(0)
}

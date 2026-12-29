// Breachline V2. Render geometry only. The simulation owns the unmodified arena boxes.
export async function createVisuals(T,renderer,coarse){
 const PI=Math.PI,V=T.Vector3,white='#ffffff',iron='#535f6b',rubber='#293038',bronze='#dc8950';
 const scans=['wall','cement','cedar','steel','snow','paving','road','stone'];
 const tex={},loader=new T.TextureLoader();
 await Promise.all([...scans,...scans.map(k=>k+'-nr'),'city','cloud','alps'].map(async k=>{
  const map=await loader.loadAsync(new URL('./assets/'+k+'.webp',import.meta.url).href);
  if(!k.endsWith('-nr'))map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  if(scans.includes(k))map.anisotropy=Math.min(coarse?2:4,renderer.capabilities.getMaxAnisotropy());
  tex[k]=map;
 }));
 function canvas(w,h,draw){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  const c=el.getContext('2d');
  draw(c,(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)});
  const t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;return t;
 }
 const glow=canvas(96,96,(c,r)=>{
  const g=c.createRadialGradient(48,48,0,48,48,47);
  for(const [p,a] of [[0,1],[.16,.44],[.45,.12],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')');
  r(0,0,96,96,g);
 });
 // Small shared atlases keep lettering sharp without repeating logos on every face.
 const graphics=canvas(2048,2048,(c,r)=>{
  for(const [i,text] of ['01','02','A','B','RELAY','07','E','W','RAMEN','SODA','SUSHI','MARKET','↑','CAUTION','NORTH','冷茶'].entries()){
   c.save();c.translate(i%4*512+256,Math.floor(i/4)*512+256);
   const lit=i>=8&&i<=11||i===15;
   const ink=['#ff4765','#39e4ff','#ff9841','#ff68c1'][i%4];
   r(-256,-256,512,512,lit?'#130f1d':i<4?'#2e404b':i===13?'#d09230':'#244256');
   if(lit){
    c.strokeStyle=ink;c.lineWidth=9;c.shadowColor=ink;c.shadowBlur=28;
    c.beginPath();c.roundRect(-224,-224,448,448,24);c.stroke();c.stroke();
    c.beginPath();c.arc(0,-44,117,0,2*PI);c.stroke();
    c.strokeStyle='#fff5ce';c.lineWidth=10;c.lineCap='round';
    if(i===8){
     c.beginPath();c.arc(0,-45,75,0,PI);c.closePath();c.stroke();
     for(const x of [-35,0,35]){c.beginPath();c.moveTo(x,-70);c.bezierCurveTo(x+24,-95,x-22,-102,x,-129);c.stroke()}
    }else if(i===9||i===15){
     c.beginPath();c.moveTo(-50,-85);c.lineTo(-35,30);c.lineTo(35,30);c.lineTo(50,-85);c.closePath();c.moveTo(0,-85);c.lineTo(23,-130);c.lineTo(58,-130);c.stroke();
    }else{
     c.beginPath();c.ellipse(-10,-44,61,35,-.18,0,2*PI);c.moveTo(50,-44);c.lineTo(79,-80);c.lineTo(84,-22);c.closePath();c.stroke();
    }
   }
   c.textAlign='center';c.textBaseline='middle';c.font='bold '+(lit?78:text.length>2?84:238)+'px Arial,sans-serif';
   c.fillStyle=i===13?'#151c1e':'#fff4d9';c.fillText(text,0,lit?144:-20,410);
   if(!lit){
    r(-188,128,376,6,'#ffab5d');c.font='bold 31px monospace';c.fillText(i<4?'TRAINING  /  AREA':i===13?'KEEP CLEAR':'STATION  //  07',0,174);
   }
   c.restore();
  }
 });
 // Keep the original decoded sources so changes never compound downsampling.
 const sources=new Map(Object.values(tex).map(t=>[t,t.image]));
 sources.set(graphics,graphics.image);
 const built=[],albedo=new Set(scans.map(k=>tex[k]));
 let textureQuality;
 function configure(settings){
  if(textureQuality!==settings.texture){
   textureQuality=settings.texture;
   const factor={Low:4,Medium:2,High:1,Ultra:1}[textureQuality];
   for(const [map,source] of sources){
    const aniso=albedo.has(map)?
     Math.min(renderer.capabilities.getMaxAnisotropy(),{Low:1,Medium:2,High:coarse?2:4,Ultra:8}[textureQuality]):1;
    if(factor===1&&map.image===source&&map.anisotropy===aniso)continue;
    map.dispose();
    if(factor===1)map.image=source;
    else{
     const el=document.createElement('canvas');
     el.width=source.width/factor;el.height=source.height/factor;
     el.getContext('2d').drawImage(source,0,0,el.width,el.height);
     map.image=el;
    }
    map.anisotropy=aniso;map.needsUpdate=true;
   }
  }
  for(const m of built)m.configure(settings);
 }
 function build(m){
  const id=m.id,cold=id===2,night=id===3,court=id===1;
  let seed=90215+id;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const scene=new T.Scene(),sky=tex[cold?'alps':night?'city':'cloud'];
  const dome=new T.SphereGeometry(112,48,24);
  if(night||cold){
   const uv=dome.attributes.uv;
   for(let i=0;i<uv.count;i++){
    // Crop out the foreground of the panorama. Repeat a mirrored skyline around the arena.
    const u=uv.getX(i),v=uv.getY(i);
    uv.setXY(i,night?.332+Math.abs((u*4)%2-1)*.426:.42+Math.abs((u*2)%2-1)*.56,
     Math.min(.992,Math.max(.51,.51+(v-.5)*(night?.74:.65))));
   }
  }
  const skyMesh=new T.Mesh(dome,new T.MeshBasicMaterial({map:sky,side:T.BackSide,fog:false,color:night?0x889aca:0xffffff,depthWrite:false}));
  // Let the depth buffer reject hidden sky pixels after the opaque geometry.
  skyMesh.renderOrder=5;scene.add(skyMesh);
  scene.fog=new T.FogExp2([0xa5b6c1,0xe4d7c8,0xc6ddec,0x433556][id],[.014,.012,.008,.014][id]);
  const sun=new T.DirectionalLight([0xffeed8,0xffe7c5,0xfff7ed,0x8cb5ff][id],[4.3,3.65,2.8,1.8][id]);
  sun.position.set(...[[12,32,17],[-26,30,19],[-30,35,16],[10,30,12]][id]);
  const span=[22,30,41,26][id];
  Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.15,far:110});
  sun.castShadow=true;sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;
  sun.shadow.bias=-.00017;sun.shadow.normalBias=.024;
  const hemi=new T.HemisphereLight([0xc9e1ff,0xc8dfff,0xbdd9ff,0x99bfff][id],[0xb5a78f,0xd9b99b,0xd3e0eb,0xff859c][id],[1.62,1.77,1.84,1.36][id]);
  const bounce=new T.DirectionalLight(night?0xff678a:0xb4dfff,night?1.24:.48);
  bounce.position.set(-5,4,-9);scene.add(sun,hemi,bounce);
  const batches=new Map(),unit=new T.BoxGeometry(),color=new T.Color();
  let near=false;
  const UV=[[0,0],[1,0],[1,1],[0,1]];
  // Triangles are indexed within each face, then batched by texture and detail range.
  function batch(key){
   const name=(near?'detail/':'')+key;
   if(!batches.has(name))batches.set(name,{key,near,p:[],n:[],u:[],c:[],idx:[]});
   return batches.get(name);
  }
  function poly(key,points,col,uv=UV,ns=null){
   const g=batch(key),start=g.p.length/3;
   const a=points[0],b=points[1],c=points[2];
   const norm=new V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(new V(c[0]-a[0],c[1]-a[1],c[2]-a[2])).normalize();
   color.set(col);
   for(let i=0;i<points.length;i++){
    const p=points[i],k=ns?ns[i]:norm;
    g.p.push(...p);g.n.push(k.x,k.y,k.z);g.u.push(...uv[i]);
    const ao=Math.abs(k.y)<.6?Math.min(1,.52+.39*Math.max(0,p[1])):1;
    const light=key==='steel'?2.55:key==='cedar'?1.27:1;
    g.c.push(color.r*light*ao,color.g*light*ao*(key==='cedar'?2.6:1),color.b*light*ao*(key==='cedar'?12:1));
   }
   g.idx.push(start,start+1,start+2);
   if(points.length===4)g.idx.push(start,start+2,start+3);
  }
  const tiling={wall:3.5,cement:3,stone:3.6,cedar:1.65,steel:2.1,snow:3.8,road:3.5,paving:2.8};
  function quad(key,col,a,b,c,d){
   const scale=tiling[key]||1,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/scale;
   const w=dist(a,b),h=dist(a,d);
   poly(key,[a,b,c,d],col,[[0,0],[w,0],[w,h],[0,h]]);
  }
  // Swept bevelled cross-sections. The outer dimensions stay on the collision bounds.
  function block(key,col,x,y,z,w,h,d,r=0){
   const a=w/2,b=d/2,l=y-h/2,u=y+h/2;
   r=Math.min(r,a*.8,b*.8,h*.28);
   if(!r){
    const {position,normal,uv}=unit.attributes,g=batch(key),n=g.p.length/3;
    color.set(col);
    const scale=tiling[key]||1,light=key==='steel'?2.55:key==='cedar'?1.27:1;
    for(let i=0;i<24;i++){
     const nx=normal.getX(i),ny=normal.getY(i),py=y+position.getY(i)*h;
     g.p.push(x+position.getX(i)*w,py,z+position.getZ(i)*d);
     g.n.push(nx,ny,normal.getZ(i));
     const ao=light*(ny?1:Math.min(1,.54+.37*Math.max(0,py)));
     g.c.push(color.r*ao,color.g*ao*(key==='cedar'?2.6:1),color.b*ao*(key==='cedar'?12:1));
     g.u.push(uv.getX(i)*(nx?d:w)/scale,uv.getY(i)*(ny?d:h)/scale);
    }
    for(const i of unit.index.array)g.idx.push(n+i);
    return;
   }
   const ring=(y,t)=>[[-a+r,b-t],[a-r,b-t],[a-t,b-r],[a-t,-b+r],[a-r,-b+t],[-a+r,-b+t],[-a+t,-b+r],[-a+t,b-r]].map(([dx,dz])=>[x+dx,y,z+dz]);
   const layers=[ring(l,r*.65),ring(l+r,0),ring(u-r,0),ring(u,r*.65)];
   for(let i=0;i<8;i++){
    const j=(i+1)%8;
    for(let k=0;k<3;k++){
     const p=layers[k],q=layers[k+1];quad(key,col,p[i],p[j],q[j],q[i]);
    }
   }
   for(const [p,flip] of [[layers[0],true],[layers[3],false]]){
    const indices=flip?[7,6,5,4,3,2,1,0]:[0,1,2,3,4,5,6,7];
    for(let i=1;i<7;i++){
     const tri=[p[indices[0]],p[indices[i]],p[indices[i+1]]];
     poly(key,tri,col,tri.map(([x,y,z])=>[x/(tiling[key]||1),-z/(tiling[key]||1)]));
    }
   }
  }
  function pipe(a,b,r,col,key='trim',n=7,r2=r){
   const s=new V(...a),e=new V(...b),axis=e.clone().sub(s).normalize();
   const side=new V(Math.abs(axis.y)>.97?1:0,Math.abs(axis.y)>.97?0:1,0).cross(axis).normalize(),up=axis.clone().cross(side);
   const at=i=>side.clone().multiplyScalar(Math.cos(i*2*PI/n)).addScaledVector(up,Math.sin(i*2*PI/n));
   for(let i=0;i<n;i++){
    const u=at(i),v=at(i+1);
    poly(key,[s.clone().addScaledVector(u,r).toArray(),s.clone().addScaledVector(v,r).toArray(),e.clone().addScaledVector(v,r2).toArray(),e.clone().addScaledVector(u,r2).toArray()],col,UV,[u,v,v,u]);
   }
  }
  // A facade has its own horizontal axis. Recesses, frames and signage use local metres.
  function faces(b,visit){
   for(const [nx,nz] of [[0,1],[0,-1],[1,0],[-1,0]]){
    const length=nx?b.d:b.w;
    const at=(u,y,v=0)=>[b.x+nx*(b.w/2+v)+nz*u,b.y0+y,b.z+nz*(b.d/2+v)-nx*u];
    const slab=(key,col,u,y,w,h,depth=.035,v=0)=>{
     // Flat wall strips only need the front surface. Keep deep pieces volumetric.
     if(depth<=.085){
      const t=depth/2+v;
      quad(key,col,at(u-w/2,y-h/2,t),at(u+w/2,y-h/2,t),at(u+w/2,y+h/2,t),at(u-w/2,y+h/2,t));
     }else block(key,col,...at(u,y,v),nx?depth:w,h,nx?w:depth);
    };
    const line=(u,y,s,t,v,r,col,key)=>pipe(at(u,y,v),at(s,t,v),r,col,key,5);
    const panel=(key,col,u,y,w,h,v=.016,rect=UV)=>poly(key,[at(u-w/2,y-h/2,v),at(u+w/2,y-h/2,v),at(u+w/2,y+h/2,v),at(u-w/2,y+h/2,v)],col,rect);
    const sign=(i,u,y,w,h,v=.03)=>panel('sign',white,u,y,w,h,v,UV.map(([a,b])=>[(i%4+.005+a*.99)/4,1-(Math.floor(i/4)+.995-b*.99)/4]));
    visit({at,slab,line,panel,sign,w:length,h:b.h,nx,nz});
   }
  }


  const metal=(col,...args)=>block('trim',col,...args);
  function freight(b){
   const {x,y,z,w,h,d,type}=b;
   const pod=type==='rescue',cargo=type==='cargo',wood=court||type==='crate',fan=type==='fan';
   const paint=pod?'#f18a38':cargo?'#416178':wood?'#cda575':fan?'#7d92a0':'#657167';
   block(wood?'cedar':'steel',paint,x,y,z,w-.052,h,d-.052,cargo?.014:.065);
   faces(b,({w,h,nx,slab,panel,sign,line,at})=>{
    if(w<.3)return;
    for(const s of [-1,1]){
     slab('trim',rubber,0,h/2+s*(h/2-.067),w,.11,.079,-.008);
     slab('trim',wood?'#76634a':iron,s*(w/2-.062),h/2,.115,h,.09,-.01);
    }
    if(cargo){
     if(nx){
      for(let u=-w/2+.22;u<w/2-.15;u+=.31){
       const path=[[-.096,-.025],[-.066,.01],[.066,.01],[.096,-.025]];
       for(let j=0;j<3;j++){
        const edge=(i,y)=>at(u+path[i][0],y,path[i][1]);
        quad('steel',paint,edge(j,.16),edge(j+1,.16),edge(j+1,h-.16),edge(j,h-.16));
       }
      }
     }else{
      slab('trim',rubber,0,h/2,.05,h);
      for(const u of [-1,-.27,.27,1]){
       line(u,.1,u,h-.1,.015,.031,'#abb3b5');
       for(const y of [.31,1.45,h-.31])slab('trim',iron,u,y,.12,.1,.093);
      }
      sign(13,.67,1.88,.51,.27,.025);
     }
    }else if(fan){
     const n=Math.max(1,Math.round(w/1.36));
     for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5),s=Math.min(w/n-.18,h-.3);
      panel('vent',white,u,h/2,s,s,.008);
      slab('trim','#445265',u,.14,w/n-.24,.06,.05);
     }
    }else{
     for(const s of [-1,1]){
      const u=s*w*.31;
      slab('trim',wood?'#91704e':rubber,u,h/2,.15,h-.11,.06);
      slab('trim','#b2a990',u,h*.72,.112,.184,.085);
      slab('trim',rubber,u,h*.73,.059,.095,.1);
      if(wood){
       const a=u+s*.055,c=-s*.036;
       quad('cedar','#a88c68',at(a,.14,.017),at(a-s*.12,.14,.017),at(c-s*.12,h-.14,.017),at(c,h-.14,.017));
      }
     }
     if(wood){
     for(const s of [-1,1]){
      slab('cedar','#896147',0,h/2+s*(h/2-.119),w-.12,.129,.06,.007);
      slab('trim','#454845',s*(w/2-.123),.18,.195,.16,.044,.031);
      panel('trim','#9b9785',s*(w/2-.124),.178,.046,.044,.058);
     }
    }
    if(!wood){
      slab('trim',rubber,0,h*.81,w,.038,.056);
      slab('trim',pod?'#eceee5':'#929891',0,h*.87,w,.055,.06);
      slab('trim',rubber,0,h*.65,.39,.14,.06);
      slab('trim','#adb2b0',0,h*.66,.305,.046,.081);
      for(let i=0;i<5;i++)slab('trim',pod?'#ac4a25':'#44524b',(i-2)*w*.078,h*.32,.045,h*.28,.04,-.01);
     }
     if(w>1.57)sign(pod?4:13,w*.415,h*.54,Math.min(.35,w*.1),.215,.008);
     if(!wood){
      for(const s of [-1,1]){
       panel('trim','#ccd0c6',w*.308*s,h*.62,.098,.028,.051);
       panel('trim',rubber,w*.314*s,h*.18,.104,.091,.047);
      }
     }
    }
   });
   if(!cargo)for(const s of [-1,1])metal(wood?'#72573d':rubber,x+w*.31*s,b.y1-.023,z,.138,.06,d);
   if(pod)block('snow','#e5f5ff',x,b.y1-.008,z,w-.08,.055,d-.09,.024);
  }
  function warehouse(b){
   const {type,x,y,z,w,h,d}=b;
   if(type==='beam'||type==='steel'){
    const along=w>h&&w>d;
    if(h>w&&h>d){
     metal(iron,x,y,z,w*.23,h,d);
     for(const s of [-1,1])metal(iron,x,y,z+s*d*.42,w,h,d*.16);
    }else{
     metal(iron,x,y,z,along?w:w*.21,h,along?d*.21:d);
     for(const s of [-1,1])metal('#3e4a55',x,y+s*h*.42,z,w,h*.16,d);
    }
   }else if(type==='lamp'){
    metal(iron,x,y+.035,z,w,.1,.35);
    block('light','#ffedd1',x,y-.035,z,w-.12,.04,.28);
    halo([x,y-.14,z],3.8,'#ffeac8',.27);
   }else if(type==='window'){
    block('clerestory',white,x,y,z,w,h,d);
    faces(b,({w,slab,nx,nz})=>{
     if(w<1||nx*x+nz*z>0)return;
     for(let u=-w/2;u<=w/2;u+=1.08)slab('trim',iron,u,h/2,.056,h,.085);
     for(const y of [.06,h*.47,h-.06])slab('trim',iron,0,y,w,.064,.09);
    });
   }else if(type==='pillar'){
    block('wall','#d1d7d7',x,y,z,w,h,d,.065);
    for(const [y,height,col] of [[.31,.62,iron],[1.72,.63,'#e89139'],[2.14,.073,'#f0c573'],[5.57,.34,iron]]){
     block('steel',col,x,y,z,w+.012,height,d+.012,.056);
    }
    for(const s of [-1,1])for(const q of [-1,1])metal('#646d70',x+s*.742,y,z+q*.742,.09,h,.09);
   }else if(type==='roof')block('steel','#77818a',x,y,z,w,h,d);
   else if(type==='shutter'){
    block('steel','#6c8089',x,y,z,w,h,d);
    for(let j=0;j<21;j++)metal(iron,x,.14+j*.21,z,w,.026,d+.027);
   }else if(type==='wall')block('wall','#c3cbd0',x,y,z,w,h,d);
   else{
    block('wall','#a6b0b0',x,y,z,w,h,d);
    faces(b,({w,nx,nz,sign,slab})=>{
     if(w<1||nx*x+nz*z>0)return;
     slab('steel','#b06433',0,.84,w,1.68);
     sign(type.startsWith('sector')?Number(type.at(-1))-1:type==='signA'?2:3,0,h*.6,2.85,2.74);
    });
   }
  }


  function arch(x,y,z,inner,r,depth,stone,n=15){
   const at=(s,rad,d)=>[x+Math.cos(s)*rad,y+Math.sin(s)*rad,z+d];
   for(let i=0;i<n;i++){
    const a=(i+.009)*PI/n,t=(i+.991)*PI/n,d=depth/2+(i===(n-1)/2?.034:0);
    for(const s of [-d,d])quad('stone',stone,at(a,inner,s),at(a,r,s),at(t,r,s),at(t,inner,s));
    for(const q of [inner,r])quad('stone',stone,at(a,q,-d),at(a,q,d),at(t,q,d),at(t,q,-d));
   }
  }
  function masonry(b){
   const {type,x,y,z,w,h,d,y0}=b;
   if(h===.24)return;
   if(type==='banner'){
    block('stone','#b39b70',x,y,z,w,h,d,.032);
    faces(b,({w,h,panel,slab})=>{
     if(w<1)return;
     panel('banner',white,0,h/2,w*.68,h*.96,.024);
     slab('trim','#684d38',0,h-.055,w*.84,.1,.1);
    });
   }else if(type==='gate'){
    if(y0>0){
     block('stone','#d2ba98',x,y,z,w,h,d);
     arch(x,2.33,z,1.39,1.92,d+.12,'#fff3dd');
     for(const s of [-1,1]){
      metal('#99775c',x+s*1.64,2.34,z,.69,.144,d+.21);
      block('stone','#e6d3b5',x+s*1.64,1.14,z,.47,2.28,d+.09,.055);
     }
    }else{
     block('cedar','#764f36',x,y,z,w,h,d);
     for(const i of [-1,1])for(const y of [.54,2.7,4.39])metal('#3b312a',x+i*w/4,y,z,w/2-.08,.14,d+.07);
     arch(x,1.78,z,3.12,3.62,d+.14,'#ebcb9c',23);
    }
   }else{
    block(type==='cap'?'wall':'stone',type==='cap'?'#dbbca4':'#fff5dc',x,y,z,w,h,d,w<9?.038:0);
    if(h>2.4){
     for(const [a,dh] of [[.24,.43],[h-.15,.26]])
      block('wall','#d7bfa6',x,y0+a,z,w+.04,dh,d+.04,.045);
    }
    if(h===9){
     for(const a of [-1,0,1]){
      const px=x+a*1.45;
      block('cedar','#47332c',px,7.34,z,.82,1.64,d+.06);
      arch(px,8.05,z,.41,.62,d+.12,'#ebc898',9);
     }
    }
   }
  }
  function facility(b){
   const {type,x,y,z,w,h,d}=b;
   if(type==='snow'){
    block('snow',white,x,y,z,w,h,d,.085);
    faces(b,({at,w})=>{
     if(w>19)return;
     for(let i=0;i<w*1.5;i++){
      const u=(rand()-.5)*(w-.2);
      poly('trim',[at(u+.043,h*.54),at(u-.043,h*.54),at(u,-(rand()**2)*.34-.025)],'#daefff');
     }
    });
    return;
   }
   const bridge=type==='glass',base=type==='barrier',bay=type.startsWith('bay');
   block('steel',base?'#7c929f':bay?'#e26f31':'#d3dce0',x,y,z,w-.075,h,d-.075,.094);
   const low=bridge?.36:h*.46,high=bridge?h-.4:h*.82;
   faces(b,({w,h,nx,nz,panel,slab,sign,line})=>{
    if(w<.8||base&&nx*x+nz*z>0)return;
    const count=Math.max(2,Math.round(w/(base?2.55:1.52))),step=w/count;
    for(const side of [-1,1])slab('trim',iron,side*(w/2-.09),h*.5,.148,h,.137,-.05);
    slab('steel',iron,0,.238,w,.476,.11,-.047);
    if(bay){sign(type==='bayEast'?6:7,0,1.43,1.9,1.91,.015);return}
    for(let j=0;j<count;j++){
     const u=(j+.5)*step-w/2;
     if(j>0)slab('trim',base?iron:'#768695',u-step/2,h*.5,base?.11:.028,h,.072,-.022);
     if(base){line(u-step*.4,.55,u+step*.4,h-.45,0,.079,iron);continue}
     const door=!bridge&&j===Math.floor(count/2)&&count>=3;
     if(door){
      slab('trim',rubber,u,1.26,step-.17,2.52,.048);
      slab('steel','#69747e',u,1.18,step-.32,2.35,.056);
      panel('glass','#afc6db',u,1.75,step-.55,.38,.04);
      slab('light','#fff2bb',u,2.42,step-.33,.057,.075);
      slab('trim',bronze,u-.27,1.03,.28,.055,.089);
     }else{
      slab('trim','#283545',u,(low+high)/2,step-.076,high-low,.063,-.009);
      panel('glass','#b8dbf6',u,(low+high)/2,step-.19,high-low-.16,.028);
      slab('trim',iron,u,high-.27,step-.11,.05,.079);
      slab('light','#fff1ba',u,high-.145,step*.72,.031,.065);
      if(!bridge&&j===0&&step>1.1)sign(b.x<0?7:b.x>0?6:5,u,low*.62,.64,.5,.019);
      if(!bridge&&j===count-1&&w>2.8){
       slab('trim',iron,u,.87,.71,.51,.08);
       near=true;
       for(let q=0;q<6;q++)slab('trim','#9babaf',u,.68+q*.074,.62,.022,.052,.024);
       near=false;
      }
     }
    }
    slab('steel',base?'#acb7c3':'#df662e',0,h-.217,w,.24,.078,-.016);
    if(!base)slab('trim',iron,0,low-.015,w,.079,.093,-.012);
   });
  }
  function market(b){
   const {x,y,z,w,h,d,type}=b;
   const lit=type==='pink'||type==='aqua',store=type==='slats'&&h>3;
   const ad=['ramen','drink','sushi'].indexOf(type);
   if(lit){
    metal(rubber,x,y,z,w,h,d);
    block('light',type==='pink'?'#ff317b':'#38f4fc',x,y,z,w+.01,h*.44,d+.01);
   }else if(ad>=0){
    block('steel',iron,x,y,z,w,h,d,.075);
    faces(b,({w,h,sign,at})=>{
     const s=Math.min(w-.14,h-.14);
     sign(8+ad,0,h/2,s,s);
     halo(at(0,h*.65,.13),s*1.8,ad===1?'#29eaff':'#ff3759',.24);
    });
   }else if(store){
    block('cedar','#81505c',x,y,z,w-.07,h,d-.07,.055);
    faces(b,({w,h,at,nx,nz,slab,panel})=>{
     if(w<1.5||Math.abs(z)>18&&nz*z>0)return;
     const top=Math.min(h-.13,3.12);
     const kitchen=nx?'#faa977':nz===1?'#ffd5a6':'#ffc485';
     panel('kitchen',kitchen,0,1.68,w-.27,1.82,-.022);
     const divisions=Math.max(2,Math.round(w/1.28));
     for(let j=1;j<divisions;j++){
      const pos=w*(j/divisions-.5);
      slab('trim','#301d22',pos,1.65,.077,1.68,.1);
      slab('trim','#1a1c25',pos,2.22,.25,.255,.07,.02);
      const light=nx?'#ffd384':'#fc6758';
      slab('light',light,pos,2.23,.21,.189,.05,.04);
     }
     slab('cedar','#9b7055',0,.92,w,.105,.144);
     slab('light','#ffb665',0,2.48,w-.3,.055,.084);
     slab('cedar','#4b3531',0,1.91,w-.3,.054,.056);
     for(const s of [-1,1])slab('trim','#3c2734',s*(w/2-.11),h*.5,.188,h,.128);
     const eave=w>2.5?.29:.13;
     quad('steel','#434e68',at(-w/2,top-.24,eave),at(w/2,top-.24,eave),at(w/2,top,0),at(-w/2,top,0));
     const count=Math.ceil(w/.45);
     for(let j=0;j<count;j++){
      const u=w*(j/count-.5),v=u+w/count-.012;
      const cloth=nx?'#386878':j%3?'#c64e3f':'#9b3b3c';
      const p=(a,t)=>at(a,top-.21-t,eave*.63+.016*Math.sin(a*7));
      poly('curtain',[p(u,.39),p(v,.39+rand()*.06),p(v,0),p(u,0)],cloth);
     }
     slab('trim',rubber,0,top-.19,w,.07,.113,eave);
     slab('light',nx?'#57e3ff':'#ff5c72',0,top-.245,w,.034,.069,eave);
    });
   }else{
    block(type==='counter'?'cedar':'steel',type==='counter'?'#af6646':'#47506c',x,y,z,w,h,d,.04);
    if(type==='counter'){
     metal('#182130',x,b.y1-.066,z,w,.132,d);
     block('light','#ffab5c',x,b.y1-.18,z,w+.012,.032,d+.012);
    }
   }
  }


  const flares=[];
  function halo(pos,size,col,strength){flares.push({pos,col,strength:strength*Math.min(1,size/2.8)})}
  function gantries(){
   for(let z=-12;z<=12;z+=4){
    metal('#303b44',0,7.52,z,25.8,.18,.185);
    for(let i=-12;i<13;i++)pipe([i,7.52+(i&1),z],[i+1,8.52-(i&1),z],.087,'#3e4951','trim',4);
    for(const x of [-8,0,8]){
     for(const a of [-1,1])pipe([x+a*1.53,7.52,z],[x+a*1.53,6.98,z],.027,rubber);
     metal('#303a43',x,6.95,z,3.4,.16,.42);
     block('light','#e5f9ff',x,6.845,z,3.22,.069,.342);
     halo([x,6.79,z],3,'#d5eaff',.26);
    }
   }
   for(const s of [-1,1]){
    for(const y of [4.78,5.07])pipe([12.68*s,y,-14.76],[12.68*s,y,14.76],.105,y<5?'#a13d1d':iron);
    for(const x of [4,10.45]){
     pipe([x*s,7.29,-15],[x*s,7.29,15],.095,'#bd5123');
     for(let z=-12;z<=12;z+=4)metal('#455363',x*s,7.394,z,.257,.35,.095);
    }
    metal(iron,12.87*s,7.5,0,.261,.272,30);
    for(let z=-13;z<=13;z+=2)metal('#374049',s*12.65,4.93,z,.31,.67,.077);
   }
  }
  function arcade(){
   // Layered roofline made of stucco, terra cotta hip roofs, shutters and towers.
   for(const s of [-1,1]){
    for(let i=-4;i<=4;i++){
     const x=i*6.4,z=s*(29+rand()*4),h=8+rand()*5;
     block('wall',i%3?'#ffd8b0':'#c7906d',x,h/2,z,6.29,h,5.4);
     for(let k=-1;k<=1;k++)block('cedar','#423627',x+k*1.64,h-1.72,z-s*2.7,.87,1.82,.19);
     for(const a of [-1,1]){
      quad('cedar','#c76e46',[x-3.34,h,z+a*3],[x+3.34,h,z+a*3],[x+1.9,h+1.6,z],[x-1.9,h+1.6,z]);
      poly('cedar',[[x+a*3.34,h,z-3],[x+a*3.34,h,z+3],[x+a*1.9,h+1.6,z]],'#cb784d');
     }
     if(i%3===0){
      block('stone','#f8d6ab',x,h+.85,z,2.98,3.3,3);
      pipe([x,h+2.49,z],[x,h+4.76,z],2.55,'#ba6945','trim',8,.034);
      metal('#4d4139',x,h+1.55,z,1.04,1.41,3.01);
     }
    }
    for(const a of [-1,1]){
     for(let j=0;j<26;j++){
      const x=a*(5.71+rand()*6.45),z=s*12.93,h=.28+rand()*1.22;
      poly('ivy',[[x-.4,5.29-h,z],[x+.4,5.29-h,z],[x+.4,5.29,z],[x-.4,5.29,z]],white);
     }
    }
    for(let j=-6;j<=6;j++){
     for(const [x,z] of [[s*(19+rand()*4),j*3.8],[j*3.3,s*(25+rand()*3)]]){
      const y=4.3+rand()*3,h=5+rand()*7;
      for(const a of [0,PI/2]){
       const p=(u,v)=>[x+u*Math.cos(a),v,z+u*Math.sin(a)];
       poly('tree',[p(-1.6,y),p(1.6,y),p(1.6,y+h),p(-1.6,y+h)],white);
      }
     }
    }
   }
  }
  function ridge(){
   for(const s of [-1,1]){
    const x=s*27,z=-s*8;
    pipe([x,0,z],[x,9,z],3.6,iron,'trim',10,2.4);
    pipe([x,8,z],[x,9,z],3.2,bronze,'trim',10,3.2);
    for(let j=-1;j<6;j++){
     const radius=k=>4*Math.sqrt(1-(k/6)**2);
     pipe([x,10+j*.66,z],[x,10+(j+1)*.66,z],radius(j),'#dfefff','trim',16,radius(j+1));
    }
    for(const a of [-1,1]){
     for(let j=0;j<10;j++)pipe([a*12,j*1.58,s*33],[a*12,(j+1)*1.58,s*33],.15,j%2?white:'#df4a27');
     for(let j=0;j<4;j++)metal(iron,a*12,10+j*1.45,s*33,2.16,.11,.14);
    }
   }
   const flakes=[];
   for(let i=0;i<1050;i++)flakes.push((rand()-.5)*46,rand()*16,(rand()-.5)*60);
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(flakes,3));
   m.flurries=new T.Points(geo,new T.PointsMaterial({size:.045,transparent:true,opacity:.74,depthWrite:false}));
   m.flurries.frustumCulled=false;scene.add(m.flurries);
  }
  function streets(){
   for(const s of [-1,1])for(const a of [-1,1]){
    const at=t=>[s*(1.6+15*t),7.4-1.58*Math.sin(t*PI),a*(.7+9.5*t)];
    for(let j=0;j<16;j++){
     const p=at(j/16);pipe(p,at((j+1)/16),.026,rubber,'trim',4);
     if(j%2===0)continue;
     const [x,y,z]=p,lit=j%3?'#ff7442':'#ffde8b';
     for(const [dy,r,t] of [[0,.099,.209],[.14,.209,.237],[.28,.237,.211],[.42,.211,.098]]){
      for(let i=0;i<10;i++){
       const at=(j,l,q)=>[x+Math.cos(j*PI/5)*q,y-dy-l,z+Math.sin(j*PI/5)*q];
       const v=1-dy/.56;
       poly('paper',[at(i,0,r),at(i+1,0,r),at(i+1,.14,t),at(i,.14,t)],lit,[[0,v],[1,v],[1,v-.25],[0,v-.25]]);
      }
     }
     metal(rubber,x,y-.58,z,.18,.06,.18);
     halo([x,y-.28,z],2.1,lit,.55);
    }
    for(let i=0;i<6;i++){
     const h=9+rand()*10,w=4+rand()*5,x=s*(22+rand()*4),z=a*i*6.9;
     block('facade',i%2?'#9eb4d7':'#eda5b1',x,h/2,z,w,h,6.9);
     metal('#172336',x,h+.54,z,w*.44,1.2,3.3);
     block('light',i%2?'#25d9fc':'#fc437d',x,h-.12,z,w+.025,.076,6.98);
    }
   }
  }
  for(const b of m.boxes){
   if(b.type==='floor')continue;
   if(['crate','box','rescue','cargo','fan'].includes(b.type))freight(b);
   else [warehouse,masonry,facility,market][id](b);
  }
  [gantries,arcade,ridge,streets][id]();


  function foliage(tree){
   return canvas(256,512,(c,r)=>{
    const leaves=['#253626','#254332','#395836','#587640','#86a04b','#b7b95d'];
    if(tree){
     r(121,125,14,400,'#453925');
     for(let j=0;j<12000;j++){
      const y=rand()*456,t=y/456,x=(rand()-.5)*(48+167*t**.54)*Math.sin(PI*t)**.28;
      const shade=Math.min(5,Math.floor(rand()*3.1+1.15-x/89-y/630));
      c.fillStyle=leaves[Math.max(0,shade)];
      c.beginPath();c.ellipse(x+128,y+13,1+rand()*5,2+rand()*9,x*.008,0,PI*2);c.fill();
     }
    }else for(let k=0;k<14;k++){
     const x=rand()*248,h=28+rand()*432;
     for(let y=0;y<h;y+=8){
      const p=x+16*Math.sin(y/52);
      r(p,y,2,11,'#473924');
      c.fillStyle=leaves[1+Math.floor(rand()*5)];c.beginPath();c.ellipse(p+rand()*22-11,y,12+rand()*8,17+rand()*6,rand()*PI,0,PI*2);c.fill();
     }
    }
   });
  }
  function detail(key){
   if(key==='ivy'||key==='tree')return foliage(key==='tree');
   if(key==='sign')return graphics;
   return canvas(512,512,(c,r)=>{
    if(key==='vent'){
     r(0,0,512,512,'#182230');
     c.translate(256,256);
     for(let j=0;j<9;j++){
      c.rotate(PI*2/9);c.fillStyle='#415464';c.beginPath();c.ellipse(0,125,52,104,.4,0,2*PI);c.fill();
     }
     c.strokeStyle='#79828d';c.lineWidth=4;
     for(let i=26;i<256;i+=14){c.beginPath();c.arc(0,0,i,0,PI*2);c.stroke()}
     for(let j=0;j<9;j++){c.rotate(PI/9);r(-2,-250,5,500,'#171b27')}
    }else if(key==='banner'||key==='curtain'){
     const silk=key==='banner';
     r(0,0,512,512,silk?'#1c5555':'#e9d8be');
     for(let x=0;x<512;x++){
      r(x,0,1,512,'rgba(10,5,16,'+(.19+.115*Math.sin(x*.065)+.066*Math.sin(x*.117)+rand()*.08)+')');
     }
     for(const y of [26,471])r(0,y,512,8,'#edc585');
     c.translate(256,256);
     if(silk){
      c.rotate(PI/4);
      for(const size of [248,211,108]){
       c.strokeStyle='#e9c37a';c.lineWidth=size===211?7:15;c.strokeRect(-size/2,-size/2,size,size);
      }
      c.rotate(-PI/4);
      for(let j=0;j<4;j++){
       c.rotate(PI/2);c.fillStyle='#dfc592';c.beginPath();c.moveTo(0,-124);c.lineTo(30,-22);c.lineTo(0,0);c.lineTo(-30,-22);c.fill();
      }
     }else{
      c.fillStyle='#ffeccb';c.beginPath();c.arc(0,0,68,0,2*PI);c.fill();
     }
    }else if(key==='kitchen'){
     const g=c.createLinearGradient(0,0,0,512);
     g.addColorStop(0,'#77413e');g.addColorStop(.29,'#ffe5a0');g.addColorStop(.7,'#bd7343');g.addColorStop(1,'#351b28');r(0,0,512,512,g);
     for(let i=0;i<4;i++){
      r(i*128+5,52,118,90,'#ffe1a4');
      for(let j=0;j<8;j++)r(i*128+16,61+9*j,86*rand()+10,4,'#7f4228');
     }
     for(let y of [264,432]){
      for(let x=6;x<498;x+=20){
       const h=29+rand()*52,sh=['#48303b','#304437','#89382d'][Math.floor(rand()*3)];
       r(x,y-h,15,h,sh);r(x+5,y-h-27,6,29,sh);r(x+2,y-h+9,11,h*.49,'#ebb680');
      }
      r(0,y,512,23,'#321521');r(0,y,512,3,'#ff9767');
     }
     for(let i=0;i<6;i++)r(i*100,0,9,512,'#2b1e23');
     for(let i=0;i<9;i++){
      r(23+i*57,21,48,143,i%3?'#92331c':'#613135');
      for(let j=0;j<7;j++)r(28+i*57,31+j*17,13+rand()*21,6,'#ffc785');
     }
     for(let j=0;j<8;j++){
      const x=48+rand()*412,y=280+rand()*56;
      r(x-3,150,6,y-150,'#382028');
      c.beginPath();c.arc(x,y,17+rand()*14,0,PI*2);c.fillStyle='#36232a';c.fill();
     }
     for(let i=0;i<12500;i++)r(rand()*512,rand()*512,rand()*5,1,'#27112728');
    }else if(key==='facade'){
     r(0,0,512,512,'#243048');
     for(let x=0;x<512;x+=64)for(let y=0;y<512;y+=40){
      r(x,y,64,3,'#41435b');r(x+7,y+5,52,28,'#080f1c');
      r(x+9,y+6,48,24,rand()<.24?(rand()<.5?'#ffc980':'#b8d9ff'):'#273453');r(x+30,y+6,4,24,'#141c30');
     }
    }else if(key==='paper'){
     const g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#a55640');g.addColorStop(.43,'#ffe9b6');g.addColorStop(.57,'#fff6da');g.addColorStop(1,'#b44130');
     r(0,0,512,512,g);for(let i=0;i<512;i+=22)r(0,i,512,4,'#44231f66');
    }else if(key==='clerestory'){
     const g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#91b3c9');g.addColorStop(.68,'#fefffb');g.addColorStop(1,'#a4b9c4');r(0,0,512,512,g);
     for(let i=0;i<3400;i++)r(rand()*512,rand()*512,1,rand()*56,'#152c3a0b');
    }
   });
  }
  // AO, markings and coloured bounce in one map aligned to the play surface.
  const floorKey=['cement','paving','snow','road'][id],S=1024;
  const ground=canvas(S,S,(c,r)=>{
   c.translate(S/2,S/2);c.scale(S/(2*m.sx),S/(2*m.sz));
   r(-m.sx,-m.sz,2*m.sx,2*m.sz,night?'#7084a6':cold?'#f5fcff':'#f4f4f1');
   if(!id)for(let j=0;j<2;j++){
    for(let i=0;i<34;i++){
     c.save();c.translate(-6.6+i*.393,9.78);c.rotate(-.56);r(0,0,.18,.52,'#ffb83b');c.restore();
    }
    for(let i=0;i<124;i++)r((rand()-.5)*13,9.82+rand()*.43,.09,.044,'#76726ec0');
    for(let i=0;i<2;i++){
     r(-6.65+i*1.57,-15,.22,30,'#281c1644');
     r(-6.36+i*1.57,-15,.064,30,'#281c1633');
    }
    r(-7,-11,.12,22,'#ffba34');r(-7,11,14,.12,'#ffba34');
    for(let i=-11;i<11;i+=1.04)r(-6.7,i,.16,.56,'#ffb028');
    for(let i=-13;i<13;i+=3)r(-13,i,26,.024,'#5e6165');
    for(let i=-12;i<13;i+=3)r(i,-15,.021,30,'#737574');
    c.rotate(PI);
   }
   if(cold)for(const s of [-1,1]){
    for(const x of [14.3,16.5,2.3,4.65]){
     c.save();c.translate(x,0);c.rotate(x<5?.17:0);
     r(-.33,-38,.66,76,'#82a1c545');
     for(let z=-38;z<38;z+=.27){r(-.32,z,.63,.146,'#809ec742');r(-.32,z,.63,.04,'#ffffff88')}
     c.restore();
    }
    c.rotate(PI);
   }
   for(const b of m.boxes){
    if(night&&['slats','counter','aqua','pink','drink','sushi'].includes(b.type)){
     const g=c.createRadialGradient(b.x,b.z,0,b.x,b.z,6);
     g.addColorStop(0,b.type==='aqua'?'#13cbff':b.type==='slats'?'#ff8434':'#ff1597');g.addColorStop(1,'transparent');
     c.globalCompositeOperation='lighter';r(b.x-6,b.z-6,12,12,g);c.globalCompositeOperation='source-over';
    }
    if(b.type==='floor'||b.y0>0)continue;
    if(cold){
     for(let j=0;j<56;j++){
      const dx=(rand()-.5)*(b.w+.44),z=b.z+(rand()-.5)*(b.d+.38);
      c.fillStyle='#ffffff50';c.beginPath();c.ellipse(b.x+dx,z,rand()*.99,.1+rand()*.3,-.42,0,PI*2);c.fill();
     }
    }
    for(const [d,a] of [[1.1,.045],[.67,.06],[.38,.1],[.21,.17],[.1,.3],[.05,.4]]){
     c.fillStyle='rgba(12,24,38,'+a+')';c.beginPath();c.roundRect(b.x0-d,b.z0-d,b.w+2*d,b.d+2*d,d);c.fill();
    }
   }
  });
  const reflectionStrength={value:1};
  const refl=night?new T.WebGLRenderTarget(384,216):null;
  const mirrored=new T.Scene();
  mirrored.scale.y=-1;
  // The packed data texture supplies a tangent-space normal and a roughness sample.
  // Use the stock Three.js GGX shader in high quality and the same albedo/occlusion in fast mode.
  function finish(key,full,floor=false){
   const glass=key==='glass',metal=key==='steel'||glass;
   // Only open sheets and the two-sided masonry details need their reverse faces.
   const sheet=['tree','ivy','cedar','stone','paper','curtain','steel'].includes(key);
   const params={vertexColors:true,side:sheet?T.DoubleSide:T.FrontSide,shadowSide:T.DoubleSide,map:tex[key]||null};
   if(key==='trim'&&full)return new T.MeshLambertMaterial(params);
   if(!tex[key]&&!glass&&key!=='trim'){
    if(key!=='light')params.map=detail(key);
    if(key==='tree'||key==='ivy')params.alphaTest=.49;
    if(['tree','ivy','banner','vent'].includes(key))return new T.MeshLambertMaterial(params);
    if(key==='facade'){params.map.wrapS=params.map.wrapT=T.RepeatWrapping;params.map.repeat.set(.15,.08)}
    return new T.MeshBasicMaterial(params);
   }
   // In Performance, move the diffuse pass for static walls to the vertex stage.
   // Retain the real shadow map for the ground and reflections for glazing.
   if(!full&&!floor&&!glass){
    const mat=new T.MeshBasicMaterial(params);
    mat.customProgramCacheKey=()=> 'vertex-lit';
    mat.onBeforeCompile=s=>{
     s.uniforms.sunDir={value:sun.position.clone().normalize()};
     s.uniforms.sunTint={value:sun.color.clone().multiplyScalar(sun.intensity/PI)};
     s.uniforms.ambientTint={value:hemi.color.clone().multiplyScalar(hemi.intensity/PI)};
     s.uniforms.groundLight={value:hemi.groundColor.clone().multiplyScalar(hemi.intensity/PI)};
     s.vertexShader='uniform vec3 sunDir,sunTint,ambientTint,groundLight;\n'+s.vertexShader.replace('#include <color_vertex>',`
       #include <color_vertex>
       vColor.rgb*=mix(groundLight,ambientTint,.5+.5*normal.y)+sunTint*max(dot(normal,sunDir),0.)*.72;
     `);
    };
    return mat;
   }
   const mat=full?new T.MeshStandardMaterial({...params,metalness:glass?.47:metal?.32:.03,roughness:glass?.17:1}):new T.MeshLambertMaterial(params);
   if(full&&!glass)mat.normalMap=tex[key+'-nr'];
   // Only shader source changes need distinct programs. Lights, textures and
   // uniforms stay per material, including between arenas.
   mat.customProgramCacheKey=()=>[glass?'glass':metal?'metal':'wall',full,floor?night?'road':cold?'snow':'floor':''].join('/');
   mat.onBeforeCompile=s=>{
    s.uniforms.skyLight={value:sky};s.uniforms.groundTint={value:ground};
    s.uniforms.puddle={value:refl?.texture||null};s.uniforms.reflectionStrength=reflectionStrength;
    s.vertexShader='varying vec3 arenaPosition; varying vec4 projected;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\narenaPosition=position; projected=gl_Position;');
    s.fragmentShader='uniform float reflectionStrength; uniform sampler2D skyLight,groundTint,puddle; varying vec3 arenaPosition; varying vec4 projected;\n'+s.fragmentShader;
    if(floor)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 tint=texture2D(groundTint,vec2(.5)+arenaPosition.xz/vec2(${m.sx*2}.0,-${m.sz*2}.0)).rgb;
      diffuseColor.rgb*=tint;
      ${night?'totalEmissiveRadiance+=tint*diffuseColor.rgb*1.25;':''}`);
    if(full&&!glass){
     s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`
       vec3 packedNR=texture2D(normalMap,vNormalMapUv).rgb;
       float roughnessFactor=clamp(packedNR.z*${night&&floor?'0.56':metal?'0.82':'1.0'},.19,.98);`)
      .replace('#include <normal_fragment_maps>',`
       vec2 slope=(packedNR.rg*2.-1.)*${night&&floor?'.21':cold&&floor?'1.25':'.82'};
       normal=normalize(tbn*vec3(slope,sqrt(max(.045,1.-dot(slope,slope)))));`);
    }
    if(night&&floor&&!full)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     if(reflectionStrength>0.)outgoingLight+=.12*texture2D(puddle,projected.xy/projected.w*.5+.5).rgb;
     #include <opaque_fragment>`);
    const env=glass||full&&(metal||night&&floor);
    if(env)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 reflDir=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
     vec2 envUV=equirectUv(reflDir);
     vec3 envColor=texture2D(skyLight,envUV,${glass?'1.6':'3.7'}).rgb;
     float grazing=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
     ${glass?'outgoingLight=envColor*vec3(.47,.63,.78)+vec3(.023,.06,.086)+grazing*.14;':
       night&&floor?`vec2 uvMirror=projected.xy/projected.w*.5+.5;
        vec2 ripple=uvMirror+slope*vec2(.098,.42);
        vec3 street=vec3(0.);
        if(reflectionStrength>0.){
        street=.5*texture2D(puddle,ripple).rgb;
        street+=.25*(texture2D(puddle,ripple+vec2(.002,.014)).rgb+texture2D(puddle,ripple-vec2(.002,.014)).rgb);
        }
        float slick=smoothstep(.15,.55,1.-packedNR.b);
        outgoingLight+=street*(.17+grazing*.34)*(.46+slick)+envColor*.046;`:
       'outgoingLight+=envColor*(.025+grazing*.13);'}
     #include <opaque_fragment>`);
   };
   return mat;
  }


  const switches=[];
  for(const {key,p,n,u,c,idx,near} of batches.values()){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(u,2));
   geo.setAttribute('normal',new T.BufferAttribute(Int16Array.from(n,x=>Math.round(x*32767)),3,true));
   geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
   geo.setIndex(idx);
   const rich=finish(key,true),cheap=tex[key]||key==='glass'||key==='trim'?finish(key,false):rich;
   const mesh=new T.Mesh(geo,rich);
   if(key==='trim'||key==='glass'||key==='sign')mesh.renderOrder=-1;
   mesh.castShadow=!['light','sign','rock','ivy','facade','glass'].includes(key);
   mesh.receiveShadow=true;scene.add(mesh);switches.push([mesh,rich,cheap,near]);
   if(night&&['sign','light','kitchen','curtain','paper'].includes(key))mirrored.add(new T.Mesh(geo,rich));
  }
  const floor=new T.PlaneGeometry(2*m.sx,2*m.sz).rotateX(-PI/2);
  const uv=floor.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2*m.sx/tiling[floorKey],uv.getY(i)*2*m.sz/tiling[floorKey]);
  floor.setAttribute('color',new T.Float32BufferAttribute(Array(12).fill(1),3));
  // Ground contact shadows and tracks must not appear on snow-covered roofs.
  const rich=finish(floorKey,true,true),cheap=finish(floorKey,false,true);
  const groundMesh=new T.Mesh(floor,rich);groundMesh.receiveShadow=true;
  scene.add(groundMesh);switches.push([groundMesh,rich,cheap]);
  const lights=new T.Group();scene.add(lights);
  if(flares.length){
   const geom=new T.BufferGeometry(),pos=[],rgb=[];
   for(const f of flares){pos.push(...f.pos);color.set(f.col).multiplyScalar(f.strength);rgb.push(color.r,color.g,color.b)}
   geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   lights.add(new T.Points(geom,new T.PointsMaterial({vertexColors:true,map:glow,size:night?2.8:4.5,transparent:true,blending:T.AdditiveBlending,depthWrite:false})));
  }
  // Static arena transforms never need rebuilding during a match.
  scene.updateMatrixWorld(true);
  scene.traverse(o=>{if(o.isMesh){o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false}});
  let lastShadow,previousDetail,previousLighting;
  m.configure=settings=>{
   const size={Off:0,Low:512,Medium:1024,High:2048,Ultra:4096}[settings.shadow];
   const shadow=Math.min(size,renderer.capabilities.maxTextureSize);
   if(lastShadow!==shadow){
    lastShadow=shadow;
    sun.shadow.map?.dispose();sun.shadow.map=null;
    sun.castShadow=!!shadow;
    if(shadow)sun.shadow.mapSize.setScalar(shadow);
    sun.shadow.needsUpdate=true;
   }
   if(night){
    const strength=+(settings.reflection!=='Off');
    if(!strength&&reflectionStrength.value)refl.dispose();
    reflectionStrength.value=strength;
    if(strength)refl.setSize(...(settings.reflection==='High'?[384,216]:[192,108]));
   }
   const high=settings.lighting==='Full',detail=settings.effects==='High';
   if(previousDetail===detail&&previousLighting===high)return;
   previousDetail=detail;previousLighting=high;sun.shadow.needsUpdate=true;
   for(const [object,rich,cheap,near] of switches){
    object.material=high?rich:cheap;
    if(near)object.visible=high;
   }
   lights.visible=detail;
  };
  // Every map uses the same shadow tier. Keep just one GPU depth target,
  // especially at 4096². Repaint it once when the selected arena changes.
  m.shadow=sun.shadow;m.groundTint=ground;
  m.transferShadow=next=>{
   if(!sun.shadow.map)return;
   next.shadow.map=sun.shadow.map;sun.shadow.map=null;
   next.shadow.needsUpdate=true;
  };
  built.push(m);
  m.prepare=camera=>{
   if(night&&reflectionStrength.value){
    renderer.setRenderTarget(refl);renderer.clear();renderer.render(mirrored,camera);renderer.setRenderTarget(null);
   }
  };
  m.scene=scene;m.walls=m.boxes.filter(b=>b.y1>0);
 }
 return {build,configure};
}

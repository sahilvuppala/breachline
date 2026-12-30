// North is -Z. Only the current arena keeps rasterized floor plans.
const W=400,H=360,ink='#06111d',lime='#c0ff32',cyan='#5deeff',amber='#ffc968';
const floors=[['FREIGHT','CATWALK'],['GARDEN','BALCONY'],['LOWER','BRIDGE'],['STREET','ROOF'],['SHORE','RIDGE']];
const zones={belt:'#aa7630',water:'#2588b4',ice:'#77bed9',lava:'#fd643e',spring:'#1ab1b6'};
export function friendMask(players,local,teams){
 const self=players[local];
 if(!teams||!self||(self.team!==0&&self.team!==1))return 0;
 let mask=0;
 for(let i=0;i<players.length;i++){
  const q=players[i];
  if(i!==local&&q?.hp>0&&q.team===self.team)mask|=1<<i;
 }
 return mask;
}
function level(m,p){
 if(p.ride)return +(m.devices[p.ride-1]?.amount>=.5);
 // A street jump is not a roof transition. Follow the supporting step or deck.
 if(!p.ground){
  let support=-Infinity;
  for(const b of m.floors)if(b.y1<=p.y+.02&&p.x>=b.x0-.34&&p.x<=b.x1+.34&&p.z>=b.z0-.34&&p.z<=b.z1+.34)support=Math.max(support,b.y1);
  if(support!==-Infinity)return +(support>=m.H*.5);
 }
 return +(p.y>=m.H*.5);
}
function plate(m,upper,k){
 const layer=document.createElement('canvas');layer.width=W;layer.height=H;
 const c=layer.getContext('2d');
 c.fillStyle='#06101ae6';c.fillRect(0,0,W,H);
 c.fillStyle='#132333';c.fillRect(0,0,W,48);
 c.fillStyle=lime;c.font='bold 32px monospace';c.fillText(upper?'02':'01',16,34);
 c.fillStyle='#f0f7fa';c.fillText(floors[m.id][upper],75,34);
 c.fillStyle='#bbccdc';c.fillText('N ↑',W-74,34);
 c.translate(W/2,204);c.scale(k,k);
 const rect=(b,fill,edge)=>{
  c.fillStyle=fill;c.fillRect(b.x0,b.z0,b.w,b.d);
  if(edge){c.strokeStyle=edge;c.lineWidth=2/k;c.strokeRect(b.x0,b.z0,b.w,b.d)}
 };
 for(const b of m.floors)if(!b.y1)rect(b,'#405468');
 for(const b of m.zones){
  c.fillStyle=zones[b.type];c.beginPath();c.moveTo(b.x0,b.z0);c.lineTo(b.x1,b.z0);
  c.lineTo(b.x1+(b.dx||0),b.z1);c.lineTo(b.x0+(b.dx||0),b.z1);c.fill();
  if(b.dir){
   c.save();c.translate(b.x,b.z);c.scale(b.dir,1);c.fillStyle=amber;
   for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(i*1.6-.45,-.49);c.lineTo(i*1.6+.45,0);c.lineTo(i*1.6-.45,.49);c.fill()}
   c.restore();
  }
 }
 for(const b of m.floors)if(b.type==='plank')rect(b,'#d6a966',ink);
 function cover(y){
  for(const b of m.boxes)if(!b.dynamic&&!b.deck&&b.y0<y+1.84&&b.y1>y+.28)
   rect(b,b.h<1.5?'#9aafbd':'#d3dee6','#a6b7c6');
 }
 cover(0);
 if(upper){c.fillStyle='#06111dbb';c.fillRect(-m.sx-1,-m.sz-1,m.sx*2+2,m.sz*2+2)}
 for(const b of m.floors)if(b.type!=='step'&&b.y1===m.H){
  if(upper)rect(b,'#537792','#9dd6fb');
  else{c.setLineDash([6/k,5/k]);c.strokeStyle='#98ceff99';c.lineWidth=2/k;c.strokeRect(b.x0,b.z0,b.w,b.d);c.setLineDash([])}
 }
 if(upper)cover(m.H);
 for(const s of m.stairs){
  const vertical=s.dir==='n'||s.dir==='s',len=vertical?s.d:s.w,w=vertical?s.w:s.d;
  c.save();c.translate(s.x,s.z);c.rotate('nesw'.indexOf(s.dir)*Math.PI/2);
  c.fillStyle='#a17640';c.fillRect(-w/2,-len/2,w,len);
  c.fillStyle=amber;
  for(let i=0;i<4;i++)c.fillRect(-w/2,(i-1)*len/5,w,2/k);
  c.beginPath();c.moveTo(0,-len/2);c.lineTo(w/2,-len*.23);c.lineTo(-w/2,-len*.23);c.fill();c.restore();
 }
 return layer;
}
export function createMinimap(canvas){
 canvas.width=W;canvas.height=H;
 const c=canvas.getContext('2d');
 let arena,plates,k,mask=-1,next=0,layer=-1;
 function clear(){c.clearRect(0,0,W,H);mask=-1;next=0}
 function draw(m,players,local,teams,t){
  if(canvas.hidden)return;
  const self=players[local];
  if(!self){clear();return}
  const friends=friendMask(players,local,teams),upper=level(m,self);
  if(arena!==m){
   arena=m;plates=[];k=Math.min(180/m.sx,136/m.sz);clear();
  }
  if(t<next&&mask===friends&&upper===layer)return;
  mask=friends;layer=upper;next=t+1/24;
  c.clearRect(0,0,W,H);c.drawImage(plates[upper]??=plate(m,upper,k),0,0);
  c.save();c.translate(W/2,204);
  for(const d of m.devices){
   const b=d.part,x=b.x*k,z=b.z*k;
   if(!d.gate){
    if(!upper&&d.amount<.68){c.fillStyle=amber;c.fillRect(x-3,b.z0*k,6,b.d*k)}
    continue;
   }
   c.fillStyle=d.amount===upper?amber:ink;c.fillRect(x-13,z-13,26,26);
   c.strokeStyle=amber;c.lineWidth=2;c.strokeRect(x-13,z-13,26,26);
   c.fillStyle=d.amount===upper?ink:amber;c.font='bold 23px monospace';
   c.fillText(d.amount!==d.to?(d.to?'↑':'↓'):d.amount?'2':'1',x-7,z+8);
  }
  for(let i=0;i<players.length;i++)if(friends&(1<<i)){
   const p=players[i],x=p.x*k,z=p.z*k;
   c.fillStyle=cyan;c.strokeStyle=ink;c.lineWidth=4;
   c.beginPath();c.arc(x,z,9,0,Math.PI*2);c.fill();c.stroke();
   const dy=level(m,p)-upper;
   if(dy){
    c.beginPath();c.moveTo(x-8,z-13*dy);c.lineTo(x,z-21*dy);c.lineTo(x+8,z-13*dy);
    c.lineWidth=9;c.stroke();c.strokeStyle=cyan;c.lineWidth=5;c.stroke();
   }
  }
  c.translate(self.x*k,self.z*k);c.rotate(-self.yaw);
  c.beginPath();c.moveTo(0,-21);c.lineTo(15,15);c.lineTo(0,9);c.lineTo(-15,15);c.closePath();
  c.strokeStyle=ink;c.lineWidth=5;c.lineJoin='round';c.stroke();c.fillStyle=self.hp>0?lime:'#9baab8';c.fill();c.restore();
  if(self.ride){
   const d=m.devices[self.ride-1];
   if(d){c.fillStyle=amber;c.fillRect(0,44,W*d.amount,5);c.font='bold 26px monospace';c.fillText(d.to?'↑':'↓',290,34)}
  }
 }
 return {draw,clear};
}

// Search only on layout changes. Prefer a free corner and reserve aim space.
export function fitMap(w,h,size,rects){
 const blocked=[...rects,{left:w*.43,right:w*.57,top:h*.41,bottom:h*.59}];
 for(let s=size;s>=58;s*=.91){
  const H=s*.9;
  for(const right of [false,true]){
   for(let y=8;y+H<h*.83;y+=6)for(let x=8;x+s<w*.46;x+=8){
    const l=right?w-x-s:x;
    if(!blocked.some(b=>l+s+5>b.left&&l-5<b.right&&y+H+6>b.top&&y-8<b.bottom))
     return [l+s/2,y+H/2,s];
   }
  }
 }
 return [w*.2,h*.37,56];
}

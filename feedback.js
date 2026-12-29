// Stable order is part of the saved loadout and wire format.
// name, trim, receiver, accent, furniture, signature, description, metalness, roughness
export const paints=[
 ['Standard','#839799','#394550','#c0ff32','#222b30','Signal Loss','Graphite digital camo with lime signal markings.',.32,.58],
 ['Afterburn','#ff6526','#521c22','#ffdb76','#251d25','Ember Bloom','Heat-blued steel with sweeping copper flame cuts.',.55,.36],
 ['Glacier','#d4f4ff','#325479','#27eeff','#162e4e','Icebreak','Faceted ice-blue ceramic with white fracture lines.',.16,.34],
 ['Orchid','#ac78ef','#3b205d','#ff92d0','#251f3a','Eventide','Violet satin with rose orbital filigree and stars.',.38,.43],
 ['Monarch','#f5b944','#473324','#fff2a6','#1e2025','Coronation','Black enamel with brushed gold Art Deco inlays.',.62,.31],
 ['Tide','#12cbab','#18434b','#ff7354','#0c2534','Undertow','Deep teal lacquer with scalloped waves and coral bands.',.29,.39]
];

// One small, deterministic albedo atlas per finish. The white corner is
// reserved for unpainted parts so they can stay in the same draw call.
export function livery(c,id){
 let seed=39;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const fill=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const line=(color,width)=>{c.strokeStyle=color;c.lineWidth=width;c.stroke()};
 fill(paints[id][2],0,0,512,256);
 switch(id){
 case 0:
  for(let i=0;i<355;i++)fill(['#25343e','#687980','#4b5c62','#819291'][i%4],
   Math.floor(random()*64)*8,Math.floor(random()*32)*8,8*(1+i%5),8*(1+i%3));
  for(let x=20;x<512;x+=127){
   fill('#1d262b',x,88,61,17);fill('#bef937',x+4,92,24,9);
   for(let j=0;j<4;j++)fill('#defd90',x+33+j*6,92,3,9);
   fill('#c0ff32',x+78,27,5,155);
  }
  break;
 case 1:
  for(let i=-2;i<9;i++){
   c.save();c.translate(0,i*39);
   c.beginPath();c.moveTo(0,54);c.bezierCurveTo(96,-69,161,99,278,0);
   c.bezierCurveTo(228,70,375,-22,512,20);c.lineTo(512,54);
   c.bezierCurveTo(404,-22,261,109,167,26);c.bezierCurveTo(104,1,77,18,0,94);
   c.fillStyle=['#f34319','#941f16','#f88323'][(i+3)%3];c.fill();line('#ffcf79',2);c.restore();
  }
  break;
 case 2:{
  const pts=[];
  for(let y=0;y<8;y++){
   const row=pts[y]=[];
   for(let x=0;x<13;x++)row.push([x*49-36+random()*32,y*46-34+random()*29]);
   if(!y)continue;
   const prev=pts[y-1];
   for(let x=1;x<13;x++)for(const third of [prev[x],row[x-1]]){
    c.beginPath();c.moveTo(...prev[x-1]);c.lineTo(...row[x]);c.lineTo(...third);c.closePath();
    c.fillStyle=['#eefaff','#73c9ef','#2994bd','#bbebff','#4286ae'][Math.floor(random()*5)];c.fill();line('#f0ffffb0',1.6);
   }
  }
  break;
 }
 case 3:
  for(let i=0;i<180;i++)fill(i%3?'#f1b2ff':'#af71ef',random()*512,random()*256,2,2);
  for(let x=0;x<610;x+=121){
   for(let j=0;j<6;j++){
    c.beginPath();c.ellipse(x,97,113,17+j*7,-.63,0,Math.PI*2);line(j===2?'#ffacd7':'#9860da',j===2?4:1.8);
   }
   star(c,x,97,19,'#ffcfef');
  }
  break;
 case 4:
  fill('#191a24',0,0,512,256);
  for(let x=-70;x<600;x+=70)for(let y=17;y<340;y+=80){
   for(let j=0;j<4;j++){
    c.beginPath();c.moveTo(x-35,y+41+j*8);c.lineTo(x,y+j*8);c.lineTo(x+35,y+41+j*8);
    line(j?'#e6a63d':'#ffde8e',j===1?7:2);
   }
   star(c,x,y+49,12,'#ffe49d');
  }
  break;
 case 5:
  for(let j=0;j<15;j++)for(let x=-32+(j%2)*32;x<550;x+=64)for(let k=0;k<5;k++){
   c.beginPath();c.arc(x,j*21,32-k*6,Math.PI,2*Math.PI);
   c.fillStyle='#073843';c.fill();line(k===0?'#8af3da':'#18b8ab',3);
  }
  for(let x=36;x<650;x+=169){
   c.beginPath();c.moveTo(x,0);c.lineTo(x-100,256);line('#082734',22);line('#ff7651',10);
  }
 }
 for(let i=0;i<6100;i++)fill(i%2?'#10152424':'#fff7e526',random()*512,random()*256,random()*10,1);
 fill('#f8f8f8',482,0,30,28);
}

function star(c,x,y,r,color){
 c.beginPath();
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,s=i%2?r*.23:r;
  c.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s);
 }
 c.fillStyle=color;c.fill();
}

// Same normalized drawing in the Armory and the depth-tested world sprite.
// No timelines, timers or random numbers per particle.
export function signature(c,id,t,low=false,size=c.canvas.width,x=0,y=0){
 const pi=Math.PI,tau=2*pi;
 c.setTransform(size/256,0,0,size/256,x+size/2,y+size/2);
 c.clearRect(-128,-128,256,256);
 const [,base,,mark]=paints[id],u=1-(1-t)**3;
 c.globalAlpha=Math.min(1,t*9,(1-t)*2);
 const glow=c.createRadialGradient(0,0,0,0,0,94);
 glow.addColorStop(0,mark+'9a');glow.addColorStop(.35,base+'55');glow.addColorStop(1,base+'00');
 c.fillStyle=glow;c.fillRect(-94,-94,188,188);
 const stroke=(color,w)=>{c.lineWidth=w;c.strokeStyle=color;c.stroke()};
 const count=low?10:24;
 for(let i=0;i<count;i++){
  const a=i*2.4,f=(i*73%29)/29,r=(30+f*82)*u;
  c.save();c.fillStyle=i%3?base:mark;
  switch(id){
  case 0: // Horizontal scan fragments shear out of a broken reticle.
   c.fillStyle=i%3?'#bcff42':'#e6fff7';
   c.fillRect(Math.cos(a)*r-17,(i%11-5)*14*u,7+27*f,i%3?4:8);
   if(i<4){c.rotate(i*pi/2);c.beginPath();c.moveTo(-29,-11);c.lineTo(-29,-29);c.lineTo(-11,-29);stroke('#edffc9',4)}
   break;
  case 1:
   c.translate(Math.cos(a)*r*.87,Math.sin(a)*r*.62-51*t);c.rotate(Math.sin(a+6*t)*.62);
   c.beginPath();c.moveTo(0,-7-19*f);c.quadraticCurveTo(11,4,0,7);c.quadraticCurveTo(-8,5,0,-7-19*f);c.fill();
   star(c,0,0,4,'#fff2b8');break;
  case 2:
   c.rotate(a);c.translate(r*.8,0);
   c.beginPath();c.moveTo(-16,0);c.lineTo(14+f*20,-6);c.lineTo(8,8);c.closePath();
   c.fillStyle=i%2?'#9deaff':'#499fdc';c.fill();stroke('#e1ffff',1.3);
   c.beginPath();c.moveTo(-16,0);c.lineTo(9,1);c.lineTo(8,8);c.fillStyle='#f0ffff';c.fill();break;
  case 3:{
   const radius=(62+45*f)*(1-t*t);
   c.rotate(a+t*3);star(c,radius,0,3+6*f,mark);
   if(i<4){c.rotate(i*1.5);c.beginPath();c.ellipse(0,0,radius,radius*.36,0,0,tau);stroke(i%2?'#fbceff':base,2)}
   break;
  }
  case 4:
   c.rotate(a);c.translate(r,0);c.rotate(t*4);c.fillRect(-3,-6,6,12);
   if(i<3){
    c.restore();c.save();c.translate(0,-23*u+i*9);
    c.beginPath();c.moveTo(-44,-13);c.lineTo(-24,4);c.lineTo(0,-24);c.lineTo(24,4);c.lineTo(44,-13);
    c.lineTo(34,18);c.lineTo(-34,18);c.closePath();stroke(i===0?mark:base,i?2:5);
   }
   break;
  case 5:
   c.rotate(a-3*t);c.beginPath();c.arc(r,0,2+5*f,0,tau);stroke(i%5?'#aaffea':mark,2);
   if(i<3){
    c.beginPath();c.arc(0,0,79*u,0,1.73);c.quadraticCurveTo(-65,63*u,-32,18);c.quadraticCurveTo(-45,59,0,52*u);
    c.fillStyle='#19d7b8aa';c.fill();stroke('#bafff4',3);
   }
   break;
  }
  c.restore();
 }
 c.globalAlpha=1;
}

export function signatureSound(id,tone,hiss){
 switch(id){
 case 0:[1200,760,1510,410].forEach((f,i)=>tone(f,f*.85,.075,.13,i*.056,'triangle'));break;
 case 1:hiss(5500,190,.56,.45);tone(192,47,.44,.35);hiss(8900,580,.18,.21,.15);break;
 case 2:[1480,2217,2960].forEach((f,i)=>tone(f,f*.99,.49,.095,.055*i));hiss(8050,2800,.14,.21);break;
 case 3:tone(688,77,.62,.23);tone(1024,123,.54,.13,.06);break;
 case 4:[392,494,587,784].forEach((f,i)=>tone(f,f,.4,.17,i*.078,'triangle'));break;
 case 5:hiss(540,3800,.35,.46);hiss(4300,440,.42,.24,.19);tone(370,820,.21,.12,.17);break;
 }
}

// Separate GPU diagnostic. Compare identical poses with and without depth priming.
// Blocking readback is only used at batch boundaries, never by the game.
module.exports=async p=>{
 for(let id=0;id<5;id++){
  console.log(id,await p.evaluate(id=>{
   probe.setup(id);
   const {T,renderer,arena:m}=probe,gl=renderer.getContext(),bytes=new Uint8Array(4);
   const sample=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
   const pos=[[-12,-4.65,0,-1.57],[-4,-4,0,-1.57],[0,-8,0,3.14],[-11,-2.7,0,-1.57],[-11,3,0,-1.57]][id];
   probe.at(...pos,-.12);
   const primed=m.scene.children.filter(o=>o.name==='Opaque depth');
   const times=[];
   function pixels(on){
    primed.forEach(o=>o.visible=on);probe.play(0);
    const data=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
    gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,data);
    return data;
   }
   const a=pixels(false),b=pixels(true);
   let changed=0;
   for(let i=0;i<a.length;i++)if(a[i]!==b[i])changed++;
   if(changed)throw Error('depth mismatch '+id+' '+changed);
   for(const on of [false,true,true,false]){
    primed.forEach(o=>o.visible=on);
    probe.play(0);sample();
    const start=performance.now();
    for(let i=0;i<32;i++)probe.play(i);
    sample();times.push((performance.now()-start)/32);
   }
   return {changed,times,passes:primed.length};
  },id));
 }
};

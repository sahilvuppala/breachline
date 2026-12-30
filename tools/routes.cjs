// node tools/v3-browser.cjs routes baseline|v3 <run id>
// Each entry is a fresh live bot duel. Only initial positions are scripted.
// [label, x, z, height, quarter turns east from north, wait for Use, steps]
const legs=[
 [['door',-10,-4.65,0,1,32,90],['shutter',-9.7,0,0,1,58,90],['conveyor',-7.7,-1.13,0,1,0,56],['office',-13.6,-7.95,0,1,0,91],['catwalk',.3,-4.5,3.6,2,0,100]],
 [['pool',-4,-5,0,2,0,113],['arcade',-12,-8,0,1,0,180],['balcony',-13.4,-11.5,0,1,0,134],['overlook',0,-12,3.2,2,0,88]],
 [['ice',-16,10,0,1,0,155],['bridge',-11,-4,4.8,1,0,171],['lower',0,-8,0,2,0,105],['fall',-4,-4,4.8,2,0,104]],
 [['shop',-12,-2.7,0,1,0,92],['market',-1,1.2,0,1,0,107],['lift',-3.445,-7.185,0,-1,104,147],['roofs',.2,8,4.2,0,0,118]],
 [['lava',-12,3,0,1,0,86],['cooling',-8,4.5,0,1.35,0,111],['bridge',-13,-.15,0,1,0,80],['ridge',0,-1,0,0,0,95]]
];
module.exports=async(p,edge)=>{
 const c=await p.context().newCDPSession(p);
 const report=await p.evaluate(()=>{
  const gl=probe.renderer.getContext();
  return {gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),settings:probe.graphics,size:[gl.drawingBufferWidth,gl.drawingBufferHeight],boot:performance.now(),maps:[]}
 });
 report.edge=edge;console.log(report);
 for(const [id,segments] of legs.entries()){
  const data=await p.evaluate(async({id,segments})=>{
   const tick=()=>new Promise(requestAnimationFrame),gl=probe.renderer.getContext();
   const sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
   const start=performance.now();probe.setup(id);
   const select=performance.now()-start;
   probe.me().startYaw=probe.me().yaw;probe.play(0);sync();
   const first=performance.now()-start;
   for(let j=0;j<24;j++){probe.play(j);await tick()}
   const frames=[],legs=[];
   for(const [label,x,z,y,dir,wait,n] of segments){
    window.reseed(731+id);probe.setup(id);probe.run(true);
    const yaw=-dir*Math.PI/2;probe.at(x,z,y,yaw,-.13);
    const p=probe.me(),info=probe.renderer.info;
    const tiles=new Set(),states=new Set();
    await tick();let prev=performance.now();
    for(let j=0;j<n;j++){
     const start=performance.now();
     if(!j&&wait)probe.taps.add('use');
     probe.pad.f=+(j>=wait);probe.pad.run=label==='ice';probe.pad.low=label==='ice'&&j>=73&&j<110;
     info.reset();probe.playFrame(1/60,1/60,probe.now(),true);
     const cpu=performance.now()-start;
     tiles.add(probe.world.surfaceAt(probe.arena,p)?.type);
     if(p.ride)states.add('riding');
     if(p.burn)states.add('burn');
     if(p.cooled)states.add('cooled');
     if(p.slide)states.add('slide');
     if(p.y<-8)states.add('fell');
     await tick();const t=performance.now();frames.push([t-prev,cpu,info.render.calls,info.render.triangles]);prev=t;
    }
    legs.push({label,n,end:[p.x,p.z,p.y,p.hp],devices:probe.arena.devices.map(d=>d.amount),tiles:[...tiles],states:[...states]});
   }
   sync();
   const avg=k=>frames.reduce((s,r)=>s+r[k],0)/frames.length;
   const times=frames.map(r=>r[0]).sort((a,b)=>a-b),pct=k=>times[Math.ceil(k*times.length)-1];
   return {select,first,programs:probe.renderer.info.programs.length,legs,frames,fps:1000/avg(0),p95:pct(.95),p99:pct(.99),hitches:times.filter(t=>t>50).length,cpu:avg(1),calls:avg(2),tris:avg(3),...probe.renderer.info.memory};
  },{id,segments});
  await c.send('HeapProfiler.collectGarbage');
  data.memory=await c.send('Runtime.getHeapUsage');
  const {frames,legs,...summary}=data;console.log(id,summary,JSON.stringify(legs));
  report.maps.push(data);
 }
 return report
};

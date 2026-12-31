// Run after profile, neon and island diagnostics on both builds.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.env.BENCH_OUT||'bench-results';
const [prior='A',next='final']=process.argv.slice(2);
const names=['Killhouse','Courtyard','Frostline','Neon Row','Volcanic Island'];
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const fixed=x=>+x.toFixed(3);
const gpu=['build,arena,samples,metric,mean_ms,renderer_cpu_s,gpu_process_cpu_s'];
const repeats=['build,segment,frames,fps,p95_ms,p99_ms,max_ms,hitches_over_50,first_pass_max_ms,other_passes_max_ms'];
let ref;
for(const [version,id,build] of [['baseline',prior,'V3.1'],['v3',next,'V3.2']]){
 const read=target=>{
  const r=JSON.parse(fs.readFileSync(path.join(root,[target,version,id].join('-')+'.json')));
  ref??=r;
  for(const k of ['size','gpu','edge','settings'])assert.deepEqual(r[k],ref[k]);
  return r.maps;
 };
 read('profile').forEach((m,i)=>{
  assert(m.samples.length>0);
  gpu.push([build,names[i],m.samples.length,m.metric,fixed(mean(m.samples.map(a=>a[1]))),
   fixed(m.processSeconds.renderer),fixed(m.processSeconds.GPU)].join(','));
 });
 for(const target of ['neon','island','lifts']){
  const [m]=read(target),legs=new Map();
  let start=0;
  for(const {label,n} of m.legs){
   if(!legs.has(label))legs.set(label,[]);
   legs.get(label).push(m.frames.slice(start,start+n).map(row=>row[0]));start+=n;
  }
  for(const [label,laps] of legs){
   assert.equal(laps.length,10);
   const t=laps.flat().sort((a,b)=>a-b);
   const pct=p=>fixed(t[Math.ceil(p*t.length)-1]);
   repeats.push([build,label,t.length,fixed(1000/mean(t)),pct(.95),pct(.99),pct(1),t.filter(t=>t>50).length,
    fixed(Math.max(...laps[0])),fixed(Math.max(...laps.slice(1).flat()))].join(','));
  }
 }
}
for(const [file,lines] of [['profile',gpu],['repeats',repeats]]){
 console.log(lines.join('\n'));
 fs.writeFileSync(path.join(root,file+'.csv'),lines.join('\n')+'\n');
}

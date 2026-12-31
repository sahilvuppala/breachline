// Compare all paired route runs, pooling frames rather than averaging FPS.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.env.BENCH_OUT||'bench-results';
const labels=process.argv.slice(2);
assert(labels.length,'Pass paired run IDs, e.g. A B');
const names=['Killhouse','Courtyard','Frostline','Neon Row','Volcanic Island'];
const versions=['baseline','v3'].map(v=>labels.map(id=>JSON.parse(fs.readFileSync(path.join(root,'routes-'+v+'-'+id+'.json')))));
const ref=versions[0][0];
for(const runs of versions)for(const r of runs){
 for(const k of ['settings','size','gpu','edge'])assert.deepEqual(r[k],ref[k]);
 assert.equal(r.maps.length,5);
 r.maps.forEach((m,i)=>{
  const base=ref.maps[i].legs;
  assert.equal(m.frames.length,base.reduce((n,l)=>n+l.n,0));
  assert.deepEqual(m.legs.map(l=>[l.label,l.n,l.tiles,l.states]),base.map(l=>[l.label,l.n,l.tiles,l.states]));
  for(const [j,l] of m.legs.entries()){
   assert(l.end.every(Number.isFinite));
   assert(Math.hypot(...l.end.slice(0,3).map((n,k)=>n-base[j].end[k]))<.01,l.label+' route divergence');
  }
 });
}
const avg=a=>a.reduce((s,x)=>s+x,0)/a.length;
function stats(frames){
 const t=frames.map(r=>r[0]).sort((a,b)=>a-b),pick=p=>t[Math.ceil(p*t.length)-1];
 return [t.length,1000/avg(t),pick(.95),pick(.99),t.filter(x=>x>50).length,t.at(-1),...[1,2,3].map(i=>avg(frames.map(r=>r[i])))];
}
const csv=['version,arena,segment,frames,fps,p95_ms,p99_ms,over50_ms_count,max_ms,cpu_ms,calls,triangles,used_heap_MiB,backing_MiB,select_ms,first_sync_ms,geometries,textures'];
for(const [v,runs] of versions.entries()){
 const row=(name,leg,frames,extras=[])=>{
  const line=[v?'V3.2':'V3.1',name,leg,...stats(frames),...extras].map(n=>typeof n==='number'?+n.toFixed(3):n);
  if(leg==='all')console.log(line.join(' '));
  csv.push(line.join(','));
 };
 for(const [i,name] of names.entries()){
  const maps=runs.map(r=>r.maps[i]),mean=f=>avg(maps.map(f));
  row(name,'all',maps.flatMap(m=>m.frames),[mean(m=>m.memory.usedSize)/1048576,mean(m=>m.memory.backingStorageSize)/1048576,mean(m=>m.select),mean(m=>m.first),mean(m=>m.geometries),mean(m=>m.textures)]);
  let start=0;
  for(const leg of maps[0].legs){
   row(name,leg.label,maps.flatMap(m=>m.frames.slice(start,start+leg.n)));
   start+=leg.n;
  }
 }
 row('All','all',runs.flatMap(r=>r.maps.flatMap(m=>m.frames)));
}
fs.writeFileSync(path.join(root,'routes.csv'),csv.join('\n')+'\n');

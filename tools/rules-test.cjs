// Compare identical server-side shots with the stable checkpoint.
// Instrument only local copies, using a seeded spread sequence in each.
const fs=require('node:fs'),cp=require('node:child_process'),assert=require('node:assert/strict');
const path=require('node:path'),root=path.resolve(__dirname,'..'),T=require('three');
function read(f,baseline){
 return (baseline?cp.execFileSync('git',['show','20dd44b:'+f],{cwd:root,encoding:'utf8'}):fs.readFileSync(path.join(root,f),'utf8')).replaceAll('\r','');
}
for(const [start,end] of [['const guns=[','];'],['function trace(',' ev.kill=killed;']]){
 const segment=s=>{const i=s.indexOf(start),j=s.indexOf(end,i);assert(i>=0&&j>i,start);return s.slice(i,j)};
 const removeCatalog=s=>s.split('// Colours are baked')[0].split('// Numeric finish IDs')[0].trim();
 assert.equal(removeCatalog(segment(read('index.html',true))),removeCatalog(segment(read('index.html',false))));
}
function runCase(){
 // Compare weapon rules on the same open test range, independent of art,
 // cover, new spawn locations and environmental fields on V3 packets.
 const snapshot=()=>JSON.stringify([game,players.map(p=>pack(p).slice(0,26).filter((_,i)=>i<5||i>8))]);
 arena.boxes=[];arena.zones=[];
 lineup=Array.from({length:teamSize*2},(_,i)=>({id:i,team:i%2,name:'Seat '+i,skins:[0,1,2]}));
 const records=[];
 for(let i=0;i<36;i++){
  begin();advance(3.01);const w=i%3;
  const p=players[0],q=players[1];
  if(deathmatch()){game.t=8;game.safe.fill(0)}
  players.forEach((v,k)=>{v.x=5;v.z=-3+k});
  Object.assign(p,{x:0,z:6,w,yaw:i%6===4?.4:0,pitch:[0,-.17,-.36][Math.floor(i/3)%3],ads:i%2});
  Object.assign(q,{x:0,z:6-2,hp:i<18?100:1});
  if(i>=27){
   if(game.tdm)game.s[0]=39;
   else if(game.ffa)game.stats[0][0]=19;
   else for(let k=3;k<players.length;k+=2)players[k].hp=0;
  }
  seed=857+i;trace(0,players);
  const shot=latest;
  const decisive=game.phase==='break';
  const before=snapshot();
  advance(3.01);
  records.push({shot,decisive,before,after:snapshot()});
 }
 return records;
}
function build(baseline,world,nav,{names,layout}){
 const body=read('arena.js',baseline).replace(/^import .*$/gm,'').replace('export function createArena','function createArena')
  .replace('rand=Math.random','rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)')
  .replace('showShot(ev);','latest=ev;showShot(ev);')
  .replace('return {join,leave,message,tick,status:', 'return {run:'+runCase.toString()+',join,leave,message,tick,status:');
 return new Function('world','nav','names','layout','let latest,seed=857;'+body+';return createArena')(world,nav,names,layout);
}
async function main(){
const modules=await Promise.all([import('../world.js'),import('../navigation.js'),import('../levels.js')]);
const baseline=build(true,...modules),candidate=build(false,...modules);
let count=0,decisive=0,rays=0,hits=0;
for(let map=0;map<5;map++)for(const n of [1,2,3,4,5,6]){
 const config={map,size:Math.min(n,4),mode:n===5?'ffa':n===6?'tdm':'teams'};
 const expected=baseline(T,{...config,map:map%4}).run(),actual=candidate(T,config).run();
 for(const row of actual){
  assert(row.shot);
  if(row.decisive){assert.equal(row.shot.finish,row.shot.w);decisive++}
  else assert(!Object.hasOwn(row.shot,'finish'));
  rays+=row.shot.rays.length;hits+=Number(row.shot.damage>0);count++;
 }
 assert.deepEqual(actual,expected);
}
assert(decisive>0&&hits<count&&hits>0);
console.log('PASS identical shot payloads, finishers, scores, timers and common non-position fields',{count,rays,hits,decisive});
}
main().catch(e=>{console.error(e);process.exitCode=1});

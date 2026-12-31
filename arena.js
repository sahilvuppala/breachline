import {names,layout} from './levels.js';
import * as world from './world.js';
import * as nav from './navigation.js';

export function createArena(T,config={}){
const V=T.Vector3, vec=(x=0,y=0,z=0)=>new V(x,y,z),clamp=T.MathUtils.clamp, mix=T.MathUtils.lerp,pi=Math.PI, rand=Math.random;
const approach=(a,b,k,t)=>mix(a,b,1-Math.exp(-k*t)),angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),lerpAngle=(a,b,f)=>a+angle(a,b)*f;
const now=()=>performance.now()/1000;

const choices=[...names,'Random Map'];
let previousMap=-1;
const maps=names.map((_,i)=>layout(i));

let arena=maps[0],orbitTime=0;

const guns=[
 {name:'Rifle',cap:24,body:24,head:48,pellets:1,interval:.106,reload:1.55,spread:.012,zoom:1.46,kick:.027,shape:'M0 9h18v3h8V7h7V4h15v3h6v3h27v3h17v4H60v3H49l5 12-10 2-5-14H32l-4 11h-7l2-13-9-1-14 6z'},
 {name:'Shotgun',cap:6,body:16,head:28,pellets:7,interval:.86,reload:2.1,spread:.064,zoom:1.3,kick:.078,shape:'M1 14h22l9-4h65v4H54v2h38v4H71v3H46v-4H31L8 29H1z'},
 {name:'Sniper',cap:4,body:80,head:150,pellets:1,interval:1.28,reload:2.28,spread:.021,zoom:3.95,kick:.092,shape:'M0 13h16l5 3 8-4h7V9H26V4h12V2h7v2h8l7-3v10l-7-2h-5v3h17v2h27v-2h8v6H64v2H46v7H35v-7h-6l-6 11h-6l2-11L0 25z'}
];
const R=.34,WALK=5.85,SPRINT=8.65,SLIDE_TIME=.68,LIMIT=75;
let game=null,players=[],local=0,role='menu',frozen=false,locked=false,bot=null,clock=0;
const me=()=>players[local],foe=()=>players[1-local],online=()=>role==='host'||role==='guest';
function spawn(i,w=0){
 return world.spawnAt(arena,i,w);
}
const eye=world.eye, eyes=p=>world.eyes(p,vec());
const aimDir=(yaw,pitch)=>vec(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
function slab(o,d,b,range){
 let lo=0,hi=range;
 for(const k of ['x','y','z']){
  const v=d[k],a=b[k+'0']-o[k],z=b[k+'1']-o[k];
  if(Math.abs(v)<1e-8){if(a>0||z<0)return Infinity;continue}
  let near=a/v,far=z/v;if(near>far)[near,far]=[far,near];
  lo=Math.max(lo,near);hi=Math.min(hi,far);if(lo>hi)return Infinity;
 }
 return lo;
}
function wallRay(o,d,max=100){
 let t=max,box=null;
 for(const b of arena.boxes){
  if((d.y>=0&&o.y>b.y1)||(d.y<=0&&o.y<b.y0)||(d.x>=0&&o.x>b.x1)||(d.x<=0&&o.x<b.x0)||(d.z>=0&&o.z>b.z1)||(d.z<=0&&o.z<b.z0))continue;
  const q=slab(o,d,b,t);if(q<t){t=q;box=b}}
 return {t,box};
}
function sight(a,b){
 const d=b.clone().sub(a),length=d.length();return !wallRay(a,d.normalize(),length-.002).box;
}
function rayPlayer(o,d,p,max,pad){return world.rayPlayer(slab,o,d,p,max,pad)}
function move(p,u,dt,sound){
 world.move(arena,p,u,dt,sound?(name,v)=>soundAt(p,name,v):undefined);
}
const graph=nav.graph,lane=(a,b)=>nav.lane(arena,a,b);
function plan(a,b,hide){
 const origin=eyes(b);
 return nav.plan(arena,a,b,hide,n=>sight(origin,vec(n.x,n.y+1.18,n.z))||sight(origin,vec(n.x,n.y+.78,n.z)));
}
const levels=[
 {reaction:.62,track:3.9,error:.064,head:.06,burst:3,rest:.75,cover:.24,dodge:.14,pace:.63},
 {reaction:.34,track:6.8,error:.031,head:.19,burst:5,rest:.39,cover:.65,dodge:.45,pace:.81},
 {reaction:.19,track:11,error:.015,head:.38,burst:8,rest:.19,cover:.95,dodge:.78,pace:.98}
];
function brain(){
 return {state:'SEEK',side:rand()>.5?1:-1,visible:0,strafe:0,retreat:0,nextCover:0,dodge:0,duck:0,jump:0,shot:0,wait:0,goal:0,path:[],repath:0,stuck:0,lastX:0,lastZ:0};
}
function think(p,q,dt,a=bot,level=difficulty){
 const k=levels[level],o=eyes(p),target=eyes(q),chest=target.clone();chest.y-=(.52-.18*q.c)*(1-.74*q.prone);
 const head=sight(o,target),body=sight(o,chest),seen=head||body,d=dist(p,q);
 a.visible=seen?a.visible+dt:0;
 for(const f of ['strafe','retreat','dodge','duck','wait','jump','nextCover','repath','goal'])a[f]=Math.max(0,a[f]-dt);
 if(!a.strafe){a.strafe=.45+rand()*.83;a.side*=-1;if(seen&&rand()<.26)a.duck=.2+rand()*.42}
 if(!a.nextCover&&seen&&(p.hp<43||p.load||p.ammo[p.w]===0)){
  if(rand()<k.cover)a.retreat=1.5+rand()*.75;
  a.nextCover=3.2;
 }
 // A shotgunner keeps using the flank graph until there is a useful angle.
 const closing=p.w===1&&d>7&&!lane(p,q);
 const state=a.dodge?'DODGE':a.retreat?'TAKE_COVER':seen&&!closing?'STRAFE_ENGAGE':'SEEK';
 const enter=state!==a.state;a.state=state;
 if(!a.goal||enter){a.head=rand()<k.head;a.errX=(rand()-.5)*k.error*2;a.errY=(rand()-.5)*k.error*1.45;a.goal=.14+rand()*.18}
 const v=(head&&(a.head||!body)?target:chest).clone().sub(o);
 const want=-Math.atan2(v.x,-v.z)+a.errX,up=Math.atan2(v.y,Math.hypot(v.x,v.z))+a.errY;
 p.yaw=lerpAngle(p.yaw,want,1-Math.exp(-dt*k.track));p.pitch=approach(p.pitch,up,k.track,dt);
 const u={yaw:p.yaw,pitch:p.pitch,f:0,x:0,sprint:false,c:0,j:false,ads:seen&&d>9?1:0,w:p.w,fire:false,r:false};
 if(state==='SEEK'||state==='TAKE_COVER'){
  const hide=state==='TAKE_COVER';
  if(enter||!a.repath||a.stuck>.36){a.path=plan(p,q,hide);a.repath=hide?1.4:.67;a.stuck=0}
  while(a.path.length>1&&(dist(p,a.path[0])<.32&&Math.abs(p.y-a.path[0].y)<.65||!a.path[0].lift&&lane(p,a.path[1])))a.path.shift();
  let n=a.path[0];
  if(!hide&&lane(p,q))n=q;
  if(n&&dist(p,n)>.22){
   const dx=n.x-p.x,dz=n.z-p.z,L=Math.hypot(dx,dz);
   u.x=(dx*Math.cos(p.yaw)-dz*Math.sin(p.yaw))/L*k.pace;
   u.f=(-dx*Math.sin(p.yaw)-dz*Math.cos(p.yaw))/L*k.pace;
   if(Math.hypot(p.x-a.lastX,p.z-a.lastZ)<dt*.45)a.stuck+=dt;else a.stuck=0;
   if(a.stuck>.3)u.j=true;
  }else if(hide)u.c=1;
  if(!seen&&p.ammo[p.w]<=guns[p.w].cap*.4)u.r=true;
 }else{
  const gap=[8,3,15][p.w];
  u.f=clamp((d-gap)*.24,-.65,.87);u.x=a.side*k.pace*.77;u.c=a.duck?1:0;
  if(!lane(p,{x:p.x+Math.cos(p.yaw)*u.x*1.5,z:p.z-Math.sin(p.yaw)*u.x*1.5})){u.x*=-1;a.side*=-1}
  if(state==='DODGE'){u.dodge=true;u.f=0;u.x=a.side;u.c=+(a.dodge<.15);u.ads=0}
  else if(!p.slide&&!a.jump&&rand()<dt*(.12+.08*level)){u.j=true;a.jump=2.6}
 }
 nav.steer(arena,p,a,u);
 a.lastX=p.x;a.lastZ=p.z;
 if(!p.ammo[p.w])u.r=true;
 if(seen&&(p.w!==1||d<13)&&a.visible>k.reaction&&!a.wait&&state!=='DODGE'&&!p.load&&!p.cd&&Math.abs(angle(p.yaw,want))<.095&&Math.abs(p.pitch-up)<.08){
  u.fire=true;if(++a.shot>=k.burst){a.wait=k.rest+rand()*.18;a.shot=0}
 }
 return u;
}


function trace(i,target,ray){
 const p=players[i],w=p.w,g=guns[w],o=eyes(p),dir=aimDir(p.yaw,p.pitch+p.punch);
 // Client rays are accepted only at the simulated eye and matching rotation.
 if(ray){
  if(!validVector(ray.rayOrigin)||!validVector(ray.rayDir))return;
  const origin=vec(...ray.rayOrigin),direction=vec(...ray.rayDir).normalize();
  if(origin.distanceTo(o)>.65||direction.dot(dir)<.998)return;
  dir.copy(direction);
 }
 const right=vec(Math.cos(p.yaw),0,-Math.sin(p.yaw)),up=right.clone().cross(dir);
 const velocity=Math.min(1,Math.hypot(p.vx,p.vz)/6);
 const spread=g.spread*(1+velocity*.66+(p.ground?0:1.5))*(1-.31*p.c)*(1-p.ads*[.83,.34,.997][w]);
 const ev={type:'shot',out:[],id:game.id,round:game.r,i,w,origin:o.toArray(),rays:[],hits:{},damage:0,headshot:false};
 if(deathmatch())game.safe[i]=0;
 const heads=new Set();
 for(let n=0;n<g.pellets;n++){
  const r=w===1?(n===0?0:spread*(.47+rand()*.53)):Math.sqrt(rand())*spread;
  const a=w===1?n*1.0472+rand()*.42:rand()*2*pi;
  const rayDir=dir.clone().addScaledVector(right,Math.cos(a)*r).addScaledVector(up,Math.sin(a)*r).normalize();
  const wall=wallRay(o,rayDir);
  let nearest=wall.t,hitIndex=-1,head=false;
  for(let j=0;j<players.length;j++){
   const victim=players[j];
   if(j===i||victim.hp<=0||protectedPlayer(j)||online()&&victim.team===p.team)continue;
   const pos=online()?target[j]:target;
   const hitbox=rayPlayer(o,rayDir,pos,nearest,online()?.046:0);
   if(hitbox.t<nearest){nearest=hitbox.t;hitIndex=j;head=hitbox.head}
  }
  const end=o.clone().addScaledVector(rayDir,nearest);
  if(hitIndex>=0){
   const amount=head?g.head:g.body;
   if(head)heads.add(hitIndex);
   ev.damage+=amount;ev.headshot||=head;ev.hits[hitIndex]=(ev.hits[hitIndex]||0)+amount;
  }
  ev.rays.push([...end.toArray(),hitIndex>=0?(head?3:2):wall.box?1:0]);
 }
 let killed=false;
 for(const [key,amount] of Object.entries(ev.hits)){
  if(game.tdm&&game.s[p.team]>=TEAM_GOAL||game.ffa&&game.stats[i][0]>=GOAL)break;
  const victim=players[key];victim.hp=Math.max(0,victim.hp-amount);
  const j=Number(key);
  damageCredit[j].add(i);
  if(!victim.hp){
   killed=true;elimination(i,j,w,heads.has(j));ev.out.push([j,heads.has(j),game.streaks[i]]);
  }
  const ai=online()?minds[key]:i===0?bot:null;
  if(ai&&!victim.slide&&!ai.dodge&&rand()<levels[online()?1:difficulty].dodge)ai.dodge=.33;
 }
 ev.kill=killed;
 // Only a decisive shot carries a finish ID. Resolve it before any loadout changes.
 const decisive=killed&&(game.tdm?game.s[p.team]>=TEAM_GOAL:game.ffa?game.stats[i][0]>=GOAL:!online()||!liveOn(1-p.team).length);
 if(decisive){
  ev.finish=game.skins[i][w];
 }
 showShot(ev);if(role==='host')send(ev);
 if(deathmatch()){
  if(game.tdm&&game.s[p.team]>=TEAM_GOAL)finishRace(p.team);
  else if(game.ffa&&game.stats[i][0]>=GOAL)finishRace(i);
  else if(killed)snapshot();
  return;
 }
 if(decisive){
  game.lastGun=w;
  endRound(online()?p.team:i,ev.headshot,'kill');
 }else if(killed)snapshot();
}
function step(p,u,dt,replay=false,packet=null){
 if(p.hp<=0)return null;
 p.yaw=u.yaw;p.pitch=u.pitch;
 const active=game.phase==='live';
 if((active||game.phase==='ready')&&p.w!==u.w){
  p.w=u.w;p.load=0;p.ads=0;p.draw=.2;
  if(!replay&&p===me())sfx('click');
 }
 const g=guns[p.w];
 p.draw=Math.max(0,p.draw-dt);p.cd=Math.max(0,p.cd-dt);p.punch=approach(p.punch,0,10,dt);
 p.ads=approach(p.ads,(p.load||p.draw)?0:u.ads,17,dt);
 if(!active)return null;
 if(u.use&&!replay&&role!=='guest')world.interact(arena,p,players);
 move(p,u,dt,!replay);
 if(p.load>0){
  p.load=Math.max(0,p.load-dt);
  if(!p.load)p.ammo[p.w]=g.cap;
  return null;
 }
 if((u.r||u.fire&&!p.ammo[p.w])&&p.ammo[p.w]<g.cap){
  p.load=g.reload;if(!replay)soundAt(p,'reload');return null;
 }
 if(!u.fire||p.cd>0||p.draw||!p.ammo[p.w])return null;
 p.ammo[p.w]--;p.cd=g.interval;
 const ray={rayOrigin:eyes(p).toArray(),rayDir:aimDir(p.yaw,p.pitch+p.punch).toArray()};
 if(!replay){
  if(p===me())fireFeedback(p);
  if(role!=='guest')trace(players.indexOf(p),packet?rewind(u.stamp):online()?players:foeOf(p),packet);
 }
 p.punch=Math.min(.17,p.punch+g.kick*(1-.4*p.ads)*(1-.36*p.c));
 return ray;
}
function foeOf(p){return p===players[0]?players[1]:players[0]}

// Match slots stay fixed until everyone returns to the lobby, even when a
// disconnected guest is replaced. Bot paths, aim and trigger timers are private.
let minds=[],botClock=0;
const liveOn=team=>players.filter(p=>p.team===team&&p.hp>0);
// Match totals have the same stable indices as the authoritative roster.
// Damage credit belongs to the victim's current life, not the entire match.
const GOAL=20,RESPAWN=3,PROTECT=1.6;
const deathmatch=()=>!!(game?.ffa||game?.tdm);
const TEAM_GOAL=40;
let damageCredit=[],scoreKey='',eliminationNote='';
function newTotals(){
 game.stats=players.map(()=>[0,0,0]);
 game.streaks=players.map(()=>0);
 game.skins=players.map((p,i)=>cleanSkins(lineup[i]?.skins));
 game.frags=0;
 if(deathmatch()){
  game.revive=players.map(()=>0);
  game.safe=players.map(()=>1);
 }
}
function protectedPlayer(i){
 return deathmatch()&&game.phase==='live'&&game.safe[i]>game.t&&players[i]?.hp>0;
}
function seatName(i){return players[i]?.name||(i===0?'You':'Bot')}
function elimination(i,j,w,head){
 const s=game.stats;
 s[i][0]++;s[j][1]++;game.frags++;
 if(game.tdm)game.s[players[i].team]++;
 game.streaks[i]++;game.streaks[j]=0;
 for(const helper of damageCredit[j]){
  if(helper!==i&&helper!==j)s[helper][2]++;
 }
 damageCredit[j].clear();
 if(deathmatch()){
  game.revive[j]=game.t+RESPAWN;
  game.safe[j]=0;
 }
}

function spawnChoices(m){return m.respawns}
function soloSpawn(i,w=0){
 const others=players.filter((p,k)=>k!==i&&p.hp>0);
 let best=-Infinity,point;
 for(const n of spawnChoices(arena)){
  const at=vec(n.x,1.65,n.z);
  let near=50,seen=0;
  for(const p of others){
   const d=dist(n,p);near=Math.min(near,d);
   if((!game.tdm||p.team!==lineup[i].team)&&sight(eyes(p),at))seen+=1+Math.max(0,1-d/16);
  }
  const score=near-6*seen+(game.tdm?clamp((lineup[i].team?1:-1)*n.x/arena.sx,-1,1)*7:0)+(near<5?-55:0)+rand()*1.2;
  if(score>best){best=score;point=n}
 }
 const v=lineup[i],{x,z}=point;
 return Object.assign(spawn(0,w),{x,z,yaw:Math.atan2(x,z),team:game.tdm?v.team:i,ai:!!v.ai,name:v.name});
}
function spawnAll(){
 players=[];minds=[];botClock=0;
 lineup.forEach((v,i)=>{players.push(soloSpawn(i,v.ai?i%3:0));minds.push(v.ai?brain():null)});
}

function respawns(){
 let changed=false;
 for(let i=0;i<players.length;i++){
  const p=players[i];
  if(p.hp||game.t<game.revive[i])continue;
  players[i]=soloSpawn(i,p.ai?(i+game.stats[i][1])%3:p.w);
  game.safe[i]=game.t+PROTECT;game.revive[i]=0;
  if(p.ai)minds[i]=brain();
  resetView(i);changed=true;
 }
 if(changed)snapshot();
}
function finishRace(winner){
 game.winner=winner;game.phase='break';game.reason='target';game.t=2.45;
 syncPhase();snapshot('roundEnd');
}
function spawnTeam(){
 const used=[0,0],sides=counts(lineup),old=players;
 players=lineup.map((v,i)=>{
  const p=spawn(v.team,v.ai?[0,1,0,2,0][(i+game.r-1)%5]:old[i]?.w??0);
  const seat=used[v.team]++;
  p.z+=(seat-(sides[v.team]-1)/2)*.91;
  return Object.assign(p,{team:v.team,ai:!!v.ai,name:v.name});
 });
 minds=lineup.map(v=>v.ai?brain():null);botClock=0;
}
function onlineBots(dt){
 botClock+=dt;if(botClock<1/40)return;
 const elapsed=Math.min(.05,botClock);botClock=0;
 for(const [i,p] of players.entries()){
  if(!p.ai||p.hp<=0||game.phase!=='live')continue;
  const a=minds[i];a.seekTime=(a.seekTime||0)-elapsed;
  if(a.seekTime<=0||!players[a.target]?.hp){
   a.seekTime=.17+rand()*.12;
   let best=Infinity,index=-1;
   players.forEach((q,j)=>{
    if(q.hp<=0||p.team===q.team||protectedPlayer(j))return;
    const cost=dist(p,q)+(sight(eyes(p),eyes(q))?0:65)-(j===a.target?2.5:0);
    if(cost<best){index=j;best=cost}
   });
   if(index!==a.target){a.target=index;a.visible=0;a.goal=0;a.repath=0}
  }
  if(!players[a.target]){step(p,{x:0,f:0,ads:0,c:0,w:p.w,yaw:p.yaw,pitch:p.pitch},elapsed);continue}
  const cmd=think(p,players[a.target],elapsed,a,1);
  step(p,cmd,elapsed);
 }
}
function timeoutSide(){
 if(!online())return players[0].hp===players[1].hp?-1:players[0].hp>players[1].hp?0:1;
 const a=liveOn(0),b=liveOn(1),hp=list=>list.reduce((n,p)=>n+p.hp,0);
 const diff=a.length-b.length||hp(a)-hp(b);
 return diff>0?0:diff<0?1:-1;
}

let phaseText='',phaseSub='',count=-1,lastFrame=now(),matchId=0;

function newRound(){
 world.resetDevices(arena);
 game.r++;game.phase='ready';game.t=3;game.winner=-1;game.head=false;game.reason='';
 if(game.ffa)spawnAll();else if(online())spawnTeam();else players=[spawn(0,players[0]?.w??0),spawn(1,[0,1,0,2,0][(game.r-1)%5])];
 if(game.r===1)newTotals();
 damageCredit=players.map(()=>new Set());
 bot=brain();clearRound();syncPhase();snapshot();
}
function begin(){
 previousMap=mapId;matchId++;game={id:matchId,r:0,s:[0,0],ffa:online()&&freeMode,tdm:online()&&teamRace};players=[];local=0;
 enterGame();newRound();
}

function endRound(i,head,reason){
 if(game.phase!=='live')return;
 if(i>=0)game.s[i]++;
 game.winner=i;game.head=head;game.reason=reason;game.phase='break';game.t=2.45;
 syncPhase();snapshot('roundEnd');
}

// Environmental deaths are recorded by the authority, once per life.
function environment(dt){
 world.advanceDevices(arena,players,dt);
 let changed=false;
 for(const [i,p] of players.entries()){
  const cause=world.hazard(arena,p,dt);
  if(!cause)continue;
  game.stats[i][1]++;game.streaks[i]=0;damageCredit[i].clear();game.frags++;changed=true;
  p.burn=p.cooled=p.ride=0;

  if(role==='host')send({type:'hazard',id:game.id,round:game.r,i,cause});
  if(deathmatch()){game.revive[i]=game.t+RESPAWN;game.safe[i]=0}
  else if(!online()||!liveOn(p.team).length){endRound(online()?1-p.team:1-i,false,cause);return}
 }
 if(changed)snapshot();
}
function advance(dt){
 if(role!=='guest'&&game.phase==='live'){
  environment(dt);
  if(game.phase!=='live')return;
 }
 if(deathmatch()&&game.phase==='live'){
  game.t+=dt;
  if(role==='host')respawns();
  return;
 }
 if(role==='guest'){game.t=Math.max(0,game.t-dt);return}
 game.t-=dt;
 if(game.t>0)return;
 if(game.phase==='ready'){game.phase='live';game.t=deathmatch()?0:LIMIT;syncPhase();snapshot()}
 else if(game.phase==='live')endRound(timeoutSide(),false,'time');
 else if(game.phase==='break'){
  if(deathmatch()||game.s.includes(5)){game.phase='end';game.t=0;syncPhase();snapshot();if(hosting)openBallot()}
  else newRound();
 }
}

// A room has stable participant IDs. The host alone changes teams and creates
// the match roster. A human joining a lobby always takes priority over a bot.
const sideNames=['Alpha','Bravo'];
let teamSize=1,fillMode='off',members=[],lineup=[],selfId=0,nextMember=1,swapFrom=null,revision=0,awaitingVote=null;
const selfMember=()=>members.find(m=>m.id===selfId);
const humanCount=side=>members.filter(m=>m.team===side).length;
const ourSide=()=>me()?.team??selfMember()?.team??0;
const cleanName=s=>typeof s==='string'?s.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,14):'';

function member(id,name,team){
 let label=cleanName(name)||'Player '+(id+1);
 if(members.some(m=>m.name===label))label=label.slice(0,10)+' #'+(id+1);
 return {id,name:label,team,ready:false,skins:[0,0,0]};
}
function updateSkins(id,values){
 const player=members.find(p=>p.id===id);if(!player)return;
 const skins=player.skins=cleanSkins(values);const i=lineup.findIndex(p=>p.id===id);
 if(i<0||!game?.skins)return;
 lineup[i].skins=game.skins[i]=skins;
 if(actors[i])remotePaint(actors[i],i);snapshot('loadout');
}

function cleanSkins(v){
 return [0,1,2].map(i=>Number.isInteger(v?.[i])&&v[i]>=0&&v[i]<6?v[i]:0);
}
// Only the authority resolves the vote and chooses the next map.
let votes=new Map(),voteEnds=0;
function openBallot(){
 votes.clear();voteEnds=now()+10;
 broadcastVotes();
}
function castVote(id,d){
 if(game?.phase!=='end'||d.id!==game.id||!members.some(m=>m.id===id)||!Number.isInteger(d.map)||!choices[d.map])return;
 votes.set(id,d.map);broadcastVotes();
}
function broadcastVotes(){
 const tally=choices.map(()=>0);
 for(const m of members)if(votes.has(m.id))tally[votes.get(m.id)]++;
 const state={type:'votes',owner,id:game.id,tally,total:members.length,wait:members.length===1||tally.reduce((s,n)=>s+n,0)===members.length?0:Math.max(0,voteEnds-now())};
 for(const link of links.values())if(link.joined)write(link,{...state,mine:votes.get(link.id)});
 showBallot({...state,mine:votes.get(0)});
}
function nextArena(){
 const scores=choices.map(()=>0);
 for(const m of members)if(votes.has(m.id))scores[votes.get(m.id)]++;
 const top=Math.max(...scores),tied=scores.map((v,i)=>v===top?i:-1).filter(i=>i>=0);
 if(top){
  const choice=tied[Math.floor(rand()*tied.length)];
  selectMap(choice===names.length?world.drawMap(previousMap):choice);
 }
 votes.clear();
}

let freeMode=false,slotsFFA=8;
let teamRace=false;

function deathmatchList(){
 const list=members.map((v,i)=>({...v,team:i}));
 if(fillMode==='full')while(list.length<slotsFFA){
  const n=list.length-members.length+1;
  list.push({id:-n,name:'Bot '+n,team:list.length,ai:true,ready:true});
 }
 return list;
}

function plannedTeams(){
 if(freeMode)return deathmatchList();
 const list=members.map(m=>({...m})),target=teamSize===1||fillMode==='off'?0:fillMode==='balance'?Math.max(humanCount(0),humanCount(1)):teamSize;
 let n=0;
 for(let team=0;team<2;team++){
  for(let j=humanCount(team);j<target;j++){
   n++;list.push({team,id:-n,ai:true,name:'Bot '+n,ready:true});
  }
 }
 return list;
}
function counts(list){return [0,1].map(team=>list.filter(m=>m.team===team).length)}

function broadcastLobby(changed=false,note=''){
 if(changed){
  revision++;swapFrom=null;
  for(const m of members)m.ready=false;
 }
 for(const link of links.values()){
  if(link.joined)write(link,{type:'lobby',map:mapId,capacity:teamSize,tdm:teamRace,free:freeMode,seats:slotsFFA,fill:fillMode,list:members,self:link.id,server:true,owner,revision,swapFrom,note});
 }
 renderLobby(note);
}
function updateLobby(id,d){
 const m=members.find(v=>v.id===id),n=d.value;
 if(!hosting||!m||game||d.revision!==revision)return;
 if(freeMode&&!['ready','fill','seats'].includes(d.action))return;
 switch(d.action){
  case 'seats':
   if(!freeMode||id!==owner||!Number.isInteger(n)||n<Math.max(2,members.length)||n>8)return;
   slotsFFA=n;break;
  case 'size':
   if(id!==owner||!Number.isInteger(n)||n<1||n>4||Math.max(humanCount(0),humanCount(1))>n)return;
   teamSize=n;if(n===1)fillMode='off';break;
  case 'fill':
   if(id!==owner||teamSize<2||freeMode&&n==='balance'||!['off','balance','full'].includes(n))return;
   fillMode=n;break;
  case 'random':{
   if(id!==owner)return;
   const shuffled=members.slice();
   for(let i=shuffled.length-1;i>0;i--){
    const j=Math.floor(rand()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
   }
   let first=rand()<.5?0:1;
   if(shuffled.every((v,i)=>v.team===(i+first)%2))first=1-first;
   shuffled.forEach((v,i)=>v.team=(i+first)%2);break;
  }
  case 'side':
   if(n!==1-m.team)return;
   if(humanCount(n)>=teamSize){
    swapFrom=id;
    for(const v of members)v.ready=false;
    revision++;broadcastLobby(false);return;
   }
   m.team=n;break;
  case 'swap':{
   const who=members.find(v=>v.id===swapFrom);
   if(swapFrom!==n||!who||who.team===m.team)return;
   [who.team,m.team]=[m.team,who.team];break;
  }
  case 'cancelSwap':
   swapFrom=null;broadcastLobby();return;
  case 'ready':
   if(n===true&&(swapFrom!==null||(freeMode?plannedTeams().length<2:counts(plannedTeams()).includes(0))))return;
   m.ready=n===true;
   broadcastLobby();
   if(members.every(v=>v.ready)){lineup=plannedTeams();begin()}
   return;
  default:return;
 }
 broadcastLobby(true,d.action==='random'?'Teams randomized. Ready up when you’re happy with your side.':'');
}

const links=new Map();
let lastSend=0,lastSnap=0,batch=[],pending=[],sequence=0,history=[],lastStamp=0;
const validVector=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);

function write(link,data){
 if(!link?.c.open)return;
 try{link.c.send(data)}catch{}
}
function send(data){for(const link of links.values())if(link.joined)write(link,data)}

// Compact numeric snapshots keep four-player teams practical for the host.
const numericFields='x y z yaw pitch vx vz vy c ads hp w cd load draw coyote walk punch slide runBlend slideBlend burn cooled carry ride prone lean front tail'.split(' ');
function pack(p){
 return [p.team,p.name,+p.ai,p.ammo,(+p.ground)|(p.sprinting<<1)|(p.crouchHeld<<2),...numericFields.map(k=>Math.round(p[k]*100000))];
}
function unpack(a){
 if(!Array.isArray(a)||a.length!==5+numericFields.length||!Number.isInteger(a[0])||a[0]<0||a[0]>7||!validVector(a[3])||!a.slice(4).every(Number.isFinite))return null;
 const p={team:a[0],name:cleanName(a[1]),ai:!!a[2],ammo:a[3],ground:!!(a[4]&1),sprinting:!!(a[4]&2),crouchHeld:!!(a[4]&4)};
 numericFields.forEach((k,i)=>p[k]=a[i+5]/100000);
 return Number.isInteger(p.w)&&guns[p.w]?p:null;
}

function snapshot(type='state'){
 if(role!=='host'||!connected||!game)return;
 lastSnap=now();
 const revision=[game.id,game.r,game.phase,game.frags,game.revive,game.safe,players.map(p=>+p.ai)].join('/');
 let packet,movement;
 for(const link of links.values()){
  if(!link.joined)continue;
  const slot=lineup.findIndex(v=>v.id===link.id);
  if(slot<0)continue;
  const same=type==='state'&&link.revisionSent===revision;
  if(same&&(link.c.dataChannel?.bufferedAmount||0)>24576)continue;
  packet??={type,g:game,p:players.map(pack),devices:world.packDevices(arena),stamp:lastSnap};
  if(same&&link.c.metadata?.compact&&lastSnap<link.refresh){
   movement??={type:'motion',devices:packet.devices,id:game.id,r:game.r,t:game.t,p:packet.p.map(row=>row.slice(3)),stamp:lastSnap};
   write(link,{...movement,ack:link.ack||0});
  }else{
   link.revisionSent=revision;link.refresh=lastSnap+1;
   write(link,{...packet,slot,ack:link.ack||0});
  }
 }
}

function rewind(stamp){
 const t=clamp(stamp-.037,now()-.235,now());
 let prev=null;
 for(const q of history){
  if(q.t>=t){
   if(!prev)return deathmatch()?q.positions.map((p,i)=>p.life===game.stats[i][1]?p:players[i]):q.positions;
   const f=clamp((t-prev.t)/Math.max(.001,q.t-prev.t),0,1);
   return q.positions.map((p,i)=>{
    const v=prev.positions[i];
    if(deathmatch()&&v.life!==game.stats[i][1])return players[i];
    return {x:mix(v.x,p.x,f),y:mix(v.y,p.y,f),z:mix(v.z,p.z,f),c:mix(v.c,p.c,f),
     yaw:lerpAngle(v.yaw,p.yaw,f),lean:mix(v.lean,p.lean,f),prone:mix(v.prone,p.prone,f),front:mix(v.front,p.front,f),tail:mix(v.tail,p.tail,f)};
   });
  }
  prev=q;
 }
 return players;
}

function applyInput(link,d){
 if(!game||game.id!==d.id||game.r!==d.r||!['live','ready'].includes(game.phase)||!Array.isArray(d.cmd)||d.cmd.length>48)return;
 const i=lineup.findIndex(v=>v.id===link.id),p=players[i];
 if(!p||p.ai||p.hp<=0||deathmatch()&&d.life!==game.stats[i][1])return;
 const t=now();link.credit=Math.min(.3,link.credit+(t-link.lastCredit)*1.03);link.lastCredit=t;
 for(const cmd of d.cmd){
  if(!Array.isArray(cmd)||cmd.length!==9||!cmd.every(Number.isFinite))continue;
  const [id,delta,yaw,pitch,x,f,flags,w,stamp]=cmd;
  if(!Number.isInteger(flags)||flags<0||flags>=768||!Number.isSafeInteger(id)||id<=link.ack||!Number.isInteger(w)||w<0||w>2||delta<=0||delta>.051)continue;
  link.ack=id;const dt=Math.min(link.credit,delta);link.credit-=dt;
  if(dt<.00001)continue;
  const u={yaw:yaw%(2*pi),pitch:clamp(pitch,-1.48,1.48),x:clamp(x,-1,1),f:clamp(f,-1,1),c:flags&1,sprint:!!(flags&2),j:!!(flags&4),fire:d.type==='fire'&&!!(flags&8)&&cmd===d.cmd.at(-1),r:!!(flags&16),use:!!(flags&64),prone:!!(flags&128),lean:(flags>>9)-(flags>>8&1),ads:(flags>>5)&1,w,stamp};
  step(p,u,dt,false,d);
  if(game.phase!=='live'&&game.phase!=='ready')break;
 }
}

// Dedicated room. All human inputs pass through the same validation path.
let owner=0,previous=now(),mapId=0,difficulty=1;
const hosting=true,connected=true,actors=[];
role='host';
const sfx=()=>{},soundAt=sfx,fireFeedback=sfx,showShot=sfx,resetView=sfx,enterGame=sfx,renderLobby=sfx,showBallot=sfx,syncPhase=sfx;
function selectMap(i){
 mapId=i;arena=maps[i];arena.walls??=arena.boxes.filter(b=>b.y1>0);
 if(!arena.nodes)graph(arena);
}
function clearRound(){
 history=[];local=-1;
 for(const link of links.values()){link.ack=0;link.credit=.18;link.lastCredit=now()}
}
function reset(){
 members=[];lineup=[];players=[];game=null;history=[];nextMember=0;local=-1;swapFrom=null;
 selectMap(config.map===names.length?world.drawMap(config.previous):Number.isInteger(config.map)&&maps[config.map]?config.map:0);
 freeMode=config.mode==='ffa';teamRace=config.mode==='tdm';
 teamSize=freeMode?4:[1,2,3,4].includes(config.size)?config.size:4;
 slotsFFA=8;fillMode='off';votes.clear();revision++;
}
function join(c,metadata){
 const reject=reason=>{c.send({type:'reject',reason});setTimeout(()=>c.close(),350);return false};
 if(!metadata?.arsenal||metadata.version!==32)return reject('Refresh the game before joining this server.');
 if(game)return reject('Match in progress. Join after the match.');
 if(members.length>=(freeMode?slotsFFA:teamSize*2))return reject('Room full.');
 const id=nextMember++,m=member(id,metadata.name,freeMode||humanCount(0)<=humanCount(1)?0:1);
 if(!members.length)owner=id;
 m.skins=cleanSkins(metadata.skins);members.push(m);
 links.set(c,{id,c,joined:true,lastPong:now(),nextPing:0,quota:150,stamp:now()});
 broadcastLobby(true);return true;
}
function leave(c){
 const link=links.get(c);if(!link)return;
 links.delete(c);members=members.filter(m=>m.id!==link.id);
 if(!members.length){reset();return}
 if(owner===link.id)owner=members[0].id;
 if(!game){broadcastLobby(true);return}
 if(game.phase==='end'){broadcastVotes();return}
 const i=lineup.findIndex(m=>m.id===link.id);
 if(i>=0){
  lineup[i]={...lineup[i],ai:true,name:'Bot '+(i+1)};
  players[i].ai=true;players[i].name=lineup[i].name;minds[i]=brain();snapshot();
 }
}
function message(c,d){
 const link=links.get(c);
 if(!link||!d||typeof d!=='object')return;
 const t=now();
 link.quota=Math.min(150,link.quota+(t-link.stamp)*90);link.stamp=t;
 if(--link.quota<0){leave(c);c.close();return}
 if(d.type==='ping'&&Number.isFinite(d.t)){write(link,{type:'pong',t:d.t});return}
 if(d.type==='pong'){link.lastPong=t;return}
 if(d.type==='bye'){leave(c);c.close();return}
 if(d.type==='fire'||d.type==='input'){applyInput(link,d);return}
 if(d.type==='lobbyAction')updateLobby(link.id,d);
 if(d.type==='paint')updateSkins(link.id,d.skins);
 if(d.type==='mapVote')castVote(link.id,d);
 if(d.type==='reopen'&&link.id===owner&&game?.phase==='end'&&game.id===d.id&&(t>=voteEnds||members.length===1||members.every(m=>votes.has(m.id)))){
  nextArena();game=null;players=[];lineup=[];clearRound();broadcastLobby(true);
 }
}
function tick(){
 const t=now(),elapsed=clamp(t-previous,0,.15);previous=t;
 for(const link of links.values()){
  if(t-link.lastPong>22){leave(link.c);link.c.close();continue}
  if(t>=link.nextPing){link.nextPing=t+2;write(link,{type:'ping',t})}
 }
 if(!game||game.phase==='end')return;
 advance(elapsed);
 if(game.phase==='end')return;
 if(game.phase==='live'){
  onlineBots(elapsed);
  history.push({t,positions:players.map(({x,y,z,c,yaw,lean,prone,front,tail},i)=>({x,y,z,c,yaw,lean,prone,front,tail,life:game.stats[i][1]}))});
  while(history.length&&history[0].t<t-.32)history.shift();
 }
 if(t-lastSnap>=1/30-.001)snapshot();
}
reset();
return {join,leave,message,tick,status:()=>({count:links.size,phase:game?.phase||'Lobby',map:names[mapId]})};

}
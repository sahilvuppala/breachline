// Standard Gamepad layout. View is a held layer so direct weapon slots and
// every movement/look direction can be bound even on a 16-button controller.
const defaults={
 forward:18,back:19,left:16,right:17,lookUp:22,lookDown:23,lookLeft:20,lookRight:21,
 jump:0,crouch:1,prone:11,sprint:10,autoRun:42,peekLeft:4,peekRight:5,
 fire:7,aim:6,reload:2,use:12,inspect:15,prev:14,next:3,
 rifle:32,shotgun:34,sniper:35,scores:13,pause:9
};
const ids=Object.keys(defaults),codes=['A','B','X','Y','LB','RB','LT','RT','View','Menu','LS','RS','↑','↓','←','→',
 'LS ←','LS →','LS ↑','LS ↓','RS ←','RS →','RS ↑','RS ↓'];
const sony=['×','○','□','△','L1','R1','L2','R2','Share','Options','L3','R3',...codes.slice(12)];
const tuning={padSense:['Look sensitivity',1,.2,3],padAds:['ADS sensitivity',.85,.2,3],
 leftDead:['Left deadzone',.15,.05,.45],rightDead:['Right deadzone',.12,.05,.45]};
const $=id=>document.getElementById(id);
const store='breachline.gamepad.v1';
const valid=n=>Number.isInteger(n)&&n>=0&&n<56&&n%32<24&&n%32!==8;
const focus=b=>{if(b){b.focus({preventScroll:true});b.scrollIntoView({block:'nearest',inline:'nearest'})}};
function update(el){
 for(const type of ['input','change'])el.dispatchEvent(new Event(type,{bubbles:true}));
}
export function createController(api){
 const names={...api.labels,pause:'Pause',lookLeft:'Look left',lookRight:'Look right',lookUp:'Look up',lookDown:'Look down'};
 const values={},rows={},down=new Float32Array(24),prev=new Float32Array(24),actions={};
 let bindings={...defaults},active=false,device=-1,capture='',blocked=false,mode='',typing=null;
 let buttons=codes;
 const display=n=>(n>=32?buttons[8]+' + ':'')+buttons[n%32];
 let repeat=0,lastDir=-1,armed=true,viewTap=false;
 const options={};
 function load(saved){
  for(const [id,[,initial,min,max]] of Object.entries(tuning)){
   const value=saved?.[id];
   options[id]=Number.isFinite(value)&&value>=min&&value<=max?value:initial;
  }
  const b=saved?.bindings;
  if(b&&ids.every(id=>valid(b[id]))&&new Set(ids.map(id=>b[id])).size===ids.length)
   for(const id of ids)bindings[id]=b[id];
 }
 try{load(JSON.parse(localStorage.getItem(store)))}catch{load(null)}
 function save(){
  try{localStorage.setItem(store,JSON.stringify({...options,bindings}))}
  catch{$('padHint').textContent='Storage unavailable. Changes apply until reload.'}
 }
 function refresh(msg){
  for(const id of ids){
   const b=rows[id];
   b.textContent=id===capture?'Press…':display(bindings[id]);
   b.classList.toggle('listening',id===capture);
   b.ariaLabel=names[id]+', '+b.textContent;
  }
  for(const id of Object.keys(tuning)){
   $(id).value=options[id];$(id+'Num').value=options[id].toFixed(2);
  }
  $('padHint').textContent=msg||(capture?'Press a button or tilt a stick for '+names[capture]+'. Tap '+buttons[8]+' alone to cancel.':
   'Select a binding. Hold '+buttons[8]+' for a second layer. Conflicts swap assignments. Hold '+display(bindings.peekLeft)+' or '+display(bindings.peekRight)+' to peek.');
 }
 for(const [id,[name,,min,max]] of Object.entries(tuning)){
  const field=document.createElement('div');
  field.innerHTML='<label for="'+id+'">'+name+'<output id="'+id+'Num"></output></label><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+(min===.05?.01:.05)+'">';
  document.querySelector('.padTuning').append(field);
  $(id).oninput=()=>{options[id]=+$(id).value;$(id+'Num').value=options[id].toFixed(2);save()};
 }
 for(const id of ids){
  const row=document.createElement('div'),b=rows[id]=document.createElement('button');
  row.className='bind';row.textContent=names[id];row.append(b);$('padBindings').append(row);
  b.dataset.pad=id;
  b.onclick=()=>{capture=capture===id?'':id;armed=false;viewTap=false;refresh()};
 }
 function cancel(){if(capture){capture='';refresh()}}
 function reset(){bindings={...defaults};load(null);capture='';refresh('Controller defaults restored.');save()}
 refresh();
 function remap(){
  if(!armed){armed=!down.some(n=>n>.4);return}
  if(down[8]&&!prev[8])viewTap=true;
  if(viewTap&&!down[8]){cancel();return}
  let best=-1;
  for(let i=0;i<24;i++)if(i!==8&&down[i]>.58&&(best<0||down[i]>down[best]))best=i;
  if(best<0)return;
  const code=best+(down[8]?32:0),other=ids.find(k=>bindings[k]===code);
  if(other)bindings[other]=bindings[capture];
  bindings[capture]=code;
  const note=other&&other!==capture?'Swapped '+names[capture]+' and '+names[other]+'.':names[capture]+' saved.';
  capture='';blocked=true;refresh(note);save();
 }
 function clear(){
  blocked=down.some(n=>n>.22);
  for(const id of ids)actions[id]=0;
 }
 function connect(g){
  if(!g||device!==-1||g.connected===false)return;
  if(g.mapping!=='standard'){$('padState').textContent='Use a standard-mapped gamepad.';return}
  device=g.index;
  buttons=/054c|dualshock|dualsense|playstation/i.test(g.id)?sony:codes;
  refresh();
  $('padState').textContent='Connected · '+g.id.slice(0,58);
 }
 function disconnect(index){
  if(index!==device)return;
  device=-1;down.fill(0);prev.fill(0);clear();cancel();endText(false);
  $('padState').textContent='Disconnected · Press a button to reconnect';
  const wasActive=active;native();
  if(wasActive)api.disconnect();
  detect();
 }
 function detect(){
  try{for(const g of navigator.getGamepads?.()||[])connect(g)}catch{$('padState').textContent='Gamepad access unavailable'}
 }
 $('padState').textContent='Press a controller button to connect';
 addEventListener('gamepadconnected',e=>connect(e.gamepad));
 addEventListener('gamepaddisconnected',e=>disconnect(e.gamepad.index));
 detect();
 function native(){
  if(!active)return;
  active=false;mode='';clear();api.switchInput();
  document.body.classList.remove('usingPad');$('padBar').hidden=true;
 }
 function startText(el){
  typing=el;
  const color=el.type==='color',box=$('padKeyboard').firstElementChild;
  const chars=color?'0123456789ABCDEF':'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const out=document.createElement('output');box.replaceChildren(out);
  let text=color?'':el.value;
  const show=()=>{out.textContent=(color?'#':'')+text+'_'};
  show();
  for(const ch of [...chars,'Erase','Clear','Done']){
   const b=document.createElement('button');b.textContent=ch;
   if(ch.length>1)b.className='wide';
   b.onclick=()=>{
    if(ch==='Done'){endText(true,text);return}
    if(ch==='Erase')text=text.slice(0,-1);
    else if(ch==='Clear')text='';
    else if(text.length<(color?6:el.maxLength))text+=ch;
    show();
   };
   box.append(b);
  }
  $('padKeyboard').hidden=false;focus(box.querySelector('button'));
 }
 function endText(ok,text){
  if(!typing)return;
  const el=typing;typing=null;$('padKeyboard').hidden=true;
  if(ok&&(el.type!=='color'||text.length===6)){
   el.value=(el.type==='color'?'#':'')+text;update(el);
  }
  focus(el.id==='customAccent'?$('swatch'):el);
 }
 function menu(panel,dt,t){
  const just=i=>down[i]&&!prev[i];
  const root=$(typing?'padKeyboard':panel==='editor'?'hudEditor':panel||'menu');
  const changed=mode!==panel;
  if(changed){
   mode=panel;
   $('padBar').hidden=false;
   const hint=panel==='editor'?'↕ Select   ↔ Adjust   RS Move   A Choose   B Cancel':
    '↕ Move   ↔ Adjust   A Select   B Back   RS '+(panel==='locker'?'Rotate':'Scroll');
   $('padBar').textContent=hint.replace(' A ',' '+buttons[0]+' ').replace(' B ',' '+buttons[1]+' ');
  }
  const dx=down[21]-down[20],dy=down[23]-down[22];
  if((dx||dy)&&!typing)api.scroll(panel,dx,dy,dt);
  const dir=down[12]||down[18]>.55?12:down[13]||down[19]>.55?13:down[14]||down[16]>.55?14:down[15]||down[17]>.55?15:-1;
  const step=dir>=0&&(dir!==lastDir||t>=repeat);
  if(step)repeat=t+(dir===lastDir?.105:.36);
  lastDir=dir;
  if(!changed&&!step&&!just(0)&&!just(1)&&!just(4)&&!just(5))return;
  if(just(1)){
   if(typing)endText(false);else api.back(panel);
   return;
  }
  if(!typing&&panel==='settings'&&(just(4)||just(5))){
   const tabs=[...$('settingsTabs').children];
   tabs[(tabs.findIndex(b=>b.classList.contains('on'))+(just(5)?1:tabs.length-1))%tabs.length].click();
   return;
  }
  const controls=[...root.querySelectorAll('button,input:not([readonly]),select')].filter(b=>!b.disabled&&b.tabIndex>=0&&b.getClientRects().length);
  if(!controls.length)return;
  const el=document.activeElement,index=controls.indexOf(el);
  if(index<0){
   const preferred={menu:api.online()?'host':'start',pause:'resume',finish:'again',ready:'enter',editor:'partChoice'};
   const first=$(preferred[panel||'menu']);
   focus(controls.includes(first)?first:controls[0]);return;
  }
  if(step){
   const n=dir===12||dir===14?-1:1;
   if(dir>=14&&el.type==='range'){
    if(n>0)el.stepUp();else el.stepDown();update(el);
   }else if(dir>=14&&el.tagName==='SELECT'){
    let i=el.selectedIndex+n;
    while(el.options[i]&&(el.options[i].disabled||el.options[i].hidden))i+=n;
    if(el.options[i]){el.selectedIndex=i;update(el)}
   }else{
    const stride=typing&&dir<14?6:1;
    focus(controls[(index+n*stride+controls.length)%controls.length]);
   }
  }else if(just(0)){
   if(el.id==='swatch'||el.type==='text'||el.type==='color')startText(el.id==='swatch'?$('customAccent'):el);
   else if(el.dataset.action)focus($('padTab'));
   else if(el.tagName!=='SELECT'&&el.type!=='range')el.click();
  }
 }
 function poll(dt,t){
  if(device<0||document.hidden)return;
  const g=navigator.getGamepads()[device];
  if(!g||!g.connected){disconnect(device);return}
  prev.set(down);
  for(let i=0;i<16;i++)down[i]=g.buttons[i]?.pressed||g.buttons[i]?.value>.5?1:0;
  for(let i=0;i<4;i+=2){
   const x=g.axes[i]||0,y=g.axes[i+1]||0,len=Math.hypot(x,y);
   const dead=i?options.rightDead:options.leftDead;
   const k=len<=dead?0:Math.min(1,(len-dead)/(1-dead))/len;
   down[16+i*2]=Math.max(0,-x*k);down[17+i*2]=Math.max(0,x*k);
   down[18+i*2]=Math.max(0,-y*k);down[19+i*2]=Math.max(0,y*k);
  }
  if(blocked){blocked=down.some(n=>n>.22);if(blocked)return}
  if(!active){
   if(!down.some(n=>n>.22))return;
   active=true;api.switchInput();mode='init';document.body.classList.add('usingPad');
  }
  if(capture){remap();return}
  if(!api.playing()){menu(api.panel(),dt,t);return}
  if(mode!=='play'){mode='play';$('padBar').hidden=true;endText(false)}
  for(const id of ids){
   const code=bindings[id],i=code%32;
   if(!down[i])values[i]=0;
   else if(!prev[i])values[i]=down[8]?32:0;
   const amount=values[i]===code-i?down[i]:0;
   const pressed=amount>.45&&!(actions[id]>.45)&&prev[i]<=.45;
   actions[id]=amount;
   if(pressed){api.press(id);if(!api.playing())break}
  }
  api.look((actions.lookRight-actions.lookLeft)*dt,(actions.lookDown-actions.lookUp)*dt,options);
 }
 return {poll,clear,native,reset,cancel,actions,get active(){return active},prompt:id=>display(bindings[id]),endText};
}

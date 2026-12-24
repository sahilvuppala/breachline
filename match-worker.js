// Keep the fixed-step room clock independent of the player's rendering load.
import {createArena} from './arena.js';
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
const sockets=new Map();
let room;
self.onmessage=e=>{
 const {type,id,d}=e.data;
 if(type==='start'&&!room){
  room=createArena(T,d);
  let previous=0;
  setInterval(()=>{
   room.tick();const time=performance.now();
   if(time-previous>500){previous=time;postMessage({type:'status',d:room.status()})}
  },1000/60);
  postMessage({type:'started'});return;
 }
 if(!room)return;
 if(type==='join'){
  const c={open:true,metadata:{compact:true},dataChannel:{bufferedAmount:0},send(data){
   if(c.open)postMessage({type:'send',id,d:data})
  },close(){if(!c.open)return;c.open=false;sockets.delete(id);postMessage({type:'close',id})}};
  sockets.set(id,c);room.join(c,d);return;
 }
 const c=sockets.get(id);if(!c)return;
 if(type==='message'){c.dataChannel.bufferedAmount=e.data.buffered||0;room.message(c,d)}
 if(type==='leave'){sockets.delete(id);c.open=false;room.leave(c)}
};

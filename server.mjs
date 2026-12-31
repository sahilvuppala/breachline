// Standalone, single-process regional server. All rooms are private and in memory.
// Run behind same-origin HTTPS for remote use. Localhost is the default.
import http from 'node:http';
import {readFile,readFileSync} from 'node:fs';
import {randomInt} from 'node:crypto';
import {WebSocketServer} from 'ws';
import * as Three from 'three';
import {createArena} from './arena.js';
const region=(process.env.REGION||'Local').replace(/[^\w .-]/g,'').slice(0,28)||'Local';
const rooms=new Map(),alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const source=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const html=source.replace('</head>','<meta name="breachline-region" content="'+region+'"></head>');
const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||8080);
const app=http.createServer((req,res)=>{
 const path=req.url.split('?')[0];
 res.setHeader('Cache-Control','no-store');
 if(['/controller.js','/minimap.js','/levels.js','/world.js','/navigation.js','/scenery.js','/arena.js','/match-worker.js'].includes(path)||path==='/visuals.js'||path==='/feedback.js'||/^\/assets\/[a-z-]+\.webp$/.test(path)){
  // Keep disk reads off the room's 60 Hz simulation loop.
  readFile(new URL('.'+path,import.meta.url),(error,data)=>{
   if(error){res.writeHead(404);res.end();return}
   res.writeHead(200,{'Content-Type':path.endsWith('.js')?'text/javascript':'image/webp'});res.end(data);
  });
  return;
 }
 if(path==='/health'){res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({region}));return}
 if(path==='/'||path==='/index.html'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(html);return}
 res.writeHead(404);res.end();
});
const io=new WebSocketServer({server:app,path:'/match',maxPayload:12288,perMessageDeflate:false});
function makeCode(){
 let code;
 do{code=Array.from({length:5},()=>alphabet[randomInt(alphabet.length)]).join('')}while(rooms.has(code));
 return code;
}
io.on('connection',(ws,req)=>{
 const origin=req.headers.origin;
 if(!origin||!['http://'+req.headers.host,'https://'+req.headers.host].includes(origin)||io.clients.size>96){ws.close(1008);return}
 let current,code,joined=false;
 const guard=setTimeout(()=>ws.terminate(),10000);
 const conn={
  get open(){return ws.readyState===1},
  metadata:{compact:true},dataChannel:ws,
  send(data){if(this.open){if(ws.bufferedAmount>256*1024)ws.terminate();else ws.send(JSON.stringify(data))}},
  close(){ws.close()}
 };
 const reject=reason=>{conn.send({type:'reject',reason});ws.close()};
 ws.on('error',()=>ws.terminate());
 ws.on('close',()=>{
  clearTimeout(guard);if(!current)return;
  current.leave(conn);if(!current.status().count&&rooms.get(code)===current)rooms.delete(code);
 });
 ws.on('message',(raw,binary)=>{
  if(binary||!conn.open)return ws.close(1003);
  let d;try{d=JSON.parse(raw.toString())}catch{return ws.close(1007)}
  if(joined){current.message(conn,d);return}
  if(current||d?.type!=='join'||typeof d.code!=='string'||!d.arsenal)return reject('Invalid request.');
  code=d.code;
  if(!code){
   if(rooms.size>=12)return reject('Server busy. Try again later.');
   code=makeCode();current=createArena(Three,d.config||{});rooms.set(code,current);
  }else current=rooms.get(code);
  if(!current)return reject('Room not found on this server.');
  conn.send({type:'room',code});
  joined=current.join(conn,d);
  if(joined)clearTimeout(guard);
 });
});
setInterval(()=>{for(const room of rooms.values())room.tick()},1000/60);
app.listen(port,host,()=>console.log('Breachline / '+region+' / http://'+host+':'+app.address().port+'/'));

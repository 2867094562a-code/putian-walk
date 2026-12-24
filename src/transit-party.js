import {legacyJourneys,linkedJourneys} from './journey-routes.js';

// Dedicated reliable, ordered RTC messages. Only the room host decides a trip.
export const RIDE_CHANNEL='putian-ride-v1';
// Passenger indices exactly match the model compounds, excluding the driver's
// seat; K699 omits two rows, while the ferry has twenty lower and eight upper seats.
export const rideSeatCount=step=>step?.kind==='ferry'?28:step?.kind==='bus'?(step.line==='K699'?11:15):0;
const known=new Map([...legacyJourneys,...linkedJourneys].map(route=>[route.id,route.steps.filter(step=>step.kind!=='walk').map(rideSeatCount)]));
const goodId=s=>typeof s==='string'&&/^[\w-]{1,80}$/.test(s);
const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const validLeg=(r,l)=>known.has(r)&&integer(l,0,known.get(r).length-1);
const hasSeat=(v,r,l)=>integer(v,0,(known.get(r)?.[l]??0)-1);
const MAX=8,LIMBO=12000,PREP_TIMEOUT=5000,LEAD=500;
const validKey=v=>typeof v==='string'&&/^\w{1,12}-[a-z0-9]{1,12}$/.test(v);

export function createRideParty({roomInfo,send,clock=()=>performance.now()}){
 let identity='', serial=0, ticket=0, version=0, received=0, local=null, notice='', response=null, source=null;
 let hostPrefix=Math.random().toString(36).slice(2,10)||'ride';
 const people=new Map(), groups=new Map(), gone=new Map(), seen=new Map();
 function reset(){
  people.clear();groups.clear();gone.clear();seen.clear();local=null;notice='';response=null;source=null;version=0;received=0;
 }
 function info(){
  const room=roomInfo();
  const key=room?room.self+'/'+(room.host||''):'';
  if(key!==identity){identity=key;reset();}
  return room;
 }
 function roomValid(r){return !!r&&goodId(r.self)&&goodId(r.host);}
 const members=g=>[...g.members].map(([id,m])=>({id,seat:m.seat,ver:m.ver,ack:g.phase!=='prepare'||g.acks.has(id),linked:!gone.has(id)}));
 function viewGroup(g){
  return {key:g.key,route:g.route,leg:g.leg,phase:g.phase,token:g.token,rev:g.rev,
    lead:g.phase==='running'?Math.max(0,Math.ceil(g.start-clock())):0,members:members(g)};
 }
 function put(p,data,r){
  if(p===r.self)return applyState(data);
  return send(p,data);
 }
 function publish(g,r,responseFor='',rid=0,message=''){
  g.rev=++version;
  const state=viewGroup(g);
  for(const p of [...g.members.keys()])put(p,['state',state,p===responseFor?rid:0,p===responseFor?message:''],r);
 }
 function result(p,id,message,r,g){
  if(g)publish(g,r,p,id,message);
  else put(p,['reply',id,message],r);
 }
 function applyState(msg){
  received++;
  if(msg[0]==='reply'){
   if(integer(msg[1],1,Number.MAX_SAFE_INTEGER)&&typeof msg[2]==='string'&&msg[2].length<=40){response={rid:msg[1],message:msg[2]};notice=msg[2];}
   return;
  }
  const [,v,rid,message]=msg;
  const r=roomInfo();
  if(!r||!v||!validKey(v.key)||!validLeg(v.route,v.leg)||!integer(v.rev,1,Number.MAX_SAFE_INTEGER)||
     !['boarding','prepare','running','skipped'].includes(v.phase)||!integer(v.token,0,Number.MAX_SAFE_INTEGER)||
     !integer(v.lead,0,LEAD)||!Array.isArray(v.members)||v.members.length<1||v.members.length>MAX||
     !v.members.some(m=>m.id===r.self)||v.members.some(m=>!goodId(m.id)||m.seat!==null&&!hasSeat(m.seat,v.route,v.leg)||!integer(m.ver,0,Number.MAX_SAFE_INTEGER)))return;
  if(!source||source.route!==v.route||source.leg!==v.leg||v.rev<=version&&r.host!==r.self)return;
  if(r.host!==r.self)version=v.rev;
  if(local?.key===v.key&&local.phase==='running'&&v.phase==='running')v.startAt=local.startAt;
  else v.startAt=clock()+v.lead;
  local=v;
  if(rid){response={rid,message};notice=message;}
  if(v.phase==='prepare'&&source.acked!==v.token){
   source.acked=v.token;
   command('ack',v.token);
  }
 }
 function remove(id,r){
  const g=groups.get(people.get(id));
  people.delete(id);
  if(!g)return;
  g.members.delete(id);g.acks.delete(id);
  if(!g.members.size){groups.delete(g.key);return;}
  if(g.phase==='prepare'){g.phase='boarding';g.acks.clear();}
  publish(g,r);
 }
 function invalid(p,rid,r,g){result(p,rid,'这趟车已离站',r,g);}
 function fromClient(p,msg,r){
  if(!goodId(p)||!r.ids.includes(p)||!Array.isArray(msg)||msg.length!==7||msg[0]!=='cmd')return;
  const [,op,rid,route,leg,arg,expect]=msg;
  if(!integer(rid,1,Number.MAX_SAFE_INTEGER)||!validLeg(route,leg)||rid<=(seen.get(p)??0))return;
  seen.set(p,rid);
  let g=groups.get(people.get(p));
  if(op==='board'){
   if(g?.route===route&&g.leg===leg){
    result(p,rid,'',r,g);return;
   }
   const previous=validKey(arg)?arg:'';
   if(g&&(g.key!==previous||g.route!==route||g.leg+1!==leg)){invalid(p,rid,r,g);return;}
   if(g)remove(p,r);
   g=[...groups.values()].find(x=>x.route===route&&x.leg===leg&&x.parent===previous&&x.phase==='boarding'&&x.members.size<MAX);
   if(!g){
    const key=hostPrefix+'-'+(++serial).toString(36);
    g={key,route,leg,parent:previous,phase:'boarding',members:new Map(),acks:new Set(),token:0,rev:0,start:0,limit:0};
    groups.set(key,g);
   }
   people.set(p,g.key);g.members.set(p,{seat:null,ver:rid,entry:rid});
   result(p,rid,'',r,g);return;
  }
  if(op==='leave'){
   if(g?.route===route&&g.leg===leg&&(g.key===expect||(!expect&&integer(arg,1,rid-1)&&g.members.get(p)?.entry===arg)))remove(p,r);
   result(p,rid,'',r,null);return;
  }
  if(op==='sync'){
   if(g?.route===route&&g.leg===leg&&g.key===expect)result(p,rid,'',r,g);
   else result(p,rid,'请返回站台重新上车',r,null);
   return;
  }
  if(!g||g.route!==route||g.leg!==leg||g.key!==expect){invalid(p,rid,r,null);return;}
  const m=g.members.get(p);
  if(op==='sit'||op==='stand'){
   if(g.phase==='prepare'||(g.phase==='running'&&clock()<g.start)){result(p,rid,'正在发车，请先坐稳',r,g);return;}
   if(op==='sit'&&!hasSeat(arg,route,leg)){result(p,rid,'请点一把客座椅',r,g);return;}
   if(op==='sit'&&[...g.members].some(([id,s])=>id!==p&&s.seat===arg)){result(p,rid,'这个座位有人了',r,g);return;}
   m.seat=op==='stand'?null:arg;m.ver=rid;
   result(p,rid,'',r,g);return;
  }
  if(op==='depart'){
   if(g.phase!=='boarding'){result(p,rid,'',r,g);return;}
   if([...g.members.values()].some(m=>m.seat===null)||[...g.members.keys()].some(id=>gone.has(id)||!r.links.includes(id)&&id!==r.self)){
    result(p,rid,'等同车旅伴坐好',r,g);return;
   }
   g.phase='prepare';g.token++;g.acks.clear();g.limit=clock()+PREP_TIMEOUT;
   result(p,rid,'',r,g);return;
  }
  if(op==='ack'&&g.phase==='prepare'&&arg===g.token&&m.seat!==null){
   g.acks.add(p);
   if(g.acks.size===g.members.size&&[...g.members.keys()].every(id=>id===r.self||r.links.includes(id)&&!gone.has(id))){
    g.phase='running';g.start=clock()+LEAD;publish(g,r);
   }
   return;
  }
  if(op==='skip'){
   if(g.phase==='running'&&clock()>=g.start+420)g.phase='skipped';
   result(p,rid,'',r,g);
  }
 }
 function command(op,arg=null,origin){
  const r=info();
  if(!roomValid(r)||r.self!==r.host&&!r.links.includes(r.host))return 0;
  const s=origin??source;if(!s||!validLeg(s.route,s.leg))return 0;
  const rid=++ticket;
  const expect=s.key??(local?.route===s.route&&local.leg===s.leg?local.key:null);
  const msg=['cmd',op,rid,s.route,s.leg,arg,expect];
  if(op==='board'){source={route:s.route,leg:s.leg,acked:0};local=null;notice='';response=null;}
  if(r.self===r.host)fromClient(r.self,msg,r);
  else if(!send(r.host,msg))return 0;
  return rid;
 }
 function handle(sender,msg){
  const r=info();
  if(!roomValid(r)||!r.ids.includes(sender)||!Array.isArray(msg))return;
  if(msg[0]==='cmd'&&r.self===r.host)fromClient(sender,msg,r);
  else if(sender===r.host&&r.self!==r.host&&['reply','state'].includes(msg[0]))applyState(msg);
 }
 function tick(){
  const r=info();
  if(!roomValid(r)||r.self!==r.host)return;
  const t=clock();
  for(const [id,key] of people){
   if(!r.ids.includes(id)){seen.delete(id);gone.delete(id);remove(id,r);continue;}
   if(id===r.self||r.links.includes(id)){
    if(gone.delete(id)){
     const g=groups.get(key);
     if(g)publish(g,r);
    }
    continue;
   }
   if(!gone.has(id)){
    gone.set(id,t);
    const g=groups.get(key);if(g)publish(g,r);
   }
   if(t-gone.get(id)>LIMBO){gone.delete(id);remove(id,r);}
  }
  for(const g of groups.values())if(g.phase==='prepare'&&t>g.limit){g.phase='boarding';g.acks.clear();publish(g,r);}
 }
 function snapshot(){
  const r=info(),connected=!!(roomValid(r)&&(r.host===r.self||r.links.includes(r.host)));
  return {self:r?.self??null,host:r?.host??null,ready:connected,joined:!!r,
    paired:!!r&&(r.ids.length>1||r.pending===true),received,local,notice,response,
    groups:r?.host===r?.self?[...groups.values()].map(viewGroup):[]};
 }
 function forget(){local=null;response=null;notice='';source=null;}
 return {command,handle,tick,snapshot,reset,forget};
}

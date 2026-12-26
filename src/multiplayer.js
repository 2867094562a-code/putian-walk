import styles from './multiplayer.css';
import { validateNickname } from './name-filter.js';
import { validSeatId,seatPacket,readSeatPacket,currentSeat } from './direct-p2p.js';
import { createRideParty,RIDE_CHANNEL } from './transit-party.js';
import { AVATAR_CHOICES,DEFAULT_AVATAR_ID,buildTravelerModel } from './avatar-designs.js';

const SCENES=Object.freeze({
 mazu:'湄洲妈祖祖庙',xinghua:'兴化府历史文化街区',guanghua:'南山广化寺',
 jiulihu:'九鲤湖',mulan:'木兰陂',shaolin:'莆田南少林寺'
});
const MAX=8,NET_HZ=12,CHANNEL='putian-walk-v1',NAME_KEY='putian-p2p-name-v1';
const AVATAR_KEY='putian-traveler-look-v1',LAST_ROOM_KEY='putian-last-room-v1';
const choices=new Map(AVATAR_CHOICES.map(item=>[item.id,item]));
const avatarId=id=>choices.has(id)?id:DEFAULT_AVATAR_ID;
const labelY=2.15;
function initialAvatar(){try{return avatarId(localStorage.getItem(AVATAR_KEY))}catch{return DEFAULT_AVATAR_ID}}
function saveAvatar(id){try{localStorage.setItem(AVATAR_KEY,id)}catch{}}
// Separate from the V8 pose and seat tuples. The channel is unordered and
// lossy, so prefer a monotonic revision and occasionally repeat the choice.
export function readAvatarPacket(data,previous,at){
 if(!Array.isArray(data)||data.length!==3||data[0]!=='a'||
    !Number.isSafeInteger(data[1])||data[1]<0||!choices.has(data[2])||
    (previous&&(data[1]<=previous.seq||at-previous.at<160)))return null;
 return {id:data[2],seq:data[1],at};
}
const validScene=s=>typeof s==='string'&&Object.prototype.hasOwnProperty.call(SCENES,s);
const validId=id=>typeof id==='string'&&/^[\w-]{1,80}$/.test(id);
const validCode=code=>typeof code==='string'&&/^[A-HJ-NP-Z2-9]{6}$/.test(code);
const now=()=>performance.now();
const safeDefault=()=>['游客'+(1000+Math.floor(Math.random()*9000)),'山海旅人','游客'].find(v=>validateNickname(v).ok)||'';
function initialName(){
 try{const saved=validateNickname(localStorage.getItem(NAME_KEY)||'');if(saved.ok)return saved.name;}
 catch{}
 return safeDefault();
}
function saveName(name){try{localStorage.setItem(NAME_KEY,name)}catch{}}
function write(el,t){if(el.textContent!==t)el.textContent=t}
function node(el,name,cls){const t=document.createElement(name);if(cls)t.className=cls;el.append(t);return t;}
function friendly(err){
 if(err?.message==='invalid_name')return '昵称未通过检查，请换一个。';
 if(err?.status===404)return '房间不存在或已结束，请向朋友确认邀请码。';
 if(err?.status===409)return '房间已满（最多 8 人）。';
 if(err?.status===429)return '操作太快，请稍等几秒再试。';
 if(err?.status===403)return '房间会话已失效，请重新加入。';
 if(err?.status===400)return '邀请码或昵称无效，请检查后再试。';
 if(err?.status===503)return '联机服务暂不可用，请稍后再试。';
 if(err?.message==='server_required'||err?.status===405)return '请从联机网址打开。';
 return '暂时连不上，请检查网络后重试。';
}
async function request(path,{method='GET',body,token,keepalive=false}={}){
 const q=token?'?token='+encodeURIComponent(token):'';
 const signal=typeof globalThis.AbortSignal?.timeout==='function'&&!keepalive?globalThis.AbortSignal.timeout(6000):undefined;
 const res=await fetch('/p2p/rooms'+path+q,{
  method,cache:'no-store',credentials:'same-origin',referrerPolicy:'no-referrer',keepalive,signal,
  headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined
 });
 let data;
 try{data=await res.json()}catch{throw Object.assign(new Error('server_required'),{status:res.status===404?405:res.status})}
 if(!res.ok)throw Object.assign(new Error(data?.error||'request_failed'),{status:res.status});
 if(!data||typeof data!=='object')throw new Error('server_required');
 return data;
}
function disposeLook(body){
 body.removeFromParent();
 const geometries=new Set(),materials=new Set();
 body.traverse(o=>{
  if(o.geometry)geometries.add(o.geometry);
  for(const m of Array.isArray(o.material)?o.material:[o.material])if(m)materials.add(m);
 });
 for(const g of geometries)g.dispose();
 for(const m of materials)m.dispose();
}
function createPreview(T,container){
 let renderer,scene,camera,figure,renderedId,unavailable=false;
 const resize=typeof ResizeObserver==='function'?new ResizeObserver(()=>draw(renderedId)):null;
 function draw(id){
  if(!id||!renderer)return;
  const w=Math.min(240,container.clientWidth),h=Math.min(210,container.clientHeight);
  if(!w||!h)return;
  camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);renderer.render(scene,camera);
 }
 function close(){
  resize?.disconnect();
  if(figure){disposeLook(figure);figure=null}
  if(renderer){renderer.domElement.remove();renderer.dispose();renderer.forceContextLoss();renderer=null}
  scene=null;camera=null;renderedId=null;
 }
 function show(id){
  if(unavailable)return false;
  try{
   if(!renderer){
    renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(1.35,window.devicePixelRatio||1));
    container.append(renderer.domElement);
    scene=new T.Scene();camera=new T.PerspectiveCamera(36,1,.05,30);
    camera.position.set(1.55,1.4,-3.65);camera.lookAt(0,.94,0);
    const light=new T.DirectionalLight(0xffedcd,2.1);
    light.position.set(-2,4,-3);
    scene.add(new T.HemisphereLight(0xfff7dc,0x647791,2.0),light);
    resize?.observe(container);
   }
   if(renderedId!==id){
    if(figure)disposeLook(figure);
    figure=buildTravelerModel(T,{id}).body;scene.add(figure);
    renderedId=id;
   }
   draw(id);return true;
  }catch{unavailable=true;close();return false;}
 }
 return {show,close};
}
function labelTexture(T,name){
 const c=document.createElement('canvas');c.width=392;c.height=100;
 const ctx=c.getContext('2d');if(!ctx)return null;
 ctx.fillStyle='#153e3af5';ctx.strokeStyle='#e7e4c19e';ctx.lineWidth=3;
 ctx.beginPath();if(ctx.roundRect)ctx.roundRect(2,2,388,96,44);else ctx.rect(2,2,388,96);ctx.fill();ctx.stroke();
 ctx.font='600 34px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='#fff7e2';ctx.fillText(name,196,51,342);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}
function makeAvatar(T,name,color,id){
 const g=new T.Group();g.name='联机旅伴';
 const tag=new T.Sprite(new T.SpriteMaterial({map:labelTexture(T,name),transparent:true,depthWrite:false,toneMapped:false}));
 tag.position.set(0,labelY,0);tag.scale.set(1.63,.416,1);g.add(tag);
 const halo=new T.Mesh(new T.RingGeometry(.34,.365,28),new T.MeshBasicMaterial({color:0x82e2d0,side:T.DoubleSide,transparent:true,opacity:.66,depthWrite:false}));
 halo.rotation.x=-Math.PI*.5;halo.position.y=.018;g.add(halo);
 const a={
  group:g,tag,halo,phase:0,walk:0,sit:0,seatHeight:.48,name,yaw:0,avatarId:null,
  rename(n){if(n===this.name)return;this.name=n;tag.material.map?.dispose();tag.material.map=labelTexture(T,n);tag.material.needsUpdate=true},
  restyle(value){
   const next=avatarId(value);if(next===this.avatarId)return;
   const {body,arms,legs,shins}=buildTravelerModel(T,{id:next,color});
   if(this.body)disposeLook(this.body);
   this.avatarId=next;Object.assign(this,{body,arms,legs,shins});g.add(body);
  },
  dispose(){g.removeFromParent();if(this.body)disposeLook(this.body);tag.material.map?.dispose();tag.material.dispose();halo.geometry.dispose();halo.material.dispose()}
 };
 a.restyle(id);return a;
}
function gather(pc){
 if(pc.iceGatheringState==='complete')return Promise.resolve();
 return new Promise(resolve=>{
  let timer=0;
  const done=()=>{clearTimeout(timer);pc.removeEventListener('icegatheringstatechange',changed);resolve()};
  const changed=()=>{if(pc.iceGatheringState==='complete'||pc.signalingState==='closed')done()};
  pc.addEventListener('icegatheringstatechange',changed);
  timer=setTimeout(done,2800);
 });
}
const ERROR_OPEN='没连上旅伴，可以在原房间重试。';

export function initMultiplayer(T,{getPose=()=>null,getWorld=()=>null,setNotice=()=>{},prepare=()=>{},onClose=()=>{},onRoomExit=()=>{}}={}){
 let mount=document.getElementById('p2p-mount');
 if(!mount){mount=document.createElement('div');mount.id='p2p-mount';document.body.append(mount)}
 const style=document.createElement('style');style.textContent=styles;document.head.append(style);
 const trigger=node(mount,'button');trigger.type='button';trigger.id='p2p-open';trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-label','联机房间');trigger.setAttribute('aria-controls','p2p-dialog');
 trigger.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2ZM5 20v-1a7 5 0 0 1 14 0v1M6.5 9.5a2.6 2.6 0 1 0-2.6 2.6M17.5 9.5a2.6 2.6 0 1 1 2.6 2.6M5 14.8a3.8 3.8 0 0 0-3.1 3.7m17.1-3.7a3.8 3.8 0 0 1 3.1 3.7"/></svg><span>联机</span><small hidden></small>';
 const badge=trigger.lastElementChild;
 const dialog=document.createElement('dialog');dialog.id='p2p-dialog';dialog.setAttribute('aria-labelledby','p2p-title');document.body.append(dialog);
 dialog.innerHTML=`
 <button id="p2p-close" type="button" aria-label="关闭联机面板" autofocus>×</button>
 <div class="p2p-kicker">山海旅伴</div>
 <h2 id="p2p-title">和朋友一起逛</h2>
 <p class="p2p-lead">最多 8 人。连上后，同一景区里才能互相看到。</p>
 <details id="p2p-look" class="p2p-look">
  <summary><span>旅伴形象</span><strong id="p2p-look-current"></strong></summary>
  <div class="p2p-look-inner">
   <div id="p2p-look-preview" aria-hidden="true"><small id="p2p-look-fallback" hidden>预览暂不可用</small></div>
   <fieldset id="p2p-look-list"><legend class="p2p-sr">选择旅伴形象</legend></fieldset>
  </div>
  <p id="p2p-look-caption" aria-live="polite" aria-atomic="true"></p>
 </details>
 <p id="p2p-offline" role="status" aria-live="polite" hidden></p>
 <form id="p2p-form" novalidate>
  <div class="p2p-field"><label for="p2p-name">昵称</label><input id="p2p-name" type="text" maxlength="24" autocomplete="off" spellcheck="false" aria-describedby="p2p-feedback"></div>
  <section id="p2p-enter">
   <button id="p2p-create" type="button" class="p2p-main">创建房间 <span>→</span></button>
   <div class="p2p-field p2p-code"><label for="p2p-code">朋友的邀请码</label><div><input id="p2p-code" type="text" minlength="6" maxlength="6" placeholder="例如 A7KM2P" inputmode="text" autocapitalize="characters" autocomplete="off" spellcheck="false"><button id="p2p-join" type="submit">加入房间</button></div></div>
   <button id="p2p-rejoin" type="button" class="p2p-resume" hidden></button>
  </section>
  <section id="p2p-active" hidden>
   <div class="p2p-connection" id="p2p-connection">
    <p id="p2p-state" role="status" aria-live="polite" aria-atomic="true"></p>
    <button id="p2p-check" type="button" hidden>检查房间</button>
    <button id="p2p-retry" type="button" hidden>重试连接</button>
   </div>
   <div class="p2p-tools"><button type="submit" id="p2p-rename">保存昵称</button><button type="button" id="p2p-leave">离开房间</button></div>
   <div class="p2p-invite"><div><span>邀请码</span><strong id="p2p-number"></strong></div><button type="button" id="p2p-copy">复制邀请码</button></div>
   <div id="p2p-manual-copy" hidden><label for="p2p-code-to-copy">手动复制邀请码</label><input id="p2p-code-to-copy" readonly type="text" spellcheck="false" inputmode="none"></div>
   <div class="p2p-roster-head"><h3>同游名单</h3><span id="p2p-count"></span></div>
   <ul id="p2p-roster" aria-label="同游名单"></ul>
  </section>
 </form>
 <p id="p2p-feedback" role="status" aria-live="polite"></p>`;
 const $=s=>dialog.querySelector(s),form=$('#p2p-form'),name=$('#p2p-name'),code=$('#p2p-code'),
  create=$('#p2p-create'),join=$('#p2p-join'),rename=$('#p2p-rename'),leave=$('#p2p-leave'),feedback=$('#p2p-feedback'),
  retry=$('#p2p-retry'),checkRoom=$('#p2p-check'),rejoin=$('#p2p-rejoin'),stateLine=$('#p2p-state'),offline=$('#p2p-offline'),manualCopy=$('#p2p-manual-copy');
 const fields=[name,code,create,join,rename,leave,retry,checkRoom,rejoin];
 let room=null,busy=false,peerSerial=0,pollTimer=0,poseTimer=0,profilePending=false,rosterHash='',sendSeq=0,seatState='',seatClear=0;
 let lastCode='',lastArrival=-Infinity;
 try{const saved=sessionStorage.getItem(LAST_ROOM_KEY);if(validCode(saved))lastCode=saved}catch{}
 function rememberRoom(value){
  lastCode=validCode(value)?value:'';
  try{if(lastCode)sessionStorage.setItem(LAST_ROOM_KEY,lastCode);else sessionStorage.removeItem(LAST_ROOM_KEY)}catch{}
 }
 const peers=new Map(),assets=new Map();
 const looks=$('#p2p-look'),lookList=$('#p2p-look-list'),lookCap=$('#p2p-look-caption');
 const preview=createPreview(T,$('#p2p-look-preview'));
 let myLook=initialAvatar(),lookSeq=0;
 function walkAvailable(){return document.body.dataset.phase==='walk'&&!!cleanScene()}
 function renderLook(){
  const picked=choices.get(myLook);
  write($('#p2p-look-current'),picked.name);write(lookCap,picked.detail);
  for(const input of lookList.querySelectorAll('input'))input.checked=input.value===myLook;
  if(dialog.open&&looks.open)$('#p2p-look-fallback').hidden=preview.show(myLook);
 }
 for(const item of AVATAR_CHOICES){
  const label=node(lookList,'label');
  const input=node(label,'input');input.type='radio';input.name='p2p-look-option';input.value=item.id;
  write(node(label,'span'),item.name);
 }
 lookList.addEventListener('change',e=>{
  const picked=e.target?.value;if(!e.target.checked||!choices.has(picked)||picked===myLook)return;
  myLook=picked;lookSeq++;saveAvatar(myLook);renderLook();
  for(const p of peers.values())sendLook(p,true);
  render();
 });
 looks.addEventListener('toggle',()=>{if(looks.open&&dialog.open)renderLook();else preview.close()});
 renderLook();
 const rtc=typeof RTCPeerConnection==='function';
 const canUse=location.protocol!=='file:'&&rtc;
 const isOnline=()=>navigator.onLine!==false;
 const linked=p=>!!(isOnline()&&p&&!p.failed&&p.ch?.readyState==='open'&&
  !['disconnected','failed','closed'].includes(p.pc.connectionState));
 const rideLinked=p=>linked(p)&&p.rideCh?.readyState==='open';
 const ride=createRideParty({
  roomInfo:()=>room&&({
   self:room.playerId,host:room.hostId,ids:room.players.map(p=>p.id),pending:!room.checked,
   links:[...peers].filter(([,p])=>rideLinked(p)).map(([id])=>id)
  }),
  send(id,data){
   const peer=peers.get(id);if(!rideLinked(peer)||peer.rideCh.bufferedAmount>8192)return false;
   try{peer.rideCh.send(JSON.stringify(data));return true;}catch{return false;}
  }
 });
 let unloading=false;
 const tell=(text='',bad=false)=>{write(feedback,text);feedback.dataset.bad=String(bad)};
 name.value=initialName();
 function setBusy(v){busy=v;render()}
 function cleanScene(){const s=getPose()?.scene;return validScene(s)?s:null}
 function snapshot(){
  const live=[...peers.values()];
  return {
   inRoom:!!room,
   transport:room?(room.iceServers.length?'online':'lan'):null,
   count:room?.players.length||0,
   avatarId:myLook,
   connected:live.filter(linked).length,
   linkState:connectionSummary().kind,
   canRejoin:!!lastCode&&!room,
   canRetry:connectionSummary().retry,
   players:(room?.players||[]).map(p=>({name:p.name,scene:p.scene,self:p.id===room?.playerId,avatarId:p.id===room?.playerId?myLook:avatarId(peers.get(p.id)?.look?.id)})),
   ride:ride.snapshot(),
   peers:live.map(p=>{
    const a=assets.get(p.member.id), detail=currentSeat(p.sample,p.seat,now());
    return {name:p.member.name,avatarId:avatarId(p.look?.id),renderedAvatarId:a?.group.parent?a.avatarId:null,open:linked(p),linkState:peerStatus(p),lastPose:p.sample?
     {scene:p.sample.scene,x:p.sample.x,y:p.sample.y,z:p.sample.z,grounded:p.sample.grounded,
      seated:!!detail,seatId:detail?.id??null,seatHeight:detail?.h??null}:null,
     visible:!!a?.group.parent,seatBlend:a?.sit??0};
   })
  };
 }
 function peerStatus(p){
  if(!isOnline())return 'offline';
  if(linked(p))return 'connected';
  if(p?.failed||room?.blockedPeers.has(p?.member.id))return 'failed';
  return 'pending';
 }
 function connectionSummary(){
  if(!canUse||!isOnline())return {kind:'offline',text:room?'没有网络。房间还在等待恢复。':'当前离线。',retry:false};
  if(!room)return {kind:busy?'pending':'idle',text:'',retry:false};
  if(room.rejoining)return {kind:'pending',text:'正在用原邀请码重新连接…',retry:false};
  const count=room.players.filter(p=>p.id!==room.playerId).length,live=[...peers.values()],up=live.filter(linked).length;
  if(room.failed)return {kind:'pending',text:up?'名单暂时不能更新，已连上的旅伴仍可一起逛。':'房间暂时连不上，正在重试。',retry:true};
  if(!count&&!room.checked&&!room.hostId)return {kind:'pending',text:'已进房，正在查找旅伴…',retry:false};
  if(!count)return {kind:'waiting',text:'房间已准备好。把邀请码发给旅伴。',retry:false};
  const failed=live.filter(p=>p.failed).length+room.blockedPeers.size;
  if(failed)return {kind:'failed',text:up?`已连上 ${up} 位，有旅伴没连上。`:ERROR_OPEN,retry:true};
  if(up<count)return {kind:'pending',text:up?`已连上 ${up} 位，还有旅伴正在连接…`:'已进房，正在连接旅伴…',retry:false};
  return {kind:'connected',text:`已连上 ${up} 位旅伴。同景时可以互相看到。`,retry:false};
 }
 function viewModes(){
  form.hidden=!canUse;
  offline.hidden=canUse&&isOnline();
  if(!offline.hidden)write(offline,location.protocol==='file:'?'现在是单人试玩。联机请打开同一个联机网址。':!rtc?'当前浏览器不支持联机，仍可单人游览。':room?'当前没有网络。恢复后会检查你的房间。':'当前没有网络，仍可单人游览。');
  trigger.classList.toggle('joined',!!room);
  badge.hidden=!room;
  for(const e of fields)e.disabled=busy||!isOnline();
  if(!busy&&room)leave.disabled=false;
 }
 function render(){
  const joined=!!room;$('#p2p-enter').hidden=joined;$('#p2p-active').hidden=!joined;
  viewModes();
  rejoin.hidden=joined||!lastCode;
  if(!rejoin.hidden)write(rejoin,'重新加入 '+lastCode);
  const summary=connectionSummary();trigger.dataset.state=summary.kind;
  $('#p2p-connection').dataset.state=summary.kind;
  write(stateLine,summary.text);retry.hidden=!summary.retry||!!room?.failed;checkRoom.hidden=!summary.retry||!room?.failed;
  if(!room)return;
  write(badge,String(room.players.length));write($('#p2p-number'),room.code);
  write($('#p2p-count'),room.players.length+' / '+MAX+' 人');
  const current=cleanScene();
  const key=JSON.stringify(room.players.map(p=>[p.id,p.name,p.scene,p.id===room.hostId,peerStatus(peers.get(p.id)),room.blockedPeers.has(p.id),current,myLook,peers.get(p.id)?.look?.id]));
  if(key===rosterHash)return;
  rosterHash=key;const list=$('#p2p-roster');list.replaceChildren();
  for(const p of room.players){
   const li=node(list,'li'),mark=node(li,'i','p2p-dot'),left=node(li,'div'),strong=node(left,'strong'),locationEl=node(left,'small'),status=node(li,'span','p2p-status');
   const isMe=p.id===room.playerId,member=peers.get(p.id),link=room.blockedPeers.has(p.id)?'failed':peerStatus(member);
   mark.classList.toggle('active',isMe||link==='connected');
   li.dataset.link=isMe?'self':link;status.dataset.link=li.dataset.link;
   write(strong,p.name+(isMe?'（你）':''));
   const look=choices.get(isMe?myLook:avatarId(member?.look?.id));
   write(locationEl,(SCENES[p.scene]||'福建地图')+' · '+look.name);
   const label=isMe?(p.id===room.hostId?'房主':'在房间'):link==='connected'?(p.scene&&p.scene===current?'同景 · 已连上':'已连上'):
    link==='failed'?'没连上':link==='offline'?'等待恢复':'正在连接';
   write(status,label);
  }
 }
 function closePeer(p){
  if(peers.get(p.member.id)!==p)return;
  peers.delete(p.member.id);p.pc.onconnectionstatechange=null;p.pc.onicecandidate=null;
  try{p.rideCh?.close();p.ch?.close();p.pc.close();}catch{}
  const a=assets.get(p.member.id);a?.dispose();assets.delete(p.member.id);
 }
 function detachAvatar(){
  for(const a of assets.values())a.dispose();
  assets.clear();clearSharedNotice();
 }
 function resetLocalRoom(){
  const prev=room;room=null;rosterHash='';clearTimeout(pollTimer);poseTimer=0;sendSeq=0;seatState='';seatClear=0;profilePending=false;
  manualCopy.hidden=true;$('#p2p-code-to-copy').value='';
  for(const p of peers.values())closePeer(p);
  ride.reset();
  detachAvatar();
  return prev;
 }
 function forgetMember(member,keepalive=false){
  if(member)return request('/'+member.code,{method:'DELETE',token:member.token,keepalive}).catch(()=>{});
  return Promise.resolve();
 }
 function leaveRoom({silent=false,unload=false,expired=false}={}){
  const prev=resetLocalRoom();
  if(prev&&(unload||expired)){rememberRoom(prev.code);code.value=prev.code;}
  else if(!unload)rememberRoom('');
  render();
  if(!silent)tell('已离开房间。');
  if(prev){
   if(!expired)void forgetMember(prev,unload);
   if(!unload)onRoomExit();
  }
 }
 function sendSignal(r,p,type,data){
  if(room!==r||peers.get(p.member.id)!==p)return Promise.resolve();
  return request('/'+r.code+'/signals',{method:'POST',body:{token:r.token,to:p.member.id,type,data}});
 }
 function drip(r,p){
  if(!p.descPublished||p.dripping||room!==r||peers.get(p.member.id)!==p||!p.localIce.length)return;
  p.dripping=true;
  const data=p.localIce.shift();
  sendSignal(r,p,'ice',data).catch(()=>{}).finally(()=>{p.dripping=false;drip(r,p)});
 }
 async function publishDescription(r,p,type){
  const pc=p.pc;
  const description=type==='offer'?await pc.createOffer():await pc.createAnswer();
  if(room!==r||peers.get(p.member.id)!==p)return;
  await pc.setLocalDescription(description);
  if(!r.iceServers.length)await gather(pc);
  if(room!==r||peers.get(p.member.id)!==p)return;
  const d=pc.localDescription;if(!d)return;
  await sendSignal(r,p,type,{type:d.type,sdp:d.sdp});
  p.descPublished=true;drip(r,p);
 }
 function badPeer(p){
  if(peers.get(p.member.id)!==p)return;
  p.failed=true;p.sample=null;p.seat=null;
  render();
 }
 function sendLook(p,force=false){
  const ch=p.ch,t=now();
  if(!linked(p)||ch.bufferedAmount>=600||(!force&&t-p.lookSent<1500))return;
  try{ch.send(JSON.stringify(['a',lookSeq,myLook]));p.lookSent=t}catch{}
 }
 function announcePeer(p){
  if(p.announced||!linked(p)||!walkAvailable()||p.member.scene!==cleanScene())return;
  p.announced=true;
  const t=now();
  if(t-lastArrival<2200)return;
  lastArrival=t;if(!dialog.open)setNotice(p.member.name+' 已连上');
 }
 function handleChannel(r,p,ch){
  if(room!==r||peers.get(p.member.id)!==p||p.ch||ch.label!==CHANNEL){ch.close();return;}
  p.ch=ch;
  ch.onopen=()=>{if(room===r&&peers.get(p.member.id)===p){
   p.failed=false;p.disrupted=null;sendLook(p,true);announcePeer(p);render();
  }};
  ch.onclose=()=>{if(room===r&&peers.get(p.member.id)===p)badPeer(p)};
  ch.onerror=()=>{if(room===r)badPeer(p)};
  ch.onmessage=e=>{
   if(room!==r||peers.get(p.member.id)!==p||typeof e.data!=='string'||e.data.length>190)return;
   let d;
   try{d=JSON.parse(e.data)}catch{return;}
   if(!Array.isArray(d))return;
   if(d[0]==='a'){
    const next=readAvatarPacket(d,p.look,now());
    if(next){const changed=p.look?.id!==next.id;p.look=next;if(changed)render()}
    return;
   }
   if(d.length!==7)return;
   if(d[0]==='s'){
    const ext=readSeatPacket(d,now(),p.seat);
    if(ext&&p.member.scene===ext.scene&&(!p.sample||p.sample.scene!==ext.scene||ext.seq<=p.sample.seq+24))
     p.seat=ext;
    return;
   }
   const [scene,seq,x,y,z,yaw,ground]=d;
   if(!validScene(scene)||!Number.isSafeInteger(seq)||seq<0||(p.sample&&p.sample.seq>=seq))return;
   if(![x,y,z,yaw].every(Number.isFinite)||Math.max(Math.abs(x),Math.abs(y),Math.abs(z))>1000||Math.abs(yaw)>1e8||(ground!==0&&ground!==1))return;
   const t=now();
   if(p.sample&&t-p.sample.time<20)return;
   p.sample={scene,seq,x,y,z,yaw:yaw%(Math.PI*2),grounded:ground===1,time:t};
  };
 }
 function handleRideChannel(r,p,ch){
  if(room!==r||peers.get(p.member.id)!==p||p.rideCh||ch.label!==RIDE_CHANNEL){ch.close();return;}
  p.rideCh=ch;
  ch.onopen=ch.onclose=()=>ride.tick();
  ch.onmessage=e=>{
   if(room!==r||peers.get(p.member.id)!==p||typeof e.data!=='string'||e.data.length>1800)return;
   try{ride.handle(p.member.id,JSON.parse(e.data));}catch{}
  };
 }
 function ensurePeer(r,player){
  const existing=peers.get(player.id);
  if(existing){
   if(existing.member.scene!==player.scene){existing.sample=null;existing.seat=null;}
   existing.member=player;return existing;
  }
  let pc;
  try{pc=new RTCPeerConnection({iceServers:r.iceServers});}catch{r.blockedPeers.add(player.id);return null;}
  r.blockedPeers.delete(player.id);
  const p={member:player,pc,ch:null,rideCh:null,sample:null,seat:null,look:null,lookSent:-Infinity,started:now(),failed:false,disrupted:null,announced:false,ordinal:peerSerial++,
   inbound:Promise.resolve(),localIce:[],remoteIce:[],iceCounts:{host:0,srflx:0,relay:0,other:0},dripping:false,descPublished:false};
  peers.set(player.id,p);
  if(r.iceServers.length)pc.onicecandidate=({candidate:c})=>{
   if(!c?.candidate)return;
   const type=['host','srflx','relay'].includes(c.type)?c.type:'other';
   const cap=type==='host'?3:type==='other'?1:2;
   if(p.iceCounts[type]>=cap)return;
   p.iceCounts[type]++;
   p.localIce.push(c.toJSON());drip(r,p);
  };
  pc.onconnectionstatechange=()=>{
   if(peers.get(p.member.id)!==p)return;
   if(pc.connectionState==='failed'||pc.connectionState==='closed')badPeer(p);
   if(pc.connectionState==='disconnected'){p.disrupted??=now();p.sample=null;p.seat=null;render()}
   if(pc.connectionState==='connected'&&p.ch?.readyState==='open'){
    p.disrupted=null;p.failed=false;announcePeer(p);render();
   }
  };
  if(r.playerId<player.id){
   try{handleChannel(r,p,pc.createDataChannel(CHANNEL,{ordered:false,maxRetransmits:0}));
    handleRideChannel(r,p,pc.createDataChannel(RIDE_CHANNEL,{ordered:true}));
    publishDescription(r,p,'offer').catch(()=>badPeer(p));}
   catch{badPeer(p);}
  } else pc.ondatachannel=e=>(e.channel.label===RIDE_CHANNEL?handleRideChannel:handleChannel)(r,p,e.channel);
  return p;
 }
 function handleSignal(r,s){
  if(!validId(s?.from)||!s.data)return;
  const p=peers.get(s.from);if(!p||room!==r)return;
  const pc=p.pc;
  p.inbound=p.inbound.then(async()=>{
   if(room!==r||peers.get(s.from)!==p)return;
   const data=s.data;
   if(s.type==='ice'||s.type==='candidate'){
    if(typeof data.candidate!=='string'||data.candidate.length>2048)return;
    if(pc.remoteDescription){try{await pc.addIceCandidate(data)}catch{}}
    else if(p.remoteIce.length<12)p.remoteIce.push(data);
    return;
   }
   if(typeof data.sdp!=='string'||data.sdp.length>32000||data.type!==s.type)return;
   const offer=s.type==='offer'&&s.from<r.playerId&&pc.signalingState==='stable'&&!pc.remoteDescription;
   const answer=s.type==='answer'&&r.playerId<s.from&&pc.signalingState==='have-local-offer';
   if(!offer&&!answer)return;
   await pc.setRemoteDescription(data);
   for(const c of p.remoteIce.splice(0)){try{await pc.addIceCandidate(c)}catch{}}
   if(offer)await publishDescription(r,p,'answer');
  }).catch(()=>{if(room===r)badPeer(p)});
 }
 function schedule(r,delay=1050+Math.random()*180){
  if(room!==r)return;
  clearTimeout(pollTimer);
  if(isOnline())pollTimer=setTimeout(()=>poll(r),delay);
 }
 function wakePoll(r){
  if(!r||room!==r||!isOnline())return;
  if(r.polling){r.urgent=true;return;}
  schedule(r,0);
 }
 async function updateProfile(r,fields){
  await request('/'+r.code+'/profile',{method:'POST',body:{token:r.token,...fields}});
 }
 async function poll(r){
  if(room!==r||r.polling||!isOnline())return;
  r.polling=true;
  try{
   const data=await request('/'+r.code+'/signals',{token:r.token});
   if(room!==r)return;
   if(!Array.isArray(data.players)||!Array.isArray(data.signals))throw new Error('server_required');
   const recovered=r.failed>0;r.failed=0;r.checked=true;
   const valid=[];
   for(const p of data.players.slice(0,MAX)){
    if(!validId(p?.id)||valid.some(q=>q.id===p.id)||typeof p.name!=='string'||p.name.length>30)continue;
    valid.push({id:p.id,name:p.name,scene:validScene(p.scene)?p.scene:null});
   }
   if(!valid.some(p=>p.id===r.playerId)){endExpired(r);return;}
   r.players=valid;r.hostId=data.hostId;
   const ids=new Set(valid.map(p=>p.id));
   for(const p of peers.values())if(!ids.has(p.member.id))closePeer(p);
   for(const id of r.blockedPeers)if(!ids.has(id))r.blockedPeers.delete(id);
   for(const player of valid)if(player.id!==r.playerId)ensurePeer(r,player);
   if(recovered&&!busy)tell('已重新连上房间。');
   for(const p of peers.values())announcePeer(p);
   render();
   // Each peer is ordered independently; process every item in the bounded server queue.
   for(const s of data.signals.slice(0,64))handleSignal(r,s);
   const scene=cleanScene();
   if(scene!==r.scene&&!profilePending){
    profilePending=true;
    updateProfile(r,{scene}).then(()=>{if(room===r)r.scene=scene;}).catch(()=>{}).finally(()=>{if(room===r)profilePending=false;});
   }
   for(const p of peers.values())if(!p.failed&&!linked(p)&&now()-(p.disrupted??p.started)>(r.iceServers.length?26000:15500))badPeer(p);
   schedule(r);
  }catch(err){
   if(room!==r)return;
   if(err.status===404||err.status===403){if(!r.rejoining)endExpired(r);}
   else{
    r.failed++;render();
    schedule(r,Math.min(6000,1000*Math.pow(1.5,r.failed)));
   }
  }finally{
   r.polling=false;
   if(room===r&&r.urgent){r.urgent=false;wakePoll(r);}
  }
 }
 function endExpired(r){
  if(room!==r)return;
  leaveRoom({silent:true,expired:true});tell('房间会话已结束，可以用原邀请码重新尝试。',true);
  if(walkAvailable()&&!dialog.open)setNotice('房间会话已结束');
 }
 function checkedName(){
  const v=validateNickname(name.value);
  if(!v.ok){
   const explanation=typeof v.reason==='string'&&/[\u3400-\u9fff]/.test(v.reason)?v.reason:'昵称未通过检查，请修改后重试。';
   tell(explanation,true);name.focus();return '';
  }
  return v.name;
 }
 function roomData(data,code,nickname,scene){
  if(!validCode(code)||typeof data.token!=='string'||!validId(data.playerId))throw new Error('server_required');
  return {code,token:data.token,playerId:data.playerId,iceServers:Array.isArray(data.iceServers)?data.iceServers:[],
   players:[{id:data.playerId,name:nickname,scene}],hostId:null,scene,failed:0,checked:false,polling:false,urgent:false,rejoining:false,blockedPeers:new Set()};
 }
 function adoptRoom(next){
  if(unloading){void forgetMember(next,true);return false;}
  room=next;rememberRoom(next.code);manualCopy.hidden=true;render();wakePoll(next);return true;
 }
 async function enter(joining,useLast=false){
  if(room||busy||!canUse||!isOnline()||!walkAvailable())return;
  const nickname=checkedName();
  if(!nickname)return;
  const key=useLast?lastCode:code.value.normalize('NFKC').trim().toUpperCase();
  if(joining&&!validCode(key)){tell('请输入 6 位英文字母或数字组成的邀请码。',true);code.focus();return;}
  if(joining)code.value=key;
  setBusy(true);tell(joining?'正在加入房间…':'正在创建房间…');
  const scene=cleanScene();
  try{
   const data=await request(joining?'/'+key+'/join':'',{method:'POST',body:{name:nickname,scene}});
   const next=roomData(data,joining?key:data.code,nickname,scene);
   if(!joining)next.hostId=next.playerId;
   if(!adoptRoom(next))return;
   name.value=nickname;saveName(nickname);
   tell('');
  }catch(err){tell(friendly(err),true);}
  finally{setBusy(false);}
 }
 async function retryRoom(){
  const prev=room;
  if(!prev||busy||!isOnline()||!walkAvailable()||!connectionSummary().retry)return;
  if(prev.failed)return;
  const nickname=prev.players.find(p=>p.id===prev.playerId)?.name||initialName(),scene=cleanScene();
  prev.rejoining=true;setBusy(true);tell('');
  try{
   // Get a fresh peer identity in the same room before retiring the old one.
   // That remains interoperable with earlier clients and does not lose our seat
   // if the room is full or the network drops during the request.
   const data=await request('/'+prev.code+'/join',{method:'POST',body:{name:nickname,scene}});
   const next=roomData(data,prev.code,nickname,scene);
   if(unloading||room!==prev){void forgetMember(next,true);return;}
   const retired=resetLocalRoom();
   if(adoptRoom(next))void forgetMember(retired);
   tell('');
  }catch(err){
   if(room===prev){
    if(err.status===404)endExpired(prev);
    else if(err.status===409)tell('房间已满，仍保留你的席位。等空出位置后再重试。',true);
    else tell(friendly(err),true);
   }
  }finally{
   if(room===prev){prev.rejoining=false;wakePoll(prev);}
   setBusy(false);
  }
 }
 async function changeName(){
  if(!room||busy||!isOnline())return;
  const n=checkedName();if(!n)return;
  const r=room;setBusy(true);
  try{
   await updateProfile(r,{name:n});
   if(room!==r)return;
   const self=r.players.find(p=>p.id===r.playerId);if(self)self.name=n;
   name.value=n;saveName(n);render();tell('昵称已更新。');
  }catch(err){tell(friendly(err),true);}
  finally{setBusy(false);}
 }
 trigger.onclick=()=>{
  if(dialog.open||!walkAvailable())return;
  prepare();
  try{dialog.showModal()}catch{dialog.setAttribute('open','')}
  render();renderLook();wakePoll(room);
 };
 $('#p2p-close').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{preview.close();if(walkAvailable())onClose()});
 const enforcePhase=()=>{if(dialog.open&&!walkAvailable())dialog.close()};
 new MutationObserver(enforcePhase).observe(document.body,{attributes:true,attributeFilter:['data-phase']});
 dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
 });
 create.onclick=()=>enter(false);
 form.onsubmit=e=>{e.preventDefault();if(room)void changeName();else void enter(true);};
 leave.onclick=()=>leaveRoom();
 retry.onclick=()=>{void retryRoom()};
 checkRoom.onclick=()=>{if(room?.failed&&isOnline()&&walkAvailable()){tell('正在检查原房间…');wakePoll(room)}};
 rejoin.onclick=()=>{void enter(true,true)};
 code.oninput=()=>{code.value=code.value.normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);};
 $('#p2p-copy').onclick=async()=>{
  const current=room;if(!current)return;
  try{
   await navigator.clipboard.writeText(current.code);
   if(room!==current)return;
   manualCopy.hidden=true;tell('邀请码已复制。');
  }catch{
   if(room!==current||!dialog.open)return;
   manualCopy.hidden=false;
   const field=$('#p2p-code-to-copy');field.value=current.code;
   field.focus({preventScroll:true});field.select();
   tell('不能自动复制，长按或选中这六位邀请码复制。');
  }
 };
 window.addEventListener('offline',()=>{
  clearTimeout(pollTimer);
  for(const p of peers.values()){p.sample=null;p.seat=null;}
  detachAvatar();render();
 });
 window.addEventListener('online',()=>{render();wakePoll(room)});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){render();wakePoll(room)}});
 window.addEventListener('pagehide',e=>{
  unloading=!e.persisted;preview.close();
  if(!e.persisted)leaveRoom({silent:true,unload:true});
 });
 window.addEventListener('pageshow',()=>{unloading=false;render();if(dialog.open)renderLook();wakePoll(room)});
 render();
 // A peer at the very same standing position is outside the first-person
 // camera. Explain this once per encounter without moving either player.
 let sharedSince=0, sharedNotice=false, dismissOverlap;
 function clearSharedNotice(){
  if(typeof dismissOverlap==='function')dismissOverlap();
  dismissOverlap=undefined;sharedSince=0;sharedNotice=false;
 }
 function renderPeers(dt,pose,source){
  const world=getWorld(),scene=pose?.scene,t=now();
  let i=0,shared=false;
  const seats=new Map();
  if(pose?.seated&&validSeatId(pose.seatId))seats.set(pose.seatId,1);
  for(const p of source){
   const ordinal=p.ordinal??i++;
   const sample=p.sample;let a=assets.get(p.member.id);
   if(!linked(p)||!world||!scene||p.member.scene!==scene||sample?.scene!==scene||t-sample?.time>2200){
    // Do not keep Three objects in an outgoing scene, and don't animate peer
    // positions that haven't been refreshed recently.
    a?.group.removeFromParent();continue;
   }
   const look=avatarId(p.look?.id);
   if(!a){
    const tones=[0x287f78,0x5979a1,0x915444,0x58539a,0x8e783d,0x517547,0x985e6b];
    a=makeAvatar(T,p.member.name,tones[ordinal%tones.length],look);assets.set(p.member.id,a);
   }
   a.rename(p.member.name);a.restyle(look);
   const detail=currentSeat(sample,p.seat,t),turn=detail?.yaw??sample.yaw;
   if(!detail&&!pose.seated&&pose.grounded&&sample.grounded&&
      Math.abs(pose.feetY-sample.y)<.32&&Math.hypot(sample.x-pose.pos[0],sample.z-pose.pos[2])<.42)shared=true;
   const seatKey=detail?.id,crowd=seatKey?(seats.get(seatKey)||0):0;
   if(seatKey)seats.set(seatKey,crowd+1);
   // A same-frame collision is visually deconflicted only. Neither client's
   // camera/controls or authoritatively saved position is moved.
   const offset=crowd?Math.ceil(crowd/2)*.41*(crowd%2?1:-1):0;
   const px=sample.x+offset*Math.cos(turn),pz=sample.z-offset*Math.sin(turn);
   const attached=a.group.parent===world, pp=a.group.position;
   const dx=px-pp.x,dy=sample.y-pp.y,dz=pz-pp.z,distance=Math.hypot(dx,dz);
   if(!attached){
    world.add(a.group);pp.set(px,sample.y,pz);a.yaw=turn;
    a.sit=detail?1:0;if(detail)a.seatHeight=detail.h;
   }else if(distance>9||Math.abs(dy)>4){pp.set(px,sample.y,pz);a.yaw=turn;}
   else{
    const alpha=1-Math.exp(-dt*17);
    pp.x+=dx*alpha;pp.y+=dy*alpha;pp.z+=dz*alpha;
    a.yaw+=Math.atan2(Math.sin(turn-a.yaw),Math.cos(turn-a.yaw))*alpha;
   }
   const sitRate=1-Math.exp(-dt*15);
   a.sit+=((detail?1:0)-a.sit)*sitRate;
   if(detail)a.seatHeight+=(detail.h-a.seatHeight)*sitRate;
   const sit=a.sit;
   a.walk+=(Math.min(1,distance*6)*(sample.grounded&&!detail?1:0)-a.walk)*Math.min(1,dt*14);
   a.phase+=dt*(2+10*a.walk);const swing=Math.sin(a.phase)*.58*a.walk*(1-sit),b=sample.grounded?0:1-sit;
   a.arms[0].rotation.x=swing-.24*b+.36*sit;a.arms[1].rotation.x=-swing-.24*b+.36*sit;
   a.legs[0].rotation.x=-swing+.16*b+1.57*sit;a.legs[1].rotation.x=swing+.16*b+1.57*sit;
   for(const shin of a.shins){
    shin.rotation.x=-1.57*sit;
    shin.scale.y=1+sit*(Math.min(1.24,Math.max(.74,(a.seatHeight+.075)/.405))-1);
   }
   a.body.position.y=(a.seatHeight-.635)*sit;
   a.tag.position.y=labelY+a.body.position.y;
   a.halo.material.opacity=.66-.32*sit;
   a.body.rotation.y=a.yaw;
  }
  if(!shared)clearSharedNotice();
  else if(!sharedNotice){
   sharedSince+=dt;
   if(sharedSince>.85&&!dialog.open&&!document.querySelector('dialog[open]')){
    sharedNotice=true;
    dismissOverlap=setNotice('你和旅伴站在同一处，走开几步再回头就能看见。');
   }
  }
 }
 function update(dt){
  if(!room)return;
  const pose=getPose();
  renderPeers(dt,pose,peers.values());
  poseTimer+=dt;
  if(poseTimer<1/NET_HZ)return;
  poseTimer%=1/NET_HZ;
  ride.tick();
  for(const p of peers.values())sendLook(p);
  if(!validScene(pose?.scene)||!Array.isArray(pose.pos)||pose.pos.length!==3||!pose.pos.every(Number.isFinite)||!Number.isFinite(pose.rotation))return;
  const feet=Number.isFinite(pose.feetY)?pose.feetY:pose.pos[1]-(Number.isFinite(pose.eye)?pose.eye:1.65);
  const dec=n=>Math.round(n*1000)/1000;
  const raw=[pose.scene,++sendSeq,dec(pose.pos[0]),dec(feet),dec(pose.pos[2]),dec(pose.rotation%(Math.PI*2)),pose.grounded===false?0:1];
  const state=pose.seated===true?pose.scene+':'+(pose.seatId??''):'';
  // Legacy peers get exactly the movement tuple they know. Send seated details
  // every third tick, and immediately on transition. No busy pose resends needed
  // for unmodified standing clients; repeat a clear on the first vacancy ticks.
  if(state!==seatState)seatClear=state?0:3;
  const seat=state?(state!==seatState||sendSeq%3===0?seatPacket(pose,sendSeq):null):
   (seatClear>0?(seatClear--,seatPacket(pose,sendSeq)):null);
  seatState=state;
  const packet=JSON.stringify(raw),extra=seat&&JSON.stringify(seat);
  for(const p of peers.values()){
   if(p.member.scene!==pose.scene)continue;
   const ch=p.ch;
   if(linked(p)&&ch.bufferedAmount<600)try{ch.send(packet);if(extra)ch.send(extra);}catch{}
  }
 }
 function isSeatOccupied(scene,id){
  if(!validScene(scene)||!validSeatId(id))return false;
  const t=now(), source=peers.values();
  for(const p of source){
   if(linked(p)&&p.member.scene===scene&&currentSeat(p.sample,p.seat,t)?.id===id)return true;
  }
  return false;
 }
 return {update,detachAvatar,dialogOpen:()=>dialog.open,snapshot,isSeatOccupied,ride};
}

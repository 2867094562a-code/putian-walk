import {mountLane} from './scenes/xinghuaLane.js';
import {initMulanWaterAudio} from './mulan-water-audio.js';
import {createSceneBgm} from './scene-bgm.js';
import {mountWaterScope} from './water-scope.js';
import {mountJiuliPaper} from './jiuli-paper-panel.js';
import {jiuliFootSurface} from './jiuli-road.js';
import {mountTransit} from './transit.js';
import {placeTransitStop} from './transit-stop.js';
import {mountUmbrellaWorkbench} from './umbrella-workbench.js';
import {mountRiverStagePanel} from './river-stage-panel.js';
import {mountCraftWorkbench} from './craft-workbench.js';
import {mountMusicWorkbench} from './music-workbench.js';
import {initScreenMode} from './screen-mode.js';
import {modeKey,normProfile,newFrameBudget} from './render-profile.js';
import './materials/assets.js';
import {attachSiteRelief} from './materials/site-relief.js';
import {initJourney} from './journey.js';
import {postcardFrame} from './postcard-frame.js';
import {walkPreferences,arrivalPose,createNarrator,towerWalk} from './visit-tools.js';
import {initAudio} from './game-audio.js';
import {createSoundPanel} from './sound-panel.js';
import {initMultiplayer} from './multiplayer.js';
import {createPhotoMode} from './photo-mode.js';
import photoStyles from './photo-mode.css';
import {initTouchSettings} from './touch-settings.js';
import {createLighting,chooseSun} from './lighting.js';
import {addRitual} from './ritual.js';
import {addPlaques, photoPanel, scenePhotos} from './photo-plaques.js';
import * as T from 'three';
import {initGuide} from './guide.js';
import {makeFieldNote,findRoom,lengthHan} from './field-notes.js';
import {AIR_NOTES} from './air-notes.js';
import {makeAirDissolve, makeFlight, sampleFlight} from './shaolin-air.js';
import {listSeats,seatDestination,seatExit,targetAvailable} from './walk-interactions.js';
import {keyboardPanel,bound,held,label,moveKeys} from './keyboard.js';
import {mountSeven} from './seven/index.js';
import {mazuCloseup} from './mazu-closeup.js';
import {buildAtlas} from './map.js';
import {siteOf} from './map/atlas-art.js';
import {islandViewer} from './map/island-view.js';
import {coastSound} from './scenes/meizhou-shore.js';
import {build as mazu} from './scenes/mazu.js';
import {build as xinghua} from './scenes/xinghua.js';
import {build as guanghua} from './scenes/guanghua.js';
import {build as jiulihu} from './scenes/jiulihu.js';
import {build as mulan} from './scenes/mulan.js';
import {build as shaolin} from './scenes/shaolin.js';

const $=q=>document.querySelector(q);
const meta=[
 {id:'mazu',build:mazu,title:'湄洲妈祖祖庙',short:'妈祖祖庙',desc:'祖庙与海滩',copy:['从海上望向湄洲岛','沿着屋脊，寻一对飞燕尾','从山门走上庙前石阶'],ref:'福建省文旅厅',url:'https://wlt.fujian.gov.cn/zwgk/ztzl/fjswljjfzdh/xmdj/zdzsxm/pt/202404/t20240413_6428160.htm'},
 {id:'xinghua',build:xinghua,title:'兴化府历史文化街区',short:'兴化府街区',desc:'府城街巷',copy:['灰瓦与红砖，铺开一座府城','从主街往里，是交错的里弄','走进街口，寻找非遗工坊'],ref:'福建省文旅厅',url:'https://wlt.fujian.gov.cn/wldt/btdt/202503/t20250313_6778871.htm'},
 {id:'guanghua',build:guanghua,title:'广化寺 · 释迦文佛塔',short:'广化寺',desc:'南山石塔',copy:['南山脚下，石塔出林','绕塔一周，看五层八角的轮廓','沿石径靠近，细看仿木石构'],ref:'福建省民宗厅',url:'https://mzzjt.fujian.gov.cn/ztbd/fjlt/ltzyhd/201806/t20180605_3586307.htm'},
 {id:'jiulihu',build:jiulihu,title:'仙游九鲤湖',short:'九鲤湖',desc:'山林飞瀑',copy:['仙游山中，林深处藏着飞瀑','顺峡谷而下，水落成潭','沿木栈道走到瀑布前'],ref:'福建省水利厅',url:'https://slt.fujian.gov.cn/wzsy/mtjj/202106/t20210623_5632358.htm'},
 {id:'mulan',build:mulan,title:'木兰陂',short:'木兰陂',desc:'溪上古陂',copy:['木兰溪上，一道古陂横跨两岸','穿过闸墩，水流跌下石坡','沿岸而行，看水面层层展开'],ref:'福建省水利厅',url:'https://slt.fujian.gov.cn/wzsy/mtjj/202608/t20260806_7196918.htm'},
 {id:'shaolin',build:shaolin,title:'莆田南少林寺',short:'南少林寺',desc:'山门禅院',copy:['群山合抱，殿宇依坡而起','顺中轴看山门前后的院落','从石阶拾级而上'],ref:'寺院公开资料',url:'https://www.zgnsls.com/'}
].map((m,i)=>({...m,site:siteOf(m.id),n:String(i+1).padStart(2,'0')}));
const V=a=>new T.Vector3().fromArray(a);
const clamp=T.MathUtils.clamp;
const ease=x=>{x=clamp(x,0,1);return x*x*x*(x*(x*6-15)+10)};
// Device capability picks a default, actual input wins on convertibles. A small
// desktop window is still a desktop and a landscape tablet still has a joystick.
const coarse=matchMedia('(pointer:coarse)');
const fine=matchMedia('(pointer:fine) and (hover:hover)');
function preferTouch(){
 const mobile=navigator.userAgentData?.mobile||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
 return coarse.matches||(!fine.matches&&(navigator.maxTouchPoints>0||!!mobile));
}
const mobileDefault=preferTouch()||navigator.deviceMemory<=3;
let profile='auto';try{profile=normProfile(localStorage.getItem(modeKey))}catch{}
const budget=newFrameBudget();
const lowFor=p=>p==='economy'||(p==='auto'&&mobileDefault);
let low=lowFor(profile);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const jumpButton=$('#jump');
const guide=$('#guide'),loading=$('#loading'),play=$('#play'),stick=$('#stick'),back=$('#backMap'),air=$('#air'),airHTML=air.innerHTML;
let seven,statues,lane,lighting,journey,islandTour,photoUI,multiplayer,gamePhoto,touchSettings,soundPanel,craftWorkbench,musicWorkbench,riverStagePanel,umbrellaWorkbench,waterScope,jiuliPaperPanel,transitRide,bow=null,seat=null;
const workbenchOpen=()=>statues?.isOpen()||islandTour?.isOpen()||lane?.isOpen()||craftWorkbench?.isOpen()||musicWorkbench?.isOpen()||umbrellaWorkbench?.isOpen()||transitRide?.isOpen();
const photoOpen=()=>gamePhoto?.isOpen()===true;
const readSheet=$('#readSheet'),timeSheet=$('#timeSheet');
const utilityOpen=()=>!!(seven?.active||readSheet.open||timeSheet.open||riverStagePanel?.isOpen()||waterScope?.isOpen()||jiuliPaperPanel?.isOpen()||workbenchOpen()||guide.open||journey?.isOpen()||photoUI?.open()||photoOpen()||touchSettings?.isOpen()||soundPanel?.isOpen()||multiplayer?.dialogOpen());
const modalOtherThanPhoto=()=>!!(readSheet.open||timeSheet.open||workbenchOpen()||guide.open||journey?.isOpen()||photoUI?.open()||touchSettings?.isOpen()||soundPanel?.isOpen()||multiplayer?.dialogOpen());
const preferences=walkPreferences();
let narrator;
const gameAudio=initAudio({onState:syncSoundState});
narrator=createNarrator(gameAudio.muted);
const sceneBgm=createSceneBgm({muted:gameAudio.muted});
const mulanWaterAudio=initMulanWaterAudio();
const sceneFeedback=Object.freeze({notice,audio:cue=>gameAudio.play(cue),refreshAction:syncEncounter});
let fieldNote=null;
const refCaption=$('#refCaption'),refAnnouncement=$('#refAnnounce');
let ui,renderer,atlas,world,avatar,mode='province',site=null,m=0,portal=0,transition=null,mixPass=null;
let touch=preferTouch(),pendingJump=false,entering=false;
const useButton=$('#interact'),useText=$('#interact span');
let action=null,actionCount=0,nextUse=0,usePress=null;
const visited=new Set();
let noteTimer,lookDrag=null,stickId=null,elapsed=0,old=0;
// Separate world-space foot height from the camera's smoothing on stepped paving.
// Barriers and water remain solid from the floor up, including while airborne.
const gravity=9.81, jumpPeak=.68;
let feetY=0,verticalSpeed=0,grounded=true,jumpCount=0,lockSince=-Infinity;
let tour=null,pressed=new Set(),movement=new T.Vector2(),velocity=new T.Vector2();
const cam=new T.PerspectiveCamera(65,innerWidth/innerHeight,.052,240);
cam.rotation.order='YXZ';
const vec=new T.Vector3();
const isLocked=()=>document.pointerLockElement===renderer?.domElement;
const marker=$('#markers');
const dots=[];
let framing=null;
const phase=next=>{mode=next;document.body.dataset.phase=mode;document.body.classList.toggle('busy',next==='loading'||next==='transition')};
const paint=fn=>requestAnimationFrame(()=>requestAnimationFrame(fn));
function notice(s,context='walk'){
 const el=$('#note');el.dataset.context=context;el.textContent=s;el.hidden=false;clearTimeout(noteTimer);noteTimer=setTimeout(()=>el.hidden=true,3200);
 const ticket=noteTimer;
 return ()=>{if(noteTimer===ticket){clearTimeout(ticket);el.hidden=true;}};
}
function report(err,msg){
 console.error(err);phase('error');loading.hidden=true;$('#problem').hidden=false;
 $('#problem h3').textContent=msg;$('#problem p').textContent='请使用支持 WebGL 2 的新版浏览器，开启硬件加速后再试。';
}
function focusWalk(){
 if(mode==='walk'&&!utilityOpen()&&!document.querySelector('dialog[open]')){
  try{renderer.domElement.focus({preventScroll:true})}catch{renderer.domElement.focus()}
 }
}
function selectControls(touchInput){
 if(isLocked())touchInput=false;
 if(touch===touchInput)return;
 if(!touchInput&&stickId!==null)releaseStick();
 touch=touchInput;syncTouch();
}
function syncTouch(){
 document.body.classList.toggle('touch',touch);
 document.body.dataset.input=touch?'touch':'desktop';
 $('#walkInfo').textContent=touch?'左摇杆行走 · 滑动转向':moveKeys()+' 行走 · '+(isLocked()?'Esc 释放鼠标':'拖动转向 · 单击锁鼠')+' · '+label('help')+' 键位';
 jumpButton.hidden=!touch;
 jumpButton.title='跳跃';
 useButton.querySelector('kbd').textContent=label('interact');
 syncEncounter();
 document.body.classList.toggle('locked',isLocked());
 $('#lock').hidden=isLocked();
 touchSettings?.sync();
}
function highlight(id){for(const node of document.querySelectorAll('[data-scene]'))node.classList.toggle('focused',node.dataset.scene===id)}
function choose(btn,info){
 btn.dataset.scene=info.id;btn.onclick=()=>loadScene(info);
 btn.onpointerenter=btn.onfocus=()=>highlight(info.id);
 btn.onpointerleave=btn.onblur=()=>highlight('');
}
function setupAtlas(){
 atlas=buildAtlas(meta,low);
 for(const info of meta){
  const btn=document.createElement('button');btn.className='route';
  btn.innerHTML='<span class="num">'+info.n+'</span><span class="name">'+info.short+'</span><span class="desc">'+info.desc+'</span><span class="arrow" aria-hidden="true"><svg width=".78em" height=".78em" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2.4 13.6 13.3 2.7M3 2.7h10.3V13"/></svg></span>';
  btn.setAttribute('aria-label','进入'+info.title);choose(btn,info);$('#routeList').append(btn);
 }
 for(const label of atlas.names){
  const el=document.createElement('span');
  el.textContent=label.name;el.className='atlasPlace'+(/[岛湾溪]$/.test(label.name)?' sea':'');
  label.el=el;marker.append(el);
 }
 for(const pin of atlas.pins){
  const btn=document.createElement(pin.pt||pin.id?'button':'span');btn.textContent=pin.name;
  if(pin.id){const info=meta.find(x=>x.id===pin.id);btn.className='pin';btn.innerHTML='<i>'+info.n+'</i>'+pin.name;choose(btn,info)}
  else if(pin.pt){btn.className='pin main';btn.onclick=()=>zoom(true)}
  else btn.className='tag';
  dots.push({...pin,btn});marker.append(btn);
 }
 $('#refs').innerHTML=meta.map(o=>'<a rel="noopener noreferrer" target="_blank" href="'+o.url+'">'+o.title+' · '+o.ref+' ↗</a>').join('');
 $('#provenance').textContent+=' 首页为莆田山海漫游示意图。六景的小圆点标示大致方位，沿引线点选微缩景观。';
 $('#enter').onclick=()=>zoom(true);$('#backProvince').onclick=()=>zoom(false);
}
function positionPins(){
 if(!atlas||!['province','routes'].includes(mode))return;
 const blocked=[];
 marker.classList.toggle('smallSheet',atlas.px<.5);
 marker.classList.toggle('tinySheet',atlas.px<.26);
 for(const {p,btn,id,name} of dots){
  btn.hidden=!!id!==(mode==='routes');if(btn.hidden)continue;
  vec.copy(p).project(atlas.camera);
  let x=(vec.x*.5+.5)*innerWidth,y=(.5-.5*vec.y)*innerHeight;
  if(id){
   const rise=atlas.rise;
   btn.style.setProperty('--disk-size',Math.round(atlas.disk)+'px');
   btn.style.setProperty('--disk-y',Math.round(rise*(p.y-.15)+6)+'px');
  }
  // The bottom of the label arrow (six CSS pixels below its box)
  // is the projection of the SAME point the map camera flies toward.
  if(id||name==='莆田')y-=6;
  btn.style.left=clamp(x,btn.offsetWidth*.5+7,innerWidth-btn.offsetWidth*.5-7)+'px';btn.style.top=y+'px';
  const r=btn.getBoundingClientRect();
  blocked.push([r.left-3,r.top-3,r.right+3,r.bottom+4]);
  if(id){
   const radius=atlas.disk*.52+2;
   const cy=y+parseFloat(btn.style.getPropertyValue('--disk-y'));
   blocked.push([x-radius,cy-radius,x+radius,cy+radius]);
  }
 }
 // Give every hit target priority on a short screen. Keep the district and
 // island names in HTML, so they stay crisp at fractional device scales.
 for(const {el,p,size} of atlas.names){
  vec.copy(p).project(atlas.camera);
  const x=(vec.x*.5+.5)*innerWidth,y=(.5-.5*vec.y)*innerHeight;
  const fs=clamp(atlas.px*size,size<27?10:11,size*.83);
  const rx=fs*(size<27?1.85:1.65),ry=fs*.61;
  el.hidden=(size<27&&atlas.px<.45)||blocked.some(([l,t,r,b])=>x+rx>l&&x-rx<r&&y+ry>t&&y-ry<b);
  if(el.hidden)continue;
  el.style.cssText='font-size:'+fs+'px;left:'+x+'px;top:'+y+'px';
  blocked.push([x-rx,y-ry,x+rx,y+ry]);
 }
}
function mapUV(point){
 const n=point.clone().project(atlas.camera);
 return {u:(n.x+1)*.5,v:(1-n.y)*.5};
}
function atlasFrame(){
 atlas.frame(m,portal,site,elapsed,reduced,framing);
 if(mixPass&&site){
  const pin=dots.find(d=>d.id===site.id);
  if(pin){const {u,v}=mapUV(pin.p);mixPass.center(u,1-v);}
 }
}
function setRenderSize(){
 if(!renderer)return;
 const base=Math.min(window.devicePixelRatio||1,low?1.32:1.75,Math.sqrt((low?1350000:3600000)/Math.max(1,innerWidth*innerHeight)));
 renderer.setPixelRatio(base*(profile==='auto'?budget.scale():1));
 renderer.setSize(document.documentElement.clientWidth,document.documentElement.clientHeight,false);
}
// Preserve the standing point. Give wide street facades and gate wings
// a little more horizontal coverage on narrow portrait displays.
function walkLens(){
 const aspect=cam.aspect=innerWidth/innerHeight;
 const wide={xinghua:17,shaolin:13,mazu:8,mulan:5}[site?.id]||0;
 cam.fov=aspect<.86?76+wide*T.MathUtils.smoothstep(.72-aspect,0,.27):65;
 cam.updateProjectionMatrix();
}
function resize(){
 if(!renderer)return;
 // The canvas fills #stage via CSS. Inline pixel dimensions can leave a
 // landscape-width viewport scaled down after rotating a phone to portrait.
 setRenderSize();
 walkLens();
 if(atlas){atlasFrame();positionPins()}
 if(mixPass)mixPass.size();
 tour?.dissolve?.size();
 statues?.invalidate();
}
function overview(route){
 pendingJump=entering=false;
 m=route?1:0;portal=0;site=null;framing=null;phase(route?'routes':'province');
 document.body.classList.remove('inside');play.hidden=loading.hidden=true;
 $('#cover').hidden=route;$('#routes').hidden=!route;
 atlasFrame();positionPins();highlight('');
}
function motion(seconds,draw,finish){
 phase('transition');transition={since:performance.now(),seconds:reduced?.14:seconds,draw,finish};
}
function zoom(inward){
 if((inward&&mode!=='province')||(!inward&&mode!=='routes'))return;
 const pin=dots.find(d=>d.pt).p,from=mapUV(pin);
 atlas.frame(inward?1:0,0,null,elapsed,reduced);
 const to=mapUV(pin);
 atlasFrame();
 motion(1.14,t=>{
  const progress=ease(t);m=inward?progress:1-progress;
  framing={point:pin,u:T.MathUtils.lerp(from.u,to.u,progress),v:T.MathUtils.lerp(from.v,to.v,progress)};
 },()=>overview(inward));
}
function decorate(info,a,stageLow=low){
 if(info.id==='mazu')addRitual(T,a,{shop:[-9.38,2.4,-2.65],light:[-4.83,2.4,-2.1],urn:[-2.08,2.4,-3.25],cushions:a.cushions,yaw:0});
 const ready=addPlaques(T,a,info.id);
 if(info.id==='guanghua')ready.circuit=towerWalk();
 ready.seats=listSeats(ready);
 ready.seatActions=ready.seats.map(s=>{
  const [x,z]=s.entry,feet=(ready.ground??(()=>0))(x,z);
  return {seat:s,position:[x,feet+1.65,z],target:[s.position[0],s.position[1]+.31,s.position[2]],
   title:s.title,label:s.label||'坐下',radius:s.radius,hint:'看向座位并走到椅前，按互动键或点「坐下」。'};
 });
 ready.locations=[...(ready.locations??[])];
 for(const d of ready.publicDoors??[]){
  if(d.hidden||d.open===false||!d.title||!Array.isArray(d.outside)||d.outside.length!==2||!d.outside.every(Number.isFinite))continue;
  const [x,z]=d.outside,y=(ready.ground??(()=>0))(x,z),title='入口 · '+d.title;
  if(!Number.isFinite(y)||ready.locations.some(p=>p.title===title||p.title===d.title||Array.isArray(p.position)&&Math.hypot(p.position[0]-x,p.position[2]-z)<.75&&Math.abs(p.position[1]-(y+1.55))<1))continue;
  ready.locations.push({title,position:[x,y+1.55,z],description:'走到入口外侧，再穿过开放门洞。'});
 }
 attachSiteRelief(T,ready.group,info.id,stageLow);
 return placeTransitStop(T,ready,info.id);
}
function loadStage(stage,site){
 const names=['铺开景区','布置光影','准备画面'];
 loading.querySelector('progress').value=stage;
 loading.querySelector('span').textContent=site.short;
 loading.querySelector('small').textContent=stage+' / 3　'+names[stage-1];
}
function loadScene(info){
 if(mode!=='routes')return;
 const point=dots.find(d=>d.id===info.id).p;
 const at=mapUV(point);
 phase('loading');site=info;walkLens();jumpCount=0;entering=true;pendingJump=false;
 loadStage(1,info);
 loading.style.background='rgba(247,243,231,.73)';loading.hidden=false;
 paint(async()=>{
  try{
   const preparing=world=new T.Scene();
   avatar=decorate(info,info.build(T,{low}));world.add(avatar.group);
   loadStage(2,info);
   await new Promise(paint);
   if(mode!=='loading'||world!==preparing)return;
   lighting=createLighting(T,world,avatar,{id:info.id,low,reduced});
   lighting.update(cam);
   if(!avatar.ground)avatar.ground=()=>0;
   avatar.eye=avatar.spawn[1]-avatar.ground(avatar.spawn[0],avatar.spawn[2]);
   if(!Number.isFinite(avatar.eye))throw new Error('Bad spawn');
   resetPlayer();
   // Compile for the on-screen target once. Keep the moving atlas visible
   // while KHR_parallel_shader_compile prepares the scene asynchronously.
   loadStage(3,info);
   await new Promise(paint);
   if(mode!=='loading'||world!==preparing)return;
   await renderer.compileAsync(preparing,cam);
   if(mode!=='loading'||world!==preparing)return;
   loading.hidden=true;
   // Cross-zoom through the selected map landmark. Both cameras share one WebGL context.
   const start=V(avatar.spawn),look=V(avatar.look);
   const initial=start.clone().add(new T.Vector3(0,2.4,0));
   $('.paper').style.opacity=0;
   makeBlend();
   motion(1.7,t=>{
    portal=ease(t*1.14);
    framing={point,u:T.MathUtils.lerp(at.u,.5,portal),v:T.MathUtils.lerp(at.v,.5,portal)};
    mixPass.blend(ease((t-.18)/.77));
    cam.position.lerpVectors(initial,start,ease((t-.18)/.82));cam.lookAt(look);
   },()=>{endBlend();resetPlayer();walk();ui.setScene(site,[...(avatar.interactions??[]),...avatar.seatActions],avatar.locations,visited);});
  }catch(e){console.error(e);endBlend();disposeWorld();overview(true);notice('暂时无法载入'+info.short+'，请重试。')}
 });
}
// Prepare the real destination street before the bus doors open. The same
// scene becomes the walking world after the traveler steps onto its curb.
function prepareTransitArrival(id,route,step,cabin){
 const info=meta.find(x=>x.id===id);
 if(!info||mode!=='walk')throw new Error('Transit destination not ready');
 let next,nextWorld,nextLighting,adopted=false,disposed=false,compiling=false;
 function release(){
  nextLighting?.dispose();
  if(next?.group)disposeGroup(next.group);
 }
 function discard(){
  if(adopted||disposed)return;
  // KHR_parallel_shader_compile polls the programs on subsequent turns.
  // Keep their owners alive until Three has finished the last poll.
  disposed=true;
  if(!compiling)release();
 }
 try{
   next=decorate(info,info.build(T,{low}));
   next.ground??=()=>0;
   next.eye=next.spawn[1]-next.ground(next.spawn[0],next.spawn[2]);
   if(!Number.isFinite(next.eye))throw new Error('Could not find a safe concourse');
   nextWorld=new T.Scene();nextWorld.add(next.group);
   nextLighting=createLighting(T,nextWorld,next,{id:info.id,low,reduced});
   const preview=cam.clone();
   preview.position.fromArray(next.transitArrival?.position??next.spawn);
   preview.lookAt(...(next.transitArrival?.look??next.look));
   nextLighting.update(preview);
   // Compile once in the same context that draws the street from the bus
   // and later on foot. Do not stall either camera while the driver links.
   const finish=()=>{compiling=false;if(disposed)release();};
   // Queue the actual cabin's destination shaders too. Hide the stationary
   // double only while counting lights. The bus is still on the road, so
   // never poll or retain its materials after a passenger cancels the ride.
   const parked=next.transitArrival?.visual;
   if(parked&&cabin){
     const visible=parked.visible;
     parked.visible=false;
     try{renderer.compile(cabin,preview,nextWorld);}
     finally{parked.visible=visible;}
   }
   const ready=renderer.compileAsync(nextWorld,preview);
   compiling=true;
   ready.then(finish,err=>{finish();console.warn('街景预热失败，将在抵达时重试',err);});
   const dock=next.transitArrival?.root&&{
    ...next.transitArrival,world:nextWorld,fov:cam.fov,
    updateLighting:nextLighting.update,
    exitEye:next.transitArrival.exitEye??(next.transitArrival.position[1]-next.transitArrival.root[1])
   };
   return {info,next,world:nextWorld,lighting:nextLighting,dock,discard,
    get ready(){return !compiling;},adopt(){adopted=true;}};
 }catch(e){discard();throw e}
}
async function transitArrival(id,route,prepared,exit){
 const candidate=prepared??prepareTransitArrival(id);
 if(candidate.info.id!==id)throw new Error('Arrival address mismatch');
 candidate.adopt();
 stopInput(true);disposeWorld();site=candidate.info;world=candidate.world;avatar=candidate.next;lighting=candidate.lighting;
 jumpCount=0;pendingJump=false;entering=false;clearEncounter(true);
 resetPlayer();
 const landing=avatar.transitArrival;
 if(landing){
  cam.position.fromArray(landing.position);cam.lookAt(...landing.look);standAtCamera();
  if(exit?.position?.every(Number.isFinite)&&canStand(exit.position[0],exit.position[2])){
   cam.position.fromArray(exit.position);
   cam.rotation.set(exit.pitch,exit.yaw,0,'YXZ');
   standAtCamera();
  }
 }
 walk();play.inert=true;
 ui.setScene(site,[...(avatar.interactions??[]),...avatar.seatActions],avatar.locations,visited);
 lighting.update(cam);renderer.render(world,cam);
}
// The map is linear in its own target. Composite its feathered edge over the
// already rendered viewport so the walk does not need two shader variants.
function makeBlend(){
 const map=new T.WebGLRenderTarget(1,1,{depthBuffer:true});
 const u={paper:{value:map.texture},t:{value:0},ratio:{value:1},origin:{value:new T.Vector2(.5,.5)}};
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:u,depthTest:false,depthWrite:false,transparent:true,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 v;
   uniform sampler2D paper;
   uniform float t,ratio;
   uniform vec2 origin;
   void main(){
    vec2 edge=max(origin,1.-origin),aspect=vec2(ratio,1.);
    float d=length((v-origin)*aspect)/length(edge*aspect);
    float keep=1.-smoothstep(d*.63,d*.63+.36,t);
    gl_FragColor=vec4(texture2D(paper,v).rgb,keep);
    #include <colorspace_fragment>
   }`
 }));
 const scene=new T.Scene(),camera=new T.Camera();
 scene.add(plane);plane.frustumCulled=false;
 mixPass={
  size(){
   const ratio=Math.min(renderer.getPixelRatio(),1.15);
   const w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio);
   map.setSize(w,h);u.ratio.value=w/h;
  },
  blend(t){u.t.value=t},
  center(x,y){u.origin.value.set(x,y)},
  render(){
   if(u.t.value<=0){renderer.render(atlas.scene,atlas.camera);return}
   if(u.t.value>=1){renderer.render(world,cam);return}
   renderer.setRenderTarget(map);
   try{renderer.render(atlas.scene,atlas.camera)}finally{renderer.setRenderTarget(null)}
   renderer.render(world,cam);
   const clear=renderer.autoClear;
   renderer.autoClear=false;
   try{renderer.render(scene,camera)}finally{renderer.autoClear=clear}
  },
  dispose(){map.dispose();plane.geometry.dispose();plane.material.dispose()}
 };
 mixPass.size();
}
function endBlend(){mixPass?.dispose();mixPass=null;framing=null;$('.paper').style.opacity=''}
function disposeGroup(group){
 const resources=new Set();
 group.traverse(o=>{
  if(o.isInstancedMesh)resources.add(o);
  if(o.geometry)resources.add(o.geometry);
  for(const mat of (Array.isArray(o.material)?o.material:[o.material])){
   if(!mat)continue;resources.add(mat);for(const v of Object.values(mat))if(v?.isTexture)resources.add(v);
  }
 });for(const resource of resources)resource.dispose();
}
function disposeWorld(){
 tour?.dissolve?.dispose();tour=null;
 clearSeat(false);clearEncounter(true);
 ui?.clearScene();
 if(!world)return;
 finishBow();multiplayer?.detachAvatar();lighting?.dispose();lighting=null;
 disposeGroup(world);world.clear();world=avatar=null;renderer.renderLists.dispose();
}
function quality(requested){
 if(requested===low)return true;
 if(world){
  let next;
  try{
   next=decorate(site,site.build(T,{low:requested}),requested);
   if(!next.ground)next.ground=()=>0;
   next.eye=next.spawn[1]-next.ground(next.spawn[0],next.spawn[2]);
   if(!Number.isFinite(next.eye))throw new Error('Bad spawn');
   const water=avatar?.riverStage?.snapshot();
   if(water&&next.riverStage){
    next.riverStage.preset(water.upperOffset,water.lowerOffset,true);
    next.riverStage.showLines(water.showLines);
   }
   world.add(next.group);
  }catch(e){if(next?.group)disposeGroup(next.group);console.error(e);notice('画质切换失败，已保留原画质。');return false}
  clearSeat(true);clearEncounter(true);
  multiplayer?.detachAvatar();world.remove(avatar.group);lighting?.dispose();disposeGroup(avatar.group);avatar=next;
  lighting=createLighting(T,world,avatar,{id:site.id,low:requested,reduced});lighting.update(cam);renderer.renderLists.dispose();
  ui.setScene(site,[...(avatar.interactions??[]),...avatar.seatActions],avatar.locations,visited);
 }
 low=requested;resize();
 notice((low?'已切换轻量画质':'已切换细节画质')+(world?'，场景互动已重置':''));
 return true;
}
function returnMap(){
 lane?.close();craftWorkbench?.close();musicWorkbench?.close();riverStagePanel?.close();umbrellaWorkbench?.close();
 if(!['walk','tour'].includes(mode))return;
 tour?.dissolve?.dispose();tour=null;clearSeat(true);stopInput(true);clearEncounter();play.hidden=true;document.body.classList.remove('inside');$('.paper').style.opacity=0;
 const point=dots.find(d=>d.id===site.id).p;
 atlas.frame(1,0,null,elapsed,reduced);
 const at=mapUV(point);
 makeBlend();mixPass.blend(1);
 motion(1.15,t=>{
  const progress=ease(t);portal=1-progress;
  framing={point,u:T.MathUtils.lerp(.5,at.u,progress),v:T.MathUtils.lerp(.5,at.v,progress)};
  mixPass.blend(1-ease(t*1.27));
 },()=>{endBlend();disposeWorld();overview(true)});
}
function goToEntry(id){
 if(mode!=='walk'||!avatar||bow||seat?.motion)return false;
 const pose=arrivalPose(avatar,id,cam.aspect);
 if(!pose)return false;
 const [x,,z]=pose.floor;
 stopInput(true);clearSeat(true);clearEncounter();ui?.unpin();
 cam.position.set(x,0,z);standAtCamera();cam.lookAt(...pose.look);
 avatar.circuit?.reset();
 action=closestAction();syncEncounter();
 return true;
}
function resetPlayer(){
 avatar?.circuit?.reset();
 finishBow();clearSeat(false);stopInput(false);cam.position.fromArray(avatar.spawn);cam.lookAt(V(avatar.look));standAtCamera();
 clearEncounter();
}
function walk(){
 tour?.dissolve?.dispose();tour=null;
 phase('walk');walkLens();resetRef();document.body.classList.add('inside');play.hidden=false;
 $('#place span').textContent=site.n;$('#place strong').textContent=site.title;
 $('#airPresentation').hidden=true;$('#controls').hidden=false;air.innerHTML=airHTML;air.setAttribute('aria-label','空中导览');
 syncTouch();focusWalk();
 entering=false;
 if(pendingJump){pendingJump=false;jump()}
}
function standAtCamera(){
 verticalSpeed=0;grounded=true;jumpButton.classList.remove('raised');
 if(!avatar)return;
 feetY=avatar.ground(cam.position.x,cam.position.z);
 cam.position.y=feetY+avatar.eye;
}
function jump(){
 if(seat||bow||utilityOpen())return;
 if(entering){pendingJump=true;return}
 if(mode!=='walk'||guide.open||!grounded||!avatar)return;
 const floor=avatar.ground(cam.position.x,cam.position.z);
 if(!Number.isFinite(floor))return;
 grounded=false;feetY=floor;verticalSpeed=Math.sqrt(2*gravity*jumpPeak);
 jumpCount++;jumpButton.classList.add('raised');
}
function advanceHeight(h){
 const p=cam.position,floor=avatar.ground(p.x,p.z);
 if(grounded){
  feetY=floor;
  p.y=T.MathUtils.damp(p.y,floor+avatar.eye,17,h);
  return;
 }
 // Analytical free fall with short steps allows accurate landing on moving terrain.
 feetY+=verticalSpeed*h-.5*gravity*h*h;
 verticalSpeed-=gravity*h;
 if(feetY<=floor&&verticalSpeed<=0){
  standAtCamera();return;
 }
 if(feetY<floor)feetY=floor;
 p.y=feetY+avatar.eye;
}
function canStand(x,z){
 const [x0,x1,z0,z1]=avatar.bounds;
 const r=.26;
 if(x<x0+r||x>x1-r||z<z0+r||z>z1-r)return false;
 const foot=avatar.ground(x,z),dn=foot-avatar.ground(cam.position.x,cam.position.z);
 if(!Number.isFinite(foot)||dn>.52||dn<-.62)return false;
 // Do not allow step-climbing to add energy to a jump; land on descending contact.
 if(!grounded&&verticalSpeed>0&&foot>feetY+.005)return false;
 for(const {min,max} of avatar.colliders||[]){
  if(foot+.07>=max[1]||foot+avatar.eye+.1<=min[1])continue;
  const dx=x-clamp(x,min[0],max[0]),dz=z-clamp(z,min[2],max[2]);
  if(dx*dx+dz*dz<r*r)return false;
 }
 return true;
}
function beginBow(altar){
 if(!grounded||bow||seat)return false;
 const start=cam.quaternion.clone();
 const low=avatar.ground(cam.position.x,cam.position.z)+.79;
 const saved=cam.position.clone();
 const temp=cam.clone();temp.position.y=low;temp.lookAt(V(altar));
 const face=temp.quaternion.clone();
 // Reachable authored cushion location. Do not teleport the player's X/Z.
 temp.rotation.order='YXZ';temp.rotation.x=-.67;
 const lower=temp.quaternion.clone();
 pressed.clear();releaseStick();velocity.set(0,0);
 bow={elapsed:0,saved,start,low,face,lower,duration:reduced?1.08:3.1};
 document.body.classList.add('bowing');return true;
}
function finishBow(){
 if(!bow)return;
 cam.position.copy(bow.saved);cam.quaternion.copy(bow.start);
 bow=null;standAtCamera();document.body.classList.remove('bowing');
}
function bowStep(dt){
 const g=bow,q=(g.elapsed+=dt)/g.duration;
 if(q>=1){finishBow();return}
 if(q<.29){
  const k=ease(q/.29);cam.position.y=T.MathUtils.lerp(g.saved.y,g.low,k);
  cam.quaternion.slerpQuaternions(g.start,g.face,k);
 }else if(q<.59){
  const k=ease((q-.29)/.22);cam.position.y=g.low-.105*k;cam.quaternion.slerpQuaternions(g.face,g.lower,k);
 }else{
  const k=ease((q-.59)/.41);cam.position.y=T.MathUtils.lerp(g.low-.105,g.saved.y,k);
  cam.quaternion.slerpQuaternions(g.lower,g.start,k);
 }
}
function seatControls(active){
 document.body.classList.toggle('seated',active);
 jumpButton.disabled=active;
 stick.setAttribute('aria-disabled',String(active));
 useButton.dataset.seat=active?'true':'false';
}
function clearSeat(restore){
 if(!seat)return;
 const old=seat;seat=null;seatControls(false);
 if(restore&&avatar){
  const exit=seatExit(avatar,old.item.seat,old.to.sit,old.to.entry[1]);
  if(exit){cam.position.fromArray(exit.high);cam.quaternion.copy(old.saved);}
  else {cam.position.fromArray(avatar.spawn);cam.lookAt(V(avatar.look));}
  standAtCamera();
 }
}
function beginSeat(item){
 if(!grounded||bow||seat||multiplayer?.isSeatOccupied?.(site.id,item.seat.id))return false;
 const old=cam.position.toArray(),groundedFrom=[old[0],feetY,old[2]];
 const to=seatDestination(avatar,item.seat,groundedFrom);
 if(!to)return false;
 const enter=V([to.entry[0],to.entry[1]+avatar.eye,to.entry[2]]);
 const target=new T.Quaternion().setFromEuler(new T.Euler(-.08,item.seat.yaw,0,'YXZ'));
 stopInput(false);seatControls(true);
 seat={item,to,saved:cam.quaternion.clone(),exitAction:{stand:true,title:item.title,label:'起身'},elapsed:0,
  motion:'sit',from:V(old),mid:enter,end:V(to.sit),face:cam.quaternion.clone(),target};
 feetY=to.entry[1];
 action=seat.exitAction;syncEncounter();
 if(reduced)seatStep(1);
 return true;
}
function leaveSeat(){
 if(!seat||seat.motion==='stand')return;
 const exit=seatExit(avatar,seat.item.seat,seat.to.sit,seat.to.entry[1]);
 if(!exit){notice('这里没有足够的起身空间，可按 ↺ 回到起点。');return}
 if(seat.motion==='sit')seatStep(1);
 seat.motion='stand';seat.elapsed=0;seat.from=cam.position.clone();seat.mid=V(exit.low);seat.end=V(exit.high);
 seat.face=cam.quaternion.clone();seat.target=seat.saved;
 if(reduced)seatStep(1);
}
function seatStep(dt){
 const g=seat;if(!g||!g.motion)return;
 const leave=g.motion==='stand',length=leave ? .24 : .28;
 const t=Math.min(1,(g.elapsed+=dt)/length),split=leave ? .57 : .42;
 if(t<split)cam.position.lerpVectors(g.from,g.mid,ease(t/split));
 else cam.position.lerpVectors(g.mid,g.end,ease((t-split)/(1-split)));
 cam.quaternion.slerpQuaternions(g.face,g.target,ease(t));
 if(t<1)return;
 if(leave){clearSeat(false);standAtCamera();clearEncounter();focusWalk();}
 else g.motion=null;
}
function step(dt){
 if(utilityOpen())return;
 if(bow){bowStep(dt);return}
 if(seat){seatStep(dt);ui?.orient(cam.position,cam.rotation.y,action,true);return}
 const key=id=>Number(held(pressed,id));
 let x=movement.x+key('right')-key('left');
 let z=movement.y+key('backward')-key('forward');
 const k=((key('run')||preferences.quickWalk)?5.8:3.3)/Math.max(1,Math.hypot(x,z));
 const c=Math.cos(cam.rotation.y),s=Math.sin(cam.rotation.y);
 velocity.x=T.MathUtils.damp(velocity.x,(c*x+s*z)*k,16,dt);
 velocity.y=T.MathUtils.damp(velocity.y,(-s*x+c*z)*k,16,dt);
 const p=cam.position,n=Math.max(1,Math.ceil(dt*120));
 for(let i=0;i<n;i++){
  const dx=velocity.x*dt/n,dz=velocity.y*dt/n;
  if(canStand(p.x+dx,p.z))p.x+=dx;
  if(canStand(p.x,p.z+dz))p.z+=dz;
  advanceHeight(dt/n);
 }
 const laps=avatar.circuit?.step(p.x,p.z,grounded);
 if(laps)notice('走完第 '+laps+' 圈 · 回头看看塔门和石龛的排列。');
 const offer=closestAction();
 if(offer!==action){usePress=null;action=offer;syncEncounter();}
 else if(action?.dynamicLabel&&useText.textContent!==actionLabel(action))syncEncounter();
 ui?.orient(p,cam.rotation.y,action,false);
}
function fadeReference(){
 if(refCaption.dataset.visible!=='false'){refCaption.dataset.visible='false';refCaption.setAttribute('aria-hidden','true');}
}
const highlights={mazu:'石阶上的天后殿',xinghua:'穿过古谯楼',guanghua:'五层八角石塔',jiulihu:'一潭两道瀑',mulan:'二十九道分水槽',shaolin:'牌坊后的山门'};
function updateRef(pos){
 if(mode!=='walk'||utilityOpen()||bow||!site||!avatar){fadeReference();return;}
 const zone=findRoom(avatar.roomZones,pos.x,pos.z,feetY);
 const id=zone?.id??site.id;
 if(fieldNote?.id!==id){
  fieldNote=makeFieldNote(site.id,zone);
  $('#place strong').textContent=zone?.place??site.title;
  const title=fieldNote.title??site.title;
  const label=zone?title:highlights[site.id];
  $('#shortNote').textContent=label;
  $('#readStatues').hidden=site.id!=='mazu';
  $('#openReading').setAttribute('aria-label','阅读看点，'+label);
  $('#refTitle').textContent=title;
  $('#refBlurb').textContent=fieldNote.text;
  refCaption.dataset.kind=zone?'room':'site';
  if(!preferences.hideCaption)refAnnouncement.textContent=title+'，介绍已更新。';
 }
 if(preferences.hideCaption){fadeReference();return}
 if(refCaption.dataset.visible!=='true'){refCaption.dataset.visible='true';refCaption.setAttribute('aria-hidden','false');}
}
function resetRef(){
 fieldNote=null;fadeReference();refAnnouncement.textContent='';
}
// Actions are owned by the active scene, never by world-global timers or listeners.
// The movement anchor is authored on the walkable side of each exhibit.
function closestAction(){
 if(mode!=='walk'||!avatar)return null;
 if(seat)return seat.exitAction;
 if(bow)return null;
 const p=cam.position,from=p.toArray();
 let best=null,dist=Infinity;
 for(const list of [avatar.interactions,avatar.seatActions]){
  for(const item of list??[]){
   const [x,y,z]=item.position;
   const d=Math.hypot(x-p.x,z-p.z),radius=item.radius??4;
   if(d>radius||d>=dist||Math.abs(y-p.y)>1.85||!targetAvailable(avatar,item,from,cam.rotation.y))continue;
   if(item.seat&&(!grounded||multiplayer?.isSeatOccupied?.(site.id,item.seat.id)||!seatDestination(avatar,item.seat)))continue;
   best=item;dist=d;
  }
 }
 return best;
}
function clearEncounter(reset=false){
 resetRef();action=usePress=null;
 if(reset){visited.clear();actionCount=0;nextUse=0}
 $('#note').hidden=true;clearTimeout(noteTimer);
 syncEncounter();
}
function actionLabel(item){
 return (typeof item.label==='function'?item.label():item.label)||item.title;
}
function seatActivity(){
 const id=seat?.item.seat.activity;
 if(!id||mode!=='walk'||seat.motion||utilityOpen())return;
 stopInput(true);
 if(!lane.open(id,true,seat.item.seat))return;
 actionCount++;play.inert=true;document.body.classList.add('workbench-active');syncEncounter();
}
function syncEncounter(){
 lane?.seated(action?.stand&&seat?.item.seat.activity,!bound('KeyQ'));
 useButton.hidden=mode!=='walk'||!action||!!workbenchOpen();
 if(action){
  const name=actionLabel(action);
  useText.textContent=name;
  useButton.title=action.title+' · '+name;
  useButton.setAttribute('aria-label',(action.stand||action.seat?'座位：':'互动：')+name);
 }
}
function use(item){
 // Recheck identity on release. Walking out of range or into a different
 // offer while holding down a finger must never activate the new object.
 if(!item||mode!=='walk'||utilityOpen()||bow||item!==action||
    item!==closestAction()||performance.now()<nextUse)return;
 if(item.stand){leaveSeat();return}
 nextUse=performance.now()+430;
 if(item.seat){
  if(beginSeat(item)){visited.add(item);actionCount++;focusWalk();}
  else notice('请走近椅前的空地再坐下。');
  return;
 }
 try{
  if(item.workbench){
   const [kind,name]=item.workbench;
   const tool=kind==='lane'?lane:kind==='craft'?craftWorkbench:musicWorkbench;
   if(!grounded){notice('站稳后再使用工作台。');return;}
   fadeReference();stopInput(true);
   if((kind==='lane'?tool?.open(name,false,item):tool?.open(name))===false)return;
   visited.add(item);actionCount++;
   play.inert=true;
   document.body.classList.add('workbench-active');
   syncEncounter();return;
  }
  const result=item.activate();
  if(result?.transitOrigin){
   if(!grounded||seat){notice('到站台站稳后再上车。');return;}
   const lockFrom=!touch&&isLocked()?renderer.domElement:null;
   fadeReference();stopInput(!lockFrom);
   const access=avatar?.transitAccess;
   const dock=access?.root?{...access,world,eye:cam.position.toArray(),eyeYaw:cam.rotation.y,
    eyePitch:cam.rotation.x,fov:cam.fov}:null;
   if(transitRide.open(result.transitOrigin,{dock,lockFrom,sourceWorld:world})===false){notice('没有可乘的下一段。');return;}
   play.inert=true;actionCount++;syncEncounter();return;
  }
  if(result?.sandFocus&&site.id==='mazu')cam.lookAt(...result.sandFocus);
  if(result?.island&&site.id==='mazu'){
   islandTour.open();visited.add(item);actionCount++;syncEncounter();return;
  }
  if(result?.umbrella){
   if(!grounded){notice('站稳后再推拉伞套。');return;}
   fadeReference();stopInput(true);
   if(!umbrellaWorkbench.open(result.umbrella)){notice('暂时无法加载油纸伞。');return;}
   play.inert=true;document.body.classList.add('workbench-active');visited.add(item);actionCount++;syncEncounter();return;
  }
  if(result?.jiuliPaper){
   if(!grounded||seat){notice('站稳后再打开作品。');return;}
   fadeReference();stopInput(true);
   if(!jiuliPaperPanel.open(result.jiuliPaper))return;
   play.inert=true;visited.add(item);actionCount++;syncEncounter();return;
  }
  if(result?.waterScope){
   if(!grounded||seat){notice('站稳后再使用观测镜。');return;}
   fadeReference();stopInput(true);
   if(!waterScope.open(result.waterScope))return;
   play.inert=true;visited.add(item);actionCount++;syncEncounter();return;
  }
  if(result?.riverStage&&avatar?.riverStage){
   if(!grounded){notice('站稳后再调水位。');return;}
   fadeReference();stopInput(true);
   const target=direction=>cam.lookAt(V(direction==='upper'?[-28,-.48,-12.5]:[10.8,-1.43,-13.6]));
   if(!riverStagePanel.open(avatar.riverStage,target))return;
   play.inert=true;visited.add(item);actionCount++;syncEncounter();return;
  }
  visited.add(item);actionCount++;
  syncEncounter();
  if(!reduced&&useButton.animate)useButton.animate(
   [{scale:.96},{scale:1.04},{scale:1}],{duration:280,easing:'ease-out'});
  const cue=result?.audio||item.audio||(item.title==='庭院鼓架'?'drum':null);
  const sound=cue&&gameAudio.play(cue),s=gameAudio.status();
  if(result?.journal){journey.open(result.journal);return}
  if(result?.photo){fadeReference();stopInput(true);photoUI.show(result.photo)}
  else if(result?.gesture?.type==='bow')notice(beginBow(result.gesture.altar)?result.message:'请落地站稳，再在蒲团行礼。')
  else{
   const msg=typeof result==='string'&&result?result:result?.message??item.title+' · 已互动';
   if(!cue||sound||s==='running')notice(msg,result?.sandFocus?'sand':'walk');
   else if(s==='muted')notice(msg+'（音效已静音）');
   else if(s==='unavailable')notice(msg+'（本浏览器不支持音效）');
   else notice(msg+'（声音未开启，可点工具栏试听）');
  }
 }catch(e){console.error(e);notice('暂时无法互动，请重试。')}
 focusWalk();
}
const compactFlight=matchMedia('(orientation:landscape) and (max-height:520px), (max-width:520px) and (max-height:700px)');
function syncAirCopy(){
 if(!tour)return;
 const show=tour.showCopy??!compactFlight.matches;
 $('#airCopy').hidden=!show;
 const button=$('#airToggle');
 button.textContent=show?'收起解说':'展开解说';
 button.setAttribute('aria-expanded',String(show));
}
function toggleTour(){
 if(mode==='tour'){
  if(tour.qaManual){restoreTour();return}
  if(!tour.skip)tour.skip={from:(tour.blend<.5&&tour.fromCamera?tour.fromCamera:cam).clone(),time:0};
  return;
 }
 if(mode!=='walk')return;
 clearSeat(true);stopInput(true);clearEncounter();$('#controls').hidden=true;$('#airPresentation').hidden=false;
 air.textContent='跳过导览';air.setAttribute('aria-label','跳过导览');phase('tour');
 $('#airPause').textContent='暂停导览';$('#airPause').setAttribute('aria-pressed','false');
 tour=makeFlight(T,avatar,cam,reduced);
 syncAirCopy();
}
function restoreTour(){
 const saved=tour;
 stopInput(false);cam.position.copy(saved.origin);cam.quaternion.copy(saved.orientation);standAtCamera();
 clearEncounter();
 walk();
}
function fly(dt){
 if(!tour||utilityOpen())return;
 if(tour.skip){
  const x=(tour.skip.time+=dt)/tour.fadeTime;
  cam.position.copy(tour.origin);cam.quaternion.copy(tour.orientation);
  tour.fromCamera=tour.skip.from;tour.blend=ease(x);
  if(x>=1)restoreTour();
  return;
 }
 if(tour.paused)return;
 const u=Math.min(1,(tour.time+=dt)/tour.duration);
 const t=sampleFlight(tour,cam,u);
 $('#airRule i').style.transform='scaleX('+u+')';
 const notes=AIR_NOTES[site.id];
 const index=Math.min(notes.length-1,Math.floor(t*notes.length));
 const [heading,copy]=notes[index];
 const section=$('#airPresentation');
 if(section.dataset.index!==String(index)||section.dataset.site!==site.id){
  section.dataset.index=String(index);section.dataset.site=site.id;
  $('#airIndex').textContent=(index+1)+' / '+notes.length;
  $('#airTitle').textContent=heading;
  $('#airCopy').textContent=copy;
 }
 if(u>=1)restoreTour();
}
function drawFlight(){
 if(tour?.fromCamera&&tour.blend>0&&tour.blend<1){
  tour.dissolve??=makeAirDissolve(T,renderer);
  tour.dissolve.render(world,tour.fromCamera,cam,tour.blend);
 }else if(tour?.fromCamera&&tour.blend===0)renderer.render(world,tour.fromCamera);
 else renderer.render(world,waterScope?.camera(cam)??cam);
}
function joystick(e){
 const r=stick.getBoundingClientRect(),rx=r.width*.31;
 movement.set((e.clientX-r.left-r.width/2)/rx,(e.clientY-r.top-r.height/2)/rx).clampLength(0,1);
 stick.firstElementChild.style.transform='translate('+movement.x*rx+'px,'+movement.y*rx+'px)';
}
function releaseStick(){stickId=null;movement.set(0,0);stick.firstElementChild.style.transform='none'}
function stopInput(release){
 finishBow();
 if(mode==='walk'&&avatar&&!seat)standAtCamera();
 pressed.clear();lookDrag=usePress=null;velocity.set(0,0);releaseStick();
 if(release&&isLocked())document.exitPointerLock();
}
function rotate(dx,dy,s){
 if(seat?.motion)return;
 cam.rotation.y-=dx*s;cam.rotation.x=clamp(cam.rotation.x-dy*s,-1.47,1.47);
 if(seat){
  const base=seat.item.seat.yaw,d=cam.rotation.y-base;
  cam.rotation.y=base+clamp(Math.atan2(Math.sin(d),Math.cos(d)),-1.65,1.65);
  cam.rotation.x=clamp(cam.rotation.x,-1.02,.86);
 }
}
function lock(){
 if(mode!=='walk'||utilityOpen()||bow||isLocked())return;
 if(!renderer.domElement.requestPointerLock)return notice('浏览器不支持锁定鼠标，按住画面拖动即可转向。');
 try{renderer.domElement.requestPointerLock()?.catch(()=>notice('请按住画面拖动转向，或在独立窗口中锁定鼠标。'))}
 catch{notice('浏览器暂不支持锁定，请按住画面拖动转向。')}
}
function controlCode(e){
 if(e.code==='Space'||e.key===' '||e.key==='Spacebar'||e.key==='Space'||e.keyCode===32||e.which===32)return 'Space';
 if(e.code&&e.code!=='Unidentified')return e.code;
 if(/^[a-z]$/i.test(e.key||''))return 'Key'+e.key.toUpperCase();
 if(/^[0-9]$/.test(e.key||''))return 'Digit'+e.key;
 if(e.key==='Shift')return 'ShiftLeft';
 return e.key;
}
function openGamePhoto(){
 if(mode!=='walk'||!world||utilityOpen()||bow||!grounded||seat?.motion)return;
 pendingJump=false;stopInput(true);clearEncounter();
 gamePhoto?.open();
}
function setupControls(){
 const canvas=renderer.domElement;
 canvas.tabIndex=0;
 const bindKey=keyboardPanel({canvas,refresh:syncTouch});
 touchSettings=initTouchSettings({beforeOpen:()=>stopInput(true),onClose:focusWalk});
 $('#cameraMode').onclick=openGamePhoto;
 for(const query of [coarse,fine]){
  const update=()=>selectControls(preferTouch());
  if(query.addEventListener)query.addEventListener('change',update);else query.addListener?.(update);
 }
 ui=initGuide({
  meta,
  prepare:()=>{stopInput(true);$('#renderProfile').value=profile},
  onClose:()=>{
   const requested=normProfile($('#renderProfile').value);
   if(requested!==profile&&quality(lowFor(requested))){
    profile=requested;budget.reset();resize();
    try{localStorage.setItem(modeKey,profile)}catch{}
   }
   focusWalk();
  }
 });
 let chosenSun='auto';
 for(const [trigger,sheet] of [['#dayClock',timeSheet],['#openReading',readSheet]]){
  $(trigger).onclick=()=>{
   if(mode!=='walk'||bow||utilityOpen())return;
   stopInput(true);sheet.showModal();
  };
  sheet.querySelector('.dismiss').onclick=()=>sheet.close();
  sheet.addEventListener('click',event=>{
   if(event.target!==sheet)return;
   const r=sheet.getBoundingClientRect();
   if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)sheet.close();
  });
  sheet.addEventListener('close',focusWalk);
 }
 $('#readRoute').onclick=()=>{readSheet.close();$('#tips').click();$('#routeGuide').click()};
 const choices=[...timeSheet.querySelectorAll('[data-sun]')];
 for(const option of choices){
  option.setAttribute('aria-pressed',String(chosenSun===option.dataset.sun));
  option.onclick=()=>{
   chosenSun=option.dataset.sun;
   chooseSun(chosenSun==='auto'?null:Number(chosenSun));
   for(const button of choices)button.setAttribute('aria-pressed',String(chosenSun===button.dataset.sun));
   timeSheet.close();
  };
 }
 $('#reset').onclick=()=>{resetPlayer();walk()};
 back.onclick=returnMap;air.onclick=toggleTour;$('#lock').onclick=lock;
 compactFlight.addEventListener('change',syncAirCopy);
 $('#airToggle').onclick=()=>{
  if(mode!=='tour'||!tour)return;
  tour.showCopy=$('#airCopy').hidden;
  syncAirCopy();
 };
 $('#airPause').onclick=()=>{
  if(mode!=='tour'||!tour)return;
  tour.paused=!tour.paused;
  $('#airPause').textContent=tour.paused?'继续导览':'暂停导览';
  $('#airPause').setAttribute('aria-pressed',String(tour.paused));
 };
 let nativeUse=null;
 useButton.onpointerdown=e=>{
  if(usePress||e.button!==0||!action||isLocked())return;
  nativeUse=null;
  usePress={id:e.pointerId,item:action,x:e.clientX,y:e.clientY};
  try{useButton.setPointerCapture(e.pointerId)}catch{}
 };
 useButton.onlostpointercapture=useButton.onpointercancel=e=>{
  if(usePress?.id===e.pointerId)usePress=null;
 };
 useButton.onpointerup=e=>{
  if(usePress?.id!==e.pointerId)return;
  const press=usePress;usePress=null;
  if(Math.hypot(press.x-e.clientX,press.y-e.clientY)>16)return;
  const rect=useButton.getBoundingClientRect();
  if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)return;
  // Let the primary touch complete its native click before showing a dialog.
  // Otherwise the late click can land on a slider that did not exist on press.
  // Secondary fingers may not produce a click (e.g. joystick held), so keep
  // their existing release-to-interact behavior.
  if(e.pointerType==='touch'&&e.isPrimary)nativeUse={item:press.item,at:performance.now()};
  else use(press.item);
 };
 useButton.onclick=e=>{
  const queued=nativeUse;nativeUse=null;
  if(!e.detail||!window.PointerEvent)use(action);
  else if(queued&&performance.now()-queued.at<600)use(queued.item);
 };
 // Fire on press, including a non-primary touch while another finger holds
 // the joystick. No pointer capture is required to start a jump.
 let skipClick=false;
 function pressJump(e){
  if(e.pointerType==='mouse'&&e.button!==0)return;
  skipClick=true;e.preventDefault();e.stopPropagation();
  focusWalk();jump();
 }
 jumpButton.addEventListener('pointerdown',pressJump);
 if(!window.PointerEvent)jumpButton.addEventListener('touchstart',pressJump,{passive:false});
 jumpButton.addEventListener('click',e=>{
  // A long press can synthesize a click after landing. Do not trigger twice.
  e.preventDefault();
  if(!skipClick||!e.detail){focusWalk();jump()}
  skipClick=false;
 });
 // Capture configured keys before button activation or page scrolling.
 window.addEventListener('keydown',e=>{
  const code=controlCode(e);
  if(bow){if(code==='Escape')finishBow();e.preventDefault();return}
  if(bindKey(e,code)||utilityOpen()||e.target?.closest?.('input,textarea,select,[contenteditable="true"],dialog[open]'))return;
  if(code==='Escape'){
   if(mode==='tour')toggleTour();else if(mode==='routes')zoom(false);
   return;
  }
  if((code==='Space'||code==='Enter')&&e.target?.closest?.('button'))return;
  if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
  const control=bound(code);
  if(mode!=='walk'&&mode!=='tour'&&!(entering&&control==='jump'))return;
  if(!control){
   if(code==='KeyQ'&&seat?.item.seat.activity&&!e.repeat){e.preventDefault();seatActivity();return;}
   if(code==='Space')e.preventDefault();
   return;
  }
  e.preventDefault();e.stopPropagation();
  if(e.repeat||pressed.has(code))return;
  if(stickId===null)selectControls(false);
  pressed.add(code);
  if(control==='tour')return toggleTour();
  if(control==='map')return returnMap();
  if(control==='help')return $('#tips').click();
  if(control==='jump'){focusWalk();jump();return}
  if(mode!=='walk')return;
  if(control==='photo')return openGamePhoto();
  if(control==='lock')return isLocked()?document.exitPointerLock():lock();
  if(control==='reset')return resetPlayer();
  if(control==='interact'&&action)return use(action);
 },true);
 window.addEventListener('keyup',e=>{
  const code=controlCode(e);pressed.delete(code);
  if(code==='Space'&&!utilityOpen()&&mode==='walk'&&!e.target?.closest?.('button'))e.preventDefault();
 },true);
 document.addEventListener('pointerlockchange',()=>{
  lookDrag=null;lockSince=isLocked()?performance.now():-Infinity;
  if(isLocked()){touch=false;focusWalk()}
  syncTouch();
 });
 // A scene click only acquires pointer lock. A locked mouse click never
 // jumps: the keyboard binding and the explicit on-screen button are separate.
 document.addEventListener('pointerlockerror',()=>notice('无法锁定鼠标，按住画面拖动即可转向。'));
 document.addEventListener('mousemove',e=>{
  if(mode!=='walk'||bow||utilityOpen()||!isLocked())return;
  const dx=e.movementX,dy=e.movementY;
  if(!dx&&!dy)return;
  // A browser can recenter the OS pointer after lock, even a long frame
  // later. Reject exact warps without discarding ordinary small movements.
  const warp=(x,y)=>Math.abs(dx+e.clientX-x)<1.1&&Math.abs(dy+e.clientY-y)<1.1;
  if(Math.abs(dx)+Math.abs(dy)>24&&(warp(0,0)||warp(innerWidth/2,innerHeight/2)))return;
  const first=performance.now()-lockSince<650;
  lockSince=-Infinity;
  if(first&&(Math.abs(dx)>innerWidth*.32||Math.abs(dy)>innerHeight*.32))return;
  rotate(dx,dy,.0024)
 });
 window.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'||e.pointerType==='pen')selectControls(true);
  // Mobile WebViews can synthesize mouse activations for normal navigation
  // buttons; only a mouse actually operating the scene changes the layout.
  else if(mode==='walk'&&e.target===canvas&&e.pointerType==='mouse'&&
    !e.sourceCapabilities?.firesTouchEvents&&stickId===null)selectControls(false);
 },true);
 canvas.onpointerdown=e=>{
  if(mode!=='walk'||bow||utilityOpen()||lookDrag||isLocked()||e.button!==0)return;
  focusWalk();
  try{canvas.setPointerCapture(e.pointerId)}catch{}
  lookDrag={id:e.pointerId,x:e.clientX,y:e.clientY,dragging:false};
 };
 canvas.onpointermove=e=>{
  if(!lookDrag||lookDrag.id!==e.pointerId||isLocked())return;
  const dx=e.clientX-lookDrag.x,dy=e.clientY-lookDrag.y;
  // Commit a drag only when it has moved out of tap slop. Apply its
  // entire initial delta once, so a click cannot also nudge the view.
  if(!lookDrag.dragging&&Math.hypot(dx,dy)<(e.pointerType==='touch'?6:4))return;
  lookDrag.dragging=true;lookDrag.x=e.clientX;lookDrag.y=e.clientY;
  rotate(dx,dy,e.pointerType==='touch'?.005:.0038);
 };
 canvas.onpointerup=e=>{
  if(lookDrag?.id!==e.pointerId)return;
  if(e.pointerType==='mouse'&&!lookDrag.dragging)lock();lookDrag=null;
 };
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(lookDrag?.id===e.pointerId)lookDrag=null};
 stick.onpointerdown=e=>{if(bow||seat||utilityOpen()||stickId!==null)return;try{stick.setPointerCapture(e.pointerId)}catch{}stickId=e.pointerId;joystick(e)};
 stick.onpointermove=e=>{if(e.pointerId===stickId)joystick(e)};
 stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(e.pointerId===stickId)releaseStick()};
 window.addEventListener('blur',()=>{pendingJump=false;stopInput(true)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopInput(true);old=performance.now()});
 window.addEventListener('resize',resize);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();report(new Error('WebGL context lost'),'图形环境已中断')});
}
function syncSoundState(state){
 if(['muted','unavailable','paused'].includes(state))narrator?.stop();
 const button=$('#sound');
 if(button){
  const lab={muted:'静音',running:'声音',waiting:'开声',opening:'开声',blocked:'开声',paused:'声音',unavailable:'无声'};
  const title={muted:'已静音',running:'已开启',waiting:'待开启',opening:'正在开启',blocked:'浏览器未开启',paused:'当前已暂停',unavailable:'浏览器不支持'};
  button.textContent=lab[state]??'声音';
  button.dataset.audioState=state;
  button.title='音效与试听 · '+(title[state]??'待开启');
  button.setAttribute('aria-label',button.title);
 }
 soundPanel?.sync(state);
}
function groundSound(id,p){
 const {x,z}=p;
 if(id==='jiulihu')return jiuliFootSurface(x,z);
 if(id==='mulan')return avatar?.footstepsAt?.([x,p.y,z])??'stone';
 if(id==='xinghua')return z<-24||Math.abs(x)>8.7?'wood':'brick';
 if(id==='mazu'&&z>37.31)return coastSound(x,z);
 if(id==='mazu')return (Math.abs(x)>17&&x>-22&&z<0&&z>-41)||(Math.abs(x)<13&&z<-31&&z>-36)?'wood':(Math.abs(x)<12&&z<-10&&z>-22)?'brick':'stone';
 if(id==='guanghua')return z<-56?'earth':'stone';
 if(id==='shaolin')return (z<-50&&z>-59&&Math.abs(x)<7.8||x>=24.51&&x<=39.63&&z>=-15.46&&z<=-3.67)?'wood':'stone';
 return 'stone';
}
function frame(now){
 if(mode==='error')return;
 const gap=now-old,dt=clamp(gap*.001,0,.135);old=now;elapsed+=dt;
 if(seven?.active){budget.pause();seven.frame(dt,now);requestAnimationFrame(frame);return}
 if(profile==='auto'&&mode==='walk'&&!document.hidden&&!utilityOpen()&&!(typeof __ANCHOR_PROOF__!=='undefined'&&__ANCHOR_PROOF__&&document.body.classList.contains('qa-hide-hud'))){
  if(budget.sample(gap,low))setRenderSize();
 }else budget.pause();
 if(transition){
  const t=clamp((now-transition.since)*.001/transition.seconds,0,1);transition.draw(t);
  if(t===1){const done=transition.finish;transition=null;done()}
 }
 if(mode==='walk'&&(!(typeof __ANCHOR_PROOF__!=='undefined'&&__ANCHOR_PROOF__)||!document.body.classList.contains('qa-hide-hud')))step(dt);if(mode==='tour')fly(dt);
 updateRef(cam.position);
 if(world){
  if(!statues?.isOpen())lighting?.update(cam);
  const state=lighting?.snapshot();
  if(state){const clock=$('#dayClock'),label=clock.firstElementChild,minute=Math.floor((state.seconds%720)*24/720*60);
   const hours=String((6+Math.floor(minute/60))%24).padStart(2,'0'),mins=String(minute%60).padStart(2,'0');
   const phase=state.phase==='night'?'夜晚':state.seconds<29?'清晨':state.seconds>331?'黄昏':'白昼';
   const text=phase+' · '+hours+':'+mins;
   if(label.textContent!==text){label.textContent=text;clock.dataset.phase=phase;}
   clock.disabled=mode!=='walk'||!!bow;
  }
  if(!modalOtherThanPhoto()&&(!(typeof __ANCHOR_PROOF__!=='undefined'&&__ANCHOR_PROOF__)||!document.body.classList.contains('qa-hide-hud')))avatar?.update?.(dt,elapsed,cam.position,mode,sceneFeedback);
 }
 journey?.tick();
 multiplayer?.update(dt);
 // Aerial playback and its pause/skip controls are part of the current
 // scene, not a mute boundary. A moving camera must not select a different
 // room cue as it flies above that room.
 const introducing=mode==='tour'||(mode==='transition'&&entering&&site&&mixPass);
 const mulanWater=site?.id==='mulan'&&!transitRide?.isOpen()&&(mode==='walk'||mode==='tour')?avatar?.riverStage?.snapshot():null;
 if(mulanWater){
  const {x,y,z}=cam.position;
  mulanWaterAudio.update({x,y,z,head:mulanWater.head,tail:mulanWater.lowerSurface,muted:gameAudio.muted(),roof:fieldNote?.id==='mulan-museum-hall'});
 }else mulanWaterAudio.update(null);
 const musicPosition=mode==='tour'?(tour?.origin??cam.position):cam.position;
 const inspectingWater=mode==='walk'&&site?.id==='jiulihu'&&(waterScope?.isOpen()||jiuliPaperPanel?.isOpen());
 sceneBgm.update(dt,{site:site?.id,pos:musicPosition,
  blocked:!introducing&&(mode!=='walk'||(utilityOpen()&&!inspectingWater&&!soundPanel?.isOpen()&&!(site?.id==='mulan'&&riverStagePanel?.isOpen())&&!transitRide?.carryStreetMusic())||!!bow),
  ride:transitRide?.musicState(),warmSite:entering?site?.id:null,mixDuck:gameAudio.musicDuck()*(inspectingWater?.62:1),busMotorSpeed:gameAudio.motorSpeed()});
 gameAudio.update(dt,transitRide?.footsteps()??{pos:cam.position,grounded,mode,surface:groundSound(site?.id,cam.position),active:!utilityOpen()&&!bow&&!seat});
 if(workbenchOpen()){
  if(statues?.isOpen())statues.frame(world,lighting,renderer);
  else if(islandTour?.isOpen())islandTour.frame(dt);
  else if(lane?.live())renderer.render(world,lane.view(cam));
  requestAnimationFrame(frame);return;
 }
 if(photoOpen())gamePhoto.render(now);
 else if(mode==='walk'||mode==='tour'){
  if(!(__ANCHOR_PROOF__&&mode==='tour'&&tour?.qaManual))drawFlight();
 }
 else{
  atlasFrame();
  if(mixPass)mixPass.render();else renderer.render(atlas.scene,atlas.camera);
 }
 requestAnimationFrame(frame);
}
try{
 renderer=new T.WebGLRenderer({antialias:!low,alpha:true,powerPreference:low?'low-power':'high-performance'});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 $('#stage').append(renderer.domElement);
 photoUI=photoPanel(()=>focusWalk());
 riverStagePanel=mountRiverStagePanel({onClose:()=>{
  play.inert=false;
  if(mode==='walk'){action=closestAction();syncEncounter();focusWalk();}
 }});
 const benchClosed=()=>{
  if(workbenchOpen())return;
  play.inert=false;document.body.classList.remove('workbench-active');syncEncounter();focusWalk();
 };
 statues=mazuCloseup({
  T,prepare(){
   if(mode!=='walk'||site?.id!=='mazu'||!world||utilityOpen()||bow)return false;
   stopInput(true);fadeReference();play.inert=true;return true;
  },after:benchClosed
 });
 renderer.domElement.addEventListener('webglcontextrestored',statues.invalidate);
 const seeStatues=()=>statues.open(fieldNote?.id?.startsWith('mazu-tianhou'));
 $('#readStatues').onclick=()=>{readSheet.close();seeStatues()};
 islandTour=islandViewer({
  renderer,low,reduced,prepare:()=>{fadeReference();stopInput(true);play.inert=true;},
  travel:goToEntry,after:benchClosed
 });
 waterScope=mountWaterScope(T,benchClosed);
 jiuliPaperPanel=mountJiuliPaper(benchClosed);
 const benchProfile=()=>low?'economy':'standard';
 transitRide=mountTransit({
  sharedRenderer:renderer,narrator,autoSeat:()=>preferences.quickSeat,
  onArrive:transitArrival,prepareArrival:prepareTransitArrival,getRideLink:()=>multiplayer?.ride,
  setBusMotor:gameAudio.setBusMotor,setFerryAmbience:gameAudio.setFerryAmbience,openSound:anchor=>soundPanel?.open(anchor),unlockAudio:gameAudio.unlock,onMap:returnMap,
  onClose(info){benchClosed();if(info?.reason==='party-reset')notice('乘车连接已重置，请在站台重新上车。');}
 });
 lane=mountLane({onClose:benchClosed,leaveSeat,seatActivity,muted:()=>gameAudio.muted(),low:()=>low});
 umbrellaWorkbench=mountUmbrellaWorkbench({onClose:benchClosed,low:()=>low});
 craftWorkbench=mountCraftWorkbench({onClose:benchClosed,profile:benchProfile,audioEnabled:()=>!gameAudio.muted()});
 musicWorkbench=mountMusicWorkbench({onClose:benchClosed,profile:benchProfile,audioEnabled:()=>!gameAudio.muted()});
 journey=initJourney({
  getScene:()=>mode==='walk'&&avatar&&site?{id:site.id,ground:avatar.ground,stations:avatar.landmarkStations,interactions:avatar.interactions,
   stop:avatar.transitAccess?.step,doors:avatar.publicDoors,coast:avatar.coastStops,circuit:avatar.circuit}:null,
  meta,narrator,goToEntry,showIsland:()=>islandTour.open(),seeStatues,getPhotos:scenePhotos,
  getReading:()=>makeFieldNote(site.id,findRoom(avatar.roomZones,cam.position.x,cam.position.z,feetY)),
  capture:()=>{
   if(mode!=='walk'||!world||!avatar)return null;
   try{return postcardFrame(T,renderer,world,cam)}
   catch{
    // Devices without an offscreen target can still export the walk viewport.
    renderer.render(world,cam);return renderer.domElement;
   }
  },
  getPose:()=>({feet:[cam.position.x,feetY,cam.position.z],yaw:cam.rotation.y}),visible:()=>mode==='walk'&&!utilityOpen(),
  prepare:()=>stopInput(true),onClose:focusWalk});
 const photoSheet=document.createElement('style');photoSheet.textContent=photoStyles;document.head.append(photoSheet);
 gamePhoto=createPhotoMode({THREE:T,renderer,camera:cam,scene:()=>world,host:document.body,low:()=>low,
  photoContext:()=>({id:site?.id,title:site?.title,anchors:avatar?.photoAnchors??avatar?.landmarkStations??[]}),
  onCapture:meta=>avatar?.onPhotoCapture?.(meta),
  onOpen:()=>{document.body.classList.add('photo-mode-active');play.inert=true;},
  onClose:()=>{document.body.classList.remove('photo-mode-active');play.inert=false;focusWalk();}
 });
 multiplayer=initMultiplayer(T,{
  getWorld:()=>world,
  getPose:()=>({scene:mode==='walk'?site?.id:null,pos:cam.position.toArray(),rotation:cam.rotation.y,feetY,grounded,
   seated:!!seat,seatId:seat?.item.seat.id,seatYaw:seat?.item.seat.yaw,seatHeight:seat&&seat.item.seat.position[1]-feetY}),
  setNotice:notice,prepare:()=>stopInput(true),onClose:focusWalk,
  onRoomExit:()=>{if(seat){clearSeat(true);clearEncounter();focusWalk();}}
 });
 soundPanel=createSoundPanel({button:$('#sound'),audio:gameAudio,music:sceneBgm,prepare:()=>stopInput(true),onClose:()=>transitRide?.isOpen()?transitRide.focus():focusWalk()});
 syncSoundState(gameAudio.status());
 // Mouse/key activation can occur on press; mobile may only grant it on
 // touch release. Listen to both, but never start from scripted events.
 const soundGesture=e=>{
  if(e.type==='pointerdown'&&e.pointerType==='touch'&&!navigator.userActivation?.isActive)return;
  if(e.isTrusted&&!e.repeat&&mode==='walk'&&!utilityOpen()&&!e.target?.closest?.('#sound')){gameAudio.unlock();sceneBgm.unlock();}
 };
 for(const e of ['pointerdown','pointerup','touchend','click','keydown'])window.addEventListener(e,soundGesture,{capture:true,passive:true});
 const screenMode=initScreenMode({buttons:document.querySelectorAll('[data-screen-toggle]'),blocked:utilityOpen,
  prepare:()=>stopInput(true),resized:resize});
 window.__putianScreenQA=()=>screenMode.snapshot();
 setupAtlas();setupControls();syncTouch();resize();overview(false);
 seven=mountSeven({T,meta,renderer,disposeGroup,reduced,economy:()=>low,game:gameAudio,
  enter(){
   if(!['province','routes'].includes(mode)||utilityOpen()||transition||document.querySelector('dialog[open]'))return;
   const from=mode;stopInput(true);phase('seven');return from;
  },leave:overview});
 document.fonts?.ready.then(positionPins);
 window.__putianQA=()=>({mode,sceneMusic:sceneBgm.snapshot(),waterScope:waterScope?.snapshot(),input:touch?'touch':'desktop',grounded,jumpCount,verticalSpeed,riverStage:avatar?.riverStage?.snapshot()??null,mulanWaterSound:site?.id==='mulan'?mulanWaterAudio.state():null,groundY:mode==='walk'?avatar.ground(cam.position.x,cam.position.z):null,eyeHeight:avatar?.eye??null,sceneId:site?.id??null,lighting:lighting?.snapshot(),multiplayer:multiplayer?.snapshot(),audio:gameAudio.snapshot(),bowing:!!bow,pos:cam.position.toArray(),yaw:cam.rotation.y,pitch:cam.rotation.x,low,locked:isLocked(),seat:seat?.item.seat.id??null,seated:!!seat,motion:seat?.motion??null,photoAudit:avatar?.photoAudit??null,doors:avatar?.publicDoors??[],seats:(avatar?.seats??[]).map(s=>({id:s.id,title:s.title,position:[...s.position],entry:[...s.entry],yaw:s.yaw})),hotspot:fieldNote?.title??site?.title,fieldRoom:fieldNote?.id===site?.id?null:fieldNote?.id??null,guideTextLength:lengthHan(fieldNote?.text??''),tourStep:mode==='tour'?+$('#airPresentation').dataset.index:null,interaction:action?.title??null,actionCount,actions:[...(avatar?.interactions??[]),...(avatar?.seatActions??[])].map(i=>({title:i.title,label:actionLabel(i),position:[...i.position],radius:i.radius??4,visited:visited.has(i)})),geometry:renderer.info.memory.geometries,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles});
 window.__putianRenderQA=()=>({profile,low,scale:budget.scale(),ratio:renderer.getPixelRatio()});
 window.__putianJourneyQA=()=>journey?.snapshot();
 window.__putianSurfacesQA=()=>{
  const counts={};
  world?.traverse(o=>{
   const name=o.material?.normalMap?.userData.bakedSurface;
   if(name)counts[name]=(counts[name]??0)+1;
  });
  return counts;
 };
 window.__putianPhotoQA=()=>gamePhoto?.snapshot()??null;
 // Read-only view for map QA; it cannot navigate or change camera state.
 if(typeof __ANCHOR_PROOF__!=='undefined'&&__ANCHOR_PROOF__){
  window.__putianLightQA=seconds=>lighting?.setTestSeconds(seconds);
  window.__putianTourFrame=(fraction)=>{
   if(mode!=='tour'||!tour||!Number.isFinite(fraction))return null;
   tour.qaManual=true;tour.paused=false;tour.time=tour.duration*clamp(fraction,0,.998);fly(0);tour.paused=true;
   lighting?.update(cam);avatar?.update?.(0,elapsed,cam.position,mode,sceneFeedback);drawFlight();
   return {position:cam.position.toArray(),direction:cam.getWorldDirection(new T.Vector3()).toArray(),
    draw:renderer.info.render.calls,image:renderer.domElement.toDataURL('image/jpeg',.86)};
  };
  // QA-only fixed-pose captures. Esbuild removes the setter from the release.
  window.__putianAnchorProof=({position,look,second=155}={})=>{
   if(mode!=='walk'||![position,look].every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)))return false;
   stopInput(true);clearSeat(true);cam.position.fromArray(position);cam.lookAt(...look);
   feetY=cam.position.y-avatar.eye;verticalSpeed=0;grounded=true;velocity.set(0,0);
   lighting?.setTestSeconds(second);avatar.update?.(0,8,cam.position,mode);document.body.classList.add('qa-hide-hud');
   play.style.visibility='hidden';
   renderer.render(world,cam);return renderer.domElement.toDataURL('image/jpeg',.91);
  };
  // Position the QA visitor on an already-reachable floor tile, then let ordinary
  // encounter discovery, E / touch, and dialog focus drive the rest of the test.
  window.__putianWorkbenchPose=(title,at)=>{
   if(mode!=='walk'||utilityOpen())return false;
   const item=avatar?.interactions?.find(x=>x.title===title&&(x.workbench||x.paperExhibit||x.title==='纸伞开合样件'||x.title==='双瀑观测镜'||x.title==='上下游水位标尺'));
   if(!item||!Array.isArray(at)||at.length!==3||!at.every(Number.isFinite)||!canStand(at[0],at[2]))return false;
   stopInput(true);cam.position.fromArray(at);
   cam.lookAt(...(item.target??item.position));standAtCamera();
   return true;
  };
  window.__putianMusicProof=()=>musicWorkbench?.snapshot?.();
  window.__putianJiuliPaperProof=()=>jiuliPaperPanel?.snapshot();
  window.__putianBgmWalkPose=([x,z])=>{
   if(mode!=='walk'||utilityOpen()||![x,z].every(Number.isFinite)||!canStand(x,z))return false;
   stopInput(true);clearSeat(true);
   cam.position.set(x,avatar.ground(x,z)+avatar.eye,z);
   standAtCamera();return true;
  };
  window.__putianBeachProof=()=>avatar?.beachState?.();
  window.__putianTransitProof=()=>transitRide?.snapshot({seats:true});
  window.__putianTransitStreetProof=()=>{
   const get=x=>x&&({kind:x.kind,position:x.position,root:x.root,yaw:x.yaw,waiting:x.waiting,door:x.door,path:x.path});
   return {outgoing:get(avatar?.transitAccess),incoming:get(avatar?.transitArrival)};
  };
  window.__putianTransitStreetPose=()=>{
   if(mode!=='walk'||utilityOpen()||!avatar?.transitAccess)return false;
   const access=avatar.transitAccess;
   const at=access.position;
   if(!at||!access.door||!at.every(Number.isFinite))return false;
   const h=avatar.ground(at[0],at[2]);
   if(!Number.isFinite(h))return false;
   stopInput(true);cam.position.fromArray(at);
   if(!canStand(at[0],at[2]))return false;
   cam.lookAt(...(access.look??access.door));standAtCamera();return true;
  };

  window.__putianLandmarkProof=()=>avatar?.landmarkStations??[];
  window.__putianGpuBakeProof=()=>{
   const found={};
   avatar?.group?.traverse(o=>{
    for(const m of Array.isArray(o.material)?o.material:[o.material]){
     const map=m?.normalMap,id=map?.userData?.bakedSurface;
     if(!id||found[id]?.storage)continue;
     const image=map.image,handle=renderer.properties.get(map).__webglTexture;
     const gl=handle&&window.__putianTextureStorageProbe?.get(handle);
     found[id]={size:[image.width,image.height],storage:gl?.size??null,lastUpload:gl?.last??null};
    }
   });
   return found;
  };
 }
 window.__putianMapQA=()=>({
  m,portal,framing:framing&&{u:framing.u,v:framing.v},
  pin:site?.id??'putian',
  projected:dots.filter(d=>d.pt||d.id).map(d=>({id:d.id??'putian',...mapUV(d.p)}))
 });
 // Read-only compatibility pose for browser testing and external local players.
 window.putianWalk={pose:()=>mode==='walk'?{scene:site.id,position:cam.position.toArray(),rotation:cam.quaternion.toArray()}:null};
 requestAnimationFrame(frame);
}catch(e){report(e,'无法开启三维漫游')}

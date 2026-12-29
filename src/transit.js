import {transitMusicState} from './music-transitions.js';
import * as T from 'three';
import style from './transit.css';
import {mountRideNotes,windowYaw} from './ride-notes.js';
import {journeyFor,linkedJourneys,stops} from './journey-routes.js';
import {createBus,boardingZ,exitZ,deckY} from './bus-model.js';
import {createFerry,saloonZ} from './ferry-model.js';
import {mountFerryExperience,saloonView} from './ferry-experience.js';
import {createStreet} from './street.js';
import {createSea,wenjia,ferryAt,ferryCruise} from './ferry-sea.js';
import {dispose} from './kit.js';

const PI=Math.PI, clamp=T.MathUtils.clamp;
const names={mazu:'湄洲妈祖祖庙',xinghua:'兴化府街区',guanghua:'广化寺',jiulihu:'九鲤湖',mulan:'木兰陂',shaolin:'南少林寺'};
const ease=x=>x*x*(3-2*x);
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
const controls=['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];
const stop=id=>stops[id]?.zh??names[id]??id;
const line=s=>s.kind==='bus'?s.line+' 路':s.line;

// Areas are clearance bounds for the camera centre. Crossing the curb is only
// possible where a fully open door and aisle meet; no collision bypass in travel.
export function busWalkable(x,z,phase) {
  if(phase==='station'&&x<=-1.61&&x>=-5.91&&z>=2.15&&z<=7.8)return true;
  if((phase==='station'||phase==='boarding')&&Math.abs(z-boardingZ)<.463&&x>=-1.83&&x<=.115)return true;
  if((phase==='arrived'||phase==='exiting')&&Math.abs(z-exitZ)<.45&&x>=-3.72&&x<=.3)return true;
  return Math.abs(x)<=.37&&z>=-4.43&&z<=3.229||x>=-.36&&x<=.103&&z>3.2&&z<=4.425;
}
export function mountTransit({narrator,autoSeat=()=>false,sharedRenderer=null,onArrive=()=>{},onClose=()=>{},prepareArrival=()=>null,getRideLink=()=>null,onMap=()=>{},setBusMotor=()=>{},setFerryAmbience=()=>{},openSound=()=>{},unlockAudio=()=>{}}={}) {
  const dialog=document.createElement('dialog');
  if(sharedRenderer)dialog.dataset.shared='true';
  dialog.id='ptJourney22';dialog.setAttribute('aria-label','乘车与轮渡');
  dialog.innerHTML=`<style>${style}</style>
   <canvas aria-label="拖动环顾，方向键或摇杆行走，点座椅入座" tabindex="0"></canvas>
   <div class="tShade"></div>
   <div class="tHeader">
   <div class="tHead">
    <div class="tKicker"><span class="tNumber"></span><span class="tDirection"></span></div>
    <div class="tTitle" aria-live="polite"></div><div class="tSubtitle"></div><div class="tParty" role="status" hidden></div>
    <div class="tTrack" hidden><div class="tMeter"></div></div>
   </div>
   <div class="tControls">
   <div class="tTopActions"><button type="button" data-t="sound">声音</button><button data-t="leave">返回</button></div>
   <div class="tViews"><button type="button" data-t="radio" hidden>报站</button><button type="button" data-t="window" hidden>看窗外</button></div>
   </div></div>
   <div class="tBroadcast" role="status" aria-live="polite" hidden></div>
   <div class="tStick" aria-label="行走摇杆"><i></i></div>
   <div class="tTools"><div class="tHint"></div><div class="tButtons">
   <button data-t="seat">起身</button><button data-t="action">上车</button>
   </div></div>
   <div class="tVeil" aria-hidden="true"></div>`;
  document.body.append(dialog);
  const $=s=>dialog.querySelector(s);
  const canvas=$('canvas'),sound=$('[data-t=sound]'),action=$('[data-t=action]'),leave=$('[data-t=leave]'),seat=$('[data-t=seat]'),
    veil=$('.tVeil'),stick=$('.tStick'),hint=$('.tHint'),title=$('.tTitle'),sub=$('.tSubtitle'),meter=$('.tMeter');
  const viewKey=$('[data-t=window]');
  const notes=mountRideNotes({narrator,radio:$('[data-t=radio]'),caption:$('.tBroadcast'),stopName:stop});
  let cabinView=null;
  viewKey.onclick=()=>{
    if(!chair||!['cabin','travel','arrived'].includes(phase))return;
    if(cabinView){
      Object.assign(player,cabinView);cabinView=null;
    }else{
      cabinView={yaw:player.yaw,pitch:player.pitch};
      player.yaw=windowYaw(vehicle,chair);player.pitch=-.045;
    }
    refresh();
  };
  const keys=new Set(),joy={x:0,y:0};
  const ray=new T.Raycaster(),ndc=new T.Vector2(),projected=new T.Vector3(),rayHits=[];
  const partyLabel=$('.tParty');
  let party=null,group=null,pending=null,partyNote='',leftGroup='',partyDepartAt=0,partyTransport=false;
  const transitioning=()=>['fade','loading','reveal','landing'].includes(phase);
  const fadeSeconds=matchMedia('(prefers-reduced-motion: reduce)').matches?.16:.47;
  let cabinMeshes=[];
  let renderer=sharedRenderer,scene,camera,stage,vehicle,view,route,rides,leg=0,step,boat;
  let portWorld=null,portProxy=null,portStage=null,portSeaView=null;
  const ferryTangent=new T.Vector3();
  let routeDaylight=null,portDaylight=null,portClock=0,travelOrigin=null;
  // Reuse the origin's live sky and dial. Road/cabin scenes have no clock
  // of their own; Wenjia is a different coordinate frame, not a new time.
  function bindTravelLight(source,target,yaw){
    if(!source?.world||!Number.isFinite(yaw))return null;
    const dome=source.world.getObjectByName('天际 · 日月星空');
    if(!dome?.material?.uniforms?.dark)return null;
    const sky=new T.Mesh(dome.geometry,dome.material);
    sky.frustumCulled=false;sky.renderOrder=dome.renderOrder;sky.rotation.y=-yaw;
    const src=dome.parent.children;
    const sun=src.find(x=>x.isDirectionalLight),fill=src.find(x=>x.isHemisphereLight);
    if(!sun||!fill)return null;
    const D=target.children.find(x=>x.isDirectionalLight),H=target.children.find(x=>x.isHemisphereLight);
    if(!D||!H)return null;
    target.add(sky);
    return {sky,sun,fill,D,H,yaw,source:source.world};
  }
  function updateTravelLight(a,c,seaView){
    if(!a)return;
    const {sky,sun,fill,D,H,yaw,source}=a;
    sky.position.copy(c.position);
    D.position.copy(sun.position).applyAxisAngle(dockUp,-yaw);
    D.color.copy(sun.color);D.intensity=sun.intensity;
    H.color.copy(fill.color);H.groundColor.copy(fill.groundColor);H.intensity=fill.intensity;
    const target=sky.parent,horizon=source.background;
    if(horizon?.isColor){
      target.background.copy(horizon);
      target.fog.color.copy(horizon);
      seaView?.daylight?.(horizon,sky.material.uniforms.dark.value,c);
    }
  }
  let departDock=null,arrivalPrep=null,activeDock=null,shownWorld='route',arrivalAttempted=false,leavingAt=0,arrivalStageAt=0;
  const dockWorldCamera=new T.PerspectiveCamera();
  const dockRotation=new T.Quaternion(),dockUp=new T.Vector3(0,1,0),dockLocal=new T.Vector3();
  const validDock=d=>!!(d?.world?.isScene&&Array.isArray(d.root)&&d.root.length===3&&d.root.every(Number.isFinite)&&Number.isFinite(d.yaw));
  function switchDock(dock){
    if(activeDock?.spec===dock)return;
    if(activeDock){
      if(activeDock.proxy)activeDock.proxy.visible=activeDock.visible;
      stage?.add(vehicle.root);
      activeDock.base.removeFromParent();
      activeDock=null;
    }
    if(validDock(dock)){
      const base=new T.Group();base.name='actual boarding vehicle';
      base.position.fromArray(dock.root);base.rotation.y=dock.yaw;
      dock.world.add(base);base.add(vehicle.root);
      activeDock={spec:dock,base,proxy:dock.visual,visible:dock.visual?.visible??true};
      if(activeDock.proxy)activeDock.proxy.visible=false;
      base.updateMatrixWorld(true);
    }
  }
  function disposeArrival(){
    if(arrivalPrep?.discard)arrivalPrep.discard();
    arrivalPrep=null;
  }
  function applyDockMotion(a,d){
    const m=a?.spec.motion;
    if(!m)return;
    const [pos,yaw]=m.pose(d);
    a.base.position.fromArray(pos);
    a.base.rotation.y=yaw;
    a.base.updateMatrixWorld(true);
  }
  function renderDock(){
    const {spec,base}=activeDock;
    dockWorldCamera.copy(camera);
    // The user camera remains in the same place/orientation while stepping over the door sill.
    dockWorldCamera.position.copy(camera.position).applyMatrix4(base.matrixWorld);
    dockRotation.setFromAxisAngle(dockUp,base.rotation.y);
    dockWorldCamera.quaternion.copy(camera.quaternion).premultiply(dockRotation);
    if(spec.wenjia){
      portSeaView?.update(portClock+elapsed);
      updateTravelLight(portDaylight,dockWorldCamera,portSeaView);
    }else if(spec.updateLighting){
      // A preloaded destination keeps ticking through approach and unloading.
      spec.updateLighting(dockWorldCamera);
    }
    renderer.render(spec.world,dockWorldCamera);
  }
  let phase='closed',player,chair=null,frameId=0,last=0,elapsed=0,age=0,progress=0,door=0;
  let ownsLock=false,unlockAt=-Infinity,handoffFrom=null;
  const hasTransitLock=()=>document.pointerLockElement===canvas||
    Boolean(handoffFrom&&document.pointerLockElement===handoffFrom);
  let guide=[],touch=false,drag=null,thumb=null,generation=0,failed=false,removed=false;
  const ferryExperience=mountFerryExperience(dialog,{
    read:()=>({boat,vehicle,chair,player,phase,pending}),
    refresh,resetInput,resetView(){cabinView=null},
    seatAt(){
      if(!canPick())return false;
      const used=new Set(group?.members.map(m=>m.seat));
      const dist=s=>Math.hypot(s.x-player.x,s.z-player.z);
      const choice=vehicle.seats.filter(s=>s.deckIndex===1&&!used.has(s.id)&&reachable(s)).sort((a,b)=>dist(a)-dist(b))[0];
      if(choice)sit(choice);
      return !!choice;
    }
  });
  function lightProof(){
    const world=activeDock?.spec.world??scene;
    if(!world)return null;
    const sky=world.getObjectByName('天际 · 日月星空')
      ??(routeDaylight?.sky.parent===world?routeDaylight.sky:portDaylight?.sky);
    const u=sky?.material?.uniforms;
    const rig=sky?.parent??world;
    const D=rig.children.find(x=>x.isDirectionalLight),H=rig.children.find(x=>x.isHemisphereLight);
    const cabin=vehicle?.root.getObjectByName('bus-cabin-lights');
    return {horizon:world.background?.getHexString(),fog:world.fog?.color.getHexString(),
      zenith:u?.zenith?.value.getHexString()??null,night:u?.dark?.value??null,lightPhase:u?.phase?.value??null,
      ambient:H?.intensity??null,key:D?.intensity??null,
      street:view?.lighting?.()??null,cabin:cabin?.children.filter(x=>x.isSpotLight).map(x=>x.intensity)??[]};
  }
  function snapshot(opts){return {active:dialog.open,phase,from:route?.from,to:route?.to,leg,step,progress,door,
    player:player&&{...player},pointerLocked:hasTransitLock(),seated:!!chair,seatId:chair?.id??null,fade:+veil.style.opacity,draws:renderer?.info.render.calls,
    rideGroup:group&&{...group,pending:pending?.op??null},rideStatus:partyNote,worldStage:shownWorld,
    ...(opts?.seats&&activeDock?.spec.motion?{dockPose:{position:activeDock.base.position.toArray(),yaw:activeDock.base.rotation.y}}:null),
    ...(opts?.seats?{seatTargets:seatTargets(),lighting:lightProof(),ferry:boat?ferryExperience.snapshot():null,
      ...(route?.optionalConnection?{coast:{
        berth:boat?[0,0,0]:[wenjia.busX,wenjia.deckY-.129,wenjia.busZ],
        sailing:vehicle?.root.position.toArray(),yaw:vehicle?.root.rotation.y,
        sky:(routeDaylight??portDaylight)?.sky.material.uniforms.horizon.value.getHexString()??null,
        night:(routeDaylight??portDaylight)?.sky.material.uniforms.dark.value??null,
      }}:null)}:null)}};
  function resetInput(){
    keys.clear();joy.x=joy.y=0;drag=null;thumb=null;stick.firstChild.style.transform='';
  }
  function setPhase(next){
    phase=next;age=0;resetInput();
    notes.change(next,step);
    if(next==='cabin'&&!party&&autoSeat()&&canPick()){
      const distance=s=>Math.hypot(s.x-player.x,(s.z-player.z)*(vehicle.lengthScale||1));
      const seats=vehicle.seats.filter(reachable).sort((a,b)=>distance(a)-distance(b));
      if(seats.length)sitHere(seats[0]);
    }
    refresh();
    dialog.dataset.transition=String(transitioning());
  }
  function refresh(){
    const ready=phase==='cabin',moving=phase==='travel',arrived=phase==='arrived',outside=phase==='station';
    const backToIsland=canDisembarkAtOrigin();
    const backFromRamp=backToIsland&&onOriginRamp();
    const lastRide=leg===rides.length-1;
    const portArrival=Boolean(route.optionalConnection&&boat&&!lastRide);
    const portChoice=Boolean(route.optionalConnection&&(phase==='port-walk'||leg>0&&outside));
    const isWalk=a=>a?.kind==='walk';
    const startWalk=leg===0&&isWalk(route.steps[0]), endWalk=lastRide&&isWalk(route.steps[route.steps.length-1]);
    $('.tNumber').textContent=line(step);
    $('.tDirection').textContent=(rides.length>1?'接驳 '+(leg+1)+'/'+rides.length:'游览接驳')+' · 往'+step.direction;
    title.textContent=arrived?stop(step.to)+'  到站':stop(step.from)+'  →  '+stop(step.to);
    sub.textContent=arrived
      ?(portArrival?'从舷梯下船，到文甲码头':'步行前往'+names[route.to])
      :portChoice?(boat?'沿带顶廊桥走到 361 路站台，也可返回六景地图':'可坐 361，或返回六景地图选景区')
      :outside&&startWalk?'从'+names[route.from]+'步行至站台'
      :outside?(boat?'沿舷梯登船':'从前门上车')
      :ready?(chair?(boat?'坐稳了，准备开航':'坐稳了，准备发车'):boat?'上下层均可入座，船尾侧梯上楼':'沿过道走近，点想坐的座位')
      :endWalk?'下车后步行至'+names[route.to]
      :portArrival?'到文甲码头'
      :'前往'+names[route.to];
    ferryExperience.render(sub);
    seat.hidden=!chair||!(ready||moving||arrived);
    if(!chair)cabinView=null;
    viewKey.hidden=seat.hidden;
    viewKey.textContent=cabinView?'回原视角':'看窗外';
    seat.disabled=!!pending||group?.phase==='prepare'||(ready&&group?.phase==='running');
    const aboard=group?.members.length??0,sitting=group?.members.filter(m=>m.seat!==null).length??0;
    const allReady=aboard&&aboard===sitting&&group.members.every(m=>m.linked);
    action.disabled=!backFromRamp&&(!!pending||(moving&&(shownWorld!=='route'||age<=.42))||(ready&&(!chair||party&&(!allReady||group?.phase!=='boarding'||!partyTransport))));
    const rideText=partyNote||(aboard>1?sitting+' / '+aboard+' 已入座':'');
    if(partyLabel.textContent!==rideText)partyLabel.textContent=rideText;
    partyLabel.hidden=!rideText||transitioning();
    action.hidden=!(outside||ready||moving||arrived||phase==='port-walk');
    action.textContent=phase==='port-walk'?'走向 361 路站台':backFromRamp?'下船回湄洲码头':outside?(boat?'登船':portChoice?'上 361 路':'上车'):ready?(boat?'开航':'发车'):moving?'跳过路程':arrived?(lastRide?(boat?'下船':'下车')+'去'+names[route.to]:'下船到文甲码头'):'';
    $('.tTrack').hidden=!(moving||phase==='docking');
    stick.hidden=!touch||!!chair||!(outside||ready||moving||arrived||phase==='port-walk');
    leave.hidden=transitioning()||phase==='origin-exit'||(boat&&ready&&!backToIsland);
    leave.textContent=backToIsland?'下船回湄洲码头':portChoice?'六景地图':'返回';
    hint.textContent=failed?'未能切换景区，点下车重试':phase==='boarding'?(boat?'沿舷梯进入客舱':'前门上车'):phase==='exiting'?(boat?'沿舷梯下船':'后门下车')
      :phase==='origin-exit'?'沿舷梯回到湄洲岛码头':phase==='docking'?(boat?'正在靠岸':'正在靠站'):touch?(chair?'滑动环顾窗外':'左手行走 · 右手环顾'):(chair?'':'WASD 行走 · ')+(ownsLock?'鼠标环顾 · Esc 释放':'点击锁定鼠标 · 也可拖动')+(canPick()?' · R 入座':'')+' · E 操作';
  }
  function resize(){
    if(!dialog.open||!camera)return;
    const w=dialog.clientWidth||innerWidth,h=dialog.clientHeight||innerHeight;
    camera.aspect=w/h;camera.fov=w<h?81:68;camera.updateProjectionMatrix();
    // In the main application #stage keeps ownership of the drawing buffer
    // and its automatic resolution budget. The dialog canvas catches input.
    if(sharedRenderer)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,touch?1.37:1.7,Math.sqrt(2200000/(w*h))));
    renderer.setSize(w,h,false);
  }
  function setLeg(index,reveal=false){
    ferryExperience.reset();switchDock(null);
    if(stage)dispose(stage);
    leg=index;step=rides[leg];boat=step.kind==='ferry';
    vehicle=boat?createFerry(step,{cabinLights:true}):createBus(step,stop(step.to));
    view=boat?createSea(step):createStreet(step);
    stage=new T.Group();stage.add(view.root,vehicle.root);scene.add(stage);
    cabinMeshes=[];
    (boat?vehicle.vessel:vehicle.root).traverse(o=>{if(o.isMesh)cabinMeshes.push(o)});
    vehicle.seats.forEach((s,id)=>{s.id=id});
    if(boat&&route.optionalConnection){
      portProxy=createBus(rides[leg+1],stop(rides[leg+1].to)).root;
      portProxy.position.set(wenjia.busX,wenjia.deckY-.129,wenjia.busZ);
      stage.add(portProxy);
    }
    routeDaylight?.sky.removeFromParent();routeDaylight=null;
    scene.background=new T.Color(boat?0xc8dee4:0xc5dae2);
    scene.fog=new T.FogExp2(scene.background,boat?.0046:.013);
    if(travelOrigin)routeDaylight=bindTravelLight(travelOrigin,scene,travelOrigin.yaw+(departDock?.wenjia?departDock.yaw:0));
    player=boat?{x:0,z:-13.74,h:vehicle.deck.y,yaw:PI,pitch:-.063}:{x:-5.66,z:6.41,yaw:-Math.atan2(4.8,2.31*vehicle.lengthScale),pitch:-.061};
    progress=door=elapsed=0;chair=null;guide=[];failed=false;
    group=null;pending=null;partyNote='';partyDepartAt=0;arrivalAttempted=false;leavingAt=arrivalStageAt=0;
    veil.style.opacity=reveal?'1':'0';meter.style.transform='scaleX(0)';
    setPhase(reveal?'reveal':'station');resize();
    if((index===0||departDock?.wenjia)&&validDock(departDock)){
      // Request the whole batch of programs before the first blocking draw.
      // The moving cabin, unlike its parked shell, has its own lighting model.
      switchDock(departDock);shownWorld='depart';
      renderer.compile(departDock.world,camera);
      if(departDock.eye?.length===3){
        const v=dockLocal.fromArray(departDock.eye).sub(activeDock.base.position).applyAxisAngle(dockUp,-departDock.yaw);
        player.x=v.x;player.z=v.z/(vehicle.lengthScale||1);
        player.yaw=(departDock.eyeYaw??0)-departDock.yaw;
        player.pitch=departDock.eyePitch??-.063;
        player.preboardY=v.y;
      }
      if(Number.isFinite(departDock.fov)){camera.fov=departDock.fov;camera.updateProjectionMatrix();}
    }else shownWorld='route';
  }
  function canPick(){
    return !chair&&!pending&&(!party||partyTransport)&&(phase==='cabin'||phase==='travel');
  }
  function reachable(s){
    if(!s)return false;
    const dz=Math.abs(s.z-player.z)*(vehicle.lengthScale||1);
    if(boat){
      const floor=s.deckIndex===1?vehicle.upperY:vehicle.deck.y;
      if(Math.abs(player.h-floor)>.2||player.z<-5.99||player.z>5.5)return false;
      if(Math.abs(s.x)>2&&Math.abs(player.x)<1.94&&Math.abs(s.z-player.z)<.52)return false;
      return dz<=2.77&&Math.hypot(s.x-player.x,dz)<=3.15;
    }
    return dz<=2.05&&Math.hypot(s.x-player.x,dz)<=2.22;
  }
  function visiblyEnabled(o){
    while(o&&o!==vehicle.root){if(!o.visible)return false;o=o.parent}
    return !!o&&o.visible;
  }
  function pickSeat(nx,ny){
    if(!canPick()||nx<0||nx>1||ny<0||ny>1)return null;
    ndc.set(nx*2-1,1-ny*2);
    ray.setFromCamera(ndc,activeDock?dockWorldCamera:camera);ray.far=boat?3.64:2.49;
    rayHits.length=0;ray.intersectObjects(cabinMeshes,false,rayHits);
    for(const hit of rayHits){
      const o=hit.object;
      if(!visiblyEnabled(o))continue;
      const id=o.isInstancedMesh?o.userData.seatIds?.[hit.instanceId]:o.userData.seatId;
      const target=vehicle.seats[id];
      // Stop at the first visible surface; do not select through cabin fixtures.
      return reachable(target)?target:null;
    }
    return null;
  }
  function seatTargets(){
    if(!canPick()||!camera)return [];
    const bounds=canvas.getBoundingClientRect();
    const result=[],frame=boat?vehicle.vessel:vehicle.root;
    for(const s of vehicle.seats){
      if(!reachable(s))continue;
      retry:for(const dy of [.02,-.17,.19,-.31,.36,-.46])for(const dx of [0,-.13,.13,-.20,.20]){
        projected.set(s.x+dx,s.pickY+dy,s.pickZ).applyMatrix4(frame.matrixWorld).project(activeDock?dockWorldCamera:camera);
        const x=(1+projected.x)*.5,y=(1-projected.y)*.5;
        if(projected.z<1&&projected.z>-1&&[[0,0],[3,0],[-3,0],[0,3],[0,-3]].every(([sx,sy])=>
          document.elementFromPoint(bounds.left+x*bounds.width+sx,bounds.top+y*bounds.height+sy)===canvas
          &&pickSeat(x+sx/bounds.width,y+sy/bounds.height)===s)){
          result.push({id:s.id,x,y,seatX:s.x,seatZ:s.z});
          break retry;
        }
      }
    }
    return result;
  }
  function sitHere(target){
    if(!target||!canPick())return;
    chair=target;
    player.x=chair.x;player.z=chair.z;
    if(boat){
      player.h=chair.deckIndex===1?vehicle.upperY:vehicle.deck.y;
      player.yaw=PI+Math.sign(chair.x)*(chair.deckIndex===1?.28:.92);
    }else player.yaw=PI;
    player.pitch=boat&&chair.deckIndex===1?-.19:-.045;
    resetInput();refresh();
  }
  function standHere(){
    if(!chair||!['cabin','travel','arrived'].includes(phase))return;
    const side=Math.sign(chair.x);chair=null;player.x=0;
    player.z=clamp(player.z,boat?-5.99:-4.43,boat?(player.h>vehicle.deck.y+1?2.8:5.5):4.425);
    const next=vehicle.seats.filter(s=>Math.sign(s.x)!==side&&reachable(s)&&Math.abs(s.x)<1.5)
      .sort((a,b)=>Math.abs(Math.abs(a.z-player.z)-(boat?1.56:1.24))-Math.abs(Math.abs(b.z-player.z)-(boat?1.56:1.24)))[0];
    if(next&&!boat){
      player.yaw=Math.atan2(-next.x,(player.z-next.z)*(vehicle.lengthScale||1));
      player.pitch=boat?-.25:-.39;
    }
    resetInput();refresh();
  }
  function sit(target){
    if(!target||!canPick())return;
    if(party)askParty('sit',target.id);
    else sitHere(target);
  }
  function stand(){
    if(seat.disabled)return;
    if(party&&phase!=='arrived'){if(chair&&!pending)askParty('stand');}
    else standHere();
  }
  function askParty(op,arg=null){
    if(pending)return false;
    const link=getRideLink();
    const id=link?.command(op,arg,{route:route.id,leg});
    if(!id){partyNote='等联机恢复后再操作';refresh();return false;}
    pending={op,id,until:performance.now()+4200};partyNote='';
    refresh();
    return true;
  }
  function syncParty(now){
    if(!party)return;
    const state=getRideLink()?.snapshot();
    if(!state?.joined||party.host&&state.host!==party.host||state.self!==party.self){
      if(phase==='travel'||phase==='docking'||phase==='arrived'||phase==='port-walk'||transitioning()){
        party=null;group=null;pending=null;partyNote='';refresh();
      }else close('party-reset');
      return;
    }
    if(!party.host&&state.host)party.host=state.host;
    if(state.ready!==partyTransport){
      partyTransport=state.ready;
      partyNote=state.ready?'':'正在等旅伴重新连上';
      if(state.ready&&group&&!pending)askParty('sync');
      refresh();
    }
    const v=state.local;
    if(v?.route===route.id&&v.leg===leg&&(group?.rev!==v.rev||group?.key!==v.key)){
      group=v;leftGroup=v.key;
      const me=v.members.find(m=>m.id===state.self);
      if(pending?.op==='board'&&me&&phase==='station'){pending=null;enterVehicle();}
      if(me&&(!pending||state.response?.rid===pending.id)&&['cabin','travel'].includes(phase)){
        const id=me.seat;
        if(id===null&&chair)standHere();
        else if(!chair&&id!==null) {
          pending=null;
          sitHere(vehicle.seats[id]);
        }
      }
      refresh();
    }
    if(pending&&state.response?.rid===pending.id){
      const message=state.response.message;pending=null;partyNote=message;
      if(message==='请返回站台重新上车'&&['cabin','station','boarding'].includes(phase)){close('party-reset');return;}
      refresh();
    }else if(pending&&now>pending.until){
      pending=null;partyNote='暂时没连上旅伴，再试一次';refresh();
    }
    if(group?.phase==='running'&&phase==='cabin'&&chair&&now>=group.startAt){
      partyDepartAt=group.startAt;
      setPhase('travel');
    }
    // A suspended passenger may first see the skip after the entire start window.
    if(group?.phase==='skipped'&&(phase==='travel'||phase==='cabin'&&chair)){progress=1;setPhase('docking');}
  }
  function boarding(){
    if(phase!=='station'||pending)return;
    if(party){
      resetInput();askParty('board',leftGroup);
      return;
    }
    enterVehicle();
  }
  function enterVehicle(){
    if(phase!=='station')return;
    if(boat)guide=[[0,Math.max(-10,player.z),PI],[0,saloonZ,saloonView[0]]];
    else{
      guide=[];
      if(player.x<-1.61)guide.push([-1.827,boardingZ,-PI/2]);
      guide.push([0,boardingZ,0],[0,1.56,-.48]);
    }
    setPhase('boarding');
  }
  function canDisembarkAtOrigin(){
    return boat&&leg===0&&route?.optionalConnection&&phase==='cabin'&&
      pending?.op!=='depart'&&!['prepare','running','skipped'].includes(group?.phase);
  }
  function onOriginRamp(){
    return !chair&&player.z<=-10.12&&Math.abs(player.x)<.78;
  }
  function exiting(atOrigin=false){
    if(atOrigin?!canDisembarkAtOrigin():phase!=='arrived')return;
    if(boat&&chair)player.x=0; // Leave the seat for its open aisle before starting the route.
    chair=null;failed=false;
    if(boat&&player.z<-10&&Math.abs(player.x)<.78)guide=[[0,-13.736,0]];
    else if(!boat&&player.x<-.38&&Math.abs(player.z-exitZ)<.45)guide=[[-3.212,exitZ,PI/2]];
    else guide=boat?vehicle.exitPath(player.x,player.z,player.h):[[0,player.z,player.z<exitZ?PI:0],[0,exitZ,PI/2],[-3.212,exitZ,PI/2]];
    setPhase(atOrigin?'origin-exit':'exiting');
  }
  function activate(){
    if(canDisembarkAtOrigin()&&onOriginRamp()){exiting(true);return;}
    if(pending)return;
    if(phase==='station')boarding();
    else if(phase==='cabin'&&chair){
      unlockAudio();
      if(party){if(!action.disabled)askParty('depart');}
      else setPhase('travel');
    }
    else if(phase==='travel'&&age>.42&&shownWorld==='route'){
      if(party)askParty('skip');
      else{progress=1;setPhase('docking');}
    }
    else if(phase==='arrived')exiting();
    else if(phase==='port-walk'){guide=[[0,player.z,0],[0,wenjia.endZ,0]];}
  }
  function walkGuide(dt){
    let budget=dt*(boat?3.85:2.49);
    while(guide.length&&budget>0){
      const [x,z,yaw]=guide[0],dx=x-player.x,dz=z-player.z,d=Math.hypot(dx,dz);
      // Heights on the stair must be sampled between landings even on slow frames.
      const ds=Math.min(d,budget,boat?.09:Infinity);
      const t=d===0?1:ds/d;
      const turnDt=boat?ds/3.85:dt;
      player.x+=dx*t;player.z+=dz*t;if(boat)player.h=vehicle.surface(player.x,player.z,player.h)??(phase==='port-walk'?wenjia.deckY:player.h);
      player.yaw+=wrap(yaw-player.yaw)*Math.min(1,turnDt*4.8);player.pitch+=(-.051-player.pitch)*turnDt*4;
      // Finish turning towards the entrance while crossing the last length of
      // kerb. The walk camera inherits this exact orientation without a cut.
      if(phase==='exiting'&&!boat&&activeDock&&guide.length===1){
        const {position,arrivalView,yaw:az}=activeDock.spec;
        if(position&&arrivalView){
          const dx=position[0]-arrivalView[0],dz=position[2]-arrivalView[2];
          const w=ease(clamp((-player.x-.91)/2.302,0,1));
          const destinationYaw=Math.atan2(dx,dz)-az;
          player.yaw=PI/2+wrap(destinationYaw-PI/2)*w;
          player.pitch=T.MathUtils.lerp(-.051,Math.atan2(arrivalView[1]-position[1],Math.hypot(dx,dz)),w);
        }
      }
      if(ds===d)guide.shift();budget-=ds;
    }
    if(!guide.length){
      if(phase==='boarding'){
        player.yaw=boat?saloonView[0]:-.48;
        player.pitch=boat?saloonView[1]:-.29;
        setPhase('cabin');
      }
      else if(phase==='origin-exit'){close('origin-dock');return;}
      else if(boat&&route.optionalConnection&&phase==='exiting'&&leg===0){
        setPhase('port-walk');
      }else if(phase==='port-walk'){
        transferPort();
      }
      else if(activeDock?.spec===arrivalPrep?.dock&&arrivalPrep&&leg===rides.length-1){
        // The scene is already visible around the vehicle. Hand off the exact curb viewpoint, not a loading card.
        void arrive(true);
      } else setPhase('fade');
    }
  }
  function move(dt){
    const held=(a,b)=>Number(keys.has(a)||keys.has(b));
    const dx=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+joy.x;
    const dz=held('KeyS','ArrowDown')-held('KeyW','ArrowUp')+joy.y;
    if(!dx&&!dz||chair)return;
    const scale=dt*(boat?2.38:1.87)/Math.max(1,Math.hypot(dx,dz)),c=Math.cos(player.yaw),s=Math.sin(player.yaw);
    
    const x=player.x+scale*(c*dx+s*dz),z=player.z+scale*(c*dz-s*dx)/(vehicle.lengthScale||1);
    if(boat&&phase==='port-walk'){
      // The last frame can move 0.286 m. Clip to the curb instead of
      // rejecting a forward step that crosses its former 0.16 m window.
      const clear=(x,z)=>Math.abs(x)<(z> -14.1?.74:2.62)
        && !(Math.abs(z+24.18)<.26&&Math.abs(Math.abs(x)-1.76)<.26);
      if(player.z< -14.1&&clear(x,player.z))player.x=x;
      const next=Math.max(z,wenjia.endZ);
      const crossing=z<player.z&&next===wenjia.endZ;
      if(next<=-13.69&&clear(player.x,next))player.z=next;
      player.h=wenjia.deckY;
      if(crossing&&player.z===wenjia.endZ&&Math.abs(player.x)<2.14)transferPort();
      return;
    }
    const wasOriginRamp=phase==='cabin'&&boat&&onOriginRamp();
    if(boat){
      let h=vehicle.surface(x,player.z,player.h);if(h!==null){player.x=x;player.h=h}
      // A slow frame can pass both the handoff and the end of the plank.
      // Clip toward the handoff before the surface check can reject that step.
      const zNext=wasOriginRamp&&canDisembarkAtOrigin()&&z<player.z?Math.max(z,-13.60):z;
      h=vehicle.surface(player.x,zNext,player.h);if(h!==null){player.z=zNext;player.h=h}
    }else{
      // 361 starts on the same pier at local z=8.072, outside the 7.8
      // street bound. In this station only use the real pier footprint.
      const pass=(a,b)=>{
        if(!departDock?.wenjia||phase!=='station'||a> -1.61)return busWalkable(a,b,phase);
        const X=a+wenjia.busX,Z=b*vehicle.lengthScale+wenjia.busZ;
        return X>=-2.14&&Z>=-29.49&&Z<=wenjia.endZ+1e-5
          &&(Z<=-25.25||X<=2.14)
          &&!(Math.abs(X+1.55)<.27&&Math.abs(Z+27.2)<.27);
      };
      if(pass(x,player.z))player.x=x;
      if(pass(player.x,z))player.z=z;
    }
    if(phase==='cabin'&&boat&&canDisembarkAtOrigin()){
      const onRamp=onOriginRamp();
      if(onRamp&&player.z<=-13.60){exiting(true);return;}
      if(wasOriginRamp!==onRamp)refresh();
    }
    if(phase==='station'&&(boat?player.z>-10.05:player.x>-.95))boarding();
    if(phase==='arrived'&&(boat?player.z<-13.7:player.x<-1.66)){
      if(boat&&route.optionalConnection){setPhase('port-walk');return;}
      guide=boat?[[0,-13.736,0]]:[[-3.212,exitZ,PI/2]];
      setPhase('exiting');
    }
  }
  function transferPort(){
    if(!boat||phase!=='port-walk'||!portProxy)return;
    // Preserve the same stage, passenger position and facing at the curb.
    stage.removeFromParent();portStage=stage;portSeaView=view;portClock=elapsed;portWorld=new T.Scene();
    portWorld.background=scene.background.clone();portWorld.fog=scene.fog.clone();
    for(const light of scene.children.filter(o=>o.isLight))portWorld.add(light.clone());
    if(routeDaylight)
      portDaylight=bindTravelLight({world:routeDaylight.source},portWorld,routeDaylight.yaw);
    portWorld.add(portStage);stage=null;
    departDock={wenjia:true,world:portWorld,root:[wenjia.busX,wenjia.deckY-.129,wenjia.busZ],yaw:0,
      visual:portProxy,eye:[player.x,wenjia.deckY+1.512,player.z],eyeYaw:player.yaw,eyePitch:player.pitch};
    veil.style.backgroundColor='';
    setLeg(leg+1);
  }
  async function arrive(seamless=false){
    const mine=generation;
    setPhase('loading');
    if(leg<rides.length-1){setLeg(leg+1,true);return}
    try{
      const prep=arrivalPrep;
      const dock=activeDock?.spec;
      let exit=null;
      if(seamless&&dock){
        const z=player.z*(vehicle.lengthScale||1);
        const v=new T.Vector3(player.x,dock.exitEye??camera.position.y,z).applyAxisAngle(dockUp,dock.yaw);
        v.add(activeDock.base.position);
        exit={position:v.toArray(),yaw:player.yaw+dock.yaw,pitch:player.pitch};
      }
      switchDock(null);
      if(seamless)veil.style.opacity='0';
      await onArrive(route.to,route,prep,exit);
      if(mine===generation){
        arrivalPrep=null;
        if(seamless)close('arrived');
        else{
          dialog.dataset.landing='true';
          setPhase('landing');
        }
      }
    }catch(err){
      if(mine!==generation)return;
      console.error('交通转场未完成',err);
      failed=true;veil.style.opacity='0';player.x=0;if(boat)player.h=vehicle.deck.y;player.z=boat?-7:exitZ;
      setPhase('arrived');
    }
  }
  function prepareNextStop(){
    if(arrivalAttempted||leg!==rides.length-1||!validDock(departDock))return;
    arrivalAttempted=true;
    try{arrivalPrep=prepareArrival(route.to,route,step,vehicle.root);}
    catch(err){console.warn('未能预载步行街口',err);}
  }
  function tick(now){
    if(!dialog.open)return;
    const frameDelta=clamp((now-last)*.001,0,1.2),dt=Math.min(frameDelta,.12);last=now;
    if(!document.hidden){
      syncParty(now);if(!dialog.open)return;
      const ferryMotion=boat&&route.optionalConnection;
      const liveStreet=phase==='travel'&&(ferryMotion||Boolean(departDock?.motion))
        ||phase==='docking'&&(ferryMotion||route.to==='jiulihu');
      // Locomotion needs a capped integration step. A scripted bus traverses a
      // continuous curve, so keep real ride timing even when graphics are slow.
      elapsed+=dt;age+=liveStreet?frameDelta:dt;
      if(phase==='boarding'||phase==='exiting'||phase==='origin-exit'||phase==='port-walk'&&guide.length)walkGuide(dt);
      else if(['station','travel','cabin','arrived','port-walk'].includes(phase)){
        if(!boat||!ferryExperience.step(dt,keys.size||joy.x||joy.y))move(dt);
      }
      if(!dialog.open)return;
      if(phase==='travel'){
        if(shownWorld==='route'&&age>.42&&action.disabled&&!pending)refresh();
        if(partyDepartAt)age=Math.max(age,(now-partyDepartAt)*.001);
        const t=clamp((age-(departDock?.motion?.seconds??0)-.72)/step.seconds,0,1);
        progress=ferryMotion?ferryCruise(t,step.seconds):ease(t);
        notes.progress(progress);
        meter.style.transform='scaleX('+progress+')';
        if(t===1)setPhase('docking');
      }
      const takeoff=departDock?.motion?.seconds??0;
      const tRide=clamp((age-takeoff-.72)/step.seconds,0,1);
      const speed=phase==='travel'?ferryMotion
        ?(.28*tRide+.42*Math.sin(PI*tRide)) : Math.sin(PI*tRide):0;
      const approach=arrivalPrep?.dock?.motion;
      const stationSpeed=phase==='travel'&&takeoff&&shownWorld==='depart'?clamp((age-.72)/takeoff,0,1)*.36
        :phase==='docking'&&approach&&shownWorld==='arriving'?.32*(1-clamp((age-arrivalStageAt)/approach.seconds,0,1)):0;
      setBusMotor(boat?0:phase==='travel'?Math.max(stationSpeed,speed,age<1.62?.18*ease(clamp((age-.55)/.8,0,1)):0):stationSpeed);
      // Start moving in full view of the street the player walked on. Compress the
      // middle of the route only after the door is shut; do not fade at the first step.
      if(phase==='travel'&&shownWorld==='depart'){
        const a=activeDock,m=a?.spec.motion,cut=m?.seconds?m.seconds+.72:.75+fadeSeconds;
        const begin=cut-fadeSeconds;
        const advance=Math.min(1.2,1.2*(age/cut)**2);
        if(m)applyDockMotion(a,m.distance*clamp((age-.72)/m.seconds,0,1)**1.48);
        else if(a){
          a.base.position.fromArray(a.spec.root).addScaledVector(dockLocal.set(Math.sin(a.spec.yaw),0,Math.cos(a.spec.yaw)),advance);
          a.base.updateMatrixWorld(true);
        }
        if(routeDaylight?.source.background?.isColor)
          veil.style.backgroundColor='#'+routeDaylight.source.background.getHexString();
        if(age>=begin&&age<cut)veil.style.opacity=String(ease((age-begin)/fadeSeconds));
        if(age>=cut){switchDock(null);shownWorld='leaving';leavingAt=age;veil.style.opacity='1';}
      }
      if(phase==='travel'&&shownWorld==='leaving'){
        const level=clamp((age-leavingAt)/fadeSeconds,0,1);
        veil.style.opacity=String(1-ease(level));
        if(level>=1){shownWorld='route';refresh();}
      }
      if(phase==='travel'&&shownWorld==='route'&&!arrivalAttempted){
        prepareNextStop();
      }
      let openingAge=age;
      if(phase==='docking'){
        if(shownWorld==='depart'||shownWorld==='leaving'){switchDock(null);shownWorld='route';veil.style.opacity='0';}
        if(boat&&route.optionalConnection){
          openingAge=age-wenjia.approachSeconds;
          if(openingAge>.78)setPhase('arrived');
        }else if(leg===rides.length-1&&validDock(departDock)){
          prepareNextStop();
          if(arrivalPrep?.ready===false){
            // A deliberate skip can arrive before the asynchronous warm-up.
            // Keep the last stretch of road live. Never open doors off-site.
            age=openingAge=0;
          }else if(validDock(arrivalPrep?.dock)){
            const motion=arrivalPrep.dock.motion,cut=.2+fadeSeconds,finish=cut+fadeSeconds;
            if(motion)openingAge=0;
            if(age<cut)veil.style.opacity=String(ease(clamp((age-.2)/fadeSeconds,0,1)));
            else{
              if(shownWorld!=='arriving'){
                switchDock(arrivalPrep.dock);shownWorld='arriving';arrivalStageAt=age;
                if(Number.isFinite(arrivalPrep.dock.fov)){
                  camera.fov=arrivalPrep.dock.fov;camera.updateProjectionMatrix();
                }
              }
              const approachAge=age-arrivalStageAt;
              if(motion){
                applyDockMotion(activeDock,-motion.distance*(1-clamp(approachAge/motion.seconds,0,1))**1.53);
                openingAge=Math.max(0,approachAge-motion.seconds);
              }
              veil.style.opacity=String(1-ease(clamp(approachAge/fadeSeconds,0,1)));
            }
            if(motion?openingAge>.85:age>Math.max(.85,finish))setPhase('arrived');
          }else if(age>.85)setPhase('arrived');
        }else if(age>.85)setPhase('arrived');
      }
      if(phase==='fade'){
        const amount=Math.min(1,age/fadeSeconds);
        veil.style.opacity=String(ease(amount));
        if(amount===1)void arrive();
        if(!dialog.open)return;
      }
      if(phase==='reveal'||phase==='landing'){
        const amount=Math.min(1,age/fadeSeconds);
        veil.style.opacity=String(1-ease(amount));
        if(amount===1){
          if(phase==='landing'){close('arrived');return;}
          setPhase('station');
        }
      }
      if(phase==='landing'||phase==='loading'){frameId=requestAnimationFrame(tick);return;}
      const opening=phase==='docking'?ease(clamp(openingAge/.78,0,1)):['arrived','exiting','port-walk','fade','loading'].includes(phase)?1:0;
      const front=phase==='travel'?1-ease(Math.min(1,age/.68)):['station','boarding','cabin','origin-exit'].includes(phase)?1:0;
      door=opening;
      view.update(elapsed,progress,speed);
      if(boat){
        const port=route.optionalConnection;
        const distance=port&&phase==='docking'?wenjia.approachZ*(1-clamp(age/wenjia.approachSeconds,0,1))**2:0;
        const dockSpeed=port&&phase==='docking'?.28*(1-clamp(age/wenjia.approachSeconds,0,1)):0;
        if(port&&phase==='travel'&&!activeDock){
          vehicle.root.rotation.y=ferryAt(progress,vehicle.root.position,ferryTangent);
        }else{
          vehicle.root.position.set(0,0,distance);vehicle.root.rotation.y=0;
        }
        const ramp=port&&phase==='docking'?opening:front>.31||opening>.81?1:0;
        vehicle.setGangway(front>.31||opening>=.99,ramp);
        vehicle.update(elapsed,Math.max(speed,dockSpeed)>0,Math.max(speed,dockSpeed));
        setFerryAmbience(['boarding','cabin','travel','docking','arrived','exiting','origin-exit','port-walk'].includes(phase),Math.max(speed,dockSpeed),phase==='port-walk');
      }else{setFerryAmbience(false,0);vehicle.setDoors(front,opening);}
      const baseY=boat?player.h:.129+(deckY-.129)*ease(clamp((player.x+1.633)/.618,0,1));
      let eye=chair?chair.y+(boat?.77:0):baseY+1.512;
      if(activeDock?.spec===departDock&&Number.isFinite(player.preboardY)&&!chair&&(phase==='station'||phase==='boarding')){
        if(phase==='station')eye=player.preboardY;
        else eye=T.MathUtils.lerp(player.preboardY,eye,ease(clamp(age/.64,0,1)));
      }
      if(activeDock&&activeDock.spec===arrivalPrep?.dock&&!chair&&phase==='exiting'&&Number.isFinite(activeDock.spec.exitEye)){
        const weight=boat?ease(clamp((-player.z-9.8)/3.13,0,1)):ease(clamp((-player.x-1.48)/1.65,0,1));
        eye=T.MathUtils.lerp(eye,activeDock.spec.exitEye,weight);
      }
      camera.position.set(player.x,eye+(boat?0:Math.sin(elapsed*4.1)*.011*speed),player.z*(vehicle.lengthScale||1));
      camera.rotation.set(player.pitch,player.yaw,0,'YXZ');
      if(boat){
        camera.position.applyQuaternion(vehicle.vessel.quaternion).add(vehicle.vessel.position)
          .applyQuaternion(vehicle.root.quaternion).add(vehicle.root.position);
        camera.quaternion.premultiply(vehicle.vessel.quaternion).premultiply(vehicle.root.quaternion);
      }
      if(activeDock){
        renderDock();
        if(phase==='boarding'&&!stage.userData.roadReady){
          stage.userData.roadReady=true;
          // Compile for the road during boarding. The vehicle is still at
          // the curb, so collect its cabin lights separately without moving it.
          renderer.compile(vehicle.root,camera,scene);
        }
      }else{
        updateTravelLight(routeDaylight,camera,view);
        renderer.render(scene,camera);
      }
    }
    frameId=requestAnimationFrame(tick);
  }
  function inputMode(next){
    if(touch===next)return;
    resetInput();touch=next;dialog.dataset.touch=String(touch);
    if(touch&&hasTransitLock()){handoffFrom=null;document.exitPointerLock?.();}
    resize();refresh();
  }
  function lockChanged(){
    if(!dialog.open)return;
    if(document.pointerLockElement===canvas)handoffFrom=null;
    const active=hasTransitLock();
    if(!active)handoffFrom=null;
    if(ownsLock&&!active){unlockAt=performance.now();resetInput()}
    ownsLock=active;
    dialog.dataset.locked=String(ownsLock);refresh();
  }
  function turn(dx,dy,k){
    player.yaw-=dx*k;player.pitch=clamp(player.pitch-dy*k,-1.16,1.08);
  }
  function mouseLook(e){if(ownsLock&&!transitioning())turn(e.movementX||0,e.movementY||0,.00255)}
  function key(e){
    if(ferryExperience.menuOpen){
      if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();ferryExperience.closeMenu()}
      return;
    }
    if(!dialog.open||document.querySelector('#soundPanel[open]')||!controls.includes(e.code)&&!['Escape','KeyE','KeyF','KeyR','Space'].includes(e.code))return;
    e.stopImmediatePropagation();e.preventDefault();
    if(e.type==='keyup'){keys.delete(e.code);return}
    if(e.repeat)return;
    if(e.code==='Escape'){
      if(hasTransitLock())document.exitPointerLock?.();
      else if(!ownsLock&&performance.now()-unlockAt>650&&!transitioning())close('cancel');
      return;
    }
    inputMode(false);
    if(e.code==='KeyE')activate();
    else if(e.code==='KeyF')stand();
    else if(e.code==='KeyR'&&canPick()){
      const nearest=seatTargets().sort((a,b)=>Math.hypot(a.x-.5,a.y-.5)-Math.hypot(b.x-.5,b.y-.5))[0];
      if(nearest)sit(vehicle.seats[nearest.id]);
    }
    else if(e.code==='Space'&&document.activeElement?.tagName==='BUTTON')document.activeElement.click();
    else keys.add(e.code);
  }
  function open(from='xinghua',options={}){
    if(removed||dialog.open)return false;
    const trip=from==='55'?journeyFor('xinghua'):journeyFor(from)||linkedJourneys.find(j=>j.id===from);
    if(!trip)return false;
    route=trip;rides=trip.steps.filter(s=>s.kind!=='walk');
    if(!rides.length)return false;
    departDock=options?.dock??null;
    const source=departDock?.world??options?.sourceWorld;
    travelOrigin=source?.isScene?{world:source,yaw:departDock?.yaw??0}:null;
    shownWorld='route';
    disposeArrival();
    const ride=getRideLink()?.snapshot();
    party=ride?.paired?{self:ride.self,host:ride.host}:null;
    leftGroup='';partyTransport=!!ride?.ready;pending=null;group=null;
    touch=matchMedia('(pointer:coarse) and (hover:none)').matches&&!matchMedia('(any-pointer:fine)').matches;
    handoffFrom=!touch&&options.lockFrom===document.pointerLockElement?options.lockFrom:null;
    ownsLock=hasTransitLock();unlockAt=-Infinity;dialog.dataset.locked=String(ownsLock);
    dialog.dataset.touch=String(touch);generation++;
    if(document.pointerLockElement&&!handoffFrom)document.exitPointerLock();
    try{
      if(!renderer)renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
      scene=new T.Scene();camera=new T.PerspectiveCamera(66,1,.029,395);
      const light=new T.DirectionalLight(0xffebc5,1.81);light.position.set(-9,12,6);
      scene.add(new T.HemisphereLight(0xfff8ec,0xc6c8ae,2.08),light);
      dialog.showModal();
      if(sharedRenderer)document.body.classList.add('transit-view');
      setLeg(0);canvas.focus();
      if(activeDock&&options.board!==false)boarding();
      window.addEventListener('resize',resize);window.addEventListener('blur',resetInput);
      window.addEventListener('keydown',key,true);window.addEventListener('keyup',key,true);
      document.addEventListener('pointerlockchange',lockChanged);document.addEventListener('mousemove',mouseLook);
      window.addEventListener('pointerdown',inheritedClick,true);
      // Same-document handoff: transfer the target during the boarding gesture,
      // without exitPointerLock() creating a free-cursor interval first.
      if(handoffFrom)try{canvas.requestPointerLock?.()?.catch?.(()=>lockChanged())}catch{lockChanged()}
      last=performance.now();tick(last);return true;
    }catch(err){close('error');throw err}
  }
  function close(reason='cancel'){
    if(!dialog.open)return;
    ferryExperience.reset();notes.close();cabinView=null;
    setBusMotor(0);setFerryAmbience(false,0);
    const link=getRideLink();
    if(party&&(group||leftGroup||pending?.op==='board')){
      const prev=group??link?.snapshot().local;
      link?.command('leave',prev?null:pending?.op==='board'?pending.id:null,{route:route.id,leg:prev?.leg??leg,key:prev?.key});
    }
    link?.forget();pending=null;party=null;group=null;leftGroup='';partyNote='';
    generation++;cancelAnimationFrame(frameId);
    window.removeEventListener('resize',resize);window.removeEventListener('blur',resetInput);
    window.removeEventListener('keydown',key,true);window.removeEventListener('keyup',key,true);
    document.removeEventListener('pointerlockchange',lockChanged);document.removeEventListener('mousemove',mouseLook);
    window.removeEventListener('pointerdown',inheritedClick,true);
    if(hasTransitLock())document.exitPointerLock?.();ownsLock=false;handoffFrom=null;
    resetInput();switchDock(null);disposeArrival();departDock=null;shownWorld='route';if(stage)dispose(stage);
    if(portStage)dispose(portStage);portWorld=portProxy=portStage=portSeaView=null;
    routeDaylight?.sky.removeFromParent();portDaylight?.sky.removeFromParent();
    routeDaylight=portDaylight=travelOrigin=null;veil.style.backgroundColor='';
    stage=scene=vehicle=view=camera=null;cabinMeshes=[];chair=null;phase='closed';dialog.close();renderer.renderLists.dispose();
    if(sharedRenderer)document.body.classList.remove('transit-view');
    delete dialog.dataset.landing;
    delete dialog.dataset.transition;
    onClose({reason,route});
  }
  function destroy(){
    close();removed=true;
    if(!sharedRenderer){renderer?.dispose();renderer?.forceContextLoss();}
    renderer=null;dialog.remove();
  }
  function inheritedClick(e){
    if(!dialog.open||!handoffFrom||e.target!==handoffFrom||!hasTransitLock()||e.button!==0)return;
    e.stopImmediatePropagation();e.preventDefault();
    if(canPick())sit(pickSeat(.5,.5));
  }
  sound.setAttribute('aria-controls','soundPanel');
  sound.setAttribute('aria-expanded','false');
  sound.onclick=()=>{
    resetInput();
    if(hasTransitLock())document.exitPointerLock?.();
    openSound(sound);
  };
  dialog.oncancel=e=>{e.preventDefault()};
  leave.onclick=()=>{
    if(transitioning())return;
    if(canDisembarkAtOrigin()){exiting(true);return;}
    if(phase==='origin-exit'||boat&&phase==='cabin')return;
    const atWenjia=Boolean(route?.optionalConnection&&(phase==='port-walk'||leg>0&&phase==='station'));
    close(atWenjia?'route-map':'cancel');
    if(atWenjia)onMap();
  };action.onclick=activate;seat.onclick=stand;
  canvas.onpointerdown=e=>{
    if(e.button!==0||transitioning()||drag)return;
    inputMode(e.pointerType==='touch');
    if(document.pointerLockElement===canvas){if(canPick())sit(pickSeat(.5,.5));return}
    canvas.focus();canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false,threshold:e.pointerType==='touch'?11:5};
  };
  canvas.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<drag.threshold)return;
    drag.moved=true;
    const k=touch?.006:.0043;
    turn(e.clientX-drag.x,e.clientY-drag.y,k);
    drag.x=e.clientX;drag.y=e.clientY;
  };
  canvas.onpointerup=e=>{
    if(e.pointerId!==drag?.id)return;
    const tap=!drag.moved&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<drag.threshold;
    drag=null;
    if(!tap||transitioning())return;
    if(canPick()){
      const bounds=canvas.getBoundingClientRect();
      const target=pickSeat((e.clientX-bounds.left)/bounds.width,(e.clientY-bounds.top)/bounds.height);
      if(target){sit(target);return}
    }
    if(e.pointerType==='mouse'){
      try{canvas.requestPointerLock?.()?.catch?.(()=>{})}catch{}
    }
  };
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null};
  function joystick(e){
    if(e.pointerId!==thumb)return;
    const rect=stick.getBoundingClientRect(),r=rect.width*.33;
    const x=e.clientX-rect.x-rect.width*.5,y=e.clientY-rect.y-rect.height*.5;
    const d=Math.max(r,Math.hypot(x,y));joy.x=x/d;joy.y=y/d;
    stick.firstChild.style.transform='translate('+joy.x*r+'px,'+joy.y*r+'px)';
  }
  stick.onpointerdown=e=>{if(e.pointerType!=='touch'||thumb!==null)return;thumb=e.pointerId;stick.setPointerCapture(thumb);joystick(e)};
  stick.onpointermove=joystick;
  stick.onlostpointercapture=e=>{if(thumb===e.pointerId){thumb=null;joy.x=joy.y=0;stick.firstChild.style.transform=''}};
  // Keep the street music until the player has actually boarded. Keep the
  // cabin cue through the exit transition so it can overlap the destination.
  // Ferry never inherits the bus cue.
  const busRideOpen=()=>dialog.open&&step?.kind==='bus';
  const carryStreetMusic=()=>busRideOpen()&&['reveal','station','boarding'].includes(phase);
  const cabinMusicLine=()=>busRideOpen()&&['cabin','travel','docking','arrived','exiting','fade','loading','landing'].includes(phase)?String(step.line):null;
  const musicState=()=>dialog.open?transitMusicState(phase,step,route,leg):null;
  const footsteps=()=>dialog.open&&player?{
   pos:[player.x,0,player.z*(vehicle.lengthScale||1)],grounded:true,mode:'walk',
   surface:phase==='port-walk'||phase==='station'?'stone':boat&&player.z<-10?'wood':'deck',
   active:!chair&&['station','boarding','cabin','travel','arrived','exiting','port-walk'].includes(phase)
  }:null;
  return {open,close,isOpen:()=>dialog.open,snapshot,destroy,cabinMusicLine,carryStreetMusic,musicState,footsteps,focus:()=>canvas.focus({preventScroll:true})};
}

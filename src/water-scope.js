import { CANYON_FALLS } from './scenes/water-canyon-v11.js';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function mountWaterScope(T,onClose){
 const dlg=document.createElement('dialog');dlg.id='waterScope';dlg.setAttribute('aria-label','双瀑观测镜');
 dlg.innerHTML=`<div class="water-lens" aria-hidden="true"><div></div></div>
 <header><strong>双瀑观测镜</strong><button data-close aria-label="退出观测">退出</button></header>
 <div class="water-aim"></div>
 <footer><div class="water-presets"><button data-target="main">珠帘漈</button><button data-target="side">玉箸漈</button></div>
 <div class="water-magnify"><button data-step="-1" aria-label="缩小">−</button><output>2×</output><button data-step="1" aria-label="放大">+</button></div>
 <small>拖动转向 · 滚轮、双指或 ＋ / − 缩放</small></footer>`;
 document.body.appendChild(dlg);
 const camera=new T.PerspectiveCamera(26,1,.027,400);
 camera.rotation.order='YXZ';
 let settings=null,aim='main',zoom=2,yaw=0,pitch=0,grab=new Map(),pinch=null;
 const aimPressed=tag=>dlg.querySelectorAll('[data-target]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.target===tag)));
 const aimAt=(key)=>{
  if(!settings)return;
  aim=key;const f=CANYON_FALLS[key];
  camera.lookAt(f.x+f.dx*.22,f.h*.59,f.z+f.run*.22);
  yaw=camera.rotation.y;pitch=camera.rotation.x;
  aimPressed(key);
  settings.aim?.(key);
 };
 function setZoom(v){
  zoom=clamp(v,1.5,8);
  dlg.querySelector('output').value=zoom.toFixed(1).replace(/\.0$/,'')+'×';
  for(const b of dlg.querySelectorAll('[data-step]'))b.disabled=+b.dataset.step<0?zoom===1.5:zoom===8;
 }
 function close(){
  if(!dlg.open)return;
  dlg.close();grab.clear();pinch=null;settings=null;onClose();
 }
 dlg.onclick=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if('close' in b.dataset)close();
  else if(b.dataset.target)aimAt(b.dataset.target);
  else if(b.dataset.step)setZoom(zoom+.5*+b.dataset.step);
 };
 dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
 dlg.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoom+(e.deltaY<0?.5:-.5))},{passive:false});
 const margin=()=> {
  // While freely panning, the tab is not a promise that the falls are framed.
  aimPressed(null);
 };
 const distance=()=>{
  const [[x,y],[X,Y]]=[...grab.values()];return Math.hypot(X-x,Y-y);
 };
 dlg.onpointerdown=e=>{
  if(grab.size>=2||e.target.closest('button'))return;
  grab.set(e.pointerId,[e.clientX,e.clientY]);dlg.setPointerCapture(e.pointerId);
  pinch=grab.size===2?{distance:Math.max(15,distance()),zoom}:null;
 };
 dlg.onpointermove=e=>{
  const point=grab.get(e.pointerId);
  if(!point)return;
  grab.set(e.pointerId,[e.clientX,e.clientY]);
  if(pinch&&grab.size===2){
    setZoom(pinch.zoom*distance()/pinch.distance);
  }else{
    yaw=clamp(yaw+(e.clientX-point[0])*.0032/zoom,-1.1,1.1);
    pitch=clamp(pitch+(e.clientY-point[1])*.0032/zoom,-.25,1.11);
    margin();
  }
 };
 const release=e=>{grab.delete(e.pointerId);pinch=null;};
 dlg.onlostpointercapture=release;dlg.onpointerup=release;dlg.onpointercancel=release;
 dlg.onkeydown=e=>{
  if(e.key==='Escape')close();
  else if(e.key==='+'||e.key==='=')setZoom(zoom+.5);
  else if(e.key==='-')setZoom(zoom-.5);
  else if(e.key==='ArrowLeft')yaw=clamp(yaw+.065/zoom,-1.1,1.1);
  else if(e.key==='ArrowRight')yaw=clamp(yaw-.065/zoom,-1.1,1.1);
  else if(e.key==='ArrowUp')pitch=clamp(pitch+.065/zoom,-.25,1.11);
  else if(e.key==='ArrowDown')pitch=clamp(pitch-.065/zoom,-.25,1.11);
  else return;
  if(e.key.startsWith('Arrow'))margin();
  e.preventDefault();e.stopPropagation();
 };
 return {isOpen:()=>dlg.open,close,open(info){
   if(dlg.open||!info?.eye?.every(Number.isFinite))return false;
   settings=info;camera.position.fromArray(info.eye);aimAt(info.focus?.()==='side'?'side':'main');setZoom(2);dlg.showModal();return true;
 },camera(main){
   if(!dlg.open)return main;
   camera.aspect=main.aspect;
   camera.fov=2*Math.atan(Math.tan(T.MathUtils.degToRad(53*.5))/zoom)*180/Math.PI;
   camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateProjectionMatrix();
   return camera;
 },snapshot:()=>({open:dlg.open,aim,zoom,yaw,pitch,eye:camera.position.toArray(),fov:camera.fov})};
}

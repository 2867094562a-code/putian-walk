import * as T from 'three';
import {createUmbrella} from './umbrella-rig.js';
import css from './umbrella-workbench.css';
export function mountUmbrellaWorkbench({onClose,low}){
 const style=document.createElement('style');style.textContent=css;document.head.append(style);
 const d=document.createElement('dialog');d.id='paperUmbrella';d.setAttribute('aria-labelledby','pu-title');
 d.innerHTML='<header><div><small>兴化府街区 · 纸伞铺</small><h2 id="pu-title">推拉伞套</h2></div><button data-close>关闭</button></header><p>向上拖金边滑套，观察撑杆怎样撑开伞骨。也可以用下方滑杆。</p><div data-view tabindex="0" aria-label="油纸伞视图"><span data-runner aria-hidden="true"></span><small>拖动旋转 · 双指缩放</small></div><section><label for="pu-level">伞套行程</label> <output id="pu-value">8%</output><input id="pu-level" type="range" min="0" max="100" value="8"><div data-actions><button data-level="0">合拢</button><button data-level="50">半开</button><button data-level="100">撑开</button><button data-under>看伞下</button></div></section>';
 document.body.append(d);
 const $=s=>d.querySelector(s),view=$('[data-view]'),handle=$('[data-runner]'),input=$('#pu-level'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let c;
 const close=()=>{if(d.open)d.close()};
 $('[data-close]').onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();close()});
 d.addEventListener('close',()=>{
  const a=c;c=null;if(a){cancelAnimationFrame(a.id);a.resize.disconnect();}
  onClose?.();
  if(a)setTimeout(()=>{a.rig.group.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose()});a.r.dispose();a.r.domElement.remove();a.r.forceContextLoss();},190);
 });
 function change(v){if(!c)return;v=Math.round(T.MathUtils.clamp(+v,0,100));input.value=v;$('#pu-value').value=v+'%';c.target=v/100;c.outer.target=c.target}
 input.oninput=()=>change(input.value);
 for(const b of d.querySelectorAll('[data-level]'))b.onclick=()=>change(b.dataset.level);
 $('[data-under]').onclick=()=>{if(!c)return;c.moved=true;c.invert=!c.invert;c.pitchTo=c.invert?-.52:.2;$('[data-under]').textContent=c.invert?'看伞面':'看伞下'};
 function gap(){const [a,b]=[...c.pts.values()];return Math.max(13,Math.hypot(a.x-b.x,a.y-b.y))}
 view.onpointerdown=e=>{
  if(!c||e.button>0)return;
  const a=handle.getBoundingClientRect(),ring=e.target===handle||Math.hypot(e.clientX-a.x-a.width/2,e.clientY-a.y-a.height/2)<31;
  c.moved=true;c.pts.set(e.pointerId,{x:e.clientX,y:e.clientY,ring,level:+input.value});if(c.pts.size===2){c.pinch=gap();c.zoomStart=c.zoom;c.multi=true;}
  view.setPointerCapture(e.pointerId);e.preventDefault()
 };
 view.onpointermove=e=>{
  const a=c?.pts.get(e.pointerId);if(!a)return;
  const dx=e.clientX-a.x,dy=e.clientY-a.y;a.x=e.clientX;a.y=e.clientY;
  if(c.pts.size===2)c.zoom=T.MathUtils.clamp(c.zoomStart*c.pinch/gap(),1.25,3.2);
  else if(!c.multi){if(a.ring){a.level=T.MathUtils.clamp(a.level-dy*.76,0,100);change(a.level)}else{c.yaw+=dx*.01;c.pitchTo=T.MathUtils.clamp(c.pitchTo+dy*.009,-.75,.75)}}
 };
 view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>{if(c){c.pts.delete(e.pointerId);if(!c.pts.size)c.multi=false;}};
 view.onkeydown=e=>{if(!c||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();c.moved=true;if(e.key==='ArrowRight')c.yaw+=.13;if(e.key==='ArrowLeft')c.yaw-=.13;if(e.key==='ArrowUp')c.pitchTo=Math.min(.75,c.pitchTo+.12);if(e.key==='ArrowDown')c.pitchTo=Math.max(-.75,c.pitchTo-.12)};
 function open(outer){
  if(!outer||d.open)return false;
  const slim=!!low();let r;try{r=new T.WebGLRenderer({alpha:true,antialias:!slim})}catch{return false}
  const stage=new T.Scene(),cam=new T.PerspectiveCamera(39,1,.03,8),rig=createUmbrella(T,slim),sun=new T.DirectionalLight(0xffdfbd,2.9),screen=new T.Vector3();
  sun.position.set(-2,4,3);stage.add(sun,new T.HemisphereLight(0xf7efdd,0x776256,2.6),rig.group);
  r.setPixelRatio(Math.min(devicePixelRatio||1,slim?1:1.55));r.toneMapping=T.ACESFilmicToneMapping;r.domElement.setAttribute('aria-hidden','true');view.prepend(r.domElement);
  const a=c={r,rig,outer,pts:new Map(),value:outer.target,target:outer.target,yaw:-.17,pitch:.2,pitchTo:.2,zoom:1.93,last:0};
  function fit(){const z=view.getBoundingClientRect();if(z.width<2||z.height<2)return;cam.aspect=z.width/z.height;cam.updateProjectionMatrix();r.setSize(z.width,z.height,false);}
  a.resize=new ResizeObserver(fit);a.resize.observe(view);d.showModal();change(outer.target*100);fit();
  function tick(t){
   if(c!==a||!d.open)return;
   const dt=a.last?Math.min(.05,(t-a.last)/1000):.016;a.last=t;
   if(!a.moved&&!reduce.matches)a.yaw+=dt*.24;
   a.value=reduce.matches?a.target:T.MathUtils.damp(a.value,a.target,13,dt);a.pitch=reduce.matches?a.pitchTo:T.MathUtils.damp(a.pitch,a.pitchTo,11,dt);
   a.rig.set(a.value);a.rig.group.rotation.y=a.yaw;cam.position.set(0,-.285+Math.sin(a.pitch)*a.zoom,Math.cos(a.pitch)*a.zoom);cam.lookAt(0,-.35,0);
   r.render(stage,cam);screen.copy(rig.runner).project(cam);handle.style.left=(50+50*screen.x)+'%';handle.style.top=(50-50*screen.y)+'%';a.id=requestAnimationFrame(tick)
  }
  a.id=requestAnimationFrame(tick);return true;
 }
 return {open,close,isOpen:()=>d.open};
}

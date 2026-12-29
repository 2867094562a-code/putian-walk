import css from './mazu-closeup.css';

// Keep the world, player and seats intact. This lens is used only while the
// inspection dialog is open. The last two entries keep a respectful distance
// while moving the eye point up to the brow band.
const scenes={
 summit:{
  x:-38,light:235,
  // centre Y and Z, radius, viewed height, minimum width, yaw & tilt bounds
  views:[[18.82,-55.76,18.7,16.54,8.55,26,5,13],[23.32,-55.48,6.5,6.44,4.81,54,23,13],
    [23.95,-55.27,2.45,2.12,1.64,61,32,11],[23.94,-55.22,2.19,1.664,1.395,61,32,11]]
 },
 altar:{
  x:0,light:168,
  views:[[6.33,-19.31,6.67,5.88,3.91,15,10,9],[7.044,-19.12,3.95,3.64,2.48,34,23,9],
    [7.416,-18.809,1.82,1.28,.969,59,26,10],[7.405,-18.786,1.7,.962,.86,59,26,10]]
 }
};
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(v,lo));
const rad=Math.PI/180;
export function mazuCloseup({T,prepare,after}){
 const lens=new T.PerspectiveCamera(52,1,.05,193);
 const style=document.createElement('style');style.textContent=css;document.head.append(style);
 const d=document.createElement('dialog');
 d.id='mazuView';d.setAttribute('aria-label','湄洲岛 · 近看妈祖像');
 d.innerHTML=`<div class="mv-orbit" aria-label="拖动转动视角，双指或滚轮缩放" role="img"></div>
  <div class="mv-head">
   <div class="mv-set" aria-label="选择塑像" role="group">
    <button data-figure="summit" type="button" autofocus>山顶石像</button>
    <button data-figure="altar" type="button">殿内坐像</button>
   </div>
   <button class="mv-back" type="button" aria-label="返回游览">返回游览 <span aria-hidden="true">×</span></button>
  </div>
  <div class="mv-base">
   <p>拖动转向 · 双指或滚轮缩放</p>
   <div class="mv-set" role="group" aria-label="取景距离">
    <button data-zoom="-1" type="button" aria-label="缩小">−</button>
    <button data-focus="0" type="button">全貌</button>
    <button data-focus="1" type="button">冠服</button>
    <button data-focus="2" type="button">正面</button>
    <button data-zoom="1" type="button" aria-label="放大">＋</button>
   </div>
  </div>`;
 document.body.append(d);
 const root=d.querySelector('.mv-orbit'),head=d.querySelector('.mv-head'),base=d.querySelector('.mv-base');
 const fingers=new Map(),controls=[...d.querySelectorAll('button')];
 let name='summit',depth=2,yaw=0,tilt=-4,width=0,height=0,measure=true,dirty=true;
 function select(){
  for(const node of controls){
   const {figure,focus,zoom}=node.dataset;
   if(figure)node.setAttribute('aria-pressed',String(name===figure));
   if(focus!=null)node.setAttribute('aria-pressed',String(+focus===depth&&(name!=='summit'||depth!==2||Math.abs(yaw)<.5)));
   if(zoom)node.disabled=zoom==='1'?depth>=3:depth<=0;
  }
 }
 function change(delta){
  depth=clamp(depth+delta,0,3);dirty=true;select();
 }
 function preset(n){
  depth=n;yaw=n===2?0:n===1?23:4;
  tilt=n===2?(name==='summit'?-8:-4):n===1?-15:name==='altar'?-6:3;
  if(n===1&&name==='altar')yaw=-14;
  dirty=true;select();
 }
 function turn(x,y){
  const centred=Math.abs(yaw)<.5;
  yaw+=x;tilt+=y;dirty=true;
  if(centred!==(Math.abs(yaw)<.5))select();
 }
 function orbit(){
  if(!dirty&&!measure)return lens;
  const box=d.getBoundingClientRect();
  width=Math.max(1,box.width);height=Math.max(1,box.height);
  const top=head.getBoundingClientRect().bottom-box.top,foot=box.bottom-base.getBoundingClientRect().top;
  const usable=Math.max(.54*height,height-top-foot-16);
  const {x,views}=scenes[name];
  const n=Math.min(2,Math.floor(depth)),f=depth-n;
  const [y,z,r,h,w,maxYaw,down,up]=views[n].map((v,i)=>v+(views[n+1][i]-v)*f);
  yaw=clamp(yaw,-maxYaw,maxYaw);tilt=clamp(tilt,-down,up);
  const a=yaw*rad,b=tilt*rad,l=r*Math.cos(b);
  lens.position.set(x+l*Math.sin(a),y+r*Math.sin(b),z+l*Math.cos(a));
  lens.lookAt(x,y,z);
  const extent=Math.max(h/usable,w/width)*height;
  // At whole-figure distance the camera can pass through the terrace trees.
  // Keep a clear 6.1 m in front of the pivot for the plinth, hands and robe.
  lens.near=name==='summit'?Math.max(.05,r-6.1):.05;
  lens.fov=2*Math.atan(extent/(2*r))/rad;
  lens.setViewOffset(width,height,0,(foot-top)/2,width,height);
  dirty=measure=false;
  return lens;
 }
 const resized=()=>{measure=true};
 window.addEventListener('resize',resized);
 document.addEventListener('visibilitychange',resized);
 window.addEventListener('pageshow',resized);
 if(typeof ResizeObserver==='function'){
  const observer=new ResizeObserver(resized);
  for(const element of [d,head,base])observer.observe(element);
 }
 function press(b){
  if(!d.open||!b||b.disabled)return;
  const {figure,focus,zoom}=b.dataset;
  if(figure){
   if(figure!==name){name=figure;dirty=true;select()}
  }else if(focus!=null)preset(+focus);
  else if(zoom)change(.35*Number(zoom));
  else d.close();
 }
 // After a two-finger gesture a native touch click can be suppressed. Resolve
 // only a tap on the button it started on, once, including keyboard activation.
 let tap=null,delivered=null;
 d.addEventListener('pointerdown',e=>{
  delivered=null;
  tap=e.isPrimary&&e.pointerType==='touch'?e.target.closest('button'):null;
 },true);
 d.addEventListener('pointercancel',()=>{tap=null},true);
 d.addEventListener('pointerup',e=>{
  const b=tap;tap=null;
  if(b&&e.isPrimary&&b.contains(document.elementFromPoint(e.clientX,e.clientY))){
   delivered=b;press(b);
  }
 },true);
 d.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!e.detail||b!==delivered)press(b);
  delivered=null;
 });
 d.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey)return;
  if(e.key==='ArrowLeft')turn(-7,0);
  else if(e.key==='ArrowRight')turn(7,0);
  else if(e.key==='ArrowUp')turn(0,5);
  else if(e.key==='ArrowDown')turn(0,-5);
  else if(e.key==='+'||e.key==='=')change(.35);
  else if(e.key==='-')change(-.35);
  else if(e.key==='Home')preset(2);
  else return;
  e.preventDefault();e.stopPropagation();
 });
 root.onpointerdown=e=>{
  if(e.button!==0||fingers.size>=2)return;
  root.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e);
 };
 const gap=()=>{
  const [a,b]=fingers.values();
  return Math.max(6,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY));
 };
 root.onpointermove=e=>{
  const p=fingers.get(e.pointerId);if(!p)return;
  if(fingers.size===2){
   const old=gap();fingers.set(e.pointerId,e);change(Math.log(gap()/old)*1.32);
  }else{
   turn((p.clientX-e.clientX)*119/Math.min(width,733),(e.clientY-p.clientY)*85/Math.min(height,572));
   fingers.set(e.pointerId,e);
  }
 };
 root.onpointercancel=root.onlostpointercapture=root.onpointerup=e=>fingers.delete(e.pointerId);
 root.addEventListener('wheel',e=>{
  e.preventDefault();
  change(clamp(-e.deltaY*(e.deltaMode ? .038 : .002),-.43,.43));
 },{passive:false});
 d.addEventListener('close',()=>{
  fingers.clear();document.body.classList.remove('mz-viewing');after();
 });
 return {
  open(inside=false){
   if(d.open||!prepare())return;
   document.body.classList.add('mz-viewing');
   name=inside?'altar':'summit';measure=true;preset(2);
   // Approach from below as on the steps. The front preset and Home
   // still give an exact, symmetric view for inspection.
   if(!inside){yaw=18;tilt=-15;select()}
   d.showModal();
   d.querySelector('[data-figure="'+name+'"]').focus({preventScroll:true});
   orbit();dirty=true;
  },
  isOpen:()=>d.open,
  invalidate:resized,
  frame(world,lighting,renderer){
   // This is a stationary subject at fixed solar time. Paint only on a
   // change of view and do not keep redrawing the grove while reading.
   if(!dirty&&!measure)return;
   orbit();
   lighting?.update(lens,scenes[name].light);
   renderer.render(world,lens);
  }
 };
}

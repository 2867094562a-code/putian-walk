// Site copy describes this walkable interpretation, not a wayfinding map of the real sites.
const intros={
 mazu:['走南轴看天后殿，转入西轴沿山而上。','湄洲祖庙有两条不同的路。南轴以大广场和天后殿为主，西轴穿山门、过石阶，沿山势登高。到高处回头，才看得见屋顶逐层降向海湾。'],
 xinghua:['从文献路看古谯楼，穿过石门洞再进古街。','先从街面看古谯楼的石台与九开间楼面，再从下方门洞穿进去。主街和支巷相交，木作、荔枝与戏台分在不同路段。'],
 guanghua:['先到入口拓印，随后绕到东侧看宋塔。','释迦文佛塔不在广化寺殿堂正中。绕到石塔侧面看八角五层的石构，再沿中轴与石阶去殿前。这是和南少林最不一样的一段路。'],
 jiulihu:['往上看湖，从栈道回望两道瀑布。','九鲤湖的水从上湖进入狭谷。观瀑栈道这一段能看到两道水帘从不同位置落向同一水潭；上湖边还陈列了 1941 年刊载的九鲤湖照片。'],
 mulan:['沿石陂走一段，回看上下游并不对称。','木兰陂斜跨木兰溪，建于北宋。站在陂上可以看到两侧水面高差和石阶；再沿岸走，观察下游护坦怎样接住水流。'],
 shaolin:['进石牌坊先听鼓，再沿长阶走进山门。','南少林寺在九莲山。入口的石牌坊、长石阶与山门连成一条线；上阶进院之前，可以先在牌坊旁敲一下庭院鼓。']
};
export const entryCaption=id=>intros[id]?.[0]??'';
const number=i=>String(i+1).padStart(2,'0');
export function initGuide({prepare,onClose}){
 const $=s=>document.querySelector(s),guide=$('#guide'),track=$('#track'),routeButton=$('#routeGuide');
 const text=$('#track span'),dist=$('#track b'),arrow=$('#track svg'),air=$('#airCopy');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let site=null,points=[],lastAngle=0,closeTimer=0,actions=[],tried=new Set(),pinned=null;
 function clearScene(){
  site=pinned=null;track.hidden=true;routeButton.hidden=true;
  actions=[];points=[];tried=new Set();
  $('#actionList').replaceChildren();$('#spotList').replaceChildren();
 }
 function drawRows(container,records,isAction){
  container.replaceChildren();
  if(!records.length)return;
  if(isAction){
   const h=document.createElement('p');
   h.textContent='景中互动　/　已体验 '+records.filter(v=>tried.has(v)).length+' 处，共 '+records.length+' 处';
   container.append(h);
  }
  for(const a of records){
   const row=document.createElement('button'),title=document.createElement('strong');
   const cue=document.createElement('span'),more=document.createElement('small');
   row.type='button';
   const label=(typeof a.label==='function'?a.label():a.label)||a.title;
   title.textContent=(tried.has(a)?'✓ ':'')+(isAction&&a.seat?a.title+' · '+label:isAction&&a.photo?a.title:label);
   more.textContent=a.description||a.hint||(isAction?'走到展品旁操作。':'沿开放步道前往。');
   cue.textContent=pinned===a?'取消指引':'指引 ↗';
   row.setAttribute('aria-pressed',String(pinned===a));
   row.classList.toggle('current',pinned===a);
   row.onclick=()=>{pinned=pinned===a?null:a;track.hidden=true;close()};
   row.append(title,more,cue);container.append(row);
  }
 }
 const close=()=>{
  if(!guide.open||guide.classList.contains('closing'))return;
  if(reduced.matches){guide.close();return}
  guide.classList.add('closing');
  closeTimer=setTimeout(()=>guide.close(),205);
 };
 function sheet(scene=false){
  if(scene&&!site)return;
  const wasOpen=guide.open;
  if(!wasOpen)prepare();
  guide.classList.remove('closing');
  $('#sceneSheet').hidden=!scene;$('#helpSheet').hidden=scene;
  $('#guideTitle').textContent=scene?'路线与互动':'游览说明';
  $('#sheetType').textContent=scene?site.n+' · '+site.short:'福建山海游';
  if(scene){
   $('#sceneLead').textContent='选择一个地点，画面会指向它。箭头是直线方位，遇到墙或高差请走开放通道。';
   $('#spotCount').textContent=points.length?'可进入的地点　/　'+String(points.length).padStart(2,'0'):'';
   drawRows($('#spotList'),points,false);
   drawRows($('#actionList'),actions,true);
  }
  if(!wasOpen)guide.showModal();
  guide.scrollTop=0;
  if(wasOpen)(scene?$('#guideBack'):routeButton).focus({preventScroll:true});
 }
 $('#guideBack').onclick=()=>sheet(false);
 routeButton.onclick=()=>sheet(true);
 $('#about').onclick=$('#tips').onclick=()=>sheet();
 $('.close').onclick=close;
 guide.oncancel=e=>{e.preventDefault();close()};
 guide.onclick=e=>{
  if(e.target!==guide)return;
  const r=guide.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
 };
 guide.onclose=()=>{clearTimeout(closeTimer);guide.classList.remove('closing');onClose()};
 new MutationObserver(()=>{
  if(!site)return;
  const n=site.copy.indexOf(air.textContent);
  $('#airIndex').textContent=n<0?'':number(n)+' / '+String(site.copy.length).padStart(2,'0');
  if(!reduced.matches&&air.animate)air.animate([{opacity:.1,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:380,easing:'cubic-bezier(.16,.88,.25,1)'});
 }).observe(air,{childList:true});
 function setScene(next,items,locations,completed){
  clearScene();
  site=next;actions=(items??[]).filter(a=>!a.hidden);points=(locations??[]).filter(a=>Array.isArray(a.position)&&a.position.length===3&&a.position.every(Number.isFinite)&&!a.hidden);tried=completed;
  routeButton.hidden=!actions.length&&!points.length;
 }
 function orient(p,yaw,action,seated){
  if(!site||!pinned||seated){track.hidden=true;return}
  const dx=pinned.position[0]-p.x,dz=pinned.position[2]-p.z;
  const d=Math.hypot(dx,dz),height=Math.abs(pinned.position[1]-p.y);
  if(pinned===action||(points.includes(pinned)&&d<1.6&&height<1.5)){
   pinned=null;track.hidden=true;return;
  }
  track.hidden=false;
  if(text.textContent!==pinned.title)text.textContent=pinned.title;
  const bearing=Math.atan2(dx,-dz)+yaw,delta=Math.atan2(Math.sin(bearing-lastAngle),Math.cos(bearing-lastAngle));
  if(Math.abs(delta)>.005){lastAngle+=delta;arrow.style.transform='rotate('+lastAngle+'rad)'}
  const value=Math.round(d)+' m';
  if(dist.textContent!==value)dist.textContent=value;
 }
 return {setScene,clearScene,orient};
}

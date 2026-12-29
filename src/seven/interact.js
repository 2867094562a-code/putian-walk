import {art} from './art.js';
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export function shuffle(list){
 const copy=[...list];
 for(let i=copy.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];
 }
 return copy;
}
export const pick=list=>list[Math.floor(Math.random()*list.length)];
export const button=(key,label,classes='',extra='')=>`<button type="button" data-act="${key}" class="q-btn ${classes}" ${extra}>${label}</button>`;
export const confirm=(label,extra='')=>button('ok',label,'q-main',extra);
export const tile=(key,id,label,code=0,extra='')=>button(key,art(id,code)+'<span>'+label+'</span>','q-tile',extra);
export const bar=(value=0,extra='')=>`<div class="q-track"><i style="width:${100*value}%"></i>${extra}</div>`;
export const choices=(list,cls='q-grid')=>'<div class="'+cls+'">'+list.join('')+'</div>';
export function coords(element,e){
 const b=element.getBoundingClientRect();
 return {x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height,px:e.clientX,py:e.clientY};
}
// A press can start and finish between two WebGL frames. Keep the native
// clock for both pointer and keyboard input, even on a slow device.
function stamp(point,event){
 const now=performance.now(),at=event.timeStamp;
 return {...point,at:Number.isFinite(at)&&at>0&&Math.abs(now-at)<60000?at:now};
}
// A task owns one set of listeners and one clock. Timers never run on the
// hidden tab, on the pause screen, or during the next challenge.
export function context({root,tip,task,run,world,sound,commit}){
 const ac=new AbortController(),signal=ac.signal;
 let active=true,paused=false,time=0,frames=new Set(),timers=new Set(),cancellations=new Set();
 const find=selector=>root.querySelector(selector),all=selector=>[...root.querySelectorAll(selector)];
 const el=name=>find('[data-act="'+name+'"]');
 function on(node,type,fn,options={}){
  const target=typeof node==='string'?find(node):node;
  target.addEventListener(type,fn,{...options,signal});
 }
 // Chromium occasionally swallows the first touch click after a drag.
 // Only a short stationary tap just after a drop needs a fallback. Give
 // the native click priority, so it cannot hit a newly drawn result card.
 let dragEnd=-Infinity,pending=null;
 on(root,'pointerdown',()=>pending?.(),{capture:true});
 function click(key,fn){
  const node=el(key);
  let finger=null,handled=false;
  on(node,'pointerdown',e=>{
   handled=false;
   finger=e.pointerType==='touch'&&e.isPrimary&&performance.now()-dragEnd<320?e:null;
  });
  on(node,'pointermove',e=>{
   if(finger&&Math.hypot(e.clientX-finger.clientX,e.clientY-finger.clientY)>6)finger=null;
  });
  on(node,'pointercancel',()=>{finger=null});
  on(node,'pointerup',e=>{
   const started=finger;finger=null;
   if(started?.pointerId!==e.pointerId||e.timeStamp-started.timeStamp>=420)return;
   dragEnd=-Infinity;
   const fallback=()=>{
    if(pending!==fallback)return;
    pending=null;
    if(active&&!paused&&node.isConnected&&!node.disabled){handled=true;fn(e)}
   };
   pending=fallback;
   after(65,fallback);
  });
  on(node,'click',e=>{
   pending=null;
   if(active&&!paused&&!(handled&&e.detail))fn(e);
  });
 }
 function after(ms,fn){
  const timer={when:time+ms,fn};timers.add(timer);
  return ()=>timers.delete(timer);
 }
 function each(fn){frames.add(fn);return ()=>frames.delete(fn)}
 function tick(ms){
  if(!active||paused)return;
  time+=ms;
  for(const timer of [...timers])if(active&&time>=timer.when&&timers.delete(timer))timer.fn();
  for(const frame of frames){if(!active)break;frame(ms,time)}
 }
 function show(markup,msg=''){
  root.innerHTML=markup;note(msg);
 }
 function note(msg,warning=false){
  if(tip.textContent!==msg)tip.textContent=msg;
  tip.classList.toggle('q-warn',warning);
 }
 function meter(t){const fill=find('.q-track>i');if(fill)fill.style.width=clamp(t)*100+'%'}
 function done(title,grade=2,selection={},detail=''){
  if(!active||paused)return;
  active=false;commit({title,grade,selection,detail});
 }
 function pause(p){
  paused=p;
  if(p){pending=null;for(const cancel of cancellations)cancel()}
 }
 function dispose(){active=false;ac.abort();timers.clear();frames.clear();cancellations.clear()}
 // Pointer capture avoids losing a piece when the finger leaves its box.
 // A keyboard user may hold Space/Enter on the same control.
 function gesture(node,{down,move,up,cancel,keyboard=true}){
  if(typeof node==='string')node=el(node);
  let id=null,start,last;
  const reset=()=>{
   const p=id;id=null;node.classList.remove('q-held');
   if(typeof p==='number'&&node.hasPointerCapture?.(p))node.releasePointerCapture(p);
  };
  const stop=()=>{if(id!==null){reset();cancel?.()}};
  const begin=(event,p,point)=>{
   if(paused||!active||id!==null||node.disabled)return;
   event.preventDefault();start=last=stamp(point,event);id=p;node.classList.add('q-held');
   if(typeof p==='number')try{node.setPointerCapture(id)}catch{}
   down?.(start);
  };
  const finish=(p,point)=>{
   if(id!==p)return;
   reset();if(!paused&&active)up?.(point,start);
  };
  node.classList.add('q-gesture');
  on(node,'contextmenu',e=>e.preventDefault());
  on(node,'pointerdown',e=>{if(e.button===0&&e.isPrimary)begin(e,e.pointerId,coords(node,e))});
  on(node,'pointermove',e=>{if(e.pointerId===id){last=stamp(coords(node,e),e);move?.(last,start)}});
  on(node,'pointerup',e=>{
   if(e.pointerId!==id)return;
   const end=stamp(coords(node,e),e);
   if(e.pointerType==='touch'&&Math.hypot(end.px-start.px,end.py-start.py)>6)dragEnd=performance.now();
   finish(e.pointerId,end);
  });
  for(const type of ['lostpointercapture','pointercancel'])on(node,type,e=>{if(e.pointerId===id)stop()});
  if(keyboard){
   on(node,'keydown',e=>{
    if(!['Space','Enter'].includes(e.code))return;
    e.preventDefault();if(!e.repeat)begin(e,e.code,{x:.5,y:.5,keyboard:true});
   });
   on(node,'keyup',e=>{if(e.code===id){e.preventDefault();finish(e.code,stamp(last,e))}});
   on(node,'blur',()=>{if(typeof id==='string')stop()});
   on(node,'click',e=>{if(!e.detail&&id===null&&active&&!paused&&!node.disabled){
    const p=stamp({x:.5,y:.5,keyboard:true},e);down?.(p);if(active)up?.(p,p);
   }});
  }
  cancellations.add(stop);
  return stop;
 }
 // Tap-to-select / tap-to-place uses the same handler as dragging. A tap
 // still fires a native click. A drag suppresses the click that follows.
 function drag(piece,target,drop){
  let dragged=false,block=false,hover=null;
  const at=p=>document.elementFromPoint(p.px,p.py)?.closest(target);
  const clear=()=>{
   hover?.classList.remove('q-over');hover=null;
   piece.classList.remove('q-dragging');piece.style.removeProperty('translate');
  };
  gesture(piece,{keyboard:false,down(){dragged=block=false},
   move(p,s){
    const x=p.px-s.px,y=p.py-s.py;
    if(Math.hypot(x,y)<7&&!dragged)return;
    dragged=true;piece.classList.add('q-dragging');piece.style.translate=x+'px '+y+'px';
    hover?.classList.remove('q-over');hover=at(p);hover?.classList.add('q-over');
   },
   up(p){
    if(!dragged)return;
    block=true;const hit=at(p);clear();
    if(hit&&root.contains(hit))drop(hit);
   },cancel:clear
  });
  on(piece,'click',e=>{if(block&&e.detail){e.stopImmediatePropagation();e.preventDefault();block=false}},{capture:true});
 }
 return {task,run,world,sound,root,signal,show,find,all,el,on,click,after,each,done,gesture,drag,meter,
  get now(){return time},get paused(){return paused},get active(){return active},note,tick,pause,dispose};
}

import sheetCSS from './touch-settings.css';

const KEY='putian-touch-controls-v1';
const ids=['stick','jump','interact'];
const name={stick:'移动摇杆',jump:'跳跃',interact:'互动'};
const labels={stick:'摇杆',jump:'跳跃',interact:'互动'};
const ranges={stick:[76,160],jump:[48,110],interact:[44,76]};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const finite=(value,fallback)=>typeof value==='number'&&Number.isFinite(value)?value:fallback;
const loose={stick:{x:.08,y:.91,size:103},jump:{x:.93,y:.91,size:67},interact:{x:.58,y:.59,size:46}};
export const defaultTouchLayout=(landscape=false)=>landscape?{
 stick:{x:.05,y:.88,size:103},jump:{x:.95,y:.88,size:67},interact:{x:.50,y:.97,size:46}
}:Object.fromEntries(ids.map(k=>[k,{...loose[k]}]));
export function normaliseTouchLayout(value,landscape=false){
 if(!value||typeof value!=='object')return null;
 const fallback=defaultTouchLayout(landscape);
 return Object.fromEntries(ids.map(id=>{
  const hit=value[id],back=fallback[id];
  return [id,{x:clamp(finite(hit?.x,back.x),0,1),y:clamp(finite(hit?.y,back.y),0,1),
   size:clamp(Math.round(finite(hit?.size,back.size)),...ranges[id])}];
 }));
}
const coords=(a,w,h)=>({x:a.x-.5*w,y:a.y-.5*h,w,h});
const apart=(a,b,g)=>a.x+a.w+g<=b.x||b.x+b.w+g<=a.x||a.y+a.h+g<=b.y||b.y+b.h+g<=a.y;

export function solveTouchLayout(v,config,preferred=null,packing=false){
 const {width:W,height:H}=v,I=v.insets??{},left=(I.left||0)+9,right=W-(I.right||0)-9,
  bottom=H-(I.bottom||0)-9,landscape=W>H;
 const top=Math.max((I.top||0)+38,Math.min(H*(landscape?.34:.32),bottom-128));
 const gap=8, safe={left,top,right,bottom},live={};
 const order=preferred?[...ids.filter(k=>k!==preferred),preferred]:ids;
 const obstacles=(v.avoid||[]).filter(o=>o&&o.w>0&&o.h>0);
 const config0=normaliseTouchLayout(config,landscape)||defaultTouchLayout(landscape);
 const bounds=(w,h)=>({x0:left+w/2,x1:Math.max(left+w/2,right-w/2),y0:top+h/2,y1:Math.max(top+h/2,bottom-h/2)});
 for(const id of order){
  const n=config0[id],span=right-left,rise=bottom-top;
  let h=clamp(n.size,ranges[id][0],Math.max(ranges[id][0],Math.min(span*.63,rise,gap+155)));
  let w=id==='interact'?Math.min(Math.max(100,Math.round(h*2.35)),Math.max(100,span*.67)):h;
  const occupied=[...obstacles,...Object.values(live)];let b,desired,done;
  while(true){
   b=bounds(w,h);
   desired={x:b.x0+(b.x1-b.x0)*n.x,y:b.y0+(b.y1-b.y0)*n.y};
   const ready=(x,y)=>coords({x,y},w,h);
   const fit=(x,y)=>occupied.every(q=>apart(ready(x,y),q,gap));
   if(fit(desired.x,desired.y)){done=ready(desired.x,desired.y);break}
   const xx=[desired.x,b.x0,b.x1],yy=[desired.y,b.y0,b.y1];
   for(const a of occupied){
    xx.push(a.x-w/2-gap,a.x+a.w+w/2+gap);
    yy.push(a.y-h/2-gap,a.y+a.h+h/2+gap);
   }
   for(let x=b.x0+12;x<b.x1;x+=12)xx.push(x);
   for(let y=b.y0+12;y<b.y1;y+=12)yy.push(y);
   let score=Infinity;
   for(const ox of xx)for(const oy of yy){
    const x=clamp(ox,b.x0,b.x1),y=clamp(oy,b.y0,b.y1);
    const d=(x-desired.x)**2+(y-desired.y)**2;
    if(d<score&&fit(x,y)){score=d;done=ready(x,y)}
   }
   if(done||h<=ranges[id][0])break;
   h=Math.max(ranges[id][0],h-4);
   w=id==='interact'?Math.min(Math.max(100,Math.round(h*2.35)),Math.max(100,span*.67)):h;
  }
  if(!done&&!packing){
   // A bad cluster near the notch may consume the only roomy corner. Repack
   // onto opposite sides, retaining each requested size as far as it fits.
   const pack={
    stick:{x:0,y:.87,size:Math.min(config0.stick.size,116)},
    jump:{x:1,y:.89,size:Math.min(config0.jump.size,88)},
    interact:{x:.5,y:.09,size:Math.min(config0.interact.size,58)}
   };
   return solveTouchLayout(v,pack,null,true);
  }
  // An extremely short embedded browser can be smaller than the three
  // minimum targets. Keep each target on screen even then.
  live[id]=done||coords(desired,w,h);live[id].bounds=b;
 }
 return {live,safe,repacked:packing};
}
const icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.4" fill="currentColor"/><circle cx="15" cy="17" r="2.4" fill="currentColor"/></svg>';
const chooseItem=(id)=>'<button type="button" class="tc-tab" aria-pressed="false" data-tc-pick="'+id+'">'+(id==='stick'?'摇杆':labels[id])+'</button>';
const ghost=(id)=>'<button type="button" class="tc-ghost" data-tc-ghost="'+id+'" aria-label="移动'+name[id]+'">'+(id==='stick'?'<i></i>':id==='jump'?'↑':'✧')+'<span>'+labels[id]+'</span></button>';

export function initTouchSettings({beforeOpen,onClose}={}){
 const D=document,body=D.body,$=s=>D.querySelector(s),play=$('#play'),phone=$('#phoneTips');
 const elements=Object.fromEntries(ids.map(id=>[id,$('#'+id)]));
 if(!play||!elements.stick||!elements.jump||!elements.interact)return {isOpen:()=>false,open:()=>false,sync(){}};
 if(!$('#tc-style')){
  const s=D.createElement('style');s.id='tc-style';s.textContent=sheetCSS;D.head.append(s);
 }
 const anchor={};
 for(const id of ids){const marker=D.createComment('touch '+id);elements[id].before(marker);anchor[id]=marker;}
 const layer=D.createElement('div');layer.id='tc-live';play.append(layer);
 const insetProbe=D.createElement('span');insetProbe.id='tc-safe-probe';insetProbe.setAttribute('aria-hidden','true');body.append(insetProbe);
 const gear=D.createElement('button');gear.type='button';gear.id='tc-entry';gear.className='glass';
 gear.setAttribute('aria-haspopup','dialog');gear.innerHTML=icon+'<span>操作设置</span>';play.append(gear);
 const guideGear=gear.cloneNode(true);guideGear.id='tc-guide-entry';
 phone?.after(guideGear);
 const dialog=D.createElement('dialog');dialog.id='tc-dialog';dialog.setAttribute('aria-labelledby','tc-title');
 dialog.innerHTML=`
 <div class="tc-head"><div><p>触屏操作</p><h2 id="tc-title">操作设置</h2></div><button id="tc-cancel" class="tc-x" type="button" aria-label="取消并关闭">×</button></div>
 <div class="tc-body">
  <div class="tc-preview-wrap"><div id="tc-preview" aria-label="操作位置预览"><div class="tc-preview-guide"><b>屏幕操作区</b><span>拖动三个控件</span></div><div class="tc-safe-guide"></div>${ids.map(ghost).join('')}</div></div>
  <div class="tc-tools">
   <div class="tc-tabs" role="group" aria-label="选择控件">${ids.map(chooseItem).join('')}</div>
   <div class="tc-size"><label for="tc-size">大小</label><output id="tc-size-out" for="tc-size"></output><input id="tc-size" type="range" min="44" max="160" step="1"></div>
   <div class="tc-jog" role="group" aria-label="微调控件位置"><span>位置</span>${[['左','←'],['上','↑'],['下','↓'],['右','→']].map(([n,k],j)=>'<button type="button" data-tc-jog="'+j+'" aria-label="向'+n+'微调">'+k+'</button>').join('')}</div>
   <p class="tc-help">拖动预览改变位置，也可用箭头微调。<br>设置仅保存在当前浏览器。</p>
  </div>
 </div>
 <div class="tc-foot"><button id="tc-reset" type="button">恢复默认</button><button id="tc-save" type="button">保存设置</button></div>`;
 body.append(dialog);
 const preview=$('#tc-preview'),wrap=dialog.querySelector('.tc-preview-wrap'),guide=dialog.querySelector('.tc-safe-guide');
 const range=$('#tc-size'),readout=$('#tc-size-out'),save=$('#tc-save');
 const tabs=[...dialog.querySelectorAll('[data-tc-pick]')],ghosts=Object.fromEntries(ids.map(id=>[id,dialog.querySelector('[data-tc-ghost="'+id+'"]')]));
 let previewCut=0,current=null,draft=null,dirty=false,chosen='stick',moved=null,queued=false,retFocus=null;
 try{const row=JSON.parse(window.localStorage.getItem(KEY)||'null');if(row?.version===1)current=normaliseTouchLayout(row.layout);}catch{}
 const isTouch=()=>body.classList.contains('touch');
 function viewport(){
  const v=window.visualViewport,w=window.innerWidth,h=window.innerHeight;
  const W=Math.round(Math.min(w,v?.width||w)),H=Math.round(Math.min(h,v?.height||h));
  const read=getComputedStyle(insetProbe),insets={
   top:parseFloat(read.paddingTop)||0,right:parseFloat(read.paddingRight)||0,
   bottom:parseFloat(read.paddingBottom)||0,left:parseFloat(read.paddingLeft)||0
  };
  const rect=gear.getBoundingClientRect(),bw=rect.width||88,bh=rect.height||38;
  let x=rect.width?rect.left:(W-bw)/2,y=rect.height?rect.top:H-insets.bottom-(W>H?86:46);
  return {width:W,height:H,ox:v?.offsetLeft||0,oy:v?.offsetTop||0,insets,avoid:[{x,y,w:bw,h:bh}]};
 }
 function live(shouldUse,v){
  if(shouldUse){
   const {live:boxes}=solveTouchLayout(v,current);
   for(const id of ids){
    const el=elements[id],b=boxes[id];
    if(el.parentNode!==layer)layer.append(el);
    for(const [key,value] of Object.entries({x:b.x+v.ox,y:b.y+v.oy,w:b.w,h:b.h}))
     el.style.setProperty('--tc-'+key,value+'px');
   }
   if(!body.classList.contains('tc-custom'))body.classList.add('tc-custom');
  }else if(body.classList.contains('tc-custom')){
   for(const id of ids){
    const el=elements[id];
    anchor[id].after(el);
    for(const key of ['x','y','w','h'])el.style.removeProperty('--tc-'+key);
   }
   body.classList.remove('tc-custom');
  }
 }
 function render(v=viewport(),solve=solveTouchLayout(v,draft,chosen)){
  if(!dialog.open)return;
  const W=v.width,H=v.height,zone=solve.safe;
  // Magnify the playable part rather than squeezing the whole tall phone
  // into a thumbnail. The omitted top never holds any adjustable target.
  previewCut=Math.max(0,zone.top-(W>H?28:61));
  const contentH=H-previewCut;
  const factor=Math.min((wrap.clientWidth||220)/W,(W>H?159:236)/contentH);
  preview.style.width=Math.round(W*factor)+'px';preview.style.height=Math.round(contentH*factor)+'px';
  guide.style.left=zone.left/W*100+'%';guide.style.top=(zone.top-previewCut)/contentH*100+'%';
  guide.style.width=(zone.right-zone.left)/W*100+'%';guide.style.height=(zone.bottom-zone.top)/contentH*100+'%';
  for(const id of ids){
   const g=ghosts[id],b=solve.live[id];
   g.style.left=(b.x+b.w/2)/W*100+'%';g.style.top=(b.y+b.h/2-previewCut)/contentH*100+'%';
   g.style.width=b.w/W*100+'%';g.style.height=b.h/contentH*100+'%';
   g.dataset.active=String(id===chosen);
   g.setAttribute('aria-pressed',String(id===chosen));
  }
  for(const t of tabs)t.setAttribute('aria-pressed',String(t.dataset.tcPick===chosen));
  range.setAttribute('aria-label',name[chosen]+'大小');
  range.min=ranges[chosen][0];range.max=ranges[chosen][1];range.value=draft[chosen].size;
  readout.textContent=draft[chosen].size+' px';save.textContent=dirty?'保存设置':'完成';
 }
 function syncNow(){
  queued=false;
  const v=viewport();
  live(!!current&&isTouch()&&body.dataset.phase==='walk',v);
  if(dialog.open){
   if(!isTouch())close(false);
   else render(v);
  }
 }
 function sync(){if(!queued){queued=true;requestAnimationFrame(syncNow)}}
 function record(v,d,x,y){
  const {live:boxes}=solveTouchLayout(v,d,chosen);
  const local=boxes[chosen],b=local.bounds;
  if(Number.isFinite(x))d[chosen].x=clamp((x-b.x0)/(b.x1-b.x0||1),0,1);
  if(Number.isFinite(y))d[chosen].y=clamp((y-b.y0)/(b.y1-b.y0||1),0,1);
  const outcome=solveTouchLayout(v,d,chosen);
  for(const id of outcome.repacked?ids:[chosen]){
   const now=outcome.live[id],cl=now.bounds;
   d[id].x=clamp((now.x+now.w/2-cl.x0)/(cl.x1-cl.x0||1),0,1);
   d[id].y=clamp((now.y+now.h/2-cl.y0)/(cl.y1-cl.y0||1),0,1);
   if(outcome.repacked)d[id].size=now.h;
  }
  dirty=true;
  return outcome;
 }
 function position(x,y){
  if(!draft)return;
  const v=viewport();
  const s=record(v,draft,x,y);
  render(v,s);
 }
 function open(){
  if(!isTouch()||dialog.open||dialog.dataset.closing==='1'||beforeOpen?.()===false)return false;
  const {width,height}=viewport();
  draft=normaliseTouchLayout(current,width>height)||defaultTouchLayout(width>height);chosen='stick';dirty=false;moved=null;
  retFocus=D.activeElement;
  dialog.showModal();
  render();tabs[0].focus({preventScroll:true});
  return true;
 }
 function close(use,reset=false){
  if(!dialog.open||dialog.dataset.closing==='1')return;
  if(use&&dirty){
   current=reset||dialog.dataset.reset==='1'?null:normaliseTouchLayout(draft);
   try{if(current)window.localStorage.setItem(KEY,JSON.stringify({version:1,layout:current}));else window.localStorage.removeItem(KEY)}catch{}
  }
  dialog.dataset.closing='1';delete dialog.dataset.reset;
  const finish=()=>{dialog.close();delete dialog.dataset.closing;draft=null;moved=null;sync();if(retFocus?.isConnected)retFocus.focus({preventScroll:true});onClose?.()};
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish();
  else window.setTimeout(finish,145);
 }
 const interact=(f)=>{delete dialog.dataset.reset;f()};
 gear.onclick=guideGear.onclick=open;$('#tc-cancel').onclick=()=>close(false);dialog.addEventListener('cancel',e=>{e.preventDefault();close(false)});
 save.onclick=()=>close(true);
 $('#tc-reset').onclick=()=>{
  const {width,height}=viewport();draft=defaultTouchLayout(width>height);dirty=true;dialog.dataset.reset='1';render();
 };
 for(const t of tabs)t.onclick=()=>{chosen=t.dataset.tcPick;render()};
 range.oninput=()=>interact(()=>{
  const v=viewport();draft[chosen].size=Number(range.value);
  const outcome=record(v,draft);render(v,outcome);
 });
 const bump=(ix)=>interact(()=>{
  const d=[[ -8,0],[0,-8],[0,8],[8,0]][ix];
  const v=viewport(),p=solveTouchLayout(v,draft,chosen).live[chosen];
  position(p.x+p.w/2+d[0],p.y+p.h/2+d[1]);
 });
 for(const b of dialog.querySelectorAll('[data-tc-jog]'))b.onclick=()=>bump(Number(b.dataset.tcJog));
 for(const id of ids){
  const g=ghosts[id];
  g.addEventListener('pointerdown',e=>{
   if(moved||e.button!==0)return;
   const r=g.getBoundingClientRect();
   moved={id:e.pointerId,x:e.clientX,y:e.clientY,dx:e.clientX-r.left-r.width/2,dy:e.clientY-r.top-r.height/2,real:false};
   chosen=id;g.setPointerCapture?.(e.pointerId);g.focus({preventScroll:true});render();
  });
  g.addEventListener('pointermove',e=>{
   if(moved?.id!==e.pointerId)return;
   if(!moved.real&&Math.hypot(e.clientX-moved.x,e.clientY-moved.y)<4)return;
   moved.real=true;
   const r=preview.getBoundingClientRect(),v=viewport();
   if(r.width&&r.height)interact(()=>position((e.clientX-r.left-moved.dx)*v.width/r.width,(e.clientY-r.top-moved.dy)*(v.height-previewCut)/r.height+previewCut));
  });
  const done=e=>{if(moved?.id===e.pointerId)moved=null};
  g.addEventListener('pointercancel',done);g.addEventListener('pointerup',done);g.addEventListener('lostpointercapture',done);
  g.onclick=()=>{chosen=id;render()};
  g.onkeydown=e=>{
   const n=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].indexOf(e.key);
   if(n<0)return;
   e.preventDefault();chosen=id;bump(n);
  };
 }
 new MutationObserver(sync).observe(body,{attributeFilter:['class','data-phase']});
 window.addEventListener('resize',sync,{passive:true});window.addEventListener('orientationchange',sync,{passive:true});
 window.visualViewport?.addEventListener('resize',sync,{passive:true});
 window.visualViewport?.addEventListener('scroll',sync,{passive:true});
 if(window.ResizeObserver)new ResizeObserver(sync).observe(wrap);
 sync();
 return {isOpen:()=>dialog.open,open,sync};
}

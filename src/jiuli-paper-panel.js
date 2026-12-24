import {scrollStops} from './jiuli-paper.js';
const css=`
#jiuliPaper{box-sizing:border-box;width:min(800px,calc(100vw - 26px));max-height:calc(100dvh - 26px);overflow:auto;border:1px solid #c7ae7d;border-radius:20px;background:#f9f0dc;color:#233831;padding:clamp(12px,3vw,24px)}
#jiuliPaper::backdrop{background:#18261ed1;backdrop-filter:blur(3px)}
#jiuliPaper header,#jiuliPaper footer{position:static;inset:auto;width:auto;transform:none;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:7px;background:none;color:inherit;padding:0;text-shadow:none;box-shadow:none;pointer-events:auto;visibility:visible}
#jiuliPaper h2{font:700 clamp(16px,3vw,25px)/1.32 serif;margin:0}
#jiuliPaper p{font:13px/1.45 sans-serif;margin:7px 0;color:#52645a}
#jiuliPaper canvas{display:block;aspect-ratio:1.6;width:min(100%,89.6dvh);height:auto;margin:8px auto;background:#e9d8b4;border:1px solid #ad956b;border-radius:10px;box-sizing:border-box;touch-action:none;cursor:crosshair}
#jiuliPaper[data-kind="scroll"] canvas{cursor:ew-resize} #jiuliPaper canvas:focus-visible{outline:2px solid #88593d;outline-offset:2px}
#jiuliPaper button{min-height:44px;padding:5px 10px;border:1px solid #b9b292;border-radius:9px;color:#264336;background:#f2e8ca;font:650 13px/1.3 sans-serif;cursor:pointer;pointer-events:auto}
#jiuliPaper button[data-paper-close]{color:#fcf1d5;background:#314c3f}
#jiuliPaper .jiuliPaperTools,#jiuliPaper .jiuliScrollTools{align-items:center;display:flex;flex-wrap:wrap;gap:7px}
#jiuliPaper :is([hidden]){display:none!important}
#jiuliScrollProgress{width:100%;height:37px;accent-color:#50765b}
#jiuliPaper output{font:650 13px/1.3 sans-serif;color:#3d5848}
@media(max-width:526px){#jiuliPaper{padding:11px;width:calc(100vw - 18px)}#jiuliPaper canvas{width:min(100%,72dvh)}}
`;
const clamp=v=>Math.max(0,Math.min(1,v));
export function mountJiuliPaper(onClose){
 const style=document.createElement('style');style.textContent=css;document.head.append(style);
 const d=document.createElement('dialog');d.id='jiuliPaper';d.setAttribute('aria-labelledby','jiuliPaperTitle');
 d.innerHTML=`<header><h2 id="jiuliPaperTitle"></h2><button type="button" data-paper-close>放回展架</button></header>
 <p id="jiuliPaperHint"></p><canvas width="720" height="450" tabindex="0" aria-describedby="jiuliPaperHint"></canvas>
 <input id="jiuliScrollProgress" type="range" min="0" max="100" aria-label="画卷展开进度" hidden>
 <footer><div class="jiuliPaperTools"><button type="button" data-fill></button><button type="button" data-reset></button></div>
 <div class="jiuliScrollTools" hidden>${scrollStops.map((s,i)=>`<button type="button" data-stop="${i}">${s.text}</button>`).join('')}</div>
 <output aria-live="off"></output></footer>`;
 document.body.append(d);
 const $=q=>d.querySelector(q),view=$('canvas'),ctx=view.getContext('2d'),slider=$('#jiuliScrollProgress');
 let stage=null,down=null,pivot=[.5,.5],frame=0,showCursor=false;
 const pos=e=>{const r=view.getBoundingClientRect();return [clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height)];};
 const paint=()=>{
  frame=0;if(!stage||!d.open)return;
  const paper=stage.paper,{width:w,height:h}=view,v=paper.ratio(),n=Math.round(v*100);
  ctx.clearRect(0,0,w,h);ctx.fillStyle='#ecdbb8';ctx.fillRect(0,0,w,h);
  if(stage.image&&paper.kind==='rubbing')ctx.drawImage(stage.image,0,0,w,h);
  if(stage.image&&paper.kind==='scroll'){
   // The fabric is physically uncovered under the moving roller, never compressed.
   const edge=Math.max(6,w*v);
   ctx.save();ctx.beginPath();ctx.rect(0,0,edge,h);ctx.clip();ctx.drawImage(stage.image,0,0,w,h);ctx.restore();
   const shadow=ctx.createLinearGradient(edge-10,0,edge+8,0);
   shadow.addColorStop(0,'#70504422');shadow.addColorStop(.5,'#834c29');shadow.addColorStop(1,'#bd9561');
   ctx.fillStyle=shadow;ctx.fillRect(edge-10,0,18,h);
  }
  if(paper.kind==='rubbing'&&showCursor){
   ctx.strokeStyle='#af7240';ctx.lineWidth=2.2;ctx.beginPath();ctx.arc(pivot[0]*w,pivot[1]*h,w*.048,0,Math.PI*2);ctx.stroke();
  }
  slider.value=n;
  const at=scrollStops.filter(s=>v+.009>=s.value).at(-1);
  $('output').value=paper.kind==='rubbing'?`着墨 ${n}%`:`展开 ${n}%${at?' · '+at.text:''}`;
 };
 function queue(){if(!frame)frame=requestAnimationFrame(paint);}
 function drive(pt,prev=pt){if(!stage)return;
  const {paper}=stage;
  if(paper.kind==='rubbing')paper.brush(...prev,...pt);
  else paper.spread(pt[0]);
  pivot=pt;queue();
 }
 view.onpointerdown=e=>{
  if(!stage||down!==null||e.button>0)return;
  down=e.pointerId;view.setPointerCapture(down);view.focus({preventScroll:true});showCursor=true;drive(pos(e));
 };
 view.onpointermove=e=>{if(e.pointerId===down)drive(pos(e),pivot);};
 view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>{if(e.pointerId===down){down=null;showCursor=false;queue();}};
 view.onkeydown=e=>{
  if(!stage)return;
  const moves={ArrowLeft:[-.035,0],ArrowRight:[.035,0],ArrowUp:[0,-.056],ArrowDown:[0,.056]};
  if(e.key===' '||e.key==='Enter'){
   if(stage.paper.kind==='rubbing')drive(pivot);
   else stage.paper.spread(stage.paper.ratio()+.1);
  }else if(moves[e.key]){
   if(stage.paper.kind==='rubbing'){
    showCursor=true;pivot=pivot.map((q,i)=>clamp(q+moves[e.key][i]));
   }else stage.paper.spread(stage.paper.ratio()+moves[e.key][0]);
  }else return;
  e.stopPropagation();e.preventDefault();queue();
 };
 const close=()=>{if(d.open)d.close();};
 d.addEventListener('cancel',e=>{e.preventDefault();close();});
 d.addEventListener('close',()=>{stage=null;down=null;showCursor=false;onClose?.();});
 $('[data-paper-close]').onclick=close;
 $('[data-fill]').onclick=()=>{stage?.paper.fill();queue();};
 $('[data-reset]').onclick=()=>{stage?.paper.reset();queue();};
 slider.oninput=()=>{stage?.paper.spread(slider.valueAsNumber/100);queue();};
 for(const btn of d.querySelectorAll('[data-stop]'))btn.onclick=()=>{stage?.paper.spread(scrollStops[+btn.dataset.stop].value);queue();};
 return {isOpen:()=>d.open,close,open(data){
  if(!data?.paper||d.open)return false;
  stage=data;pivot=[.5,.5];showCursor=false;
  const kind=stage.paper.kind,brush=kind==='rubbing';d.dataset.kind=kind;
  $('#jiuliPaperTitle').textContent=brush?'九鲤飞瀑 · 拓印':'霞客湖行 · 展卷';
  $('#jiuliPaperHint').textContent=brush?'用手指或鼠标轻扫纸面，笔画会沿拓包显出来。键盘方向键移拓包，空格落墨。':'把卷轴向右拖，松手就停。也可用滑杆、方向键，或直接停在山、亭、瀑。';
  view.setAttribute('aria-label',brush?'拓印纸面':'可拖动的山水画卷');
  $('[data-fill]').textContent=brush?'整纸滚印':'完全展开';
  $('[data-reset]').textContent=brush?'换张白纸':'卷回开头';
  slider.hidden=brush;$('.jiuliScrollTools').hidden=brush;
  d.showModal();paint();view.focus({preventScroll:true});return true;
 },snapshot:()=>stage?{kind:stage.paper.kind,ratio:stage.paper.ratio(),open:d.open}:null};
}

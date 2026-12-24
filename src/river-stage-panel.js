const stylesheet=`
dialog#riverStagePanel{position:fixed;inset:auto max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) auto;margin:0;padding:16px;width:min(384px,calc(100vw - 24px));height:max-content;max-height:calc(86dvh - env(safe-area-inset-bottom));box-sizing:border-box;border:1px solid #d5d9c9;border-radius:20px;color:#213d37;background:#fff9ee;box-shadow:0 12px 55px #102f2f47;line-height:1.45;overflow:auto;touch-action:pan-y}
dialog#riverStagePanel::backdrop{background:#152a241a;backdrop-filter:none}
#riverStagePanel header{position:static;inset:auto;width:auto;height:auto;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;background:none;color:inherit;padding:0;margin:0;box-shadow:none}
#riverStagePanel h2{margin:0;font:700 19px/1.3 sans-serif;color:#213d37}
#riverStagePanel p{margin:3px 0 0;color:#52685d;font:13px/1.48 sans-serif}
#riverStagePanel .stageGroup{margin:12px 0;display:grid;gap:8px}
#riverStagePanel .stageRow{border:1px solid #d8ddce;border-radius:12px;padding:8px 10px 6px}
#riverStagePanel .stageTitle{font:650 13px/1.2 sans-serif;display:flex;justify-content:space-between;gap:2px;align-items:center}
#riverStagePanel output{font:650 13px/1.2 sans-serif;padding:4px 8px;background:#dceae0;border-radius:7px;min-width:6ch;text-align:center;color:#164b3c;font-variant-numeric:tabular-nums}
#riverStagePanel .stageRow:last-child output{background:#f4e3bf;color:#66451b}
#riverStagePanel input[type=range]{display:block;width:100%;margin:2px 0;height:32px;accent-color:#287565;touch-action:none}
#riverStagePanel .stageRow:last-child input[type=range]{accent-color:#98632d}
#riverStagePanel button{min-height:34px;padding:5px 9px;border-radius:10px;border:1px solid #bacbbb;background:#eef1e5;color:#204b40;font:650 12px/1.25 sans-serif;touch-action:manipulation;white-space:nowrap;cursor:pointer}
#riverStagePanel button[data-stage-close]{min-height:42px}
#riverStagePanel button:focus-visible,#riverStagePanel input:focus-visible{outline:2px solid #9c6033;outline-offset:3px}
#riverStagePanel .stageTools{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px}
#riverStagePanel .stagePresets{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
#riverStagePanel .stagePresets button{flex:1}
#riverStagePanel .stagePresets button[data-stage-reset]{background:#285b4c;border-color:#285b4c;color:#fff4dc}
#riverStagePanel .stageTools label{min-height:34px;display:inline-flex;align-items:center;gap:4px;color:#30584d;font:650 12px/1.15 sans-serif;cursor:pointer}
#riverStagePanel .stageTools input{width:17px;height:17px;accent-color:#287565}
#riverStagePanel .stageViews{display:flex;gap:5px}
@media (max-width:560px){
 dialog#riverStagePanel{inset:auto 10px max(10px,env(safe-area-inset-bottom)) 10px;width:calc(100vw - 20px);padding:11px 12px;border-radius:17px;max-height:57dvh}
 #riverStagePanel .stageGroup{gap:6px;margin:7px 0}
 #riverStagePanel .stageRow{padding:5px 9px 3px}
 #riverStagePanel h2{font-size:17px}
 #riverStagePanel .stagePresets{margin-top:5px}
}
`;

export function mountRiverStagePanel({onClose}={}){
 const css=document.createElement('style');css.textContent=stylesheet;document.head.append(css);
 const d=document.createElement('dialog');d.id='riverStagePanel';d.setAttribute('aria-labelledby','riverStageTitle');
 d.innerHTML=`
   <header><div><h2 id="riverStageTitle">木兰陂 · 河面水位</h2><p>相对默认河面，拖动滑杆观察河水升降。</p></div><button type="button" data-stage-close aria-label="关闭水位调节">关闭</button></header>
   <div class="stageGroup">
     <div class="stageRow"><label class="stageTitle" for="riverStageUpper">上游 · 堰前蓄水<output data-stage-read="upper" for="riverStageUpper"></output></label><input type="range" id="riverStageUpper" data-stage-input="upper" aria-label="上游河面水位"></div>
     <div class="stageRow"><label class="stageTitle" for="riverStageLower">下游 · 护坦尾水<output data-stage-read="lower" for="riverStageLower"></output></label><input type="range" id="riverStageLower" data-stage-input="lower" aria-label="下游河面水位"></div>
   </div>
   <div class="stageTools"><label><input type="checkbox" data-stage-lines> 显示水位线</label><div class="stageViews"><button type="button" data-stage-look="upper">望上游</button><button type="button" data-stage-look="lower">望下游</button></div></div>
   <div class="stagePresets"><button type="button" data-stage-preset="ebb">两侧降水</button><button type="button" data-stage-preset="backwater">抬高尾水</button><button type="button" data-stage-reset>恢复默认</button></div>
 `;
 document.body.append(d);
 const $=q=>d.querySelector(q);
 let stage,look;
 const fmt=n=>n===0?'默认 0 cm':n>0?`+${n} cm`:`−${-n} cm`;
 function sync(){
  if(!stage)return;
  const s=stage.snapshot();
  for(const key of ['upper','lower']){
   const {min,max}=stage.limits[key],value=s[key+'Offset'];
   const input=$(`[data-stage-input="${key}"]`);
   input.min=min;input.max=max;input.step=1;
   input.value=value;input.setAttribute('aria-valuetext',fmt(value));
   $(`[data-stage-read="${key}"]`).textContent=fmt(value);
  }
  $('[data-stage-lines]').checked=s.showLines;
 }
 for(const input of d.querySelectorAll('[data-stage-input]'))input.addEventListener('input',()=>{
  stage?.set(input.dataset.stageInput,input.valueAsNumber);sync();
 });
 for(const b of d.querySelectorAll('[data-stage-look]'))b.onclick=()=>look?.(b.dataset.stageLook);
 $('[data-stage-lines]').onchange=e=>stage?.showLines(e.target.checked);
 $('[data-stage-preset=ebb]').onclick=()=>{stage?.preset(-28,-33);sync();};
 $('[data-stage-preset=backwater]').onclick=()=>{stage?.set('lower',75);sync();};
 $('[data-stage-reset]').onclick=()=>{stage?.reset();sync();};
 $('[data-stage-close]').onclick=()=>d.close();
 d.addEventListener('cancel',e=>{e.preventDefault();d.close();});
 d.addEventListener('close',()=>{stage=look=null;onClose?.();});
 return {isOpen:()=>d.open,close(){if(d.open)d.close();},
  open(next,onLook){
   if(!next||d.open)return false;
   stage=next;look=onLook;sync();d.showModal();
   $('[data-stage-close]').focus({preventScroll:true});return true;
  }};
}

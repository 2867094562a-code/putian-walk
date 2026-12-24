import {showWork} from './scenes/xinghuaSamples.js';
import * as T from 'three';
import styles from './craft-workbench.css';

import {subject,figureSteps} from './craft-stock.js';
import {jadeMaterial} from './craft-jade-material.js';
import {motifs} from './craft-reliefs.js';
import {toolRig} from './craft-tools.js';
import {woodBench} from './craft-wood.js';

const KEY='putian-craft-workbench-v21';
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const details={
 jade:{tag:'莆田工艺 · 玉雕',title:'琢玉工坊',desc:'先选一块原石，调好切面。切开石皮后，粗磨收边，细磨出光，最后换刀刻纹。',name:'玉料',swatch:'#83a791',
   tools:[['cut','切石','调整切面再落锯'],['rough','粗磨','用砂轮收边'],['polish','细磨','磨过的地方才显光'],['engrave','刻纹','用刻刀留下阴线'],['orbit','转看玉料','查看两侧']],start:'cut',read:'轻点开料 · 双指旋转或缩放'},
 clay:{tag:'兴化手作 · 泥塑',title:'捏个泥人',desc:'先揉一团红泥，顺着衣身接出头、发髻和双袖。拖动指尖捏脸、压衣褶，或留在任一步自由塑形。',name:'陶泥',swatch:'#bf795d',
   tools:[['add','捏起','堆高泥面'],['scrape','压下','按出凹痕'],['smooth','抹平','抹匀手指印'],['orbit','转看泥坯','查看背面']],start:'add',read:'单指捏泥 · 双指转动或缩放'},
 wood:{tag:'兴化手作 · 木雕',title:'木雕工坊',desc:'挑一件莆田风物，从木坯逐刀去料。十四刀后成形，转一圈看看它的侧面、背面和镂空。',name:'木雕',swatch:'#bb8b57',
   tools:[['guide','落刀','点按木坯，逐刀去料'],['orbit','转看木料','拖动查看各个侧面']],start:'guide',read:'点按木坯落刀 · 双指转动或缩放'}
};
function processPanel(kind){
 let extra='';
 if(kind==='wood')extra='<label class="cw-choice">题材<select aria-label="选择木雕题材" class="cw-motif">'+motifs.map((s,i)=>'<option value="'+i+'">'+String(i+1).padStart(2,'0')+' · '+s+'</option>').join('')+'</select></label>';
 if(kind==='jade')extra='<div class="cw-align"><select aria-label="选择原石" class="cw-ore"><option value="0">青玉</option><option value="1">白玉</option></select><label>切面 <output></output><input aria-label="切面角度" class="cw-angle" type="range" min="-16" max="16" value="0"></label></div>';
 return extra+'<button type="button" class="cw-next" data-command="step"></button><progress class="cw-progress" max="14" aria-label="手作进度"></progress>';
}

function stash(kind,data,strokes,polish,flow){
 try{
   const codes=Int16Array.from(data,x=>Math.round(x*12000));
   const bytes=new Uint8Array(codes.buffer);
   let binary='';
   for(let j=0;j<bytes.length;j+=8192)binary+=String.fromCharCode(...bytes.subarray(j,j+8192));
   const payload=btoa(binary);
   const satin=polish?btoa(String.fromCharCode(...Uint8Array.from(polish,x=>Math.round(x*255)))):undefined;
   localStorage.setItem(KEY+'-'+kind,JSON.stringify({strokes,payload,satin,flow,v:1}));return true;
 }catch{return false}
}
function recall(kind,count){
 try{
   const item=JSON.parse(localStorage.getItem(KEY+'-'+kind)||'null');
   if(item?.v!==1||typeof item.payload!=='string'||item.payload.length>160000)return null;
   // V22 wood saved both guided stages and old surface relief stroke
   // offsets. Keep motif/step, but never apply the old plaque offsets here.
   const bytes=kind==='wood'?new Uint8Array(0):Uint8Array.from(atob(item.payload),c=>c.charCodeAt(0));
   if(bytes.length!==count*2)return null;
   const a=Float32Array.from(new Int16Array(bytes.buffer),x=>clamp(x/12000,-.37,.64));
   const satin=typeof item.satin==='string'&&item.satin.length<160000?Float32Array.from(atob(item.satin),c=>c.charCodeAt(0)/255):null;
   const f=item.flow,valid=(n,l,h)=>Number.isInteger(n)&&n>=l&&n<=h;
   if(!f||!valid(f.step,0,kind==='jade'?5:14)||!valid(f.motif,0,19)||!valid(f.angle,-16,16)||!valid(f.ore,0,1))return null;
   return {a,flow:f,satin:satin?.length===count?satin:null,strokes:kind==='wood'?f.step:Number.isSafeInteger(item.strokes)?clamp(item.strokes,0,999999):0};
 }catch{return null}
}
const info=kind=>details[kind];
const layout=(kind,id)=>{
 const def=info(kind);
 return `<form method="dialog" class="cw-window"><header class="cw-header"><div class="cw-title"><p>${def.tag}</p><h2 id="${id}-h">${def.title}</h2></div><button class="cw-close" value="close" type="button" aria-label="返回景区"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button></header>
   <div class="cw-content"><div class="cw-stage" data-kind="${kind}">
   <div class="cw-stage-caption"><span style="--swatch:${def.swatch}" aria-hidden="true"></span>${def.name} <i>实时 3D</i></div>
   <div class="cw-canvas" tabindex="0" role="application" aria-label="可编辑的三维手作台，方向键转动，回车在中心下笔" aria-describedby="${id}-gestures"></div>
   <div class="cw-turn" aria-label="转台"><button type="button" data-turn="-1" aria-label="向左转">↺</button><button type="button" data-turn="1" aria-label="向右转">↻</button></div>
   <p class="cw-gestures" id="${id}-gestures">${def.read}</p>
   </div><aside class="cw-controls"><p class="cw-intro">${def.desc}</p>
   ${processPanel(kind)}<fieldset class="cw-picker"><legend>选择手作工具</legend><div class="cw-tools">${def.tools.map(([k,t,d])=>`<button type="button" data-tool="${k}" aria-pressed="${k===def.start}">${t}<small>${d}</small></button>`).join('')}</div></fieldset>
   <div class="cw-sliders"><label><span>笔触范围 <output class="cw-size-val"></output></span><input aria-label="笔触范围" class="cw-size" type="range" min="14" max="60" value="33"></label><label><span>下手力度 <output class="cw-force-val"></output></span><input aria-label="下手力度" class="cw-force" type="range" min="10" max="100" value="64"></label></div>
   <div class="cw-footer"><button type="button" data-command="undo" disabled>撤销一笔</button><button type="button" data-command="redo" disabled>恢复一笔</button><button type="button" data-command="export">保存 PNG</button><button type="button" data-command="reset">重做空白</button></div>
   <div class="cw-status" role="status" aria-live="polite">作品会留存在本机浏览器。</div>
   </aside></div>
   <div class="cw-confirm" hidden><div><h3>重做空白坯？</h3><p>可以撤销这次重做，找回刚才的作品。</p><button type="button" data-command="cancel-reset">继续当前作品</button><button type="button" data-command="confirm-reset">重做空白</button></div></div>
   </form>`;
};

let nextId=0;
export function mountCraftWorkbench({onClose,profile=()=> 'auto',audioEnabled=()=>document.querySelector('#sound')?.dataset.audioState!=='muted'}={}){
 let active=null;
 const id='cw-'+(++nextId);
 let style;
 function close(){
   if(!active)return;
   const s=active;active=null;
   s.stop();s.dialog.close();s.dialog.remove();
   if(s.prior?.isConnected)s.prior.focus?.({preventScroll:true});
   onClose?.(s.kind);
 }
 function open(kind){
   if(!Object.prototype.hasOwnProperty.call(details,kind)||typeof document==='undefined')return false;
   if(active)return active.kind===kind;
   if(!style){style=document.createElement('style');style.textContent=styles;document.head.append(style)}
   const de=document.createElement('dialog');de.className='craft-workbench';de.setAttribute('aria-labelledby',id+'-h');de.dataset.kind=kind;de.innerHTML=layout(kind,id);
   const prior=document.activeElement;document.body.append(de);
   const cancel=e=>{e.preventDefault();e.stopPropagation();close()};
   de.addEventListener('cancel',cancel);
   de.querySelector('form').addEventListener('submit',e=>e.preventDefault());
   const cv=de.querySelector('.cw-canvas');
   let renderer;
   try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})}catch{
     cv.textContent='此浏览器未能开启三维，作品未改动。';
     active={kind,dialog:de,stop(){},prior};de.querySelector('.cw-close').addEventListener('click',close);de.showModal();return true;
   }
   const economy=(typeof profile==='function'?profile():profile)==='economy';
   renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,economy?1.35:1.75));
   renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.34;
   const canvas=renderer.domElement;canvas.setAttribute('aria-hidden','true');cv.append(canvas);
   const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.05,30);
   const lamp=new T.DirectionalLight(0xffe6c6,3.8);lamp.position.set(-2.2,3.7,2.1);scene.add(lamp);
   const rim=new T.DirectionalLight(0x9bcfc3,1.63);rim.position.set(1.05,1.88,-1.7);scene.add(rim);
   scene.add(new T.HemisphereLight(0xfff0d7,0x596068,1.72));
   const m=kind==='wood'?woodBench(economy||navigator.maxTouchPoints>0):subject(kind,economy),f=m.flow,rig=toolRig(scene,kind,f,audioEnabled);
   const optic=kind==='jade'?jadeMaterial():null;
   const shade=optic?.shade??new T.MeshStandardMaterial({vertexColors:true,roughness:kind==='wood'?.77:.71,metalness:0});
   const sculpt=new T.Mesh(m.geo,shade);scene.add(sculpt);
   let theta=-.12,phi=.115,distance=4.21,spin=0,exporting=false;
   const jade=kind==='jade',wood=kind==='wood',clay=kind==='clay';
   const next=de.querySelector('.cw-next'),progress=de.querySelector('.cw-progress'),choice=de.querySelector('select'),angle=de.querySelector('.cw-angle'),caption=de.querySelector('.cw-stage-caption'),hint=de.querySelector('.cw-gestures');
   const guide=new T.Mesh(new T.TorusGeometry(.071,.012,8,32),new T.MeshBasicMaterial({color:0xffd476}));
   scene.add(guide);
   const clockEdit=de.querySelector('.cw-status'), rs=de.querySelector('.cw-size'),rf=de.querySelector('.cw-force');
   const undoButton=de.querySelector('[data-command="undo"]'),redoButton=de.querySelector('[data-command="redo"]'),reset=de.querySelector('.cw-confirm'), btnReset=de.querySelector('[data-command="reset"]');
   let strokes=0,action=info(kind).start,saved=true,stopped=false,pointer=null,multi=null,dirty=true,frame=0;
   const undo=[],redo=[],touches=new Map();
   const snapshot=()=>({a:m.deltas.slice(),p:m.polish?.slice(),strokes,flow:{...f}});
   const restore=p=>{Object.assign(f,p.flow);spin=0;m.deltas.set(p.a);if(m.polish&&p.p)m.polish.set(p.p);strokes=p.strokes;dirty=true;queue()};
   const save=()=>{saved=stash(kind,m.deltas,strokes,m.polish,f);};
   const loaded=recall(kind,m.deltas.length);
   if(loaded){Object.assign(f,loaded.flow);m.deltas.set(loaded.a);if(m.polish&&loaded.satin)m.polish.set(loaded.satin);strokes=loaded.strokes}
   function syncFlow(){
     const n=f.step,ready=jade?(n===0?'cut':n<4?'rough':n===4?'polish':'engrave'):wood?(n===14?'orbit':'guide'):'add';
     de.dataset.step=String(n);progress.max=jade?5:14;progress.value=n;
     if(choice)choice.value=String(wood?f.motif:f.ore);
     if(angle){angle.value=String(f.angle);angle.parentElement.querySelector('output').textContent=f.angle+'°';angle.closest('.cw-align').hidden=n!==0}
     if(wood){
       next.textContent=n<14?'落一刀　'+n+' / 14':'已成形 · 转看成品';
       m.guidePoint(guide.position);
     }else if(jade){
       next.textContent=['沿切面开料','开始粗磨 · 1 / 3','继续收边 · 2 / 3','磨圆边缘 · 3 / 3','在玉面拖动砂轮细磨','转看玉面'][n];
       next.hidden=n===4;
     }else next.textContent=n===14?'转看泥人':'压接下一步 · '+figureSteps[n+1]+'　'+n+' / 14';
     caption.childNodes[1].textContent=wood?motifs[f.motif]:jade?(f.ore?'白玉':'青玉')+' · '+['原石','切面','粗磨','收边','细磨','刻纹'][n]:figureSteps[n];
     for(const b of de.querySelectorAll('[data-tool]')){
       const t=b.dataset.tool;
       b.disabled=wood?t==='guide'&&n===14:jade&&t!=='orbit'&&t!==ready&&!(t==='polish'&&n===5);
     }
     if(de.querySelector('[data-tool="'+action+'"]').disabled)setTool(ready);
     setTool(action);
   }
   const status=(msg,keep=true)=>{
     syncFlow();
     const n=strokes?'共 '+strokes+' 笔':'空白坯';
     if(keep)clockEdit.textContent=n+(msg?' · '+msg:' · '+(saved?'已保存在此浏览器':'暂未保存，建议不要关闭页面'));
     de.dataset.strokes=String(strokes);
     undoButton.disabled=!undo.length;redoButton.disabled=!redo.length;
   };
   const adjust=()=>{de.querySelector('.cw-size-val').value=rs.value+'%';de.querySelector('.cw-force-val').value=rf.value+'%'};
   adjust();rs.addEventListener('input',adjust);rf.addEventListener('input',adjust);
   m.redraw();optic?.update(f);
   function pose(){
    const h=Math.cos(phi)*distance;camera.position.set(h*Math.sin(theta),Math.sin(phi)*distance,h*Math.cos(theta));
    camera.lookAt(0,kind==='wood'?0:.07,0);camera.updateMatrixWorld();
   }
   function paint(){
     frame=0;if(stopped)return;
     if(dirty){m.redraw();optic?.update(f);dirty=false}
     if(spin>0&&!exporting){const d=Math.min(.034,spin);theta-=d;spin-=d}
     guide.visible=!exporting&&wood&&f.step<14&&action==='guide';
     const moving=rig.tick(exporting,action);
     pose();renderer.render(scene,camera);
     if((moving||spin>0)&&!exporting)queue();
   }
   const queue=()=>{if(!frame&&!stopped)frame=requestAnimationFrame(paint)};
   function resize(){
    const box=cv.getBoundingClientRect();if(!(box.width>0&&box.height>0))return;
    camera.aspect=box.width/box.height;
    // Keep the entire workpiece visible on narrow phones.
    camera.fov=box.width/box.height<.8?47:42;camera.updateProjectionMatrix();renderer.setSize(box.width,box.height,false);queue();
   }
   const ro=new ResizeObserver(resize);ro.observe(cv);
   const mouse=new T.Vector2(),ray=new T.Raycaster(),brushRay=new T.Vector3();
   function step(){
     spin=0;
     if(f.step===(jade?5:14)){
       spin=2*Math.PI;queue();return;
     }
     if(jade&&f.step===4){setTool('polish');return}
     const prev=snapshot();
     if(wood)rig.cue('knife',guide.position);
     if(jade)rig.cue(f.step===0?'saw':'wheel',new T.Vector3((f.step-2)*.35,.05,.33));
     f.step++;dirty=true;commit(prev);
     if(wood&&f.step===14&&!matchMedia('(prefers-reduced-motion: reduce)').matches)spin=2*Math.PI;
     queue();
   }
   function sample(x,y){
     const box=cv.getBoundingClientRect();
     if(!box.width||!box.height)return false;
     mouse.set((x-box.left)/box.width*2-1,-((y-box.top)/box.height*2-1));
     pose();ray.setFromCamera(mouse,camera);
     const hit=ray.intersectObject(sculpt,false)[0];
     if(!hit)return false;
     brushRay.copy(hit.point);
     if(['guide','cut','rough'].includes(action)){
       if(pointer?.changed||f.step>=(wood?14:4))return false;
       if(wood)rig.cue('knife',hit.point);
       else rig.cue(action==='cut'?'saw':'wheel',hit.point);
       f.step++;dirty=true;queue();return true;
     }
     const changed=m.brush(brushRay,action,Number(rs.value)*.012,Number(rf.value)/100);
     if(changed){
       if(action==='polish')f.step=5;
       rig.cue(action==='polish'?'wheel':'knife',hit.point);
       dirty=true;queue()
     }return changed;
   }
   function commit(snapshot){
     if(undo.length===24)undo.shift();
     undo.push(snapshot);redo.length=0;strokes++;
     save();status();
   }
   function fingers(){
     if(touches.size<2)return null;
     const [a,b]=Array.from(touches.values());
     return {x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,d:Math.max(14,Math.hypot(a.x-b.x,a.y-b.y))};
   }
   function begin(e){
     if(reset.hidden===false||(![0,2].includes(e.button)))return;
     spin=0;e.preventDefault();cv.focus({preventScroll:true});
     const touch=e.pointerType==='touch';
     if(touch){
       touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
       try{cv.setPointerCapture(e.pointerId)}catch{}
       const pair=fingers();
       if(pair){
         // Starting a two-finger camera gesture must not leave a stray brush dot.
         if(pointer?.changed&&pointer.snapshot)restore(pointer.snapshot);
         pointer=null;multi=pair;return;
       }
       if(multi)return;
     }
     if(pointer)return;
     const rotate=action==='orbit'||e.button===2||e.altKey;
     pointer={id:e.pointerId,x:e.clientX,y:e.clientY,rotate,touch,moved:false,changed:false,snapshot:rotate?null:snapshot()};
     if(!touch)try{cv.setPointerCapture(e.pointerId)}catch{}
     if(!rotate&&!touch)pointer.changed=sample(e.clientX,e.clientY);
   }
   function move(e){
     if(touches.has(e.pointerId)){
       touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
       if(multi){
         const pair=fingers();if(pair){theta-=(pair.x-multi.x)*.010;phi=clamp(phi+(pair.y-multi.y)*.010,-1.19,1.45);distance=clamp(distance*multi.d/pair.d,2.66,6.12);multi=pair;queue()}
         return;
       }
     }
     const p=pointer;if(!p||e.pointerId!==p.id)return;
     e.preventDefault();
     const dx=e.clientX-p.x,dy=e.clientY-p.y;
     if(p.rotate){theta-=dx*.009;phi=clamp(phi+dy*.008,-1.19,1.45);queue()}
     else if(Math.abs(dx)+Math.abs(dy)>.6){
       p.moved=true;
       const steps=clamp(Math.ceil(Math.hypot(dx,dy)/14),1,economy?4:6);
       for(let s=1;s<=steps;s++)p.changed=sample(p.x+dx*s/steps,p.y+dy*s/steps)||p.changed;
     }
     p.x=e.clientX;p.y=e.clientY;
   }
   function end(e){
     if(e?.pointerType==='touch'){
       touches.delete(e.pointerId);
       if(multi){if(!touches.size)multi=null;return}
     }
     const p=pointer;if(!p||(e&&p.id!==e.pointerId))return;
     pointer=null;
     if(p.touch&&!p.rotate&&!p.moved&&e?.type==='pointerup')p.changed=sample(p.x,p.y)||p.changed;
     if(e?.type==='pointercancel'&&p.changed){restore(p.snapshot);status('已取消这一笔');return}
     if(p.changed){
       commit(p.snapshot);
       if(wood&&p.snapshot.flow.step===13&&f.step===14&&!matchMedia('(prefers-reduced-motion: reduce)').matches){spin=2*Math.PI;queue()}
     }
   }
   cv.addEventListener('pointerdown',begin);cv.addEventListener('pointermove',move);
   for(const e of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(e,end);
   cv.addEventListener('contextmenu',e=>e.preventDefault());
   cv.addEventListener('wheel',e=>{e.preventDefault();distance=clamp(distance+Math.sign(e.deltaY)*.18,2.66,6.12);queue()},{passive:false});
   function setTool(k){
     action=k;
     hint.textContent=k==='orbit'?'拖动转台 · 双指缩放':k==='polish'?'在玉面拖动砂轮，磨亮后可换刀':k==='engrave'?'拖动刻纹 · 双指旋转或缩放':info(kind).read;
     guide.visible=wood&&k==='guide'&&f.step<14;
     de.querySelector('.cw-sliders').hidden=['orbit','guide','rough','cut'].includes(k);
     queue();
     for(const b of de.querySelectorAll('[data-tool]'))b.setAttribute('aria-pressed',String(b.dataset.tool===k));
     cv.classList.toggle('cw-orbit',k==='orbit');
   }
   function rewind(){
     const p=undo.pop();if(!p)return;
     redo.push(snapshot());restore(p);save();status('已撤回上一笔');
   }
   function forward(){
     const p=redo.pop();if(!p)return;
     undo.push(snapshot());restore(p);save();status('已恢复这一笔');
   }
   function exportPng(){
     try{
       if(frame)cancelAnimationFrame(frame);
       exporting=true;paint();exporting=false;queue(); // No persistent WebGL backbuffer. Read the canvas in the same render turn.
       const out=document.createElement('canvas');out.width=canvas.width;out.height=canvas.height;
       const cx=out.getContext('2d',{alpha:false});
       const mat=cx.createRadialGradient(out.width*.44,out.height*.42,0,out.width*.48,out.height*.44,out.width*.69);
       mat.addColorStop(0,kind==='jade'?'#52695e':'#625c4d');mat.addColorStop(1,'#25392e');
       cx.fillStyle=mat;cx.fillRect(0,0,out.width,out.height);cx.drawImage(canvas,0,0);
       const link=document.createElement('a');link.download=(wood?motifs[f.motif]:info(kind).name)+'-手作.png';link.href=out.toDataURL('image/png');link.click();
       status('已导出当前视角 PNG');
     }catch{exporting=false;queue();status('无法导出 PNG，作品仍保留')}
   }
   cv.addEventListener('keydown',e=>{
    if(reset.hidden===false)return;
    const dir={ArrowLeft:[.29,0],ArrowRight:[-.29,0],ArrowUp:[0,.16],ArrowDown:[0,-.16]}[e.key];
    if(dir){spin=0;e.preventDefault();e.stopPropagation();theta+=dir[0];phi=clamp(phi+dir[1],-1.19,1.45);queue()}
    if(e.key==='Enter'&&action!=='orbit'){
      e.preventDefault();e.stopPropagation();
      const p=cv.getBoundingClientRect(),last=snapshot();
      if(sample(p.left+p.width*.5,p.top+p.height*.5))commit(last);
    }
   });
   de.addEventListener('keydown',e=>{
     if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(!reset.hidden){reset.hidden=true;btnReset.focus()}else close()}
     if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){e.preventDefault();e.stopPropagation();if(e.shiftKey||e.key.toLowerCase()==='y')forward();else rewind()}
   });
   function pressButton(b){
      if(!b||b.disabled)return;
      if(b.matches('.cw-close')){close();return;}
      if(b.dataset.tool){end();spin=0;setTool(b.dataset.tool)}
      if(b.dataset.turn){spin=0;theta-=Number(b.dataset.turn)*.47;queue()}
      switch(b.dataset.command){
       case 'step':end();step();break;
       case 'undo':rewind();break;
       case 'redo':forward();break;
       case 'export':exportPng();break;
       case 'reset':end();reset.hidden=false;reset.querySelector('[data-command="cancel-reset"]').focus();break;
       case 'cancel-reset':reset.hidden=true;btnReset.focus();break;
       case 'confirm-reset':
          if(undo.length===24)undo.shift();
          undo.push(snapshot());redo.length=0;m.deltas.fill(0);m.polish?.fill(0);strokes=0;f.step=0;spin=0;setTool(info(kind).start);
          save();reset.hidden=true;btnReset.focus();dirty=true;queue();status('已换上空白坯');break;
      }
   }
   if(angle)angle.addEventListener('input',()=>{
      if(f.step)return;
      f.angle=Number(angle.value);angle.parentElement.querySelector('output').textContent=f.angle+'°';
      dirty=true;queue();
   });
   if(choice)choice.addEventListener('change',()=>{
      if(jade){if(!f.step)f.ore=Number(choice.value)}
      else{
       const prev=snapshot();if(undo.length===24)undo.shift();undo.push(prev);redo.length=0;
       f.motif=Number(choice.value);f.step=0;strokes=0;m.deltas.fill(0);spin=0;theta=-.12;setTool('guide');
      }
      dirty=true;save();status('已选好材料');queue();
   });
   // Some touch browsers omit the compatibility click after a drawing gesture.
   // Dispatch on the verified touch release, but not on a swipe/scroll or twice.
   let controlPress=null,tapButton=null,tapTime=-Infinity;
   de.addEventListener('pointerdown',e=>{
      const b=e.target.closest('button');
      if(e.pointerType!=='mouse'&&e.isPrimary&&b&&!b.disabled)controlPress={b,id:e.pointerId,x:e.clientX,y:e.clientY};
   });
   de.addEventListener('pointercancel',e=>{if(e.pointerId===controlPress?.id)controlPress=null});
   de.addEventListener('pointerup',e=>{
      const p=controlPress;
      if(!p||p.id!==e.pointerId)return;
      controlPress=null;
      if(p.b!==e.target.closest('button')||Math.hypot(e.clientX-p.x,e.clientY-p.y)>13)return;
      tapButton=p.b;tapTime=performance.now();
      e.preventDefault();pressButton(p.b);
   });
   de.addEventListener('click',e=>{
      const b=e.target.closest('button');
      if(e.detail&&b===tapButton&&performance.now()-tapTime<650){
       tapButton=null;e.preventDefault();return;
      }
      pressButton(b);
   });
   active={kind,dialog:de,prior,stop(){
      end();if(dirty)m.redraw();showWork(kind,m.geo);stopped=true;if(frame)cancelAnimationFrame(frame);ro.disconnect();touches.clear();guide.geometry.dispose();guide.material.dispose();rig.dispose();m.geo.dispose();shade.dispose();renderer.dispose();renderer.forceContextLoss();
   }};
   if(clay)btnReset.textContent='另捏一件';
   status(loaded&&strokes?'继续上次作品':'作品会保存在本机');
   setTool(action);de.showModal();resize();de.querySelector('.cw-close').focus({preventScroll:true});
   return true;
 }
 return {open,close,isOpen:()=>!!active};
}

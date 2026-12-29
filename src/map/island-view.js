import * as T from 'three';
import {dispose,kit} from '../kit.js';
import {coastalWater} from '../coastal-water.js';
import {createIsland,islandSites} from './island-model.js';
import {islandCredits} from './island-credits.js';
import css from './island-view.css';

const overview={id:'all',name:'湄洲岛',region:'海岛全景',story:'从北岸的祖庙到南端的岩岬，拖动海岛，沿岸看五处风景。',arrival:'sand',action:'去莲池澳玩沙'};
const {clamp,lerp}=T.MathUtils;
const homeYaw=.25,homeTilt=1.03;
function water(){
 const time={value:0};
 const geo=new T.PlaneGeometry(1400,1400);geo.rotateX(-Math.PI/2);
 const sea=new T.Mesh(geo,new T.ShaderMaterial({uniforms:{time},
  vertexShader:`varying vec2 p;
    void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:coastalWater+`varying vec2 p;
    uniform float time;
    void main(){
     vec2 a=p+time*vec2(.35,.47);
     float t=.44*sin(.15*a.x-.37*a.y)+.16*sin(.32*a.x+.073*a.y);
     vec3 ripple=coastRipples(p*1.57,time*.59,17.);
     float channel=coastNoise(a*vec2(.13,.31)+.17*ripple.x);
     float sun=smoothstep(.52,.91,channel+.15*t)*smoothstep(.32,.86,coastNoise(p*.064+time*.018));
     float spark=ripple.y*(.019+.278*sun);
     float v=1.-smoothstep(8.,99.,length(p*vec2(1.04,.66))+t*3.4);
     vec3 water=mix(vec3(.009,.093,.137),vec3(.025,.365,.419),v*.88+t*.12+.035*ripple.x+.105*(channel-.54));
     water=mix(water,vec3(.76,.945,.87),spark);
     gl_FragColor=vec4(water,1.);
     #include <colorspace_fragment>
    }`}));
 return {sea,time};
}
function sailboats(root){
 const {b,cone,r,bake}=kit(root,{tints:true});
 for(const [x,z,a] of [[-24,-24,.2],[-9,-40,.03],[-20,8,.7],[39,-24,.1],[27,11,.47],[12,33,.7],[-24,29,-.5],[1,47,-.1]]){
  b(0x804629,x,.19,z,.62,.35,1.68,0,a);b(0xf9e5b7,x,.41,z,.67,.112,1.61,0,a);
  r(0x4a3d2c,x,1.12,z,.063,1.78,.063);cone(0xffefd5,x+.21,1.23,z,.31,1.39,.73,0,a);
  cone(0xc95d39,x-.14,1.09,z-.29,.21,1.07,.46,0,a);
 }
 bake();
}
const tap=(cmd,txt,extra='')=>'<button type="button" data-island="'+cmd+'" '+extra+'>'+txt+'</button>';

export function islandViewer({renderer,low,reduced,prepare,travel,after}){
 const sheet=document.createElement('style');sheet.textContent=css;document.head.append(sheet);
 const dialog=document.createElement('dialog');
 dialog.id='islandTour';dialog.setAttribute('aria-label','湄洲岛全景');
 dialog.innerHTML=`
 <div class="ivMap" tabindex="0" aria-label="拖动旋转，双指或滚轮缩放，也可用方向键">
  <svg class="ivLines" aria-hidden="true"></svg>
 </div>
 <div class="ivTop">${tap('back','←　返回漫游')}<span>莆田　 /　湄洲岛</span></div>
 <div class="ivTools">${tap('minus','−','aria-label="缩小"')}${tap('reset','全岛')}${tap('plus','＋','aria-label="放大"')}</div>
 <div class="ivCompass" aria-hidden="true"><span>北</span><i></i></div>
 <section class="ivCard">
  <div class="ivIndex"><span></span>${tap('credits','地形来源','aria-haspopup="dialog"')}</div>
  <h2></h2><p aria-live="polite"></p>
  <nav aria-label="全岛景点"></nav>
  <div class="ivFoot">${tap('travel','去莲池澳玩沙')}${tap('seaward','从海上看','hidden')}${tap('overview','看全岛')}</div>
 </section>
 <dialog class="ivSource" aria-label="全岛地形来源">
  <h3>湄洲岛地形</h3>
  <p>依据地表覆盖与数字高程数据提取岸线，简化网格并放大相对高度。街巷、建筑和植被为景观示意，地名标示大致区域。步行场景压缩了距离。</p>
  ${islandCredits.map(([name,title,url])=>'<p><a href="'+url+'" target="_blank" rel="noopener noreferrer">'+name+' ↗</a><br>'+title+'</p>').join('')}
  <p><a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0 许可 ↗</a></p>
  ${tap('dismiss','回到全景')}
 </dialog>`;
 document.body.append(dialog);
 const $=q=>dialog.querySelector(q),map=$('.ivMap'),panel=$('.ivCard'),info=$('.ivSource'),controls=$('.ivTools');
 const spots=islandSites.map((site,i)=>{
  const pin=document.createElement('button');pin.className='ivPin';pin.dataset.island=site.id;pin.type='button';pin.textContent=site.name;map.append(pin);
  const line=document.createElementNS('http://www.w3.org/2000/svg','polyline');$('.ivLines').append(line);
  const dot=document.createElement('span');dot.className='ivDot';map.append(dot);
  const tab=document.createElement('button');tab.type='button';tab.dataset.island=site.id;tab.textContent=site.name;
  $('nav').append(tab);
  return {pin,tab,line,dot,site};
 });
 let scene=null,camera=null,relief=null,ocean=null,selected=overview,clock=0;
 let yaw=homeYaw,tilt=homeTilt,zoom=1,toZoom=1,focus=new T.Vector3(),centre=focus.clone();
 let coastal=false,pose=null;
 const seaward=$('[data-island=seaward]');
 function face(direction,angle){
  // Take the shortest arc even if the visitor has dragged through a full turn.
  const a=direction-yaw;
  pose=[yaw+Math.atan2(Math.sin(a),Math.cos(a)),angle];
 }
 const drag=new Map(),pivot=new T.Vector3(),camPos=new T.Vector3(),proj=new T.Vector3();
 const positionOf=p=>relief?.monuments.find(m=>m.id===p.id);
 function select(p){
  if(coastal)face(homeYaw,homeTilt);
  selected=p;coastal=false;
  seaward.hidden=!!p.arrival;
  seaward.textContent='从海上看';
  seaward.setAttribute('aria-pressed','false');
  const here=positionOf(p);
  if(here)centre.set(here.x*.915,here.y*.81,here.z*.915);
  else centre.set(0,1,0);
  toZoom=here?2.20:1;
  $('.ivIndex span').textContent='湄洲岛　·　'+p.region;
  $('h2').textContent=p.name;$('.ivCard p').textContent=p.story;
  const go=$('[data-island=travel]');go.hidden=!p.arrival;go.textContent=p.action||'';
  $('[data-island=overview]').hidden=!here;
  for(const f of spots){
   const state=String(p.id===f.site.id);
   f.pin.setAttribute('aria-pressed',state);f.tab.setAttribute('aria-pressed',state);
  }
 }
 function reset(){coastal=false;pose=null;yaw=innerWidth<450?.055:homeYaw;tilt=homeTilt;select(overview)}
 function open(){
  if(dialog.open)return;
  prepare();scene=new T.Scene();scene.background=new T.Color(0x1b646e);
  camera=new T.OrthographicCamera(-80,80,65,-65,.1,720);
  const sun=new T.DirectionalLight(0xffefd0,2.18);sun.position.set(-27,52,32);
  scene.add(new T.HemisphereLight(0xfff4e5,0xb4d3d4,1.88),sun);
  relief=createIsland({low});ocean=water();scene.add(ocean.sea,relief.group);sailboats(scene);
  clock=0;reset();focus.copy(centre);zoom=1;
  document.body.classList.add('island-tour');dialog.showModal();
  map.focus({preventScroll:true});frame(0);
 }
 function exit(){
  if(!scene)return;
  drag.clear();if(info.open)info.close();dialog.close();
  document.body.classList.remove('island-tour');
  dispose(scene);camera=scene=relief=ocean=null;
  after();
 }
 function adjust(factor){toZoom=clamp(toZoom*factor,.68,3.8)}
 function orbit(dx,dy){
  pose=null;
  yaw-=dx*.0064;tilt=clamp(tilt+dy*.0048,.32,1.49);
 }
 dialog.onclick=e=>{
  const cmd=e.target.closest('button')?.dataset.island;
  if(!cmd)return;
  if(cmd==='back'){exit();return}
  if(cmd==='dismiss'){info.close();return}
  if(cmd==='credits'){info.showModal();return}
  if(cmd==='travel'){
   if(travel(selected.arrival))exit();
   else $('.ivCard p').textContent='请先回到步道再出发。';
   return;
  }
  if(cmd==='reset'||cmd==='overview'){reset();return}
  if(cmd==='seaward'&&!selected.arrival){
   if(coastal){select(selected);return}
   const q=positionOf(selected),west=selected.id==='gold';
   face(west?-1.26:-.29,west?.48:.435);
   centre.set(q.x+(west?1.3:.5),.61,q.z-(west?.36:1.61));
   toZoom=3.67;coastal=true;
   seaward.textContent='回到俯视';seaward.setAttribute('aria-pressed','true');
   return;
  }
  if(cmd==='minus'||cmd==='plus'){adjust(cmd==='plus'?1.3:1/1.3);return}
  const site=islandSites.find(s=>s.id===cmd);
  if(site)select(site);
 };
 dialog.oncancel=e=>{e.preventDefault();exit()};
 info.oncancel=e=>{e.preventDefault();e.stopPropagation();info.close()};
 dialog.onkeydown=e=>{
  if(info.open)return;
  const dx=Number(e.key==='ArrowLeft')-Number(e.key==='ArrowRight'),dy=Number(e.key==='ArrowUp')-Number(e.key==='ArrowDown');
  if(dx||dy){orbit(dx*22,dy*17);e.preventDefault()}
  if(e.key==='Home')reset();
 };
 map.addEventListener('wheel',e=>{e.preventDefault();adjust(Math.exp(-clamp(e.deltaY,-180,180)*.002))},{passive:false});
 map.onpointerdown=e=>{
  if(e.target.closest('button')||e.button!==0)return;
  map.setPointerCapture(e.pointerId);drag.set(e.pointerId,[e.clientX,e.clientY]);
 };
 map.onpointermove=e=>{
  if(!drag.has(e.pointerId))return;
  const [x,y]=drag.get(e.pointerId);
  if(drag.size===1)orbit(e.clientX-x,e.clientY-y);
  if(drag.size===2){
   const [u,v]=[...drag.entries()].find(([id])=>id!==e.pointerId)[1];
   adjust(Math.hypot(u-e.clientX,v-e.clientY)/Math.max(1,Math.hypot(u-x,v-y)));
  }
  drag.set(e.pointerId,[e.clientX,e.clientY]);
 };
 map.onlostpointercapture=map.onpointerup=map.onpointercancel=e=>drag.delete(e.pointerId);
 function frame(dt){
  if(!dialog.open||!scene)return;
  const alpha=reduced?1:1-Math.exp(-dt*7.5);
  clock+=reduced?0:dt;ocean.time.value=clock;zoom=lerp(zoom,toZoom,alpha);focus.lerp(centre,alpha);
  if(pose){
   yaw=lerp(yaw,pose[0],alpha);tilt=lerp(tilt,pose[1],alpha);
   if(Math.abs(yaw-pose[0])+Math.abs(tilt-pose[1])<.0005)pose=null;
  }
  const w=innerWidth,h=innerHeight,box=panel.getBoundingClientRect(),stack=box.left<w*.22;
  const right=stack?w:box.left-6,top=stack?58:Math.min(70,h*.148),bottom=stack?box.top-8:h-8;
  const wide=right-8,high=bottom-top,scale=Math.min(wide/86,high/82)*zoom;
  const pw=w/scale,ph=h/scale;
  camera.left=-pw*.5;camera.right=pw*.5;camera.top=ph*.5;camera.bottom=-ph*.5;
  const cs=Math.cos(yaw),sn=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt);
  const fx=(w-right)*.5/scale,fy=((bottom+top-h)*.5)/scale;
  pivot.copy(focus);pivot.x+=fx*cs-fy*sn*st;pivot.y+=fy*ct;pivot.z-=fx*sn+fy*cs*st;
  camPos.set(sn*ct,st,cs*ct).multiplyScalar(183).add(pivot);
  camera.position.copy(camPos);camera.lookAt(pivot);
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  $('.ivCompass').style.transform='rotate('+yaw+'rad)';
  const boxes=[];
  const blocked=controls.getBoundingClientRect();
  boxes.push([blocked.left-4,blocked.top-4,blocked.right+4,blocked.bottom+4]);
  for(const f of spots){
   const o=positionOf(f.site);
   proj.set(o.x,o.y+.62,o.z).project(camera);
   const x=w*(.5+proj.x*.5),y=h*(.5-.5*proj.y);
   const hidden=x<2||y<top-13||x>right-2||y>bottom;
   f.pin.hidden=hidden;f.dot.hidden=hidden;f.line.style.display=hidden?'none':'';
   if(hidden)continue;
   const pw=f.pin.offsetWidth,ph=f.pin.offsetHeight;
   const side=f.site.id==='pier'||f.site.id==='gold'?-1:1;
   let bx,by,rect;
   choose:for(const d of [side,-side])for(const shift of [0,-1,1,-2,2,-3,3]){
    bx=clamp(x+d*(stack?22:33)-(d<0?pw:0),6,right-pw-7);
    by=clamp(y-ph*.5+shift*(ph+5),top,bottom-ph);
    rect=[bx-3,by-3,bx+pw+3,by+ph+3];
    if(!boxes.some(([l,t,r,b])=>rect[2]>l&&rect[0]<r&&rect[3]>t&&rect[1]<b)&&!(x>=bx-7&&x<=bx+pw+7&&y>=by-9&&y<=by+ph+9))break choose;
   }
   boxes.push(rect);
   f.pin.style.transform='translate('+bx+'px,'+by+'px)';
   f.dot.style.transform='translate('+(x-4)+'px,'+(y-4)+'px)';
   const edge=bx>x?bx:bx+pw;
   f.line.setAttribute('points',x+','+y+' '+((edge+x)*.5)+','+(by+ph*.5)+' '+edge+','+(by+ph*.5));
  }
  renderer.render(scene,camera);
 }
 return {open,frame,isOpen:()=>dialog.open};
}

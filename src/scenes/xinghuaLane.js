import * as T from 'three';
import {makerSpecs} from './xinghuaMakers.js';
import {streetSpecs} from './xinghuaSounds.js';
import {liveSpecs} from './xinghuaLive.js';
import styles from './xinghuaLane.css';
import {drawFrame} from './xinghuaLintel.js';
import {synthesizeWorkbench} from '../music-workbench.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const remember=(key,data)=>{try{sessionStorage.setItem('pt.lane.1.'+key,JSON.stringify(data))}catch{}};
function load(key,defaults,valid){
 try{const a=JSON.parse(sessionStorage.getItem('pt.lane.1.'+key));if(a&&valid(a))return a}catch{}
 return defaults;
}
const row=s=>'<div class="xhRow">'+s+'</div>';
const btn=(id,title,main=false)=>'<button data-'+id+(main?' class="strong"':'')+'>'+title+'</button>';
const slider=(id,text,lo,hi,val)=>'<label>'+text+'<input data-'+id+' type="range" min="'+lo+'" max="'+hi+'" value="'+val+'"></label>';
function drag(el,start,move,end){
 let active=null;
 el.onpointerdown=e=>{
  if(active!==null||e.button!==0)return;
  e.preventDefault();active=e.pointerId;el.setPointerCapture(active);start(e);
 };
 el.onpointermove=e=>{if(active===e.pointerId)move(e)};
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
  if(active===e.pointerId){active=null;end?.(e)}
 };
}
export function mountLane({onClose,leaveSeat,seatActivity,muted,low}){
 const style=document.createElement('style');style.textContent=styles;document.head.append(style);
 const seat=document.createElement('button');seat.hidden=true;seat.id='xhSeat';seat.onclick=seatActivity;
 document.querySelector('#encounter').prepend(seat);
 const dlg=document.createElement('dialog');dlg.id='xhLane';dlg.setAttribute('aria-labelledby','xhHeading');document.body.append(dlg);
 let destroy,live=null,viewer=null;
 function close(){
  if(!dlg.open)return;
  try{destroy?.()}finally{destroy=null;live=viewer=null;dlg.close();dlg.classList.remove('xhLive');dlg.replaceChildren();onClose()}
 }
 dlg.oncancel=e=>{e.preventDefault();close()};
 function open(id,sitting=false,item){
  const specs={...makerSpecs,...streetSpecs,...liveSpecs,tea:['茶寮','壶中春',tea],rubbing:['刻木铺','木纹试拓',rubbing],join:['古建构件','柱梁拆装',join],duet:['十音八乐','弦与锣',duet]};
  if(!specs[id]||dlg.open)return false;
  const [shop,name,mount]=specs[id];
  live=liveSpecs[id]?item?.model:null;
  if(liveSpecs[id]&&!live)return false;
  dlg.classList.toggle('xhLive',!!live);
  dlg.innerHTML='<div class="xhTitle"><div><small>兴化府 · '+shop+'</small><strong id="xhHeading">'+name+'</strong></div>'+(sitting?btn('stand','起身'):'')+btn('close',id==='tea'&&sitting?'收壶':'关闭')+'</div><div class="xhGrid"><div class="xhArt"></div><div class="xhSide"></div></div>';
  const $=s=>dlg.querySelector(s),get=id=>$('[data-'+id+']');
  const art=$('.xhArt'),side=$('.xhSide');
  get('close').onclick=close;if(sitting)get('stand').onclick=()=>{close();leaveSeat()};
  dlg.showModal();
  try{destroy=mount({id,model:live,$,get,art,side,muted,low,btn,row,slider,drag,clamp,remember,load});dlg.scrollTop=0;return true}
  catch(e){close();throw e}
 }
 return {open,close,live:()=>!!live,view(cam){
   if(!live)return cam;
   if(!viewer)viewer=cam.clone(false);
   const portrait=cam.aspect<.85;
   viewer.aspect=cam.aspect;viewer.fov=portrait?live.portraitFov||79:live.fov||55;
   if(!portrait&&innerHeight>520&&innerHeight<700)viewer.fov*=1.12;
   viewer.position.fromArray(live.eye??cam.position.toArray());
   viewer.lookAt(...live.at);
   viewer.updateProjectionMatrix();
   const w=innerWidth,h=innerHeight;
   viewer.setViewOffset(w,h,h<521&&w>h?w*.14:0,h*(h<521&&w>h?0:h<700?.115:.085),w,h);
   return viewer;
  },isOpen:()=>dlg.open,seated:(id,q)=>{
  const labels={tea:'斟茶',book:'翻图谱',watch:'看一段',scroll:'展卷'};seat.hidden=!labels[id]||dlg.open;
  if(!seat.hidden)seat.innerHTML=(q?'<kbd class="byMouse">Q</kbd>':'')+labels[id];
 }};
}

function tea({$,get,art,side}){
 const cups=[258,456,652];
 const amounts=load('tea',[0,0,0],a=>a.length===3&&a.every(n=>n>=0&&n<=1));
 let x=cups[0],tilt=0,held=false,frame=0,previous=0;
 art.innerHTML=`<svg viewBox="0 0 800 500" role="img" aria-label="陶壶、茶盘和三只瓷盏">
 <defs>
 <linearGradient id="clay" x1=".15" y1="0" x2=".7" y2="1"><stop stop-color="#e1a46f"/><stop offset=".4" stop-color="#a95436"/><stop offset=".87" stop-color="#702d20"/><stop offset="1" stop-color="#b56d45"/></linearGradient>
 <linearGradient id="china"><stop stop-color="#acc0b6"/><stop offset=".25" stop-color="#fffde7"/><stop offset=".76" stop-color="#d9ddd0"/><stop offset="1" stop-color="#809e96"/></linearGradient>
 <linearGradient id="liquor"><stop stop-color="#9a4315"/><stop offset=".4" stop-color="#ed9e34"/><stop offset="1" stop-color="#b86422"/></linearGradient>
 </defs>
 <ellipse cx="409" cy="419" rx="407" ry="106" fill="#21110d" opacity=".45"/>
 <path fill="#754a31" stroke="#bf8f61" stroke-width="6" d="M64 309 H742 L815 463 H-10 Z"/>
 ${Array.from({length:9},(_,i)=>'<path d="M40 '+(321+i*16)+' h725" stroke="#542f20" stroke-width="4"/>').join('')}
 ${cups.map((cx,i)=>`<g transform="translate(${cx},350)">
 <ellipse cy="64" rx="92" ry="20" fill="#44201299"/>
 <ellipse cy="57" rx="77" ry="18" fill="url(#china)"/>
 <path d="M-70 0 Q-59 48 -29 53 V60 H29 V53 Q59 48 70 0Z" fill="url(#china)"/>
 <path d="M-63 21 Q0 49 63 21" fill="none" stroke="#386d67" stroke-width="4"/>
 <ellipse rx="71" ry="25" fill="#f8ecd9"/><ellipse rx="65" ry="21" fill="#a69c82"/>
 <ellipse data-liquid="${i}" fill="url(#liquor)"/>
 <ellipse data-rim="${i}" rx="72" ry="26" fill="none" stroke-width="4" stroke="#ffcd63"/></g>`).join('')}
 <path data-stream fill="none" stroke="#f3b24e" stroke-width="6" stroke-linecap="round"/>
 <g data-pot>
 <path d="M-164 49 C-260 -21 -260 133 -162 93" stroke="#a15739" stroke-width="16" fill="none"/>
 <path d="M-66 65 Q-31 62 -24 18 L0 0 Q-4 65 -63 98Z" fill="url(#clay)"/>
 <ellipse cx="-120" cy="77" rx="80" ry="59" fill="url(#clay)"/>
 <ellipse cx="-120" cy="32" rx="55" ry="15" fill="#693120"/>
 <path d="M-176 29 Q-120 -10 -64 29 Q-120 45 -176 29Z" fill="url(#clay)"/>
 <ellipse cx="-120" cy="10" rx="15" ry="11" fill="url(#clay)"/>
 <path d="M-180 63 Q-163 43 -137 48" fill="none" stroke="#ffd5aa" opacity=".48" stroke-width="5" stroke-linecap="round"/>
 </g></svg>`;
 side.innerHTML='<p>把壶嘴拖到杯口上方，或点一盏茶杯。按住倾壶，松开收水。</p>'+row(cups.map((_,i)=>btn('cup'+i,'第'+'一二三'[i]+'盏')).join(''))+slider('spout','移壶',248,740,x)+row(btn('pour','按住倾壶',true)+btn('empty','倒空此盏'))+'<output></output>';
 const h=get('pour'),input=get('spout');
 function current(){return cups.findIndex(v=>Math.abs(v-x)<=58)}
 function draw(){
  const active=current(),flow=tilt>.32&&held;
  get('pot').setAttribute('transform','translate('+x+' '+(95+tilt*90)+') rotate('+(tilt*43)+')');
  get('stream').setAttribute('d',flow?'M'+x+' '+(95+tilt*90)+' q3 34 0 '+(active<0?324-tilt*90:264-tilt*90):'');
  cups.forEach((_,i)=>{
   const fill=$('[data-liquid="'+i+'"]'),level=amounts[i];
   fill.setAttribute('cy',10*(1-level));fill.setAttribute('rx',level?35+29*level:0);fill.setAttribute('ry',9+11*level);
   $('[data-rim="'+i+'"]').style.opacity=active===i?'1':'0';
   get('cup'+i).setAttribute('aria-pressed',active===i);
  });
  get('empty').disabled=active<0;
  $('output').textContent=active<0?'壶嘴在茶盘上方。':amounts.map((v,i)=>'一二三'[i]+'盏 '+Math.round(v*100)+'%').join('　');
 }
 function advance(){
  const now=performance.now(),dt=Math.max(0,(now-previous)/1000);previous=now;
  const prior=tilt,i=current();tilt=clamp(tilt+(held?4:-6)*dt,0,1);
  if(held&&i>=0){
   // Integrate the ramp and the steady pour, even if frames were missed.
   const flow=(Math.max(tilt-.32,0)**2-Math.max(prior-.32,0)**2)/8+.68*Math.max(0,dt-(1-prior)/4);
   amounts[i]=Math.min(1,amounts[i]+flow*.64);
  }
 }
 function tick(){
  advance();draw();frame=held||tilt>0?requestAnimationFrame(tick):0;
 }
 function pour(v){advance();held=v;draw();if(!v)remember('tea',amounts);if(!frame)frame=requestAnimationFrame(tick)}
 function set(v){advance();x=clamp(v,248,740);input.value=x;draw()}
 cups.forEach((v,i)=>get('cup'+i).onclick=()=>set(v));
 input.oninput=()=>set(+input.value);
 get('empty').onclick=()=>{const i=current();if(i>=0){amounts[i]=0;remember('tea',amounts);draw()}};
 const px=e=>(e.clientX-art.getBoundingClientRect().left)/art.clientWidth*800;
 let diff=0;
 drag(art,e=>{const r=art.getBoundingClientRect();const n=cups.findIndex(c=>Math.abs(c-px(e))<82&&(e.clientY-r.top)/r.height>.59);
 if(n>=0)set(cups[n]);diff=x-px(e)},e=>set(px(e)+diff));
 drag(h,()=>pour(true),()=>{},()=>pour(false));
 h.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)pour(true)}};
 h.onkeyup=e=>{if(['Enter',' '].includes(e.key))pour(false)};
 h.oncontextmenu=e=>e.preventDefault();
 const stop=()=>{if(held)pour(false)};
 window.addEventListener('blur',stop);h.onblur=stop;
 draw();
 return ()=>{stop();cancelAnimationFrame(frame);window.removeEventListener('blur',stop);remember('tea',amounts)};
}

function join({$,get,art,side,low}){
 const state=load('join',{spread:62,twist:0,offset:0,yaw:.23},s=>s.spread>=0&&s.spread<=100&&Math.abs(s.twist)<=90&&Math.abs(s.offset)<=70&&Number.isFinite(s.yaw));
 let angle=.29;
 const gl=new T.WebGLRenderer({alpha:true,antialias:!low()});
 gl.setPixelRatio(Math.min(devicePixelRatio,low()?1:1.7));gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1.14,1.14,.72,-.72,.05,12);
 const root=new T.Group(),parts=[new T.Group(),new T.Group(),new T.Group()];
 scene.add(root);root.add(...parts);art.append(gl.domElement);
 gl.domElement.setAttribute('aria-label','木构放样，拖动转看柱头和梁底。');
 const light=new T.DirectionalLight(0xffeacd,3.1);light.position.set(-2,3,2);light.castShadow=true;
 light.shadow.mapSize.set(512,512);Object.assign(light.shadow.camera,{left:-1,right:1,bottom:-1,top:1,far:8});light.shadow.normalBias=.003;
 scene.add(light,new T.HemisphereLight(0xffefce,0xabbacc,1.7));
 const geometry=new T.BoxGeometry(),mats=new Map();
 drawFrame((x,y,z,w,h,d,c,id)=>{
  if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.77}));
  const b=new T.Mesh(geometry,mats.get(c));b.scale.set(w,h,d);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;(parts[id]||root).add(b);
 },0,0,0);
 const ground=new T.Mesh(new T.CircleGeometry(.96,80),new T.MeshStandardMaterial({color:0x74604a,roughness:.92}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
 side.innerHTML='<p>上拉屋盖，转动横梁看两个榫眼。把梁移到柱头正上方，再放下屋盖。左右拖动绕看，上下拖动看梁底。</p>'+slider('spread','提起屋盖',0,100,state.spread)+slider('twist','转动横梁',-90,90,state.twist)+slider('offset','左右推梁',-70,70,state.offset)+row(btn('turn','向右转')+btn('align','对准')+btn('fit','落梁合盖',true))+'<output></output>';
 function render(){
  const aligned=state.twist===0&&state.offset===0;
  const k=state.spread/100;
  root.rotation.y=state.yaw;
  parts[2].position.y=.57*k;
  parts[1].position.y=.26*k;parts[1].position.x=.0024*state.offset;parts[1].rotation.y=state.twist*Math.PI/180;
  parts[0].position.y=.08*k;
  const cy=.34+.25*k;cam.position.set(0,cy+3.6*Math.sin(angle),3.6*Math.cos(angle));cam.lookAt(0,cy,0);ground.visible=angle>=.02;
  const height=.59+.20*k;cam.top=height;cam.bottom=-height;cam.right=height*art.clientWidth/Math.max(art.clientHeight,1);cam.left=-cam.right;cam.updateProjectionMatrix();
  gl.render(scene,cam);
  $('output').textContent=!aligned?'横梁偏了，'+(state.twist?'先转回正面。':state.offset>0?'向左推一点。':'向右推一点。'):k?'榫眼已对准柱头。':'横梁坐稳，屋盖落下。';
  for(const key of ['spread','twist','offset'])get(key).value=state[key];
  remember('join',state);
 }
 function adjust(id,n){
  state[id]=n;
  if(state.twist||state.offset)state.spread=Math.max(state.spread,46);
  render();
 }
 for(const id of ['spread','twist','offset'])get(id).oninput=e=>adjust(id,+e.target.value);
 get('align').onclick=()=>{state.twist=0;state.offset=0;render()};
 get('fit').onclick=()=>adjust('spread',0);
 get('turn').onclick=()=>adjust('yaw',state.yaw+Math.PI/4);
 let a=0,b=0,y=0,base=0;drag(art,e=>{a=e.clientX;b=state.yaw;y=e.clientY;base=angle},e=>{angle=clamp(base+(e.clientY-y)*.008,-.83,1.12);adjust('yaw',b+(e.clientX-a)*.014)});
 const resize=()=>{if(!art.clientWidth||!art.clientHeight)return;gl.setSize(art.clientWidth,art.clientHeight,false);render()};
 const ro=new ResizeObserver(resize);ro.observe(art);resize();
 return ()=>{ro.disconnect();geometry.dispose();for(const m of mats.values())m.dispose();ground.geometry.dispose();ground.material.dispose();light.shadow.dispose();gl.dispose();gl.forceContextLoss()};
}
function rubbing({$,get,art,side}){
 const blank=()=>({pattern:0,mode:0,cuts:[],rubs:[]});
 let s=load('rubbing',blank(),a=>[0,1].includes(a.pattern)&&[0,1,2].includes(a.mode)&&Array.isArray(a.cuts)&&Array.isArray(a.rubs));
 const W=800,H=500;
 art.innerHTML='<canvas width="800" height="500" aria-label="拖动刻线、铺纸后擦拓"></canvas>';
 side.innerHTML='<p>顺木纹刻线，铺纸后用指腹轻擦。留白多少，自己决定。</p>'+row(btn('flower','花窗')+btn('tile','瓦纹'))+slider('view','侧转木样',-64,64,0)+row(btn('knife','试刀')+btn('paper','铺纸擦拓')+btn('lift','揭纸'))+row(btn('undo','撤回')+btn('clear','换新纸')+btn('save','存拓片',true))+'<output></output>';
 const canvas=$('canvas'),c=canvas.getContext('2d');
 const layer=()=>{const el=document.createElement('canvas');el.width=W;el.height=H;return el.getContext('2d',{willReadFrequently:true})};
 const block=layer(),ink=layer(),mask=layer(),grain=layer(),matrix=layer();
 let cachedPattern=-1;
 const path=(g,pts,w,col)=>{
  if(!pts.length)return;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.strokeStyle=col;g.beginPath();g.moveTo(...pts[0]);
  for(const p of pts)g.lineTo(...p);
  if(pts.length===1)g.lineTo(pts[0][0]+.3,pts[0][1]);
  g.stroke();
 };
  function groove(pts,w=10){
   path(block,pts.map(([x,y])=>[x+3,y+4]),w+1,'#ffdd9b');path(block,pts,w,'#703917');path(block,pts,w*.48,'#492519');path(ink,pts,w,'#000');
  }
 function rebuild(){
  if(cachedPattern!==s.pattern){
  const gr=block.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#f2cc92');gr.addColorStop(.46,'#bf8154');gr.addColorStop(1,'#945126');
  block.fillStyle=gr;block.fillRect(0,0,W,H);
  ink.clearRect(0,0,W,H);ink.fillStyle='#263f38';ink.fillRect(16,16,W-32,H-32);
  ink.globalCompositeOperation='destination-out';
  for(let i=2;i<145;i++){
   const pts=Array.from({length:81},(_,j)=>[j*10,i*3.5+Math.sin(i*6.85+j*.29)*3+Math.sin(i*.42+j*.12)*5]);
   path(block,pts,1+i%4*.48,i%2?'#fddda442':'#61331b44');
   path(ink,pts,1+i%3,'#0002');
  }
  groove([[41,41],[759,41],[759,459],[41,459],[41,41]],8);
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
   const x=136+i*132,y=118+j*132;
   if(!s.pattern){
    groove([[x-66,y],[x,y-66],[x+66,y],[x,y+66],[x-66,y]]);
    groove([[x-21,y-21],[x+21,y-21],[x+21,y+21],[x-21,y+21],[x-21,y-21]],8);
   }else{
    for(const r of [65,49,33,17])groove(Array.from({length:19},(_,a)=>[x+r*Math.cos(a*Math.PI/18),y+43-r*Math.sin(a*Math.PI/18)]),7);
    groove([[x-62,y+54],[x+62,y+54]],8);
   }
  }
   cachedPattern=s.pattern;
   grain.drawImage(block.canvas,0,0);
   matrix.clearRect(0,0,W,H);matrix.drawImage(ink.canvas,0,0);
  }else{
   block.drawImage(grain.canvas,0,0);
   ink.clearRect(0,0,W,H);ink.drawImage(matrix.canvas,0,0);
  }
  ink.globalCompositeOperation='destination-out';
  for(const pts of s.cuts)groove(pts,13);
  ink.globalCompositeOperation='source-over';
 }
 function show(){
  const paper=s.mode!==0;
  if(paper){
   if(s.mode===1)c.drawImage(block.canvas,0,0);
   c.fillStyle=s.mode===1?'rgba(255,243,211,.85)':'#fbf0d5';c.fillRect(0,0,W,H);
   mask.clearRect(0,0,W,H);
   for(const pts of s.rubs){path(mask,pts,78,'#0004');path(mask,pts,58,'#0009');path(mask,pts,31,'#000b')}
   mask.globalCompositeOperation='source-in';mask.drawImage(ink.canvas,0,0);mask.globalCompositeOperation='source-over';
   c.drawImage(mask.canvas,0,0);
  }else c.drawImage(block.canvas,0,0);
  const a=paper?0:+get('view').value;
  canvas.style.transform='scaleX('+Math.cos(a*Math.PI/180)+')';
  canvas.style.boxShadow=a?(-a*.45)+'px 0 0 #784328, 0 12px 14px #0005':'none';
  get('view').disabled=paper;get('flower').disabled=get('tile').disabled=paper;
  get('undo').disabled=s.mode===2||!(paper?s.rubs:s.cuts).length;get('lift').disabled=!paper;
  get('save').disabled=s.mode!==2;get('clear').disabled=!paper;
  for(const [id,yes] of Object.entries({flower:!s.pattern,tile:!!s.pattern,knife:!paper,paper:s.mode===1,lift:s.mode===2}))get(id).setAttribute('aria-pressed',yes);
  $('output').textContent=['在木板上划一刀。整木圆雕在街心木雕间。','擦过的地方会留下墨色，凹槽留白。','纸已揭起，可以保存，也可以继续拓。'][s.mode];
 }
 const update=()=>{rebuild();show();remember('rubbing',s)};
 for(const [i,id] of ['flower','tile'].entries())get(id).onclick=()=>{s.pattern=i;update()};
 for(const [i,id] of ['knife','paper','lift'].entries())get(id).onclick=()=>{s.mode=i;update()};
 get('clear').onclick=()=>{s.rubs=[];s.mode=1;update()};
 get('undo').onclick=()=>{(s.mode?s.rubs:s.cuts).pop();update()};
 get('view').oninput=show;
 get('save').onclick=()=>{const link=document.createElement('a');link.download='兴化府-'+(s.pattern?'瓦纹':'花窗')+'拓片.png';link.href=canvas.toDataURL();link.click()};
 let trail=null;
 function draw(e){
  if(!trail||trail.length>=420)return;
  const r=canvas.getBoundingClientRect(),x=Math.round((e.clientX-r.left)*W/r.width),y=Math.round((e.clientY-r.top)*H/r.height);
  if(x<20||y<20||x>780||y>480)return;
  trail.push([x,y]);
  if(!s.mode){ink.globalCompositeOperation='destination-out';groove(trail.slice(-2),13);ink.globalCompositeOperation='source-over'}
  show();
 }
 drag(canvas,e=>{
  if(s.mode===2)return;
  const data=s.mode?s.rubs:s.cuts;
  if(data.length>=160){$('output').textContent='先撤回一笔，或揭纸保存。';return}
  trail=[];data.push(trail);draw(e);
 },draw,()=>{trail=null;update()});
 update();return ()=>remember('rubbing',s);
}

function duet({$,art,side,get,muted}){
 art.innerHTML=`<svg viewBox="0 0 800 500" aria-label="左边拨弦，右边敲锣">
 <defs><radialGradient id="xhBrass"><stop stop-color="#fff3b4"/><stop offset=".27" stop-color="#d4a24c"/><stop offset=".45" stop-color="#795127"/><stop offset=".51" stop-color="#c19754"/><stop offset=".9" stop-color="#af8338"/><stop offset="1" stop-color="#735321"/></radialGradient></defs>
 <ellipse cx="403" cy="402" rx="366" ry="37" fill="#162b24"/>
 <g transform="translate(144,56) rotate(-11,60,255)">
 <rect x="48" y="12" width="43" height="236" rx="12" fill="#86543e"/>
 <path d="M48 137 C40 201 -49 229 -37 307 Q-28 377 62 377 Q153 377 163 307 C173 230 97 202 92 137Z" fill="#eac087" stroke="#714229" stroke-width="10"/>
 ${[0,1,2,3].map(n=>'<circle cx="'+(n%2?102:38)+'" cy="'+(18+12*n)+'" r="13" fill="#b88553"/>').join('')}
 <rect x="10" y="314" width="104" height="20" rx="3" fill="#67321d"/>
 ${[0,1,2,3,4,5,6,7,8].map(n=>'<path d="M42 '+(81+16*n)+'h53" stroke="#795132" stroke-width="7"/>').join('')}
 <g data-voice0>${[0,1,2,3].map(n=>'<path d="M'+(54+10*n)+' 28 L'+(35+18*n)+' 321" stroke="#fff1c9" stroke-width="3"/>').join('')}</g></g>
 <path d="M431 405 V96 H733 V405 M405 92 H757" fill="none" stroke="#ad653d" stroke-width="20"/>
 <path d="M506 94 L537 155 M658 94 L627 155" fill="none" stroke="#e0ba8b" stroke-width="5"/>
 <g data-voice1><circle cx="582" cy="250" r="121" fill="url(#xhBrass)" stroke="#cf9b48" stroke-width="8"/>
 <circle cx="582" cy="250" r="41" fill="url(#xhBrass)"/></g>
 <g fill="#fff2cb" text-anchor="middle" font-size="27"><text x="193" y="475">拨弦</text><text x="582" y="475">敲锣</text></g></svg>
 <button data-play="0" aria-label="拨弦"></button><button data-play="1" aria-label="敲铜锣"></button>`;
 side.innerHTML='<p>点乐器，听一声。再听同一段小调，随时添入或收住其中一件。</p>'+row(btn('strings','四弦')+btn('brass','铜锣'))+row(btn('song','听一段',true)+btn('quiet','止音'))+'<output role="status"></output><small>原创短句 · 合成音色</small>';
 const ctxType=window.AudioContext||window.webkitAudioContext;
 const toggles=[get('strings'),get('brass')],on=[true,true],out=$('output');
 const cache=new Map(),active=new Set(),bus=[];
 let ctx=null,loop=null,timer=null;
 function activate(){
  if(muted()){out.textContent='先在「声音」里打开声音。';return false}
  if(!ctxType){out.textContent='请换用支持网页音频的浏览器。';return false}
  if(!ctx){
   ctx=new ctxType();
   for(let i=0;i<2;i++){const g=ctx.createGain();g.gain.value=+on[i];g.connect(ctx.destination);bus.push(g)}
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{out.textContent='点一下乐器，再试一次。'});
  return true;
 }
 function strike(i,n,when){
  const key=i?'gong':'string'+n;
  if(!cache.has(key)){
   const data=synthesizeWorkbench({kind:i?'gong':'pluck',midi:n},22050);
   const buf=ctx.createBuffer(1,data.length,22050);buf.copyToChannel(data,0);cache.set(key,buf);
  }
  const node=ctx.createBufferSource(),g=ctx.createGain();
  node.buffer=cache.get(key);g.gain.value=i?.24:.38;
  node.connect(g).connect(when===undefined?ctx.destination:bus[i]);
  node.onended=()=>{active.delete(node);node.disconnect();g.disconnect()};active.add(node);
  node.start(when??ctx.currentTime);
 }
 function flash(i){
  const target=get('voice'+i);
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)target.animate([{transform:'translateX(0)'},{transform:'translateX(5px)'},{transform:'translateX(-3px)'},{transform:'translateX(0)'}],{duration:180});
 }
 function stop(){
  clearInterval(timer);timer=null;loop=null;
  for(const node of active)try{node.stop()}catch{}
  active.clear();get('song').textContent='听一段';
 }
 function selected(){
  toggles.forEach((b,i)=>b.setAttribute('aria-pressed',on[i]));
  out.textContent=on[0]?(on[1]?'弦与锣 · 合奏':'四弦独奏'):'铜锣独奏';
 }
 toggles.forEach((b,i)=>{
  b.onclick=()=>{
   on[i]=!on[i];if(!on[0]&&!on[1])on[1-i]=true;
   if(ctx)bus.forEach((g,n)=>g.gain.setTargetAtTime(+on[n],ctx.currentTime,.015));selected();
  };
  $('[data-play="'+i+'"]').onclick=()=>{
   if(!activate())return;
   strike(i,50);flash(i);out.textContent=i?'铜锣 · 余音渐散':'四弦 · 轻拨一声';
  };
 });
 get('quiet').onclick=()=>{stop();out.textContent='已止音。'};
 get('song').onclick=()=>{
  if(timer!==null){stop();out.textContent='已停下。';return}
  if(!activate())return;selected();
  const score=[50,54,57,59,57,54,52,0,50,52,54,57,54,52,50,0],beat=.425;
  loop=ctx.currentTime+.1;
  score.forEach((n,j)=>{if(n)strike(0,n,loop+j*beat);if([0,6,8,14].includes(j))strike(1,50,loop+j*beat)});
  let last=-1;
  get('song').textContent='停下';
  timer=setInterval(()=>{
   const j=Math.floor((ctx.currentTime-loop)/beat);
   if(j>23){stop();selected();return}
   if(last!==j){last=j;if(score[j]&&on[0])flash(0);if([0,6,8,14].includes(j)&&on[1])flash(1)}
  },40);
 };
 selected();
 return ()=>{stop();if(ctx)ctx.close().catch(()=>{})};
}

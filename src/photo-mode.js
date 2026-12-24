import {ALBUM_LIMITS,createLocalPhotoAlbum} from './photo-album.js';
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const SENSOR_DIAGONAL=Math.hypot(36,24);
const SHUTTERS=[
 ...[8000,6400,5000,4000,3200,2500,2000,1600,1250,1000,800,640,500,400,320,250,200,160,125,100,80,60,50,40,30,25,20,15,13,10,8,6,5,4,3,2,1.6,1.3].map(n=>1/n),
 1,1.3,1.6,2,2.5,3.2,4,5,6,8,10,13,15,20
];
const APERTURES=[1.2,1.4,1.6,1.8,2,2.2,2.5,2.8,3.2,3.5,4,4.5,5,5.6,6.3,7.1,8];
const RATIOS={screen:null,wide:[3,2],portrait:[2,3],square:[1,1]};
const DEFAULTS={focal:35,aperture:5.6,shutter:1/125,ev:0,focus:8,grid:true,level:false,focusFrame:true,focusLocked:false,ratio:'screen'};
const angleDegrees=180/Math.PI;
const ownRatio=x=>typeof x==='string'&&Object.hasOwn(RATIOS,x);
const wideAmount=focal=>.19*clamp((22-focal)/14,0,1);
const warpFocus=(x,warp)=>.5+(x-.5)*(1+warp*(2*x-1)**2)/(1+warp);
// Screen pixels and render pixels share the same crop, with exact integer still aspect.
export function photoFrame(width,height,format='screen',low=false){
 const ratio=ownRatio(format)?RATIOS[format]:null;
 const W=Math.max(2,width|0),H=Math.max(2,height|0);
 const unit=ratio?Math.max(1,Math.floor(Math.min(W/ratio[0],H/ratio[1]))):0;
 const vw=ratio?unit*ratio[0]:W,vh=ratio?unit*ratio[1]:H;
 const scale=Math.min(1,Math.sqrt((low?920000:2073600)/(vw*vh)),(low?1440:2304)/Math.max(vw,vh));
 const out=ratio?Math.max(1,Math.floor(unit*scale)):0;
 const w=ratio?out*ratio[0]:Math.max(2,Math.round(vw*scale)),h=ratio?out*ratio[1]:Math.max(2,Math.round(vh*scale));
 return {w,h,aspect:w/h,vw,vh,x:Math.floor((W-vw)/2),y:Math.floor((H-vh)/2),W,H,format:ratio?format:'screen'};
}
const vs=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}`;
const exposurePart=`
vec3 expose(vec3 rgb){
 rgb=max(rgb*exposure,vec3(0.));
 float peak=max(rgb.r,max(rgb.g,rgb.b));
 float shoulder=.76+.24*(1.-exp(-max(0.,peak-.76)/.24));
 return rgb*min(1.,shoulder/max(peak,1.e-6));
}`;
const depthPart=`
float viewZ(vec2 at){
 float z=texture2D(depthTex,at).x;
 return nearClip*farClip/(farClip-z*(farClip-nearClip));
}`;
const dofFs=`
precision highp float;
varying vec2 vUv;
uniform sampler2D col,depthTex,prior;
uniform vec2 pixel;
uniform float nearClip,farClip,focal,aperture,subject,pixelPerMm,capRadius,quality,exposure,blendSample,correction;
uniform bool accumulate;
${depthPart}
${exposurePart}
float coc(float z){
 float d=max(z*1000.,focal+.1),s=max(subject*1000.,focal+.1);
 return clamp(.5*pixelPerMm*focal*focal*abs(d-s)/(aperture*d*(s-focal)),0.,capRadius);
}
void main(){
 vec2 axis=vUv*2.-1.;
 vec2 centerUv=.5+.5*axis*(1.+correction*axis*axis)/(1.+correction);
 vec3 origin=texture2D(col,centerUv).rgb;
 float here=viewZ(centerUv), own=coc(here);
 vec3 sum=origin; float weights=1.;
 float span=max(own,min(capRadius,4.5));
 for(int i=0;i<24;i++){
   float ix=float(i);
   if(ix>=quality) break;
   float t=(ix+.5)/quality;
   float d=sqrt(t)*span;
   float angle=ix*2.39996323;
   vec2 at=clamp(centerUv+vec2(cos(angle),sin(angle))*pixel*d,pixel*.5,1.-pixel*.5);
   float there=viewZ(at),other=coc(there);
   float ownCover=1.-smoothstep(max(0.,own-1.25),own+.65,d);
   float otherCover=1.-smoothstep(max(0.,other-1.0),other+.75,d);
   float sameDepth=1.-smoothstep(.05,.1+here*.025,abs(here-there));
   float nearMask=1.-smoothstep(-.05,.05,there-here);
   float nearEdge=(1.-sameDepth)*smoothstep(.055,.20+here*.025,there-here);
   float weight=ownCover*mix(otherCover,sameDepth,.55)*(1.-nearEdge*.84);
   // Near out-of-focus silhouettes can bleed outward; in-focus surfaces must
   // not pull in a far background. Scene depth, not a radial overlay, drives it.
   weight=max(weight,otherCover*nearMask*(1.-sameDepth)*.31);
   sum+=texture2D(col,at).rgb*weight;weights+=weight;
 }
 vec3 rgb=sum/weights;
 if(accumulate){
  if(blendSample<1.)rgb=mix(texture2D(prior,vUv).rgb,rgb,blendSample);
  gl_FragColor=vec4(rgb,1.);
 }else{
  gl_FragColor=vec4(expose(rgb),1.);
  #include <colorspace_fragment>
 }
}`;
const displayFs=`
precision highp float;
varying vec2 vUv;
uniform sampler2D col;
uniform float exposure;
${exposurePart}
void main(){
 gl_FragColor=vec4(expose(texture2D(col,vUv).rgb),1.);
 #include <colorspace_fragment>
}`;
const readFs=`
precision highp float;
uniform sampler2D depthTex;
uniform vec2 loc;
uniform float nearClip,farClip;
${depthPart}
void main(){
 float value=floor(clamp(viewZ(loc)/farClip,0.,1.)*16777215.+.5);
 float red=floor(value/65536.), green=mod(floor(value/256.),256.);
 gl_FragColor=vec4(red,green,mod(value,256.),255.)/255.;
}`;
export function photoLens(focal,aspect){
 const diagonal=clamp(Number(focal)||35,8,105);
 const ratio=Math.max(.08,Number(aspect)||1);
 const height=SENSOR_DIAGONAL/Math.hypot(1,ratio);
 return {sensorHeight:height,vFov:2*Math.atan(height/(2*diagonal))*180/Math.PI,
  hFov:2*Math.atan(height*ratio/(2*diagonal))*180/Math.PI};
}
function labelSpeed(t){
 return t>=1? t+' 秒':'1/'+Number((1/t).toFixed(1))+' 秒';
}
function nearest(values,x){return values.reduce((a,b,i)=>Math.abs(values[a]-x)<Math.abs(b-x)?a:i,0);}

export function createPhotoMode({THREE:T,renderer,camera,scene,host=document.body,canvas=renderer.domElement,low=()=>false,photoContext=()=>null,onOpen=()=>{},onClose=()=>{},onCapture=()=>{}}){
 const activeScene=()=>typeof scene==='function'?scene():scene;
 const originalCamera=()=>typeof camera==='function'?camera():camera;
 const mobile=()=>!!(typeof low==='function'?low():low);
 const album=createLocalPhotoAlbum();
 const context=()=>photoContext()??{};
 const ui=document.createElement('section');
 ui.className='photo-mode';ui.hidden=true;ui.setAttribute('role','dialog');
 ui.setAttribute('aria-modal','true');ui.setAttribute('aria-label','游戏相机');
 ui.innerHTML=`
 <div class="pm-find" data-finder aria-label="拖动取景，点击对焦">
  <i class="pm-grid" aria-hidden="true"></i><i class="pm-focus" hidden aria-hidden="true"></i>
  <div class="pm-level" data-level-line hidden aria-hidden="true"><i></i><b></b><small data-angle></small></div>
  <i class="pm-guide-cross" data-station-cross hidden aria-hidden="true"></i>
 </div>
 <header class="pm-top">
  <div class="pm-brand"><i></i><div><strong>游戏相机</strong><small>取景 · 对焦 · 拍摄</small></div></div>
  <div class="pm-top-actions">
   <button data-album-open type="button">相册</button>
   <details class="pm-tools" data-tools><summary>辅助</summary><div>
    <button data-grid type="button" aria-pressed="true">三分线</button>
    <button data-level type="button" aria-pressed="false">水平仪</button>
    <button data-focus-frame type="button" aria-pressed="true">对焦框</button>
   </div></details>
   <button data-hide type="button" aria-pressed="false" aria-label="隐藏相机控制" title="隐藏相机控制">纯净</button>
   <button data-exit type="button" title="返回游览（Esc）">返回 <span aria-hidden="true">×</span></button>
  </div>
 </header>
 <nav class="pm-composition" aria-label="取景画幅">
  <button type="button" data-ratio="screen" aria-pressed="true" title="随屏幕">随屏</button>
  <button type="button" data-ratio="wide" aria-pressed="false" title="横构图 3:2">3:2 横</button>
  <button type="button" data-ratio="portrait" aria-pressed="false" title="竖构图 2:3">2:3 竖</button>
  <button type="button" data-ratio="square" aria-pressed="false" title="正方形 1:1">1:1 方</button>
  <button type="button" data-station-toggle hidden aria-pressed="false">机位</button>
 </nav>
 <section class="pm-station" data-station hidden aria-label="同景取景点">
  <label><span>复拍机位</span><select data-station-select aria-label="选择复拍机位"></select></label>
  <output data-station-direction aria-live="off"></output><small data-station-note></small>
  <button type="button" data-station-lens hidden>套用构图</button>
 </section>
 <button class="pm-show" data-show type="button" hidden>显示相机控制</button>
 <div class="pm-note" data-note>拖动转向 · 点按对焦</div>
 <div class="pm-bottom"><div class="pm-instruments">
   <label><span>焦距</span><output data-value="focal"></output><input name="focal" type="range" min="8" max="105" step="1" value="35" aria-label="35毫米等效焦距"></label>
   <label><span>光圈</span><output data-value="aperture"></output><input name="aperture" type="range" min="0" max="${APERTURES.length-1}" step="1" aria-label="光圈"></label>
   <label><span>快门</span><output data-value="shutter"></output><input name="shutter" dir="rtl" type="range" min="0" max="${SHUTTERS.length-1}" step="1" aria-label="快门速度"></label>
   <label><span>曝光补偿</span><output data-value="ev"></output><input name="ev" type="range" min="-16" max="6" step=".3" aria-label="曝光补偿"></label>
  </div>
  <div class="pm-trigger"><button class="pm-take" type="button" data-take aria-label="拍摄照片" title="拍摄（空格）"><i></i></button><div class="pm-focus-actions"><button type="button" data-refocus>中心对焦</button><button type="button" data-focus-lock aria-pressed="false">锁焦</button></div></div>
 </div>
 <output class="pm-state" data-state role="status" aria-live="polite"></output>
 <div class="pm-exposing" data-exposing hidden><strong>长曝光 <span data-countdown></span></strong>
   <progress max="1" value="0" aria-label="曝光进度"></progress><button type="button" data-cancel>取消</button></div>
 <div class="pm-review" data-review hidden><section aria-label="照片预览">
   <header><strong data-review-title>已拍摄</strong><span data-image-meta></span><button type="button" data-retake>继续取景</button></header>
   <img alt="刚拍摄的游戏场景" data-img>
   <footer><span data-storage-note>照片不会上传；手机也可长按图片保存。</span><button type="button" data-review-album>相册</button><button type="button" data-local-share hidden>系统保存</button><a data-save download>导出照片 ↓</a></footer>
 </section></div>
 <div class="pm-album" data-album hidden><section role="dialog" aria-modal="true" aria-labelledby="pm-album-title">
  <div class="pm-album-head"><div><strong id="pm-album-title">本机游记相册</strong><small>仅在此浏览器，不会上传。重要照片建议导出。</small></div><button type="button" data-album-close>关闭</button></div>
  <div data-album-status role="status">正在读取照片…</div>
  <ol data-album-list></ol>
  <div class="pm-delete" data-album-delete hidden><span>从本机相册删除这张？已导出的文件不受影响。</span>
   <button type="button" data-delete-cancel>保留</button><button type="button" data-delete-commit>确认删除</button>
  </div>
 </section></div>`;
 host.append(ui);
 const $=q=>ui.querySelector(q), read=v=>$(`[data-value="${v}"]`);
 const finder=$('[data-finder]'),badge=$('.pm-focus'),status=$('[data-state]'),review=$('[data-review]'),progress=$('progress');
 const albumPanel=$('[data-album]'),stationPanel=$('[data-station]'),guideCross=$('[data-station-cross]');
 const albumUrls=new Set(),guidePoint=new T.Vector3(),guideRay=new T.Vector3(),viewDir=new T.Vector3(),oldViewport=new T.Vector4(),oldScissor=new T.Vector4(),oldColor=new T.Color();
 let albumViewId=0,deleteId=null,albumReturn=null,reviewOrigin='camera',station=null,stationEnabled=false,albumDraft=null,nextStore=null,previewId=null;
 const keyboardTarget='button,input,a,textarea,select';
 const photoCam=new T.PerspectiveCamera();
 const postCamera=new T.Camera(),post=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2));
 quad.frustumCulled=false;post.add(quad);
 const drawing=new T.Vector2(), raycaster=new T.Raycaster(), lookEuler=new T.Euler(0,0,0,'YXZ');
 const depthBytes=new Uint8Array(4),samplePoint=new T.Vector2();
 const depthU={depthTex:{value:null},nearClip:{value:.05},farClip:{value:240}};
 const colorU={col:{value:null},exposure:{value:1}};
 const dofU={...depthU,...colorU,prior:{value:null},pixel:{value:new T.Vector2()},focal:{value:35},aperture:{value:5.6},
 subject:{value:8},pixelPerMm:{value:10},capRadius:{value:18},quality:{value:24},accumulate:{value:false},blendSample:{value:1},correction:{value:0}};
 const displayU={col:{value:null},exposure:{value:1}};
 const full=(fragmentShader,uniforms)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,
  vertexShader:vs,fragmentShader,uniforms});
 const dof=full(dofFs,dofU),display=full(displayFs,displayU),readDepth=full(readFs,{...depthU,loc:{value:samplePoint}});
 let colors=null,readTarget=null,ping=null,kind='depth',open=false,clean=false,focusPending=null,focusSource='default',
  currentSize=null,drag=null,flash=0,job=null,encodeId=0,url=null,lastCapture=null,lastFocusEl=null,savedBlob=null,lowLast=-Infinity;
 const state={...DEFAULTS};
 function write(message){status.textContent=message;}
 function formatTrim(num){return Number(num.toFixed(2)).toString();}
 function reflect(){
  read('focal').value=state.focal+' mm';read('aperture').value='f/'+state.aperture;
  read('shutter').value=labelSpeed(state.shutter);
  read('ev').value=(state.ev>=0?'+':'')+formatTrim(state.ev)+' EV';
  $('input[name=focal]').value=state.focal;
  $('input[name=aperture]').value=nearest(APERTURES,state.aperture);$('input[name=aperture]').setAttribute('aria-valuetext','f/'+state.aperture);
  $('input[name=shutter]').value=nearest(SHUTTERS,state.shutter);$('input[name=shutter]').setAttribute('aria-valuetext',labelSpeed(state.shutter));
  $('input[name=ev]').value=state.ev;
  ui.classList.toggle('pm-nogrid',!state.grid);
  ui.classList.toggle('pm-nofocus',!state.focusFrame);
  ui.classList.toggle('pm-locked',state.focusLocked);
  $('[data-level-line]').hidden=!state.level;
  for(const [selector,key] of [['data-grid','grid'],['data-level','level'],['data-focus-frame','focusFrame'],['data-focus-lock','focusLocked']]){
   $(`[${selector}]`).setAttribute('aria-pressed',String(state[key]));
  }
  $('[data-focus-lock]').textContent=state.focusLocked?'解锁':'锁焦';
  $('[data-refocus]').disabled=state.focusLocked||!!job;
  ui.querySelectorAll('[data-ratio]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.ratio===state.ratio)));
  if(state.focusLocked)focusPending=null;
 }
 function setSettings(patch={}){
  if(job)return snapshot();
  const finite=(v)=>typeof v==='number'&&Number.isFinite(v);
  for(const [key,min,max] of [['focal',8,105],['aperture',1.2,8],['shutter',1/8000,20],['ev',-16,6],['focus',.11,1000]]){
   if(finite(patch[key]))state[key]=clamp(patch[key],min,max);
  }
  for(const k of ['grid','level','focusFrame','focusLocked'])if(typeof patch[k]==='boolean')state[k]=patch[k];
  if(ownRatio(patch.ratio))state.ratio=patch.ratio;
  if(Object.hasOwn(patch,'focusLocked')&&state.focusLocked){clearTimeout(flash);badge.hidden=false;}
  else if(Object.hasOwn(patch,'focusLocked')&&!state.focusLocked)badge.hidden=true;
  reflect();return snapshot();
 }
 function effect(){
  return clamp(state.shutter*125*(5.6/state.aperture)**2*2**state.ev,1/65536,65536);
 }
 function disposeTargets(){
  colors?.dispose();colors?.depthTexture?.dispose();colors=null;
  readTarget?.dispose();readTarget=null;
  freePing();currentSize=null;
 }
 function freePing(){if(ping){ping.forEach(t=>t.dispose());ping=null}}
 function targets(){
  const gl=renderer.getContext();
  if(gl.isContextLost())return null;
  renderer.getDrawingBufferSize(drawing);
  const frame=photoFrame(drawing.x,drawing.y,state.ratio,mobile()),{w,h}=frame;
  if(!currentSize||currentSize.w!==w||currentSize.h!==h||currentSize.W!==frame.W||currentSize.H!==frame.H||currentSize.format!==frame.format){
   if(currentSize&&job){abortShot('画幅改变，已取消这次曝光。');}
   disposeTargets();currentSize=frame;
   const percent=(x,n)=>(x*100/n)+'%';
   finder.style.left=percent(frame.x,frame.W);finder.style.top=percent(frame.H-frame.y-frame.vh,frame.H);
   finder.style.width=percent(frame.vw,frame.W);finder.style.height=percent(frame.vh,frame.H);
   ui.classList.toggle('pm-cropped',frame.format!=='screen');
   const float=gl.getExtension('EXT_color_buffer_float');
   kind=float?'depth':'depth-8';
   try{
    colors=new T.WebGLRenderTarget(w,h,{type:float?T.HalfFloatType:T.UnsignedByteType,depthBuffer:true});
    colors.samples=0;colors.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
    colors.depthTexture.minFilter=colors.depthTexture.magFilter=T.NearestFilter;
    readTarget=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
    renderer.initRenderTarget(colors);renderer.setRenderTarget(colors);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('无可用深度帧缓冲');
   }catch{
    disposeTargets();currentSize=frame;kind='plain';
    write('设备未提供景深缓冲；仍可取景保存，景深与长曝光不可用。');
   }finally{renderer.setRenderTarget(null);}
  }
  return currentSize;
 }
 function pass(material,dest){
  quad.material=material;renderer.setRenderTarget(dest);renderer.render(post,postCamera);
 }
 function present(size,draw){
  if(size.vw===size.W&&size.vh===size.H){draw();return;}
  renderer.getViewport(oldViewport);renderer.getScissor(oldScissor);renderer.getClearColor(oldColor);
  const oldAlpha=renderer.getClearAlpha(),scissor=renderer.getScissorTest(),auto=renderer.autoClear,dpr=renderer.getPixelRatio();
  renderer.setRenderTarget(null);
  try{
   renderer.setScissorTest(false);
   renderer.setViewport(0,0,size.W/dpr,size.H/dpr);
   renderer.setClearColor(0x101714,1);renderer.clear(true,true,true);
   renderer.autoClear=false;
   renderer.setViewport(size.x/dpr,size.y/dpr,size.vw/dpr,size.vh/dpr);
   draw();
  }finally{
   renderer.autoClear=auto;renderer.setClearColor(oldColor,oldAlpha);
   renderer.setViewport(oldViewport);renderer.setScissor(oldScissor);renderer.setScissorTest(scissor);
  }
 }
 function updateGuides(){
  if(state.level){
   const pitch=lookEuler.x,roll=-lookEuler.z,deg=pitch*angleDegrees;
   const top=clamp(.5+.5*Math.tan(pitch)/Math.tan(photoCam.fov*Math.PI/360),.09,.91);
   const line=$('[data-level-line]');
   line.style.top=top*100+'%';line.style.transform=`translate(-50%,-50%) rotate(${roll}rad)`;
   line.dataset.flat=String(Math.abs(deg)<=1&&Math.abs(roll*angleDegrees)<=1);
   $('[data-angle]').textContent=(deg>=0?'+':'')+deg.toFixed(1)+'°';
  }
  if(stationEnabled&&station)updateStation();
 }
 function lens(size){
  const settings=photoLens(state.focal,size.aspect);
  photoCam.aspect=size.aspect;photoCam.fov=settings.vFov;photoCam.updateProjectionMatrix();photoCam.updateMatrixWorld(true);
  depthU.nearClip.value=photoCam.near;depthU.farClip.value=photoCam.far;
  dofU.focal.value=state.focal;dofU.aperture.value=state.aperture;dofU.subject.value=state.focus;
  dofU.exposure.value=displayU.exposure.value=effect();
  dofU.pixel.value.set(1/size.w,1/size.h);dofU.pixelPerMm.value=size.h/settings.sensorHeight;
  dofU.capRadius.value=mobile()?12:21;dofU.quality.value=mobile()?12:24;dofU.correction.value=wideAmount(state.focal);updateGuides();
 }
 function raster(world){
  renderer.setRenderTarget(colors);
  renderer.render(world,photoCam);
  colorU.col.value=colors.texture;depthU.depthTex.value=colors.depthTexture;
 }
 function focusFallback(u,v,world){
  raycaster.setFromCamera(new T.Vector2(2*u-1,1-2*v),photoCam);
  const hits=raycaster.intersectObjects(world.children,true);
  for(const hit of hits){
   let visible=true;for(let p=hit.object;p;p=p.parent){if(!p.visible||p.userData.photoIgnore){visible=false;break;}}
   const mats=Array.isArray(hit.object.material)?hit.object.material:[hit.object.material];
   if(visible&&hit.object.isMesh&&mats.some(m=>m?.visible&&m.depthWrite)){
    return -hit.point.clone().applyMatrix4(photoCam.matrixWorldInverse).z;
   }
  }
  return null;
 }
 function sampleFocus(world){
  if(!focusPending)return;
  const [u,v]=focusPending;focusPending=null;if(state.focusLocked)return;
  const warp=kind==='plain'?0:wideAmount(state.focal),uu=warpFocus(u,warp),vv=warpFocus(v,warp);
  let found=null;
  if(colors&&readTarget){
   samplePoint.set(uu,1-vv);pass(readDepth,readTarget);
   renderer.readRenderTargetPixels(readTarget,0,0,1,1,depthBytes);
   found=(depthBytes[0]*65536+depthBytes[1]*256+depthBytes[2])/16777215*photoCam.far;
   focusSource='depth';
  }
  if(!Number.isFinite(found)||found<photoCam.near||found>=photoCam.far*.99){found=focusFallback(uu,vv,world);focusSource='raycast';}
  if(!Number.isFinite(found)||found<photoCam.near||found>photoCam.far){
   focusSource='infinity';found=photoCam.far;
  }
  state.focus=found;dofU.subject.value=found;
  badge.style.left=(u*100)+'%';badge.style.top=(v*100)+'%';badge.hidden=false;
  clearTimeout(flash);flash=setTimeout(()=>{if(!state.focusLocked)badge.hidden=true;},1100);
  write(focusSource==='infinity'?'已对焦远景':'对焦 '+found.toFixed(2)+' m');
 }
 function focusAt(u,v){
  if(open&&!job&&review.hidden&&albumPanel.hidden&&!state.focusLocked){focusPending=[clamp(Number(u)||0,0,1),clamp(Number(v)||0,0,1)];return true;}
  return false;
 }
 function exposeControls(){
  const running=job?.phase==='collect';
  $('[data-exposing]').hidden=!running;
  $('[data-take]').disabled=!!job;
  $('[data-refocus]').disabled=state.focusLocked||!!job;
  ui.querySelectorAll('input,[data-ratio],[data-focus-lock],[data-station-toggle],[data-station-select],[data-station-lens],[data-album-open]').forEach(e=>{e.disabled=!!job;});
  ui.classList.toggle('pm-capturing',!!job);
 }
 function abortShot(message){
  encodeId++;job=null;freePing();exposeControls();
  if(message)write(message);
 }
 function revoke(){
  if(url){URL.revokeObjectURL(url);url=null;}
  savedBlob=null;$('[data-local-share]').hidden=true;
  previewId=null;$('[data-img]').removeAttribute('src');$('[data-save]').removeAttribute('href');
 }
 function photoName(rec){return rec.fileName??'莆田漫游.jpg';}
 function showReview(rec,note){
  revoke();previewId=rec.id;url=URL.createObjectURL(rec.blob);
  $('[data-img]').src=url;
  $('[data-img]').alt=rec.sceneTitle+'游戏场景';
  $('[data-image-meta]').textContent=`${rec.sceneTitle} · ${rec.focal} mm · f/${rec.aperture} · ${labelSpeed(rec.shutter)} · ${rec.width} × ${rec.height}`;
  $('[data-save]').href=url;$('[data-save]').download=photoName(rec);
  $('[data-storage-note]').textContent=note;
  $('[data-review-title]').textContent=reviewOrigin==='album'?'本机照片':'已拍摄';
  $('[data-retake]').textContent=reviewOrigin==='album'?'返回相册':'继续取景';
  try{
   if(navigator.share&&typeof File!=='undefined'){
    savedBlob=new File([rec.blob],photoName(rec),{type:rec.blob.type});
    $('[data-local-share]').hidden=!navigator.canShare?.({files:[savedBlob]});
   }
  }catch{$('[data-local-share]').hidden=true;}
  review.hidden=false;$('[data-save]').focus({preventScroll:true});
 }
 function retake(){
  const from=reviewOrigin;
  review.hidden=true;revoke();previewId=null;reviewOrigin='camera';
  if(from==='album'){showAlbum($('[data-album-open]'));return;}
  $('[data-take]').focus({preventScroll:true});
 }
 function clearThumbs(){
  for(const x of albumUrls)URL.revokeObjectURL(x);
  albumUrls.clear();
 }
 function photoDate(epoch){
  return new Intl.DateTimeFormat('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(epoch);
 }
 function albumButton(label,action){
  const button=document.createElement('button');button.type='button';button.textContent=label;button.onclick=action;return button;
 }
 function downloadPhoto(rec){
  const link=document.createElement('a'),address=URL.createObjectURL(rec.blob);
  link.href=address;link.download=photoName(rec);link.hidden=true;ui.append(link);link.click();link.remove();
  // Safari's download manager may read the object URL asynchronously.
  setTimeout(()=>URL.revokeObjectURL(address),30000);
 }
 async function storedPhoto(id){return albumDraft?.id===id?albumDraft:await album.get(id);}
 function confirmDelete(id){
  deleteId=id;
  $('[data-album-delete]').hidden=!id;
  if(id)$('[data-delete-cancel]').focus({preventScroll:true});
  else if(!albumPanel.hidden)$('[data-album-close]').focus({preventScroll:true});
 }
 async function eraseConfirmed(){
  const id=deleteId;if(!id)return;
  $('[data-delete-commit]').disabled=true;
  const result=albumDraft?.id===id?(albumDraft=null,true):await album.remove(id);
  $('[data-delete-commit]').disabled=false;
  confirmDelete(null);
  if(result){
   if(previewId===id){review.hidden=true;revoke();previewId=null;albumReturn=$('[data-album-open]');}
   renderAlbum();
  }else $('[data-album-status]').textContent='无法删除这张，请重新打开相册再试。';
 }
 async function renderAlbum(){
  const token=++albumViewId,list=$('[data-album-list]'),stateNode=$('[data-album-status]');
  clearThumbs();list.replaceChildren();stateNode.textContent='正在读取照片…';
  let rows=await album.list();
  if(albumDraft&&!rows.some(x=>x.id===albumDraft.id))rows=[albumDraft,...rows];
  if(token!==albumViewId||albumPanel.hidden)return;
  const mode=album.status==='local'?`本机 · ${rows.length} 张 / 建议最多 ${ALBUM_LIMITS.count} 张`:
   '浏览器无法持续保存；仅保留在本次页面，刷新前请导出。';
  stateNode.textContent=rows.length?(mode+(rows.some(x=>!x.savedLocally)&&album.status==='local'?' · 有仅本页暂存的照片。':'')):'还没有照片。拍摄完成后会自动出现在这里。'+(album.status==='session'?' 此浏览器只能暂存。':'');
  if(albumDraft)stateNode.textContent+=' 暂存已满的最新照片仍保留在这里。';
  for(const rec of rows){
   const li=document.createElement('li');li.dataset.photoId=rec.id;
   const photo=albumButton('查看',async()=>{
    const found=await storedPhoto(rec.id);
    if(!found||albumPanel.hidden)return;
    hideAlbum(false);reviewOrigin='album';showReview(found,found.savedLocally?'仅保存在本机，不会上传。':'请导出这张照片，避免页面刷新后丢失。');
   });
   photo.className='pm-album-thumb';photo.setAttribute('aria-label','查看 '+rec.sceneTitle+' '+photoDate(rec.created));
   const img=document.createElement('img');img.alt='';img.loading='lazy';img.decoding='async';photo.replaceChildren(img);
   const meta=document.createElement('div'),title=document.createElement('strong'),when=document.createElement('small');
   title.textContent=rec.sceneTitle;when.textContent=`${photoDate(rec.created)} · ${rec.width} × ${rec.height}${rec.savedLocally?'':' · 仅本页'}`;
   meta.append(title,when);
   const actions=document.createElement('div');actions.className='pm-album-actions';
   const exp=albumButton('导出',async()=>{const found=await storedPhoto(rec.id);if(found)downloadPhoto(found);});
   exp.setAttribute('aria-label','导出 '+rec.sceneTitle+' '+photoDate(rec.created));
   const del=albumButton('删除',()=>confirmDelete(rec.id));del.setAttribute('aria-label','删除 '+rec.sceneTitle+' '+photoDate(rec.created));
   actions.append(exp,del);li.append(photo,meta,actions);list.append(li);
   const thumb=rec.id===albumDraft?.id?Promise.resolve(albumDraft.blob):album.get(rec.id,{thumbnail:true});
   thumb.then(blob=>{
    if(!blob||albumPanel.hidden||token!==albumViewId)return;
    const source=URL.createObjectURL(blob);albumUrls.add(source);img.src=source;
   }).catch(()=>{});
  }
 }
 function showAlbum(trigger){
  if(job)return;
  albumReturn=trigger??document.activeElement;albumPanel.hidden=false;$('[data-tools]').open=false;
  confirmDelete(null);renderAlbum();
 }
 function hideAlbum(restore=true){
  if(albumPanel.hidden)return;
  albumPanel.hidden=true;albumViewId++;clearThumbs();deleteId=null;$('[data-album-delete]').hidden=true;
  if(restore&&albumReturn?.isConnected)albumReturn.focus({preventScroll:true});
  albumReturn=null;
 }
 function refreshStations(){
  stationEnabled=false;stationPanel.hidden=true;guideCross.hidden=true;
  const option=$('[data-station-select]'),toggle=$('[data-station-toggle]');
  toggle.setAttribute('aria-pressed','false');option.replaceChildren();
  const finiteTriplet=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);
  const items=(context().anchors??[]).filter(a=>typeof a?.id==='string'&&typeof a.title==='string'&&finiteTriplet(a.position)&&finiteTriplet(a.look));
  toggle.hidden=!items.length;
  for(const a of items){
   const o=document.createElement('option');o.textContent=a.title;o.value=a.id;option.append(o);
  }
  guidePoint.copy(photoCam.position);station=items.slice().sort((a,b)=>
   guidePoint.distanceToSquared(guideRay.fromArray(a.position))-guidePoint.distanceToSquared(guideRay.fromArray(b.position)))[0]??null;
  if(station)option.value=station.id;
  option.onchange=()=>{station=items.find(a=>a.id===option.value)??station;updateStation();};
  updateStation();
 }
 function updateStation(){
  if(!station)return;
  const dist=photoCam.position.distanceTo(guidePoint.fromArray(station.position));
  const aiming=dist<2.35,target=aiming?station.look:station.position;
  guidePoint.fromArray(target);guideRay.copy(guidePoint).sub(photoCam.position).normalize();photoCam.getWorldDirection(viewDir);
  const inFront=guideRay.dot(viewDir)>0;
  // Transform the direction rather than world position: arrow also works behind the camera.
  guideRay.transformDirection(photoCam.matrixWorldInverse);
  const turn=Math.atan2(guideRay.x,-guideRay.z)*angleDegrees,tilt=Math.asin(clamp(guideRay.y,-1,1))*angleDegrees;
  const turnLabel=Math.abs(turn)<4?'':turn<0?'向左':'向右';
  const upLabel=Math.abs(tilt)<4?'':tilt>0?'抬镜头':'压低镜头';
  const lead=turnLabel+(turnLabel&&upLabel?' · ':'')+upLabel;
  $('[data-station-direction]').value=aiming?(lead||'已接近参考构图'):`离机位 ${dist.toFixed(1)} 米${lead?' · '+lead:''}；退出相机可走近`;
  $('[data-station-note]').textContent=station.note??'镜头可朝机位标记方向构图。';
  $('[data-station-lens]').hidden=typeof station.focal!=='number'&&!ownRatio(station.ratio);
  guideCross.hidden=!stationEnabled;
  if(stationEnabled){
   const pos=guidePoint.project(photoCam);
   const edgeX=turn===0?0:Math.sign(turn)*.92;
   guideCross.style.left=((inFront?clamp(pos.x,-.92,.92):edgeX)*50+50)+'%';
   guideCross.style.top=((inFront?-clamp(pos.y,-.89,.89):Math.abs(tilt)>4?-Math.sign(tilt)*.81:0)*50+50)+'%';
   guideCross.dataset.aligned=String(aiming&&Math.abs(turn)<4&&Math.abs(tilt)<4);
  }
 }
 function requestCapture(){
  if(!open||job||!review.hidden||!albumPanel.hidden||!activeScene())return false;
  if(albumDraft||nextStore){write(albumDraft?'仍有一张仅在本页暂存；请先导出备份，再删除暂存后继续拍摄。':'本机相册正在保存上一张，请稍等。');return false;}
  const duration=state.shutter*1000;
  if(kind==='plain')write('兼容模式：只会保存当前画面，不会累积曝光。');
  else write(duration<200?'正在拍摄…':'相机位置锁定，正在记录长曝光。');
  job={phase:'start',duration,interval:0,progress:0,start:0,last:0,weight:0,count:0,next:0,current:0};
  drag=null;exposeControls();return true;
 }
 function updateProgress(j,now){
  j.progress=clamp((now-j.start)/j.duration,0,1);progress.value=j.progress;
  $('[data-countdown]').textContent=(Math.max(0,j.duration-(now-j.start))/1000).toFixed(1)+' 秒';
 }
 function encodeFrame(size,j){
  const track=++encodeId;const dims={width:size.w,height:size.h};
  const img=document.createElement('canvas');Object.assign(img,dims);
  const ctx=img.getContext('2d',{alpha:false});
  if(!ctx){abortShot('设备无法保存照片。');return;}
  // The framebuffer is copied immediately after this frame (no preserveDrawingBuffer).
  // WebGL draws only the scene + shader postprocessing, never any DOM/HUD.
  try {ctx.drawImage(canvas,size.x,size.H-size.y-size.vh,size.vw,size.vh,0,0,dims.width,dims.height);}
  catch{abortShot('无法从渲染画面保存照片，请再试一次。');return;}
  j.phase='encode';freePing();exposeControls();
  const info=context(),created=Date.now();
  const id=globalThis.crypto?.randomUUID?.()??('photo-'+created+'-'+Math.random().toString(36).slice(2));
  const finished={...dims,id,created,sceneId:info.id??null,sceneTitle:info.title??'莆田漫游',stationId:stationEnabled?station?.id??null:null,
   ratio:state.ratio,frames:j.count||1,shutter:state.shutter,shutterSec:state.shutter,focal:state.focal,aperture:state.aperture,focus:state.focus,ev:state.ev,
   position:photoCam.position.toArray(),quaternion:photoCam.quaternion.toArray(),focusLocked:state.focusLocked,exposureSeconds:j.elapsed??0};
  const callback=blob=>{
   if(track!==encodeId||!open)return;
   if(!blob){abortShot('图片编码失败，请再试一次。');return;}
   job=null;revoke();const ext=blob.type==='image/png'?'png':'jpg';
   const date=new Date(created).toISOString().replace(/[-:]|\..+$/g,'').replace('T','-');
   lastCapture={...finished,size:blob.size,type:blob.type};
   const rec={...finished,blob,fileName:`莆田漫游_${date}.${ext}`};
   reviewOrigin='camera';showReview(rec,'正在写入本机相册…');exposeControls();write('照片已生成');
   try{onCapture({...lastCapture});}catch{} // Scene feedback can never block local export.
   const thumb=document.createElement('canvas'),scale=Math.min(1,300/Math.max(img.width,img.height));
   thumb.width=Math.max(1,Math.round(img.width*scale));thumb.height=Math.max(1,Math.round(img.height*scale));
   const small=thumb.getContext('2d',{alpha:false});
   nextStore=rec.id;
   const store=thumbBlob=>{
    album.put({...rec,thumb:thumbBlob??null}).then(dest=>{
     nextStore=null;if(dest==='full')albumDraft=rec;
     if(lastCapture?.id===rec.id&&reviewOrigin==='camera'){
      $('[data-storage-note]').textContent=dest==='local'?'已存入本机相册，不会上传。':dest==='session'?'本机存储不可用或已满：仅在本次页面保留，请导出。':'相册已满：这一张保留在本页，请先导出或删除。';
     }
     if(!albumPanel.hidden)renderAlbum();
    });
   };
   if(small){small.drawImage(img,0,0,thumb.width,thumb.height);try{thumb.toBlob(store,'image/jpeg',.72);}catch{store(null);}}else store(null);
  };
  try{img.toBlob(callback,'image/jpeg',.945)}catch{abortShot('设备无法编码照片，请再试一次。');}
 }
 function render(now=performance.now()){
  const world=activeScene();if(!open||!world)return false;
  if(!review.hidden||!albumPanel.hidden)return true;
  const old=renderer.getRenderTarget();
  try{
   const size=targets();if(!size)return false;
   if(mobile()&&!job&&!focusPending&&now-lowLast<31)return true;
   lowLast=now;lens(size);
   let j=job;
   if(j?.phase==='start'){
    if(j.duration>=200&&colors){
     try{
      const opt={type:kind==='depth'?T.HalfFloatType:T.UnsignedByteType,depthBuffer:false};
      ping=[new T.WebGLRenderTarget(size.w,size.h,opt),new T.WebGLRenderTarget(size.w,size.h,opt)];
      for(const framebuffer of ping){
       renderer.initRenderTarget(framebuffer);renderer.setRenderTarget(framebuffer);
       const gl=renderer.getContext();
       if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('无可用曝光帧缓冲');
      }
      const n=Math.min(mobile()?20:32,Math.max(3,Math.floor(j.duration/50)+1));
      j.phase='collect';j.start=now;j.interval=j.duration/(n-1);j.next=now;exposeControls();
     }catch{freePing();j.phase='instant';write('设备不支持帧累积；将保存单帧。');}
    }else j.phase='instant';
   }
   if(j?.phase==='collect'&&ping){
    const ending=now>=j.start+j.duration;
    if(now>=j.next||j.count===0||ending){
     raster(world);sampleFocus(world);
     const writeTo=1-j.current;
     const t=Math.min(now,j.start+j.duration),weight=j.count===0?j.interval*.5:Math.max(0,t-j.last);
     j.last=t;j.weight+=weight;j.count++;
     dofU.prior.value=ping[j.current].texture;dofU.blendSample.value=j.count===1?1:weight/j.weight;dofU.accumulate.value=true;
     pass(dof,ping[writeTo]);j.current=writeTo;
     j.next=j.start+j.interval*(1+Math.floor((now-j.start)/j.interval));
    }
    displayU.col.value=ping[j.current].texture;present(size,()=>pass(display,null));updateProgress(j,now);
    if(ending){j.elapsed=(now-j.start)/1000;encodeFrame(size,j);}
   }else if(colors){
    raster(world);sampleFocus(world);
    dofU.accumulate.value=false;present(size,()=>pass(dof,null));
    if(j?.phase==='instant')encodeFrame(size,j);
   }else{
    sampleFocus(world);renderer.setRenderTarget(null);
    const exposure=renderer.toneMappingExposure;
    renderer.toneMappingExposure=exposure*effect();
    try{present(size,()=>renderer.render(world,photoCam));}finally{renderer.toneMappingExposure=exposure;}
    if(j?.phase==='instant')encodeFrame(size,j);
   }
  }finally{renderer.setRenderTarget(old);}
  return true;
 }
 function snapshot(){
  return {open,clean,mode:kind,settings:{...state},focusSource,progress:job?.progress??null,phase:job?.phase??null,
   image:lastCapture,albumOpen:!albumPanel.hidden,albumStatus:album.status,stationId:stationEnabled?station?.id??null:null,
   position:photoCam.position.toArray(),quaternion:photoCam.quaternion.toArray(),
   fov:photoLens(state.focal,currentSize?.aspect??photoCam.aspect),frame:currentSize?{...currentSize}:null};
 }
 function setClean(hidden){
  clean=hidden;ui.classList.toggle('pm-clean',hidden);
  $('[data-show]').hidden=!hidden;$('[data-hide]').setAttribute('aria-pressed',String(hidden));
 }
 function openPhoto(){
  if(open)return true;
  const c=originalCamera();if(!activeScene()||!c?.isPerspectiveCamera)return false;
  c.updateWorldMatrix(true,false);photoCam.copy(c,false);photoCam.clearViewOffset();
  photoCam.zoom=1;c.getWorldPosition(photoCam.position);c.getWorldQuaternion(photoCam.quaternion);
  photoCam.rotation.order='YXZ';lookEuler.setFromQuaternion(photoCam.quaternion,'YXZ');
  photoCam.matrixAutoUpdate=true;photoCam.updateMatrixWorld(true);lowLast=-Infinity;
  Object.assign(state,{focal:35,aperture:5.6,shutter:1/125,ev:0,focus:8,focusLocked:false});focusSource='default';lastCapture=null;kind='depth';clean=false;setClean(false);reflect();
  lastFocusEl=document.activeElement;ui.hidden=false;open=true;refreshStations();
  focusPending=[.5,.5];review.hidden=true;
  write('35 mm 等效焦距 · 点按画面对焦');
  try{onOpen();}catch(error){closePhoto();throw error;}
  $('[data-take]').focus({preventScroll:true});return true;
 }
 function closePhoto(){
  if(!open)return;
  open=false;abortShot();disposeTargets();revoke();hideAlbum(false);stationEnabled=false;stationPanel.hidden=true;guideCross.hidden=true;$('[data-tools]').open=false;
  review.hidden=true;ui.hidden=true;badge.hidden=true;drag=null;
  clearTimeout(flash);focusPending=null;
  if(lastFocusEl?.isConnected)lastFocusEl.focus({preventScroll:true});
  lastFocusEl=null;onClose();
 }
 const listen=new AbortController(), options={signal:listen.signal};
 ui.addEventListener('pointerdown',e=>e.stopPropagation(),options);
 ui.addEventListener('pointermove',e=>e.stopPropagation(),options);
 ui.addEventListener('pointerup',e=>e.stopPropagation(),options);
 const mapping={focal:v=>v,aperture:v=>APERTURES[v],shutter:v=>SHUTTERS[v],ev:v=>v};
 ui.querySelectorAll('input').forEach(i=>i.addEventListener('input',()=>setSettings({[i.name]:mapping[i.name](+i.value)}),options));
 const evSlider=$('input[name=ev]');evSlider.step='.25';
 $('[data-grid]').onclick=()=>setSettings({grid:!state.grid});
 $('[data-level]').onclick=()=>setSettings({level:!state.level});
 $('[data-focus-frame]').onclick=()=>setSettings({focusFrame:!state.focusFrame});
 $('[data-focus-lock]').onclick=()=>{
  const locked=!state.focusLocked;setSettings({focusLocked:locked});
  write(locked?'焦点已锁定 · '+state.focus.toFixed(2)+' m':'焦点已解锁，可以点按重新对焦。');
 };
 ui.querySelectorAll('[data-ratio]').forEach(n=>{n.onclick=()=>setSettings({ratio:n.dataset.ratio});});
 $('[data-hide]').onclick=()=>{$('[data-tools]').open=false;setClean(true);$('[data-show]').focus({preventScroll:true});};
 $('[data-show]').onclick=()=>{setClean(false);$('[data-hide]').focus({preventScroll:true});};
 $('[data-exit]').onclick=closePhoto;$('[data-take]').onclick=requestCapture;$('[data-refocus]').onclick=()=>focusAt(.5,.5);
 $('[data-retake]').onclick=retake;$('[data-cancel]').onclick=()=>abortShot('已取消曝光。');
 $('[data-album-open]').onclick=e=>showAlbum(e.currentTarget);
 $('[data-review-album]').onclick=e=>showAlbum(e.currentTarget);
 $('[data-album-close]').onclick=()=>hideAlbum();
 $('[data-delete-cancel]').onclick=()=>confirmDelete(null);
 $('[data-delete-commit]').onclick=eraseConfirmed;
 $('[data-station-toggle]').onclick=e=>{
  stationEnabled=!stationEnabled;stationPanel.hidden=!stationEnabled;
  e.currentTarget.setAttribute('aria-pressed',String(stationEnabled));guideCross.hidden=!stationEnabled;updateStation();
 };
 $('[data-station-lens]').onclick=()=>{if(station){setSettings({focal:station.focal,ratio:station.ratio});write('已套用建议取景尺寸；相机位置未改变。');}};

 $('[data-local-share]').onclick=async()=>{
  if(!savedBlob||!navigator.share)return;
  try{await navigator.share({files:[savedBlob]});}
  catch(error){if(error?.name!=='AbortError')write('未能打开系统菜单，仍可长按或下载照片。');}
 };
 finder.addEventListener('pointerdown',e=>{
  if(job||!review.hidden||!albumPanel.hidden||drag||e.button!==0)return;
  e.preventDefault();finder.setPointerCapture?.(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false};
 },options);
 finder.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;
  const angle=photoCam.fov*Math.PI/180/Math.max(150,finder.clientHeight);
  lookEuler.y-=(e.clientX-drag.lastX)*angle;
  lookEuler.x=clamp(lookEuler.x-(e.clientY-drag.lastY)*angle,-1.45,1.45);
  photoCam.quaternion.setFromEuler(lookEuler);
  drag.lastX=e.clientX;drag.lastY=e.clientY;drag.moved=true;
 },options);
 finder.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag;drag=null;
  if(!d.moved){const r=finder.getBoundingClientRect();focusAt((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);}
 },options);
 finder.addEventListener('pointercancel',()=>{drag=null},options);
 window.addEventListener('keydown',e=>{
  if(!open||e.isComposing)return;
  if(e.code==='Escape'){
   e.preventDefault();e.stopImmediatePropagation();
   if(job)abortShot('已取消拍摄。');else if(!albumPanel.hidden){if(deleteId)confirmDelete(null);else hideAlbum();}else if(!review.hidden)retake();else if($('[data-tools]').open)$('[data-tools]').open=false;else closePhoto();return;
  }
  if(e.code==='Tab'){
   const focusable='button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),summary';
   const modal=!albumPanel.hidden?albumPanel:!review.hidden?review:ui;
   const query=focusable;
   const allowed=[...modal.querySelectorAll(query)].filter(n=>n.getClientRects().length);
   const at=allowed.indexOf(document.activeElement);
   if(allowed.length&&((!e.shiftKey&&at>=allowed.length-1)||(e.shiftKey&&at<=0)||at<0)){
    e.preventDefault();allowed[e.shiftKey?allowed.length-1:0].focus();
   }
   return;
  }
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||!review.hidden||!albumPanel.hidden)return;
  if(e.code==='KeyH'&&!job&&!e.target?.closest?.('input,textarea,select')){
   e.preventDefault();setClean(!clean);return;
  }
  if(e.target?.closest?.(keyboardTarget))return;
  if(e.code==='Space'){e.preventDefault();e.stopImmediatePropagation();requestCapture();}
 },{...options,capture:true});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&job?.phase==='collect')abortShot('切到后台，已取消这次曝光。');
 },options);
 reflect();
 return {open:openPhoto,close:closePhoto,isOpen:()=>open,render,setSettings,focusAt,capture:requestCapture,cancel:()=>abortShot('已取消曝光。'),snapshot,
  dispose(){closePhoto();listen.abort();quad.geometry.dispose();dof.dispose();display.dispose();readDepth.dispose();ui.remove();}};
}

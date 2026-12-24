const KEY='putianScreenSession';
const states={
 off:{name:'进入全屏',label:'全屏',help:'全屏浏览景区'},
 native:{name:'退出全屏',label:'退出全屏',help:'退出全屏（Esc 或系统返回）'},
 viewport:{name:'退出沉浸显示',label:'退出沉浸',help:'浏览器不支持网页全屏；退出沉浸显示'}
};

// Only user activation can enter. No storage, external communication or focus lock.
export function initScreenMode({buttons,blocked=()=>false,prepare=()=>{},resized=()=>{}}){
 const root=document.documentElement,d=document,w=window,history=w.history;
 const ui=[...buttons].filter(Boolean);
 const message=d.querySelector('#screenAnnounce');
 const token=globalThis.crypto?.randomUUID?.()??Math.random().toString(36).slice(2);
 let mode='off',pending=false,unwinding=false,owned=false,exitOnArrival=false,time=0;
 const nativeElement=()=>d.fullscreenElement??d.webkitFullscreenElement??null;
 const request=()=>d.fullscreenEnabled!==false&&typeof root.requestFullscreen==='function'?root.requestFullscreen:
  d.webkitFullscreenEnabled!==false&&typeof root.webkitRequestFullscreen==='function'?root.webkitRequestFullscreen:null;
 const exit=()=>d.fullscreenElement===root?(d.exitFullscreen??d.webkitExitFullscreen):(d.webkitExitFullscreen??d.exitFullscreen);
 function announce(text){if(message&&message.textContent!==text)message.textContent=text;}
 function keepBack(){
  try{
   if(history.state?.[KEY]===token)return;
   history.pushState({...(history.state??{}),[KEY]:token},'',location.href);
  }catch{} // file/WebView policy may block history; explicit exit and Escape remain.
 }
 function releaseBack(){
  if(history.state?.[KEY]!==token)return;
  try{
   unwinding=true;history.back();
   w.setTimeout(()=>{unwinding=false;},550);
  }catch{unwinding=false;}
 }
 function fit(){
  const v=w.visualViewport;
  const covered=mode==='viewport'&&v&&Math.abs(v.scale-1)<.01?
   Math.min(Math.max(0,w.innerHeight-v.height-v.offsetTop),w.innerHeight*.46):0;
  if(covered>0)root.style.setProperty('--screen-covered-bottom',Math.round(covered)+'px');
  else root.style.removeProperty('--screen-covered-bottom');
 }
 function draw(){
  root.dataset.screenMode=mode;
  const s=states[mode];
  for(const button of ui){
   button.dataset.mode=mode;button.disabled=pending;
   button.setAttribute('aria-pressed',String(mode!=='off'));
   button.setAttribute('aria-label',s.name);button.title=s.help;
   const label=button.querySelector('[data-screen-label]');if(label)label.textContent=s.label;
  }
  fit();
 }
 function determine(next){
  const was=mode;if(next===was){draw();return;}
  mode=next;
  if(was==='off'&&next!=='off')keepBack();
  if(next==='off')releaseBack();
  draw();w.requestAnimationFrame(resized);
 }
 function completed(next){
  clearTimeout(time);pending=false;
  determine(next);
  if(next==='viewport')announce('已开启沉浸显示，浏览器栏可能仍显示。');
  else if(next==='native')announce('已进入全屏。');
  else announce('已返回普通显示。');
 }
 function changed(){
  if(nativeElement()===root&&owned){
   if(exitOnArrival){
    owned=false;exitOnArrival=false;try{Promise.resolve(exit()?.call(d)).catch(()=>{});}catch{}
    return;
   }
   completed('native');
  }else if(mode==='native'){
   owned=false;exitOnArrival=false;completed('off');
  }
 }
 function tryEnter(){
  const candidate=request();
  if(!candidate){owned=false;completed('viewport');return;}
  if(nativeElement()&&nativeElement()!==root){announce('另一个内容正在使用全屏。');return;}
  pending=true;owned=true;exitOnArrival=false;draw();
  const fallback=failed=>{
   if(nativeElement()===root){changed();return;}
   if(failed)owned=false;
   if(pending)completed('viewport');
  };
  // Safari's prefixed function is not required to return a promise.
  // A slow native entry must not strand the exit button in viewport mode.
  time=w.setTimeout(()=>fallback(false),1000);
  try{
   Promise.resolve(candidate.call(root)).then(()=>{if(nativeElement()===root)changed();}).catch(()=>fallback(true));
  }catch{fallback(true);}
 }
 function leave(){
  if(mode==='viewport'){exitOnArrival=owned;completed('off');return;}
  if(mode!=='native'||!owned)return;
  if(nativeElement()!==root){completed('off');return;}
  const quit=exit();
  if(typeof quit!=='function'){announce('请使用系统全屏退出控件。');return;}
  pending=true;draw();
  const restore=()=>{
   clearTimeout(time);pending=false;draw();
   if(nativeElement()!==root)changed();else announce('请使用系统全屏退出控件。');
  };
  time=w.setTimeout(restore,1100);
  try{Promise.resolve(quit.call(d)).then(()=>{if(nativeElement()!==root)changed();}).catch(restore);}catch{restore();}
 }
 function toggle(){
  if(blocked()||unwinding||pending)return;
  prepare();
  if(mode==='off')tryEnter();else leave();
 }
 for(const button of ui)button.addEventListener('click',toggle);
 for(const name of ['fullscreenchange','webkitfullscreenchange'])d.addEventListener(name,changed);
 w.addEventListener('popstate',()=>{
  unwinding=false;
  if(mode!=='off'&&history.state?.[KEY]!==token)leave();
  // Going forward to an old same-page marker must not re-enter fullscreen.
  else if(mode==='off'&&history.state?.[KEY]===token){
   try{const state={...history.state};delete state[KEY];history.replaceState(state,'',location.href);}catch{}
  }
 });
 w.addEventListener('keydown',e=>{
  if((e.code!=='Escape'&&e.key!=='Escape')||e.defaultPrevented||mode==='off'||blocked()||d.pointerLockElement||pending)return;
  e.preventDefault();e.stopImmediatePropagation();leave();
 },true);
 w.addEventListener('resize',fit,{passive:true});
 w.visualViewport?.addEventListener('resize',fit,{passive:true});
 w.visualViewport?.addEventListener('scroll',fit,{passive:true});
 draw();
 return {snapshot:()=>({mode,pending,realFullscreen:nativeElement()===root})};
}

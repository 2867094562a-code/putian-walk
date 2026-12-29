import {tasks,days,lantern,dreams,wishes} from './catalog.js';
import {digits,art,apu,mountain,ticket,back,pin,soundIcon} from './art.js';
import {journal,tickets} from './state.js';
import {storyWorld} from './world.js';
import {storySound} from './sound.js';
import {context} from './interact.js';
import {activities} from './tasks.js';
import {makeReceipt} from './receipt.js';
import baseCss from './shell.css';
import css from './seven.css';
import playCss from './play.css';

const action=(key,label,cls='')=>`<button type="button" class="q-btn ${cls}" data-go="${key}">${label}</button>`;
const primary=(key,label)=>action(key,label,'q-main');
const nav=(key,icon,title)=>`<button class="q-nav" data-go="${key}" aria-label="${title}" title="${title}">${icon}</button>`;
const current=run=>tasks[Math.min(run.scores.length,tasks.length-1)];
const dayNumber=i=>'一二三四五六七'[i];
const completed=run=>run.scores.length===tasks.length;
const memory=(run,day)=>{
 if(day.index===0)return '除夕选了 '+lantern(run.lamp).name;
 if(day.index===3)return dreams[run.dream][2];
 if(day.index===4)return '你说　“'+wishes[run.wish]+'”';
 return day.route;
};
function stampLine(run){
 return `<div class="q-seals">${days.map(d=>`<span class="${d.end<=run.scores.length?'q-earned':''}">${d.date}</span>`).join('')}</div>`;
}
function motif(run,item){
 const id=item.number===29?dreams[run.dream][1]:item.icon;
 return art(id,run.lamp);
}
function pass(run,day){
 const bag=tasks.slice(day.start-1,Math.min(run.scores.length,day.end));
 const collected=run.scores.length>=day.end;
 return `<div class="q-ticket">
 <div class="q-pass-title">${ticket}<span>七日莆田 · ${collected?'日票':'年货担'}</span><b>${digits(day.index+1)} / 07</b></div>
 <div class="q-pass-body">
 <div class="q-pass-date">${day.full}</div><strong>${day.title}</strong>
 <p>${collected?day.quote:day.route}</p><em>${collected?memory(run,day):'这一天收集了 '+bag.length+' 件纪念物'}</em>
 <div class="q-bag-items">${bag.map(v=>`<span>${motif(run,v)}<small>${v.reward}</small></span>`).join('')}</div>
 </div></div>`;
}

export function mountSeven(deps){
 const {game,enter,leave}=deps,book=journal(),world=storyWorld(deps),sound=storySound(game);
 const style=document.createElement('style');style.textContent=baseCss+'\n'+css+'\n'+playCss;document.head.append(style);
 const q=document.createElement('dialog');q.id='seven';q.setAttribute('aria-label','七日莆田 · 过大年');
 q.innerHTML=`<div class="q-shell">
  <div class="q-top">
   ${nav('pause',back,'暂停与返回')}<div class="q-progress"></div>
   <div class="q-nav-end">
    ${nav('mute',soundIcon(false),'关闭声音')}
    ${action('look','看景','q-nav')+action('map',ticket+'路引','q-nav')}
   </div>
  </div>
  <div class="q-panel" tabindex="-1"></div>
  <div class="q-look-hint" hidden>
   <div class="q-sights" hidden>${action('summit','山顶石像')+action('altar','殿内坐像')}</div>
   ${primary('look','继续闯关')}</div>
  </div>
  <div class="q-overlay" hidden></div>
  <div class="q-loading" hidden>${art('lantern')}<strong></strong></div><div class="q-fade"></div>`;
 document.body.append(q);
 const find=s=>q.querySelector(s),panel=find('.q-panel'),overlay=find('.q-overlay'),
   top=find('.q-progress'),shell=find('.q-shell'),loading=find('.q-loading'),lookHint=find('.q-look-hint'),
   home=document.getElementById('sevenEnter'),route=document.getElementById('sevenPassport'),
   toast=document.getElementById('sevenFinished'),mute=find('[data-go="mute"]');
 let task=null,playing=null,origin=null,screen='',looking=false,loadingId=0,receiptRun=null,receipt=null,toastTimer,previousTime=0,anchor=null;
 function labels(){
  const n=book.run.scores.length,finished=completed(book.run);
  home.innerHTML=art('lantern',book.run.lamp)+`<span>${n?(finished?'我的七日路引':'继续闯关 · '+current(book.run).day.date):'七日闯关'}<small>${n?(finished?'日票与年货单':'已完成 '+n+' / 45 关'):'七日莆田 · 过大年'}</small></span><b>→</b>`;
  route.innerHTML=ticket+(finished?'我的路引':n?'继续闯关':'七日闯关');
  route.setAttribute('aria-label',finished?'我的路引，查看日票或保存年货单':n?'继续闯关，第'+(n+1)+'关':'进入七日闯关');
  mute.innerHTML=soundIcon(sound.muted());mute.title=sound.muted()?'开启声音':'关闭声音';
  mute.setAttribute('aria-label',mute.title);
 }
 function muteState(){
  const blocked=!!screen||looking||!loading.hidden||document.hidden;
  playing?.pause(blocked);sound.pause(blocked);previousTime=performance.now();
 }
 function layout(){
  const hidden=panel.hidden||!task,portrait=matchMedia('(orientation:portrait)').matches;
  world.frameCard(portrait||hidden?0:panel.offsetWidth,portrait&&!hidden?panel.offsetHeight:0);
 }
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(layout):null;
 observer?.observe(panel);
 window.addEventListener('resize',()=>{if(q.open)layout()});
 function modal(name,content){
  if(!screen&&task)anchor=document.activeElement;
  screen=name;overlay.hidden=false;q.dataset.view=name;
  muteState();
  overlay.innerHTML=`<div class="q-sheet q-${name}" tabindex="-1">${content}</div>`;
  overlay.firstElementChild.focus({preventScroll:true});overlay.scrollTop=0;
  shell.inert=true;shell.setAttribute('aria-hidden','true');
 }
 function closeModal(){
  overlay.hidden=true;overlay.replaceChildren();screen='';shell.inert=false;shell.removeAttribute('aria-hidden');
  q.dataset.view=playing?'task':'result';muteState();
  (anchor?.isConnected&&q.contains(anchor)?anchor:panel).focus({preventScroll:true});anchor=null;
 }
 const saveLine=()=>book.durable?'每关完成后保存在这个浏览器里':'本次进度只保留到关闭网页';
 function hub(){
  const run=book.run,n=run.scores.length,next=current(run),history=tickets(run).length,finished=completed(run);
  const header=`<div class="q-book-head"><div>${apu}</div><div><strong>七日莆田<span>·</span>过大年</strong><small>一座把年过两遍的城</small></div></div>`;
  const today=!finished&&n>=next.day.start;
  const bag=today?action('day'+next.day.index,'今日年货担 ↗','q-bag-link'):'年货担 '+n+' / 45';
  const intro=n?'日票 '+history+' / 7　 ·　'+bag: '我是阿莆。跟我回家过年，七天走完，就能自由逛六景。';
  modal('book',`<div class="q-book-hero">${header}<p>${intro}</p>${mountain}</div>
   <div class="q-book-body">
   <div class="q-route-days">${days.map(d=>{
    const done=d.end<=n,now=d.index===next.day.index&&!finished;
    const key=done?'day'+d.index:now?(playing?'resume':'play'):'';
    return `<button data-go="${key}" ${key?'':'disabled'} class="q-route-day ${now?'q-now':done?'q-taken':''}">
     ${art(d.icon,run.lamp)}<b>${d.date}</b><span>${d.title}<small>${d.route}</small></span>
     <em>${done?'日票 ↗':now?(task?'继续':'出发')+' →':digits(d.end-d.start+1)+' 关'}</em></button>`;
   }).join('')}</div>
   ${task?primary('resume','回到当前一关'):finished?primary('receipt','查看年货单'):primary('play',n?'继续第 '+(n+1)+' 关 · '+next.title:'从除夕出发　→')}
   <div class="q-links">${action('leave',task?'退出闯关':'返回地图','q-text')}
    ${finished?action('again','再过一次年','q-text'):action('about','怎么玩','q-text')}
    ${book.album&&!finished?action('receipt','上次年货单','q-text'):action('free','自由模式','q-text')}</div>
   <div class="q-saved">${saveLine()}</div></div>`);
 }
 function details(){
  modal('info',`<div class="q-heading">七日闯关</div>
   <p>七天共 45 关。完成当天的体验，就能在路引里收一张日票。每一关还会留下一个小物件。</p>
   <p>跟着阿莆的提示动手。可以用鼠标或触屏拖动，也能点选、用方向键调滑杆，按空格长按。听声任务都有画面提示。点“看景”可暂时收起任务。</p>
   <p>最后从十样特产里挑六样，生成可保存的年货单，自动回到自由模式。${saveLine()}，清理站点数据可能丢失。</p>
   <p>六景为艺术化重建。老宅、祖厅、寿堂和车站是故事布景。阿莆一家、手帐、灯阵与节拍玩法为创作，民俗随地方和家庭而异。</p>
   ${primary('map','收好路引')}`);
 }
 function viewTicket(index){
  const day=days[index];
  if(!day||book.run.scores.length<day.start)return;
  modal('passes',pass(book.run,day)+stampLine(book.run)+primary('map','返回七日路引'));
 }
 function pause(){
  if(!task||!loading.hidden)return;
  const n=book.run.scores.length;
  modal('pause',`<div class="q-eyebrow">${task.day.full} · 第 ${task.number} 关</div>
   <div class="q-heading">先歇一歇</div><p>已完成 ${n} / 45 关。${saveLine()}。退出时会保留已完成的关卡。</p>
   ${primary('resume','继续闯关')}
   ${playing?action('reset','重试这一关'):''}
   <div class="q-links">${action('leave','退出闯关','q-text')+action('free','去自由模式','q-text')}</div>`);
 }
 const sightings={summit:'湄洲岛 · 山顶石像',altar:'祖庙 · 天后殿'};
 let sight='';
 const afterVisit=()=>task.number===13?'summit':task.number===14?'altar':'';
 function focusView(key){
  sight=key;world.sight(key);
  top.querySelector('span').innerHTML=pin+(sightings[sight]||task.place);
  find('.q-sights').hidden=task.site!=='mazu';
  for(const id of Object.keys(sightings))find('[data-go="'+id+'"]').setAttribute('aria-pressed',id===sight);
 }
 function look(){
  if(!task||screen||!loading.hidden)return;
  looking=!looking;panel.hidden=looking;lookHint.hidden=!looking;
  find('.q-top [data-go="look"]').textContent=looking?'继续':'看景';muteState();layout();
  if(!looking)focusView(playing?'':afterVisit());
  (looking?lookHint.querySelector('[data-go="look"]'):panel).focus({preventScroll:true});
 }
 function header(){
  const d=task.day;
  top.innerHTML=`<b>${d.date} <em>${digits(task.number)} / 45</em></b><span>${pin}${task.place}</span>`;
  q.dataset.step=String(task.number);q.dataset.day=d.index+1;
  panel.dataset.task=task.number;
 }
 function dispose(){
  playing?.dispose();playing=null;sound.reset();find('.q-fade').classList.remove('q-dark');
 }
 function result({title,grade,selection,detail}){
  const n=task.number;
  if(!book.complete(n,grade,selection))return;
  dispose();labels();
  const now=book.run,day=task.day,next=tasks[n],atEnd=n===day.end;
  if(completed(now)){finish();return}
  q.dataset.view='result';focusView(afterVisit());
  const score=['跟着学会','稳稳过关','顺利过关'][grade];
  const head=`<div class="q-reward">${motif(now,task)}<div><span>${score} · 收下${task.reward}</span>
    <strong>${title}</strong></div><b>成</b></div>`;
  const body=`<p class="q-outro">${detail}${task.outro}</p>`;
  const end=atEnd?`<div class="q-new-day">
   <span>${ticket}第${dayNumber(day.index)}张日票 · ${day.date}</span><strong>${day.quote}</strong>
   ${day.index===3?'<em>票背　'+memory(now,day)+'</em>':''}${stampLine(now)}</div>`:'';
  panel.innerHTML=`<div class="q-card q-result">${head}${body}${end}
   <div class="q-row">${grade<2?action('retry','再试一次'):''}
    ${primary('next',atEnd?'前往'+next.day.date+' · '+next.day.title+'　→':'下一关 · '+next.title+'　→')}</div>
   <div class="q-saved">${book.durable?'已保存 · '+n+' / 45 关':saveLine()}</div></div>`;
  panel.scrollTop=0;panel.focus({preventScroll:true});layout();
 }
 function load(number){
  const next=tasks[number-1];
  if(!next||number>book.run.scores.length+1)return;
  find('.q-top [data-go="look"]').textContent='看景';
  const newLocation=task?.site!==next.site;
  dispose();task=next;looking=false;panel.hidden=lookHint.hidden=true;
  overlay.hidden=true;overlay.replaceChildren();screen='';shell.inert=false;shell.removeAttribute('aria-hidden');anchor=null;
  q.dataset.view='loading';header();
  const id=++loadingId;
  const play=()=>{
   if(!q.open||id!==loadingId)return;
   try{
    world.show(task);focusView('');
    const part=number-task.day.start+1,total=task.day.end-task.day.start+1;
    const token=number>3?art('lantern',book.run.lamp):apu;
    panel.innerHTML=`<div class="q-card q-challenge">
     <div class="q-card-head"><h2>${task.title}</h2><span>${task.day.date} · ${part} / ${total}</span></div>
     <div class="q-talk"><div>${token}</div><p><b>阿莆</b> ${task.intro}</p></div>
     <div class="q-task"></div><div class="q-tip" role="status"></div></div>`;
    playing=context({root:panel.querySelector('.q-task'),tip:panel.querySelector('.q-tip'),task,run:book.run,world,sound,commit:result});
    activities[number-1](playing);
    q.dataset.view='task';panel.scrollTop=0;panel.hidden=false;loading.hidden=true;muteState();layout();
    panel.focus({preventScroll:true});
   }catch(e){recover(e)}
  };
  if(newLocation){
   loading.querySelector('strong').textContent=next.place;loading.hidden=false;muteState();
   requestAnimationFrame(()=>requestAnimationFrame(play));
  }else play();
 }
 function recover(e){
  console.error(e);world.reset();dispose();loading.hidden=true;
  modal('info','<div class="q-heading">这一站暂时没能打开</div><p>已完成的关卡仍在，可以重新进入。</p>'+
   primary('reset','重进这一站')+action('leave','返回地图'));
 }
 function prepareReceipt(){
  const album=book.album;
  if(receiptRun!==album||!receipt){
   receiptRun=album;receipt=makeReceipt(album);
   receipt.catch(()=>{if(receiptRun===album)receipt=null});
  }
  return receipt;
 }
 function openReceipt(){
  if(!book.album)return;
  modal('souvenir',`<div class="q-heading">莆田年货单</div>
   <div class="q-poster"><p>正在绘制你的年货单…</p></div>
   <div class="q-row">${action('map','返回路引')}<a class="q-btn q-main" hidden download="七日莆田-我的年货单.png">保存图片</a></div>
   <div class="q-saved">手机上也可以长按图片保存</div>`);
  const host=find('.q-poster'),link=find('a');
  prepareReceipt().then(data=>{
   if(!host.isConnected)return;
   const image=new Image();image.src=data;image.alt='莆田年货单 · 七张日票，六件特产和我的围炉留话。';
   host.replaceChildren(image);link.href=data;link.hidden=false;
  }).catch(()=>{
   if(host.isConnected)host.innerHTML='<p>浏览器暂时无法绘制年货单，可以返回路引重试。</p>';
  });
 }
 function finish(){
  exit(true);
  prepareReceipt();
  toast.hidden=false;toastTimer=setTimeout(()=>toast.hidden=true,11500);
 }
 function exit(toFree=false){
  if(!q.open)return;
  ++loadingId;dispose();world.reset();sound.close();
  task=null;looking=false;screen='';panel.replaceChildren();overlay.replaceChildren();
  shell.inert=false;shell.removeAttribute('aria-hidden');loading.hidden=overlay.hidden=lookHint.hidden=true;
  delete q.dataset.step;delete q.dataset.day;q.close();
  const restore=origin==='routes'||toFree;
  leave(restore);labels();(restore?route:home).focus({preventScroll:true});
 }
 function open(toReceipt=false){
  if(q.open)return;
  origin=enter();if(!origin)return;
  clearTimeout(toastTimer);toast.hidden=true;panel.hidden=true;labels();q.showModal();
  if(toReceipt&&book.album)openReceipt();else hub();
 }
 const actions={
  play:()=>load(book.run.scores.length+1),map:hub,pause,look,about:details,
  summit:()=>focusView(sight==='summit'?'':'summit'),altar:()=>focusView(sight==='altar'?'':'altar'),
  resume:closeModal,free:()=>exit(true),leave:()=>exit(false),receipt:openReceipt,
  next:()=>load(book.run.scores.length+1),reset:()=>load(task.number),retry:()=>load(task.number),
  mute:()=>{sound.toggle();labels()},
  again:()=>modal('confirm','<div class="q-heading">再过一次年</div><p>从除夕重新走一遍。上次年货单会保留到下一次通关。</p>'+
   primary('restart','重新从除夕开始')+action('map','先留在路引里')),
  restart:()=>{book.replay();labels();load(1)}
 };
 // Dropping a token and lifting a finger may both happen as the page
 // switches to the reward. Navigation needs a press on that same control.
 let pressedNav=null;
 q.addEventListener('pointerdown',e=>{if(e.isPrimary)pressedNav=e.target.closest('button[data-go]')},true);
 q.addEventListener('click',e=>{
  const node=e.target.closest('button[data-go]');
  if(e.detail&&window.PointerEvent&&node!==pressedNav)return;
  if(!node||node.disabled||!loading.hidden)return;
  const key=node.dataset.go;
  if(/^day[0-6]$/.test(key))viewTicket(Number(key.slice(3)));
  else actions[key]?.();
 });
 q.addEventListener('cancel',e=>{
  e.preventDefault();
  if(!loading.hidden){exit();return}
  if(['book','pause'].includes(screen)){if(task)closeModal();else exit()}
  else if(screen)hub();else if(looking)look();else pause();
 });
 for(const event of ['pointerdown','keydown','click'])q.addEventListener(event,()=>sound.wake(),{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{
  if(!q.open)return;
  if(document.hidden&&playing&&!screen&&!looking)pause();
  muteState();
 });
 window.addEventListener('blur',()=>{if(q.open&&playing&&!screen&&!looking&&loading.hidden)pause()});
 home.onclick=()=>open();route.onclick=()=>open();
 toast.querySelector('[data-album]').onclick=()=>open(true);
 toast.querySelector('[data-dismiss]').onclick=()=>{toast.hidden=true};
 labels();
 return {get active(){return q.open},frame(dt,now){
   const ms=Math.max(0,Math.min(340,now-previousTime));previousTime=now;
   if(document.hidden)return;
   try{
    if(playing&&!screen&&!looking&&loading.hidden)playing.tick(ms);
    if(q.open&&task&&loading.hidden)world.render(dt,!!screen);
   }catch(e){recover(e)}
 }};
}

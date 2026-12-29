import {mountPostcard,stampBook} from './travel-card.js';
import {fieldStory,photoShelf,oldTown} from './field-guide.js';
import {visitNotes,readVisitNote,visitAnchor} from './local-visit-notes.js';

const legacyKey='putian-trip-v12';
const journalKey='putian-field-notes-v16';
const journalLimit=24;
const sceneNames={mazu:'妈祖祖庙',xinghua:'兴化府',guanghua:'南山广化寺',shaolin:'莆田南少林',jiulihu:'九鲤湖',mulan:'木兰陂'};

export function normalizeJournal(raw){
 const seen=new Set(),entries=[];
 for(const row of Array.isArray(raw?.entries)?raw.entries:[]){
  if(!row||!readVisitNote(row.id)||seen.has(row.id)||!Number.isFinite(row.time)||row.time<=0||row.time>8640000000000000)continue;
  seen.add(row.id);entries.push({id:row.id,time:row.time});if(entries.length>=journalLimit)break;
 }
 return {entries};
}

export function initJourney({getScene,getPose,visible,prepare,onClose,goToEntry,showIsland,seeStatues,meta,narrator,capture,getPhotos,getReading}){
 const book=stampBook(),drafts=new Map();
 let shop=null;
 let journal={entries:[]},selected='here',pin=null,scope='',feedback='';
 // The old key stored automatic achievements and quiz rewards only. Photos,
 // avatar choices, room preferences and user-saved photos have separate stores.
 try{localStorage.removeItem(legacyKey);journal=normalizeJournal(JSON.parse(localStorage.getItem(journalKey)))}catch{}
 const start=document.createElement('button');
 start.id='journeyButton';start.className='glass';start.type='button';start.textContent='手记';start.hidden=true;
 start.setAttribute('aria-label','游览手记');start.setAttribute('aria-haspopup','dialog');
 document.getElementById('actions').insertBefore(start,document.getElementById('sound'));
 const hint=document.createElement('div');hint.id='journeyHint';hint.className='glass';hint.hidden=true;hint.setAttribute('aria-hidden','true');
 document.getElementById('orientation').after(hint);
 const panel=document.createElement('dialog');
 panel.id='journeyPanel';panel.setAttribute('aria-labelledby','journeyTitle');
 const make=(tag,cls,label,parent)=>{
  const e=document.createElement(tag);if(cls)e.className=cls;if(label)e.textContent=label;
  parent?.append(e);return e;
 };
 const frame=make('div','jr-frame','',panel),head=make('div','jr-head','',frame);
 const eyebrow=make('div','jr-eyebrow','走进莆田 / 自由游览',head);
 const title=make('h2','','游览手记',head);title.id='journeyTitle';
 const close=make('button','jr-close','关闭',head);close.type='button';
 const body=make('div','jr-body','',frame),announce=make('div','hud-sr-only','',frame);
 announce.setAttribute('role','status');document.body.append(panel);
 function save(){try{localStorage.setItem(journalKey,JSON.stringify(journal));return true}catch{return false}}
 function action(container,label,handler,kind='jr-action',key=''){
  const b=make('button',kind,label,container);b.type='button';b.onclick=handler;if(key)b.dataset.jrKey=key;return b;
 }
 function say(text){feedback=text;announce.textContent=text;}
 function listen(row,text,id){
  const b=action(row,'朗读',()=>{
   if(b.dataset.reading==='true'){narrator.stop();return}
   const end=error=>{
    b.textContent='朗读';b.dataset.reading='false';detail.textContent=error;
    if(error)announce.textContent=error;
   };
   detail.textContent='';
   b.dataset.reading='true';b.textContent='停止朗读';
   const error=narrator.say(text,end);if(error)end(error);
  },'jr-listen',id+'-read');
  const detail=make('small','jr-voice-hint','',row);
 }
 function entries(scene){
  const go=id=>{
   if(!goToEntry(id)){feedback='落脚处有遮挡，请先回到步道。';render();return}
   pin=null;panel.close();
  };
  if(scene.stop){
   const step=scene.stop,ferry=step.kind==='ferry';
   const row=make('div','jr-transit','',body);
   const info=make('div','','',row);
   make('small','','下一程',info);
   make('strong','',(ferry?step.line:step.line+' 路')+' · 往'+step.direction,info);
   action(row,ferry?'去码头 →':'去站台 →',()=>go('station'),'jr-primary','station');
  }
  if(scene.id==='mazu'&&showIsland){
   const inset=make('section','jr-coast','',body);
   const row=make('div','jr-coast-head','',inset);
   make('strong','','湄洲岛 · 祖庙与海滩',row);
   action(row,'全岛鸟瞰',()=>{panel.close();showIsland()},'jr-primary','island');
   if(scene.coast){
    const shortcuts=make('div','jr-note-actions','',inset);
    if(seeStatues)action(shortcuts,'近看妈祖像',()=>{panel.close();seeStatues()},'jr-option','statues').setAttribute('aria-haspopup','dialog');
    for(const point of scene.coast)action(shortcuts,point.name,()=>go(point.id),'jr-option',point.id);
   }
  }
  const west=scene.doors?.filter(d=>d.id?.startsWith('west-')&&!d.hidden&&d.open!==false)??[];
  if(west.length){
   const group=make('details','jr-west','',body);
   make('summary','','西轴四处展厅 · 直达门前',group);
   const links=make('div','jr-note-actions','',group);
   for(const d of west)action(links,d.id.slice(5),()=>go(d.id),'jr-option',d.id);
   make('small','','到门前再往里走。首层展陈为漫游创作。',group);
  }
  const note=getReading();
  const section=make('details','jr-west','',body);
  make('summary','',note.title?'此处看点 · '+note.title:'阅读本景介绍',section);
  make('p','',note.text,section);
  listen(section,note.text,'place');
  if(scene.circuit){
   const {laps,progress}=scene.circuit.status();
   const row=make('div','jr-circuit','',body);
   make('strong','','绕塔看八面　'+laps+' 圈',row);
   make('span','',progress+'%',row);
   const meter=make('progress','','',row);
   meter.max=100;meter.value=progress;meter.setAttribute('aria-label','本圈进度');
   make('small','','在石塔旁沿同一方向行走。折返会扣回走过的角度，离开塔院会重新计量本圈。',row);
  }
 }
 function render(){
  narrator.stop();
  const scene=getScene();title.textContent=selected==='saved'?'本机手记':'游览手记';
  if(!scene)return;
  eyebrow.textContent='走进莆田　/　'+sceneNames[scene.id];
  const focus=document.activeElement?.dataset.jrKey;
  body.replaceChildren();
  const tabs=make('nav','jr-tabs','',body);tabs.setAttribute('aria-label','手记视图');
  for(const [key,label] of [['here','本景看点'],['album','实景图册'],['card','六景印记'],['saved','本机收藏']]){
   const b=action(tabs,label,()=>{selected=key;shop=null;feedback='';render();panel.scrollTop=0;},'jr-tab',key);
   b.setAttribute('aria-pressed',String(selected===key));
  }
  if(feedback)make('p','jr-feedback',feedback,body);
  const ctx={body,scene,make,action,listen,book,drafts,meta,getPhotos,capture};
  if(selected==='card')mountPostcard(ctx);
  else if(selected==='album'){
   photoShelf(ctx);
   fieldStory(ctx);
  }else if(selected==='saved'){
   if(!journal.entries.length)make('p','jr-summary','收藏喜欢的看点，只保存在这台设备。',body);
   for(const e of journal.entries){
    const note=readVisitNote(e.id);if(!note)continue;
    const row=make('article','jr-entry','',body);
    make('small','',sceneNames[note.scene]+' · '+new Date(e.time).toLocaleDateString('zh-CN'),row);
    make('strong','',note.title,row);make('p','',note.text,row);
    action(row,'移除收藏',()=>{journal.entries=journal.entries.filter(o=>o.id!==e.id);say(save()?'已移除收藏。':'已移除本次页面中的收藏。');render();},'jr-option',e.id+'-remove');
   }
  }else{
   if(shop)oldTown(ctx,shop);
   entries(scene);
   for(const note of visitNotes[scene?.id]??[]){
    const row=make('article','jr-entry','',body),saved=journal.entries.some(e=>e.id===note.id);
    make('strong','',note.title,row);make('p','',note.text,row);
    const buttons=make('div','jr-note-actions','',row);
    action(buttons,saved?'已收藏 · 移除':'收藏看点',()=>{
     journal.entries=saved?journal.entries.filter(e=>e.id!==note.id):[{id:note.id,time:Date.now()},...journal.entries].slice(0,journalLimit);
     const durable=save();say(saved?(durable?'已移除收藏。':'已移除本次页面中的收藏。'):(durable?'已收藏在本机。':'浏览器未允许写入，这条只留在本次页面。'));render();
    },'jr-option',note.id+'-save');
    listen(buttons,note.title+'。'+note.text,note.id);
    if(visitAnchor(note,scene)){
     const picked=pin?.id===note.id;
     action(buttons,picked?'取消方位提示':'显示方位',()=>{
      pin=picked?null:{id:note.id,scene:scene.id};panel.close();
     },'jr-option',note.id+'-pin');
    }
   }
  }
  if(panel.open){
   const current=Array.from(panel.querySelectorAll('[data-jr-key]')).find(el=>el.dataset.jrKey===focus);
   (current??close).focus({preventScroll:true});
  }
 }
 function open(source=null){
  if(!getScene()||panel.open)return;
  selected=source==='书铺'?'album':'here';
  shop=source==='米粉'||source==='荔枝'?source:null;
  narrator.prepare();
  feedback='';prepare?.();render();panel.showModal();panel.scrollTop=0;close.focus({preventScroll:true});
 }
 start.onclick=()=>open();
 close.onclick=()=>panel.close();
 panel.addEventListener('close',()=>{if(!panel.open){narrator.stop();body.replaceChildren();onClose?.()}});
 panel.addEventListener('click',e=>{if(e.target===panel)panel.close();});
 function tick(){
  const scene=getScene(),vis=visible();
  if(scope!==scene?.id){pin=null;scope=scene?.id;}
  const note=pin&&readVisitNote(pin.id),p=getPose(),target=note&&visitAnchor(note,scene);
  const hideButton=!vis||!visitNotes[scene?.id]?.length,hideHint=!vis||!target||!p?.feet||panel.open;
  if(start.hidden!==hideButton)start.hidden=hideButton;
  if(hint.hidden!==hideHint){hint.hidden=hideHint;document.body.classList.toggle('journey-routing',!hideHint);}
  if(hideHint)return;
  const [x,y,z]=target,[u,v,w]=p.feet,dist=Math.hypot(x-u,z-w);
  let text;
  if(dist<2&&Math.abs(v-y)<1.2)text='附近 · '+note.title;
  else{
   const a=Math.atan2(u-x,w-z)-p.yaw,dirs=['↑','↖','←','↙','↓','↘','→','↗'];
   const i=(Math.round(a/(Math.PI/4))+800)%8;
   text=(dist<3&&Math.abs(v-y)>=1.2?'注意楼层':dirs[i]+' '+Math.round(dist)+' 米')+' · '+note.title;
  }
  if(hint.textContent!==text)hint.textContent=text;
 }
 return {tick,open,isOpen:()=>panel.open,snapshot:()=>({circuit:getScene()?.circuit?.status(),pinned:pin?.id??null,saved:journal.entries.length,notes:visitNotes[getScene()?.id]?.map(n=>n.id)??[]})};
}

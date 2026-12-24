import {voices} from './xinghuaSounds.js';
export const liveSpecs={
 lampion:['街口','一盏红灯',live],
 ship:['工坊','舱中木作',live],
 stage:['戏乐后院','台前观戏',live],
 watch:['听戏铺','看一段',live],
 costume:['莆仙戏衣铺','展袖',live],
 crown:['莆仙戏衣铺','侧照戏冠',live],
 lute:['南琶结构室','弦路与面板',live],
 well:['西巷','转辘轳',live]
};
function live({model,id,btn,slider,row,drag,clamp,side,get,art,muted}){
 const m=model,audio=voices(muted);
 let extra='';
 if(['watch','stage'].includes(id))extra=row(btn('play','看一段',true)+btn('stop','收势'))+slider('time','身段',0,100,0);
 if(id==='ship')extra=slider('lid','揭舱盖',0,100,0)+slider('tilt','看船底',0,46,0);
 if(id==='crown')extra=slider('spot','移侧灯',-100,100,-41);
 if(id==='lute')extra=row([1,2,3,4].map(i=>btn('note'+i,'弦 '+i)).join(''))+slider('split','拆面板',0,100,0);
 if(id==='lampion')extra=slider('lit','灯芯',0,100,64);
 const label=({costume:'展袖',stage:'开幕',well:'收绳'})[id]??'转看',rot=label==='转看';
 side.innerHTML=(id==='watch'?'':slider('move',label,rot?-180:0,rot?180:100,0))+extra;
 let roll=0,playing=false;
 const value=key=>+(get(key)?.value??0);
 const reset=(key,v)=>{if(get(key))get(key).value=String(v)};
 const timer=()=>{playing=false;if(get('play'))get('play').textContent='看一段'};
 const apply=()=>{
  m.pose?.(value('move')/(rot?180/Math.PI:100),value('lid')*.01,value('tilt')*.01745,value('spot')*.01,value('split')*.01,value('lit')*.01);
  m.perform?.(value('time')*.01)
 };
 get('play')?.addEventListener('click',()=>{
  if(playing){timer();return}
  if(value('time')>=100)reset('time',0);reset('move',100);
  roll=performance.now()-value('time')*96;playing=true;get('play').textContent='暂停';apply()
 });
 get('stop')?.addEventListener('click',()=>{timer();reset('time',0);apply()});
 for(const input of side.querySelectorAll('input')){
  input.oninput=()=>{if(input===get('time'))timer();apply()};
 }
 if(id==='lute')for(let i=1;i<=4;i++)get('note'+i).onclick=()=>{
  m.pluck(i-1);audio.play('pluck',[45,50,52,57][i-1]);
  for(let j=1;j<=4;j++)get('note'+j).setAttribute('aria-pressed',i===j)
 };
 let begin=0,saved=0;
 const slide=id==='watch'?'time':'move';
 drag(art,e=>{if(slide==='time')timer();begin=e.clientX;saved=value(slide)},e=>{
  reset(slide,Math.round(saved+(e.clientX-begin)*(rot&&id!=='watch'?420:160)/innerWidth));apply()
 });
 let raf=0,prev=performance.now();
 const tick=now=>{
  if(playing){
   const t=(now-roll)/96;reset('time',Math.round(clamp(t,0,100)));m.perform?.(clamp(t*.01,0,1));if(t>=100)timer()
  }
  m.tick?.(Math.min(.125,(now-prev)*.001));prev=now;raf=requestAnimationFrame(tick)
 };
 reset('move',m.value??0);reset('time',m.time??0);raf=requestAnimationFrame(tick);apply();
 return ()=>{cancelAnimationFrame(raf);audio.close();m.end?.()}
}

import {art,picture,multiple} from './art.js';
import {button,confirm,choices,clamp,pick,shuffle,bar} from './interact.js';

export function cake(c){
 const steps=['扣上花模','按实糯米皮','提起花模','点上朱红'];
 let phase=0,held=false,progress=0,broken=0,started=0,base=0;
 c.show('<div class="q-display q-cake">'+art('redCake')+'<i></i></div>'+bar()+
  button('shape',steps[0],'q-main')+button('hold','按住压实','q-main','hidden')+
  '<div class="q-recipe">'+steps.map(s=>'<span>'+s+'</span>').join('')+'</div>','从扣模开始，做一只印花红团。');
 const a=c.el('shape'),b=c.el('hold');
 function draw(){
  c.find('.q-cake').dataset.phase=phase;
  c.all('.q-recipe span').forEach((s,i)=>s.classList.toggle('q-passed',i<phase));
  if(phase===4){
   a.disabled=true;c.sound.play('seal');c.after(420,()=>c.done(broken?'花模脱好了':'印花红团',broken>=2?0:broken?1:2));
   return;
  }
  a.textContent=steps[phase];a.hidden=phase===1;b.hidden=!a.hidden;
  c.note(['扣上花模，压出花纹。','按住到进度满格，让米皮贴合花模。','提模，看看花纹印好没有。','点一下，添上最后一点红。'][phase]);
 }
 c.click('shape',()=>{if(phase!==1){phase++;c.sound.play('tap');draw()}});
 // Keep the press target in place through touchend. Changing it under
 // the finger can activate the next operation on the same touch.
 function press(at){
  const next=clamp(base+Math.max(0,at-started)/1350);
  if(progress<1&&next===1){c.sound.play('seal');b.textContent='松手提模';c.note('花纹压好了，松开手。')}
  progress=next;c.meter(progress);
 }
 c.gesture(b,{down(p){held=true;started=p.at;base=progress},up(p){
  if(phase!==1||!held)return;
  press(p.at);held=false;
  if(progress<1){broken++;c.note('米皮还没压实，可以接着按。',true);return}
  b.disabled=true;phase++;c.after(86,draw);
 },cancel(){held=false}});
 c.each(()=>{if(held&&phase===1&&progress<1)press(performance.now())});
 draw();
}
export function stove(c){
 let t=.1,hot=false,done=false,turns=0,base=0,started=0;
 c.show('<div class="q-display q-heat">'+art('tofu')+'<i></i></div>'+bar(t,'<b class="q-band"></b>')+
  '<div class="q-row">'+button('heat','按住添火')+button('cool','收火')+confirm('翻锅')+'</div>','按住添火。松手会慢慢降温，落在绿色区间时翻锅。');
 const fire=c.find('.q-heat i');
 const heat=at=>clamp(base+Math.max(0,at-started)*.000387,.037,1);
 c.gesture('heat',{down(p){hot=true;started=p.at;base=t},up(p){t=heat(p.at);hot=false},cancel(){hot=false}});
 c.click('cool',()=>{t=clamp(t-.179);if(hot){started=performance.now();base=t}c.sound.play('brush')});
 c.each(ms=>{
  if(done)return;t=hot?heat(performance.now()):clamp(t-ms*.000041,.037,1);
  c.meter(t);fire.style.transform='scale('+(t*1.18+.18)+')';
  c.el('ok').classList.toggle('q-ripe',t>=.53&&t<=.8);
  if(hot)c.note(t>.8?'火旺了，先收火。':t>=.53?'就是现在，松开手翻锅。':'火还小，接着按。',t>.8);
 });
 c.click('ok',()=>{
  if(t<.53||t>.8){turns++;c.note(t<.53?'豆腐还没热透，继续添火。':'火候过了，点一下收火。',true);return}
  done=true;c.sound.play('pot');c.find('.q-heat').classList.add('q-flip');c.el('ok').disabled=true;
  c.after(590,()=>c.done(turns?'翻锅成形':'火候正好',turns>2?0:turns||t<.59||t>.755?1:2));
 });
}

const holds={
 10:['bowl','按住端碗',3300,'手指保持在碗上，直到走过长廊。','一路平安'],
 11:['thread','按住吃面',2700,'一口气按到头，让线面不断。','长长久久'],
 14:['lantern','按住护火',2520,'先点灯芯，再按住护火。风来时手别移开。','灯火长明'],
 39:['','按住站稳',4460,'手指不要移出呼吸圈，跟着光圈吸气、呼气。','心定身稳']
};
export function hold(c){
 const n=c.task.number,[id,label,total,message,result]=holds[n],isLamp=n===14,steady=n===39;
 let held=false,t=0,loss=0,offset=0,lit=!isLamp,anchor=null;
 c.show(`<div class="q-holding" data-hold="${n}">
 ${button('hold',(id?art(id,c.run.lamp):'<i>静</i>')+'<b>'+label+'</b>','q-grip','aria-label="'+label+'"')}
 ${isLamp?button('light','点灯芯','q-main'):''}</div>${bar()}`,message);
 const hit=c.el('hold'),title=hit.querySelector('b');
 if(isLamp){
  hit.disabled=true;c.click('light',()=>{
   lit=true;c.el('light').hidden=true;hit.disabled=false;hit.classList.add('q-lit');c.sound.play('snap');
   c.note('按住护火，等到灯笼完全亮起。');
  });
 }
 const elapsed=at=>clamp((at-anchor.at)/total);
 function release(slip,at){
  if(!held)return;
  t=elapsed(at);held=false;
  if(t>=1){
   hit.disabled=true;c.after(98,()=>c.done(result,loss>2?0:loss?1:2));return;
  }
  loss++;t=0;offset=0;anchor=null;title.textContent=label;
  if(n===10)c.world.travel(0);
  c.note(slip?'手指偏了，回到圆心再试。':n===11?'面断了，换一根试试。':'别急，按到进度满格再松开。',true);
 }
 c.gesture(hit,{
  down(p){if(!lit)return;held=true;anchor=p;offset=0;c.note(message)},
  move(p){
   if(!held||!anchor)return;
   offset=clamp((p.px-anchor.px)/74,-1,1);
   const dist=Math.hypot(p.px-anchor.px,p.py-anchor.py);
   if(elapsed(p.at)<1&&dist>(steady?26:n===10?51:82))release(true,p.at);
  },up:p=>release(false,p.at),cancel(){held=false;t=0;offset=0;title.textContent=label;if(n===10)c.world.travel(0)}
 });
 c.each(()=>{
  if(held)t=elapsed(performance.now());
  c.meter(t);
  if(n===10){hit.style.setProperty('--lean',offset*12+'deg');c.world.travel(t)}
  if(n===11)hit.style.setProperty('--noodle',(1-t)*100+'%');
  if(isLamp)hit.style.setProperty('--glow',lit?.46+.54*t:.24);
  if(steady){
   hit.style.setProperty('--breath',1+Math.sin(t*Math.PI)*.38);
   if(held)hit.querySelector('i').textContent=t<.5?'吸':'呼';
  }
  if(held){
   const show=t>=1?'松手完成':Math.floor(t*100)+' %';
   if(title.textContent!==show)title.textContent=show;
  }
 });
}
export function listen(c){
 const bell=c.task.number===12,count=pick([3,4,5]),gap=bell?1340:904;
 const name=bell?'钟':'鼓';
 let playing=false,finished=false,replays=0,number=0;
 c.show('<div class="q-hear">'+art(bell?'bell':'drum')+'<b>听一听</b></div>'+
 button('listen','开始听'+name,'q-main')+choices([2,3,4,5,6].map(n=>button('n'+n,n+' 下','','disabled')),'q-row'),
 '每响一下，画面也会闪一次。'+(bell?'':'忽略爆竹声。'));
 const show=c.find('.q-hear'),caption=show.querySelector('b');
 function signal(i){
  if(!bell&&i===1){
   c.sound.play('snap');caption.textContent='噼啪 · 爆竹';
   c.after(276,()=>{caption.textContent='…'});
  }
  c.after(i===0?426:gap,()=>{
   c.sound.play(bell?'bell':'drum');caption.textContent=bell?'当 · 钟声':'咚 · 更鼓';
   show.classList.add('q-strike');
   c.after(397,()=>{show.classList.remove('q-strike');caption.textContent='…'});
   if(i+1<count)c.after(471,()=>signal(i+1));
   else c.after(640,()=>{
    finished=true;playing=false;c.el('listen').disabled=false;c.el('listen').textContent='再听一遍';
    c.all('[data-act^="n"]').forEach(a=>a.disabled=false);
    caption.textContent='一共几下？';c.note('选个数字。没数清可以重听。');
   });
  });
 }
 c.click('listen',()=>{
  if(playing)return;
  if(finished)replays++;
  finished=false;playing=true;c.el('listen').disabled=true;c.el('listen').textContent='正在听…';
  c.all('[data-act^="n"]').forEach(a=>a.disabled=true);
  c.note('留心听'+name+'声，看图也能数。');signal(0);
 });
 for(let i=2;i<=6;i++)c.click('n'+i,()=>{
  if(!finished)return;number=i;
  c.done(number===count?(bell?'钟声入心':'更深夜长'):'余音未散',number!==count?0:replays?1:2,{},'刚才的'+name+'声一共 '+count+' 下。');
 });
}

export function tide(c){
 const mode=pick([-1,0,1]),names=['退潮','平潮','涨潮'];
 let t=0,tries=0;
 const sea=picture(340,128,`<path d="M0 0H340V128H0Z" fill="#bcdedc"/>
 <circle cx="279" cy="32" r="19" fill="#fff5c7"/><path d="M0 58Q56 20 109 59L171 67L252 48L340 59V90H0Z" fill="#6d9680"/>
 <path d="M148 123L156 16L188 16L195 123Z" fill="#8a5536"/>
 <path d="M160 30H179M158 47H172M157 64H179M156 81H172M155 98H179" stroke="#f8e5bb" stroke-width="4"/>
 <g class="q-seawater"><path d="M-8 0Q25 -9 56 0T120 0T184 0T248 0T312 0T376 0V125H-8Z" fill="#1b747c"/>
 <path stroke="#e0f4df" stroke-width="2" d="M-8 0Q25 -9 56 0T120 0T184 0T248 0T312 0T376 0M25 25H96M214 18H279M138 43H191"/></g>
 <path class="q-start-tide" stroke="#fff1c2" stroke-width="2.2" stroke-dasharray="5 4" d="M0 0H340"/>`);
 c.show('<div class="q-water-window">'+sea+'</div>'+bar()+
  choices(names.map((v,i)=>button('level'+i,v,'','disabled')),'q-row')+button('again','再看一回','q-text','disabled'),'虚线是开始时的水位。观察水面与木桩的交点。');
 const water=c.find('.q-seawater'),start=75+mode*21;
 c.find('.q-start-tide').setAttribute('transform','translate(0 '+start+')');
 const wait=state=>c.all('button').forEach(a=>a.disabled=state);
 c.each(ms=>{
  if(t>=1)return;
  t=clamp(t+ms/3660);c.meter(t);
  water.setAttribute('transform','translate(0 '+(start-mode*42*t+Math.sin(t*18)*1.8)+')');
  if(t===1){wait(false);c.note('看水线相对虚线的位置，刚才的潮水怎样变化？')}
 });
 c.click('again',()=>{t=0;wait(true);tries++});
 names.forEach((name,i)=>c.click('level'+i,()=>{
  if(i-1===mode)c.done(names[mode+1]+'时分',tries>=2?0:tries?1:2);
  else{tries++;c.note('水位'+['比虚线低了','和虚线齐平','比虚线高了'][mode+1]+'，再想想。',true)}
 }));
}

const behind=[['戏台','鞋底踏板 · 笃笃笃','shoe'],['铜锣','一声金属长音 · 锵','gong'],['面锅','汤水咕嘟冒泡','pot']];
export function doors(c){
 const order=shuffle([0,1,2]);let open=-1,done=0,errors=0;
 c.show('<div class="q-three-doors">'+multiple(3,i=>button('door'+i,'<span>'+('甲乙丙'[i])+'</span><b>听一听</b>','q-knock'))+'</div>'+
 choices(behind.map(([label],i)=>button('guess'+i,label,'','disabled')),'q-row'),'点一扇门听声音，再选门后的东西。');
 order.forEach((id,i)=>c.click('door'+i,()=>{
  open=i;c.sound.play(behind[id][2]);c.note('甲乙丙'[i]+'门 · '+behind[id][1]);
  order.forEach((_,j)=>{c.el('door'+j).setAttribute('aria-pressed',i===j);c.el('guess'+j).disabled=false});
 }));
 behind.forEach(([name],j)=>c.click('guess'+j,()=>{
  if(open<0)return;
  if(order[open]!==j){errors++;c.note('这扇门里传出的是「'+behind[order[open]][1]+'」。再听听。',true);return}
  const hit=c.el('door'+open);hit.disabled=true;hit.querySelector('b').textContent=name;open=-1;done++;
  if(done===3)c.done('门里有声',errors>1?0:errors?1:2);
  else{c.note('听对了，再听一扇。');order.forEach((_,i)=>c.el('guess'+i).disabled=true)}
 }));
}

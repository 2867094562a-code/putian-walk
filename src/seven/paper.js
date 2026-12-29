import {picture} from './art.js';
import {button,confirm,clamp,bar} from './interact.js';

const white=[
 'M127 9 Q121 26 106 35','M87 36 L87 143',
 'M87 36 H191 V144','M88 85 H189','M88 140 H189'
];
const moves=[
 ['牵步蛇','M37 115C66 5 101 156 143 72S222 26 242 63','贴着弯路，慢慢走到另一头。'],
 ['雀鸟跳','M35 122Q71 8 104 117Q141 16 176 115Q204 27 244 95','沿着三段跳跃的弧线走。'],
 ['亮相','M43 122L102 69L150 113L220 28','走到最高点，收势亮相。']
];
export function tracing(c){
 const isWhite=c.task.number===4,paths=isWhite?white:moves.map(v=>v[1]);
 let index=0,traced=0,helps=0,hits,points,pass=false,drawing=false,prev=0;
 c.show(`<div class="q-ink" tabindex="0" role="group" aria-label="描画纸">
 ${picture(280,157,`<path stroke="#a7342844" stroke-dasharray="4 4" d="M0 78H280M140 0V157M60 0L220 157M60 157L220 0"/>
 <g stroke-width="12">${paths.map(d=>'<path class="q-guide" d="'+d+'"/>').join('')}</g>
 <g stroke="#b22e20" stroke-width="10" class="q-brush"></g><circle r="6" fill="#bb371e" stroke="#fff3ce" stroke-width="2"/>`)}</div>
 <div class="q-row">${button('assist','辅助描一笔')}${confirm(isWhite?'盖一枚印':'定住亮相','disabled')}</div>`);
 const guides=c.all('.q-guide'),paper=c.find('.q-ink'),svg=c.find('svg'),ink=c.find('.q-brush'),dot=c.find('circle');
 const notice=()=>{
  if(index>=paths.length)return;
  c.note(isWhite?'第 '+(index+1)+' / 5 笔 · 从红点沿金线描到末端。':moves[index][0]+' · '+moves[index][2]);
 };
 function place(){
  const next=points.find((_,i)=>!hits[i])||points[points.length-1];
  dot.setAttribute('cx',next.x);dot.setAttribute('cy',next.y);
 }
 function start(){
  guides.forEach((g,i)=>g.setAttribute('stroke',index===i?'#d7aa57':isWhite?'#cfba9277':'none'));
  const path=guides[index],length=path.getTotalLength();
  points=Array.from({length:Math.max(9,Math.ceil(length/4))},(_,i)=>path.getPointAtLength(Math.min(length,i*4)));
  hits=points.map(()=>false);prev=0;place();notice();
 }
 function next(auto){
  if(pass)return;
  if(auto)helps++;else traced++;
  if(!isWhite){c.world.strike();ink.innerHTML=''}
  else guides[index].style.stroke='#b92e1b';
  index++;pass=true;drawing=false;c.sound.play('brush');
  if(index===paths.length){
   if(!isWhite)guides[2].style.stroke='#b92e1b';
   else ink.innerHTML='';
   dot.setAttribute('visibility','hidden');c.el('ok').disabled=false;c.el('assist').disabled=true;
   c.note(isWhite?'五笔写好了。点一下盖印。':'三个身段都画好了，收势亮相。');return;
  }
  pass=false;start();
 }
 function mark(p){
  if(pass||p.keyboard||!drawing)return;
  const matrix=svg.getScreenCTM();
  if(!matrix||!matrix.a||!matrix.d)return;
  const {x,y}=new DOMPoint(p.px,p.py).matrixTransform(matrix.inverse());
  let end=prev;
  for(let i=prev;i<points.length&&i<=prev+10;i++){
   if(Math.hypot(x-points[i].x,y-points[i].y)<=15)end=i+1;
  }
  if(end===prev)return;
  for(let i=prev;i<end;i++)hits[i]=true;
  const path=points.slice(0,end).map((p,i)=>(i?'L':'M')+p.x.toFixed(1)+' '+p.y.toFixed(1)).join('');
  ink.innerHTML='<path d="'+path+'"/>';
  prev=end;place();
  if(end>=points.length*.88)next(false);
 }
 start();
 c.gesture(paper,{keyboard:false,down(p){drawing=true;mark(p)},move:mark,up(){drawing=false},cancel(){drawing=false}});
 c.click('assist',()=>next(true));
 c.click('ok',()=>{
  c.el('ok').disabled=true;
  if(isWhite){paper.insertAdjacentHTML('beforeend','<b class="q-chop">莆</b>');c.sound.play('seal')}
  else c.world.strike();
  c.after(510,()=>c.done(isWhite?'一字一印':'亮相',helps===0?2:traced?1:0));
 });
}

export function couplet(c){
 const peel=c.task.number===30;
 let value=peel?0:39,slips=0,start=null;
 c.show(`<div class="q-scroll-pair">
 <div class="q-paper-door"><div class="q-paper-white">嘉靖四十一年<br>兴化府城</div>
 <div class="q-paper-red"><span>一帆风顺年年好</span><i>福</i><span>万事如意步步高</span></div></div>
 <div class="q-paper-instruction"><strong>${peel?'初四 · 再翻手帐':'除夕 · 手帐贴联'}</strong>
 <p>${peel?'长按红纸，再往下揭。也可以用滑杆。':'上下拖动红纸，或用滑杆，让上缘停在金线之间。'}</p>
 <input type="range" aria-label="${peel?'揭下红纸':'上缘留白'}" min="0" max="${peel?100:40}" value="${value}"></div></div>
 ${confirm(peel?'读下面的字':'按平红纸')}`);
 const paper=c.find('.q-paper-door'),red=c.find('.q-paper-red'),range=c.find('input');
 function paint(v){
  value=Math.round(clamp(v,0,peel?100:40));range.value=value;
  red.style.top=(peel?c.run.reveal+(100-c.run.reveal)*value/100:value)+'%';
  red.style.transform=peel?'rotate('+value*.068+'deg)':'';
  const right=value>=12&&value<=23;
  c.el('ok').disabled=peel?value<93:!right;
  c.note(peel?value>=93?'嘉靖四十一年，兴化府城。':value?'慢一点，字就在下面。':'除夕留下的那一截白，还在。':
   right?'留白合适，按平就贴好了。':value<12?'上边的白太少，红纸往下挪一点。':'上边的白太多，红纸往上挪一点。');
 }
 if(!peel)paper.insertAdjacentHTML('beforeend','<b class="q-cut"></b>');
 c.gesture(paper,{keyboard:false,
  down(p){start={at:c.now,y:p.y,v:value}},
  move(p){
   if(!start)return;
   if(peel&&c.now-start.at<230){if(Math.abs(p.y-start.y)>.087)c.note('先按住半秒，再往下拖。',true);return}
   paint(start.v+(p.y-start.y)*(peel?153:100));
  },
  up(){if(peel&&value<93)slips++;else if(!peel&&(value<12||value>23))slips++;start=null},
  cancel(){start=null}
 });
 c.on(range,'input',()=>paint(Number(range.value)));paint(value);
 c.click('ok',()=>c.done(peel?'读到那一年':'红纸留白',slips>2?0:slips?1:2,peel?{}:{reveal:value}));
}

export function closeDoor(c){
 c.show(`<div class="q-door-way"><div></div><div></div><b>合</b></div>
 <label class="q-range-label">门闩<input type="range" aria-label="推门闩" min="0" max="100" value="0"></label>${confirm('闩好门','disabled')}`,
 '向右拖动门闩，让两扇门合拢。');
 const input=c.find('input'),door=c.find('.q-door-way');
 c.sound.water(817,.126);
 function draw(v){
  input.value=v;const t=input.value/100;
  door.style.setProperty('--shut',t);c.world.close(t);
  c.el('ok').disabled=t<.98;
  if(t>=.98){c.sound.water(620,.058);c.note('门合上了，外面也静下来了。')}
  else c.note('向右拖动门闩，让两扇门合拢。');
 }
 c.gesture(door,{keyboard:false,down:p=>draw(p.x*123),move:p=>draw(p.x*123)});
 c.on(input,'input',()=>draw(input.value));draw(0);
 c.click('ok',()=>c.done('一门轻合'));
}
export function pages(c){
 const years=['嘉靖三十九年','嘉靖四十年','嘉靖四十一年','嘉靖四十二年'];
 const notes=['这一页写着早春的风。','纸上夹着一片干叶。','十一月，兴化府城陷。','下一页是家人的追记。'];
 let page=0,errors=0;
 c.show(`<div class="q-pages"><div><b>阿莆家手记</b><span></span></div><div><strong></strong><p></p></div></div>
 <div class="q-row">${button('prev','上一页')}${confirm('就是这一页')}${button('next','下一页')}</div>`,'翻到嘉靖四十一年，找出府城陷落的记录。');
 function draw(v){
  page=clamp(v,0,3);c.el('prev').disabled=page===0;c.el('next').disabled=page===3;
  c.find('.q-pages span').textContent='卷一 · '+(page+1)+' / 4';
  c.find('.q-pages strong').textContent=years[page];c.find('.q-pages p').textContent=notes[page];
 }
 c.click('prev',()=>{draw(page-1);c.sound.play('brush')});c.click('next',()=>{draw(page+1);c.sound.play('brush')});
 c.gesture(c.find('.q-pages'),{keyboard:false,up:(p,s)=>{if(Math.abs(p.x-s.x)>.1)draw(page+Math.sign(s.x-p.x))}});
 c.click('ok',()=>{if(page===2)c.done('嘉靖四十一年',errors>=2?0:errors||c.now>28000?1:2);
  else{errors++;c.note('这页是'+years[page]+'，再找找四十一年。',true)}});
 draw(0);
}
export function lore(c){
 c.show(`<div class="q-lore"><b>嘉靖四十一年 · 1562 年</b>
 <p>农历十一月，倭寇攻陷兴化府城。后来，莆田民间把初二少去别人家拜年的习惯，与当年的遇难亲人联系起来。</p>
 <p>这一带也有人把初二叫作“探亡日”。有些人家会去踏青，各地的做法不尽相同。</p></div>${bar()}${confirm('读完了，继续')}`);
 let sec=-1;
 c.each((_,t)=>{c.meter(t/15000);const s=Math.ceil((15000-t)/1000);
  if(sec!==s){sec=s;c.note('手记还剩 '+Math.max(0,s)+' 秒 · 可提前读完')}
  if(t>=15000)c.done('把往事记下')
 });
 c.click('ok',()=>c.done('把往事记下'));
}

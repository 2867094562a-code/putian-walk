import {dreams,wishes} from './catalog.js';
import {art,picture,multiple} from './art.js';
import {button,confirm,choices,tile,bar,clamp} from './interact.js';

export function rowBoat(c){
 let completed=0,miss=0,target=0,start=0;
 const count=8;
 c.show(`<div class="q-boat">
 ${picture(340,116,`<path d="M0 0H340V116H0Z" fill="#f2d9ab"/>
 <circle cx="73" cy="35" r="24" fill="#df633e"/>
 <path d="M0 73L44 58L57 61L89 41L150 70L225 45L257 53L295 32L340 44V95H0Z" fill="#7c9982"/>
 <path d="M0 68Q70 58 142 69T300 69L340 61V116H0Z" fill="#207579"/>
 <g class="q-oar"><path d="M2 0Q28 7 64 0L54 15H14Z" fill="#6c3627" stroke="#4c3126" stroke-width="2"/>
 <path d="M16 -6H51V0H16ZM29 -41V-6" fill="#ffe7ab" stroke="#5b4432" stroke-width="3"/>
 <path d="M31 -39L57 -10H31Z" fill="#bd371f" stroke="#7c4324" stroke-width="2"/>
 <path stroke="#fff0bd" stroke-width="2" d="M1 15H60M31 21H74"/></g>
 <path stroke="#fff6d5" stroke-width="2" d="M23 82H73M173 96H243M290 78H335M75 106H178"/>`)}</div>
 ${bar()}<div class="q-row">${button('left','左桨')+button('right','右桨')}</div>`,
 '哪一侧亮起就点哪一侧，连续划八桨。');
 const boat=c.find('.q-oar'),keys=['left','right'];
 function light(){keys.forEach((key,i)=>c.el(key).classList.toggle('q-ripe',i===target))}
 function stroke(i){
  if(c.now-start<216&&completed)return;
  if(i!==target){miss++;c.note('浪在另一侧，换一支桨。',true);return}
  if(completed&&Math.abs(c.now-start-895)>288)miss++;
  completed++;target=1-target;start=c.now;c.sound.play('wave');c.world.travel(completed/count);
  c.note('过海 · '+completed+' / '+count+' 桨。跟着船一起一伏。');c.meter(completed/count);light();
  if(completed===count)c.done(miss<2?'顺浪靠岸':'到湄洲了',miss>=5?0:miss>1?1:2);
 }
 c.each((_,t)=>{
  const a=(t-start)/895*Math.PI*2;
  boat.setAttribute('transform','translate('+(11+completed*31)+' '+(66-4*Math.cos(a))+') rotate('+(Math.sin(a)*4)+' 30 0)');
  c.el(keys[target]).style.setProperty('--beat',.5+.5*Math.cos(a));
 });
 keys.forEach((key,i)=>c.click(key,()=>stroke(i)));light();
}
export function lane(c){
 let t=0,distance=0;
 c.show(`<div class="q-lane">${picture(340,134,`
 <path d="M0 0H340V134H0Z" fill="#b0c5ad"/><path fill="#b25a43" d="M0 2L131 24V98L0 134M340 2L209 24V94L340 134Z"/>
 <path d="M0 131L132 54H208L340 131" fill="#d7c7a7"/>
 ${multiple(4,i=>`<path d="M${i*32} ${12+i*5}v${107-i*19}h19V${13+i*5}M${321-i*32} ${12+i*5}v${107-i*19}h19V${11+i*5}" fill="#5f382b"/>`)}
 <path stroke="#584f40" stroke-width="5" d="M0 6L134 27M340 6L206 27"/>
 <path stroke="#b33721" stroke-width="4" stroke-dasharray="3 6" d="M170 118V35"/>
 <circle cx="170" cy="27" r="7" fill="#fff2b9" stroke="#b33721" stroke-width="3"/>
 <g class="q-walker" fill="#134c45" stroke="#fff3c8" stroke-width="2"><circle cy="-7" r="6"/><path d="M-10 9Q-7 -5 0 -2Q7 -5 10 9Z"/></g>`)}</div>
 ${bar()}${button('walk','向巷口走一步','q-main')}`,'顺着巷心虚线向上推，或逐步前进。');
 const paper=c.find('.q-lane'),walker=c.find('.q-walker');
 function go(value){
  t=clamp(value);c.meter(t);c.world.travel(t);
  walker.setAttribute('transform','translate(170 '+(115-t*87)+') scale('+(1.07-t*.3)+')');
  if(t>=.999)c.note('到巷口了。');
 }
 c.gesture(paper,{keyboard:false,down(){distance=t},move(p,start){
  if(Math.abs(p.x-.5)>.112){distance=t;c.note('旁边是人家的门，回到巷心吧。',true);return}
  go(Math.max(t,Math.min(t+.12,distance+(start.y-p.y)*1.62)));
 },up(){
  if(t>=.999)c.done('走到巷口');
 }});
 c.click('walk',()=>{c.sound.play('step');go(t+.2);if(t>=.999)c.done('走到巷口')});go(0);
}

export function climbing(c){
 let n=0,last=-2000,spills=0,fell=false;
 c.show(`<div class="q-climb"><div class="q-yoke">${art('basket')}${art('basket')}</div></div>
 <div class="q-pips">${multiple(7,()=>'<i></i>')}</div>
 <div class="q-row">${button('step','迈一级石阶','q-main')+button('pick','捡回寿礼','q-main','hidden')}</div>`,
 '等扁担摆平再走。走得太急，寿礼会掉。');
 const yoke=c.find('.q-yoke');
 function balanceAt(t){
  const gap=t-last,balance=gap>=580&&!fell;
  yoke.style.rotate=(fell?16:(1-clamp(gap/580))*Math.cos(gap*.014)*12*(n%2?1:-1))+'deg';
  c.el('step').classList.toggle('q-ripe',balance);
  const label=balance?'迈一级石阶':'稳一稳…';
  if(c.el('step').textContent!==label)c.el('step').textContent=label;
 }
 c.each((_,t)=>balanceAt(t));
 c.click('step',()=>{
  if(fell)return;
  if(c.now-last<580){
   fell=true;spills++;c.el('pick').hidden=false;c.el('step').hidden=true;c.sound.play('brush');
   c.note('担子侧了，先把寿礼捡回来。',true);return;
  }
  // Clear the green cue on the same input, before the next render.
  last=c.now;balanceAt(last);c.all('.q-pips i')[n++].classList.add('q-passed');c.sound.play('step');c.world.travel(n/7);
  c.note('上山 · '+n+' / 7 级。按钮变绿再走。');
  if(n===7)c.done(spills?'寿礼都在':'一路挑稳',spills>=3?0:spills?1:2);
 });
 c.click('pick',()=>{fell=false;c.el('pick').hidden=true;c.el('step').hidden=false;balanceAt(c.now);c.note('捡好啦，接着走。')});
}

const falls=['雷轰','瀑布','珠帘','玉箸','石门','棋盘','五星','飞凤','将军'];
export function nineFalls(c){
 // A scroll of the historic walk, not the positions of nine falls in one pool.
 const places=[[9,23],[26,42],[42,22],[60,39],[85,21],[83,71],[63,83],[39,69],[15,83]],found=new Set();
 const ribbon=picture(352,207,`
  <path d="M0 0H352V207H0Z" fill="#ecd8ad"/><circle cx="267" cy="34" r="26" fill="#d86847"/>
  ${multiple(3,j=>`<path fill="${['#a5b597','#6b937c','#3b7566'][j]}" d="M0 ${29+j*60} Q38 ${j*60-22} 71 ${j*60+27}L109 ${7+j*60}L168 ${35+j*60}L214 ${16+j*60}Q279 ${j*60+60} 352 ${j*60+8}V207H0Z"/>`)}
  <path stroke="#ffe6b3" stroke-width="12" d="M0 29L33 48L91 88L147 43L212 81L299 43Q349 89 291 145L221 171L137 144L52 172L0 200"/>
  <path stroke="#83c8be" stroke-width="6" d="M0 29L33 48L91 88L147 43L212 81L299 43Q349 89 291 145L221 171L137 144L52 172L0 200"/>
  ${multiple(34,i=>`<g transform="translate(${(i*53+11)%352} ${(i*71+2)%176+29})"><path stroke="#633625" stroke-width="2" d="M0 -12V9"/><path fill="${i%2?'#245747':'#3f6d52'}" d="M-9 -2L0 -22L10 -2M-12 4L0 -10L12 4"/></g>`)}
 `);
 const water=picture(50,50,'<path fill="#86654b" d="M3 37L6 18L15 11L22 15L35 11L44 19L47 38Z"/><path fill="#bbf0e9" d="M17 16H34L40 39H12Z"/><path stroke="#fff" stroke-width="3" d="M20 17L16 36M25 17V35M30 17L34 34"/><path fill="#82bcac" stroke="#fff1cf" stroke-width="2" d="M6 38Q13 30 20 35Q25 28 29 34Q38 30 44 38Q42 43 25 43Q7 42 6 38Z"/>');
 c.show(`<div class="q-nine">${ribbon}${places.map(([x,y],i)=>button('fall'+i,water,'q-fall','aria-label="寻找第'+(i+1)+'漈" style="left:'+x+'%;top:'+y+'%"')).join('')}</div>
 <div class="q-legend"><span>上五漈 · 九鲤湖</span><b>0 / 9</b><span>下四漈 · 九龙谷</span></div>${confirm('九漈寻齐','disabled')}`,
 '沿图上的溪流点出九道瀑布。');
 falls.forEach((name,i)=>c.click('fall'+i,()=>{
  if(found.has(i))return;found.add(i);c.sound.play('wave');
  const b=c.el('fall'+i);b.innerHTML='<span>'+name+'</span>';b.disabled=true;b.setAttribute('aria-label',name+'漈');
  c.find('.q-legend b').textContent=found.size+' / 9';
  c.note('第'+(i+1)+'漈 · '+name+'漈，位于'+(i<5?'九鲤湖':'九龙谷')+'一侧。');
  if(found.size===9)c.el('ok').disabled=false;
 }));
 c.click('ok',()=>c.done('九漈连珠',c.now>54000?0:c.now>28000?1:2));
}
export function dream(c){
 const pieces=[['slippers','摆正鞋子'],['pillow','放好枕头'],['stamp','枕下放印']];let step=0;
 c.show(choices(pieces.map(([id,label],i)=>tile('prepare'+i,id,label))), '先把鞋摆好，再放枕头，最后把小印放在枕下。');
 pieces.forEach((_,i)=>c.click('prepare'+i,()=>{
  if(i!==step){c.note('下一步是'+pieces[step][1]+'。',true);return}
  c.el('prepare'+i).disabled=true;c.sound.play('brush');step++;
  if(step<3){c.note(pieces[step][1]+'。');return}
  c.show('<div class="q-dream">'+art('dream')+'<b>听瀑入梦</b></div>'+bar()+button('skip','提早入梦','q-text'));
  const start=c.now;c.sound.water(1550,.273);
  let fading=false,sec=-1;
  function sleep(){
   if(fading)return;fading=true;
   const fade=c.root.closest('#seven').querySelector('.q-fade');
   fade.classList.add('q-dark');c.sound.water(430,.06);
   c.after(1260,()=>{fade.classList.remove('q-dark');c.done('一夜好梦')});
  }
  c.each((_,time)=>{
   if(fading)return;const t=time-start;c.meter(t/20000);
   if(t>=20000){sleep();return}
   if(Math.floor(t/1000)!==sec){sec=Math.floor(t/1000);c.note('静听瀑声 · '+(20-sec)+' 秒')}
  });
  c.click('skip',sleep);
 }));
}
export function memory(c){
 c.show(choices(dreams.map(([name,id],i)=>tile('pick'+i,id,name,c.run.lamp)))+
  confirm('记入日票','disabled'),'选个意象，留在第四天的票背。');
 let chosen=-1;
 dreams.forEach(([name,,line],i)=>c.click('pick'+i,()=>{
  c.note(line);chosen=i;c.el('ok').disabled=false;
  dreams.forEach((_,j)=>c.el('pick'+j).setAttribute('aria-pressed',j===i));
 }));
 c.click('ok',()=>c.done('梦见'+dreams[chosen][0],2,{dream:chosen}));
}
export function blessing(c){
 const lines=['祝外婆福寿安康，年年都能吃到您做的糕。','祝您在新的一年学业进步！','外婆，今天的红团吃得完吗？'];
 c.show(choices(lines.map((s,i)=>button('line'+i,s,'q-say')),'q-stack'),'挑一句适合贺寿的话。');
 lines.forEach((v,i)=>c.click('line'+i,()=>c.done(['福寿安康','外婆也爱读书','惦记红团'][i],2-i,{},i?'阿莆悄悄补了一句“祝外婆福寿安康”。':'')));
}
export function seats(c){
 let placed=false;
 c.show(`<div class="q-seat"><div class="q-table-round">${art('noodles')}</div>
 ${button('space','空席','q-empty','data-seat')}${tile('place','chopsticks','碗筷')}</div>`,'把碗筷拖到桌角，或点一下空席。');
 function put(){
  if(placed)return;placed=true;c.sound.reset();
  c.el('space').innerHTML=art('chopsticks');c.el('place').style.visibility='hidden';c.note('');
  c.after(2040,()=>c.done('留一席'));
 }
 c.drag(c.el('place'),'[data-seat]',put);c.click('place',put);c.click('space',put);
}
const family=[
 ['爷爷','明年，我还想给你们讲老街的故事。'],['奶奶','谁爱吃红团，走的时候我多包两只。'],
 ['爸爸','门口的两盏灯，明晚还亮着。'],['妈妈','平安面好吃吧？下回我教你。'],
 ['妹妹','来年放假，带我去你家玩！'],['阿莆','这桌人齐了。我就盼着这一刻。']
];
export function reunion(c){
 const said=new Set();
 c.show('<div class="q-family">'+family.map(([name],i)=>button('who'+i,name)).join('')+'</div><div class="q-words" role="status">点一位家人，看看他说了什么。</div>'+confirm('轮到我了','disabled'),'围炉 · 0 / 6');
 family.forEach(([name,line],i)=>c.click('who'+i,()=>{
  c.find('.q-words').textContent=name+'　“'+line+'”';said.add(i);c.el('who'+i).classList.add('q-passed');
  c.note('围炉 · '+said.size+' / 6');if(said.size===6)c.el('ok').disabled=false;
 }));
 c.click('ok',()=>{
  c.show(choices(wishes.map((w,i)=>button('wish'+i,w,'q-say')),'q-stack'),'最后一句，想留给大家什么话？');
  wishes.forEach((w,i)=>c.click('wish'+i,()=>c.done(w,2,{wish:i})));
 });
}

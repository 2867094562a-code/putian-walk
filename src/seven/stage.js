import {art,picture,multiple} from './art.js';
import {button,confirm,choices,bar,clamp,pick,shuffle} from './interact.js';

function martial(variant=0,side=1){
 return picture(96,112,`<g stroke="#352829" stroke-width="2.5" transform="translate(${side<0?96:0} 0) scale(${side} 1)">
 <path d="M22 95L28 63H51L28 102H9Q7 95 22 95ZM49 64L73 69L81 98H90V104H71L62 82L37 81Z" fill="#274a4a"/>
 <path d="M35 34Q50 29 60 36L59 61L69 77L25 72L35 53Z" fill="#da8a3b"/>
 <path d="M36 39L46 54L55 35M30 59L62 63" fill="none"/>
 <circle cx="49" cy="22" r="14" fill="#f9c48d"/><path d="M54 23H57M54 29H56M38 24Q32 20 36 16" fill="none"/>
 <g transform="rotate(${variant?-48:0} 53 42)"><path d="M51 35L80 39V49L49 47" fill="#e9a442"/>
 <rect x="79" y="38" width="11" height="11" rx="4" fill="#f8cc99"/></g>
 <path d="M34 36Q31 36 18 54L37 58L40 48H35L41 41" fill="#f0a747"/>
 <rect x="36" y="48" width="11" height="11" rx="4" fill="#ffd298"/>
 <path d="M30 59L61 62V67L30 64Z" fill="#ac3520"/></g>`);
}
export function rhythm(c){
 const punch=c.task.number===38;
 const speeds=punch?[1200,1140,1090,1080]:[1420,1300,1300,1020,1020,1020,810,810,810];
 let index=0,centre,playing=false,rating=0,strikes=0,assist=false,resolved=false;
 const caption=i=>punch?'第 '+(i+1)+' 拳':['慢板','中板','急板'][Math.floor(i/3)]+' · '+(i%3+1);
 const goal=speeds.length;
 c.show(`<div class="q-pips">${multiple(goal,()=>'<i></i>')}</div>
 <div class="q-rhythm"><div class="q-ring"></div>
 ${button('hit',(punch?martial():art('drum'))+'<b>点我开始</b>','q-beat')}</div>
 <div class="q-row">${button('easy','跟拍辅助','q-text','aria-pressed="false"')}</div>`,'点中间开始。外圈缩到金圈时，再点一次。可按空格。');
 const hit=c.el('hit'),label=c.find('.q-beat b'),ring=c.find('.q-ring'),dots=c.all('.q-pips i');
 const announce=()=>{label.textContent=caption(index);c.note('金圈相合时，'+(punch?'出拳。':'击鼓。'))};
 function step(){
  if(!playing)return;
  index++;resolved=false;
  if(index===goal){
   playing=false;
   if(!strikes){
    c.note('刚才没有按到。再来，光圈会等你。',true);index=0;assist=true;
    c.el('easy').setAttribute('aria-pressed',true);c.el('easy').disabled=false;label.textContent='重新开始';return;
   }
   const grade=rating>=goal*1.62?2:rating>=goal*.75?1:0;
   c.done((punch?['收势','拳稳','四拍合一']:['听到鼓点','有板有眼','合拍入戏'])[grade],grade,{},'这组共 '+goal+' 拍，你按了 '+strikes+' 拍。');return;
  }
  centre=c.now+speeds[index];announce();
 }
 function strike(){
  if(!playing){
   dots.forEach(d=>d.className='');centre=c.now+speeds[0];playing=true;announce();c.el('easy').disabled=true;
   return;
  }
  if(resolved)return;
  const d=c.now-centre;
  if(d< -290){c.note('早了，等圈再小一点。');return}
  const points=assist&&d>=0?2:Math.abs(d)<=120?2:Math.abs(d)<=250?1:0;
  strikes++;rating+=points;resolved=true;
  dots[index].className=points===2?'q-passed':'q-late';c.sound.play(punch?'step':'drum');c.world.strike();
  label.textContent=points===2?'合拍':d<0?'稍早':'稍迟';
  c.after(350,step);
 }
 // Use the press event for timing. Keyboard, switch and screen-reader
 // activation still have a click path, with no duplicate pointer strikes.
 c.on(hit,'pointerdown',e=>{if(e.isPrimary&&e.button===0){e.preventDefault();hit.focus({preventScroll:true});strike()}});
 c.on(hit,'keydown',e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(!e.repeat)strike()}});
 c.click('hit',e=>{if(!e.detail)strike()});
 c.click('easy',()=>{assist=!assist;c.el('easy').setAttribute('aria-pressed',assist);c.note(assist?'光圈合拢后，会停下来等你按。':'按实际节拍进行。')});
 c.each(()=>{
  if(!playing||resolved)return;
  const left=centre-c.now;
  ring.style.transform='scale('+(1+clamp(left/speeds[index])*.65)+')';
  const lit=left<=120&&(assist||left>=-120);
  ring.classList.toggle('q-together',lit);
  if(lit)label.textContent=punch?'出拳！':'击鼓！';
  if(left< -306&&!assist){
   resolved=true;dots[index].className='q-missed';label.textContent='漏拍';c.after(255,step);
  }
 });
}
function instrument(index){
 const motif=[
  '<path d="M38 8L24 54M30 12L44 16M29 18L43 22M27 24L41 28M26 30L39 34" stroke-width="4"/><path fill="#ba5230" d="M17 44L34 48L31 60L14 55Z"/><path stroke="#fbd087" stroke-width="1.4" d="M35 15L24 54M39 16L28 55"/><path d="M9 47L55 28Q57 31 51 34L10 50" stroke-width="2" fill="#eebd7c"/>',
  '<path stroke-width="6" d="M26 42L47 8"/><path fill="#f9ce7c" d="M8 36L17 24L32 25L42 35L41 49L31 59L16 57L7 48Z"/><path d="M36 13L46 19M40 8L50 14M15 43L29 51" fill="none"/><path d="M42 12L21 45M45 13L24 47" stroke="#b05426" stroke-width="1.5"/>',
  '<path d="M5 46L51 10L58 18L12 54Z" fill="#f6c267"/><path d="M10 42L17 49M45 15L52 22M33 31L34 32M29 34L30 35M24 38L25 39M20 41L21 42M40 24L41 25"/> <path d="M18 48L24 54L23 59M23 53L29 58" stroke="#b8422c"/>',
  '<path d="M9 7L22 6L31 53L18 55ZM25 9L39 9L37 56L25 55ZM41 11L54 13L44 57L31 54Z" fill="#c67b44"/><path d="M11 19L52 23M13 26L49 31" stroke-width="4" stroke="#c43623"/><path d="M21 32L24 48M32 34L31 49M43 35L39 51" stroke="#ffd384"/>'
 ][index];
 return picture(64,64,'<g stroke="#602e21" stroke-width="2.8">'+motif+'</g>');
}
export function ensemble(c){
 const players=['四弦胡','八角琴','苏笛','檀板'];
 let progress=0,errors=0;
 const run=players.flatMap((_,i)=>[i,pick(Array.from({length:i+1},(_,j)=>j))]);
 c.show(`<div class="q-musicians">${players.map((name,i)=>'<span>'+instrument(i)+name+'</span>').join('')}</div>
 <div class="q-gongs">${multiple(4,i=>button('plate'+i,'<b>'+('壹贰叁肆'[i])+'</b>','q-plate','aria-label="第'+(i+1)+'面锣"'))}</div>
 ${bar()}${confirm('四位乐手到齐','disabled')}`,'敲发亮的锣。每敲对两次，就加一面锣和一位乐手。');
 const plates=c.all('.q-plate');
 function active(){
  plates.forEach((node,i)=>{
   const ready=i<=Math.floor(progress/2);
   node.classList.toggle('q-glow',run[progress]===i);
   node.classList.toggle('q-pending',!ready);
   node.setAttribute('aria-pressed',run[progress]===i);
   node.disabled=!ready||progress===8;
  });
 }
 plates.forEach((node,i)=>c.click('plate'+i,()=>{
  if(run[progress]!==i){c.note('找金色的第 '+(run[progress]+1)+' 面锣。',true);errors++;return}
  progress++;c.sound.play('gong',i,Math.floor(progress/2));c.world.strike();c.meter(progress/8);active();
  if(progress%2===0){
   const k=progress/2-1;c.all('.q-musicians span')[k].classList.add('q-passed');
   c.note(players[k]+'入场 · '+(k+1)+' / 4');
  }else c.note('再敲一次，请'+players[Math.floor(progress/2)]+'上台。');
  if(progress===8)c.el('ok').disabled=false;
 }));
 active();c.click('ok',()=>c.done('十音入场',errors>2?0:errors?1:2));
}
export function different(c){
 const chosen=pick([0,1,2,3,4,5]),side=pick([-1,1]);let misses=0;
 c.show(choices(Array.from({length:6},(_,i)=>button('person'+i,martial(i===chosen?1:0,side)+'<b>'+(i+1)+'</b>','q-player')),'q-dojo'),'看看哪一位拳头的方向不一样。');
 for(let i=0;i<6;i++)c.click('person'+i,()=>{
  if(i===chosen)c.done('慧眼看拳',misses>2?0:misses||c.now>13000?1:2);
  else{misses++;c.el('person'+i).disabled=true;c.note('这位和大伙儿一样。再找找。',true)}
 });
}

// A diagram for the colour-placement puzzle. Viewer left bears 月 and
// viewer right bears 日, as in https://fjnews.fjsen.com/2023-09/11/content_31408127.htm.
const swatches=[
 ['白','白色为底','先给脸谱铺一层白底。','#fffdf1'],
 ['黑','黑色勾眼','找到勾出眉眼和鼻梁的深色。','#252527'],
 ['红','红额红颏','额头和下巴添上红色。','#c73521'],
 ['月','左边写月','从观众这边看，左脸颊写“月”。','#fff6d3'],
 ['日','右边写日','最后在右脸颊添一个“日”。','#fff6d3']
];
function mask(n){
 const a=n>0?'#fffdf1':'#c9ba96',b=n>1?'#202123':'#987e61',d=n>2?'#cc3323':'#c9ba96';
 return picture(160,188,`
 <path d="M16 69Q1 63 9 98T23 112M144 69Q159 63 151 98T137 112" fill="#cf8a45"/>
 <path d="M79 5Q151 6 143 84C141 128 118 179 80 182Q26 179 17 90Q8 1 79 5" fill="${a}" stroke="#533e30" stroke-width="3"/>
 <path d="M33 24Q76 -8 127 24Q119 71 80 72Q47 71 33 24M54 168Q80 191 106 168L96 141L64 141Z" fill="${d}"/>
 <path d="M27 31Q42 77 80 77Q120 78 133 30Q132 66 97 81Q81 84 89 102Q80 93 72 102Q79 86 64 82Q26 70 27 31" fill="${b}"/>
 ${multiple(2,i=>`<g transform="translate(${i*160} 0) scale(${i?-1:1} 1)">
 <path fill="${b}" d="M17 67Q21 89 41 86Q67 82 72 102Q32 93 21 111ZM22 119Q26 98 53 103Q69 105 80 100V130Q65 92 58 124Q56 164 44 160Q56 132 51 118Q44 99 22 119Z"/>
 <path fill="#fff9dd" d="M35 91Q48 85 66 97Q46 98 35 91Z"/><circle cx="49" cy="93" r="5" fill="#413729"/>
 <path stroke="${b}" stroke-width="2" d="M28 70L36 78L58 82"/>
 <g fill="${b}"><circle cx="28" cy="70" r="3"/><circle cx="36" cy="78" r="3"/><circle cx="58" cy="82" r="3"/></g></g>`)}
 <path d="M63 114Q57 120 63 128Q80 133 97 128Q103 120 97 114L104 153Q80 140 56 153Z" fill="${b}"/>
 <path d="M67 149Q72 143 80 146Q88 143 93 149Q80 154 67 149" fill="${d}"/>
 <g fill="#292421" font-family="serif" font-size="19" font-weight="bold" text-anchor="middle">
 <text x="38" y="135" transform="rotate(-18 38 135)">${n>3?'月':'·'}</text>
 <text x="121" y="135" transform="rotate(14 121 135)">${n>4?'日':'·'}</text></g>`);
}
export function face(c){
 const order=shuffle([0,1,2,3,4]);let n=0,miss=0;
 c.show('<div class="q-mask">'+mask(0)+'</div>'+
  choices(order.map(i=>button('paint'+i,'<i style="background:'+swatches[i][3]+'"></i>'+swatches[i][0],'q-paint')),'q-row')+
  confirm('请包公登台','disabled'),swatches[0][2]);
 order.forEach(i=>{
  const put=()=>{
   if(i!==n){miss++;c.note(swatches[n][2],true);return}
   c.sound.play('brush');n++;c.find('.q-mask').innerHTML=mask(n);c.el('paint'+i).disabled=true;
   c.note(n<5?swatches[n][2]:'黑红白脸，两颊日月。');
   c.el('ok').disabled=n!==5;
  };
  c.drag(c.el('paint'+i),'.q-mask',put);c.click('paint'+i,put);
 });
 c.click('ok',()=>c.done('日月分明',miss>2?0:miss?1:2));
}
export function cross(c){
 let position=0,missteps=0,fall=false;
 const ok=Array.from({length:7},()=>pick([0,1]));
 c.show(`<div class="q-weir">${multiple(7,i=>`<div>${multiple(2,j=>button('stone'+i+j,i+1,'q-stone '+(ok[i]===j?'q-dry':'q-wet'),'aria-label="第'+(i+1)+'步 · '+(ok[i]===j?'干石':'湿石')+'"'))}</div>`)}</div>
 ${bar()}`,'从左到右点浅色干石，避开青绿水花。');
 function mark(){
  c.all('.q-weir>div').forEach((row,i)=>{
   row.classList.toggle('q-current',i===position);row.classList.toggle('q-done',i<position);
   for(const node of row.children)node.disabled=i!==position||fall;
  });
  c.world.travel(position/7);c.meter(position/7);
 }
 ok.forEach((side,i)=>[0,1].forEach(j=>c.click('stone'+i+j,()=>{
  if(position!==i||fall)return;
  if(j!==side){
   fall=true;missteps++;c.sound.play('wave');mark();c.note('脚下一滑，回到岸边再走。',true);
   c.after(670,()=>{position=0;fall=false;mark();c.note('这次踩着浅色的石面走。')});return;
  }
  c.sound.play('step');position++;mark();
  if(position===7)c.done('走过古陂',missteps>1?0:missteps?1:2);
 })));
 mark();
}

export function divide(c){
 const levels=[78,22];let tries=0;
 c.show(`<div class="q-sluices">${multiple(2,i=>`<label>${i?'右':'左'}渠 · <output></output>
 <span class="q-basin"><i></i><b></b></span>
 <input type="range" min="0" max="100" value="${levels[i]}" aria-label="${i?'右':'左'}闸开度"></label>`)}</div>
 ${confirm('试水')}`);
 function draw(){
  const sum=levels[0]+levels[1];
  levels.forEach((v,i)=>{
   const pct=v/(sum||1)*100;
   c.all('.q-basin i')[i].style.height=Math.min(100,v*.97)+'%';
   c.all('output')[i].textContent=pct.toFixed(0)+'%';
  });
  c.world.channels(...levels);
  c.note(sum<92?'水不够，两闸总开度再大些。':sum>108?'水太多，关小一点。':Math.abs(levels[0]-levels[1])>6?'两边水量不同，调到两侧水线接近白线。':'水位差不多了，试试分水。');
 }
 c.all('input').forEach((input,i)=>c.on(input,'input',()=>{
  levels[i]=Number(input.value);draw();
 }));
 c.click('ok',()=>{
  const sum=levels[0]+levels[1],diff=Math.abs(levels[0]-levels[1]);
  if(sum<92||sum>108||diff>6){tries++;c.note('把两个滑块都调到中间，水量就接近了。',true);return}
  c.sound.play('wave');c.done('清水两分',tries>=3?0:diff>2||tries?1:2);
 });
 draw();
}

export function toss(c){
 let flying=false,aim=.5,start=0,strength=1;
 c.show(`<div class="q-bank"><div class="q-receive">${art('basket')}</div>
 ${button('orange',art('orange'),'q-flying','aria-label="向上抛桔"')}</div>
 ${confirm('轻抛给岸上的人')}`,'从桔子向上滑向竹篮，或点下方按钮抛出。');
 const fruit=c.el('orange'),bank=c.find('.q-bank');
 function go(direction,power){
  if(flying)return;
  if(power<.094){c.note('手指从下往上划。也可以按下方轻抛。',true);return}
  c.el('ok').disabled=true;flying=true;aim=clamp(.5+direction,.15,.85);strength=power;start=c.now;c.sound.play('brush');
 }
 c.gesture(fruit,{up(p,s){if(p.keyboard)go(0,.54);else go((p.px-s.px)/bank.clientWidth,(s.py-p.py)/bank.clientHeight)}});
 c.click('ok',()=>go(0,.56));
 c.each(()=>{
  if(!flying)return;
  const t=clamp((c.now-start)/862);
  fruit.style.left=50+100*(aim-.5)*t+'%';
  fruit.style.bottom=(5+53*t+21*Math.sin(Math.PI*t))+'%';
  fruit.style.transform='translateX(-50%) scale('+(1-.55*t)+') rotate('+t*345+'deg)';
  if(t===1){
   flying=false;
   if(Math.abs(aim-.5)>.213||strength<.214){
    c.el('ok').disabled=false;c.note('差一点，再朝正上方多划一点。',true);fruit.removeAttribute('style');return;
   }
   c.sound.play('seal');c.done('福桔到手',Math.abs(aim-.5)<.1&&strength>.42?2:1);
  }
 });
}

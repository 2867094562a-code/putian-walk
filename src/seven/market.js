import {colors,patterns,lantern} from './catalog.js';
import {art,multiple} from './art.js';
import {button,confirm,tile,choices,shuffle} from './interact.js';

export function baskets(c){
 const first=c.task.number===1;
 const pieces=first?
  [['redCake','红团',2],['orange','桔子',1],['thread','线面',2],['cane','甘蔗',3],['lantern','纸灯',1]]:
  [['thread','线面',3],['egg','寿蛋',1],['orange','桔子',2],['cake','糕',2],['pork','肉',3],['candle','烛',1]];
 const cap=first?2:1,bins=[[],[]],supply=pieces.map(()=>cap);
 let selected=0,mistakes=0;
 const target=first?5:3;
 c.show(`<div class="q-basket-game">
 <div class="q-baskets">${multiple(2,i=>button('bin'+i,art('basket')+'<span></span><b></b>','q-bin','data-bin="'+i+'"'))}
 <em class="q-scale"></em></div>
 <div class="q-supplies">${pieces.map(([id,label,w],i)=>tile('item'+i,id,label,0,'data-item="'+i+'"')).join('')}</div>
 <div class="q-row">${button('clear','重新装')}${confirm(first?'提起两篮':'试着挑担')}</div></div>`);
 const weight=list=>list.reduce((a,b)=>a+pieces[b][2],0);
 function paint(){
  const a=weight(bins[0]),b=weight(bins[1]);
  c.find('.q-scale').style.transform='translateX(-50%) rotate('+Math.max(-9,Math.min(9,(b-a)*2.5))+'deg)';
  bins.forEach((arr,i)=>{
   const box=c.el('bin'+i);
   box.querySelector('span').textContent=(i?'右':'左')+'篮 · '+(first?arr.length+' / 5':weight(arr)+' 份重');
   box.querySelector('b').innerHTML=arr.map(j=>art(pieces[j][0])).join('');
   box.style.setProperty('--sink',Math.max(-5,Math.min(5,(i?b-a:a-b)*2))+'px');
   box.setAttribute('aria-label',box.querySelector('span').textContent+(arr.length?'，'+arr.map(j=>pieces[j][1]).join('、'):'，空篮')+(arr.length===target?'。轻点取回最后一件':''));
  });
  pieces.forEach((p,i)=>{
   const b=c.el('item'+i);
   b.disabled=!supply[i];b.setAttribute('aria-pressed',i===selected);
   b.querySelector('span').textContent=p[1]+(first?' ×'+supply[i]:' '+p[2]);
  });
  const full=supply.every(n=>n===0),balanced=a===b;
  c.el('ok').disabled=!full||!balanced;
  c.note(full?(balanced?'两边一样重，可以出发了。':'担子歪了。两篮各点一下，取回最后一件再换。'):
   first?'拖进篮子，或选中后点篮子。每种左右各放一件。':'每篮三件，重量各凑到 6。点满篮能取回一件。',full&&!balanced);
 }
 function put(i,j){
  if(j<0||!supply[j])return;
  if(first&&bins[i].includes(j)){mistakes++;c.note('这篮已有'+pieces[j][1]+'了，另一件放到对面。',true);return}
  if(bins[i].length>=target){mistakes++;c.note('这一篮已经装满，换另一边吧。',true);return}
  bins[i].push(j);supply[j]--;c.sound.play('tap');
  selected=supply[j]?j:supply.findIndex(v=>v>0);paint();
 }
 for(let i=0;i<2;i++)c.click('bin'+i,()=>{
  if(bins[i].length<target){put(i,selected);return}
  selected=bins[i].pop();supply[selected]++;paint();
  c.note('取回了'+pieces[selected][1]+'，点另一只满篮也能取回。');
 });
 pieces.forEach((p,j)=>{
  const node=c.el('item'+j);
  c.drag(node,'[data-bin]',bin=>put(Number(bin.dataset.bin),j));
  c.click('item'+j,()=>{selected=j;paint()});
 });
 c.click('clear',()=>{supply.fill(cap);bins.forEach(a=>a.splice(0));selected=0;mistakes++;paint()});
 c.click('ok',()=>c.done(first?'好事成双':mistakes?'重新挑稳':'一担平衡',first?2:mistakes>=3?0:mistakes?1:2));
 paint();
}

const recipes={
 2:[['修坯','贴纸','刷糊','晾干','书画','刷油'],['cane','box','bowl','lantern','stamp','lantern'],'开灯看成品','油纸灯扎成'],
 8:[['煸肉','菇虾干','高汤','下面','韭菜'],['pork','clam','bowl','thread','noodles'],'起锅','汤浓面香'],
 31:[['焖豆腐','卤面','米粉','红团'],['tofu','noodles','riceNoodles','redCake'],'请家人入席','一桌团圆']
};
export function sequence(c){
 const n=c.task.number,[labels,ids,cta,result]=recipes[n],count=labels.length;
 const order=shuffle(labels.map((_,i)=>i)),slots=labels.map(()=>null);
 if(order[0]===0)order.push(order.shift());
 let edits=0;
 c.show(`<div class="q-sequence" style="--count:${count}">
 <div class="q-lineup">${multiple(count,i=>button('place'+i,'','q-place','data-place="'+i+'"'))}</div>
 <div class="q-supplies">${order.map(i=>tile('piece'+i,ids[i],labels[i],c.run.lamp)).join('')}</div></div>
 <div class="q-row">${button('redo','清空')}${confirm(cta)}</div>`);
 function paint(){
  for(let i=0;i<count;i++){
   const node=c.el('place'+i),item=slots[i];
   node.innerHTML=item===null?String(i+1):art(ids[item],c.run.lamp)+'<span>'+labels[item]+'</span>';
   node.setAttribute('aria-label','第'+(i+1)+'位'+(item===null?'，空位':'，取回'+labels[item]));
   node.classList.toggle('q-filled',item!==null);
   c.el('piece'+i).disabled=slots.includes(i);
  }
  c.el('ok').disabled=slots.includes(null);
  c.note(slots.includes(null)?'依次点选，或拖到序号上。点已放好的物件可取回。':'看看顺序，准备好了就'+cta+'。');
 }
 function set(i,to){
  if(to<0||slots.includes(i))return;
  slots[to]=i;c.sound.play(n===8?'pot':'tap');paint();
 }
 labels.forEach((label,i)=>{
  c.drag(c.el('piece'+i),'[data-place]',node=>set(i,Number(node.dataset.place)));
  c.click('piece'+i,()=>set(i,slots.indexOf(null)));
  c.click('place'+i,()=>{slots[i]=null;paint()});
 });
 c.click('redo',()=>{slots.fill(null);paint()});
 c.click('ok',()=>{
  const errors=slots.filter((x,i)=>x!==i).length;
  if(errors&&edits++===0){
   slots.forEach((j,i)=>{if(j!==i)slots[i]=null});
   paint();c.note('有几样顺序反了，先留住摆对的，空位再试一次。',true);return;
  }
  c.done(errors?'跟着阿莆补好了':result,errors?0:edits?1:2,{},'顺序是'+labels.join('、')+'。');
 });
 paint();
}

export function lamp(c){
 let hue=c.run.lamp>>2,pattern=c.run.lamp%4;
 c.show(`<div class="q-lamp-preview"><div></div><strong></strong></div>
 <div class="q-row q-swatches">${colors.map(([name,color],i)=>button('hue'+i,'<i style="--dye:'+color+'"></i>'+name,'q-swatch')).join('')}</div>
 <div class="q-row">${patterns.map((name,i)=>button('motif'+i,name)).join('')}</div>${confirm('就挑这一盏')}`,'选颜色，再选纹样。明天在湄洲还要认出它。');
 function paint(){
  const code=hue*4+pattern;
  c.find('.q-lamp-preview div').innerHTML=art('lantern',code);
  c.find('.q-lamp-preview strong').textContent=lantern(code).name;
  colors.forEach((v,i)=>c.el('hue'+i).setAttribute('aria-pressed',hue===i));
  patterns.forEach((v,i)=>c.el('motif'+i).setAttribute('aria-pressed',pattern===i));
 }
 colors.forEach((v,i)=>c.click('hue'+i,()=>{hue=i;c.sound.play('tap');paint()}));
 patterns.forEach((v,i)=>c.click('motif'+i,()=>{pattern=i;paint()}));
 c.click('ok',()=>c.done(lantern(hue*4+pattern).name,2,{lamp:hue*4+pattern}));paint();
}
export function seekLamp(c){
 const goal=c.run.lamp,all=Array.from({length:28},(_,i)=>i),choices=new Set([goal]);
 for(const id of shuffle(all)){
  if((id>>2)===(goal>>2)||id%4===goal%4||choices.size<11)choices.add(id);
 }
 const group=shuffle([...choices].slice(0,20));
 for(const id of shuffle(all))if(!group.includes(id)&&group.length<20)group.push(id);
 const lamps=shuffle(group);let misses=0;
 c.show('<div class="q-find-lamp">'+lamps.map((id,i)=>button('find'+i,art('lantern',id),'q-mini-lamp','aria-label="'+lantern(id).name+'"')).join('')+'</div>'+button('help','回想我的灯','q-text'),
  '灯色和花样都要一样，找到后点一下。');
 c.click('help',()=>{misses++;c.note('除夕选的是「'+lantern(goal).name+'」。')});
 lamps.forEach((id,i)=>c.click('find'+i,()=>{
  if(id===goal)c.done('灯火重逢',misses>3?0:misses||c.now>18000?1:2,{},lantern(id).name+'，一眼就记住了。');
  else{
   misses++;c.el('find'+i).disabled=true;c.sound.play('brush');
   c.note((id>>2)===(goal>>2)?'颜色对了，仔细看画纹。':id%4===goal%4?'是这幅画，颜色还不一样。':'再回忆一下除夕的灯。',true);
  }
 }));
}
export function collect(c){
 const labels=['果礼','糕点','糖盒'],ids=['pomelo','cake','box'];
 const count=new Set();
 c.show(choices(ids.map((id,i)=>tile('gift'+i,id,labels[i])))+
  button('basket',art('basket')+'<b>收礼篮 · 0 / 3</b>','q-collect','data-store'), '把礼盒拖回篮里，或逐件点收。');
 function put(i){
  if(count.has(i))return;
  count.add(i);c.el('gift'+i).disabled=true;c.sound.play('brush');
  c.find('.q-collect b').textContent='收礼篮 · '+count.size+' / 3';
  if(count.size===3)c.after(208,()=>c.done('留到下次见'));
 }
 ids.forEach((id,i)=>{
  c.drag(c.el('gift'+i),'[data-store]',()=>put(i));c.click('gift'+i,()=>put(i));
 });
 c.click('basket',()=>c.note('先点上方的一份礼物，或把礼物拖到这里。'));
}

export function half(c){
 const piles=[6,4],kept=[0,0];
 let errors=0;
 c.show(choices(['寿面','寿蛋'].map((label,i)=>`<div class="q-counter">${art(i?'egg':'thread')}<b>${label}共 ${piles[i]} 份</b>
 <div class="q-row">${button('minus'+i,'−','','aria-label="少收一份'+label+'"')}<output>0</output>${button('plus'+i,'＋','','aria-label="多收一份'+label+'"')}</div></div>`))+confirm('按数收下'),'用加减调整收下的份数，两样各留一半。');
 function paint(){
  c.all('output').forEach((out,i)=>{
   out.textContent=kept[i];c.el('minus'+i).disabled=!kept[i];c.el('plus'+i).disabled=kept[i]===piles[i];
  });
 }
 for(let i=0;i<2;i++)for(const d of [-1,1])c.click((d>0?'plus':'minus')+i,()=>{kept[i]+=d;c.sound.play('tap');paint()});
 paint();c.click('ok',()=>{
  if(kept.some((n,i)=>n*2!==piles[i])){errors++;c.note('寿面收三份，寿蛋收两份，再数一数。',true);return}
  c.show('<div class="q-display">'+art('basket')+'</div>'+choices([tile('red','redCake','红团'),tile('fruit','orange','桔子')]),'各收一半，再点两样回礼送给亲友。');
  for(const key of ['red','fruit'])c.click(key,()=>{
   c.el(key).disabled=true;
   if(c.el('red').disabled&&c.el('fruit').disabled)c.done('礼尚往来',errors>1?0:errors?1:2);
  });
 });
}

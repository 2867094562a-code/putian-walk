import {art,digits,mountain} from './art.js';
import {byId,lantern,days,dreams,goods,wishes} from './catalog.js';
import {button,confirm,tile} from './interact.js';

export function pack(c){
 const bag=[];let last='';
 c.show(`<div class="q-packed">
 ${goods.map(item=>tile(item.id,item.id,item.name,0,'aria-pressed="false"')).join('')}</div>
 <div class="q-bag">${art('bag')}<span></span></div>
 <div class="q-row">${button('redo','重新选')}${confirm('合上行李箱','disabled')}</div>`);
 function paint(){
  const weight=bag.reduce((total,id)=>total+byId(id).weight,0);
  c.all('.q-packed button').forEach(node=>{
   const i=bag.indexOf(node.dataset.act);node.setAttribute('aria-pressed',i!==-1);
   if(i>=0)node.dataset.order=i+1;else delete node.dataset.order;
  });
  const label=bag.length?'首选 · '+byId(bag[0]).name:'任选六件';
  c.find('.q-bag span').textContent=label+'　'+bag.length+' / 6';
  c.find('.q-bag').classList.toggle('q-bulge',weight>17);
  c.el('ok').disabled=bag.length!==6;
  c.note(weight>17?'箱子有点鼓，仍可合上。'+last: last||'点选装箱，再点一次取回。现蒸红团趁热吃，带走的是即食装。');
 }
 goods.forEach(({id,name,form})=>c.click(id,()=>{
  const i=bag.indexOf(id);
  if(i>=0){bag.splice(i,1);last='已取回'+name+'。'}
  else{
   if(bag.length===6){c.note('箱里已有六件。先点一件取回，再换别的。',true);return}
   bag.push(id);last=name+' · '+form+'。';
  }
  c.sound.play('tap');paint();
 }));
 c.click('redo',()=>{bag.length=0;last='';paint()});
 c.click('ok',()=>c.done('六味装箱',2,{pack:bag.slice()}));paint();
}

export function finish(c){
 const items=c.run.pack.map(byId);
 c.show(`<div class="q-mini-receipt">
 <div>${items.map(g=>`<span>${art(g.id)}${g.name}</span>`).join('')}</div>
 <p>我最想带走<b>${items[0].name}</b>。${items[0].why}</p></div>
 ${confirm('生成年货单，进入自由模式')}`,'集齐七张日票后，可在六景地图的“我的路引”里保存年货单。');
 c.click('ok',()=>c.done('七日莆田 · 通关'));
}

// Rasterise our own SVG illustrations offline so a single PNG can be saved
// from a local file, without a canvas readback from the WebGL context.
function painted(svg,w=384,h=w){
 const img=new Image();
 return new Promise((resolve,reject)=>{
  img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('SVG'));
  const sized=svg.replace('<svg ','<svg width="'+w+'" height="'+h+'" ');
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(sized);
 });
}
export async function makeReceipt(run){
 const list=run.pack.map(byId),dream=dreams[run.dream],page=document.createElement('canvas');
 page.width=1080;page.height=1560;
 const c=page.getContext('2d');if(!c)throw new Error('2d');
 const [lamp,mark,skyline,...pictures]=await Promise.all([painted(art('lantern',run.lamp)),painted(art(dream[1],run.lamp)),painted(mountain,1410,279),...list.map(g=>painted(art(g.id)))]);
 const red='#a22f1d',teal='#123f3c',gold='#d3a454',ivory='#fff5de',black='#352923';
 const serif='"STSong","Songti SC","Noto Serif CJK SC","SimSun",serif';
 const sans='"PingFang SC","Microsoft YaHei",sans-serif';
 function box(x,y,w,h,fill,line=null,r=0){
  c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);
  if(fill){c.fillStyle=fill;c.fill()}if(line){c.strokeStyle=line;c.lineWidth=2;c.stroke()}
 }
 function writing(s,x,y,size,color=teal,bold=true,font=serif,align='center'){
  c.fillStyle=color;c.font=(bold?'bold ':'')+size+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y);
 }
 function rule(y){box(113,y,854,2,'#dab771')}
 box(0,0,1080,1560,teal);box(21,21,1038,1518,null,gold,44);
 box(39,39,1002,1482,ivory,null,35);
 c.save();c.clip();c.drawImage(skyline,39,1322,1002,199);c.restore();
 box(57,57,966,1446,null,gold,23);box(64,64,952,1432,null,gold,19);
 // Punched corners and double rules echo the seven paper day tickets.
 for(const x of [67,1013])for(const y of [67,1493]){
  c.save();c.translate(x,y);c.rotate(Math.PI/4);box(-18,-18,36,36,red,gold);c.restore();
 }
 writing('七 日 莆 田   ·   过 大 年',540,131,34,red);
 writing('莆田年货单',540,233,90);
 writing('年过了两遍，人只走一遍。',540,310,31,black,false);
 rule(356);
 list.forEach((item,i)=>{
  const x=116+i%3*291,y=391+Math.floor(i/3)*291;
  box(x,y,268,268,i?'#faecd2':'#f8e0b9','#dbb470',23);
  writing(digits(i+1),x+32,y+34,24,red,false,sans);
  c.drawImage(pictures[i],x+52,y+8,164,164);
  writing(item.name,x+134,y+188,33);
  writing(item.form,x+134,y+232,24,'#744633',false,sans);
 });
 writing('首选　'+list[0].name,540,1004,35,red);
 writing(list[0].why,540,1063,29,black,false,sans);
 rule(1113);
 c.drawImage(lamp,125,1134,107,107);c.drawImage(mark,538,1139,102,102);
 writing('除夕挑的灯',244,1167,25,red,false,sans,'left');
 writing(lantern(run.lamp).name,244,1213,32,teal,true,serif,'left');
 writing('九鲤湖一梦',665,1167,25,red,false,sans,'left');
 writing(dream[0],665,1213,32,teal,true,serif,'left');
 rule(1260);
 writing('围炉留话　“'+wishes[run.wish]+'”',540,1317,32);
 days.forEach((day,i)=>{
  const x=181+120*i;
  c.save();c.translate(x,1407);c.rotate((i%3-1)*.074);
  box(-45,-38,90,76,ivory,red,13);box(-40,-33,80,66,null,red,8);
  writing(day.date,0,1,30,red);c.restore();
 });
 return page.toDataURL('image/png');
}

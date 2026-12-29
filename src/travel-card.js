// Six stamp dies. The lines are drawn in the same 100 by 100 square on
// both the stamp strip and the exported postcard.
const dies={
 mazu:'M49 14v9 M19 24q8 8 19 3l12-5 12 5q11 5 19-3l-6 9H25z M36 34v9M64 34v9 M13 39q20 10 37 0 17 10 37 0l-6 10H19z M26 50v16m12-16v15m24-15v15m12-15v16 M19 72q8-5 16 0t16 0t16 0t15 0 M25 80q7-4 14 0t14 0t14 0t10 0',
 xinghua:'M21 45V34h58v11 M25 32l7-9h36l7 9 M15 23q9 6 17 0m36 0q9 6 17 0 M34 36v9m11-9v9m10-9v9m11-9v9 M14 46h72v6H14z M18 53l-3 22h24V65a11 11 0 0122 0v10h24l-3-22 M23 60h9m35 0h10M23 67h8m38 0h8',
 guanghua:'M50 10v13 M40 19h20 M39 22L28 29h44L61 22z M37 30v7l-11 4h48l-11-4v-7 M35 42v7l-11 4h52l-11-4v-7 M32 54v7l-11 4h58l-11-4v-7 M31 66v9l-9 5h56l-9-5v-9 M50 34v4m0 7v4m0 8v4m-4 15v-4a4 4 0 018 0v4',
 jiulihu:'M13 47l17-19 5 5 10-15 9 12 6-4 11 12 5-3 12 15 M18 55l9-9h15q-2 15-9 23 M49 42q0 18-7 27 M60 44h11l10 12 M57 48q-1 14-4 18m11-17-1 17 M23 73q9-5 18 0t18 0t18 0 M31 81h38',
 mulan:'M15 41l12-8 8 3 13-11 14 10 11-5 12 10 M12 49h76 M19 50v13m12-13v12m13-12v12m12-12v12m13-12v12m12-12v13 M16 69q8-5 17 0t17 0t17 0t17 0 M25 77q7-4 14 0t14 0t14 0t9 0 M50 15v2',
 shaolin:'M10 40q10 5 19 1V30h42v11q9 4 19-1 M19 46h62 M31 23q9 5 19-3 10 8 19 3 M23 29h54 M20 46v29m13-29v29m34-29v29m13-29v29 M15 54h70 M16 76h8m5 0h8m26 0h8m5 0h8 M45 82h10m-15-6h20m-18-6h16'
};
const storeKey=id=>'putian.postcard.v1.'+id;
export function normalizeStamp(raw){
 if(!raw||!Number.isSafeInteger(raw.at)||raw.at<1||raw.at>8640000000000000||typeof raw.note!=='string')return null;
 return {at:raw.at,note:[...raw.note.replace(/[\u0000-\u001f]/g,' ')].slice(0,32).join('')};
}
export function stampBook(storage=()=>localStorage){
 const local=new Map();
 return {
  get(id){
   if(local.has(id))return local.get(id);
   try{return normalizeStamp(JSON.parse(storage().getItem(storeKey(id))))}catch{return null}
  },
  save(id,value){
   const stamp=normalizeStamp(value);
   if(!Object.prototype.hasOwnProperty.call(dies,id)||value!==null&&!stamp)return false;
   try{
    if(stamp)storage().setItem(storeKey(id),JSON.stringify(stamp));
    else storage().removeItem(storeKey(id));
    local.delete(id);return true;
   }catch{
    if(stamp)local.set(id,stamp);
    else local.delete(id);
    return false;
   }
  }
 };
}
function stamp(ctx,id,x,y,size,ink){
 ctx.save();ctx.translate(x,y);ctx.scale(size/100,size/100);ctx.translate(-50,-50);
 ctx.strokeStyle=ink;ctx.lineJoin='round';ctx.lineCap='round';
 for(const [r,w] of [[49,2],[45,1.1]]){
  ctx.beginPath();ctx.arc(50,50,r,0,Math.PI*2);ctx.lineWidth=w;ctx.stroke();
 }
 ctx.lineWidth=2.85;ctx.stroke(new Path2D(dies[id]));
 ctx.restore();
}
const fmt=ms=>{
 const d=new Date(ms),pad=n=>String(n).padStart(2,'0');
 return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('.');
};
export function cardPainter(canvas,scene,frame){
 const ctx=canvas.getContext('2d');
 if(!frame?.width||!frame.height||!ctx)throw Error('No rendered frame');
 // Size follows the visitor's view, with a hard ceiling on the bitmap.
 const W=Math.min(1200,Math.round(2030*frame.width/frame.height)+84);
 const H=Math.round((W-84)*frame.height/frame.width);
 canvas.width=W;canvas.height=H+370;
 ctx.fillStyle='#fbf6e7';ctx.fillRect(0,0,W,canvas.height);
 ctx.drawImage(frame,42,42,W-84,H);
 const ink='#143f38',seal='#ad3d26';
 const line=(x,y,t,font,color,max)=>{ctx.fillStyle=color;ctx.font=font;ctx.fillText(t,x,H+y,max)};
 return (note,ms)=>{
  ctx.fillStyle='#fbf6e7';ctx.fillRect(0,H+42,W,330);
  const serif='"Songti SC","STSong",SimSun,serif',sans='"Microsoft YaHei",sans-serif';
  line(48,111,'走 进 莆 田     /     山 海 行 记     '+scene.n,'bold 26px '+sans,seal,W-255);
  line(42,194,scene.title,'bold 66px '+serif,ink,W-285);
  stamp(ctx,scene.id,W-131,H+149,164,seal);
  ctx.strokeStyle='#9caa96';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(44,H+254);ctx.lineTo(W-42,H+254);ctx.stroke();
  const message=note?.trim()||scene.copy[0];
  line(46,317,message,'32px '+serif,ink,W-304);
  line(W-219,316,fmt(ms),'26px '+sans,'#536c61',175);
 };
}
export function mountPostcard({scene,meta,body,make,action,capture,book,drafts}){
 const current=meta.find(s=>s.id===scene.id),id=scene.id;
 let saved=book.get(id);
 const header=make('div','jr-passhead','',body);
 make('strong','','六景印记',header);
 const count=make('span','','',header);
 const list=make('div','jr-seals','',body);
 function badgeStrip(){
  list.replaceChildren();let total=0;
  for(const s of meta){
   const record=book.get(s.id);if(record)total++;
   const item=make('div','jr-stamp','',list);
   item.dataset.stamped=String(!!record);
   const picture=make('canvas','','',item);
   picture.width=picture.height=144;
   picture.setAttribute('aria-hidden','true');
   stamp(picture.getContext('2d'),s.id,72,72,138,record?'#ad3d26':'#aaa58f');
   const name=make('span','',s.short.replace('街区','').replace('妈祖祖庙','祖庙'),item);
   name.setAttribute('aria-label',s.title+(record?'，已盖章':'，未盖章'));
  }
  count.textContent=total+' / '+meta.length;
 }
 badgeStrip();
 const card=make('canvas','jr-postcard','',body);
 card.setAttribute('role','img');card.setAttribute('aria-label',current.title+'，当前视角纪念卡预览');
 const label=make('label','jr-post-label','写给这站的寄语',body);
 const input=make('input','','',label);
 input.type='text';input.maxLength=32;input.placeholder='留一句话，或使用景区题词';
 input.value=drafts.get(id)??saved?.note??'';
 input.autocomplete='off';
 const status=make('p','jr-card-status',saved?'本机印记 · '+fmt(saved.at):'用眼前的风景制卡。寄语和印章只保存在当前浏览器。',body);
 status.setAttribute('role','status');
 let repaint=null;
 const refresh=()=>{
  try{repaint=cardPainter(card,current,capture());repaint(input.value,Date.now());}
  catch{card.hidden=true;status.textContent='当前画面无法制卡，仍可以保存寄语和印章。'}
 };
 refresh();
 function cancelRemoval(){
  if(remove.dataset.confirm!=='true')return;
  remove.textContent='删除记录';delete remove.dataset.confirm;
  status.textContent='已取消删除。';
 }
 input.oninput=()=>{cancelRemoval();drafts.set(id,input.value);repaint?.(input.value,Date.now())};
 const row=make('div','jr-note-actions','',body);
 const mark=action(row,saved?'更新寄语':'盖章留念',()=>{
  cancelRemoval();
  saved={note:input.value.trim(),at:saved?.at??Date.now()};
  const ok=book.save(id,saved);
  drafts.delete(id);status.textContent=ok?'已盖章 · 寄语保存在本机。':'浏览器未允许保存，本次记录只在当前页面有效。';
  mark.textContent='更新寄语';remove.hidden=false;badgeStrip();
 },'jr-primary','stamp');
 if(!card.hidden)action(row,'下载纪念卡',()=>{
  try{
   const file=document.createElement('a');
   file.download='走进莆田-'+current.short+'-'+fmt(Date.now())+'.png';
   file.href=card.toDataURL('image/png');file.click();
  }catch{status.textContent='浏览器无法保存图片，请尝试将网页放在独立浏览器中打开。'}
 },'jr-option','download');
 const remove=action(row,'删除记录',()=>{
  if(remove.dataset.confirm!=='true'){
   remove.dataset.confirm='true';remove.textContent='确认删除';
   status.textContent='再点一次，将删除本景的印章和寄语。';return;
  }
  cancelRemoval();
  const removed=book.save(id,null);
  if(!removed&&book.get(id)){
   status.textContent='浏览器拒绝删除本机记录，请检查存储权限。';return;
  }
  drafts.delete(id);saved=null;input.value='';repaint?.('',Date.now());
  status.textContent=removed?'本景印章和寄语已移除。':'已清除本页记录，浏览器未允许删除本机数据。';
  mark.textContent='盖章留念';remove.hidden=true;badgeStrip();
 },'jr-option','remove-stamp');
 remove.hidden=!saved;
}

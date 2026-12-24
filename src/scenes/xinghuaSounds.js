import {synthesizeWorkbench} from '../music-workbench.js';
import {plates} from '../music-instruments.js';
import {board} from './xinghuaMakers.js';
import oldView from '../photos/xinghua.webp';
import credits from '../photos/attribution-heritage.json';

export const streetSpecs={book:['书铺','巷中图谱',book],scroll:['莆阳书房','文献路长卷',d=>book(d,true)],bells:['云锣室','听两面锣',bells]};
function book(d,wide=false){
 const {load,remember,btn,row,get,clamp}=d;
 const s=load('reader',{page:0,mark:-1,pan:0},s=>[0,1,2].includes(s.page)&&[-1,0,1,2].includes(s.mark)&&Number.isFinite(s.pan));
 if(wide&&s.mark!==-1&&s.opened!==s.mark){s.opened=s.mark;s.pan=s.page=s.mark}
 const a=board(d,wide?'横拖长卷。手停在哪儿，卷子就留在哪儿。收起卷子，从窗口看看真正的街口。':'按住图页可放大，拖动看局部。夹好书签，楼上莆阳书房接着读。',row(btn('prev','上一页')+btn('next','下一页'))+row(btn('mark','夹书签',true)+btn('find','回书签'))+'<small data-credit></small>');
 const {c,line,oval,rect,angle,clear,label,gestures,status,fade}=a;
 const photo=new Image(),words=['古谯楼 · 券门','飞檐 · 屋脊','文献路 · 实景'],meta=credits.xinghua;
 let zoom=false,cx=0,cy=0,lastX=0;
 function roof(x,y,w){
  c.save();c.translate(x,y);c.scale(w/200,w/200);
  for(let i=-33;i<=33;i++){
   const a=i*5,b=i*6,h=-Math.pow(i/33,6)*36;
   line(a,h*.66,b,48+h,i%2?'#415755':'#67736a',5);
   oval(b,48+h,3,3,'#2e403c')
  }
  for(let j=-1;j<=1;j+=2){
   c.beginPath();c.moveTo(0,-2);c.quadraticCurveTo(j*165,2,j*184,-39);c.lineWidth=7;c.strokeStyle='#334638';c.stroke()
  }
  c.restore()
 }
 function sheet(n){
  rect(-354,-219,708,438,fade(-354,0,354,0,['#ebcf9c','#fff2ca','#d9bb8a']),5);
  if(n<2){
   if(!n){
    rect(-233,-32,466,160,'#b38966');
    for(let i=0;i<7;i++)for(let j=-5;j<5;j++)rect(j*46+4,122-i*23,44,21,(i+j)%3?'#c6ac87':'#c0a27b');
    for(let i=-4;i<=4;i++)rect(i*46-4,-129,8,93,'#8b4330');
    rect(-201,-119,400,69,'#893624');
    for(let i=-3;i<=3;i++){rect(i*53-20,-107,40,47,'#634230');for(let j=-1;j<=1;j++)rect(i*53+9*j,-107,2,47,'#bf8d4d')}
    roof(0,-158,247);roof(0,-85,265);
    oval(0,70,83,83,'#634638','#ecce98',13);rect(-82,66,164,82,'#634638');
    for(let i=0;i<=12;i++)angle(0,70,-Math.PI*.5+i*Math.PI/12,()=>line(0,-76,0,-91,'#845c35',2));
    rect(-38,-54,76,21,'#263d33');label(0,-38,'古谯楼','#ffedb5',15)
   }else{
    for(let i=-3;i<=3;i++){rect(i*73-11,-32,22,164,'#8f3e2b');rect(i*73-18,108,36,20,'#a79b83');rect(i*73-31,-41,62,12,'#9b6235')}
    rect(-245,-64,490,26,'#8a422c');rect(-245,-59,490,5,'#ce9c56');
    for(let i=-8;i<=8;i++)angle(i*31,-70,.25,()=>rect(-6,-34,12,41,'#734031'));
    roof(0,-145,298);
    for(let i=-6;i<=6;i++){line(i*36,-21,i*36,90,'#886849',3);line(i*36,22,i*36+33,57,'#886849',3);line(i*36,57,i*36+33,22,'#886849',3)}
   }
   label(0,187,'图绘  ·  '+words[n],'#60452c',26)
  }else if(photo.naturalWidth){
   const f=Math.min(632/photo.naturalWidth,338/photo.naturalHeight),w=photo.naturalWidth*f,h=photo.naturalHeight*f;
   c.drawImage(photo,-w/2,-177,w,h);label(0,190,'实景  ·  '+meta.date,'#674635',21)
  }
  if(s.mark===n){rect(245,-222,37,91,'#a53f26',1);label(264,-154,'藏','#f6dbab',20)}
 }
 function draw(){
  clear();c.save();c.beginPath();c.rect(24,29,752,442);c.clip();c.translate(400,250);
  if(zoom){c.translate(-cx,-cy);c.scale(2,2)}
  if(wide){for(let n=0;n<3;n++)angle((n-s.pan)*710,0,0,()=>sheet(n))}
  else sheet(s.page);
  c.restore();
  if(wide)for(const p of [19,748])rect(p,11,33,478,fade(p,0,p+33,0,['#73442f','#e8ad61','#65381f']),13);
  get('prev').disabled=wide?s.pan<.01:s.page===0;get('next').disabled=wide?s.pan>1.99:s.page===2;
  get('mark').textContent=s.mark===s.page?'取下书签':'夹书签';get('find').disabled=s.mark<0;
  status((s.page+1)+' / 3　'+words[s.page]+(s.mark===-1?'':'　书签在第 '+(s.mark+1)+' 页'));
  get('credit').innerHTML=(s.page===2||wide&&s.pan>1.42)?'<a href="'+meta.source+'" target="_blank" rel="noopener noreferrer">'+meta.author+'</a> · <a href="'+meta.licenseUrl+'" target="_blank" rel="noopener noreferrer">'+meta.license+'</a> · 等比缩小并转为 WebP':''
 }
 photo.onload=draw;photo.src=oldView;
 function move(x,y){
  if(wide){s.pan=clamp(s.pan+(lastX-x)/710,0,2);s.page=Math.round(s.pan);lastX=x}
  else{cx=clamp(x-400,-314,314);cy=clamp(y-250,-210,210)}
  draw()
 }
 gestures((x,y)=>{zoom=!wide;lastX=x;move(x,y)},move,()=>{zoom=false;draw()});
 function set(n){s.page=s.pan=clamp(n,0,2);draw()}
 get('prev').onclick=()=>set(wide?Math.ceil(s.pan)-1:s.page-1);get('next').onclick=()=>set(wide?Math.floor(s.pan)+1:s.page+1);get('find').onclick=()=>set(s.mark);
 get('mark').onclick=()=>{s.mark=s.mark===s.page?-1:s.page;delete s.opened;draw()};draw();return ()=>{photo.onload=null;remember('reader',s)}
}
export function voices(muted){
 const nodes=new Map(),buffers=new Map();let ctx;
 function stop(key){
  for(const [n,{source,gain}] of nodes)if(key==null||key===n){
   gain.gain.setTargetAtTime(.0001,ctx.currentTime,.02);source.stop(ctx.currentTime+.11);nodes.delete(n)
  }
 }
 function play(kind,midi,delay=0){
  if(muted())return false;
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return false;
  ctx??=new Audio();ctx.resume();
  const key=kind+midi;
  if(!buffers.has(key)){
   const pcm=synthesizeWorkbench({kind,midi},22050),b=ctx.createBuffer(1,pcm.length,22050);
   b.copyToChannel(pcm,0);buffers.set(key,b)
  }
  stop(key);
  const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffers.get(key);gain.gain.value=kind==='gong'?.25:.33;
  if(kind==='gong')source.playbackRate.value=440*Math.pow(2,(midi-69)/12)/132;
  source.connect(gain).connect(ctx.destination);source.onended=()=>{source.disconnect();gain.disconnect();if(nodes.get(key)?.source===source)nodes.delete(key)};
  nodes.set(key,{source,gain});source.start(ctx.currentTime+delay);return true
 }
 return {play,stop,close(){stop();const done=ctx;if(done)setTimeout(()=>done.close(),130)}}
}
function bells(d){
 const {get,row,btn,muted}=d;
 const {clear,oval,line,shine,rect,label,gestures,status}=board(d,'点两面锣，听一前一后的余响。按住一面可止住它，另一面继续响。右廊可自由演奏。',row(btn('pair','依次听',true)+btn('together','一起听'))+row(btn('quiet','全部止音')));
 const api=voices(muted);let chosen=[],timer,frame,lit=new Map();
 const pos=i=>[400+(i===9?0:(i%3-1)*173),413-Math.floor(i/3)*108];
 function draw(){
  clear();const now=performance.now();let moving=false;
  for(let i=0;i<5;i++)rect(i===0?304:132,29+i*108,i===0?192:536,10,'#be7a43',3);
  for(let i=0;i<4;i++)rect(143+i*169,i===1||i===2?32:139,9,i===1||i===2?439:332,'#ce9954');
  for(let i=0;i<10;i++){
   const [x,y]=pos(i),age=now-(lit.get(i)??-4000),r=48-Math.floor(i/3)*1.8;
   if(age<2000&&age>=0)moving=true;
   const dx=age>=0?Math.sin(age*.035)*Math.exp(-age/425)*7:0;
   for(const s of [-1,1])line(x+s*42,y-51,x+dx+s*23,y-32,'#fbe4a9',3);
   oval(x+dx,y,r,r,shine(x+dx,y,r,['#fff6ac','#c8994d','#89552c']),chosen.includes(i)?'#fff7e1':'#c0964d',chosen.includes(i)?4:2);
   oval(x+dx,y,r*.72,r*.72,null,'#96602b',2);
   label(x+dx,y+9,String(i+1),'#4f2914',26)
  }
  frame=moving?requestAnimationFrame(draw):null
 }
 function sound(i,delay=0){
  if(!api.play('gong',plates[i],delay)){status('请先打开声音。');return}
  lit.set(i,performance.now()+delay*1000);if(!frame)draw();
 }
 function sync(){get('pair').disabled=get('together').disabled=chosen.length!==2;status(chosen.length?'选中 '+chosen.map(i=>'第 '+(i+1)+' 面').join(' 和 '):'先轻敲一面锣。')}
 gestures((x,y)=>{
  const i=plates.findIndex((_,i)=>{const [u,v]=pos(i);return Math.hypot(u-x,v-y)<65});if(i===-1)return;
  chosen=[...chosen.filter(n=>n!==i),i].slice(-2);sync();sound(i);
  timer=setTimeout(()=>{api.stop('gong'+plates[i]);lit.delete(i);status('第 '+(i+1)+' 面已止音。')},455)
 },()=>{},()=>clearTimeout(timer));
 get('quiet').onclick=()=>{api.stop();lit.clear();status('十面锣都静下来了。')};
 for(const q of ['pair','together'])get(q).onclick=()=>{api.stop();sound(chosen[0]);sound(chosen[1],q==='pair'?.68:0);status(q==='pair'?'先后起音':'两面齐响')};
 sync();draw();return ()=>{clearTimeout(timer);cancelAnimationFrame(frame);api.close()}
}

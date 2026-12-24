import {scentState} from './xinghuaScent.js';
import {jadeSample} from './xinghuaSamples.js';
import {jadeLight} from './xinghuaJadeLight.js';
import {design,setDesign,paintInk} from './xinghuaUmbrellaArt.js';
const pi=Math.PI,tau=pi*2;
export const makerSpecs={rice:['兴化米粉','摊粉入筛',rice],peel:['荔枝铺','开壳见玉',peel],weigh:['荔枝铺','提秤装篮',weigh],scent:['香铺','折纸束香',scent],paste:['纸伞铺','糊纸绘花',paste],lamp:['玉雕间','一灯看玉',lamp]};
export function board({art,side,drag,get},text,controls){
 art.innerHTML='<canvas width="1200" height="750"></canvas>';
 side.innerHTML='<p>'+text+'</p>'+controls+'<output aria-live="polite"></output>';
 const cv=art.firstElementChild,c=cv.getContext('2d');c.scale(1.5,1.5);
 const line=(x,y,u,v,col,w=2)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()};
 const oval=(x,y,w,h,col,border,b=1,a=0)=>{c.beginPath();c.ellipse(x,y,w,h,a,0,tau);if(col){c.fillStyle=col;c.fill()}if(border){c.strokeStyle=border;c.lineWidth=b;c.stroke()}};
 const rect=(x,y,w,h,col,r=0)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()};
 const label=(x,y,t,color='#f9e9bb',size=23)=>{c.font='500 '+size+'px serif';c.fillStyle=color;c.textAlign='center';c.fillText(t,x,y)};
 const fade=(x,y,u,v,colors)=>{const g=c.createLinearGradient(x,y,u,v);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const shine=(x,y,r,colors)=>{const g=c.createRadialGradient(x-r*.35,y-r*.48,r*.08,x,y,r);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const angle=(x,y,a,fn)=>{c.save();c.translate(x,y);c.rotate(a);fn();c.restore()};
 function at(e){const r=cv.getBoundingClientRect();return [(e.clientX-r.x)*800/r.width,(e.clientY-r.y)*500/r.height,e.timeStamp]}
 const gestures=(begin,move=begin,end)=>drag(cv,e=>begin(...at(e)),e=>move(...at(e)),e=>end?.(...at(e)));
 const clear=()=>{c.clearRect(0,0,800,500);c.lineJoin=c.lineCap='round'};
 return {cv,c,line,oval,rect,label,fade,shine,angle,gestures,clear,status:s=>side.querySelector('output').textContent=s};
}
function rice(d){
 const {get,btn,row,slider,clamp,load,remember}=d;
 const {c,oval,line,rect,fade,angle,label,gestures,clear,status}=board(d,'沿筛面拖开细粉，慢慢走，细丝会落得更密。换成拨散，轻扫聚成团的地方。',row(btn('lay','摊丝')+btn('brush','拨散'))+slider('raise','提筛',0,68,0)+row(btn('dry','看干样')+btn('bundle','收一束',true))+row(btn('undo','撤回')+btn('reset','清筛')));
 const s=load('rice',{points:[],dry:false,lift:0,packs:0},a=>Array.isArray(a.points)&&a.points.length<1600);
 get('raise').value=s.lift;
 let mode='lay',last,history=[];
 const back=()=>{history.push({points:s.points.map(p=>p.slice()),packs:s.packs});if(history.length>16)history.shift()};
 function render(){
  clear();let h=Math.cos(s.lift*pi/180);
  oval(345,310,307,h*154,'#12180f70');
  c.save();c.translate(330,250);c.scale(1,h*.76);
  for(let j=4;j>=0;j--)oval(0,j*4/h,294,294,j?'#97623d':'#c38751','#f6c77f',3);
  c.save();oval(0,0,278,278,'#965836');c.clip();c.rotate(.22);
  for(let x=-280;x<280;x+=11){line(x,-280,x,280,'#bc8045',8);line(-280,x,280,x,'#d39c5c',6)}
  for(let x=-280;x<280;x+=11)for(let y=-280+(x+280)%22;y<280;y+=22)line(x,y-4,x,y+4,'#bf884f',8);
  c.rotate(-.22);
  for(const [x,y,a,len] of s.points){
   angle(x,y,a,()=>{
    for(let z=-5;z<=5;z+=2.5){
     for(const shade of [true,false]){
      const q=z+(shade?4:0);c.strokeStyle=shade?'#5f2e1966':s.dry?'#fff3ce':z===0?'#ffffff':'#d6e5dfea';c.lineWidth=shade?3.5:2.2;c.beginPath();c.moveTo(-len,q);c.bezierCurveTo(-len*.24,q+z*.38+7,len*.27,q-z*.45-8,len,q);c.stroke();
     }
    }
   })
  }
  c.restore();oval(0,0,278,278,null,'#f2bb71',6);
  for(let i=0;i<56;i++)angle(0,0,tau*i/56,()=>line(278,0,295,5,'#764627',5));
  if(!s.points.length)label(0,12,'在这里摊开','#583a29',32);c.restore();
  rect(645,70,126,354,fade(640,0,775,0,['#8e6542','#d9a46a','#87522d']),16);
  for(let j=0;j<Math.min(3,s.packs);j++)angle(681+j*29,249,j*.05-.05,()=>{
   for(let i=-13;i<=13;i+=2)line(i,-116+Math.sin(i)*7,i*.9,113+Math.cos(i)*5,i%4===1?'#e4c48f':'#fff6d9',3);
   rect(-16,-28,32,56,'#b3472d',3);label(0,6,'束','#fff9d2',18)
  });
  label(709,461,'柜旁 '+s.packs+' 束');get('bundle').disabled=!s.points.length;get('undo').disabled=!history.length;
  get('dry').textContent=s.dry?'看湿样':'看干样';
  for(const m of ['lay','brush'])get(m).setAttribute('aria-pressed',mode===m);
  const xs=s.points.map(a=>a[0]);status((s.dry?'干样 · 米白':'湿样 · 透亮')+' ｜ 提筛 '+s.lift+'°'+(xs.length?' ｜ 摊宽 '+Math.min(100,Math.round((Math.max(...xs)-Math.min(...xs)+42)/5.55))+'%':''));
 }
 function mark(x,y,t){
  x-=330;y=(y-250)/(.76*Math.cos(s.lift*pi/180));
  if(Math.hypot(x,y)>275){last=undefined;return}
  const [u,v,m]=last??[x-5,y,t-30],dx=x-u,dy=y-v,r=Math.hypot(dx,dy);
  if(r<2)return;
  if(mode==='brush'){
   for(let p of s.points){const f=Math.max(0,1-Math.hypot(p[0]-x,p[1]-y)/90);
    const X=p[0]+dx*f*.72,Y=p[1]+dy*f*.72;if(Math.hypot(X,Y)<263){p[0]=X;p[1]=Y}}
  }else{
   const n=Math.min(30,Math.ceil(r/19+Math.min(120,t-m)/38));
   for(let i=1;i<=n&&s.points.length<900;i++)s.points.push([u+dx*i/n+Math.sin(t+i)*5,v+dy*i/n+Math.cos(t+i)*8,Math.atan2(dy,dx)+.098*Math.sin(t),20+Math.cos(i+t)*5])
  }
  last=[x,y,t];render()
 }
 gestures((...p)=>{back();last=null;mark(...p)},mark,()=>remember('rice',s));
 get('raise').oninput=e=>{s.lift=+e.target.value;render()};
 for(const m of ['lay','brush'])get(m).onclick=()=>{mode=m;render()};
 get('dry').onclick=()=>{s.dry=!s.dry;render()};
 get('undo').onclick=()=>{Object.assign(s,history.pop());render()};
 for(const op of ['reset','bundle'])get(op).onclick=()=>{back();if(op==='bundle')s.packs++;s.points=[];mode='lay';render()};
 render();return ()=>remember('rice',s)
}
const weights=[64,41,52,73,61,39,56,67];
const basket=d=>d.load('basket',{open:0,taken:-1,pan:[],packed:[]},s=>Number.isFinite(s.open)&&Number.isInteger(s.taken)&&Array.isArray(s.pan)&&Array.isArray(s.packed));
function berry(a,x,y,r){
 const {oval,shine,angle,line}=a;
 oval(x,y,r,r*1.06,shine(x,y,r,['#ffab66','#b62227','#681c23']));
 for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
  const u=(i+.39*Math.sin(j))*r*.205,v=j*r*.20;if(Math.hypot(u,v)<.9*r)oval(x+u,y+v,r*.073,r*.066,'#7d142059','#ffc67e78',r*.026);
 }
}
function branch(a,x,y,i,r){
 const {oval,line,label}=a;
 line(x,y-24,x+10,y-47,'#734627',4);oval(x+24,y-40,22,7,'#78a066',null,0,.4);
 berry(a,x+16,y+8,r*.82);berry(a,x-10,y-10,r);if(weights[i]>55)berry(a,x-17,y+16,r*.86)
}
function peel(d){
 const {get,row,btn,clamp,remember}=d,s=basket(d);
 const a=board(d,'从果蒂向下划，红壳翻开，再分开果肉看核。剩下的整枝可以带去后间称重。',row(btn('next','再挑一枝'))),{c,clear,oval,shine,rect,line,label,gestures,status}=a;
 const available=i=>!s.pan.includes(i)&&!s.packed.includes(i);
 function pick(){s.taken=weights.findIndex((_,i)=>available(i));if(s.taken>=0){s.open=0;s.packed.push(s.taken)}}
 if(s.taken===-1)pick();
 function render(){
  clear();oval(635,277,145,135,'#9e6336','#eabc7e',11);
  weights.forEach((_,i)=>{if(available(i))branch(a,635+82*Math.cos(i*pi/4),278+86*Math.sin(i*pi/4),i,24)});
  get('next').disabled=s.open<.99||!weights.some((_,i)=>available(i));
  if(s.taken<0){label(235,245,'整果都在后间');status('下一篮还在路上。');return}
  const n=clamp((s.open-.68)/.32,0,1),p=clamp(s.open/.69,0,1),y=239;
  oval(244,422,158,21,'#0a171670');
  oval(244,y,54,90,shine(244,y,99,['#ab663e','#5a2417','#271616']));
  for(const h of [-1,1]){
   c.save();c.translate(244+h*n*75,y+n*15);c.rotate(n*h*.22);c.beginPath();c.rect(h<0?-195:-4,-160,199,330);c.clip();oval(0,0,133,145,shine(0,0,148,['#fffefa','#f5f1d8','#bfbd9e']));c.restore();
   c.save();c.translate(244,362);c.rotate(p*h*.99);c.translate(0,-123);c.beginPath();c.rect(h<0?-180:-2,-183,182,347);c.clip();
   berry(a,0,0,149);oval(h*12,1,31*p,152,'#f6b79b');c.restore();
  }
  c.save();c.translate(244,362);c.rotate(-p*.99);c.translate(-244,-362);line(244,51,244,95,'#bd9760',9);oval(277,43,39,13,'#96b865',null,0,-.41);c.restore();
  label(244,479,s.open>.96?'果核':p>.88?'向下分开果肉':'沿果蒂向下剥');
  status(s.open>.96?'白肉分开，露出深褐色的核。':s.open>.6?'果皮的内侧呈淡粉色。':'凸起的红壳下，藏着一层薄膜。')
 }
 let origin=0;
 gestures((x,y)=>{origin=x<475&&s.taken>=0?y:NaN},(x,y)=>{if(Number.isFinite(origin)){s.open=clamp(s.open+Math.max(0,y-origin)/340,0,1);origin=y;render()}});
 get('next').onclick=()=>{pick();render()};render();return ()=>remember('basket',s)
}
function weigh(d){
 const {get,btn,row,remember}=d,s=basket(d);
 const a=board(d,'点左边的果枝放进秤盘，点盘里的果枝取回。空盘归零后再装篮。',row(btn('zero','空盘归零')+btn('pack','装篮',true))+row(btn('fresh','换一篮整果'))),{c,clear,oval,rect,line,label,angle,gestures,status}=a;
 const pos=i=>[75+i%3*98,140+Math.floor(i/3)*119],pan=i=>[408+i%4*91,110+Math.floor(i/4)*65];
 let angleNow=0,velocity=0,frame=0;
 function draw(){
  clear();rect(27,55,292,383,'#ad7543',43);rect(37,65,272,363,'#824e30',41);
  for(let i=0;i<8;i++)if(!s.packed.includes(i)&&!s.pan.includes(i))branch(a,...pos(i),i,27);
  rect(409,216,266,235,'#a03629',36);rect(356,184,372,40,'#bec1b2',18);
  s.pan.forEach((i,j)=>branch(a,...pan(j),i,20));
  oval(543,333,103,103,'#fff2cb','#ebbf72',6);
  for(let j=0;j<=50;j++)angle(543,333,(j-25)*pi/32,()=>line(0,-88,0,j%5?-79:-70,'#563a2d',j%5?2:4));
  angle(543,333,angleNow,()=>line(0,13,0,-77,'#c14329',6));oval(543,333,9,9,'#73432c');
  label(543,387,mass()+' g','#623927',27);label(175,473,'整果');label(540,480,'秤盘')
 }
 function mass(){return s.pan.reduce((m,i)=>m+weights[i],0)+(s.zero?0:23)}
 function swing(){
  const goal=(mass()/500-.5)*pi*50/32;
  velocity=velocity*.77+(goal-angleNow)*.13;angleNow+=velocity;draw();
  frame=Math.abs(velocity)+Math.abs(goal-angleNow)>.004?requestAnimationFrame(swing):0;
 }
 function refresh(){
  get('zero').disabled=!!s.pan.length;get('pack').disabled=!s.pan.length||!s.zero;
  status('秤盘 '+s.pan.length+' 枝 ｜ '+(s.zero?mass()+' 克':'空盘含托重 23 克')+' ｜ 已装 '+(s.count||0)+' 枝');
  if(!frame)swing()
 }
 gestures((x,y)=>{
  const hit=([u,v])=>Math.hypot(x-u,y-v)<52,j=s.pan.findIndex((_,i)=>hit(pan(i)));
  if(j>=0)s.pan.splice(j,1);
  else{const i=weights.findIndex((_,i)=>!s.packed.includes(i)&&!s.pan.includes(i)&&hit(pos(i)));if(i>=0)s.pan.push(i)}
  refresh()
 },()=>{});
 get('zero').onclick=()=>{s.zero=true;refresh()};
 get('pack').onclick=()=>{s.count=(s.count||0)+s.pan.length;s.packed.push(...s.pan);s.pan=[];refresh()};
 get('fresh').onclick=()=>{Object.assign(s,{pan:[],packed:[],open:0,taken:-1});refresh()};
 refresh();return ()=>{cancelAnimationFrame(frame);remember('basket',s)}
}
function scent(d){
 const {get,row,btn,clamp,load,remember}=d;
 const s=scentState;
 const {rect,clear,line,fade,label,gestures,status,oval}=board(d,'把香脚推齐。依次往中间折两边的纸，最后从上往下拉紧红绳。',row(btn('back','退一步')+btn('again','另包一束')));
 const words=['向右推齐香脚','从下向上折纸','从上向下折纸','向下束紧红绳','双折纸包 · 已扎好'];
 function draw(){
  clear();const t=i=>s.step>i?1:s.step===i?s.p:0;
  const paper=fade(220,0,598,0,['#c49051','#f3d69d','#cd9e61']);
  rect(221,80,358,335,paper,5);
  for(let i=0;i<18;i++){
   const x=146-(1-t(0))*(40+Math.sin(i*41)*48),y=202+i*5;
   line(x,y,x+507,y,i%2?'#974027':'#cc7842',5);line(x+78,y,x+508,y,i%2?'#9d6a39':'#c19251',4)
  }
  const one=t(1),two=t(2),tie=t(3);
  rect(220,302-110*one,360,113,'#ecd19a',4);
  if(one)rect(218,415-110*one,365,112*one,'#394831');
  rect(220,80+107*two,360,107,'#f8dda7',4);
  if(two)rect(218,80,365,106*two,'#424f36');
  if(two>.85)label(323,250,'兴化 · 香','#835432',24);
  if(s.step>=3){line(456,177,456,197+118*tie,'#c63b22',9);if(tie>=1){oval(435,239,22,11,null,'#ab201e',6,-.45);oval(477,240,22,11,null,'#982013',6,.45)}}
  if(s.fromDrawer)label(400,40,'前厅取样','#f6deb4',21);
  label(400,465,words[s.step]);get('back').disabled=!s.step&&!s.p;status(words[s.step])
 }
 let start;
 gestures((x,y)=>{start=[x,y,s.p]},(x,y)=>{if(!start||s.step===4)return;const [u,v,p]=start;s.p=clamp(p+(s.step===0?x-u:s.step===1?v-y:y-v)/137,0,1);if(s.p>=1){s.step++;s.p=0;start=null}draw()});
 get('back').onclick=()=>{if(!s.p)s.step--;s.p=0;draw()};get('again').onclick=()=>{s.step=s.p=0;s.fromDrawer=false;draw()};draw();return ()=>remember('scent',s)
}
function lamp(d){
 const {get,row,btn,slider,clamp}=d;
 const {c,rect,line,clear,oval,shine,angle,gestures,status,fade}=board(d,'拖动灯头，让光从薄边滑向玉心。转到侧面，看看厚处留住了多少颜色。',slider('turn','侧转',0,88,16)+row(btn('front','正面光')+btn('rim','背透光')));
 const sample=jadeLight(jadeSample(),d.low());
 if(sample)get('turn').max=360;
 let x=574,y=136,rim=true;
 function draw(){
  clear();const k=(+get('turn').value%360)* Math.PI/180,f=.17+.83*Math.cos(k);
  const lit=shine(x,y,285,['#fffabe99','#f9f4a000']);rect(0,0,800,500,lit);
  oval(394,430,211,28,'#1c271ecc');
  if(sample)sample(c,k,x,y,rim);else{
  c.save();c.translate(396,240);c.scale(f,1);
  for(let i=21;i>=0;i-=3)oval(i*Math.tan(k)*f*.19,0,173,188,fade(-183,12,162,124,['#8eaf8d','#387e69','#104a45']));
  c.clip();c.translate(-396,-240);
  for(let j=0;j<11;j++){c.beginPath();c.moveTo(220,80+j*23);c.quadraticCurveTo(436,245+j*8,580,106+j*30);c.strokeStyle='#baf4bd24';c.lineWidth=8+j%4;c.stroke()}
  const u=(x-396)/f+396,r=Math.min(1,Math.hypot(u-396,y-240)/184);
  const glow=c.createRadialGradient(u,y,1,u,y,rim?130:63);
  glow.addColorStop(0,'rgba(249,255,211,'+(rim?.24+.74*r:.88)+')');glow.addColorStop(1,'#c9ffba00');rect(125,10,580,475,glow);
  oval(396,240,166,181,null,'#c3f7c750',8);c.restore();
  }
  line(763,62,x+30,y,'#b68f56',10);oval(x,y,30,30,'#e5c681','#855635',4);oval(x,y,20,20,'#fffbd0');
  status((sample?'我的玉料 · ':'')+(rim?'背透光':'正面光')+' ｜ 侧转 '+get('turn').value+'°');get('front').setAttribute('aria-pressed',!rim);get('rim').setAttribute('aria-pressed',rim)
 }
 const move=(u,v)=>{x=clamp(u,58,743);y=clamp(v,32,455);draw()};
 gestures(move);get('turn').oninput=draw;get('front').onclick=()=>{rim=false;draw()};get('rim').onclick=()=>{rim=true;draw()};draw()
}
function paste(d){
 const {get,row,btn,remember,load,clamp}=d;
 const {c,oval,angle,clear,line,fade,label,gestures,status}=board(d,'拖左边的纸片到缺口。沿接缝从里往外刷牢，再点伞面落样，回前厅推开样伞。',row(btn('fruit','荔枝')+btn('window','花窗'))+row(btn('erase','撤一笔')+btn('paper','换张纸')));
 const s=load('paper',{p:design.length?2:0,depth:0},s=>s.p>=0&&s.p<=2);
 let x=111,y=250,dragging=false,style=0,last=[];
 function draw(){
  clear();const fill=fade(236,66,520,401,['#efa667','#f6c885','#c07642']);
  const section=(x,y,t,col)=>angle(x,y,t,()=>{c.beginPath();c.moveTo(0,0);c.arc(0,0,210,-pi/8,pi/8);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=3;c.strokeStyle='#874627';c.stroke()});
  for(let i=1;i<8;i++)section(492,250,pi+pi*i/4,fill);
  section(492,250,pi,s.p?fill:'#334334');
  if(!s.p){
   c.save();c.setLineDash([10,8]);line(475,241,298,170,'#f6dda9',4);line(475,259,298,330,'#f6dda9',4);c.restore();section(x+103,y,pi,fill);
   label(120,403,'裁好的伞纸')
  }else if(s.p===1){
   line(485,250,298,172,'#fceebb',6);line(485,250,485-s.depth*187,250-s.depth*78,'#8f3923',8);
   label(108,216,'顺着白线');label(108,250,'往左上刷')
  }else{
   c.save();c.translate(492,250);c.scale(210/256,210/256);paintInk(c);c.restore();label(110,197,'花样');c.save();c.translate(110,258);c.scale(1.5,1.5);paintInk(c,[[0,0,style]]);c.restore()
  }
  oval(492,250,20,20,'#b4793a','#6d4423',5);
  get('fruit').disabled=get('window').disabled=s.p!==2;
  get('fruit').setAttribute('aria-pressed',!style);get('window').setAttribute('aria-pressed',!!style);get('erase').disabled=!design.length;
  status(['把纸片放进左边的空格。','从伞心向左上方刷到伞边。','已落 '+design.length+' 笔。前厅的样伞上能看到花纹。'][s.p])
 }
 function move(u,v){
  if(dragging){x=u;y=v}
  else if(s.p===1){const t=(485-u)/187;if(Math.abs(v-(250-t*78))<41&&t<s.depth+.30){s.depth=clamp(Math.max(t,s.depth),0,1);if(s.depth>.95)s.p=2}}
  else if(s.p===2){
   const r=Math.hypot(u-492,v-250);if(r>32&&r<185&&(!last.length||Math.hypot(u-last[0],v-last[1])>39)){
    setDesign([...design,[(u-492)*256/210,(v-250)*256/210,style]]);last=[u,v]
   }
  }
  draw()
 }
 gestures((u,v)=>{dragging=!s.p&&Math.hypot(u-x,v-y)<133;last=[];move(u,v)},move,()=>{
  if(!dragging)return;
  if(Math.hypot(x-389,y-250)<93)s.p=1;
  dragging=false;x=111;y=250;draw()
 });
 get('fruit').onclick=()=>{style=0;draw()};get('window').onclick=()=>{style=1;draw()};
 get('erase').onclick=()=>{setDesign(design.slice(0,-1));draw()};get('paper').onclick=()=>{s.p=0;s.depth=0;setDesign([]);draw()};draw();return ()=>remember('paper',s)
}

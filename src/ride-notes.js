// One caption sequence per leg. Marker and arrival text use the same stop
// as the route header, including the ferry / 361 transfer at Wenjia.
const glimpses={
 '忠湄轮渡':'船正驶向文甲码头。下船后顺着廊桥走，可以换乘 361 路。',
 '361':'从文甲码头往城里走。这一站，去古谯楼下找那座石门洞。',
 '55':'离开府城街巷，下一程去南山看五层八角的释迦文佛塔。',
 'K699':'沿山路往里走。到九鲤湖，可以从木栈道回望两道瀑布。',
 '155':'下一站下车后，沿河走到木兰陂，看看水流怎样分过一排石墩。',
 '90':'九莲山的长阶就在前方，沿着石牌坊后的中轴上山。'
};
// Pick the broadest nearby sightline on the passenger's side. A fixed
// quarter turn can put a post or folded curtain in the middle of the frame.
export function windowYaw(vehicle,seat){
 let best=-Infinity,offset=0;
 for(const pane of vehicle.windows??[]){
  if(pane.x*seat.x<=0||pane.deckIndex!==seat.deckIndex||pane.hi<=pane.lo)continue;
  const distance=Math.abs(pane.x-seat.x);
  const angle=z=>Math.atan2((z-seat.z)*(vehicle.lengthScale??1),distance);
  const a=angle(pane.lo),b=angle(pane.hi);
  const margin=Math.min(.4,(b-a)*.5);
  const aim=Math.max(a+margin,Math.min(.12,b-margin));
  const score=margin*.6-Math.abs(aim-.12);
  if(score>best){best=score;offset=aim}
 }
 return -Math.sign(seat.x)*(Math.PI/2+offset);
}
export function mountRideNotes({radio,caption,narrator,stopName}){
 const key='putian.ride-caption.v1';
 const labels={captions:'字幕',voice:'普通话',off:'关闭'};
 let mode='captions',timer=0,leg=null,mid=false,phase='',sequence=0;
 try{
  const stored=localStorage.getItem(key);
  if(Object.prototype.hasOwnProperty.call(labels,stored))mode=stored;
 }catch{}
 const sync=()=>{
  radio.textContent='报站 · '+labels[mode];
  radio.title='切换到'+({captions:'关闭报站',off:'普通话报站',voice:'字幕报站'}[mode]);
  radio.setAttribute('aria-label','切换报站方式，当前'+labels[mode]);
 };
 function clear(){
  sequence++;clearTimeout(timer);caption.hidden=true;caption.textContent='';narrator?.stop();
 }
 function show(text){
  clear();
  if(!text||mode==='off')return;
  const ticket=sequence;
  caption.hidden=false;caption.textContent=text;
  timer=setTimeout(()=>{if(ticket===sequence)caption.hidden=true},Math.max(4100,text.length*215));
  if(mode==='voice'){
   const fallback=message=>{
    if(ticket!==sequence||!message)return;
    mode='captions';sync();
    caption.textContent=text+'　'+message;
   };
   fallback(narrator?.say(text,fallback)??'当前浏览器只支持字幕。');
  }
 }
 const report=()=>leg&&(
   phase==='arrived'?stopName(leg.to)+'到了，请带好随身物品。':
   phase==='travel'?'下一站，'+stopName(leg.to)+'。':
   '本程从'+stopName(leg.from)+'前往'+stopName(leg.to)+'。');
 radio.onclick=()=>{
  // Always permit turning captions off, including where no Mandarin
  // voice is installed or the master sound switch is muted.
  mode=mode==='captions'?'off':mode==='off'?'voice':'captions';
  sync();show(report());
  try{localStorage.setItem(key,mode)}catch{}
 };
 sync();
 return {
  change(next,step){
   phase=next;leg=step;
   const visible=['cabin','travel','arrived'].includes(next);
   radio.hidden=!visible;
   if(next==='travel'){mid=false;show(report())}
   else if(next==='arrived')show(report());
   else if(next==='cabin'){clear();narrator?.prepare()}
   else if(next!=='docking')clear();
  },
  progress(t){
   if(mid||t<.37||t>.82||phase!=='travel'||!glimpses[leg?.line])return;
   mid=true;show(glimpses[leg.line]);
  },
  close(){clear();phase='';leg=null;}
 };
}

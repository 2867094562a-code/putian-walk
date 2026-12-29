import {dishes} from './ferry-cafe.js';

const PI=Math.PI;
const turn=(from,to,k)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*k;
export const saloonView=[PI+.235,-.16];
const targets={cafe:[PI+.17,-.17],down:saloonView,stern:[.18,-.084]};
const labels={cafe:'沿船尾楼梯去二楼餐厅',down:'沿楼梯回一楼客舱',stern:'去船尾甲板看海'};
export function deckArea(v,p){
 if(p.h<v.deck.y+.20)return 'lower';
 if(p.h<v.upperY-.1)return 'steps';
 return p.z<-6.06?'stern':'cafe';
}

// Integrate in short steps: even on a slow frame the same height sampler
// must accept every step that a player would take on the side stair.
export function walkOnDeck(v,p,path,dt){
 let remaining=dt*3.82;
 while(remaining>1e-6&&path.length){
  const [tx,tz]=path[0],dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);
  if(d<1e-6){path.shift();continue}
  const ds=Math.min(.083,d,remaining);
  const x=p.x+dx*ds/d,z=p.z+dz*ds/d;
  const h=v.surface(x,z,p.h);
  if(h===null)return false;
  p.x=x;p.z=z;p.h=h;
  // Lead the next bend with the gaze. On the upper landing the wall
  // in front is only 30 cm away, while the path turns across the stern.
  let yaw=Math.atan2(-dx,-dz);
  if(path.length>1&&d<1.44){
   const [nx,nz]=path[1],lead=1-d/1.44;
   if(Math.hypot(nx-tx,nz-tz)>.02)yaw=turn(yaw,Math.atan2(tx-nx,tz-nz),lead*lead*(3-2*lead));
  }
  p.yaw=turn(p.yaw,yaw,1-Math.exp(-ds*2.72));
  const side=p.x>2.64&&Math.abs(dz)>.01;
  const target=side&&dz<0?-.57:side&&p.z<-8.29?.13:-.11;
  p.pitch+=(target-p.pitch)*(1-Math.exp(-ds*1.38));
  remaining-=ds;
  if(ds===d)path.shift();
 }
 return true;
}

export function mountFerryExperience(dialog,{read,resetInput,refresh,resetView,seatAt}){
 const bar=document.createElement('div');bar.className='tExcursion';bar.hidden=true;
 const button=(act,txt)=>'<button type="button" data-t="'+act+'">'+txt+'</button>';
 bar.innerHTML=button('cafe-up','二楼餐厅')+button('stern','观景甲板')+button('cafe-sit','靠窗入座')+
   button('cafe-down','下一楼')+button('stop-walk','停下')+button('menu','海味点餐')+button('eat','尝一口')+button('clear-table','收餐');
 dialog.querySelector('.tHead').append(bar);
 const menu=document.createElement('dialog');
 menu.className='tCafeMenu';menu.setAttribute('aria-labelledby','cafeMenuTitle');
 menu.innerHTML='<div class="tCafeTop"><div><small>忠湄轮渡　/　二楼</small><h3 id="cafeMenuTitle">海景餐厅</h3></div>'+
  button('menu-close','收起')+'</div><div class="tDishes">'+dishes.map((d,i)=>
   '<button type="button" data-dish="'+d.id+'"><i>0'+(i+1)+'</i><span><b>'+d.title+'</b><small>'+d.note+'</small></span><span aria-hidden="true">＋</span></button>').join('')+'</div>';
 dialog.append(menu);
 const el=id=>bar.querySelector('[data-t="'+id+'"]');
 let trip=null,area=null;
 const canDine=({boat,phase,chair})=>boat&&['cabin','travel'].includes(phase)&&chair?.deckIndex===1;
 const canMove=({boat,phase,chair,pending})=>boat&&!pending&&!chair&&['cabin','travel'].includes(phase);
 function tableView(p){resetView();p.yaw=PI;p.pitch=-.46}
 function closeMenu(){if(menu.open)menu.close()}
 function reset(){
  closeMenu();bar.hidden=true;trip=area=null;read().vehicle?.cafe?.clear();
 }
 function navigate(dest){
  const st=read();
  if(!canMove(st)||trip||!targets[dest])return;
  const {player:p,vehicle:v}=st;
  resetInput();
  trip={dest,path:v.deckPath(p.x,p.z,p.h,dest),aim:0};
  refresh();
 }
 function render(sub){
  const st=read(),{boat,vehicle:v,phase,chair,player:p}=st;
  if(!boat||!v||!['cabin','travel'].includes(phase)){reset();return}
  area=deckArea(v,p);
  if(!canDine(st)){closeMenu();v.cafe.clear()}
  if(chair)trip=null;
  const walk=canMove(st)&&!trip,dining=canDine(st);
  const dish=dishes.find(d=>d.id===v.cafe.id);
  const choices={
   'cafe-up':walk&&area!=='cafe','stern':walk&&area!=='stern',
   'cafe-down':walk&&area!=='lower','cafe-sit':walk&&area==='cafe',
   'stop-walk':!!trip,menu:dining&&!dish,eat:dining&&dish&&v.cafe.bites<3,'clear-table':dining&&!!dish
  };
  for(const [key,value] of Object.entries(choices))el(key).hidden=!value;
  bar.hidden=!Object.values(choices).some(Boolean);
  if(trip)sub.textContent=labels[trip.dest];
  else if(!chair){
   if(area==='cafe')sub.textContent='二楼餐厅 · 点选座椅入座用餐';
   if(area==='stern')sub.textContent='船尾甲板 · 拖动环顾海面';
   if(area==='steps')sub.textContent='船尾侧梯 · 通往二楼餐厅';
  }else if(dining){
   sub.textContent=dish?(dish.title+' · '+(v.cafe.bites===3?dish.after:dish.note)):'二楼餐厅 · 可以点餐，也可以看窗外';
   el('eat').textContent='尝一口 '+v.cafe.bites+'/3';
   el('clear-table').textContent=v.cafe.bites===3?'再点一份':'收餐';
  }
 }
 function choose(){
  if(!canDine(read()))return;
  resetInput();
  if(document.pointerLockElement)document.exitPointerLock?.();
  menu.showModal();
 }
 bar.addEventListener('click',e=>{
  const act=e.target.closest('button')?.dataset.t;
  const st=read(),{player:p,vehicle:v}=st;
  if(!act||!st.boat||!v)return;
  if(act==='stop-walk'){trip=null;refresh();return}
  if(act==='cafe-up'||act==='cafe-down'||act==='stern'){
   navigate(act==='cafe-up'?'cafe':act==='stern'?'stern':'down');return;
  }
  if(act==='cafe-sit'&&canMove(st)&&area==='cafe'){
   if(!seatAt())dialog.querySelector('.tSubtitle').textContent='附近座位已满，沿过道换一桌试试';
   return;
  }
  if(!canDine(st))return;
  if(act==='menu')choose();
  if(act==='eat'&&v.cafe.taste()){tableView(p);refresh()}
  if(act==='clear-table'){
   const again=v.cafe.bites===3;v.cafe.clear();refresh();if(again)choose();
  }
 });
 menu.addEventListener('click',e=>{
  const item=e.target.closest('[data-dish]'),st=read();
  if(item&&canDine(st)&&st.vehicle.cafe.order(item.dataset.dish,st.chair)){
   tableView(st.player);closeMenu();refresh();
  }else if(e.target===menu||e.target.closest('[data-t="menu-close"]'))closeMenu();
 });
 function step(dt,manual){
  const st=read(),{vehicle:v,player:p}=st;
  if(!v?.cafe||!st.boat)return false;
  v.cafe.update(dt);
  if(!['cabin','travel'].includes(st.phase))return false;
  if(area!==deckArea(v,p)&&!trip)refresh();
  if(!trip)return false;
  if(manual||!canMove(st)||!walkOnDeck(v,p,trip.path,dt)){trip=null;refresh();return false}
  if(!trip.path.length){
   const [yaw,pitch]=targets[trip.dest];
   trip.aim+=dt;
   p.yaw=turn(p.yaw,yaw,Math.min(1,dt*11));
   p.pitch+=(pitch-p.pitch)*Math.min(1,dt*11);
   if(trip.aim>.34){p.yaw=yaw;p.pitch=pitch;trip=null;refresh()}
  }
  return true;
 }
 return {render,step,reset,closeMenu,get menuOpen(){return menu.open},
  snapshot(){const v=read().vehicle;return {area,walking:trip?.dest??null,dish:v?.cafe?.id,bites:v?.cafe?.bites,busy:v?.cafe?.busy}}};
}

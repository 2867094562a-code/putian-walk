import {journeyFor,linkedJourneys,stops} from './journey-routes.js';
import {standPoint} from './walk-interactions.js';
import {createBus,boardingZ,exitZ,deckY} from './bus-model.js';
import {createFerry} from './ferry-model.js';
import {buildApproach,poseAt,toLocal,solidFootpath} from './transit-geography.js';

const firstRide=r=>r?.steps.find(s=>s.kind!=='walk');
const lastRide=r=>r?.steps.filter(s=>s.kind!=='walk').at(-1);
function box(a,pose,yaw,x,X,z,Z,y,h){
 const p=poseAt(pose,yaw,x,y,z),q=poseAt(pose,yaw,X,y,Z);
 const c={min:[Math.min(p[0],q[0]),p[1],Math.min(p[2],q[2])],
  max:[Math.max(p[0],q[0]),p[1]+h,Math.max(p[2],q[2])]};
 (a.colliders??=[]).push(c);
 if(a.sightColliders&&a.sightColliders!==a.colliders)a.sightColliders.push(c);
 return c;
}
function makeEndpoint(T,a,site,plan,def,step,arriving){
 if(!def||!step)return null;
 const ferry=step.kind==='ferry';
 const {root,yaw}=def;
 const vehicle=ferry?createFerry(step):createBus(step,step.direction,{parked:true});
 const lengthScale=vehicle.lengthScale??1;
 const visual=vehicle.root;
 visual.name='停靠 '+step.line+' · '+(arriving?'抵达':'发车')+' · '+plan.name;
 visual.position.fromArray(root);visual.rotation.y=yaw;
 visual.userData.transitEndpoint=arriving?'arriving':'departing';
 if(ferry)vehicle.setGangway(true);
 else vehicle.setDoors(arriving?0:1,arriving?1:0);
 plan.g.add(visual);
 const floor=(x,z)=>{
   const [,y]=standPoint(a,[x,z])??[x,a.ground(x,z),z];
   return y;
 };
 const doorZ=ferry?vehicle.boarding.z:arriving?exitZ:boardingZ;
 const doorX=ferry?0:-1.213;
 const entrance=poseAt(root,yaw,doorX,ferry?vehicle.deck.y:deckY,doorZ*lengthScale);
 // Stay outside body collision; only the dedicated vehicle phase crosses the sill.
 // Curb y is the authored/extended ground, not a universal guessed floor.
 const inPlaceX=ferry?0:arriving?-3.212:-2.36;
 const inPlaceZ=ferry?doorZ-.84:doorZ;
 const waiting=poseAt(root,yaw,inPlaceX,0,inPlaceZ*lengthScale);
 waiting[1]=floor(waiting[0],waiting[2]);
 const target=ferry?poseAt(root,yaw,0,vehicle.deck.y+.88,doorZ+.135)
   :poseAt(root,yaw,-1.43,1.45,doorZ*lengthScale);
 const body=ferry?null:box(a,root,yaw,-1.329,1.329,-5.27*lengthScale,5.315*lengthScale,.088,2.67);
 const position=[waiting[0],waiting[1]+1.65,waiting[2]];
 const access=plan.approach??[plan.crossing];
 const tail=ferry?[[waiting[0],waiting[2]]]:
   [[...((()=>{const k=toLocal(root,yaw,...plan.crossing);
        const p=poseAt(root,yaw,inPlaceX,0,k[1]);return [p[0],p[2]]})())],[waiting[0],waiting[2]]];
 const path=[plan.entry,...access,...tail];
 const walkOn=path.at(-2)??plan.entry;
 const look=arriving?[walkOn[0],(a.ground(...walkOn)??0)+1.65,walkOn[1]]:target;
 // A view down the next clear approach, kept separate from the tested footpath.
 const arrivalView=arriving?({
   xinghua:[.1,2.87,41.4],guanghua:[0,3.43,28.93],jiulihu:[25.25,2.43,11.42],
   mulan:[13,2.65,7.4],shaolin:[0,3.9,24.04]
 })[site]:null;
 const localPoint=(pose)=>{
   const [x,z]=toLocal(root,yaw,pose[0],pose[2]);return [x,pose[1]-root[1],z/lengthScale];
 };
 return {kind:step.kind,site,step,root,yaw,motion:def.motion,lengthScale,visual,vehicle,door:entrance,waiting,position,look,
   target,body,path,arrivalView,curbHeight:waiting[1]-root[1],
   boardingLocal:[doorX,ferry?vehicle.deck.y:deckY,doorZ],
   waitingLocal:[inPlaceX,waiting[1]-root[1],inPlaceZ],
   cameraLocal:localPoint(position),
   // These aliases let the host request a vehicle pose without the caller
   // needing to know whether this is the distinct arrival bay.
   arrivalRoot:root,arrivalYaw:yaw,
   toWorld:(x,y,z)=>poseAt(root,yaw,x,y,z*lengthScale),toLocal:localPoint};
}
export function placeTransitStop(T,a,id){
 const outgoing=firstRide(journeyFor(id));
 const incoming=lastRide(linkedJourneys.find(x=>x.to===id));
 const plan=buildApproach(T,a,id,outgoing,incoming);
 if(!plan)return a;
 a.transitAccess=makeEndpoint(T,a,id,plan,plan.outgoing,outgoing,false);
 a.transitArrival=makeEndpoint(T,a,id,plan,plan.incoming,incoming,true);
 a.transitStreet=plan;
 for(const endpoint of [a.transitAccess,a.transitArrival]){
   if(!endpoint)continue;
   endpoint.checkedPath=endpoint.path.every((p,i)=>i===0||solidFootpath(a,endpoint.path[i-1],p));
 }
 const stop=a.transitAccess;
 if(!stop)return a;
 const {position,target,step}=stop, ferry=step.kind==='ferry', line=step.line;
 const title=ferry?'湄洲岛码头 · 忠湄轮渡':plan.name+' · '+line+' 路上车处';
 (a.interactions??=[]).push({title,position,target,radius:ferry?1.42:1.32,
   label:()=>ferry?'沿跳板登船':'前门上车 · '+line,
   hint:ferry?'沿祖庙南门外的石路往海边走，到码头尽头的船尾跳板。':
     '沿场外步道走到'+plan.name+'的车门旁，上车后再发车。',
   kind:'transit',transit:stop,
   // The curb-side position and ordinary lookout prevent a prompt from
   // firing on the far side of a vehicle or on an upper terrace.
   visibleFrom(from){return Math.abs(from[1]-position[1])<.38&&Math.hypot(from[0]-position[0],from[2]-position[2])<1.34;},
   activate(){return {transitOrigin:id};}
 });
 const [x,y,z]=position;
 (a.locations??=[]).push({title,position:[x,y,z],description:ferry?'走到码头外侧，从船尾登船。':
   '沿'+plan.name+'去站台，靠近车的前门上车。'+(stops[step.from]?.zh?'本站：'+stops[step.from].zh+'。':'')});
 return a;
}

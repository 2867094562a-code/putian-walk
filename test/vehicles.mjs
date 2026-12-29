import assert from 'node:assert/strict';
import * as T from 'three';
import {createBus} from '../src/bus-model.js';
import {driverCrown} from '../src/bus-driver.js';
import {createFerry} from '../src/ferry-model.js';
import {windowYaw} from '../src/ride-notes.js';
import {linkedJourneys as journeys} from '../src/journey-routes.js';
import {rideSeatCount} from '../src/transit-party.js';
import {dispose} from '../src/kit.js';
globalThis.document={createElement(){return {getContext(){return new Proxy({},{get:(o,x)=>x==='measureText'?()=>({width:100}):()=>{}})}}}};
const rows=[];
for(const step of journeys.flatMap(r=>r.steps).filter(s=>s.kind!=='walk')){
 const water=step.kind==='ferry',v=water?createFerry(step,{cabinLights:true}):createBus(step,'目的地');
 const root=v.root;root.updateMatrixWorld(true);
 const seats=new Set(),vertexGroups=new Set();let lamps=0;
 assert.equal(v.seats.length,rideSeatCount(step));
 for(const s of v.seats){
   const yaw=windowYaw(v,s),dx=-Math.sin(yaw),dz=-Math.cos(yaw);
   assert(dx*s.x>0&&Math.abs(dx)>.405,'outside seat view '+step.line);
   assert(v.windows.some(w=>{
     const z=s.z+(w.x-s.x)*dz/dx/(v.lengthScale||1);
     return w.deckIndex===s.deckIndex&&w.x*s.x>0&&w.lo<z&&z<w.hi;
   }),step.line+' post occludes seat '+s.x+','+s.z);
 }
 for(const {x,z,y} of v.seats){const id=[x,z,y].join(','); assert(!seats.has(id));seats.add(id)}
 root.traverse(o=>{if(o.isLight&&o.intensity>0)lamps++; for(const i of (o.userData.seatIds??[o.userData.seatId]))if(Number.isInteger(i)){assert(v.seats[i]);vertexGroups.add(i)}});
 assert.equal(vertexGroups.size,seats.size);
 if(water){assert.equal(v.seats.filter(s=>s.deckIndex===1).length,8);assert(lamps>=2);rows.push({line:step.line,seats:seats.size,upper:8,lower:20,lamps})}
 else{
  // The roadside rendering may use coarser bevels. Keep the exact walk-on
  // anchors, numbers, seats and labels of the moving bus.
  const parked=createBus(step,'目的地',{parked:true});
  assert.deepEqual(parked.seats,v.seats);
  assert.equal(parked.lengthScale,v.lengthScale);
  function stats(vehicle){
   const ids=new Set();let tris=0,labels=0;
   vehicle.root.traverse(m=>{
     if(!m.isMesh)return;
     for(const i of m.userData.seatIds??[m.userData.seatId])if(Number.isInteger(i))ids.add(i);
     tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3*(m.isInstancedMesh?m.count:1);
     if(m.material?.map)labels++;
   });
   return {ids,tris,labels};
  }
  const near=stats(v),far=stats(parked);
  assert.deepEqual(far.ids,near.ids);
  assert.equal(far.labels,near.labels);
  assert(far.tris<near.tris);
  for(const [front,rear] of [[1,0],[0,1],[0,0]]){
   const positions=vehicle=>{
    vehicle.setDoors(front,rear,.5);vehicle.root.updateMatrixWorld(true);
    const doors=vehicle.root.children.filter(c=>c.isGroup&&Math.abs(c.position.x+1.213)<.2);
    assert(doors.length>=4);
    return doors.map(g=>g.position.toArray());
   };
   assert.deepEqual(positions(parked),positions(v));
  }
  dispose(parked.root);
  const get=n=>{const target=root.getObjectByName(n);assert(target,n);return target;};
  const driver=get('bus-driver'),door=get('driver-isolation-door'),fan=get('driver-overhead-fan'),blades=get('driver-fan-blades');
  assert(door.userData.locked===true);assert(lamps===3);
  const toHead=new T.Vector3(...driverCrown).sub(fan.position).normalize();
  const forward=new T.Vector3(0,0,1).applyQuaternion(fan.quaternion);assert(forward.dot(toHead)>.9999);
  const before=blades.rotation.z;v.setDoors(1,0,1.772);assert.notEqual(blades.rotation.z,before);v.setDoors(0,1,2.554);
  const box=new T.Box3().setFromObject(door);assert(box.min.x>.23);assert(box.max.y>2.21);assert(!new T.Box3().setFromObject(driver).intersectsBox(box));
  rows.push({line:step.line,seats:seats.size,lamps,fullTriangles:near.tris,parkedTriangles:far.tris,fanAimCos:forward.dot(toHead),fanTurns:true,doorMinX:+box.min.x.toFixed(3)});
 }
 dispose(root);
}
console.log(JSON.stringify(rows,null,2));

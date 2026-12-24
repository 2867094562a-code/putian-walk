import assert from 'node:assert/strict';
import * as T from 'three';
import {createBus} from '../src/bus-model.js';
import {driverCrown} from '../src/bus-driver.js';
import {createFerry} from '../src/ferry-model.js';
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
 for(const {x,z,y} of v.seats){const id=[x,z,y].join(','); assert(!seats.has(id));seats.add(id)}
 root.traverse(o=>{if(o.isLight&&o.intensity>0)lamps++; for(const i of (o.userData.seatIds??[o.userData.seatId]))if(Number.isInteger(i)){assert(v.seats[i]);vertexGroups.add(i)}});
 assert.equal(vertexGroups.size,seats.size);
 if(water){assert.equal(v.seats.filter(s=>s.deckIndex===1).length,8);assert(lamps>=2);rows.push({line:step.line,seats:seats.size,upper:8,lower:20,lamps})}
 else{
  const get=n=>{const target=root.getObjectByName(n);assert(target,n);return target;};
  const driver=get('bus-driver'),door=get('driver-isolation-door'),fan=get('driver-overhead-fan'),blades=get('driver-fan-blades');
  assert(door.userData.locked===true);assert(lamps===3);
  const toHead=new T.Vector3(...driverCrown).sub(fan.position).normalize();
  const forward=new T.Vector3(0,0,1).applyQuaternion(fan.quaternion);assert(forward.dot(toHead)>.9999);
  const before=blades.rotation.z;v.setDoors(1,0,1.772);assert.notEqual(blades.rotation.z,before);v.setDoors(0,1,2.554);
  const box=new T.Box3().setFromObject(door);assert(box.min.x>.23);assert(box.max.y>2.21);assert(!new T.Box3().setFromObject(driver).intersectsBox(box));
  rows.push({line:step.line,seats:seats.size,lamps,fanAimCos:forward.dot(toHead),fanTurns:true,doorMinX:+box.min.x.toFixed(3)});
 }
 dispose(root);
}
console.log(JSON.stringify(rows,null,2));

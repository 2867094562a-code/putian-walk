// Intersect the actual camera path with opaque geometry in both profiles.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {makeFlight,sampleFlight} from '../src/shaolin-air.js';
const bundle=await build({entryPoints:['test/v31-world.js'],bundle:true,format:'esm',platform:'node',write:false,loader:{'.webp':'dataurl','.jpg':'dataurl','.png':'dataurl','.svg':'dataurl'}});
const {T,auditCanvas,census,scenes}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'));
auditCanvas();
const steps=200,problems=[];
const fmt=v=>v.toArray().map(n=>+n.toFixed(3));
for(const low of [false,true])for(const id of Object.keys(scenes)){
 if(process.argv.length>2&&!process.argv.includes(id))continue;
 const {a}=census(id,low),objects=[];
 a.group.traverseVisible(o=>{
  if(!o.isMesh||!o.material?.visible||o.material.opacity<.7||o.material.depthWrite===false)return;
  o.material.side=T.DoubleSide;
  objects.push(o);
 });
 const pad=new T.Vector3(...a.spawn),look=new T.Vector3(...a.look);
 const cam=new T.PerspectiveCamera(55,1,.05,1000);
 cam.rotation.order='YXZ';cam.position.copy(pad);cam.lookAt(look);
 const tour=makeFlight(T,a,cam);
 assert(!tour.remote);
 const remote=cam.clone();
 remote.position.x+=9;remote.position.z-=7;
 remote.lookAt(look);
 const fromRoom=makeFlight(T,a,remote),saved=remote.position.clone();
 assert(fromRoom.remote);
 const ray=new T.Raycaster(),dir=new T.Vector3(),last=pad.clone();
 let collisions=0,near=0,t=0;
 for(let i=0;i<=steps;i++){
  const u=i/steps,phase=sampleFlight(tour,cam,u);
  // Compare matching *route* instants, accounting for the two indoor dissolves.
  const fade=fromRoom.fadeTime/fromRoom.duration;
  sampleFlight(fromRoom,remote,Math.min(1-fade-1e-9,fade+u*(1-2*fade)));
  assert(phase>=t&&phase<=1+1e-6);t=phase;
  assert(remote.position.distanceTo(cam.position)<1e-5);
  assert(remote.quaternion.angleTo(cam.quaternion)<1e-5);
  if(i===0||i===steps)assert(cam.position.distanceTo(pad)<1e-5);
  dir.subVectors(cam.position,last);
  ray.far=dir.length();
  if(ray.far>1e-6){
   ray.set(last,dir.normalize());
   const hit=ray.intersectObjects(objects,false)[0];
   if(hit){
    if(!collisions)problems.push({id,low,i,kind:'intersection',point:fmt(hit.point),obj:hit.object.name});
    collisions++;
   }
  }
  ray.far=2.5;ray.set(cam.position,cam.getWorldDirection(dir));
  const hit=ray.intersectObjects(objects,false)[0];
  if(hit){
   if(!near)problems.push({id,low,i,kind:'obstruction',point:fmt(hit.point),obj:hit.object.name});
   near++;
  }
  last.copy(cam.position);
 }
 sampleFlight(fromRoom,remote,1);
 assert(remote.position.equals(saved));
 assert(saved.equals(fromRoom.origin));
 // A collision-free path may still spin if its look point passes under
 // the camera. Sample both translation and full orientation at 60 Hz.
 const count=Math.round(tour.duration*60);
 const lastRotation=cam.quaternion.clone();
 let maxAngularSpeed=0,maxSpeed=0;
 for(let i=0;i<=count;i++){
  sampleFlight(tour,cam,i/count);
  if(i>0){
   maxAngularSpeed=Math.max(maxAngularSpeed,lastRotation.angleTo(cam.quaternion)*60*180/Math.PI);
   maxSpeed=Math.max(maxSpeed,cam.position.distanceTo(last)*60);
  }
  lastRotation.copy(cam.quaternion);last.copy(cam.position);
 }
 if(maxAngularSpeed>40||maxSpeed>20)problems.push({id,low,kind:'abrupt camera',maxAngularSpeed,maxSpeed});
 console.log(JSON.stringify({id,low,steps,seconds:tour.duration,collisions,near,peakDegreesSec:+maxAngularSpeed.toFixed(2),peakUnitsSec:+maxSpeed.toFixed(2)}));
}
if(problems.length){console.error(JSON.stringify(problems));process.exitCode=1}

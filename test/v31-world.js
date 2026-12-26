import {placeTransitStop} from '../src/transit-stop.js';
import {addRitual} from '../src/ritual.js';
import * as T from 'three';
import {addPlaques} from '../src/photo-plaques.js';
import {build as mazu} from '../src/scenes/mazu.js';
import {build as xinghua} from '../src/scenes/xinghua.js';
import {build as guanghua} from '../src/scenes/guanghua.js';
import {build as jiulihu} from '../src/scenes/jiulihu.js';
import {build as mulan} from '../src/scenes/mulan.js';
import {build as shaolin} from '../src/scenes/shaolin.js';
export const scenes={mazu,xinghua,guanghua,jiulihu,mulan,shaolin};
export {T};

// Use production mesh/manifold placement, capturing Canvas text instructions.
// This is deliberately not a mock WebGL rendering, font check or text OCR.
export function auditCanvas(){
 globalThis.document={createElement(tag){
  if(tag!=='canvas')throw new Error('Audit fixture expected a Canvas, got '+tag);
  const c={width:1,height:1,words:[]};
  const ctx=new Proxy({
   fillText(value,x,y,w){c.words.push({value:String(value),x,y,w,font:this.font??''});},
   measureText(value){return {width:String(value).length*10};},
   getImageData(x,y,w,h){return {data:new Uint8ClampedArray(w*h*4)};},
   createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};},
   createLinearGradient(){return {addColorStop(){}};},createRadialGradient(){return {addColorStop(){}};},
  },{get(o,k){return o[k]??(()=>{});}});
  c.getContext=()=>ctx;return c;
 }};
 globalThis.Image=class {addEventListener(){} removeEventListener(){} set src(v){this.source=v;} };
 globalThis.document.createElementNS=(ns,tag)=>tag==='img'?new Image():document.createElement(tag);
 globalThis.window={devicePixelRatio:1};
}
export function census(scene,low){
 const model=scenes[scene](T,{low});
 if(scene==='mazu')addRitual(T,model,{shop:[-9.38,2.4,-2.65],light:[-4.83,2.4,-2.1],urn:[-2.08,2.4,-3.25],cushions:model.cushions,yaw:0});
 const a=placeTransitStop(T,addPlaques(T,model,scene),scene);a.group.updateMatrixWorld(true);
 const candidates=[];
 a.group.traverse(o=>{
  const c=o.material?.map?.image;
  if(o.geometry?.type!=='PlaneGeometry'||!c?.words?.length)return;
  const {width:w,height:h}=o.geometry.parameters;
  const p=o.getWorldPosition(new T.Vector3()), n=new T.Vector3(0,0,1).transformDirection(o.matrixWorld);
  const label=c.words.map(t=>t.value).join('');
  candidates.push({mesh:o,w,h,p,n,label,canvas:[c.width,c.height],words:c.words,photo:o.parent?.name.startsWith('实景对照牌')?o.parent.name.slice(8):null});
 });
 return {a,candidates};
}

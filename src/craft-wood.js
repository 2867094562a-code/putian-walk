import * as T from 'three';
import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js';
import {woodModel} from './craft-wood-models.js';

const {sin,cos,atan2,hypot,abs,min,max}=Math;
const d0=p=> p*p*(3-2*p);
const smooth=(a,b,v)=>d0(max(0,min(1,(v-a)/(b-a))));
export const woodStepCount=14;
// Remove tiny disconnected lattice fragments from the finished model.
// Linked components can have open arches or lattice holes; edge welding
// here is just for connectivity bookkeeping and never fills openings.
function keepSolid(g){
 const position=g.attributes.position.array,m=new Map(),w=g.drawRange.count,root=new Int32Array(w/3);
 const find=(v)=>{while(root[v]!==v){root[v]=root[root[v]];v=root[v]}return v};
 for(let i=0;i<w/3;i++)root[i]=i;
 for(let i=0;i<w;i++){
  const k=i*3;
  const s=[0,1,2].map(j=>Math.round(position[k+j]*1e5)).join(',');
  const t=Math.floor(i/3),u=m.get(s);
  if(u===undefined)m.set(s,t);
  else root[find(t)]=find(u);
 }
 let main=0;const counts=new Uint32Array(w/3);
 for(let i=0;i<w/3;i++){const p=find(i);if(++counts[p]>counts[main])main=p}
 if(counts[main]===w/3)return;
 const attrs=['position','normal','color'].map(k=>g.attributes[k].array);
 let to=0;
 for(let i=0;i<w/3;i++)if(find(i)===main){
  if(i!==to)for(const a of attrs)a.copyWithin(to*9,i*9,i*9+9);
  to++;
 }
 g.setDrawRange(0,to*3);
}
export function woodBench(economy=false){
 const n=economy?46:58,iso=new MarchingCubes(n,undefined,false,true,44000);
 iso.material.dispose();
 iso.isolation=0;
 const {field,palette,geometry:geo}=iso;
 const master=new Float32Array(field.length), stock=new Float32Array(field.length);
 const grain=new Float32Array(field.length), cutDistance=new Float32Array(field.length);
 const coords=Float32Array.from({length:n},(_,i)=>i*2/n-1);
 const flow={step:0,motif:0,angle:0,ore:0};
 geo.boundingSphere=new T.Sphere(new T.Vector3(),1.69);
 let current=-1,cached=-1;
 function threshold(next){return .853-1.696*next/woodStepCount;}
 for(let k=0,i=0;k<n;k++)for(let j=0;j<n;j++)for(let l=0;l<n;l++,i++){
   const x=coords[l], y=coords[j], z=coords[k];
   const u=x-.042*sin(y*4.4),v=z+.03*cos(y*3.3);
   const r=hypot(u,v*1.08),a=atan2(v,u);
   const rough=.014*sin(a*17+sin(y*6))+.019*cos(a*9-y*2.4)+.022*sin(a*4-y*8);
   stock[i]=max(r-(.842+rough+.021*cos(y*4.1)), abs(y)-.828+.012*sin(x*11)*cos(z*10));
   cutDistance[i]=y-.123*x+.059*sin(z*3+.3)+.017*cos((x+z)*15);
   grain[i]=.039*sin(104*r+2*sin(10*x+z*4)+y*6)+.024*sin(156*r+6*cos(a*4)+y*2);
 }
 function redraw(){
   const step=flow.step;
   if(current===step&&cached===flow.motif)return;
   if(cached!==flow.motif){
    cached=flow.motif;
    const src=woodModel(cached);
    for(let k=0,i=0;k<n;k++)for(let j=0;j<n;j++)for(let l=0;l<n;l++,i++){
      // Nothing can appear outside the original stock, including corners.
      master[i]=max(stock[i],src(coords[l],coords[j],coords[k]));
    }
   }
   current=step;
   const g=threshold(step);
   for(let i=0,c=0;i<field.length;i++,c+=3){
      const finished=master[i],raw=stock[i];
      const removed=cutDistance[i]-g;
      const residual=max(raw,removed);
      const shaped=step===woodStepCount?finished:step===0?raw:min(finished,residual);
      field[i]=-shaped;
      const hue=grain[i],cambium=smooth(.056,-.013,abs(raw))*(step===0||removed<-.016?1:0);
      const ring=(.303+hue)*(1-.2*cambium);
      const bark=smooth(.81,.69,abs(cutDistance[i]))*cambium;
      palette[c]=ring*(1-.59*bark);
      palette[c+1]=ring*(.498-.34*bark);
      palette[c+2]=ring*(.226-.179*bark);
   }
   iso.normal_cache.fill(0);
   iso.update();
   if(step===woodStepCount)keepSolid(geo);
 }
 function guidePoint(vec){
   const y=threshold(flow.step)+.043;
   // Amber marker tracks the front edge of the remaining blank. Last pass
   // target stays on the lower rim instead of floating below it.
   const x=.16*sin(flow.step*1.08), z=.788+.021*cos(flow.step*.78);
   vec.set(x,max(-.795,min(.795,y-.049+ .12*x)),z);
 }
 return {geo,flow,redraw,guidePoint,deltas:new Float32Array(0),polish:null,brush:()=>false};
}

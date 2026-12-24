import {jiuliRoadX} from '../jiuli-road.js';

// Low shoulder at the existing valley mouth street. Share the grading between
// the downstream valley strips and the trail apron so neither old layer can
// grow through the real carriageway, the waiting pavement, or the bus doors.
const X=Array.from({length:28},(_,i)=>19+i*2.1),Z=Array.from({length:60},(_,i)=>-83+i*3.25);
const clamp=v=>Math.min(1,Math.max(0,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
function cut(poly,axis,at,dir){
 const a=[];
 for(let i=0;i<poly.length;i++){
  const p=poly[i],q=poly[(i+1)%poly.length],u=dir*(p[axis]-at),v=dir*(q[axis]-at);
  if(u>=0)a.push(p);
  if(u*v<0){const f=u/(u-v),r=p.map((n,j)=>n+(q[j]-n)*f);r[axis]=at;a.push(r);}
 }
 return a;
}
function fits(point){
 const [x,y,z]=point;
 const u=x-jiuliRoadX(z);
 const w=smooth((u+10.6)/3.4)*smooth((12.8-u)/4.6);
 return w?[x,y-w*Math.max(0,y+.249),z]:point;
}
export function levelValleyStation(tiles) {
 const next=[];
 for(const tile of tiles){
  const [a,b,c,d,color,flip]=tile;
  const p=[a,b,c,d].filter(Boolean),us=p.map(o=>o[0]),vs=p.map(o=>o[2]);
  if(Math.min(...us)>=X.at(-1)||Math.max(...us)<=X[0]||Math.min(...vs)>=Z.at(-1)||Math.max(...vs)<=Z[0]){
   next.push(tile);continue;
  }
  let polys=d?(flip?[[a,b,d],[a,d,c]]:[[a,b,c],[b,d,c]]):[[a,b,c]];
  for(const [axis,coords] of [[0,X],[2,Z]])for(const edge of coords)polys=polys.flatMap(poly=>
    poly.some(p=>p[axis]<edge)&&poly.some(p=>p[axis]>edge)?
      [cut(poly,axis,edge,-1),cut(poly,axis,edge,1)].filter(o=>o.length>=3):[poly]);
  for(const poly of polys){
    const p=poly.map(fits);
    for(let i=2;i<p.length;i++)next.push([p[0],p[i-1],p[i],null,color]);
  }
 }
 return next;
}

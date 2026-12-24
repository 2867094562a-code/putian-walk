import {levelValleyStation} from './jiuli-station-ground.js';
import {batchSurface} from './water-form.js';

// A continuous apron under all three branches of the upper walk. The inner
// stair walls remain visible above it. The outside bank reaches the foot of
// each lamp and grades into the hills instead of ending in a suspended slab.
export function trailApron(T,k,low){
 const {group}=k;
 const faces=[],cols=[-47,-38,-32,-28,-25,-23,-21,-19.7,-18.55,-18,-13,-12.2,-11,-9,-7,-3,0,3,5,7,9,10,14,14.55,16,18,20,23,26,31,37,45];
 const point=(x,z)=>{
   const rise=Math.max(0,Math.min(1,(z-22)/8));
   const shore=Math.max(0,-x-18,x-14),ramp=Math.max(0,Math.min(1,(z-13)/9));
   const outer=Math.min(1,shore/5);
   const slope=Math.sin(x*.86+z*.81)*.51+.53*Math.sin(x*.48-z*.62)+.37*Math.cos(z*1.43-.12*x);
   const y=-.28 + Math.min(1,shore*2)*rise*2.08 +
     ramp*outer*(1.4+Math.min(4,shore*.25)+slope) + rise*(1-Math.min(1,shore*2))*(.8+.16*slope);
   return [x,y-3*(1-ramp)+.89*Math.min(1,Math.max(0,(z-43)/3)),z];
 };
 const palette=['#73725b','#606545','#64744b','#72735d','#5b6548','#58714c','#595b4d'];
 let row=cols.map(x=>point(x,13));
 for(let i=1;i<=42;i++){
   const next=cols.map(x=>point(x,13+i));
   for(let j=1;j<cols.length;j++){
     const idx=Math.floor((.5+.23*Math.sin(i*.71+j*.87)+.26*Math.cos(i*.38-j*1.17))*palette.length);
     faces.push([row[j-1],row[j],next[j-1],next[j],palette[idx],(i+j)%2===0]);
   }
   row=next;
 }
 const hillside=batchSurface(T,group,'霞客古道 · 连续岩坡',levelValleyStation(faces),{land:'cliff',low});
 // Clumps originate at the actual triangles so neither quality mode leaves
 // dangling stems above the bank. Dedicated series keeps all exhibit RNG stable.
 for(let i=0;i<(low?37:72);i++){
   const side=i%2===0?-1:1;
   const x=(side<0?-18:14)+side*(1.29+3.2*(.5+.5*Math.sin(i*24.19)));
   const z=23+21*((i*.38197)%1);
   const hit=new T.Raycaster(new T.Vector3(x,12,z),new T.Vector3(0,-1,0)).intersectObject(hillside,false)[0];
   if(!hit)continue;
   const y=hit.point.y;

   for(let j=0;j<5;j++){
     const angle=i+j*1.257;
     k.add('spike',x+.137*Math.sin(angle),y+.099,z+.137*Math.cos(angle),.11,.47+.19*Math.cos(i+j),.17,j%2?'#728e43':'#8eac50',angle,.72);
   }
 }
}

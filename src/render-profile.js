export const modeKey='putian-render-profile';
export const normProfile=s=>s==='fine'||s==='economy'?s:'auto';
const SCALES=[1,.90,.80,.72];
export function newFrameBudget(){
 let level=0,count=0,ms=0,slow=0,fast=0;
 function pause(){count=ms=slow=fast=0;}
 return {scale:()=>SCALES[level],reset:()=>{level=0;pause();},pause,
  sample(dt,pocket=false){
   // Larger gaps are typically browser backgrounding or a debugger; discard them.
   if(!Number.isFinite(dt)||dt<4||dt>=450){pause();return false;}
   count++;ms+=dt;
   if(ms<2300)return false;
   const avg=ms/count;
   count=ms=0;
   const limit=pocket?39:23,quick=pocket?28:18;
   slow=avg>limit?slow+1:0;fast=avg<quick?fast+1:0;
   const next=slow>=2?Math.min(level+1,SCALES.length-1):fast>=4?Math.max(level-1,0):level;
   if(next===level)return false;
   level=next;slow=fast=0;return true;
  }};
}

// Shared footprint, in scene units. It also keeps legacy bus poses untouched.
export const mulanRoad={name:'陂岸路',look:'木兰陂',origin:[42.34,-.129,0],yaw:0,out:17.25,in:27.7,surface:'river',
 entry:[13.6,7.58],detour:[[17.2,9.89],[24.26,10.1]],curbRoute:[39.62,10.08],connector:{range:[28.07,39.1,8.48,11.73],ground:0},
 street:[5.3,36.95],terrain:[38.2,53,5.2,39.7]};

function partition(poly,axis,limit,sign){
 const yes=[],no=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length];
  const u=(a[axis]-limit)*sign,v=(b[axis]-limit)*sign;
  (u>=0?yes:no).push(a);
  if((u>=0)!==(v>=0)){
   const q=u/(u-v),p=a.map((n,j)=>n+(b[j]-n)*q);
   p[axis]=limit;yes.push(p);no.push(p);
  }
 }
 return [yes,no];
}
export function recessMulanShoulder(tiles){
 const [x,,z]=mulanRoad.origin, [a,b]=mulanRoad.street;
 // Full curb-to-curb footprint includes raised pavement; small overlaps
 // stay below the paving. The unchanged terrain plinth fills the bed.
 const bounds=[[0,x-5.22,1],[0,x+7.15,-1],[2,z+a,1],[2,z+b,-1]];
 const out=[];
 function emit(poly,color,floor){
  for(let i=1;i+1<poly.length;i++){
   const [a,b,c]=[poly[0],poly[i],poly[i+1]];
   if(Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))<1e-7)continue;
   out.push([...[a,b,c].map(p=>floor?[p[0],Math.min(p[1],-.19),p[2]]:p),null,color]);
  }
 }
 for(const row of tiles){
  const [a,b,c,d,color]=row;
  if(bounds.some(([axis,v,s])=>[a,b,c,d].every(p=>(p[axis]-v)*s<0))){out.push(row);continue;}
  for(let tri of [[a,b,c],[b,d,c]]){
   for(const [axis,limit,sign] of bounds){
    const [next,outer]=partition(tri,axis,limit,sign);
    emit(outer,color,false);tri=next;
   }
   emit(tri,color,true);
  }
 }
 return out;
}

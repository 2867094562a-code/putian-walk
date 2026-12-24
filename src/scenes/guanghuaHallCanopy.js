// Hall interior geometry only. Layout and functional furnishing are unchanged.
export function guanghuaHallCanopy(K,y,z) {
 const {low,timber,beam,quad,cyl}=K;
 // Compartmented timber underside, kept above visitor height and above the
 // altar's lattice/lamps. Detail is bracketed masonry/timber rather than gilding.
 const cx=0,cy=y-.395,cz=z-1.26;
 for(const x of [-9.3,-6.2,-3.1,3.1,6.2,9.3]){
   for(const z0 of [z-6.24,z-2.731,z+2.731,z+6.24]){
     for(const [dy,w,d,c] of [[-.04,.754,.61,0x674536],[-.18,.597,.45,0x76523b],[-.287,.375,.273,0x674236]])
       timber(x,cy+dy,z0,w,.135,d,c);
   }
 }
 const ring=[2.72,2.43,2.14,1.86,1.57,1.29];
 const colours=[0x66483b,0x775441,0x84634b,0x6d5040,0x896a4e,0x594436], pitch=Math.PI/4;
 const p=(i,r,h)=>[cx+r*Math.cos(i*pitch+Math.PI/8),h,cz+r*Math.sin(i*pitch+Math.PI/8)];
 for(let j=0;j<ring.length-1;j++){
   const h=cy+.076*j,r=ring[j],r2=ring[j+1];
   for(let i=0;i<8;i++){
     quad(p(i,r,h),p(i+1,r,h),p(i+1,r2,h+.070),p(i,r2,h+.070),colours[j]);
     beam(p(i,r,h-.025),p(i+1,r,h-.025),.069,j%2?0x5f4233:0x76573f,true);
     if(!low)beam(p(i,r-.035,h+.015),p(i+1,r-.035,h+.015),.020,0x9a7450);
     if(j===0){
       const at=p(i,r-.13,h-.205);
       timber(...at,.29,.37,.276,0x794d36,i*pitch+Math.PI/8);
     }
   }
 }
 cyl(cx,cy+.389,cz,1.29,.043,0x694f3d,1.29,8,Math.PI/8);
 for(let i=0;i<8;i++){
   const a=p(i,.93,cy+.348),b=p(i+.50,.44,cy+.317),c=p(i+1,.93,cy+.348);
   beam(a,b,.058,0x8d694d,true);beam(c,b,.058,0x8d694d,true);
 }
 cyl(cx,cy+.344,cz,.451,.164,0x765b48,.326,low?8:16);
}

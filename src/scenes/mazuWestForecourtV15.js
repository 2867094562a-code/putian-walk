// Reference frames 00:31 and 00:56: warm pale paving before the west stone
// paifang; irregular foliage hides the outer eaves while the center sign
// remains readable. All offsets below are V14 virtual world units, not survey.
export const westVideoViews=[
 {id:'mazu-v15-paifang', title:'西轴外牌坊与浅石前场',position:[-42.8,1.65,25.86],look:[-38,3.3,17.93],fov:72,status:'estimated'},
 {id:'mazu-v15-imperial-ascend',title:'西轴连阶与圣旨门',position:[-38,4.05,-4.05],look:[-38,9.61,-14.91],status:'estimated'}
];
export function westForecourtV15(k,low){
 const {box,paving,rod,orb,block}=k;
 const C=-38;
 const pavingColors=[0xc9b9a3,0xc1b29d,0xccc1ad,0xd0c2a9,0xc2b5a1];
 // A flush apron: no new measured step, keep the existing first flight.
 // Stop short of both side-route portals and never run a tile through a pier.
 for(let row=0;row<5;row++){
   const z=21.81+row*.923;
   for(let i=0;i<10;i++){
     const x=C-7.27+i*1.61+(row%2?.29:-.15);
     paving(x,.0071,z,1.593,.905,pavingColors[(i+row*3)%pavingColors.length]);
   }
 }
 // Two flanking, irregular silhouette clusters keep a clear central sight
 // corridor of at least +/- 3.2 m, so visitors can still read the center sign.
 // These are anchored entirely in the already-blocked planted shoulders of
 // the long -6 to -14 flight; the approach, top landing and stone rails do
 // not acquire invisible obstacles or false entrances. No use of kit.rnd.
 const trunks=[
   [-45.42,5.79,-7.44,4.47,1.33,-.53],[-48.92,5.79,-9.81,5.44,1.45,.31],
   [-45.66,5.79,-12.57,5.85,1.54,-.14],
   [-30.30,5.79,-8.29,4.93,1.48,.46],[-28.21,5.79,-12.48,6.25,1.68,-.32]
 ];
 function canopy(x,y,z,h,r,lean,lush){
   const crownY=y+h;
   rod([x,y,z],[x+lean,y+h*.78,z-.31],.124*(h/4),0x645640,low?5:8,.075);
   const masses=[[-.55,-.14,.24,.75,.52,.68],[.38,.024,-.43,1,.58,.75],[-.03,.41,.28,.83,.51,.72],
      [-.18,-.43,-.34,.76,.44,.70],[.59,.17,.32,.63,.46,.57],[-.62,.17,-.31,.65,.48,.59]];
   const pal=lush?[0x406143,0x4c704a,0x57794f,0x345641,0x64865a,0x496b4a]:
      [0x4b6849,0x647552,0x6a8255,0x496249,0x70895d,0x567249];
   for(const [j,[dx,dy,dz,rx,ry,rz]] of masses.slice(0,low?4:6).entries()){
      const a=x+(dx*r+lean),b=crownY+dy*r,c=z+dz*r;
      if(j<3)rod([x+lean*.6,y+h*.57,z-.14],[a,b-.26*r,c],.058,0x655a43,low?4:6,.027);
      orb(a,b,c,rx*r,ry*r,rz*r,pal[j],low?6:9,low?4:5);
   }
 }
 for(const [n,t] of trunks.entries())canopy(...t,n%2===1);
 // Low, sparse forecourt-side shade without blocking either wing passage.
 // The tiny trunks are actual colliders in the otherwise walkable apron.
 for(const [x,z,h,lean] of [[-51.28,21.99,4.6,.37],[-24.92,17.22,4.82,-.48]]){
   box(x,.081,z,1.17,.16,1.01,0xb3ad9a);
   block(x,z,1.17,1.01,.22);
   block(x,z,.28,.29,4.15,.11);
   canopy(x,.164,z,h,1.38,lean,false);
 }
}

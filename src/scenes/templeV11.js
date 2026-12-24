// Visual calibration. Private or unlicensed reference material stays out of the build.
export function templeLandmarkStations(scene,shrine,base){
 const station=(id,title,position,look,status)=>({id,title,position,look,status});
 return scene==='guanghua'?[
  station('gh-tower-court','院口完整看五道石檐',[-4.3,1.65,26.8],[10.4,12.9,0],'verified'),
  station('gh-tower-west-face','侧步看转角托檐和石龛',[-1.15,1.65,4.55],[4.80,5.1,1.15],'verified'),
  station('gh-main-hall-front','过石幢看红砖殿面',[.28,1.65,-24.12],[0,4.63,-40.14],'estimated'),
  station('gh-stone-workroom','从展室看手工石样',[-32.5,1.65,-.61],[-32.5,1.17,.53],'interpretive'),
 ]:[
  station('sl-entrance-divider','过石牌坊才到山门',[.35,1.65,30.86],[0,4.36,23.76],'verified'),
  station('sl-mountain-gate','阶前抬头看多层出檐',[0,1.65,21.12],[0,base+5.21,4],'estimated'),
  station('sl-hall-stairs','越莲池望正殿',[0,base+1.65,-12.57],[0,shrine.H+5.2,shrine.entry+.9],'verified'),
  station('sl-culture-gallery','东侧展厅静姿图册',[31.58,base+1.65,-6.63],[31.58,base+1.16,-5.54],'interpretive'),
 ];
}

// Form is based on observed upswept profiles. Ridge ornaments and concealed
// support layout are schematic, not documentary reconstructions.
export function shaolinGateEaves(K,y,z){
 const {low,quad,beam,timber,box}=K;
 const slates=[0x494c45,0x505448,0x53584c,0x5d6054,0x4b5047];
 const region=(height,Z,width,depth,rise,tip,highlight)=>{
  const N=low?12:22,M=low?4:6, shadow=0x352f2c;
  const fn=(s,u,v)=>[
   u*width*.5*(1-v*.16),
   height+rise*(.13*v+.87*v**1.86)+tip*Math.pow(Math.abs(u),5.1)*(1-v*.67),
   Z+s*depth*.5*(1-v),
  ];
  const under=(p,d)=>[p[0],p[1]-d,p[2]];
  for(const side of [-1,1]){
   const at=(u,v)=>fn(side,u,v);
   for(let j=0;j<N;j++){
    const a=2*j/N-1,b=2*(j+1)/N-1; const A=at(a,0),B=at(b,0);
    quad(A,B,under(B,.10),under(A,.10),0x8a7761);
    quad(under(A,.10),under(B,.10),under(B,.233),under(A,.233),0x534036);
    quad(under(A,.233),under(B,.233),under(at(b,.43),.36),under(at(a,.43),.36),shadow);
    for(let i=0;i<M;i++){
     const u=i/M,v=(i+1)/M;
     const uv=(x,r)=>[x*width*.155,r*Math.hypot(depth*.5,rise)*.38];
     quad(at(a,u),at(b,u),at(b,v),at(a,v),slates[(i+j*7)%slates.length],'roof',[uv(a,u),uv(b,u),uv(b,v),uv(a,v)]);
     if(j>0&&(!low||j%2===0)) beam(at(a,u),at(a,v),.041,0x6c6b58);
    }
    if(j>0&&(!low||j%2===0)){
     const end=[A[0],A[1]-.061,A[2]+side*.139];
     beam(end,at(a,.236),.071,0x817968);
    }
    if(side===1)beam(at(a,1),at(b,1),.078,highlight,true);
   }
   for(const end of [-1,1])for(let j=0;j<M;j++){
    const a=at(end,j/M),b=at(end,(j+1)/M);
    beam(a,b,.064,highlight,true);
    quad(under(a,.19),under(b,.19),[b[0]*(1-.046),height-.146,b[2]],[a[0]*(1-.046),height-.146,a[2]],0x51403a);
   }
   for(const sideX of [-1,1]){
    const p=at(sideX,0),q=[p[0]+sideX*.334,p[1]+.209,p[2]+side*.085];
    const r=[q[0]+sideX*.188,q[1]+.201,q[2]+side*.034];
    beam(p,q,.066,highlight,true);beam(q,r,.042,highlight,true);
   }
  }
 };
 region(y,z,22.2,6.55,1.72,.82,0x8b705c);
 // The recessed upper fascia gives the skyline two distinct eave depths.
 // It is decorative only, a minimum of 3.7 m above accessible floor.
 const upperBase=y+1.49, upperZ=z-.19;
 box(0,upperBase+.397,upperZ,14.49,.79,3.38,0x392f2d);
 timber(0,upperBase+.675,upperZ,14.94,.171,3.49,0x67443b);
 timber(0,upperBase+.207,upperZ,14.78,.129,3.49,0x6f4b3d);
 for(const s of [-1,1]){
  for(let j=-8;j<=8;j++){
   const x=j*.848;
   timber(x,upperBase+.388,upperZ+s*1.735,.154,.466,.151,0x714b3a);
   if(j%2===0)timber(x,upperBase+.158,upperZ+s*1.775,.265,.071,.29,0x8f6552);
  }
  timber(s*7.295,upperBase+.39,upperZ,.167,.49,3.39,0x664537);
 }
 region(upperBase+.78,upperZ,17.20,4.56,1.55,.66,0xb1977d);
 for(const s of [-1,1]){
  const ridgeY=upperBase+2.379;
  beam([s*6.84,ridgeY,upperZ],[s*7.26,ridgeY+.23,upperZ],.075,0xb29477,true);
  beam([s*7.26,ridgeY+.23,upperZ],[s*7.48,ridgeY+.49,upperZ],.044,0x9f8164,true);
  // Continuous wall-to-gate cornice, over the existing retaining slabs only.
  for(let k=0;k<2;k++){
   const x=s*(12.38+k*5.56), L=5.64, Z=z;
   const ridge=[x,y-1.969,Z];
   for(const a of [-1,1]){
    const left=x-L*.5,right=x+L*.5;
    quad([left,ridge[1]+.05,Z],[right,ridge[1]+.05,Z],
         [right,ridge[1]-.298,Z+a*.721],[left,ridge[1]-.298,Z+a*.721],0x575b51);
    beam([left,ridge[1]-.298,Z+a*.721],[right,ridge[1]-.298,Z+a*.721],.063,0x71604c,true);
   }
  }
 }
}

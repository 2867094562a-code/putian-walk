// Article/document photography was used as a form reference only.
const rouge=0x9a3e2d,maroon=0x653226,clay=0xb77956,biscuit=0xe6c6a5,blue=0x376d82,white=0xe5ddd1;
// Continuous curved hipped tile roof, explicit hip and gable transition, with
// a more open lower skirt. Dimensional inputs are world metres.
export function historicRoof(k,low,{x=0,y=0,z=0,w,d,h,gray=false,skirt=false,rich=false,stoneRidge=false,tileRelief=false}){
 const {local,rod,quad,tri,finishQuad,orb,box}=k,mesh=gray?'greyTile':'redTile',base=gray?0xc1b1a3:0xf0af86,tone=stoneRidge?0xaaa79c:rouge;
 local(x,y,z,0,()=>{
  const shape=(u,t,s)=>[u*w*(.744+.256*Math.max(0,(t-.265)/.735))/2,h*(1-t)*(1-t*.346)+h*(rich?.41:.27)*Math.abs(u)**(rich?6:8)*(1-.61*t),s*d*t/2];
  const n=low?14:22,rows=[0,.265,.53,.78,1];
  for(const s of [-1,1]){
   for(let j=0;j<n;j++){
    const a=2*j/n-1,b=2*(j+1)/n-1;
    for(let i=0;i<rows.length-1;i++){
     const l=rows[i],r=rows[i+1];
     finishQuad(mesh,shape(a,l,s),shape(b,l,s),shape(b,r,s),shape(a,r,s),w/(2.4*n),d/4*(r-l),j*w/(2.4*n),l*d/4,base);
     if((!j||j===n-1)&&l>=.265){
      const u=j?1:-1,A=shape(u,l,s),B=shape(u,r,s);
      finishQuad(mesh,A,B,[B[0],B[1],0],[A[0],A[1],0],d/4,w*.144,0,0,base);
      rod(A,B,.077,tone,6,.067,false);
     }
    }
    const p=shape(a,1,s),q=shape(b,1,s);
    quad(p,q,[q[0],q[1]-.183,q[2]],[p[0],p[1]-.183,p[2]],tone);
    rod(p,q,rich?.071:.049,gray?white:0xb76a4b,5,.059,false);
    if(s>0)rod(shape(a,0,s),shape(b,0,s),rich?.135:.093,stoneRidge?blue:tone,6,.114,false);
   }
   if(tileRelief){
    // Raised curved covers on near eaves. Align with slope and lap their
    // ends, so patrol-camera daylight hits an actual profile, not a painted line.
    const channels=Math.floor(w/(low?.53:.335));
    const tileRows=low?[.82,1]:[.37,.53,.687,.844,1];
    for(let col=1;col<channels;col++){
     const u=2*col/channels-1;
     for(let j=0;j<tileRows.length-1;j++){
      const from=tileRows[j],to=tileRows[j+1],P=shape(u,from,s),Q=shape(u,Math.min(1,to+.021),s);
      const dusk=[0x686b63,0x6a6c62,0x727166,0x656a65][(col*7+j*3)%4];
      const warm=[0x9f4b32,0xa75331,0xba613a,0xae572f][(col*7+j*3)%4];
      P[1]+=.019;Q[1]+=.030;
      rod(P,Q,low?.069:.059,gray?dusk:warm,low?4:6,low?.078:.070,false);
     }
    }
   }
   for(const u of [-1,1]){
    const a=shape(u,0,s),p=shape(u,.265,s);
    tri(a,p,shape(u,.265,-s),rich?0xd4c0af:tone);
    if(rich&&!skirt)for(let j=0;j<20;j++){
     const t=j/20,U=a[0]*(.93-.29*t),V=a[1]+.28*Math.sin(t*7.7*Math.PI)+.23*t,Z=.045*s;
     const v=(j+1)/20,A=[U,V,Z],B=[a[0]*(.93-.29*v),a[1]+.28*Math.sin(v*7.7*Math.PI)+.23*v,Z];
     rod(A,B,.085,j%2?0xa9b8a7:0x9f876f,5,.078,false);
     if(j%3===0)orb(U,V+.07,Z,.094,.129,.072,0xcc9c64,6,3);
    }
    if(!skirt)rod(a,[a[0]+u*w*.033,a[1]+h*.125,0],.146,tone,6,.031);
    const e=shape(u,1,s);
    rod(e,[e[0]+u*w*.052,e[1]+h*.285,e[2]+s*.054],.134,gray?white:tone,6,.026);
    if(rich){
     for(let j=0;j<6;j++){
      const A=shape(u,.87+j*.02,s);
      orb(A[0]+u*.12,A[1]+.23+(.02*j*j),A[2],.062,.137,.066,j%2?0xc39277:white,5,3);
     }
    }
   }
  }
  box(0,-.153,0,w*.925,.235,d*.939,maroon);
  const r=Math.ceil(w/(low?1.06:.68));
  for(let i=0;i<r;i++)for(const s of [-1,1]){
   const u=2*(i+.5)/r-1,A=shape(u,1,s),p=shape(u,.734,s);
   rod([A[0],A[1]-.16,A[2]], [p[0],p[1]-.22,p[2]],.063,tone,4,.065,false);
  }
  if(rich&&!skirt){
   rod([0,h,0],[0,h+.89,0],.07,tone,6,.018);
   orb(0,h+.439,0,.261,.223,.12,biscuit,8,4);
  }
 });
}

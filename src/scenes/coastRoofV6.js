// Article/document photography was used as a form reference only.
const rouge=0x9a3e2d,maroon=0x653226,clay=0xb77956,biscuit=0xe6c6a5,blue=0x376d82,white=0xe5ddd1;
// Continuous curved hipped tile roof, explicit hip and gable transition, with
// a more open lower skirt. Dimensional inputs are world metres.
// The south hall is the only roof with this paired ceramic crest. Every
// support follows the same curved ridge function as its tile courses.
function ceramicPair(k,shape,low){
 const {rod,orb}=k,white=0xefe3c0,teal=0x598779,blue=0x3a6d80,amber=0xe8ab57,red=0xc85332;
 for(const sign of [-1,1]){
  const spine=t=>{
   const [x,y]=shape(sign*(.38+.431*t),0,1);
   const wave=.94*Math.sin((t-.053)*5.86)**2;
   return [x,y+.186+wave+.79*(1-t)**11+.51*t**12,.036*Math.sin(8*t)];
  };
  const count=low?16:30;
  for(let i=0;i<count;i++){
   const u=i/count,v=(i+1)/count,A=spine(u),B=spine(v);
   const r=.18-.102*u;
   rod(A,B,r,teal,7,r-.003,false);
   for(const dir of [-1,1]){
    rod([A[0],A[1]-.058,A[2]+dir*.79*r],[B[0],B[1]-.058,B[2]+dir*.79*r],r*.38,white,5,r*.36,false);
    if(!low&&i%2===0)orb(A[0],A[1]+r*.25,A[2]+dir*.881*r,r*.44,r*.49,r*.28,amber,5,3);
   }
   if(i%2===0)rod([A[0],A[1]+r*.78,A[2]],[A[0]+.11*sign,A[1]+r+.138,A[2]],.084,i%4?red:amber,5,.013);
   if(i===Math.round(count*.56)||i===1||i===count-2){
    const base=shape(sign*(.38+.431*u),0,1);
    rod(base,A,.092,blue,6,.079);orb(base[0],base[1]+.12,0,.28,.137,.192,amber,6,4);
   }
  }
  const [x,y]=spine(0);
  orb(x,y+.03,0,.352,.27,.217,teal,9,5);
  const snout=d=>[x-sign*(.45+d*.11),y+d*.177,.016];
  for(const d of [-1,1])rod([x-.18*sign,y,0],snout(d),.109,red,6,.067);
  for(const d of [-1,1]){
   orb(x-.159*sign,y+.122,d*.181,.086,.085,.077,white,7,4);
   orb(x-.186*sign,y+.123,d*.246,.039,.037,.022,blue,6,3);
   const tip=[x+.313*sign,y+.49,d*.16];
   rod([x+.035*sign,y+.17,d*.097],tip,.058,amber,6,.018);
   rod([x+.11*sign,y+.269,d*.117],[x+.39*sign,y+.297,d*.173],.035,amber,5,.009);
   for(let i=0;i<4;i++){
    const a=[x+.136*sign,y+.18-i*.112,.137*d];
    rod(a,[x+sign*(.51+.108*i),a[1]+.24-.056*i,d*.074],.08,i%2?blue:red,5,.01);
   }
  }
  const tip=spine(1);
  for(let i=0;i<5;i++)rod(tip,[tip[0]+sign*(.24-.147*i),tip[1]+.34+.09*Math.min(i,4-i),.032*i],.076,i%2?red:amber,5,.006);
 }
}
export function historicRoof(k,low,{x=0,y=0,z=0,w,d,h,gray=false,skirt=false,rich=false,stoneRidge=false,tileRelief=false,tower=false}){
 const {local,rod,quad,tri,finishQuad,orb,box}=k,mesh=gray?'greyTile':'redTile',base=gray?0xc1b1a3:0xf0af86,tone=stoneRidge?0xaaa79c:rouge;
 local(x,y,z,0,()=>{
  const widthAt=t=>.744+.256*Math.max(0,(t-.265)/.735);
  const mainEave=skirt&&rich&&!stoneRidge&&tileRelief;
  const shape=(u,t,s)=>{
   const run=(1-t)*(1-t*.346);
   // The lower tier dies against the wall below its row of upper brackets.
   const y=mainEave?Math.min(1.54,3.92*run):h*run;
   return [u*w*widthAt(t)/2,y+h*(rich?.41:.27)*Math.abs(u)**(rich?6:8)*(1-.61*t),s*d*t/2];
  };
  const n=low?14:22,rows=[0,.265,.53,.78,1];
  for(const s of [-1,1]){
   for(let j=0;j<n;j++){
    const a=2*j/n-1,b=2*(j+1)/n-1;
    for(let i=0;i<rows.length-1;i++){
     const l=rows[i],r=rows[i+1];
     // Tile rolls drain parallel to the fall line. Project the four X
     // coordinates in metres so widened eaves do not kink the upper rows.
     const p0=shape(a,l,s),p1=shape(b,l,s),p2=shape(b,r,s),p3=shape(a,r,s);
     const tileU=p=>(p[0]+w*.5)/2.4;
     finishQuad(mesh,p0,p1,p2,p3,tileU(p1)-tileU(p0),d/4*(r-l),tileU(p0),l*d/4,base,[tileU(p3),tileU(p2)]);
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
      // Use the same X as the texture channels, stopping at the hip.
      const boundary=Math.abs(u)<.744?0:.265+.735*(Math.abs(u)-.744)/.256;
      const from=Math.max(boundary,tileRows[j]),to=Math.min(1,tileRows[j+1]+.014);
      if(from>=to-.02)continue;
      const P=shape(u/widthAt(from),from,s),Q=shape(u/widthAt(to),to,s);
      const dusk=[0x686b63,0x6a6c62,0x727166,0x656a65][(col*7+j*3)%4];
      const warm=[0x9f4b32,0xa75331,0xba613a,0xae572f][(col*7+j*3)%4];
      P[1]+=.019;Q[1]+=.030;
      rod(P,Q,low?.069:.059,gray?dusk:warm,low?4:6,low?.078:.070,false);
     }
    }
   }
   for(const u of [-1,1]){
    const a=shape(u,0,s),p=shape(u,.265,s);
    if(tower&&!skirt){
     // The raised centre bay is bounded by paired divider rolls on the pitch.
     const roll=t=>{const P=shape(.36*u,t,s);P[1]+=.115+.24*(1-t)**6;return P};
     for(let i=0;i<12;i++){
      const A=roll(i/12),B=roll((i+1)/12);
      rod(A,B,.136,0x453833,7,.136,false);
      quad(A,B,shape(.36*u,(i+1)/12,s),shape(.36*u,i/12,s),0x5e4540);
     }
    }
    tri(a,p,shape(u,.265,-s),rich?0xd4c0af:tone);
    if(rich&&!skirt&&stoneRidge)for(let j=0;j<20;j++){
     const crest=t=>{
       const P=shape(u*(.985-.287*t),0,s);
       P[1]+=.07+.34*Math.sin(Math.PI*t)**2*(.63+.37*Math.cos(t*6*Math.PI));
       P[2]=.048*s;
       return P;
     };
     const t=j/20,A=crest(t),B=crest((j+1)/20),[U,V,Z]=A;
     rod(A,B,.085,j%2?0xa9b8a7:0x9f876f,5,.078,false);
     if(j%3===0)orb(U,V+.07,Z,.094,.129,.072,0xcc9c64,6,3);
    }
    if(!skirt)rod(a,[a[0]+u*w*.033,a[1]+h*.125,0],.146,tone,6,.031);
    const e=shape(u,1,s);
    rod(e,[e[0]+u*w*.052,e[1]+h*.285,e[2]+s*.054],.134,gray?white:tone,6,.026);
    if(rich){
     for(let j=0;j<6;j++){
      const t=(j+1)/7;
      orb(e[0]+u*w*.052*t,e[1]+h*.285*t+.045,e[2]+s*.054*t,.062,.112,.064,j%2?0xc39277:white,5,3);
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
   if(!stoneRidge)ceramicPair(k,shape,low);
   rod([0,h,0],[0,h+.89,0],.07,tone,6,.018);
   orb(0,h+.439,0,.261,.223,.12,biscuit,8,4);
  }
 });
}

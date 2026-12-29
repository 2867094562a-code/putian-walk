import {historicRoof} from './coastRoofV6.js';

// Lower white wall, three dark passages and two circular openings read from
// VJshi 29410609 at 00:05. The compressed southern landing keeps its original
// level deck and a separate path on the east side to the ferry.
export function seaPortico(k,low){
 const {local,rod,box,block,quad,orb,panel}=k;
 const pearl=0xe2dfd8,rim=0x9b9183,red=0x804234,stone=0xaaa397;
 local(0,0,26.173,0,()=>{
  const thick=.618,H=3.669;
  function pier(a,b){
    const w=b-a,x=(a+b)/2;
    box(x,H*.5,0,w,H,thick*2,pearl);
    block(x,0,w,thick*2,H);
    box(x,.213,0,w,.424,1.317,stone);
    for(const s of [-1,1])local(x,0,s*.667,s<0?Math.PI:0,()=>{
      panel('granite',0,.211,0,w,.401,w*.62,.36,0xa8a8a6);
    });
  }
  for(const [a,b] of [[-5.638,-3.13],[-1.466,-1.213],[1.213,1.466],[3.13,5.638]])pier(a,b);
  for(const [x,r,h] of [[0,1.213,1.913],[-2.298,.832,1.791],[2.298,.832,1.791]]){
    const n=low?14:24;
    const at=(j,z)=>[x+r*Math.cos(j*Math.PI/n),h+r*Math.sin(j*Math.PI/n),z];
    for(let j=0;j<n;j++){
      for(const s of [-1,1]){
       const a=at(j,s*thick),b=at(j+1,s*thick);
       quad(a,b,[b[0],H,b[2]],[a[0],H,a[2]],pearl);
       rod(a,b,.052,j%3===0?0xb3ab9f:rim,6,.052,false);
      }
      quad(at(j,thick),at(j+1,thick),at(j+1,-thick),at(j,-thick),0x988d7c);
    }
    for(const side of [-1,1])for(const f of [-1,1]){
     const u=x+side*r;
     rod([u,0,thick*f],[u,h,thick*f],.055,rim,6);
    }
  }
  for(const s of [-1,1])for(const d of [-1,1])local(s*4.353,1.924,d*.628,d<0?Math.PI:0,()=>{
    rod([0,0,0],[0,0,.048],.627,0x403d39,22);
    for(let j=0;j<22;j++){
      const at=i=>[Math.cos(i*Math.PI/11)*.615,Math.sin(i*Math.PI/11)*.615,.052];
      rod(at(j),at(j+1),.054,stone,6,.054,false);
    }
    for(let i=-3;i<=3;i++){
      const a=i*.136,b=Math.sqrt(.31-a*a);
      rod([a,-b,.056],[a,b,.056],.014,rim,4);
      rod([-b,a,.064],[b,a,.064],.014,rim,4);
    }
    for(const x of [-.976,.976])rod([x,-1.921,0],[x,1.529,0],.052,stone,5);
  });
  box(0,H-.186,0,11.521,.332,1.447,red);
  for(const s of [-1,1])for(let j=-10;j<=10;j++){
    box(j*.547,H-.093,s*.877,.184,.211,.498,0xa55736);
    box(j*.547,H-.175,s*.911,.254,.094,.334,red);
  }
  historicRoof(k,low,{y:H+.031,w:12.265,d:2.82,h:1.59,stoneRidge:true});
 });
}

// Two small octagonal lookouts nestled by the high central stair. Keep
// the two walkable galleries beyond them distinct and unobstructed.
export function westLanternTowers(k,low){
 const {local,rod,box,quad,tri,orb}=k;
 for(const s of [-1,1])local(-38+s*7.326,9.051,-28.188,0,()=>{
  const n=8,at=(i,r,y)=>[r*Math.cos((i+.5)*Math.PI/4),y,r*Math.sin((i+.5)*Math.PI/4)];
  rod([0,0,0],[0,.282,0],1.49,0xb8b0a0,8,1.418);
  for(const row of [0,1]){
    const r=row?.984:1.314,top=row?4.995:2.659,bottom=row?3.074:.246;
    for(let j=0;j<n;j++){
      const a=at(j,r,bottom),b=at(j+1,r,bottom);
      rod(a,at(j,r,top),row?.066:.077,0x963526,6);
      if(row){
        const v=r-.011;
        quad(at(j,v,bottom),at(j+1,v,bottom),at(j+1,v,top),at(j,v,top),0x773022);
        quad(at(j,r,3.57),at(j+1,r,3.57),at(j+1,r,4.701),at(j,r,4.701),0x392923);
        for(let i=1;i<=3;i++){
          const x=a[0]+(b[0]-a[0])*i/4,z=a[2]+(b[2]-a[2])*i/4;
          rod([x,3.55,z],[x,4.74,z],.021,0xc38555,4);
        }
      }
      for(const h of [bottom+.37,top-.16])rod(at(j,r,h),at(j+1,r,h),.081,0xaa482f,5);
      // Alternate rising ridges with a lower curved midpoint on each facet.
      const d=r+.521,l=at(j,d,top+.237),m=at(j+.5,d*.924,top+.063),p=at(j+1,d,top+.237);
      const apex=[0,top+(row?1.371:1.213),0],ink=row?0x888078:0x796b66;
      tri(l,m,apex,ink);tri(m,p,apex,0x857875);
      rod(l,apex,.051,0xbcb399,5,.068,false);
      rod(l,at(j,d+.149,top+.406),.066,0xbdb896,5,.018);
      for(const q of [l,p])rod(m,q,.051,0xb3a38a,5,.051,false);
    }
  }
  rod([0,6.287,0],[0,6.952,0],.112,0x9b7d52,7,.047);
  orb(0,6.519,0,.157,.175,.157,0xd8b970,7,4);
  if(s<0){
    box(0,2.561,0,2.55,.169,.227,0x70281d);
    rod([0,2.239,0],[0,2.61,0],.065,0x4f3f30,5);
    rod([0,.946,0],[0,2.361,0],.523,0x7f6542,12,.248);
  }
  else{
    rod([0,1.49,-.412],[0,1.49,.412],.567,0x992c27,14);
    rod([0,1.49,.409],[0,1.49,.445],.527,0xe1ceab,14);
    for(const x of [-.391,.391])box(x,.851,0,.118,1.176,.147,0x512a1c);
  }
 });
}

// Paired towers along the front plaza, the upper floors set back over the
// existing bell and drum. The instrument exhibits below remain accessible.
export function upperLookout(k,low){
 const {local,rod,box,panel}=k;
 box(0,4.633,0,3.052,.47,3.031,0xba6b46);
 box(0,4.86,0,3.373,.166,3.388,0xebe2c9);
 for(let i=0;i<4;i++)local(0,0,0,i*Math.PI/2,()=>{
   rod([-1.279,4.881,1.274],[-1.279,7.026,1.274],.128,0xaa382b,8);
   box(-1.279,6.891,1.274,.433,.146,.44,0x84462c);
   box(0,7.079,1.278,3.014,.289,.327,0x7c3529);
   panel('cloud',0,7.073,1.452,3.056,.161,3,1);
   for(let j=-3;j<=3;j++)box(j*.482,5.265,1.52,.093,.661,.11,0xe3d8bf);
   for(const h of [5.042,5.411,5.601])box(0,h,1.517,3.114,.058,.104,0xe0d3bd);
 });
 box(0,5.903,0,1.703,2.073,1.684,0x78332b);
 for(const s of [-1,1])local(0,0,0,s<0?0:Math.PI,()=>panel('lattice',0,6.139,.854,1.589,1.002,2,1));
 historicRoof(k,low,{y:7.265,w:4.334,d:4.271,h:1.403,stoneRidge:true});
}
export function courtLights(k){
 const {rod,box,lantern}=k;
 // Round red silk hangs just outside the stone handrail. The left/right
 // approaches and the three hall doors use the original stair width.
 for(const s of [-1,1]){
   for(let j=0;j<5;j++){
     const x=s*(4.096+j*.132),z=5.658-1.132*j,h=2.674+j*.419;
     rod([x,2.263,z],[x,h+.923,z],.045,0x744730,6);
     rod([x,h+.917,z],[x-s*.356,h+.917,z],.051,0x754431,6);
     rod([x-s*.294,h+.918,z],[x-s*.294,h+.594,z],.017,0x754431,6);
     lantern(x-s*.298,h+.267,z,1.026,0xd62621);
     box(x,h+.977,z,.155,.104,.157,0xb99766);
   }
   for(let j=0;j<4;j++){
     const x=s*(7.702+j*2.644),z=.133;
     rod([x,2.209,z],[x,4.24,z],.045,0x623928,6);
     rod([x,4.216,z],[x,4.216,z+.42],.042,0x644336,5);
     lantern(x,3.713,z+.396,.891,0xc92c22);
   }
 }
}

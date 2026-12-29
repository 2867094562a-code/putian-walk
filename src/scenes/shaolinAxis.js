// Jiulianshan. Joint visual reading of the approach, overhead pass and
// arcade in public previews 10736567, 10736584 and 10736872. The walk
// compresses the inner courts and keeps the existing visitor activities.
const tile=0x719692, ridge=0xa2af9e, red=0xb83524, dark=0x6c271f;
const grey=0xa4a399, pale=0xd1cec2;
function hipped(K,x,y,z,w,d,h,r=.38){
  const {quad,beam,box,low}=K;
  // At every height the ends shorten by precisely half the end slope.
  // All four slopes therefore meet along one swept hip, with no end caps.
  const run=Math.min(d*.46,w*.445);
  const count=low?3:5;
  const p=(u,v,t)=>{
    const edge=Math.pow(Math.abs(u*v),4.7);
    return [x+u*(w*.5-run*t),y+h*(.16*t+.84*t**1.8)+r*edge*(1-t)**1.22,z+v*d*.5*(1-t)];
  };
  for(const s of [-1,1]){
    for(const across of [true,false]){
      const length=across?w:d,n=Math.max(6,Math.ceil(length/(low?1.4:.71)));
      const A=(u,v)=>across?p(u,s,v):p(s,u,v);
      const uv=(u,v)=>[u*length*.151,v*h*.63];
      for(let j=0;j<n;j++){
        const a=2*j/n-1,b=2*(j+1)/n-1,l=A(a,0),q=A(b,0);
        const drop=(pt,h)=>[pt[0],pt[1]-h,pt[2]];
        for(let k=0;k<count;k++){
          const c=k/count,e=(k+1)/count;
          quad(A(a,c),A(b,c),A(b,e),A(a,e),tile,'roof',[uv(a,c),uv(b,c),uv(b,e),uv(a,e)]);
          if(!low&&across&&j>0)beam(A(a,c),A(a,e),.03,0x70908a);
          if(j===0)beam(A(a,c),A(a,e),.09,ridge);
        }
        beam(l,q,.065,0x7d9b92);
        quad(drop(l,.045),drop(q,.045),drop(q,.19),drop(l,.19),red,'trim');
        quad(drop(l,.19),drop(q,.19),drop(A(b,.42),.262),drop(A(a,.42),.262),0x633327,'trim');
        if(!low&&j>0)beam(drop(l,.147),drop(A(a,.236),.195),.043,0xc67851,true);
      }
    }
    const end=p(s,1,1);
    beam(end,[end[0]+s*.42,end[1]+.32,z],.095,ridge);
  }
  beam(p(-1,1,1),p(1,1,1),.13,ridge,true);
  box(x,y-.122,z,w*.862,.211,d*.85,dark);
}

function gallery(K,s,x1,x2,y,z){
  const w=x2-x1,x=s*(x1+x2)/2,{box,beam,quad}=K;
  box(x,y-.07,z,w,.165,2.12,0x782820);
  for(const side of [-1,1]){
    const l=x-w*.5,b=x+w*.5;
    quad([l,y+.71,z],[b,y+.71,z],[b,y,z+side*1.21],[l,y,z+side*1.21],tile,'roof',
      [[0,1],[w*.31,1],[w*.31,0],[0,0]]);
    beam([l,y,z+side*1.21],[b,y,z+side*1.21],.064,red,true);
  }
  box(x,y+.71,z,w,.088,.16,ridge);
}

// Posts sit within the original door cheeks. Only the lintels span the
// walkable air between jambs. All three pairs of hinged leaves stay open.
export function shaolinEntry(K,H){
  const {box,timber,beam,stone,cyl,ashlar,pillar,block,shade,low}=K;
  const z=4,y=H+5.63;
  const beams=(x,L,t,w,c)=>timber(x,H+t,z,L,w,2.42,c);
  for(const [a,b] of [[-9.08,-6.94],[-4.36,-2.025],[2.025,4.36],[6.94,9.08]]){
    const x=(a+b)/2,w=b-a;
    timber(x,H+2.41,z,w,4.82,1.72,0xac3020);
    ashlar(x,H+.261,z,w,.522,1.91,grey);
    ashlar(x,H+.531,z,w,.118,1.963,pale);
    block(x,z,w,2.29);
    for(const side of [-1,1]){
      const Z=z+side*.922;
      for(let i=-3;i<=3;i++)box(x+i*.286,H+2.52,Z,.278,3.76,.16,i%3?0xa62d21:0xb43021);
      for(const h of [1.01,2.56,4.302]){
        timber(x,H+h,Z+side*.116,w-.086,.164,.174,0x802119);
        if(!low)for(let j=-2;j<=2;j++)stone(x+j*.353,H+h,Z+side*.212,.042,.042,.045,0xd4ae65);
      }
      pillar(x,H+2.749,z+side*1.268,.264,5.413,red);
      block(x,z+side*1.268,.55,.55,0,H+5.68);
      cyl(x,H+.206,z+side*1.268,.367,.395,0xabaea5);
      cyl(x,H+.425,z+side*1.268,.323,.113,pale);
      for(let j=0;j<3;j++){
        const h=H+4.947+j*.178;
        timber(x,h,z+side*1.522,.613+.374*j,.17,.97+.269*j,0x823127);
        for(const u of [-1,1])box(x+u*(.236+j*.188),h+.057,z+side*(1.976+.142*j),.142,.105,.18,0xd4ba8b);
      }
    }
  }
  for(const [x,w] of [[-5.65,1.29],[0,2.025],[5.65,1.29]]){
    const height=x===0?4.374:3.913;
    beams(x,w*2,4.956,2*(4.956-height),0x97261e);
    for(const s of [-1,1]){
      const X=x+s*(w-.093);
      timber(X,H+height*.5,z,.167,height,2.074,red);
      block(X,z,.181,2.08);
      for(const h of [.16,.485,.83]){
        timber(X-s*.068,H+h*height,z,.075,.134,2.072,dark);
        if(!low)for(let k=-2;k<=2;k++)stone(X-s*.121,H+h*height,z+k*.398,.042,.042,.04,0xedb55b);
      }
      for(const j of [-1,1])box(x,H+height+.076,z+j*1.219,w*2,.195,.11,0xcb8e49);
    }
  }
  beams(0,18.43,5.284,.421,dark);
  for(const dir of [-1,1]){
    const Z=z+dir*2.12;
    timber(0,y-.189,Z,18.66,.259,.21,0x992718);
    for(let j=-14;j<=14;j++){
      const x=j*.643;
      timber(x,y-.251,Z+dir*.116,.181,.135,1.261,0x783327);
      box(x,y-.242,Z+dir*.769,.123,.102,.087,0xe0ba8b);
    }
  }
  for(const x of [-6.31,-4.72,4.72,6.31]){
    const Z=z+2.04;
    cyl(x,y-.718,Z,.024,1.126,dark);
    stone(x,y-1.196,Z,.321,.431,.321,0xe33c1e);
    for(const d of [-.328,.328])cyl(x,y-1.196+d,Z,.148,.073,0xd69544);
    cyl(x,y-1.793,Z,.066,.427,0xdf9838);
  }
  hipped(K,0,y,z,21.14,8.14,2.136,.78);
  shade(.06,H,z-.113,11.21,4.47,.29);
  K.plaque('地摩三入',0,H+4.809,z+1.584,3.87,.869,{face:'#431e19',frame:0xb78545});
  // A short splay on both sides is conspicuous in the oblique approach.
  for(const s of [-1,1]){
    for(const [l,t,b,v] of [[9,4,12.02,6.67],[12.02,6.67,21.19,6.67]]){
      const w=Math.hypot(b-l,v-t),a=-s*Math.atan2(v-t,b-l),x=s*(l+b)*.5,Z=(t+v)*.5;
      const line=(dy,h,d,c)=>box(x,H+dy,Z,w+.14,h,d,c,a);
      line(1.671,2.926,.529,0xc63423);
      line(.215,.443,.667,grey);
      line(.481,.099,.727,pale);
      line(3.118,.085,.647,0xeadcc3);
      line(3.269,.22,.851,0x658784);
      line(3.419,.139,.381,ridge);
      const n=t===v?1:13;
      for(let j=0;j<n;j++)
        block(s*(l+(b-l)*(j+.5)/n),t+(v-t)*(j+.5)/n,(b-l)/n+.397,.731+(v-t)/n);
    }
    gallery(K,s,8.21,20.34,H+3.86,3.44);
    for(const X of [10.2,13.39,16.53,19.63]){
      pillar(X*s,H+1.898,3.411,.138,3.81,red);
      cyl(X*s,H+.144,3.411,.207,.294,grey);
      block(X*s,3.411,.377,.376);
      timber(X*s,H+3.582,3.411,.756,.191,.438,dark);
    }
  }
}

function belfry(K,X,H,Z){
  // The solid lower storeys replace a strip between the planting beds.
  const {timber,pillar,ashlar,beam,box,block}=K;
  block(X,Z,4.596,4.783);
  ashlar(X,H+.237,Z,4.44,.47,4.648,grey);
  ashlar(X,H+.501,Z,4.596,.109,4.783,pale);
  timber(X,H+2.233,Z,3.23,3.456,3.41,0x98291d);
  timber(X,H+5.906,Z,3.467,3.358,3.51,0x5b2922);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      pillar(X+s*1.941,H+2.395,Z+t*1.974,.143,3.82,red);
      pillar(X+s*1.854,H+6.041,Z+t*1.865,.131,3.168,red);
    }
    box(X,H+2.143,Z+s*1.767,2.47,3.107,.14,0x6f241b);
    for(let i=-3;i<=3;i++){
      box(X+i*.38,H+2.267,Z+s*1.843,.027,2.89,.035,0xba4734);
      timber(X+.518*i,H+5.317,Z+s*2.027,.052,.724,.071,0xbd3a2a);
    }
    for(const h of [4.961,5.692]){
      beam([X-2.014,H+h,Z+s*2.017],[X+2.014,H+h,Z+s*2.017],.051,red,true);
      beam([X+s*2.014,H+h,Z-2.01],[X+s*2.014,H+h,Z+2.01],.051,red,true);
    }
    for(let i=-2;i<=2;i++){
      const u=i*.604;
      for(const axis of [0,1]){
        const at=(h,w,a,c)=>box(X+(axis?s*a:u),H+h,Z+(axis?u:s*a),axis?.118:w,1.398,axis?w:.118,c);
        at(6.287,.523,1.779,0x342422);
        at(6.287,.056,1.845,0xb3412e);
      }
    }
  }
  hipped(K,X,H+4.268,Z,6.44,6.332,1.611,.524);
  hipped(K,X,H+7.537,Z,5.827,5.471,1.811,.493);
}

export function shaolinCloisters(K,H){
  const {box,beam,block,cyl,pillar,timber,shade,quad,low}=K;
  const Z=-9.286;
  // Open ground storey at the position of the transverse hall. Keep the
  // old camera and walking axis clear below the canopy and over the ponds.
  for(const s of [-1,1]){
    belfry(K,13.92*s,H,Z);
    gallery(K,s,4.301,13.884,H+3.971,Z);
    for(const X of [6.65,10.272]){
      const z=Z+.421;
      pillar(X*s,H+1.983,z,.152,4,red);block(X*s,z,.427,.427);
      cyl(X*s,H+.16,z,.208,.318,pale);
      timber(X*s,H+3.659,z,.863,.229,.687,red);
    }
    for(const t of [-1,1]){
      const X=s*4.45,z=Z+t*2.54;
      pillar(X,H+2.803,z,.215,5.612,red);
      cyl(X,H+.206,z,.319,.41,pale);
      block(X,z,.58,.58);
      for(let j=0;j<3;j++)timber(X,H+4.82+.189*j,z,.578+j*.379,.192,1.086+j*.218,0x882319);
    }
    timber(0,H+5.164,Z+s*2.588,9.932,.598,.441,0x95251c);
    timber(0,H+4.901,Z+s*2.819,9.87,.071,.115,0xd9b073);
    timber(s*4.472,H+5.178,Z,.399,.556,5.535,0x99281b);
    for(let j=-6;j<=6;j++){
      const X=j*.67;
      timber(X,H+5.356,Z+s*3.341,.182,.18,1.646,0xa4492f);
      if(!low)box(X,H+5.36,Z+s*4.169,.117,.104,.073,0xd9c8a4);
    }
    // Long side ranges read as paired teal bands in the overhead view.
    // Their front edge is above the arcade and leaves both east doors open.
    const x=s*19.71,l=-16.97,b=4.61;
    box(x,H+4.045,(l+b)/2,4.23,.226,b-l,0x80291e);
    for(const dir of [-1,1]){
      const edge=x+dir*2.342;
      quad([x,H+5.32,l],[x,H+5.32,b],[edge,H+4.064,b],[edge,H+4.064,l],tile,'roof',
        [[0,0],[6.69,0],[6.69,2],[0,2]]);
      beam([edge,H+4.06,l],[edge,H+4.06,b],.102,red,true);
    }
    beam([x,H+5.32,l],[x,H+5.32,b],.109,ridge);
    for(const z of [-15.71,-12.153,-8.791,-5.823,-2.611,1.55]){
      if(s>0&&z<-4.207&&z>-15.04)continue;
      const X=s*18.516;
      pillar(X,H+2.071,z,.145,4.141,red);
      cyl(X,H+.158,z,.224,.324,pale);
      block(X,z,.39,.396);
      timber(X,H+3.783,z,1.706,.234,.51,dark);
    }
  }
  hipped(K,0,H+5.688,Z,11.929,8.728,2.762,.742);
  shade(0,H,Z,6.6,4.91,.36);
  K.plaque('殿王天',0,H+5.202,Z+2.994,2.85,.786,{face:'#321d1a',frame:0x955836});
}

export function shaolinUpperHall(K,e,mid,entry){
  const {box,timber,beam,low}=K;
  // The ceiling of the main room is at e-.394. The opaque core starts
  // above it, spans the two previously open ends and bears both upper roofs.
  box(0,e+1.103,mid,26.792,2.548,18.045,0x703727);
  box(0,e+4.249,mid,23.72,3.832,11.43,0x89362b);
  const range=(y,z,half,depth,height,n,cream)=>{
    // Whitewashed infill and dark interlocking brackets, read on both
    // elevations. Step the brackets out under the swept underside.
    for(const side of [-1,1]){
      const Z=z+side*depth;
      box(0,y+height*.5,Z,2*half,height,.19,cream);
      box(0,y+height-.387,Z+.123*side,2*half+.526,.247,.318,0x743325);
      box(0,y+.133,Z+.133*side,2*half,.224,.356,0x743325);
      for(let i=-n;i<=n;i++){
        const x=i*half/n;
        timber(x,y+height*.5,Z+.162*side,.212,height,.225,0x652e22);
        const y0=y+height-.979;
        for(let j=0;j<3;j++){
          const z0=Z+side*(.233+.153*j),w=.475+.281*j;
          timber(x,y0+.206*j,z0,w,.175,.492+.19*j,0x4a2820);
          if(!low)for(const t of [-1,1])box(x+t*w*.363,y0+.206*j+.072,z0+side*(.231+.09*j),.116,.125,.117,0xc29866);
        }
        beam([x,y0-.197,Z+side*.167],[x,y+height-.059,Z+side*1.286],.091,0x613023,true);
      }
      const X=side*(half+.015);
      box(X,y+height*.5,z,.088,height,2*depth,cream);
      for(let j=-3;j<=3;j++)timber(X+side*.107,y+height*.5,z+depth*j/3,.218,height,.251,0x672e24);
      timber(X+side*.152,y+height-.243,z,.277,.271,2*depth+.24,0x803525);
    }
  };
  range(e-.087,mid,13.39,9.062,2.478,6,0xe4dfcb);
  range(e+3.872,mid,11.883,5.742,2.32,6,0xeae5d4);
  // Front girders below the lowest drip line leave the central doorway clear.
  for(const d of [1.56,2.67,3.58]){
    timber(0,e-1.99,entry+d,34.67,.409,.294,0x73291d);
    timber(0,e-2.148,entry+d+.146,34.615,.047,.098,0xdbad73);
  }
  for(let i=-15;i<=15;i++){
    const x=i*1.1;
    timber(x,e-1.817,entry+2.473,.136,.193,3.12,0x95432a);
    if(i%2===0){
      timber(x,e-2.24,entry+3.382,.598,.215,1.012,0x552b20);
      timber(x,e-2.469,entry+3.286,.392,.267,.747,0x4e2821);
      box(x,e-2.372,entry+3.679,.163,.156,.093,0xc39a69);
    }
  }
}

// Long roof ridges parallel to the main axis give the court a middle
// distance. These are exterior masses beyond the walk boundary.
export function shaolinRanges(K,H){
  const {quad,box,beam,ashlar,stone,low}=K;
  for(const s of [-1,1]){
    // Wall founded on the bank. Two clipped evergreen rows flank the stairs.
    for(let i=0;i<20;i++){
      const z=19.6-(i+.5)*.53,h=H*(i+1)/20;
      ashlar(s*5.996,h*.5-.058,z,.81,h+.132,.532,0x948c77);
      for(const t of [7.03,10.031]){
        const x=s*(t+.107*Math.sin(i));
        stone(x,h+.196,z,.581+.118*Math.cos(i),.474+.123*Math.sin(i*12.4),.716,[0x537038,0x648342,0x7d9247][i%3],i);
      }
    }
    for(const [cx,a,b,w,Y] of [[23.54,-46.87,-18.5,6.782,11.22],[22.31,-62.5,-46.85,5.937,9.45]]){
      const x=s*cx,mid=(a+b)/2,L=b-a;
      box(x,Y*.5-.092,mid,w-.259,Y+.173,L,0xa53a2b);
      box(x,Y*.56,mid,w-.109,2.88,L,0xd7c9b1);
      box(x,Y-.197,mid,w+.699,.291,L+1.42,0x6a291f);
      for(const t of [-1,1]){
        const X=x+t*(w*.5+.518);
        const lo=a-.57,hi=b+.57;
        quad([X,Y,lo],[X,Y,hi],[x,Y+1.973,b],[x,Y+1.973,a],tile,'roof',[[0,0],[L*.3,0],[L*.3,1.73],[0,1.73]]);
        beam([X,Y,lo],[X,Y,hi],.147,0x933425,true);
        beam([X,Y,lo],[x,Y+1.973,a],.104,ridge);
        beam([X,Y,hi],[x,Y+1.973,b],.104,ridge);
        const z=t===-1?a:b;
        const A=x-w*.5-.518,B=x+w*.5+.518;
        quad([A,Y,z+t*.57],[B,Y,z+t*.57],[x,Y+1.973,z],[x,Y+1.973,z],0xebe1ce);
        for(let i=0;i<Math.floor(L/2);i++){
          const Z=a+1.365+i*2.067;
          box(x+t*w*.5,Y-1.692,Z,.242,1.736,1.499,0x513127);
          if(!low)for(const j of [-1,0,1])box(x+t*(w*.5+.136),Y-1.669,Z+.376*j,.066,1.727,.036,0xc45338);
        }
      }
      beam([x,Y+1.953,a-.243],[x,Y+1.953,b+.243],.112,ridge);
    }
    for(const [z,Y,d] of [[-52,15.192,9],[-32,12.78,10.43]]){
      const x=s*39.88;
      box(x,Y*.5-.12,z,13.39,Y,d,0xe1d8c6);
      for(let j=0;j<3;j++){
        const y=Y-j*3.553-1.882;
        box(x,y-1.225,z,13.53,.266,d+.286,red);
        for(const t of [-1,1]){
          for(let i=-2;i<=2;i++){
            box(x+i*2.421,y,z+t*d*.501,1.721,1.741,.194,0x413531);
            box(x+i*2.421-1.114,y,z+t*d*.501,.142,3.44,.183,red);
          }
        }
      }
      hipped(K,x,Y,z,15.25,d+1.672,2.414,.388);
    }
  }
}

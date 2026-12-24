import {guanghuaGateStone} from './guanghuaGateStone.js';

// Scene-only geometry from Guanghua entrance photographs. The touring space
// is compact: preserve the aligned route, not unverified real-world dimensions.
export function guanghuaGate(T,K) {
  const {ashlar,beam,block,box,cyl,plaque,roof,shade,timber}=K;
  const x=-1.65,z=30.05,posts=[];
  // Four stone posts align with the 8.4m existing wall opening. Central bay
  // keeps a clear line from the bus sidewalk to the courtyard arrival anchor.
  for(const [index,dx] of [-4.02,-2.60,2.60,4.02].entries()){
    const cx=x+dx,edge=index===0||index===3;
    const w=edge?.48:.52;
    ashlar(cx,.113,z,w+.22,.223,.75,0x8b8b7c);
    ashlar(cx,.307,z,w+.12,.163,.65,0xadab97);
    posts.push([cx,2.193,z,w,.53]);
    ashlar(cx,3.845,z,w+.15,.178,.67,0x9f9c8a);
    for(const off of [-.207,.207])ashlar(cx+off,2.14,z+.265,.039,3.49,.018,0xcecbbb);
    block(cx,z,w+.22,.78,0,4.0);
    const sign=Math.sign(dx);
    if(edge) {
      // The wing return remains masonry but no longer shares the column's face.
      ashlar(cx+sign*.20,1.20,z,.425,2.37,.494,0x9a988b);
    }else{
      // Open red leaves turn into each adjoining bay, not the walking line.
      timber(cx+sign*.1,1.682,z-.775,.131,3.10,1.40,0x9a5039);
      for(const i of [0,1,2]){
        const zz=z-.25-i*.46;
        timber(cx+sign*.018,1.683,zz,.071,3.06,.065,0x7e3c2d);
      }
      for(const h of [.54,2.78])timber(cx+sign*.015,h,z-.784,.15,.077,1.51,0x633f30);
      cyl(cx-sign*.05,1.683,z-1.36,.069,.048,0xae925e,.069,9);
      block(cx+sign*.10,z-.775,.24,1.42,0,3.24);
    }
    for(const [y,a,b] of [[4.06,.42,.76],[4.245,.61,.98],[4.414,.80,1.28]]){
      timber(cx,y,z,a,.14,b,0x694333);
      timber(cx,y+.055,z,b,.11,a,0x805541);
    }
  }
  guanghuaGateStone(T,K,posts);
  for(const [y,w,d,c] of [[4.48,8.52,.73,0x704633],[4.65,8.74,.92,0x89604a],[4.801,9.2,1.01,0x533c30]])
    timber(x,y,z,w,.166,d,c);
  // Distinct dark tile curve atop the pale columns and warm beam ends.
  roof(x,4.96,z,9.62,3.68,1.16,0x434744,0x58463a,0x7f7462,true);
  beam([x-3.8,6.111,z],[x+3.8,6.111,z],.143,0x5b5042,true);
  plaque('南山广化寺',x,4.248,z+.539,3.02,.484);
  shade(x,0,z,5.9,2.87,.285);
  const sockets=[[x-1.58,3.44,z+.74],[x+1.58,3.44,z+.74]];
  const lanternMaterial=new T.MeshBasicMaterial({color:0x9b4937}),painted=new T.Color(0x97473a),lit=new T.Color(0xffb66c);
  for(const [cx,cy,cz] of sockets) {
    const body=new T.Mesh(new T.SphereGeometry(.301,K.low?8:14,K.low?6:10),lanternMaterial);
    body.position.set(cx,cy,cz);body.scale.set(1,.83,1);K.group.add(body);
    for(const dy of [-.244,.244])cyl(cx,cy+dy,cz,.137,.067,0x775334,.152,9);
    beam([cx,cy+.241,cz],[cx,4.44,cz],.038,0x735e47,true);
    beam([cx,cy-.262,cz],[cx,cy-.415,cz],.068,0x8d4733);
  }
  return {sockets,paint(t){lanternMaterial.color.copy(painted).lerp(lit,t);}};

}
export function guanghuaCloister(K,side,bays) {
  const {low,ashlar,box,quad,beam,block,timber}=K;
  const x=side*20.49, span=2.31, e=3.69;
  for(const [a,b] of bays) {
    const mid=(a+b)*.5,L=b-a;
    // Exterior plaster above a veined stone plinth; only the wall is solid.
    box(side*21.73,1.904,mid,.48,3.699,L,0xb29283);
    ashlar(side*21.73,.242,mid,.575,.471,L,0x9f9a8a);
    block(side*21.73,mid,.535,L,-.2,4.0);
    box(x,.002,mid,2.71,.057,L,0x98917d);
    const n=Math.ceil(L/1.48);
    for(let i=0;i<n;i++){
      const near=a+i*L/n+.018,far=a+(i+1)*L/n-.018;
      const l=x-1.34,r=x+1.34;
      const c=[0x9a9686,0xa39c8c,0xb0aa98,0xaaa597][(i*5+(side>0?1:0))%4];
      quad([l,.035,near],[l,.035,far],[r,.035,far],[r,.035,near],c,'paving');
    }
    const shadeA='trim',tone=0x4f5b54;
    for(const dr of [-1,1]){
      const x0=x+span*.58*dr,x1=x+span*.39*dr,x2=x+span*.21*dr;
      const xa=[x0,x1,x2,x],Y=[e,e+.114,e+.363,e+.758];
      for(let i=0;i<3;i++){
        const l=xa[i],r=xa[i+1],y=Y[i],h=Y[i+1];
        quad([l,y,a],[l,y,b],[r,h,b],[r,h,a],tone,'roof',[[0,a*.31],[0,b*.31],[.28,b*.31],[.28,a*.31]]);
        if(i===0)beam([l,y-.061,a],[l,y-.061,b],.133,0x514338,true);
        if(i===0)beam([l,y+.025,a],[l,y+.025,b],.059,0x716f5f);
        for(const z of [a,b])quad([l,y,z],[r,h,z],[r,e-.05,z],[l,e-.05,z],0x4a3e35,shadeA);
      }
      const step=low?.45:.25;
      for(let first=a+step*.5;first<b-.034;first+=step){
        beam([x0,e+.016,first],[x1,e+.128,first],.057,0x60695e,true);
        if(!low)beam([x1,e+.128,first],[x2,e+.38,first],.043,0x677063,true);
      }
    }
    beam([x,e+.808,a],[x,e+.808,b],.179,0x516153,true);
    timber(x,3.51,mid,2.61,.126,L,0x725041);
    for(let first=a+.63;first<b-.63;first+=low?1.19:.65)
      timber(x,3.43,first,2.66,.118,.075,0x634839);
  }
}

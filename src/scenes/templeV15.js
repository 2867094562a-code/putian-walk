// Real-view corrections for the OUTER stone paifang only. The red mountain
// gate and great hall are built separately. Materials and joinery are authored.
export const paifangBays=Object.freeze([
 Object.freeze({name:'outer west',x:-6.36,width:3.77,y:5.202,depth:1.96,crown:.64,tip:.345}),
 Object.freeze({name:'outer east',x:6.36,width:3.77,y:5.202,depth:1.96,crown:.64,tip:.345}),
 Object.freeze({name:'west wing',x:-4.018,width:3.422,y:6.065,depth:1.784,crown:.614,tip:.302}),
 Object.freeze({name:'east wing',x:4.018,width:3.422,y:6.065,depth:1.784,crown:.614,tip:.302}),
 Object.freeze({name:'central bay',x:0,width:6.37,y:6.93,depth:2.13,crown:.914,tip:.479}),
]);
export const towerWitness=Object.freeze({tier:0,face:0,depth:.225,lowerEave:.188});

export function paifangCrown(K,z=24.04,atlas=null){
 const {quad,beam,timber,low}=K;
 const slate=[0x565b54,0x5d6258,0x646a5e,0x5a6158,0x666858];
 const end=[0x7b7c6e,0x888476,0x747769],dark=0x942f22,warm=0x5e3932,cut=0x9d6247;
 for(const {x,width:w,y,depth,crown,tip} of paifangBays){
  const n=low?10:16,m=low?3:5;
  const at=(s,u,t)=>[x+u*w*(1-.166*t)*.5,
   y+crown*(.16*t+.84*t**1.78)+tip*Math.abs(u)**5*(1-.59*t),z+s*depth*(1-t)*.5];
  const down=(p,d)=>[p[0],p[1]-d,p[2]];
  for(const side of [-1,1]){
   const A=(u,t)=>at(side,u,t);
   for(let j=0;j<n;j++){
    const a=-1+2*j/n,b=-1+2*(j+1)/n,p=A(a,0),q=A(b,0);
    quad(p,q,down(q,.081),down(p,.081),end[j%3]);
    if(!low)beam(down(p,.127),down(q,.127),.038,0xad3827);
    quad(down(p,.081),down(q,.081),down(q,.187),down(p,.187),dark);
    quad(down(p,.184),down(q,.184),down(A(b,.55),.22),down(A(a,.55),.22),0x46362f);
    for(let k=0;k<m;k++){
     const l=k/m,r=(k+1)/m;
     if(atlas){
      const U=j/n,V=(j+1)/n;
      atlas.quad('roof',[A(a,l),A(b,l),A(b,r),A(a,r)],slate[(j*3+k)%slate.length],
       [[U,l],[V,l],[V,r],[U,r]],side<0);
     }else quad(A(a,l),A(b,l),A(b,r),A(a,r),slate[(j*3+k)%slate.length]);
     if(j>0&&(!low||j%2===0))beam(A(a,l),A(a,r),.027,0x7a7b70);
    }
    if(j>0&&(!low||j%2===0)){
     const t=[p[0],p[1]-.043,p[2]+.111*side];
     beam(t,A(a,.21),.054,end[j%3]);
    }
    if(side===1)beam(A(a,1),A(b,1),.084,0x787a70,true);
   }
   for(const s of [-1,1]){
    for(let k=0;k<m;k++){
     const p=A(s,k/m),q=A(s,(k+1)/m);
     beam(p,q,.059,0x858174);
     quad(down(p,.143),down(q,.143),[q[0],y-.16,q[2]],[p[0],y-.16,p[2]],dark);
    }
    const p=A(s,0),q=[p[0]+s*.208,p[1]+.110,p[2]+side*.082];
    beam(p,q,.058,0x89877a,true);
    beam(q,[q[0]+s*.174,q[1]+.115,q[2]+side*.023],.036,0x777c72,true);
   }
  }
  // Five eaves in three tiers share four stone posts. At the front and the
  // rear, visibly stacked short warm wood brackets end below the dark fascia.
  // They do not create an additional support column or collide with the route.
  timber(x,y-.198,z,w*.879,.14,depth*.822,0x61443b);
  for(const side of [-1,1])for(const u of (x===0?[-.36,-.18,0,.18,.36]:[-.31,0,.31])){
   const xx=x+w*u,zz=z+side*depth*.25;
   timber(xx,y-.388,zz,.22,.178,.25,warm);
   timber(xx,y-.263,zz+side*.081,.46,.124,.41,cut);
   timber(xx,y-.146,zz+side*.145,.639,.11,.508,warm);
   for(const t of [-1,1])beam([xx,y-.422,zz-side*.018],[xx+t*.223,y-.203,zz+side*.234],.036,cut,true);
   timber(xx,y-.074,zz+side*.269,.31,.083,.38,0x60473c);
  }
 }
}

// The photographed facet is adopted at the visitor-facing digital bay only.
// No compass-side or repeated sculpture arrangement is inferred from the clip.
export function towerCarvedRelief(K,polar,panel,a,wall,s,center,H,light){
 const {stone,quad,beam}=K;
 const h=H*.23,b=center-H*.145,r=wall+.28;
 const at=(u,v,d)=>polar(a,r+d,s+u,b+v*h);
 panel(a,wall+.24,s,center,.276,H*.774,.048,0x766956);
 panel(a,wall+.263,s,b+.02,.217,.062,.054,0x9d8868);
 // Anonymous shallow silhouette: no identificatory iconography is claimed.
 const bodyTop=at(0,.91,.065),l=at(-.089,.19,.041),q=at(.084,.21,.047);
 quad(l,bodyTop,at(.064,.59,.078),q,0xaa9777);
 quad(l,at(-.071,.58,.07),bodyTop,at(0,.23,.098),0xc2ad8a);
 stone(...at(0,1.075,.052),.064,.108,.054,0xbfac8c,a);
 for(let q=0;q<4;q++)beam(at(-.065+q*.035,.22,.061),at(-.047+q*.031,.67,.078),.014,q%2?0x8e7658:0xd0ba91);
 panel(a,wall+.272,s,b-.043,.186,.055,.042,light);
}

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
 const slate=[0x608783,0x628683,0x68918b,0x567773,0x648984];
 const end=[0x79949b,0x839a9f,0x587780],dark=0xa82d2e,warm=0x88867c,cut=0xc5c3ba;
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
     if(j>0&&(!low||j%2===0))beam(A(a,l),A(a,r),.032,0x819598);
    }
    if(j>0&&(!low||j%2===0)){
     const t=[p[0],p[1]-.043,p[2]+.111*side];
     beam(t,A(a,.21),.054,end[j%3]);
    }
    if(side===1)beam(A(a,1),A(b,1),.084,0xa3a8a6,true);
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
  // rear, the dark projecting bracket arms step out to pale end-grain faces.
  // They do not create an additional support column or collide with the route.
  timber(x,y-.198,z,w*.879,.14,depth*.822,0x61443b);
  for(const side of [-1,1])for(const u of (x===0?[-.36,-.18,0,.18,.36]:[-.31,0,.31])){
   const xx=x+w*u,zz=z+side*depth*.244;
   const rise=tip*Math.pow(Math.abs(u*2),5);
   for(let j=0;j<3;j++){
     const y0=y-.581+j*.136+rise,w0=.279+j*.171,d=.239+j*.108;
     timber(xx,y0,zz+side*(d*.5-.107),w0,.089,d,warm);
     for(const s of [-1,1]){
       timber(xx+s*w0*.366,y0+.065,zz+side*(d-.136),.093,.066,.144,0x807e75);
       if(!low)timber(xx+s*w0*.41,y0,zz+side*(d-.098),.085,.081,.023,cut);
     }
     timber(xx,y0+.026,zz+side*(d-.114),.105,.139,.15,cut);
   }
   const yy=y-.192+rise;
   beam([xx,y-.493,zz-side*.111],[xx,yy,zz+side*depth*.208],.057,cut,true);
   timber(xx,yy,zz+side*.222,.72,.099,.433,warm);
  }
 }
}

// Scale the niches to the door. The robes are stylised reliefs, without
// assigning identities or reproducing any of the inscriptions.
export function towerCarvedRelief(K,polar,panel,a,wall,s,center,H,light,low){
 const {stone,quad,beam}=K,hand=s<0?-1:1;
 const h=H*.69,b=center-H*.269,r=wall+.113;
 const at=(u,v,d=.058)=>polar(a,r+d,s+u*hand,b+v*h);
 const bar=(u,v,l,t,d,c)=>panel(a,r+d,s+u*hand,b+h*v,l,h*t,.074,c);
 bar(0,.50,.846,1.087,-.055,0x887861);
 bar(0,.50,.753,1.035,-.042,0xb49e7d);
 bar(0,-.065,.873,.123,.021,light);
 bar(0,1.065,.871,.097,.014,0xc3ae8b);
 for(const j of [-1,1])bar(.408*j,.50,.067,1.059,.022,j*hand<0?0xd4c4a4:0xad9e83);
 const loin=hand<0?.021:-.034;
 const stations=[[.068,.258,-.021],[.285,.218,loin],[.514,.188,.009],[.733,.247,.029],[.817,.16,.006],[.854,.078,0]];
 const ring=([y,width,x],j)=>at(x+j*width,y+.009*j,.006+.118*(1-j*j));
 for(let i=1;i<stations.length;i++){
   const lo=stations[i-1],hi=stations[i];
   for(let j=-2;j<2;j++)quad(ring(lo,j/2),ring(lo,(j+1)/2),ring(hi,(j+1)/2),ring(hi,j/2),[0xcfc1a4,0xe7d7b9,0xeedfbe,0xcfc7ab][j+2]);
 }
 const cl=0xe3d4b5;
 stone(...at(0,.912,.042),.139,.176,.11,0xdaccb3,a);
 stone(...at(.014,.971,.017),.126,.067,.089,0xab9e84,a);
 stone(...at(-.01,.91,.133),.024,.038,.029,0xd3c3a2,a);
 for(const dx of [-1,1])beam(at(dx*.024,.938,.136),at(dx*.078,.934,.12),.009,0x9f9078);
 beam(at(-.039,.885,.137),at(.035,.885,.137),.006,0x9d886d);
 for(const j of [-1,1]){
   stone(...at(j*.115,.034,.051),.097,.073,.106,0xdec8a9,a);
   stone(...at(j*.125,.905,.067),.032,.059,.021,0xc4b397,a);
   const out=hand>0&&j<0;
   const p=out?at(-.209,.782,.147):at(j*.062,.623+.051*j*hand,.143);
   const elbow=at(.19*j,.549,.084);
   beam(at(.138*j,.746),elbow,.085,0xdbc9aa);
   stone(...elbow,.104,.118,.082,0xdccba9,a);
   beam(elbow,p,.077,0xe6d6b8);
   stone(...p,.065,.089,.062,0xdacaac,a);
   if(out){
     for(let n=0;n<3;n++){
       const y=.817+n*.044;
       bar(-.213,y,.178-.035*n,.014,.156,0xd5c6a2);
       bar(-.213,y+.019,.093-.019*n,.026,.159,0xa48e6e);
     }
   }
 }
 if(low)return;
 const fold=(p,q,u,c=cl,w=.018)=>{beam(p,q,w,c);beam(q,u,w,c)};
 for(let j=-2;j<3;j++){
   const x=j*.093;
   fold(at(x,.075,.133-Math.abs(x)*.32),at(x*.83+loin,.21,.136-Math.abs(x)*.41),at(x*.7,.475,.124-Math.abs(x)*.39),j%2?0xac9a7f:cl);
 }
 for(let i=0;i<3;i++)fold(at(-.205,.245+i*.079),at(.029,.319+i*.076,.124),at(.17,.438+i*.085,.077),cl,.016);
 fold(at(-.113,.794,.073),at(.007,.68,.123),at(.114,.79,.081));
}

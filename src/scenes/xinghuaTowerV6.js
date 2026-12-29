import {vault} from './xinghuaVaultV7.js';
import {towerLights} from './xinghuaEvening.js';
import {wenxianStreet} from './xinghuaStreetV7.js';
import {historicRoof} from './coastRoofV6.js';
import {steppedEndWing,wenxianSkyline} from './xinghuaFacadeV15.js';
// Fujian Daily, May 2026: 9-bay/5-depth upper tier; take the front and return
// faces from the CC-BY-SA Fanglongzong photo. This is not a survey of the tower.
// Walkable lower tunnel; closed upper stores retain their wooden balustrades.
export function drumTower(k,T,low){
 const {local,rod,box,block,panel,plaque,orb,rnd,finishQuad}=k;
 // A short, curved turned-up eave tip, not the generic full-length thin
 // tip that reads like an antenna on this low urban roof in a side view.
 function roof(shape){
  const {w,d}=shape;
  historicRoof({...k,rod(a,b,r,c,segments,end,caps){
   const tip=Math.abs(Math.abs(a[2])-d/2)<.00001&&Math.abs(Math.abs(a[0])-w/2)<.00001&&Math.abs(Math.abs(b[2]-a[2])-.054)<.00001;
   if(!tip)return rod(a,b,r,c,segments,end,caps);
   const at=t=>[a[0]+(b[0]-a[0])*.43*t,a[1]+(b[1]-a[1])*.66*t*t,a[2]+(b[2]-a[2])*.51*t];
   rod(a,at(.52),r*.78,c,segments,r*.54,false);
   rod(at(.52),at(1),r*.54,c,segments,Math.max(.038,end),true);
  }},low,shape);
 }
 const TIMBER=0x5c3127,RED=0x923c31;
 const z0=26.72,b=18.41,a=2.24,leg=2.12,depth=4.18,f=5.59;
 const windows=[];let tunnelLights=()=>{};
 // A passage in the authored east study bay. x≈7.03 after the south-side flip.
 const entryBay=2,doorHalf=1.174;
 local(0,0,z0,0,()=>{
  // The wall has a stone core, slightly weathered red facing, and east/west
  // returns that project in front. The opening is modelled, not a dark decal.
  for(const s of [-1,1]){
   const w=b-a;

   steppedEndWing(k,s*(b-2.22),s,b);
   block(s*(b+a)/2,0,w,depth*2,5.538);
   box(s*b,2.772,.011,.158,5.532,depth*2,0x8a4c44);
   block(s*(b-2.22),5.449,4.46,2.45,5.581);

   // Both red returns have a stone cap and timber corner shelter. The
   // photographed edge establishes the overhang; the paired left carpentry
   // is an authored continuation, not a reconstruction of private rooms.
   const wing=s*(b-2.285);
   const begin=3.216,far=7.128;
   function cap(x0,x1,z0,z1,top,solid){
     const bottom=f+.0305;
     box((x0+x1)/2,(bottom+top)*.5,(z0+z1)/2,x1-x0,top-bottom,z1-z0,0xc0ad9a);
     if(solid)block((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,top-bottom,bottom);
   }
   if(s>0){
     // Keep the stone wing and all of its lower red structure. Only notch
     // the raised cap where it collided with the new public east return.
     // The ending balustrade sits at world z=30.82, before the raised cap.
     const split=16.858,returnEnd=4.184,nearX=wing-2.085,farX=wing+2.085;
     // The street-side public walk turns here. Put the raised cap
     // behind the line of the shifted column feet instead of projecting
     // into the walking strip. Keep the outside wing at its full height.
     const publicCapEdge=3.512;
     cap(nearX,split,begin,publicCapEdge,5.648,false);
     cap(nearX,split,publicCapEdge,far,f+.4795,true);
     cap(split,farX,begin,returnEnd,5.648,false);
     cap(split,farX,returnEnd,far,f+.4795,true);
   }else cap(wing-2.085,wing+2.085,begin,far,f+.4795,false);
   for(const u of [-1,1])for(const v of [-1,1]){
     const x=wing+u*1.798,z=s>0&&v<0?4.392:5.067+v*1.54;
     rod([x,f+.458,z],[x,8.885,z],.112,0xa65540,8,.096);
     box(x,f+.526,z,.408,.154,.395,0xbfb191);
     if(s>0){
       block(x,z,.408,.395,.154,f+.449);
       block(x,z,.224,.224,8.885-f-.592,f+.592);
     }
   }
   for(const q of [-1,1]){
     box(wing,8.614,5.066+q*1.68,4.22,.168,.182,0x714939);
     box(wing+q*1.807,8.639,5.066,.182,.153,3.586,0x734737);
     for(const i of [-1,0,1])rod([wing+i*1.09,8.508,5.069+q*1.67],[wing+i*1.09,8.906,5.069+q*2.00],.086,0x86513b,7,.074);
   }
   roof({x:wing,y:8.914,z:5.067,w:4.733,d:3.992,h:1.034,gray:true,skirt:true});
  }
  tunnelLights=vault(T,k,low,b,a,leg,depth,f,z0);
  for(const s of [-1,1])local(0,0,s*(depth-.014),s<0?Math.PI:0,()=>{
    // South elevation, reference 02_047. The three small stones are below
    // the inscription. Each Kan trigram has one unbroken middle stroke.
    box(0,5.235,.009,1.76,.55,.092,0x795d4b);
    plaque('門 譙 古',0,5.235,.04,1.544,.43,'#40352d','#b7ad94');
    if(s>0)for(let j=-1;j<=1;j++){
      const x=j*1.02;
      box(x,4.805,.025,.283,.222,.052,0xd7bf98);
      box(x,4.805,.055,.209,.023,.02,0x635746);
      for(const h of [-.065,.065])for(const side of [-1,1])
        box(x+side*.063,4.805+h,.055,.077,.023,.02,0x635746);
    }
  });
  box(0,f+.019,0,b*2,.081,depth*2,0xbbb195);
  // Upper red hall, nine bays and dark grey tiled hip-and-gable roofs.
  const span=31.64,div=span/9,len=6.9;
  for(const l of [-1,1]){
   const z=l*len*.49;
   for(let i=0;i<=9;i++){
     const x=(i-4.5)*div;
     // Move the street-side public columns and their plinths as one
     // assembly, preserving their solid footprints and bay spacing.
     const columnZ=l>0&&x>2.616?3.752:z;
     rod([x,f+.07,columnZ],[x,9.633,columnZ],.158,RED,low?7:10,.134);
     box(x,f+.149,columnZ,.51,.288,.52,0xc3b69e);
     block(x,columnZ,.51,.52,.294,f);
     block(x,columnZ,.315,.315,3.8,f+.29);
     box(x,9.631,columnZ,.68,.239,.55,0x744638);
     box(x,9.458,columnZ,.918,.179,.374,TIMBER);
     rod([x-.356,9.198,columnZ],[x+.357,9.441,columnZ],.106,TIMBER,6,.067);
   }
   local(0,f,l*(len*.335),l<0?Math.PI:0,()=>{

     for(let j=0;j<9;j++){
       const x=(j-4)*div,door=l<0&&j===entryBay,studyWindow=l>0&&j===7;
       // Virtual viewing bay inside the existing east reading area. The
       // sill is an actual solid stop; the eye sees an opening, not a printed
       // picture of the street. No extra exit is offered from this wall.
       if(studyWindow){
         // Keep the original box extents and opening. Each rail uses a
         // single board, with grain running along its longest edge. Wide
         // infill panels use several vertical boards in the same wood batch.
         const dye=new T.Color(0x773c2b);
         function timber(x,y,z,w,h,d,colour){
           const l=x-w*.5,r=x+w*.5,b=y-h*.5,t=y+h*.5,n=z-d*.5,f=z+d*.5;
           const A=[l,b,n],B=[l,b,f],C=[r,b,f],D=[r,b,n];
           const E=[l,t,n],F=[l,t,f],G=[r,t,f],H=[r,t,n];
           const tint=new T.Color(colour);
           tint.setRGB(tint.r/dye.r,tint.g/dye.g,tint.b/dye.b);
           const seed=Math.abs(Math.sin(13.3*x+12.9*y+4.2*z));
           // Stay inside a single pigment repeat on the long axis.
           const startV=.017+.06*seed;
           function face(a,b,c,d,u,v){
             if(Math.min(u,v)>.5){
               finishQuad('wood',a,b,c,d,u*.433,v*.49,0,startV,tint);
               return;
             }
             const across=Math.min(.146,.46*Math.min(u,v));
             const start=(.5+Math.floor(3.99*seed))*.25-.5*across;
             const corners=u>v?[b,c,d,a]:[a,b,c,d];
             finishQuad('wood',...corners,across,Math.min(.91,.409*Math.max(u,v)),start,startV,tint);
           }
           face(E,F,G,H,d,w);face(A,D,C,B,w,d);
           face(B,C,G,F,w,h);face(D,A,E,H,w,h);
           face(A,B,F,E,d,h);face(C,D,H,G,d,h);
         }
         const q=1.074,h0=1.08,h1=2.753;
         timber(x,h0*.5,0,div,h0,.164,0x694235);block(x,0,div,.172,h0);
         timber(x,(h1+3.915)*.5,0,div,3.915-h1,.154,TIMBER);block(x,0,div,.172,3.915-h1,h1);
         const rem=div/2-q;
         for(const d of [-1,1]){
           const U=x+d*(q+rem/2);
           timber(U,(h0+h1)*.5,0,rem,h1-h0,.163,TIMBER);block(U,0,rem,.172,h1-h0,h0);
           timber(x+d*q,(h0+h1)*.5,.087,.093,h1-h0+.074,.107,0xc19265);
           timber(x+d*q,(h0+h1)*.5,-.091,.093,h1-h0+.074,.107,0xc19265);
         }
         timber(x,h0,.015,q*2.056,.088,.368,0xbd966b);block(x,.015,q*2.056,.368,.087,h0-.044);
         timber(x,h1,.016,q*2.065,.104,.304,0xa67f56);
         for(let j=0;j<7;j++){
           const p=x+(j-3)*.286;
           timber(p,2.567,.014,.032,.372,.121,0xb3865b);timber(p,2.705,-.034,.215,.038,.078,0x9f754c);
         }
         timber(x,2.398,.015,q*2.06,.051,.157,0xb3845a);
         continue;
       }
       box(x,door?3.415:1.946,0,div,door?1.008:3.913,.154,TIMBER);
       if(door){
         box(x,3.073,.07,div*.949,.202,.191,0x966742);
         // Solid infill either side shares the same extents as the visible jamb.
         const side=(div/2-doorHalf);
         for(const d of [-1,1]){
           const u=x+d*(doorHalf+side/2);
           box(u,1.52,0,side,3.045,.154,TIMBER);block(u,0,side,.154,3.045);
           box(x+d*doorHalf,1.519,.076,.133,3.05,.20,0xa9764a);block(x+d*doorHalf,.076,.133,.20,3.05);
         }
         continue;
       }
       block(x,0,div,.172,4.04);
       panel('wood',x,1.691,.081,div*.917,3.135,2.53,1.93,0xbd9070);
       panel('lattice',x,2.691,.116,div*.875,1.341,2.31,1.63,0xe3b486);
       windows.push([x*l,f+2.691,z0+l*(len*.335+.121),div*.848,1.294,l,j]);
       box(x,.661,.143,div*.90,.253,.092,0x724537);
       box(x,1.747,.149,.055,2.827,.054,0xbc8b5e);
     }
   });
   // Join the street side to the outer rail of the east reading gallery
   // (z 30.82, floor 5.65). Keep all of the existing door gaps on the north.
   local(0,l>0?5.65:f,l>0?4.10:z+.161*l,l<0?Math.PI:0,()=>{
     for(let i=0;i<9;i++){
       const x=(i-4)*div;
       // Retain pale pierced rail sections seen above the red wall. Model
       // the visible voids instead of coplanar dark texture over a solid slab.
       const ww=div*.927,stoneTrim=0xdedbc9;
       // Rails, feet and collision all use exactly the same x intervals.
       // In particular there is no hidden rail or closed decorative grille
       // across the only authored walk-through bay.
       const section=(centre,width)=>{
         if(l>0){
           const a=centre-width*.5,b=centre+width*.5,n=Math.ceil(width/1.26);
           const tint=i===4?0xd5ac62:0x92bba9;
           for(let j=0;j<=n;j++){
             const x=a+j*width/n;
             if(x<2.61)box(x,.526,0,.113,1.051,.109,0xe4d6be);
           }
           for(const y of [.128,.527,.868])rod([a,y,0],[b,y,0],y>.8?.065:.043,y>.8?0x795b44:0xd9cfba,6);
           const cells=Math.ceil(width/.365);
           for(let j=0;j<cells;j++){
             const pitch=width/cells,u=a+(j+.5)*pitch;
             const knots=[[u-.46*pitch,.326,0],[u,.512,0],[u+.46*pitch,.326,0],[u,.146,0]];
             for(let q=0;q<4;q++)rod(knots[q],knots[(q+1)%4],.021,tint,5,.021,false);
           }
           block(centre,0,width,.133,1.05);
           return;
         }
         for(const y of [.055,.407])box(centre,y,0,width,.048,.126,stoneTrim);
         for(const sign of [-1,1])box(centre+sign*(width*.5-.035),.229,0,.069,.343,.127,stoneTrim);
         box(centre,.493,0,width,.118,.218,TIMBER);
         block(centre,0,width,.218,.552);
         const cells=Math.max(2,Math.round((low?8:12)*width/ww));
         for(let j=0;j<cells;j++){
           const u=centre+(j+.5-cells/2)*width/cells,dx=width/cells*.47;
           const z=0.018,alternating=j%2===0;
           const knots=[[u-dx,.225,z],[u,.368,z],[u+dx,.225,z],[u,.093,z]];
           for(let q=0;q<4;q++)rod(knots[q],knots[(q+1)%4],.016,stoneTrim,5,.016,false);
           const [v,w]=alternating?[.121,.329]:[.325,.135];
           rod([u-dx*.74,v,z],[u+dx*.74,w,z],.013,stoneTrim,5,.013,false);
         }
       };
       // The virtual east approach on this far side gets its one full-safe
       // front guard on the landing. Do not retain a second lattice behind it.
       if(l>0){
         // On the public street-side walk, the lattice is part of the
         // continuous outer guard in studyWalk, not a second inner barrier.
         // Retain the lattice on the closed western stretch.
         const left=x-div*.5,right=Math.min(x+div*.5,2.616);
         if(right-left>.04)section((left+right)*.5,right-left);
       }else if(i>=4)section(x,ww);
       if(i!==4){
         // Each lantern consumes the existing reserved random draw.
         if(l>0){
           rod([x,3.55,.11],[x,4.04,.11],.023,0x684638,5,.023,false);
           // Broad red globes behind the gallery edge. Keep the same random
           // draw as before and mark this fixture for the lit-silk batch.
           rnd();
           k.fixtures.push([x,8.598,z0+4.21,1.028,1.394,.869]);
           orb(x,2.948,.11,.365,.286,.365,0xcf251e,low?10:14,6);
           for(const s of [-1,1])rod([x,2.948+s*.249,.11],[x,2.948+s*.316,.11],.178,0xe8aa52,10);
           rod([x,2.631,.11],[x,2.389,.11],.02,0xbd3523,6,.067);
           rod([x,3.243,.11],[x,3.582,.11],.016,0x845d39,5);
         }else rnd();
       }
     }
   });
  }
  for(const s of [-1,1])for(let j=1;j<=4;j++){
    const z=len*(j/5-.5);
    rod([s*span*.5,f+.051,z],[s*span*.5,9.655,z],.148,RED,8,.121);
    block(s*span*.5,z,.296,.296,4.07,f+.035);
  }
  roof({x:0,y:9.837,z:0,w:35.10,d:9.57,h:2.08,gray:true,skirt:true});
  box(0,11.878,0,28.17,2.351,5.13,0x603e30);
  for(const s of [-1,1])local(0,10.96,s*2.569,s<0?Math.PI:0,()=>{
    for(let i=0;i<9;i++){
      const x=(i-4)*3.11;
      panel('wood',x,1.023,.008,2.98,1.774,2.69,1.45,0xdcaf8e);
      panel('lattice',x,1.165,.046,2.57,1.128,2.52,1.31,0xb99c79);
      box(x-1.42,1.02,.083,.177,1.913,.207,RED);
      windows.push([x*s,12.125,z0+s*2.621,2.492,1.084,s,i+3]);
    }
    // A shallow upper balcony throws a narrow shadow on the lower slope.
    // Keep the lower study view below the eave unobstructed.
    box(0,-.052,.342,28.116,.236,.804,0xa18260);
    box(0,.013,.788,28.181,.146,.112,0xe6d2aa);
    for(const y of [.163,.556])box(0,y,.726,28.052,.073,.09,0x653a25);
    for(let m=0;m<=9;m++){
      const u=(m-4.5)*3.11;
      box(u,.863,.723,.142,2.24,.16,0x81402a);
      box(u,1.932,.713,.392,.202,.217,0xa45e39);
      if(m<9){
        const count=low?7:11;
        for(let j=0;j<count;j++){
          const a=u+.151+2.821*(j+.5)/count;
          box(a,.361,.727,.047,.374,.072,0x966744);
        }
      }
    }
    box(0,2.088,.684,28.418,.14,.35,0x683920);
    plaque('壶兰雄镇',0,1.77,.237,2.14,.495,'#ecd6a6','#563a29');
  });
  roof({y:13.33,w:30.48,d:8.42,h:2.63,gray:true,stoneRidge:true,tower:true});
  // Follow the long eave with low continuous ridge ends. The older rich
  // roof preset scattered a free-standing sine wave above each gable.
  for(const s of [-1,1]){
    for(const z of [-.047,.047]){
      rod([s*9.39,15.994,z],[s*10.99,16.202,z],.086,0x817e70,6,.081);
      rod([s*10.99,16.202,z],[s*11.535,16.807,z],.079,0x9b8b73,7,.046);
    }
    orb(s*11.329,16.655,0,.191,.107,.115,0x9b8b73,8,4);
  }
 });
 // The skyline is a restrained, asymmetric context like the footage, not
 // invented independent facades of named businesses or buildings.
 wenxianSkyline(k,low);
 for(const s of [-1,1]){
  for(const x of [9.5,19.3,27.7]){
   const z=32.259;
   const o=x*s;rod([o,0,z],[o,4.62,z],.057,0x4d5653,6,.042);
   rod([o,4.52,z],[o,4.52,z+1.16],.038,0x4d5653,6);
   box(o,4.49,z+1.16,.232,.111,.483,0x39464a);block(o,z,.23,.23,4.62);
  }
 }
 const street=wenxianStreet(k,low);
 const glow=towerLights(T,k.group,windows,z0,low);
 const setNight=t=>{glow(t);tunnelLights(t);};
 return {setNight,street,z0};

}

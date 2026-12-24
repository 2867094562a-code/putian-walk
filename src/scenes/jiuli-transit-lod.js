import {kit} from '../kit.js';

// Parked buses use the same ground position, length, brand colours, lamps
// and window line at aerial distances. The real street and all cabin
// interaction keep the unchanged full Geometry, doors, driver and seats.
export function jiuliAerialBuses(avatar){
 const veils=new Map();
 function proxy(endpoint){
   const real=endpoint.visual;
   const g=real.clone(false);g.name=real.name+' · 航拍简模';g.visible=false;
   real.userData.transitLod=true;g.userData.transitLodProxy=true;
   const {b,r,bake}=kit(g);
   const white=endpoint.step.line==='K699',paint=white?0xf5f3df:0xebca19,bottom=0x2a6850,
     sash=0x25363c,roof=white?0xf4efe4:0xe8c51b,windows=0x547681,seat=0x2d64a0;
   b(0x2e3b3a,0,.25,0,2.23,.34,10.49);
   b(bottom,0,.54,0,2.37,.36,10.31);
   b(paint,0,.89,0,2.42,.48,10.47);
   b(sash,0,1.94,0,2.41,1.58,10.26);
   b(roof,0,2.77,0,2.32,.19,10.06);
   b(roof,0,2.87,-.67,1.59,.18,4.15);
   for(const v of [-1,1]){
     b(windows,0,2.00,v*5.155,2.24,1.18,.049);
     b(paint,0,1.16,v*5.198,2.28,.51,.039);
     for(const s of [-1,1])b(v>0?0xece4bb:0xb14133,s*.88,.84,v*5.235,.239,.151,.042);
   }
   for(const s of [-1,1]){
     for(const z of [-3.53,3.36]){
       r(0x262b2b,s*1.175,.433,z,.461,.32,.461,0,0,Math.PI/2);
       r(0x8e9695,s*1.326,.433,z,.253,.025,.253,0,0,Math.PI/2);
     }
     for(let i=0;i<7;i++){
       const z=-4.15+i*1.35;
       b(i%3===0?seat:windows,s*1.223,1.94,z,.038,1.21,1.22);
     }
   }
   bake();real.parent.add(g);
   return {g,hide:false};
 }
 return (pos,mode)=>{
   for(const e of [avatar.transitAccess,avatar.transitArrival]){
     if(!e?.visual?.parent)continue;
     const real=e.visual;
     const dir=pos&&mode==='tour'&&pos.y>12&&Math.hypot(pos.x-real.position.x,pos.y-real.position.y,pos.z-real.position.z)>30;
     let l=veils.get(real);
     if(dir&&!l){l=proxy(e);veils.set(real,l);}
     if(!l)continue;
     if(dir){
       if(!l.hide&&real.visible){l.hide=true;real.visible=false;}
       l.g.visible=l.hide;
       if(l.g.visible){l.g.position.copy(real.position);l.g.quaternion.copy(real.quaternion);l.g.scale.copy(real.scale);}
     }else{
       if(l.hide){real.visible=true;l.hide=false;}
       l.g.visible=false;
     }
   }
 };
}

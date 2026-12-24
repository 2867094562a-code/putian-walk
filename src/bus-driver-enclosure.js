import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {kit,label} from './kit.js';
import {driverCrown} from './bus-driver.js';

// Keep the driver's complete partition on the positive-X side. The front
// passenger boarding opening is on the other side and is not shared.
export function addDriverEnclosure(root,family){
 const group=new T.Group();group.name='driver-enclosure';root.add(group);
 const finish=(color,roughness=.58,metalness=.08)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const charcoal=finish(0x34434a),rubber=finish(0x253137,.85),edge=finish(0x9bacac,.35,.28);
 const panels=finish(family==='55'||family==='155'?0x65777b:family==='90'?0x77776d:0x718687,.77);
 const inset=finish(0x586970,.79), brass=finish(0xccab67,.55,.14);
 const glass=new T.MeshStandardMaterial({color:0xb7d6db,roughness:.16,metalness:0,transparent:true,opacity:.09,depthWrite:false,side:T.DoubleSide});
 const sideX=.414, low=.368, split=1.18, top=2.336, tail=3.663, front=4.997;
 const door=new T.Group();door.name='driver-isolation-door';door.userData.locked=true;group.add(door);
 const frame=kit(group), doorKit=kit(door);
 const sidePane=(owner,x,y,z,w,h)=>{
  const o=new T.Mesh(new T.PlaneGeometry(w,h),glass);o.rotation.y=Math.PI/2;o.position.set(x,y,z);owner.add(o);
 };
 const mkPanel=(k,x,z0,z1,bottom=split)=>{
  const mid=(z0+z1)*.5,L=z1-z0;
  k.b(panels,x,(bottom+low)/2,mid,.047,bottom-low,L);
  k.b(inset,x-.026,(bottom+low)/2,mid,.009,bottom-low-.12,L-.14);
  k.b(charcoal,x,bottom,mid,.058,.052,L);
  k.b(rubber,x,low+.013,mid,.058,.046,L);
 };
 // Separate hinged door, from a real floor threshold to a gasket at the roof.
 const doorMin=3.731,doorMax=4.556,doorMid=(doorMin+doorMax)/2,doorL=doorMax-doorMin;
 mkPanel(doorKit,sideX,doorMin+.022,doorMax-.022);
 const windowHigh=2.273,yMid=(split+windowHigh)/2;
 sidePane(door,sideX,yMid,doorMid,doorL-.097,windowHigh-split-.063);
 for(const z of [doorMin+.025,doorMax-.025]){
  doorKit.b(charcoal,sideX,yMid,z,.057,windowHigh-split+.065,.053);
  doorKit.b(edge,sideX-.032,yMid,z,.009,windowHigh-split-.021,.012);
 }
 doorKit.b(charcoal,sideX,windowHigh,doorMid,.066,.074,doorL-.041);
 doorKit.b(edge,sideX-.035,split+.029,doorMid,.009,.011,doorL-.1);
 // Distinct lever, lock escutcheon and two hinges on the front jamb.
 doorKit.b(rubber,sideX-.027,1.076,doorMin+.087,.018,.157,.082);
 doorKit.b(edge,sideX-.06,1.106,doorMin+.142,.058,.027,.165);
 doorKit.r(charcoal,sideX-.046,1.047,doorMin+.086,.017,.018,.017,0,0,Math.PI/2);
 for(const y of [.728,1.845])doorKit.r(edge,sideX-.044,y,doorMax-.017,.024,.116,.024);
 const caption=label(door,'司机室',sideX-.031,.901,doorMid,.276,.095,-Math.PI/2,'#f2eee1','#344b50');
 caption.name='driver-door-name';
 for(const [a,b] of [[tail,doorMin],[doorMax,front]]){
  const l=b-a,mid=(a+b)*.5;
  if(l>.2){mkPanel(frame,sideX, a+.013,b-.013);sidePane(group,sideX,yMid,mid,l-.073,top-split-.09);}
  for(const z of [a,b])frame.b(charcoal,sideX,(low+top)/2,z,.068,top-low,.052);
  frame.b(charcoal,sideX,top-.018,mid,.065,.071,l);
 }
 frame.b(brass,sideX,.363,doorMid,.059,.02,doorL);
 // Rear wall: passengers can see the driver and dashboard through a single
 // clear safety-glass pane; the seat and rails do not substitute for a door.
 const backX=([sideX,1.183].reduce((a,b)=>a+b))/2,backW=1.183-sideX;
 frame.b(panels,backX,(low+split)*.5,tail,backW,split-low,.050);
 frame.b(inset,backX,(low+split)*.5,tail-.029,backW-.093,split-low-.117,.010);
 for(const x of [sideX,1.183])frame.b(charcoal,x,yMid,tail,.058,top-split+.1,.064);
 for(const y of [split,top-.018])frame.b(charcoal,backX,y,tail,backW+.029,.062,.070);
 const rear=new T.Mesh(new T.PlaneGeometry(backW-.059,top-split-.09),glass);
 rear.name='driver-rear-safety-glass';rear.position.set(backX,yMid+.019,tail);group.add(rear);
 frame.b(edge,backX,split-.047,tail-.028,backW-.059,.012,.009);
 frame.b(panelMaterial(family),.807,2.353,4.075,.61,.041,.84);
 frame.bake();doorKit.bake();
 function panelMaterial(f){return finish(f==='K699'?0x9caca9:0xb3bdb9,.81,0)}

 const fan=new T.Group();fan.name='driver-overhead-fan';group.add(fan);
 const [headX,headY,headZ]=driverCrown;
 // Fan grille +Z is the exhaust. Aim geometrically at the top of the
 // head, and keep the fan mount itself upright against the roof.
 fan.position.set(headX+.033,2.215,headZ+.104);
 const direction=new T.Vector3(headX,headY,headZ).sub(fan.position).normalize();
 fan.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),direction);
 const mount=kit(group);
 mount.b(charcoal,fan.position.x,2.362,fan.position.z,.215,.031,.22);
 mount.r(edge,fan.position.x,2.300,fan.position.z,.036,.105,.036);
 mount.bake();
 const cage=finish(0x5b777d,.43,.29),shell=finish(0x94a8a8,.52),bladeMat=finish(0xc8d5cf,.4,.03);
 const holder=new T.Group();holder.name='driver-fan-blades';fan.add(holder);
 const batched=new Map();
 function part(target,geometry,material,x=0,y=0,z=0,sx=1,sy=1,sz=1,roll=0){
  const set=batched.get(target)??new Map();batched.set(target,set);
  const g=geometry.index?geometry.toNonIndexed():geometry;
  g.scale(sx,sy,sz);g.rotateZ(roll);g.translate(x,y,z);
  if(g!==geometry)geometry.dispose();
  const parts=set.get(material)??[];parts.push(g);set.set(material,parts);
 }
 part(fan,new T.CylinderGeometry(.061,.067,.062,16).rotateX(Math.PI/2),shell,0,0,-.051);
 for(const z of [-.044,.042]){
  part(fan,new T.TorusGeometry(.154,.009,6,38),cage,0,0,z);
  for(const r of [.048,.077,.11,.135])part(fan,new T.TorusGeometry(r,.0019,5,32),cage,0,0,z);
  for(let i=0;i<10;i++){
   const a=i*Math.PI*.2;
   part(fan,new T.CylinderGeometry(.0024,.0024,.145,5),cage,-Math.sin(a)*.071,Math.cos(a)*.071,z,1,1,1,a);
  }
 }
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2;
  part(fan,new T.CylinderGeometry(.004,.004,.097,6).rotateX(Math.PI/2),cage,.15*Math.cos(a),.15*Math.sin(a));
  part(holder,new T.SphereGeometry(1,14,9),bladeMat,-Math.sin(a)*.072,Math.cos(a)*.072,.006,.032,.066,.008,a-.39);
 }
 part(fan,new T.SphereGeometry(1,12,8),shell,0,0,.049,.037,.037,.015);
 for(const [target,byMat] of batched)for(const [mat,gs] of byMat){
  const g=mergeGeometries(gs);gs.forEach(o=>o.dispose());target.add(new T.Mesh(g,mat));
 }
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
 return (seconds=performance.now()/1000)=>{if(!reduced)holder.rotation.z=(seconds*23.8)%(Math.PI*2);};
}

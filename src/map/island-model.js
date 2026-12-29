import * as T from 'three';
import {kit} from '../kit.js';
import {surveySurface,islandLanes,villageLots,slopeHalls} from './island-villages.js';
import {relief,faces,rimCount} from './island-data.js';

// Local east and south axes in nominal 100 m units. The height axis is
// exaggerated for the pocket-sized panorama. Labels indicate areas.
export const islandSites=[
 {id:'pier',name:'宫下码头',x:21.12,z:-36.84,region:'北岸',arrival:'station',action:'去乘忠湄轮渡',story:'从岛北的宫下码头隔海望向文甲，轮渡沿海面留下两道白色的尾浪。'},
 {id:'temple',name:'妈祖祖庙',x:20.4,z:-29.96,region:'北部山坡',arrival:'temple',action:'走进祖庙',story:'庙宇依山就势，殿阁顺坡排开。沿石阶向上走，越过飞檐可以望见海湾。'},
 {id:'beach',name:'莲池澳',x:8.72,z:-18.8,region:'东岸',arrival:'sand',action:'去沙滩玩沙',story:'一段朝东的弧形沙岸。沿木栈道走到潮线，堆座小沙堡，或在伞边坐看海浪。'},
 {id:'south',name:'鹅尾山',x:-6.28,z:41.12,region:'南端',story:'海浪沿岩石的裂隙冲刷，在岛南端留下形态各异的花岗岩。旋转视角，看看向海中伸出的岩岬。'},
 {id:'gold',name:'九宝澜',x:-13.68,z:27.92,region:'西南岸',story:'金色沙岸在岛西南侧舒展。转向西侧，从海面看弯曲的沙滩与两端的岩岸。'}
];
const zoneTints=[0x397d57,0x88aa5e,0xacb36c,0xbbad7a,0xf5d49a,0x918b78,0xc5b79e,0xffe2ad];
function decode(){
 const data=atob(relief),encoded=atob(faces);
 const positions=[],zones=[],indices=[];
 for(let i=0;i<data.length;i+=5){
  const mask=data.charCodeAt(i+2);
  const x=(data.charCodeAt(i)+256*(mask&15)-2048)*.04;
  const z=(data.charCodeAt(i+1)+256*(mask>>4)-2048)*.04;
  const zone=data.charCodeAt(i+4);
  const h=zone>=6?.035:Math.max(.17,data.charCodeAt(i+3)*.166+.113);
  positions.push([x,h,z]);zones.push(zone);
 }
 for(let i=0;i<encoded.length;i+=2)indices.push(encoded.charCodeAt(i)+256*encoded.charCodeAt(i+1));
 return {positions,zones,indices};
}
const up=new T.Vector3(0,1,0);
export function createIsland({distant=false,low=false}={}){
 const group=new T.Group();group.name='湄洲岛 · 全景地貌';
 const {positions:pts,zones,indices}=decode(),pos=pts.flat(),colors=[];
 let seed=36591;const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const c=new T.Color();
 const height=surveySurface(pts,indices);
 const monuments=islandSites.map(site=>({...site,y:height(site.x,site.z)}));
 const sparse=distant||low;
 const set=kit(group,{tints:true,crownDetail:sparse?0:1}),{b,tree,bake}=set;
 const lane=distant?()=>false:islandLanes(group,height);
 const village=villageLots(set,height,lane,sparse);
 for(let i=0;i<pts.length;i++){
  const zone=zones[i],[x,h,z]=pts[i];
  c.setHex(zoneTints[zone]).multiplyScalar(.91+random()*.15);
  colors.push(c.r,c.g,c.b);
  if(Math.hypot(x-20.4,z+29.96)<2.23||lane(x,z))continue;
  if(zone===3){
   village(x,z);
  }else if((zone===0||zone===1&&random()<.36)&&random()<(sparse?.62:.91)){
   const R=zone===0?.6+random()*.4:.42;
   tree(random()>.5?0x3c7955:0x285f51,x,h+.08,z,R,R*(.7+random()*.62),R);
   if(!sparse)tree(0x5c904d,x-.24,h+.12,z-.12,R*.62,R*.74,R*.61);
  }else if((zone===5||zone===6)&&random()<.61){
   const v=zone===5?.37:.31;
   tree(random()>.45?0x9f927e:0xc2ac8f,x,h+.014,z,v*(1+random()),v*(.58+random()),v*(.86+random()));
  }
 }
 // Add continuous facets down to the water. A split normal at the toe
 // prevents the top from darkening when the camera reaches the horizon.
 const foam=[],shelf=[];
 for(let i=0;i<rimCount;i++){
  const [x,y,z]=pts[i],[u,w,v]=pts[(i+1)%rimCount],id=pos.length/3;
  pos.push(x,y,z,u,w,v,u,-.42,v,x,-.42,z);
  indices.push(id,id+1,id+2,id,id+2,id+3);
  c.setHex(zones[i]===7?0xe2b97a:0xa9987b);
  for(let k=0;k<4;k++)colors.push(c.r,c.g,c.b);
  const mid=[(u+x)*.5,(z+v)*.5];
  const dx=u-x,dz=v-z,d=Math.hypot(dx,dz)||1;
  const a=Math.atan2(-dz,dx);
  const radius=zones[i]===7?.92:.46;
  shelf.push([mid[0],mid[1],radius,a,d]);
  foam.push(x,.027,z,u,.027,v);
 }
 const land=new T.BufferGeometry();
 land.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 land.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 land.setIndex(indices);land.computeVertexNormals();
 const surface=new T.Mesh(land,new T.MeshStandardMaterial({vertexColors:true,roughness:.94,side:T.DoubleSide,flatShading:true}));
 surface.name='湄洲岛岸线与丘陵';group.add(surface);
 if(!distant){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(foam,3));
  group.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0xfaefc5})));
  // One instanced shallow-water apron, tucked underneath the land.
  const shoal=new T.InstancedMesh(new T.CircleGeometry(1,12).rotateX(-Math.PI/2),
   new T.MeshBasicMaterial({color:0x6cc9be}),shelf.length),m=new T.Matrix4(),quat=new T.Quaternion();
  shelf.forEach(([x,z,radius,a,d],i)=>{
   quat.setFromAxisAngle(up,a);
   shoal.setMatrixAt(i,m.compose(new T.Vector3(x,.009,z),quat,new T.Vector3(radius+d*.7,1,radius)));
  });group.add(shoal);
 }
 slopeHalls(set,height,monuments[1]);
 if(!distant){
  // Beach umbrellas, and the headland's slanting granite ribs at the
  // south end. The markers and model footprints stay on the rim samples.
  const {cone,r}=set;
  for(const [x,z] of [[7.7,-16.6],[7.96,-17.82],[8.45,-19.03],[9.35,-20.56],[-11.52,26.49],[-11.81,27.48],[-12.86,28.23],[-13.71,28.78],[-12.64,29.69]]){
   const h=height(x,z);
   if(!(h>.046))continue;
   r(0x8d643e,x,h+.169,z,.044,.45,.044);
   cone(z<0?0xe87341:0xffecd2,x,h+.391,z,.538,.167,.538);
  }
  for(const [i,[x,h,z]] of pts.slice(0,rimCount).entries()){
   if(z<38.26||zones[i]!==6)continue;
   const s=.61+Math.sin(x*6-z*9)**2*.841;
   const shade=[0xa78b74,0x927d71,0x977661,0xc0a18b][i%4];
   tree(shade,x,h+.07,z,s*.61,s*.93,s*1.01,.34,.63,.088);
   tree(0xd6b794,x-.05,h+.207*s,z+.05,.55*s,.2*s,s*.93,.34,.63,.088);
  }
  b(0xf2d09e,20.13,.149,-36.77,2.31,.29,.492);
  b(0x8c5545,19.14,.165,-36.26,.34,.328,2.19);
  for(const s of [-1,1]){
   b(0x284356,18.33,.145,-36.24+s*1.1,1.01,.278,.409);
   b(0xfff6d9,18.33,.325,-36.24+s*1.1,.821,.163,.371);
  }
 }
 bake();
 return {group,monuments,points:pts};
}

// The berth and island relief share a local pivot. Keep the cape behind the
// passenger terminal instead of running simplified hills across the route.
export function placeDepartingIsland(group){
 const island=createIsland({distant:true}),p=island.monuments[0];
 island.group.scale.set(1.82,2.75,1.82);
 island.group.rotation.y=Math.PI+.56;
 const offset=new T.Vector3(p.x,0,p.z).multiply(island.group.scale).applyQuaternion(island.group.quaternion);
 island.group.position.set(0,.01,-54).sub(offset);
 group.add(island.group);
 return island;
}

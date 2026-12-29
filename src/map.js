import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

import {drawSheet,pitch,stops,titles,toAtlas,home} from './map/atlas-art.js';
import {shoreline} from './map/shoreline.js';
const v=(x,y,z)=>new T.Vector3(x,y,z);
function batch(root){
 const byMat=new Map();root.updateMatrixWorld(true);
 root.traverse(o=>{if(!o.isMesh)return;
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
  g.applyMatrix4(o.matrixWorld);
  const items=byMat.get(o.material)||[];items.push(g);byMat.set(o.material,items);
  o.geometry.dispose();
 });root.clear();
 for(const [mat,items] of byMat){const g=mergeGeometries(items);for(const geom of items)geom.dispose();root.add(new T.Mesh(g,mat));}
}
// A moving ink-wash sea, not a row of fixed dashes. Whitecaps ride the
// incoming swell as it reaches the coast; the paper shows through at the edge.
function tide(scene) {
 const seconds={value:0},shore=new T.PlaneGeometry(112,112);
 shore.rotateX(-Math.PI/2);shore.translate(15,-1.74,13);
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{seconds},
  vertexShader:`
   varying vec2 world;
   void main(){
    world=position.xz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 world;
   uniform float seconds;
   void main(){
    float wash=smoothstep(2.,14.,world.x*.81+world.y);
    wash*=1.-smoothstep(19.,34.,length((world-vec2(16.,13.))*vec2(.94,1.04)));
    if(wash<.002) discard;
    vec2 p=world+seconds*vec2(.48,.78);
    float eddy=.46*sin(.77*p.x-.43*p.y)+.27*cos(1.43*p.y+.24*p.x);
    float swell=sin(p.y*2.52+p.x*.72+eddy+.58*cos(p.x*.62+seconds*.67));
    float ribbon=sin(4.23*p.y+.86*p.x+.8*sin(p.x*1.77+p.y*.63+seconds*.61)+eddy);
    float glitter=sin(7.46*p.y+.57*p.x+1.16*sin(p.x*2.1-p.y+seconds*.64));
    float breaks=smoothstep(-.17,.77,cos(p.x*1.25+p.y*1.69+eddy*2.4));
    float foam=smoothstep(.86,.99,ribbon)*breaks*.76;
    foam+=smoothstep(.93,.994,glitter)*smoothstep(.07,.86,swell)*.64;
    vec3 tint=mix(vec3(.113,.443,.437),vec3(.567,.826,.706),.56+.21*swell+.09*eddy+.064*ribbon);
    tint=mix(tint,vec3(.977,1.,.945),clamp(foam,0.,1.));
    gl_FragColor=vec4(tint,wash*(.53+.28*foam));
    #include <colorspace_fragment>
   }`
 });
 const water=new T.Mesh(shore,material);water.renderOrder=-3;scene.add(water);
 return seconds;
}
export function buildAtlas(meta,low){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-28,28,28,-28,.1,250);
 const land=new T.Group(),trees=new T.Group(),villages=new T.Group(),boats=new T.Group();
 scene.add(land,trees,villages,boats,new T.HemisphereLight(0xfffbe8,0xc1cfbe,1.9));
 const light=new T.DirectionalLight(0xfff0d7,1.98);light.position.set(-7,12,4);scene.add(light);
 let seed=1057;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 const names=[...titles,['木兰溪',298,570,21],['兴化湾',971,380,26],['湄洲湾',467,804,26]].map(([name,x,y,size])=>{
  const [u,w]=toAtlas([x,y]);
  return {name,size,p:v(u,.1,w)};
 });
 const pins=[],minis=[],mats=new Map(),halo=[];let homeDot;
 function add(parent,g,c,x,y,z,rot=0){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c,flatShading:true}));
  const m=new T.Mesh(g,mats.get(c));m.position.set(x,y,z);m.rotation.y=rot;parent.add(m);return m;
 }
 const box=(g,x,y,z,w,h,d,c,rot)=>add(g,new T.BoxGeometry(w,h,d),c,x,y,z,rot);
 const cone=(g,x,y,z,r,h,c,n=8,rot=0)=>add(g,new T.ConeGeometry(r,h,n),c,x,y,z,rot);
 drawSheet(land,low);
 const groves=[
  [159,284,4,1.5],[222,218,5,1.55],[321,216,3,1.3],[380,279,3,1.55],
  [132,493,3,1.03],[304,492,3,1.35],[351,603,2,1.25],
  [462,221,2,1.38],[536,276,3,1.22],[529,395,2,1.15],
  [704,204,3,1.3],[722,383,2,1.01],[368,334,2,1.14],[545,615,2,1.16],
  [1087,709,2,1.12],[287,384,2,1.0],[679,770,2,.93]
 ];
 const forbidden=[...Object.values(stops).map(p=>p[1]),...titles.map(t=>[t[1],t[2]]),[605,467]];
 function edge(px,py){
  const q=shoreline[0];let ok=false;
  for(let i=0,j=q.length-1;i<q.length;j=i++){
   const [u,v]=q[i],[x,y]=q[j];
   if((v>py)!==(y>py)&&px<(x-u)*(py-v)/(y-v)+u)ok=!ok;
   if((u-px)**2+(v-py)**2<16*16)return false;
  }
  return ok;
 }
 for(const [cx,cy,n,s] of groves){
  for(let i=0;i<n;i++){
   const [x,z]=toAtlas([cx+(i-(n-1)/2)*16,cy+rand()*20]);
   const h=s*(.59+.58*rand()),r=h*(.41+.16*rand());
   const a=cone(trees,x,h*.49,z,r,h,i%2?0x649b79:0x437962,7,rand()*3);a.scale.x=1.21;
   cone(trees,x,h*.83,z,r*.40,h*.37,0xb7c884,7,a.rotation.y).scale.x=1.21;
  }
 }
 for(let i=0;i<(low?220:355);i++){
  const px=82+rand()*768,py=143+rand()*579;
  if(!edge(px,py)||forbidden.some(([x,y])=>Math.hypot(px-x,py-y)<57))continue;
  const [x,z]=toAtlas([px,py]),h=.24+rand()*.45;
  if(i%5){cone(trees,x,h*.5,z,h*.32,h,i%3?0x387258:0x679452,6);continue}
  box(trees,x,.15,z,.06,.4,.06,0x77533d);
  for(const j of [-1,1])add(trees,new T.IcosahedronGeometry(.214,0),i%2?0xb24f33:0xc26736,x+j*.11,.4+j*.08,z);
 }
 {
  const [x,z]=home;
  pins.push({name:'莆田',pt:true,p:v(x,.25,z)});
  homeDot=add(land,new T.CylinderGeometry(.38,.38,.18,32),0xaf321d,x,.15,z);
  for(let j=0;j<2;j++){const circ=new T.Mesh(new T.RingGeometry(.77,.88,48),new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,transparent:true}));circ.rotation.x=-Math.PI/2;circ.position.set(x,.26,z);halo.push(circ);land.add(circ)}
 }
 const clock=tide(scene);
 // Sail in the open strait. Short forked wakes trail the actual heading.
 const flotilla=[[16.4,14.3,.85],[.4,18,.68],[17.8,-2.3,.68],[-5.5,15,.73],[11.8,19,.71],[22.7,9.3,.75],[23.4,1.3,.88]];
 const tail=[];
 for(const side of [-1,1])for(let i=0;i<8;i++){
  const end=(t,w)=>[-.38-t*2.04,0,side*(.14+.52*t+.045*Math.sin(t*7)+w*(1.-t)*.124)];
  const a=i/8,b=a+.118;
  tail.push(...end(a,0),...end(a,1),...end(b,0),...end(b,0),...end(a,1),...end(b,1));
 }
 const path=new T.BufferGeometry();
 path.setAttribute('position',new T.Float32BufferAttribute(tail,3));
 const wakes=new T.InstancedMesh(path,new T.MeshBasicMaterial({color:0xffffed,side:T.DoubleSide,transparent:true,opacity:.83,depthWrite:false}),flotilla.length);
 wakes.frustumCulled=false;scene.add(wakes);
 const wakePose=new T.Object3D();
 // The seven boats share two hull-and-sail models. Keep one draw per
 // sail colour, including when boats enter the frame during the zoom.
 const cloth=new T.MeshLambertMaterial({flatShading:true,vertexColors:true});
 const fleets=[0xfff7dc,0xa94a26].map((sail,variant)=>{
  const parts=[
   [new T.CylinderGeometry(.82,.5,.48,6).scale(1,1,.48).translate(0,.24,0),0x6c4a34],
   [new T.BoxGeometry(.065,1.9,.065).translate(0,1.15,0),0x8e6945],
   [new T.ConeGeometry(.35,1.6,5).scale(1,1,.44).translate(-.34,1.14,0),0xffefcf],
   [new T.ConeGeometry(.23,1.2,5).scale(1,1,.4).translate(.24,1,0),sail]
  ];
  for(const [g,hex] of parts){
   const c=new T.Color(hex),values=new Float32Array(g.attributes.position.count*3);
   for(let i=0;i<values.length;i+=3)c.toArray(values,i);
   g.setAttribute('color',new T.BufferAttribute(values,3));
  }
  const geometry=mergeGeometries(parts.map(([g])=>g));
  for(const [g] of parts)g.dispose();
  const fleet=new T.InstancedMesh(geometry,cloth,Math.ceil((flotilla.length-variant)/2));
  fleet.frustumCulled=false;boats.add(fleet);
  return fleet;
 });
 // Miniatures keep the profiles that distinguish the six stops in this
 // walk. All parts share the atlas palette and are merged before rendering.
 const jade=0x275f57,pine=0x38715a,moss=0x78a85f,stone=0xf4dfae,gold=0xf3b34b;
 const tile=0xbc492a,ruby=0xa9331e,slate=0x38504e,darkWood=0x273939,river=0x448a92,foam=0xbcf1ec;
 function roof(g,x,y,z,w,d,h,color,cap){
  const shell=add(g,new T.CylinderGeometry(.36,.72,h,4).rotateY(Math.PI/4),color,x,y,z);
  shell.scale.set(w,1,d);
  box(g,x,y+h*.54,z,w*.82,h*.28,d*.112,cap);
  for(const side of [-1,1]){
    const fin=box(g,x+w*.425*side,y+h*.683,z,.143*w,.26*h,d*.12,cap);
    fin.rotation.z=.42*side;
  }
 }
 function copse(g,x,z,s){
  cone(g,x,.13+.34*s,z,.175*s,.65*s,jade,7);
  cone(g,x,.13+.58*s,z,.133*s,.46*s,pine,7);
 }
 for(const m of meta){
  const [x,z]=m.site,base=new T.Group(),g=new T.Group();
  base.position.set(x,.09,z);villages.add(base);
  base.add(g);
  g.position.y=-.022;
  g.scale.set(1,1.21,m.id==='mulan'?.94:.67);
  g.rotation.y=.174;
  add(base,new T.CylinderGeometry(.96,.95,.16,40),0xf5dfaa,0,0,0);
  const wet=m.id==='mulan'||m.id==='jiulihu';
  add(base,new T.CylinderGeometry(.9,.91,.116,40),wet?river:0x97b377,0,.079,0);
  function hill(x,z,r,h){
    const mesh=add(g,new T.DodecahedronGeometry(1,0),pine,x,.156+h*.27,z);
    mesh.scale.set(r,h,r*.84);
    cone(g,x,.14+h*1.08,z,r*.69,h*.48,moss,7);
  }
  if(m.id==='guanghua'){
   // A tapering octagonal stone tower with five recessed storeys.
   for(let i=0;i<5;i++){
    const r=.354-i*.034,y=.322+i*.247;
    add(g,new T.CylinderGeometry(r*.85,r,.246,8),stone,0,y-.035,.016,.393);
    add(g,new T.CylinderGeometry(r*.58,r*1.32,.108,8),i%2?slate:jade,0,y+.104,.016,.393);
    for(const a of [-.785,0,.785])box(g,Math.sin(a)*r*.87,y-.035,.016+Math.cos(a)*r*.87,.081,.138,.02,darkWood,a);
   }
   cone(g,0,1.56,.016,.073,.386,gold);
   for(let j=0;j<5;j++){
     const r=.354-.034*j;
     add(g,new T.CylinderGeometry(r*1.33,r*1.32,.046,8),stone,0,.374+j*.247,.016,.393);
   }
   for(const a of [-1,1])copse(g,a*.5,-.21,1);
  }else if(m.id==='jiulihu'){
   hill(-.396,-.207,.457,.78);hill(.29,-.361,.504,.891);
   hill(.02,-.22,.242,.64);
   for(const [u,y,w] of [[-.29,.98,.254],[.255,1.14,.094],[.381,1.11,.066]]){
    const drop=box(g,u,y*.5+.074,.086,w,y-.122,.094,foam);
    drop.rotation.x=-.32;
    add(g,new T.CylinderGeometry(w*.79,w*.91,.074,12),foam,u,.173,.289).scale.z=.48;
   }
   for(let j=0;j<6;j++)box(g,Math.sin(j)*.419,.155,.45+j*.044,.11+.03*j,.019,.021,foam);
  }else if(m.id==='mulan'){
   for(let k=-3;k<=3;k++){
    const drop=box(g,k*.214,.29,.155,.172,.066,.621,foam);
    drop.rotation.x=.482;
    box(g,k*.214,.34,-.077,.076,.379,.404,0xc0ab83);
    box(g,k*.214,.218,.52,.167,.1,.105,stone);
   }
   box(g,0,.543,-.128,1.59,.078,.185,stone);
   for(const side of [-1,1])hill(side*.67,-.29,.205,.27);
  }else if(m.id==='xinghua'){
   for(const s of [-1,1]){
    box(g,s*.404,.353,.013,.526,.444,.597,ruby);
    box(g,s*.644,.382,.232,.134,.49,.385,tile);
    for(let j=0;j<2;j++){
     const x=(.286+.377*j)*s;
     box(g,x,.292,.48,.261,.257,.297,stone);
     roof(g,x,.466,.48,.354,.318,.135,slate,stone);
    }
   }
   box(g,0,.541,.019,1.29,.109,.581,tile);
   box(g,0,.678,.022,1.24,.199,.467,darkWood);
   for(let j=-3;j<=3;j++)box(g,j*.186,.683,.264,.05,.226,.034,gold);
   roof(g,0,.817,0,1.493,.699,.168,tile,gold);
   roof(g,0,.98,-.019,1.196,.491,.149,slate,stone);
  }else{
   const sea=m.id==='mazu';
   if(!sea){hill(-.39,-.369,.45,.472);hill(.216,-.392,.394,.58)}
   box(g,0,.373,-.125,1.04,.393,.578,sea?ruby:tile);
   for(const x of [-.356,0,.356])box(g,x,.368,.181,.124,.275,.052,darkWood);
   const tileColor=sea?tile:slate;
   roof(g,0,.645,-.105,1.449,.787,.246,tileColor,sea?gold:stone);
   roof(g,0,.889,-.159,1.096,.595,.244,tileColor,sea?gold:stone);
   for(let j=0;j<4;j++)box(g,0,.16+.034*j,.677-j*.119,.516,.057,.115,stone);
   if(!sea){
    for(let j=-1;j<=1;j++){
     box(g,j*.338,.581,.461,.346,.106,.15,stone);
     roof(g,j*.338,.66-.085*Math.abs(j),.461,.382,.177,.107,tile,slate);
    }
    for(let j=-1.5;j<=1.5;j++)box(g,j*.318,.372,.461,.061,.458,.075,stone);
   }else{
    for(const a of [-1,1]){
     box(g,a*.323,.552,.431,.033,.806,.033,gold);
     box(g,a*.369,.667,.44,.093,.331,.031,ruby);
    }
   }
  }
  if(m.id!=='mulan')for(const s of [-1,1])copse(g,s*.574,.41,.673);
  const marker={mazu:1.96,shaolin:2.02,xinghua:1.96,guanghua:2.38,jiulihu:2.24,mulan:1.63};
  const p=v(x,marker[m.id],z);
  pins.push({id:m.id,name:m.short,p});
  minis.push({base,p,height:marker[m.id]});
 }
 batch(trees);
 for(const {base} of minis){
  // Merge in model space to retain the independently scalable hit targets.
  const pos=base.position.clone();base.position.set(0,0,0);batch(base);base.position.copy(pos);
 }
 let cssFactor=1,scaleNow=1;
 function frame(t,into,selected,elapsed=0,reduced=false,anchor=null){
  const time=reduced?0:elapsed;
  clock.value=time;
  const w=innerWidth,h=innerHeight,portrait=w<=760&&w<h||w/h<=.9;
  const tight=!portrait&&h<=580;
  // Fit all outlying islands inside the usable map area in both views.
  const left=portrait?0:Math.max(w*.35,Math.min(w*.485,Math.max(tight?0:300,w*(tight?.36:.28))+w*.066));
  const cx=portrait?.5:(left+(w-left)*.493)/w;
  const cy=portrait?(h<650?.354:.33):tight?.559:.513;
  const span=Math.min((w-left)*(portrait?.93:.91),h*(portrait?.487:tight?.735:.785)*1104/834);
  const zoom=(span/1104)*27*(.922+.078*t);
  cssFactor=zoom*(1+into*2.7);
  const focusX=selected?selected.site[0]*into:0,focusZ=selected?selected.site[1]*into:0;
  const angle=pitch;
  const mini=(1.49+.41*t)*T.MathUtils.clamp(15/zoom,1,1.13);
  for(const {base,p,height} of minis){
   base.scale.setScalar(mini);
   p.y=.09+(height-.09)*mini;
  }
  scaleNow=mini;
  const ox=focusX-((cx-.5)*(1-into))*w/cssFactor,oz=focusZ-((cy-.5)*(1-into))*h/cssFactor/angle;
  camera.left=-w/cssFactor/2;camera.right=-camera.left;camera.top=h/cssFactor/2;camera.bottom=-camera.top;
  camera.position.set(ox,angle*100,oz+Math.sqrt(1-angle*angle)*100);camera.lookAt(ox,0,oz);
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  // The same 3D point drives both the HTML marker and the portal.
  if(anchor){
   const projected=anchor.point.clone().project(camera);
   const shiftX=(projected.x-(anchor.u*2-1))*w/(2*cssFactor);
   const shiftY=(projected.y-(1-anchor.v*2))*h/(2*cssFactor);
   const right=v(0,0,0).setFromMatrixColumn(camera.matrixWorld,0);
   const up=v(0,0,0).setFromMatrixColumn(camera.matrixWorld,1);
   camera.position.addScaledVector(right,shiftX).addScaledVector(up,shiftY);
   camera.updateMatrixWorld();
  }
  villages.visible=true;trees.visible=true;homeDot.visible=t<.6;
  halo.forEach((m,i)=>{const a=(time*.55+i*.5)%1;m.scale.setScalar(.7+1.27*a);m.material.opacity=(1-a)*.86;m.visible=t<.65;});
  wakes.visible=boats.visible=into<.55;
  if(boats.visible){
   flotilla.forEach(([x,z,r],i)=>{
    const p=.28*time+i*3.47,dx=2.22*Math.cos(p),dz=1.47*Math.sin(p);
    wakePose.position.set(x+dx,-1.668+.045*Math.sin(time*1.86+i),z+dz);
    wakePose.rotation.y=Math.atan2(-1.47*Math.cos(p),-2.22*Math.sin(p));
    wakePose.rotation.z=Math.sin(time*1.8+i)*.064;
    wakePose.scale.setScalar(r);wakePose.updateMatrix();
    fleets[i%2].setMatrixAt(i>>1,wakePose.matrix);
    wakePose.position.y=-1.681;wakePose.rotation.z=0;
    wakePose.scale.set(r*(1+.11*Math.cos(time*3.3+i)),1,r);wakePose.updateMatrix();
    wakes.setMatrixAt(i,wakePose.matrix);
   });
   for(const fleet of fleets)fleet.instanceMatrix.needsUpdate=true;
   wakes.instanceMatrix.needsUpdate=true;
  }
 }
 return {scene,camera,frame,pins,names,get px(){return cssFactor/27},get disk(){return 1.9*cssFactor*scaleNow},get rise(){return Math.sqrt(1-pitch*pitch)*cssFactor}};
}

import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const v=(x,y,z)=>new T.Vector3(x,y,z);
// A hand-drawn paper cloud and detached temple islet, in composition units.
// The six room anchors, not geographic coordinates, also drive the portal zoom.
function paperCut(){
 const points=[[-19,-1],[-16,-6],[-13,-6.8],[-13.7,-10.1],[-10,-14.3],[-4,-14.5],[-2,-12.6],[2,-17.4],[8,-17.5],[11,-13.8],[10.3,-10.1],[14.5,-9.4],[16.2,-6.3],[15.5,-2.4],[12.1,-.5],[13.25,2.6],[12,5],[9,6.4],[7.55,8.5],[7.05,11.15],[4.8,12.4],[1.9,11.8],[-1,10.9],[-3.3,12.7],[-6.2,14.4],[-10.1,14.15],[-12.85,11.9],[-12.76,9.3],[-15.9,8.8],[-18.75,6.3],[-18,3.2],[-15.5,2.3]];
 const cloud=new T.CatmullRomCurve3(points.map(([x,z])=>v(x,0,z)),true);
 const island=(cx,cz,a,b)=>Array.from({length:65},(_,i)=>{
  const t=i*Math.PI/32,r=1+.073*Math.cos(3*t)+.045*Math.sin(5*t);
  return [cx+a*r*Math.cos(t),cz+b*r*Math.sin(t)];
 });
 return [cloud.getPoints(220).map(({x,z})=>[x,z]),island(9.6,10.4,1.71,1.58)];
}
const colors=[0xf9eed2,0xc9d9a1,0x93bd96,0x6da996,0x4c9588,0x32776f,0x1e5b55,0x123f3c];
function ridge(x,z){
 const sx=x*.58-z*.22,sz=z*.58+x*.22;
 return Math.sin(sx*.66+Math.cos(sz*.48))*.21+Math.sin(sz+Math.cos(sx*.7))*.13+Math.sin(.28*sx+sz*.21+4)*.26+Math.sin(sx*1.63+sz*1.12)*.067+Math.cos(sx*3.1-sz*1.3)*.035+Math.cos(sz*4.1-sx*1.33)*.029;
}
function inside(x,z,poly){let ok=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,zi]=poly[i],[xj,zj]=poly[j];if((zi>z)!=(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)ok=!ok;}return ok;}
function texture(){
 const c=document.createElement('canvas'),s=1024;c.width=c.height=s;
 const ctx=c.getContext('2d'),im=ctx.createImageData(s,s),ramp=colors.map(n=>[n>>16,(n>>8)&255,n&255]);
 for(let j=0;j<s;j++)for(let i=0;i<s;i++){
  const x=i/s*54-27,z=j/s*54-27;
  const h=ridge(x,z),g=Math.max(.15,Math.min(6.999,3.8+h*3-.042*(x+z)));
  const base=Math.floor(g),mix=g-base;
  const line=Math.abs((g*5)%1-.5)<.055?11:0;
  let idx=(j*s+i)*4;
  for(let k=0;k<3;k++)im.data[idx++]=ramp[base][k]*(1-mix)+ramp[base+1][k]*mix+line+Math.random()*5;
  im.data[idx]=255;
 }
 ctx.putImageData(im,0,0);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}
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
    float wash=smoothstep(7.,16.,world.x*.89+world.y);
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
 const pins=[],mats=new Map(),halo=[];let homeDot;
 function add(parent,g,c,x,y,z,rot=0){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c,flatShading:true}));
  const m=new T.Mesh(g,mats.get(c));m.position.set(x,y,z);m.rotation.y=rot;parent.add(m);return m;
 }
 const box=(g,x,y,z,w,h,d,c,rot)=>add(g,new T.BoxGeometry(w,h,d),c,x,y,z,rot);
 const cone=(g,x,y,z,r,h,c,n=8,rot=0)=>add(g,new T.ConeGeometry(r,h,n),c,x,y,z,rot);
 const shapeCoords=paperCut();
 const big=shapeCoords.reduce((a,b)=>a.length>b.length?a:b);
 const tex=texture();
 for(const ring of shapeCoords){
  const shape=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)));
  const geom=new T.ShapeGeometry(shape);
  const pos=geom.getAttribute('position'),uv=geom.getAttribute('uv');
  for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)+27)/54,(pos.getY(i)+27)/54);
  geom.rotateX(-Math.PI/2);
  const tile=new T.Mesh(geom,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));
  land.add(tile);
  let y=-.015;
  for(const [h,c] of [[.18,0xedcb89],[.72,0x357c72],[.12,0x91aa89],[.65,0x1a5c5a]]){
   const geo=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false});geo.rotateX(-Math.PI/2);
   add(land,geo,c,0,y-h,0);y-=h;
  }
  const [cx,cz]=ring===big?[0,0]:[9.6,10.4];
  for(const [size,col,opacity] of [[1,0xfde5aa,.9],[1.04,0x72a59b,.5],[1.095,0x72a59b,.33],[1.17,0x72a59b,.22],[1.27,0x72a59b,.12]]){
   const line=new T.BufferGeometry().setFromPoints(ring.map(([x,z])=>v(cx+(x-cx)*size,size===1?.018:-1.6,cz+(z-cz)*size)));
   land.add(new T.Line(line,new T.LineBasicMaterial({color:col,transparent:true,opacity})));
  }
 }
 const citiesPoints=[{name:'莆田',p:[6.2,6.5]}];
 for(let k=0;k<(low?1000:1650);k++){
  const x=rand()*41-20,z=rand()*47-23;
  if(!inside(x,z,big)||citiesPoints.some(({p})=>Math.hypot(x-p[0],z-p[1])<2)||Math.hypot(x-6,z-6)<5.5)continue;
  const h=ridge(x,z);
  if(h>.25&&rand()>.42){
   const height=.55+h*3.6;
   const radius=(.28+height*.36)*1.49+.28;
   if(big.some(([a,b])=>(x-a)**2+(z-b)**2<radius*radius))continue;
   const a=cone(trees,x,height*.475,z,.28+height*.36,height,rand()<.6?0x458673:0x609579,7,rand()*3);
   a.scale.x=1.04+rand()*.45;
   if(height>2)cone(trees,x,height*.85,z,.13*height,height*.31,0xc8d7af,7,a.rotation.y);
  } else {
   const height=.24+rand()*.54;
   if(big.some(([a,b])=>(x-a)**2+(z-b)**2<.44*.44))continue;
   cone(trees,x,height*.45,z,height*.31,height,rand()<.35?0x145f54:0x327a5d,6);
  }
 }
 for(const {name,p:[x,z]} of citiesPoints){
  const pt=name==='莆田';
  pins.push({name,pt,p:v(x,pt?.25:.15,z)});
  if(pt){
   homeDot=add(land,new T.CylinderGeometry(.42,.42,.18,32),0xaf321d,x,.15,z);
   for(let j=0;j<2;j++){const circ=new T.Mesh(new T.RingGeometry(.93,1.04,48),new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,transparent:true}));circ.rotation.x=-Math.PI/2;circ.position.set(x,.26,z);halo.push(circ);land.add(circ)}
  }
 }
 const clock=tide(scene);
 // Sail in the open strait. Short forked wakes trail the actual heading.
 const flotilla=[[15.5,10.6,1.04],[7.2,17,.83],[19.3,4.2,.82],[11.7,21.5,.70],[23.6,9.3,.77],[17.7,15.8,.99],[.42,22,.86]];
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
 for(let i=0;i<flotilla.length;i++){
  const g=new T.Group();
  add(g,new T.CylinderGeometry(.82,.5,.48,6),0x6c4a34,0,.24,0).scale.z=.48;
  box(g,0,1.15,0,.065,1.9,.065,0x8e6945);
  cone(g,-.34,1.14,0,.35,1.6,0xffefcf,5).scale.z=.44;
  cone(g,.24,1,0,.23,1.2,i%2?0xa94a26:0xfff7dc,5).scale.z=.4;
  g.scale.setScalar(flotilla[i][2]);boats.add(g);
 }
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
  pins.push({id:m.id,name:m.short,p:v(x,marker[m.id],z)});
 }
 // A stream walks through the mountain layers toward the weir.
 const ink=new T.CatmullRomCurve3([[-12,-8],[-8,-5],[-9,-1],[-6,2.5],[-3,2.9],[-1,5.85],[2.2,6.12],[2.48,8.82],[5.55,10.1],[6.93,11.28]].map(([x,z])=>v(x,.04,z)));
 const ribbon=[];
 // Stop each bank at its own cut edge, not over the sea.
 const endAt=side=>{
  let a=.90,b=1;
  for(let n=0;n<12;n++){
   const t=(a+b)/2,c=ink.getPoint(t),d=ink.getTangent(t),w=.12+.15*t;
   if(inside(c.x-side*d.z*w,c.z+side*d.x*w,big))a=t;else b=t;
  }
  return a;
 };
 const left=endAt(-1),right=endAt(1);
 for(let i=0;i<126;i++){
  const edge=(t,side)=>{
   t=Math.min(t,side<0?left:right);
   const c=ink.getPoint(t),d=ink.getTangent(t),w=.12+.15*t;
   return [c.x-side*d.z*w,.042,c.z+side*d.x*w];
  };
  const a=i/126,b=(i+1)/126;
  ribbon.push(...edge(a,-1),...edge(a,1),...edge(b,-1),...edge(b,-1),...edge(a,1),...edge(b,1));
 }
 const stream=new T.BufferGeometry();stream.setAttribute('position',new T.Float32BufferAttribute(ribbon,3));
 land.add(new T.Mesh(stream,new T.MeshBasicMaterial({color:0x94d4cf,side:T.DoubleSide})));
 batch(trees);batch(villages);
 let cssFactor=1;
 function frame(t,into,selected,elapsed=0,reduced=false,anchor=null){
  const time=reduced?0:elapsed;
  clock.value=elapsed*(reduced?.18:1);
  const w=innerWidth,h=innerHeight,portrait=w<=760&&w<h||w/h<=.9;
  const scale=Math.min(w*(portrait?.8:.51)/44,h*(portrait?.5:.79)/41);
  const zoomScale=Math.min(w*(portrait?.79:.48)/12.1,h*(portrait?.43:.7)/9.65);
  const zoom=scale+(zoomScale-scale)*t;
  cssFactor=zoom*(1+into*2.7);
  let focusX=t*6.2,focusZ=t*6.5;
  if(selected){focusX+=(selected.site[0]-focusX)*into;focusZ+=(selected.site[1]-focusZ)*into;}
  const narrow=!portrait&&h<540;
  const cx=portrait?.5:(w<875&&h>580?.694:.648),cy=portrait?(h<650?.374:.333):.493+(narrow?.084*t:0);
  const angle=.84+t*.035;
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
  villages.visible=true;trees.visible=t<.63;homeDot.visible=t<.6;
  halo.forEach((m,i)=>{const a=(time*.55+i*.5)%1;m.scale.setScalar(.7+1.27*a);m.material.opacity=(1-a)*.86;m.visible=t<.65;});
  wakes.visible=boats.visible=t<.97;
  if(boats.visible){
   boats.children.forEach((g,i)=>{
    const [x,z,r]=flotilla[i],p=.28*time+i*3.47,dx=2.22*Math.cos(p),dz=1.47*Math.sin(p);
    g.position.set(x+dx,-1.668+.045*Math.sin(time*1.86+i),z+dz);
    g.rotation.y=Math.atan2(-1.47*Math.cos(p),-2.22*Math.sin(p));g.rotation.z=Math.sin(time*1.8+i)*.064;
    wakePose.position.set(x+dx,-1.681,z+dz);wakePose.rotation.y=g.rotation.y;
    wakePose.scale.set(r*(1+.11*Math.cos(time*3.3+i)),1,r);wakePose.updateMatrix();
    wakes.setMatrixAt(i,wakePose.matrix);
   });
   wakes.instanceMatrix.needsUpdate=true;
  }
 }
 return {scene,camera,frame,pins};
}

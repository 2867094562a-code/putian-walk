// Portrait regression, local metres, +Y up and +Z facing the visitor.
// Check the closed rings before assembly and the displayed attributes after
// merging. Exercise both resolutions, including the smaller side figures.
import assert from 'node:assert/strict';
import * as T from 'three';
import {carvePortrait,closePortrait,portraitCurves} from '../src/scenes/mazuStonePortrait.js';
import {height,breadth,depth,locate} from '../src/scenes/mazuStoneFrame.js';
import {hillStone} from '../src/scenes/mazuHillStone.js';
import {hallPortraits} from '../src/scenes/mazuHallFigures.js';
import {pigmentUV} from '../src/scenes/mazuPigment.js';

function topology(points,index){
 const arcs=new Map();
 let volume=0;
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3();
 function add(i,j){
  const key=i*points.length+j;
  assert(!arcs.has(key),'repeated directed edge');
  arcs.set(key,j*points.length+i);
 }
 for(let k=0;k<index.length;k+=3){
  const i=index[k],j=index[k+1],l=index[k+2];
  add(i,j);add(j,l);add(l,i);
  a.fromArray(points[i]);b.fromArray(points[j]);c.fromArray(points[l]);
  n.crossVectors(b.sub(a),c.sub(a));
  assert(n.lengthSq()>1e-23,'degenerate face');
  volume+=a.dot(n)/6;
 }
 // The profile lies between an ellipsoid and a vertical cylinder with
 // the same height, depth and width. Volume is before the hall transform.
 const cylinder=Math.PI*.78*.8*2.095;
 assert(volume>cylinder*2/3&&volume<cylinder*.83,'invalid head volume '+volume);
 assert.equal(points.length-arcs.size/2+index.length/3,2);
 for(const other of arcs.values())assert(arcs.has(other),'unsealed ring');
}
function profile(low,paint,main=true){
 carvePortrait((n,m,at,c,wrap,closed)=>{
  assert(wrap&&closed);
  const points=[],index=[],meridian=[];
  for(let j=0;j<=m;j++){
   const row=[];
   for(let i=0;i<n;i++){
    const point=at(i/n,j/m);
    const [x,y,z,gain]=point;
    assert(point.every(Number.isFinite)&&gain>0&&gain<2);
    const k=j*n+i,next=j*n+(i+1)%n;
    if(j>0)assert(y>points[k-n][1],'folded surface');
    if(i>n/2){
     const [X,Y,Z]=row[n-i];
     assert(Math.abs(x+X)+Math.abs(y-Y)+Math.abs(z-Z)<1e-7,'asymmetric section');
    }
    points.push(point.map(Math.fround));row.push(point);
    if(j<m)index.push(k,next,next+n,k,next+n,k+n);
   }
   meridian.push({y:row[0][1],z:row[0][2],r:Math.max(...row.map(p=>p[0]))});
  }
  closePortrait(index,0,n,m);
  topology(points,index);
  const atY=h=>meridian.reduce((a,b)=>Math.abs(a.y-h)<Math.abs(b.y-h)?a:b);
  const peak=meridian.reduce((a,b)=>b.r>a.r?b:a);
  assert(peak.y>11.05&&peak.y<11.34&&peak.r>.765&&peak.r<.8);
  assert(atY(10.38).r/peak.r<.565);
  assert(atY(10.71).r/peak.r>.795&&atY(10.71).r/peak.r<.88);
  assert(atY(10.94).r>atY(10.71).r);
  assert(atY(10.995).z>atY(10.755).z+.051,'nose recessed');
  assert(atY(10.26).z>.45&&atY(11.91).r>.56,'neck or crown not seated');
 },low,0,paint,main);
}

function inspect(mesh,paint){
 const {position,normal,color,uv}=mesh.geometry.attributes;
 for(const a of [position,normal,color,uv]){
  assert.equal(a.count,position.count);
  assert(a.array.every(Number.isFinite));
 }
 assert.equal(mesh.material.map.generateMipmaps,true);
 assert(mesh.material.map.image.data.length>0);
 if(paint){
  const {width:w,height:h,data}=mesh.material.map.image;
  const value=(p,y)=>{
   const [u,v]=pigmentUV(p,y);
   return data[(Math.min(h-1,Math.floor(v*h))*w+Math.min(w-1,Math.floor(u*w)))*4+1];
  };
  const {brow,upper}=portraitCurves(.332,true);
  assert(value(.332,brow)<155&&value(.332,upper)<125);
  assert(value(.332,-.16)===255&&value(null,null)===255,'pigment on cheek or hand');
  assert(value(0,-.42)<142&&value(.231,-.42)===255,'wrong lip width');
  assert(uv.array.every(q=>q>=0&&q<=1));
 }
 mesh.material.map.dispose();mesh.material.dispose();mesh.geometry.dispose();
}
// Record the finished, rescaled landmarks. The indoor portrait remains
// in the hall coordinate system and never passes through this transform.
const noop=()=>{};
for(let y=.01;y<14.35;y+=.01){
 assert(height(y)>height(y-.01)&&breadth(y)>0&&depth(y)>0);
}
const chin=height(10.221),hand=height(7.63),brow=height(11.48);
assert(chin>11.53&&chin<11.65&&hand>9.4&&hand<9.56&&brow>12.4&&brow<12.6);
const [width,mid]=locate(.78,11.239,0);
assert(mid>12.32&&mid<12.36&&2*width>1.05&&2*width<1.115);
function summitDistances(mesh,low){
 const geo=mesh.geometry;
 mesh.updateMatrixWorld(true);geo.computeBoundingBox();
 const bounds=geo.boundingBox;
 assert(Math.abs(bounds.min.y)<.001&&Math.abs(bounds.max.y-14.3485)<.001);
 assert(bounds.max.x<4.1&&bounds.min.x> -4.1);
 const camera=new T.PerspectiveCamera(54,1,.1,330);
 function sample(distance,zoom=1){
  camera.position.set(-38,18.8,-55.8+distance);
  camera.zoom=zoom;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  mesh.onBeforeRender(null,null,camera);
  return {...geo.drawRange};
 }
 const near=sample(6),whole=sample(19),far=sample(75);
 assert.deepEqual(near,whole);
 assert.deepEqual(near,sample(75,4),'photo zoom restores the face');
 assert.deepEqual(far,sample(90));
 assert.equal(far.start,near.count);
 assert.equal(far.start+far.count,geo.index.count);
 assert(far.count<near.count*.32&&far.count>0);
 assert(geo.index.array.every(v=>v>=0&&v<geo.getAttribute('position').count));
 assert.deepEqual(near,sample(2.3),'return to inspection');
 console.log(low?'economy':'fine','summit triangles',near.count/3,'near,',far.count/3,'distant');
}
for(const low of [true,false]){
 profile(low,false);profile(low,true);profile(low,true,false);
 const group=new T.Group();
 hillStone({group,block:noop,rod:noop},low,{T,x:-38,y:11.6,z:-55.8});
 const hall=hallPortraits({THREE:T,low,group,toWorld:(...v)=>v});
 hall.figure(1,true);hall.figure(.8,false);hall.finish();
 assert.equal(group.children.length,2);
 summitDistances(group.children[0],low);
 inspect(group.children[0],false);inspect(group.children[1],true);
 console.log('Mazu portraits passed',low?'economy':'fine');
}

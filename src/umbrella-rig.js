import {design,inkMap} from './scenes/xinghuaUmbrellaArt.js';
// Pivots, fixed-length stretchers and a sewn paper mesh share the opening geometry.
export function createUmbrella(T,low=false){
 const group=new T.Group(), count=low?12:18, subdivisions=6, slices=6;
 const wood=new T.MeshStandardMaterial({color:0x795139,roughness:.8});
 const brass=new T.MeshStandardMaterial({color:0xcd9b55,roughness:.62});
 const stem=(r,l,y,m)=>{const a=new T.Mesh(new T.CylinderGeometry(r,r,l,12),m);a.position.y=y;group.add(a);return a;};
 stem(.022,1.03,-.42,wood);stem(.036,.175,-.855,wood);stem(.031,.094,.045,wood);
 const collar=stem(.044,.064,0,wood),rim=stem(.045,.011,0,brass);
 const runner=new T.Vector3(),rod=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,5),new T.MeshStandardMaterial({color:0xdfa676,roughness:.81}),count*3);
 rod.frustumCulled=false;group.add(rod);
 const geo=new T.BufferGeometry(),data=new Float32Array(count*(subdivisions+1)*(slices+1)*3),cols=new Float32Array(data.length),idx=[];
 const uv=new Float32Array(data.length/3*2);let ink;const c=new T.Color();let at=0;
 for(let n=0;n<count;n++)for(let u=0;u<=subdivisions;u++)for(let j=0;j<=slices;j++,at++){
  const f=j/slices,az=(n+u/subdivisions)*Math.PI*2/count;uv[at*2]=.5+.5*f*Math.cos(az);uv[at*2+1]=.5-.5*f*Math.sin(az);c.set(j===slices?0x853b2a:j===slices-1?0xba9258:n%4===0?0xbc7656:0xd49667);c.multiplyScalar(.99+.052*Math.cos(at*2.1));c.toArray(cols,at*3);
  if(u<subdivisions&&j<slices){const b=at+slices+1;idx.push(at,b,at+1,b,b+1,at+1);}
 }
 geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setAttribute('position',new T.BufferAttribute(data,3));geo.setAttribute('color',new T.BufferAttribute(cols,3));geo.setIndex(idx);
 const paper=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.83,side:T.DoubleSide}));paper.frustumCulled=false;group.add(paper);
 const up=new T.Vector3(0,1,0),u=new T.Vector3(),v=new T.Vector3(),mid=new T.Object3D();
 let level=-1,sleeve=-1,spread=0;
 function bar(i,a,b,r){
  u.fromArray(a);v.fromArray(b).sub(u);const length=v.length();
  mid.position.copy(u).addScaledVector(v,.5);mid.quaternion.setFromUnitVectors(up,v.normalize());mid.scale.set(r,length,r);mid.updateMatrix();rod.setMatrixAt(i,mid.matrix);
 }
 function set(raw){
  if(ink!==design){
   ink=design;paper.material.map?.dispose();
   paper.material.map=ink.length?inkMap(T):null;paper.material.needsUpdate=true;
  }
  const x=T.MathUtils.clamp(raw,0,1);if(!Number.isFinite(x)||Math.abs(x-level)<.00014)return;
  level=x;const theta=.135+1.195*x;
  const rib=t=>[.616*t*Math.sin(theta)*(1-.024*t),-.616*t*Math.cos(theta)-.100*t*t*x];
  const pt=(theta,t)=>{const [r,y]=rib(t);return [r*Math.cos(theta),y,r*Math.sin(theta)];};
  const [r,y]=rib(.57);sleeve=y-Math.sqrt(Math.max(.00001,.37**2-r*r));
  collar.position.y=sleeve;rim.position.y=sleeve+.029;runner.set(0,sleeve,0);spread=rib(1)[0];
  for(let i=0;i<count;i++){
   const a=i/count*Math.PI*2,p=pt(a,.57),z=pt(a,1);
   bar(i*3,[0,0,0],p,.010);bar(i*3+1,p,z,.007);bar(i*3+2,[0,sleeve,0],p,.008);
  }
  rod.instanceMatrix.needsUpdate=true;
  let k=0;
  for(let i=0;i<count;i++)for(let j=0;j<=subdivisions;j++)for(let l=0;l<=slices;l++){
   const t=l/slices,a=(i+j/subdivisions)*Math.PI*2/count,[rr,ry]=rib(t);
   const fold=Math.sin(Math.PI*j/subdivisions)*Math.sin(t*Math.PI*.83),R=rr+.048*(1-x)*fold;
   data[k++]=R*Math.cos(a);data[k++]=ry-.03*fold*(1.6-x*.62);data[k++]=R*Math.sin(a);
  }
  geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();
 }
 set(.08);return {group,runner,set,snapshot:()=>({level,sleeve,spread})};
}

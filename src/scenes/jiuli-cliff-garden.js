// Vegetation stays on the actual tessellated cliff. Each seed point comes
// from one triangle of its LOD, including the oblique rib between the drops.
// Independent random state preserves the banks, route and historic exhibits.
export function cliffGarden(T,parent,cliff,low){
 let seed=943817;
 const rnd=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
 const A=new T.Vector3(),B=A.clone(),C=A.clone(),N=A.clone(),P=A.clone();
 const points=cliff.geometry.getAttribute('position');
 const crowns=[],leaves=[],colors=[],cursor=new T.Object3D();
 const moss=[0x52763a,0x799336,0x316845,0x638b38,0x718f44,0x416f37];
 const shade=new T.Color();
 const triangle=(a,b,c,tint)=>{
   leaves.push(...a,...b,...c);
   for(let i=0;i<3;i++)colors.push(tint.r,tint.g,tint.b);
 };
 function tuft(x,y,z,r,color){
   crowns.push([x,y,z,r*(.73+.47*rnd()),r*(.53+.49*rnd()),r*(.65+.32*rnd()),color]);
   if(low||rnd()<.35)return;
   const stems=4+Math.floor(4*rnd());
   for(let j=0;j<stems;j++){
    const a=j*2.399+rnd(),sx=Math.cos(a),sz=Math.sin(a);
    const reach=(.79+.76*rnd())*r;
    const slope=rnd()-.49;
    const base=[x+.22*r*sx,y+.29*r,z+.22*r*sz];
    const mid=[x+reach*.71*sx,y+r*(.61+slope),z+reach*.71*sz];
    const tip=[x+reach*sx,y+r*(.25+slope),z+reach*sz];
    const side=[r*.158*sz,-.113*r,-r*.158*sx];
    const l=mid.map((v,k)=>v+side[k]),h=mid.map((v,k)=>v-side[k]);
    shade.setHex(color).multiplyScalar(1.4+.72*rnd());
    triangle(base,l,mid,shade);triangle(l,tip,mid,shade);
    shade.multiplyScalar(.73);
    triangle(base,mid,h,shade);triangle(mid,tip,h,shade);
   }
 }
 for(let i=0;i<points.count;i+=3){
   A.fromBufferAttribute(points,i);B.fromBufferAttribute(points,i+1);C.fromBufferAttribute(points,i+2);
   N.crossVectors(B.sub(A),C.sub(A));
   const area=N.length()*.5;if(area<.01)continue;
   N.normalize();if(N.z<0)N.negate();
   const picks=Math.min(8,Math.floor(area*(low?.52:1.6)+rnd()));
   for(let j=0;j<picks;j++){
     const u=Math.sqrt(rnd()),v=rnd();
     P.copy(A).addScaledVector(B,u*(1-v)).addScaledVector(C,u*v);
     const {x,y,z}=P;
     if(y<-.63||x< -24||x>20.45)continue;
     if(x> -5.62&&x<-.79||x>6.25&&x<10.26)continue;
     const rib=x>-.79&&x<6.25;
     const zone=.44*Math.sin(1.63*x+.28*y)+.29*Math.sin(z*1.21+.88*y)
       +.24*Math.cos(x*.74-y*.52)+.18*Math.sin(2.86*x+y*.61);
     const slope=Math.max(-.22,Math.min(.43,N.y));
     const probability=(rib?.62:.11)+.36*zone+slope*.67+Math.max(0,y-19)*.046;
     if(rnd()>probability)continue;
     const c=moss[Math.floor(rnd()*moss.length)];
     const r=(.26+rnd()**2*.75)*(low?1.26:1)*(rib?1.18:.91);
     const X=x+N.x*r*.18,Y=y+N.y*r*.16,Z=z+N.z*r*.14;
     tuft(X,Y,Z,r,c);
     if(rnd()<(rib?.68:.43)){
       const angle=rnd()*Math.PI*2;
       tuft(X+.59*r*Math.cos(angle),Y+.47*r,Z+.52*r*Math.sin(angle),r*.68,moss[Math.floor(rnd()*moss.length)]);
     }
     // Pendulous leaves grow down from ledges, with a fixed common root.
     if(r>.62&&rnd()<.22){
       const n=3+Math.floor(7*rnd()),d=.29*r;
       for(let j=0;j<n;j++){
         const t=j/n;
         crowns.push([X+.098*Math.sin(j*1.62),Y-j*d*.79,Z+r*.62,d*(1-t*.61),d*.74,d*.69,c]);
       }
     }
   }
 }
 const g=new T.IcosahedronGeometry(1,0),m=new T.MeshLambertMaterial({flatShading:true});
 const clumps=new T.InstancedMesh(g,m,crowns.length);
 clumps.name='双瀑山脊 · 岩缝灌木与垂蔓';
 for(const [i,[x,y,z,w,h,d,color]] of crowns.entries()){
   cursor.position.set(x,y,z);cursor.scale.set(w,h,d);cursor.rotation.set(rnd()*.39,rnd()*6.28,rnd()*.75-.375);
   cursor.updateMatrix();clumps.setMatrixAt(i,cursor.matrix);
   clumps.setColorAt(i,shade.setHex(color).multiplyScalar(.74+.52*rnd()));
 }
 clumps.computeBoundingSphere();parent.add(clumps);
 if(leaves.length){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(leaves,3));
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   g.computeVertexNormals();
   const shoots=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
   shoots.name='双瀑山脊 · 新叶';parent.add(shoots);
 }
}

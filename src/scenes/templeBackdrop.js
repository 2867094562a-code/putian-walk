// A wooded foothill and a more distant ridge with a shared saddle. The
// southern toe stays beyond the bus route, the rear behind both shrines.
export function templeBackdrop(T,group,low,random,stone,palette,southRoadEdge){
 const rise=southRoadEdge>60?1.11:.84;
 // Both detail levels use the same 44 ridge samples and the same five values
 // per sample as the original perimeter. Courtyard trees keep their positions.
 const knots=Array.from({length:44},()=>[random(),random(),random(),random(),random()]);
 const read=(u,layer)=>{
  const n=22*(u-Math.floor(u)),i=Math.floor(n),t=n-i,w=t*t*(3-2*t);
  const a=knots[i+22*layer],b=knots[(i+1)%22+22*layer];
  return a.map((v,k)=>v+(b[k]-v)*w);
 };
 const pos=[],rgb=[],faces=[],n=low?88:154;
 const colors=palette.map(v=>new T.Color(v)),tree=new T.Color(0x345a42);
 const sky=new T.Color(0x98adab),rock=new T.Color(0x758474);
 const profile=[[-.8,-1],[3,.04],[9,.21],[14,.41],[19,.60],[24,.83],[31,1],[39,.68],[46,.53],
   [54,.64],[62,.74],[69,.93],[77,1],[83,.94],[92,.82],[111,.52],[128,-1]];
 const count=profile.length;
 for(let i=0;i<n;i++){
  const u=i/n,a=u*2*Math.PI,dx=Math.sin(a),dz=Math.cos(a);
  const [radius,size,c,d,hue]=read(u,0),[far,peak,e,f,cap]=read(u+.057,1);
  const side=dz>0?66:46,axial=dz>0?southRoadEdge+7:77;
  const toe=Math.pow((dx/side)**8+(dz/axial)**8,-.125);
  const nearHeight=(10+12*size+3*Math.cos(a*4+1.28*d)+3.47*Math.sin(a*7))*rise;
  const farHeight=(22+17*peak+6*Math.cos(a*3+e*1.54)+3.22*Math.sin(a*9))*rise;
  for(let j=0;j<count;j++){
   const [run,scale]=profile[j],layer=T.MathUtils.smoothstep(j,7,11);
   const slide=Math.min(1,run/14)*((1-layer)*(radius*8-3)+layer*(far*11-3));
   const r=toe+run+slide,x=dx*r,z=dz*r;
   const variation=1.08*Math.sin(.32*x+.17*z+c)+.64*Math.cos(.52*z-.156*x+1.18*f)+1.4*Math.sin(a*13.0+run*.12);
   const y=scale<0?-1.12:Math.max(-.56,scale*((1-layer)*nearHeight+layer*farHeight+variation*1.25)-.53);
   const tone=colors[Math.min(palette.length-1,Math.floor(((1-layer)*hue+layer*cap)*palette.length))].clone();
   tone.lerp(tree,.46*(1-layer)).lerp(rock,.16+.11*Math.sin(r*.4)).lerp(sky,.36*layer);
   tone.multiplyScalar(.88+.09*Math.sin(2.76*d+j*.43)+.057*variation);
   pos.push(x,y,z);rgb.push(tone.r,tone.g,tone.b);
   if(j){
    const A=i*count+j-1,B=((i+1)%n)*count+j-1;
    faces.push(A,A+1,B,B,A+1,B+1);
   }
   // Grove crowns intersect the exact vertices of the lower slopes.
   if(j>=2&&j<=6&&variation>.68+.35*Math.cos(a*7+j)&&((i*3+j)%4!==2)){
    const w=(1.79+1.08*d)*(low?1.31:1);
    stone(x,y+.38,z,w*1.34,w,w*1.15,tree.clone().lerp(tone,.49+.23*c),a+j);
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 geo.setIndex(faces);geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 mesh.name='寺院背山 · 山坳与远脊';group.add(mesh);
}

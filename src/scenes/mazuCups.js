// A lacquered half-round section along a crescent spine. Local +Y is convex.
function crescent(T,low){
 const geom=new T.BufferGeometry(),p=[],c=[],n=low?18:40,m=low?7:13;
 const wood=new T.Color(0xffbf70),red=new T.Color(0xba2617);
 function v(i,j){
  const a=i/n*2-1,phi=j/m*Math.PI,r=.062*Math.sqrt(1-a*a);
  return [.134*a,r*Math.sin(phi),.092*a*a+r*Math.cos(phi)-.046];
 }
 function face(a,b,d,col){p.push(...a,...d,...b);for(let i=0;i<3;i++)c.push(col.r,col.g,col.b)}
 for(let i=0;i<n;i++)for(let j=0;j<=m;j++){
  const k=(j+1)%(m+1),col=j===m?wood:red;
  if(i)face(v(i,j),v(i,k),v(i+1,j),col);
  if(i<n-1)face(v(i,k),v(i+1,k),v(i+1,j),col);
 }
 geom.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geom.setAttribute('color',new T.Float32BufferAttribute(c,3));geom.computeVertexNormals();return geom;
}
export function mazuCups(T,base,low){
 const x=-2.1,z=-15.58,y=3.89,{group,block,box}=base;
 box(x,y-.044,z,1,.084,.68,0x622f20);
 box(x,y-.099,z,.968,.026,.647,0xcc8a45);
 box(x,y-.143,z,.949,.062,.628,0x722d1d);
 for(const a of [-1,1])for(const b of [-1,1])box(x+a*.413,3.358,z+b*.25,.085,.716,.085,0x652a19);
 block(x,z,1,.68,.89,3);
 const shape=crescent(T,low),material=new T.MeshStandardMaterial({vertexColors:true,roughness:.41});
 const pair=[-1,1].map((s,i)=>{
  const mesh=new T.Mesh(shape,material);mesh.name='杯茭'+(i+1);mesh.rotation.order='YXZ';group.add(mesh);
  return {mesh,s,flat:i===0,yaw:s*.43};
 });
 let state='ready',t=0,result='';
 function pose(a,h,angle,yaw,spread){
  const {mesh,s}=a;mesh.rotation.set(angle,yaw,0,'YXZ');
  const pos=shape.attributes.position;
  let bottom=0;
  for(let j=0;j<pos.count;j++)bottom=Math.min(bottom,pos.getY(j)*Math.cos(angle)-pos.getZ(j)*Math.sin(angle));
  mesh.position.set(x+s*spread,y+h-bottom,z);
 }
 const rest=a=>pose(a,0,a.flat?Math.PI:0,a.yaw,.211);
 pair.forEach(rest);
 const action={title:'掷杯茭',position:[x,4.65,z+.38],target:[x,y+.045,z],radius:1.72,
  hint:'天后殿内，妈祖像前左侧的小木案上放着一对杯茭。',
  label:()=>({ready:'捧起杯茭',held:'掷杯茭',flying:'杯茭落定中',done:'再捧起杯茭'})[state],
  activate(){
   if(state==='flying')return '等杯茭落定';
   if(state!=='held'){state='held';t=0;return '双手捧杯，面向妈祖像，再掷下杯茭。'}
   for(const a of pair){
    a.start=a.flat?Math.PI:0;a.flat=Math.random()<.5;
    a.end=a.s*4*Math.PI+(a.flat?Math.PI:0);a.yaw=(Math.random()-.5)*2.6;
   }
   state='flying';t=0;return '看两片杯茭落下时哪面朝上。';
  }
 };
 function update(dt,camera,mode,feedback){
  if(state==='ready'||state==='done')return;
  const near=(!camera||Math.hypot(camera.x-x,camera.z-z)<3)&&(!mode||mode==='walk');
  if(!near&&state==='held'){pair.forEach(rest);state='ready';feedback?.refreshAction?.();return}
  const before=t;t+=dt;
  if(state==='held'){
   const u=Math.sin(Math.min(1,t/.32)*Math.PI/2);
   for(const a of pair)pose(a,u*.255,a.flat?Math.PI:0,a.yaw*(1-u)+u*a.s*.8,.211-.05*u);
   return;
  }
  for(const a of pair){
   const hit=a.s===-1?.62:.70,u=Math.min(1,t/hit),v=Math.min(1,Math.max(0,(t-hit)/.24));
   const hop=Math.sin(v*Math.PI);
   pose(a,(1-u)*(.255+1.33*u)+.059*hop,a.start+(a.end-a.start)*u+.22*hop,a.s*.8*(1-u)+a.yaw*u,.161+.05*u);
   if(before<hit&&t>=hit&&near)feedback?.audio?.('woodtap');
  }
  if(t>=.94){
   pair.forEach(rest);state='done';
   const n=pair.filter(a=>a.flat).length;
   result=['阴杯 · 两面凸起朝上','圣杯 · 一平一凸朝上','阳杯 · 两个平面朝上'][n];
   if(near)feedback?.notice?.(result);
   feedback?.refreshAction?.();
  }
 }
 return {action,update};
}

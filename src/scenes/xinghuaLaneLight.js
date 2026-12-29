// VJshi 35949720 and 40839742. Fixed architecture gets warm eave strips,
// stone grazers and local pools. Do not bake a festival canopy across the lane.
// One colour batch instead of per-shop point lights on small devices.
export function laneLight(T,group,low){
 const points=[],rgb=[],color=new T.Color();
 const plane=(a,b,c,d,ink,scale=1)=>{
  color.setHex(ink);
  const ps=[a,b,c,d];
  for(const i of [0,1,2,0,2,3]){
   const k=typeof scale==='number'?scale:scale[i];
   points.push(...ps[i]);rgb.push(k*color.r,k*color.g,k*color.b);
  }
 };
 function gradient(p,h,v,ink,falloff){
   for(let i=0;i<h;i++)for(let j=0;j<v;j++){
    const a=i/h,b=(i+1)/h,c=j/v,d=(j+1)/v;
    plane(p(a,c),p(b,c),p(b,d),p(a,d),ink,[falloff(a,c),falloff(b,c),falloff(b,d),falloff(a,d)]);
   }
 }
 function pool(x,z,y,width,length,power,ink=0xffb056){
   gradient((u,v)=>[x+(u-.5)*width,y,z+(v-.5)*length],low?4:8,low?4:8,ink,
     (u,v)=>power*Math.max(0,1-(2*u-1)**2-(2*v-1)**2)**2);
 }
 function post(x,z,s,w,h){
  gradient((u,v)=>[x+(u-.5)*w,.92+(h-1.016)*v,z+.004*s],4,7,0xffce80,
     (u,v)=>Math.max(0,1-(2*u-1)**2*.79)*(.12+.58*v**3+.36*(1-v)**6));
  pool(x,z+s*.4,.023,1.38,1.66,.145);
 }
 function lintel(x,z,s,w,h,t){
  gradient((u,v)=>[x+(u-.5)*w,h+(t-h)*v,z+.003*s],low?6:16,8,0xffbd61,
    (u,v)=>(.15+.63*Math.exp(-Math.abs(v-.264)*8)+.12*Math.exp(-Math.abs(v-.615)*7))*(.44+.49*Math.sin(2.91*u+.23)**2));
  pool(x,z+s*.3,.022,w*1.51,3.44,.144);
 }
 function shop(to,j,W,H,f){
  const p=(u,v,d)=>{const [x,z]=to(u,f+d);return [x,v,z]};
  const warm=j%4===1?0xffdf9a:j%4===2?0xfeb66b:0xffad42;
  const gain=[.78,.46,.71,.53,.81,.72][j%6];
  const bar=(l,r,h,d,w,s=1)=>{
    plane(p(l,h,d),p(r,h,d),p(r,h+w,d),p(l,h+w,d),warm,s*1.13);
    for(const side of [-1,1]){
     const y=h+(side===1?w:0);
     plane(p(l,y,d),p(r,y,d),p(r,y+.15*side,d),p(l,y+.15*side,d),warm,[s*.246,s*.246,0,0]);
    }
  };
  bar(-W*.492,W*.492,3.184,.377,.031,gain);
  // Continuous line hangs below the tile, with a little lift towards both ends.
  for(let i=0;i<8;i++){
    const a=i/8-.5,b=a+.125;
    const y=t=>H+.054+.086*(2*t)**4;
    plane(p(a*W,y(a),.574),p(b*W,y(b),.574),p(b*W,y(b)+.044,.574),p(a*W,y(a)+.044,.574),warm,gain*1.386);
  }
  for(const s of [-1,1]){
   const u=s*.306*W;
   // Confine the amber squares to the actual closed lattice on each side.
   if(j%3!==2)for(let a=-2;a<=2;a++)for(let b=-1;b<=1;b++){
    const v=1.652+.524*b,l=u+a*.301-.116,r=l+.234;
    const strength=(.225+.13*Math.cos(j*.874+b*.21+s)+.03*a)*gain;
    plane(p(l,v-.181,.108),p(r,v-.181,.108),p(r,v+.181,.108),p(l,v+.181,.108),warm,strength);
   }
   const v=W*.294*s;
   if(j%4!==0&&H>4.69){
    const top=3.39+(H-3.78)*.5;
    const hh=(H-3.78)*.353;
    for(let a=0;a<6;a++){
      const x=v+W*.0269*(a-3);
      plane(p(x,top-hh,.187),p(x+.021*W,top-hh,.187),p(x+.021*W,top+hh,.187),p(x,top+hh,.187),warm,gain*(.164+.091*Math.sin(s+j)));
    }
   }
   // A narrow strip and its diffuse reflection at the granite sill.
   bar(s*W*.489,s*W*.233,.156,.073,.039,1.02*gain);
   gradient((a,b)=>p(s*(.186+.31*a)*W,.021,.084+b*2.89),low?4:6,6,warm,
     (a,b)=>gain*.432*(1-(2*a-1)**2)*(1-b)**3);
   gradient((a,b)=>p(s*(.31+.18*a)*W,.071+2.496*b,.2),4,4,warm,
     (a,b)=>gain*(1-(2*a-1)**2)*(.211*(1-b)**4+.085*b**4));
  }
  const [x,z]=to(0,f+.374);
  pool(x,z,.021,5.49,5.41,.292*gain,warm);
 }
 function sideWall(s){
   const p=(z,y,u)=>[s*(4.5+u),y,z];
   for(const h of [3.265,.167]){
    const u=h>1?.073:.157;
    for(const side of [-1,1]){
     const q=h+(side>0?.044:0);
     plane(p(-5.882,q,u),p(5.882,q,u),p(5.882,q+side*.128,u),p(-5.882,q+side*.128,u),0xffb450,[.124,.124,0,0]);
    }
    plane(p(-5.882,h,u),p(5.882,h,u),p(5.882,h+.043,u),p(-5.882,h+.043,u),0xffcc83,.915);
   }
   gradient((a,b)=>p(11.72*(a-.5),.019,.155+2.23*b),6,5,0xffaf4f,
     (a,b)=>.249*(1-b)**3*Math.min(1,a*6,6-a*6));
 }
 function finish(){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,side:T.DoubleSide,
    blending:T.AdditiveBlending,forceSinglePass:true,depthWrite:false}));
  mesh.name='县巷 · 檐灯、柱灯与石板反光';
  mesh.visible=false;group.add(mesh);
  return t=>{mesh.visible=t>.002;mesh.material.opacity=t*.96};
 }
 return {post,lintel,shop,sideWall,finish};
}

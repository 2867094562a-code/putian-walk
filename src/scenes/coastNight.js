// Cost is constant for all static lanterns: one lit-silk batch plus one pool
// batch, no per-lantern lights, no image requests or timers.
export function lanternNight(T,k,ground=()=>0){
 const lamps=k.fixtures;
 const shells=new T.InstancedMesh(new T.SphereGeometry(1,10,7),new T.MeshBasicMaterial({
   color:0xff9b43,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending
 }),lamps.length);
 const {material}=shells;
 const positions=[],uv=[];
 const dye=lamps.some(a=>a.length>4)?new T.Color():null;
 const at=new T.Matrix4();
 lamps.forEach(([x,y,z,s,width=1,height=1],i)=>{
    if(dye)shells.setColorAt(i,dye.setHex(width>1?0xff4b36:0xffffff));
    at.makeScale(.264*s*width,.335*s*height,.264*s*width).setPosition(x,y,z);
    shells.setMatrixAt(i,at);
    const r=s*Math.min(2.06,1+y*.28),h=ground(x,z)+.034;
    for(const [a,b] of [[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]]){
      positions.push(x+a*r,h,z+b*r);uv.push(a,b);
    }
 });
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const pools=new T.Mesh(geo,new T.ShaderMaterial({
   uniforms:{brightness:{value:0}},depthWrite:false,transparent:true,
   blending:T.AdditiveBlending,
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 v;uniform float brightness;void main(){float a=max(0.0,1.0-dot(v,v));gl_FragColor=vec4(1.,.51,.19,brightness*a*a*.29);}'
 }));
 shells.name='灯笼 · 暖绢';pools.name='灯笼 · 落光';shells.visible=pools.visible=false;
 k.group.add(shells,pools);
 return t=>{
   material.opacity=.95*t;
   pools.material.uniforms.brightness.value=t;
   shells.visible=pools.visible=t>.001;
 };
}

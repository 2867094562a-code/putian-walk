// Calm standing water. Subtle moving reflected sky/shore colours, not a mirror
// pass; no transparency sorting or scene-wide post processing on mobile.
export function guanghuaPool(T,K,h,z) {
  const {group,ashlar,box,pillar}=K;
  const low=K.low, clock={value:0}, night={value:0};
  const water=new T.ShaderMaterial({uniforms:{clock,night},vertexShader:`
    varying vec3 ghA;varying vec2 ghV;
    void main(){
      ghA=(modelMatrix*vec4(position,1.)).xyz;ghV=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,fragmentShader:`
    uniform float clock,night;varying vec3 ghA;varying vec2 ghV;
    void main(){
      vec3 v=normalize(cameraPosition-ghA);
      float x=ghA.x,z=ghA.z;
      float a=sin(x*3.56+z*4.87+clock*.94),b=sin(x*5.2-z*2.81-clock*.77);
      float r=${low?'0.':'sin(z*9.36+x*6.13+clock*.64)*.015'};
      vec3 n=normalize(vec3(.088*a-.052*b,1.,.058*a+.073*b+r));
      vec3 reflection=reflect(-v,n);
      float f=pow(1.-max(0.,dot(v,n)),3.5);
      vec2 edge=min(ghV,1.-ghV);
      float skirt=smoothstep(.013,.148,min(edge.x,edge.y));
      float ridges=clamp(.5+.5*sin(reflection.x*14.+reflection.z*7.9+.35*a),0.,1.);
      vec3 body=mix(vec3(.025,.084,.070),vec3(.012,.029,.027),night);
      vec3 sky=mix(vec3(.41,.55,.58),vec3(.059,.094,.154),night);
      vec3 shore=mix(vec3(.074,.142,.112),vec3(.021,.037,.034),night);
      vec3 color=mix(body,mix(shore,sky,.25+.50*ridges),(.20+.73*f)*skirt);
      color+=pow(max(0.,dot(reflection,normalize(vec3(.21,.84,.44)))),18.)
        *mix(vec3(.34,.31,.22),vec3(.062,.086,.125),night)*.61;
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  for(const side of [-1,1]){
    const x=side*5.1;
    // Keep old footprint and detector, add actual rim and recessed liquid.
    box(x,h+.105,z,5.88,.212,6.69,0x7a786b);
    for(const s of [-1,1]){
      ashlar(x+s*2.828,h+.226,z,.23,.271,6.69,0x959080);
      ashlar(x,h+.226,z+s*3.226,5.66,.271,.231,0xa09b85);
      ashlar(x+s*2.825,h+.371,z,.271,.059,6.69,0xa29a83);
      ashlar(x,h+.371,z+s*3.227,5.62,.059,.276,0xa8a087);
      for(let k=-3;k<=3;k++)ashlar(x+s*2.817,h+.368,z+.928*k,.277,.021,.024,0x61594c);
    }
    const mesh=new T.Mesh(new T.PlaneGeometry(5.453,6.195),water);
    mesh.name='广化寺 / 莲池水面';mesh.position.set(x,h+.323,z);mesh.rotation.x=-Math.PI/2;group.add(mesh);
  }
  return {paint(t){night.value=t},tick(dt){clock.value=(clock.value+Math.min(.1,Math.max(0,dt)))%3600}};
}

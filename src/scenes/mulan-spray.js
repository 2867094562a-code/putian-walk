// Localised whitewater where the rectangular courses receive the discharge.
// Each packet lands on the next step. The pool itself is never a source
// above its water level, including the high downstream stage.
export function mulanSpray(T,group,low,{near,span,n},levels){
  let seed=86136;
  const sample=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pts=[],streams=[];
  const ledges=[[1.729,-.692],[2.91,-.811],[4.231,-.963],[5.775,-1.109],[7.673,-1.341]];
  for(let i=0;i<n;i++){
    const z=near-(i+.5)*span;
    const density=.814+.15*Math.sin(i*1.193)+.075*Math.sin(i*2.917);
    const count=Math.floor((low?45:107)*density);
    for(let j=0;j<count;j++){
      const row=Math.floor(sample()**1.77*ledges.length);
      const [x,y]=ledges[row];
      pts.push(x+sample()*.202,y-(i===0?.21:0),z+(sample()-.5)*density*(1.164+row*.274));
      streams.push(sample(),sample(),sample(),(row===0?1:.58)*density);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  g.setAttribute('stream',new T.Float32BufferAttribute(streams,4));
  const elapsed={value:0},sun={value:1};
  const m=new T.ShaderMaterial({
    fog:true,transparent:true,depthWrite:false,
    uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),levels:{value:levels},elapsed,sun},
    vertexShader:`
      #include <fog_pars_vertex>
      uniform vec2 levels;
      uniform float elapsed;
      attribute vec4 stream;
      varying float opacity;
      void main(){
        float energy=sqrt(clamp((1.5+levels.x-levels.y)/1.5,.16,1.51));
        float q=fract(stream.x+elapsed/(.29+.285*stream.z));
        float tide=-2.16+levels.y;
        float force=stream.w*energy*smoothstep(.014,.22,position.y-tide);
        vec3 p=position;
        p.x+=q*(.32+.53*stream.y)*energy;
        p.z+=q*(stream.y-.5)*.68*force;
        p.y+=4.*q*(1.-q)*(.093+.364*stream.z*stream.z)*force-.026*q;
        vec4 mvPosition=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mvPosition;
        gl_PointSize=clamp((38.+65.*stream.y)*force/max(1.,-mvPosition.z),1.,13.);
        opacity=force*smoothstep(.0,.09,q)*(1.-smoothstep(.51,.997,q))*(.19+.55*stream.z);
        #include <fog_vertex>
      }`,
    fragmentShader:`
      #include <fog_pars_fragment>
      uniform float sun;
      varying float opacity;
      void main(){
        vec2 d=vec2(2.,1.85)*(gl_PointCoord-.5);
        float a=1.-smoothstep(.013,.94,dot(d,d));
        gl_FragColor=vec4(vec3(.884,.935,.902)*sun,a*opacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  });
  const points=new T.Points(g,m);
  points.userData.photoIgnore=true;points.name='木兰陂 · 分槽击水飞沫';
  points.renderOrder=1;group.add(points);
  return {tick(t){elapsed.value=t;},night(t){sun.value=1-t*.845;}};
}

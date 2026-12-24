// A commissioned walk-to-air route for South Shaolin. The renderer never
// samples a world-space flight between arbitrary visitor and outdoor poses.
const clamp=t=>Math.min(1,Math.max(0,t));
const ease=t=>{t=clamp(t);return t*t*t*(t*(t*6-15)+10);};

export function traceShaolinFlight(pos,look,launch,u,fade){
 const p=clamp((u-fade)/(1-2*fade));
 const q=clamp((p-.135)/.865),t=.4*q+.6*q*q*(3-2*q);
 const approach=1-ease(p/.135);
 const departure=ease((p-.916)/.084);
 const position=pos.getPoint(t);
 const altitude=position.y;
 if(approach>0){
  position.lerp(launch.position,approach);
  position.y+=(altitude-launch.position.y)*approach*(1-approach)*1.8;
 }
 if(departure>0)position.lerp(launch.position,departure);
 const returned=u>=1-fade, fromOrigin=u<fade;
 return {position,look:look.getPoint(t),t,approach,departure,returned,fromOrigin,
  blend:fromOrigin?ease(u/fade):returned?ease((u-1+fade)/fade):1};
}

// Both inputs are full-color views from the same world and the existing
// WebGL context. No fade-to-black, CSS screenshot, or second audio engine.
export function makeAirDissolve(T,renderer){
 const a=new T.WebGLRenderTarget(1,1,{depthBuffer:true});
 const b=new T.WebGLRenderTarget(1,1,{depthBuffer:true});
 const camera=new T.Camera(), scene=new T.Scene();
 const uniforms={a:{value:a.texture},b:{value:b.texture},mixTo:{value:0}};
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'varying vec2 v;uniform sampler2D a,b;uniform float mixTo;void main(){gl_FragColor=mix(texture2D(a,v),texture2D(b,v),mixTo);\n#include <colorspace_fragment>\n}'
 }));
 plane.frustumCulled=false;scene.add(plane);
 const size=()=>{
  const w=renderer.domElement.width,h=renderer.domElement.height;
  const r=Math.min(.86,1024/Math.max(w,h));
  a.setSize(Math.max(1,Math.round(w*r)),Math.max(1,Math.round(h*r)));
  b.setSize(a.width,a.height);
 };
 size();
 return {size,render(world,from,to,t){
  uniforms.mixTo.value=t;
  from.projectionMatrix.copy(to.projectionMatrix);
  from.projectionMatrixInverse.copy(to.projectionMatrixInverse);
  renderer.setRenderTarget(a);renderer.render(world,from);
  renderer.setRenderTarget(b);renderer.render(world,to);
  renderer.setRenderTarget(null);renderer.render(scene,camera);
 },dispose(){a.dispose();b.dispose();plane.material.dispose();plane.geometry.dispose()}};
}


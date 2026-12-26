// Use an outdoor start for each route, independent of the visitor's position
// in a hall, gallery, pavilion, or on a connecting road.
function ease(x){
 x=Math.min(1,Math.max(0,x));return x*x*x*(x*(x*6-15)+10);
}
export function makeFlight(T,scene,camera,reduced=false){
 const pad=scene.clearTourLaunch??{position:scene.spawn,look:scene.look};
 const launchCamera=camera.clone(),originCamera=camera.clone();
 launchCamera.position.fromArray(pad.position);launchCamera.lookAt(...pad.look);
 const remote=camera.position.distanceTo(launchCamera.position)>.001||
   camera.quaternion.angleTo(launchCamera.quaternion)>.002;
 const duration=Math.max(39,Math.min(54,scene.tour.length*6.5));
 const distance=launchCamera.position.distanceTo(new T.Vector3(...scene.tour[0].position));
 const curve=key=>new T.CatmullRomCurve3(scene.tour.map(f=>new T.Vector3(...f[key])),false,'centripetal');
 return {time:0,pos:curve('position'),look:curve('look'),duration,
   lift:Math.min(.218,Math.max(.135,distance/(duration*6.55))),
   origin:camera.position.clone(),orientation:camera.quaternion.clone(),originCamera,launchCamera,
   target:new T.Vector3(),remote,blend:remote?0:1,fadeTime:reduced?.13:.49};
}
export function sampleFlight(tour,camera,u){
 const fade=tour.remote?tour.fadeTime/tour.duration:0;
 const p=Math.max(0,Math.min(1,(u-fade)/(1-2*fade)));
 const q=Math.max(0,(p-tour.lift)/(1-tour.lift));
 const ramp=q<.1?q*q*10*(2-10*q):q;
 const t=.4*ramp+.6*q*q*(3-2*q);
 const approach=1-ease(p/tour.lift),departure=ease((p-.916)/.084);
 const home=tour.launchCamera;
 tour.pos.getPoint(t,camera.position);
 camera.lookAt(tour.look.getPoint(t,tour.target));
 if(approach>0){
  const height=camera.position.y-home.position.y;
  camera.position.lerp(home.position,approach);
  camera.position.y+=height*approach*(1-approach)*1.8;
  camera.quaternion.slerp(home.quaternion,approach);
 }
 if(departure>0){
  camera.position.lerp(home.position,departure);
  camera.quaternion.slerp(home.quaternion,departure);
 }
 // Render a dissolve only for a genuinely different starting view. At no
 // point does the camera travel on a line from a room to the outdoor pad.
 tour.fromCamera=null;tour.blend=1;
 if(u<fade){
  tour.fromCamera=tour.originCamera;tour.blend=ease(u/fade);
 }else if(fade>0&&u>=1-fade){
  tour.fromCamera=home;tour.blend=ease((u-1+fade)/fade);
  camera.position.copy(tour.origin);camera.quaternion.copy(tour.orientation);
 }
 return t;
}

// Sample both views live on the default framebuffer. The copy already
// contains display-encoded colours. Avoid a second set of linear-output
// building, water and vegetation programs on the first camera switch.
export function makeAirDissolve(T,renderer){
 const camera=new T.Camera(),scene=new T.Scene();
 const uniforms={previous:{value:null},amount:{value:0}};
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,transparent:true,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'varying vec2 v;uniform sampler2D previous;uniform float amount;void main(){gl_FragColor=vec4(texture2D(previous,v).rgb,1.-amount);}'
 }));
 plane.frustumCulled=false;scene.add(plane);
 const size=()=>{
  const {width,height}=renderer.domElement;
  const tex=uniforms.previous.value;
  if(tex?.image.width===width&&tex.image.height===height)return;
  tex?.dispose();uniforms.previous.value=new T.FramebufferTexture(width,height);
 };
 return {size,render(world,from,to,t){
  size();uniforms.amount.value=t;
  from.projectionMatrix.copy(to.projectionMatrix);
  from.projectionMatrixInverse.copy(to.projectionMatrixInverse);
  renderer.render(world,from);
  renderer.copyFramebufferToTexture(uniforms.previous.value);
  renderer.render(world,to);
  const clear=renderer.autoClear;renderer.autoClear=false;
  try{renderer.render(scene,camera)}finally{renderer.autoClear=clear}
 },dispose(){uniforms.previous.value?.dispose();plane.material.dispose();plane.geometry.dispose()}};
}

// Original stylized ferry route. Harbor geometry is illustrative, not measured.
// Fujian port route: https://jtyst.fujian.gov.cn/zwgk/jtyw/mtsy/202404/t20240424_6439007.htm
import * as T from 'three';
import {batchBoxes,label} from './kit.js';
import {placeDepartingIsland} from './map/island-model.js';
import {buildBay} from './ferry-bay.js';
import {coastalWater} from './coastal-water.js';
// Shared port deck, berth and bus curb reference: authored game coordinates.
export const wenjia=Object.freeze({endZ:-24.8,deckY:1.35,busX:5.66,busZ:-31.21,approachSeconds:3.8,approachZ:38});
// All points are in the same Wenjia berth coordinate system. The long
// approach runs bow-first; the final bend lines up a short stern-first berth.
const routeLine=new T.CatmullRomCurve3([
 [-65,0,251],[-64,0,289],[-8,0,293],[43,0,255],[69,0,180],[52,0,112],
 [28,0,73],[1.8,0,53],[0,0,46],[0,0,wenjia.approachZ]
].map(v=>new T.Vector3(...v)));
routeLine.arcLengthDivisions=256;
const routeLength=routeLine.getLength();
export function ferryCruise(t,seconds){
 // Match the arrival derivative of the visible cruise to the first frame
 // of stern-first deceleration, instead of stopping and suddenly surging.
 const power=2*wenjia.approachZ*seconds/(wenjia.approachSeconds*routeLength);
 const p=T.MathUtils.clamp(t,0,1);
 return p**Math.max(1.05,power);
}
const tone=t=>{const n=T.MathUtils.clamp(t,0,1);return n*n*(3-2*n);};
const courseAhead=new T.Vector3(),courseAft=new T.Vector3();
export function ferryAt(p,target,tangent){
 const q=T.MathUtils.clamp(p,0,1);
 routeLine.getPointAt(q,target);
 routeLine.getPointAt(Math.min(1,q+.051),courseAhead);routeLine.getPointAt(Math.max(0,q-.051),courseAft);
 tangent.subVectors(courseAhead,courseAft).normalize();
 let toward=Math.atan2(tangent.x,tangent.z);
 if(q>.16&&toward<0)toward+=2*Math.PI;
 return toward*(1-tone((q-.73)/.265));
}
export function createSea(step){
 const root=new T.Group(),depart=new T.Group(),arrive=new T.Group();
 root.add(depart,arrive);
 const m=(color)=>new T.MeshStandardMaterial({color,roughness:.86});
 const slate=m(0x617382),stucco=m(0xd8d7cd),dock=m(0x929693),dockEdge=m(0xbba375),steel=m(0xa0b7b9),roof=m(0x496672),glass=m(0x44616d),black=m(0x38434b),hillA=m(0x577769),hillB=m(0x6f8973);
 function box(g,mat,x,y,z,w,h,d){const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);g.add(o);return o}
 const hallLamp=new T.MeshStandardMaterial({color:0xe6ddbf,emissive:0xffce89,emissiveIntensity:.18,roughness:.55});
 let hallGlow=null;
 function terminal(g,island){
  // Shared Y=1.35 deck, terminal starts exactly where the ramp ends.
  box(g,dock,0,1.04,-19.6,6.4,.62,11.55);
  for(const x of [-2.6,2.6])for(const z of [-15.3,-19.8,-24])box(g,black,x,.04,z,.52,2.71,.52);
  for(const x of [-3.1,3.1]){
   box(g,dockEdge,x,1.39,-19.6,.18,.08,11.6);
   box(g,steel,x,2.32,-19.58,.09,.075,11.48);
   for(let j=0;j<6;j++)box(g,steel,x,1.82,-14.4-j*2.05,.082,.88,.082);
  }
  box(g,dock,0,1.02,-31.5,43,.66,13);
  box(g,slate,0,-.37,-32,43,2.42,12);
  box(g,stucco,island?9:-9,3.66,-35.6,14,4.62,6.3);
  box(g,roof,island?9:-9,6.06,-35.6,14.8,.42,7.1);
  for(let j=0;j<6;j++)box(g,glass,(island?9:-9)+(j-2.5)*2.1,4.1,-32.4,1.74,1.3,.084);
  if(!island){
   // Wenjia's identifiable waterfront: paired light sail roofs, blue glazing,
   // white supports and red fascia lettering. Sightline reference, not a survey.
   const membrane=new T.MeshStandardMaterial({color:0xf8faf4,roughness:.78,side:T.DoubleSide});
   const fascia=m(0xf1f4ef),silver=m(0xd2dce0),blue=m(0x477082);
   for(const side of [-1,1]){
    const pts=[],idx=[],cols=18,rows=10;
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
     const u=i/cols,v=j/rows;
     const xx=-10+side*(.21+10.2*u),zz=-31.85-v*7.75+u*u*1.75;
     const yy=5.54+3.14*u*u*(1-.57*v)+.59*Math.sin(v*Math.PI)+.26*Math.sin(u*Math.PI);
     pts.push(xx,yy,zz);
     if(i<cols&&j<rows){const n=j*(cols+1)+i;idx.push(n,n+1,n+cols+1,n+1,n+cols+2,n+cols+1)}
    }
    const g1=new T.BufferGeometry();g1.setAttribute('position',new T.Float32BufferAttribute(pts,3));g1.setIndex(idx);g1.computeVertexNormals();
    g.add(new T.Mesh(g1,membrane));
    for(const u of [.18,.42,.66,.9]){
     const xx=-10+side*(.21+10.2*u);
     box(g,fascia,xx,3.94,-32.15,.2,5.18,.23);
     box(g,blue,xx,4.06,-33.23,2.26,2.09,.12);
     box(g,silver,xx,5.13,-33.13,2.28,.064,.19);
    }
   }
   box(g,fascia,-10,4.96,-32.81,5.56,.99,.41);
   label(g,'文 甲 码 头',-10,4.96,-32.59,4.05,.62,0,'#eeeeeb','#af302b');
   // A sheltered passenger-only link from berth to coach curb.
   box(g,roof,0,4.1,-21.15,6.65,.19,6.7);
   box(g,steel,0,3.96,-21.15,6.72,.11,6.75);
   for(const zz of [-19.2,-22.8])box(g,hallLamp,0,3.883,zz,2.44,.051,.195);
   hallGlow=new T.PointLight(0xffdbac,4.6,7.9,2);
   hallGlow.position.set(0,3.53,-20.92);hallGlow.name='文甲候船廊 · 顶灯';g.add(hallGlow);
   for(const x of [-2.91,2.91]){
    for(const z of [-18.21,-21.12,-24.44])box(g,steel,x,2.67,z,.13,2.62,.13);
    box(g,glass,x,3.10,-21.18,.078,.48,6.18);
   }
   for(let j=0;j<10;j++)box(g,dockEdge,0,1.355,-15.14-j*1.04,.13,.012,.57);
   box(g,slate,7.49,1.356,-30.53,15.42,.012,9.55);
   box(g,dockEdge,3.51,1.37,-28.97,.112,.039,8.9);
   for(let j=0;j<8;j++)box(g,stucco,0,1.356,-25.81-j*.53,1.98,.018,.19);
   label(g,'文甲码头 · 出口 / 361 路',0,3.79,-24.13,3.63,.48,0,'#246769','#f5f6f0');
   for(const x of [-1.76,1.76])box(g,steel,x,2.28,-24.18,.08,1.86,.08);
   box(g,roof,-3.2,3.85,-28.67,3.77,.18,3.45);
   for(const x of [-4.85,-1.55])for(const z of [-27.2,-30.13])box(g,steel,x,2.59,z,.095,2.48,.095);
   box(g,stucco,-3.25,1.84,-30.04,2.16,.09,.43);
  }
  // The original 22 m deep ridge reached the 361 curb at z=-26.
  // Keep it behind the sail roof (rear z=-39.6); blend into a low bank.
  box(g,hillB,0,-.56,-51,72,3.01,26.24);
  if(island){placeDepartingIsland(g);return}
  for(let j=0;j<7;j++){
   const o=new T.Mesh(new T.IcosahedronGeometry(1,1),j%2?hillA:hillB);
   o.position.set((j-3)*18,0,-65-(j%3)*5);o.scale.set(16+j%2*8,7+j%3*(island?5:2),22);g.add(o);
  }
 }
 const outbound=step?.from==='mazuPier';
 terminal(depart,outbound);terminal(arrive,!outbound);
 for(const [terminalGroup,island] of [[depart,outbound],[arrive,!outbound]]){
   if(island)label(terminalGroup,'湄洲岛码头',9,5.34,-32.394,5.18,.882,0,'#235782','#f5f6f0');
   batchBoxes(terminalGroup);
 }
 const updateBay=buildBay(root);

 // Lightweight analytic sea shading; high frequency motion drops with distance.
 depart.position.copy(routeLine.points[0]);
 // Both shores stay in place. At distance the same fog that carries the
 // hills also carries the roof, gangway and waiting bus to the horizon.
 const uniforms={boatOrigin:{value:new T.Vector2()},heading:{value:new T.Vector2()},speed:{value:0},time:{value:0},night:{value:0},horizon:{value:new T.Color('#c8dee4')}};

 const sea=new T.Mesh(new T.PlaneGeometry(1600,1640),new T.ShaderMaterial({
  uniforms,
  vertexShader:`varying vec3 w; void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`uniform vec2 boatOrigin;uniform vec2 heading;uniform float speed;uniform float time; uniform float night; uniform vec3 horizon; varying vec3 w;
 ${coastalWater}
 void main(){
 vec2 uv=w.xz; float l=length(cameraPosition.xz-w.xz);
 vec3 ripple=coastRipples(uv,time,l);
 float facing=clamp(normalize(cameraPosition-w).y,0.,1.);
 float sky=pow(1.-facing,3.);
 vec3 c=mix(vec3(.011,.214,.22),vec3(.153,.443,.569),sky);
 c+=vec3(.02,.06,.058)*ripple.x+vec3(.005,.051,.041)*ripple.z;
 c+=vec3(.45,.56,.54)*ripple.y;
 // Two expanding, irregular foam lines follow the actual wake in vessel space.
 vec2 ray=w.xz-boatOrigin;
 float along=-dot(ray,heading);
 float span=abs(dot(ray,vec2(heading.y,-heading.x)));
 float edge=span-(2.36+max(along-10.,0.)*.258);
 float turbulence=coastNoise(uv*vec2(1.8,3.7)+heading*time*2.91);
 float crest=abs(edge+.39*ripple.x+.58*(turbulence-.5));
 float lane=smoothstep(7.,12.,along)*(1.-smoothstep(21.,63.,along));
 float froth=(1.-smoothstep(.12,.81+.019*max(0.,along),crest))*lane;
 froth+=.43*(1.-smoothstep(.5,2.81,abs(span-1.32-.47*ripple.x)))*lane;
 froth+=.19*(1.-smoothstep(0.,3.,edge))*lane;
 float body=smoothstep(.01,.46,speed);
 c=mix(c,vec3(.127,.649,.638),body*lane*(1.-smoothstep(.0,1.8,edge))*.28);
 c=mix(c,vec3(.91,1.,.96),clamp(froth*(.39+.7*turbulence+.14*ripple.x)*body,0.,1.));
 c*=mix(vec3(.75,.85,.91),vec3(.10,.18,.26),night);
 c=mix(c,horizon,smoothstep(92.,389.,l));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`
 }));
 sea.rotation.x=-Math.PI/2; sea.position.y=-.012;root.add(sea);
 const track=new T.Vector3(),forward=new T.Vector3();
 function update(elapsed=0,progress=0,speed=0){
  uniforms.time.value=elapsed;updateBay(elapsed);
  const course=ferryAt(progress,track,forward);
  uniforms.boatOrigin.value.set(track.x,track.z);
  uniforms.heading.value.set(Math.sin(course),Math.cos(course));
  uniforms.speed.value=Math.min(1,speed*2.38)*(1-tone((progress-.74)/.16));
 }
 function daylight(color,dark){
   uniforms.horizon.value.copy(color);uniforms.night.value=dark;
   hallLamp.emissiveIntensity=.18+.49*dark;
   if(hallGlow)hallGlow.intensity=2.4+6.0*dark;
 }
 update();
 return {root,update,daylight};
}

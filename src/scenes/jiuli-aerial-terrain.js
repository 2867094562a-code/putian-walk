import {profile,batchSurface} from './water-form.js';
import {jiuliRoadX} from '../jiuli-road.js';

const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>{const u=clamp(x);return u*u*(3-2*u);};
export const brookX=z=>8.92+6.3*smooth((-z-42.5)/17);
export const brookY=z=>25.81+.71*smooth((-z-42.5)/17);
export const brookW=z=>2.44-2.19*smooth((-z-42.5)/17);
const wave=(x,z)=>.49*Math.sin(x*.081+z*.071)+.33*Math.cos(z*.16-x*.053)+.18*Math.sin(x*.18-z*.12);
export const throat=profile([
 [-119,-48,-47.6],[-107,-48,-45.8],[-96,-43.7,-38.9],[-88,-36.6,-29.8],
 [-80,-29.8,-22.7],[-78,-25.5,-21.5],[-73,-35,-16.3],[-66,-38,-15.1],[-60,-31,1.3],[-54,-23.9,13.3],
 [-47,-16.3,12.51],[-41,-8.6,8.35],[-37,-4.94,3.8],[-32,-4.8,1.51],[-26,-5.18,.4],[-20.6,-4.69,.06]
]);
const shore=(x,z)=>{
 const [l,r]=throat(z);
 return Math.max(l-x,x-r);
};

export function highland(T,k,low,edges){
 const color=new T.Color(),wet=new T.Color('#535e53'),moss=new T.Color('#698359'),stone=new T.Color('#6e7161');
 const rows=low?56:98;
 // Row zero overlaps the rock coping by centimetres; every following strip
 // shares a complete edge. No vertical slab thickness or arbitrary plane.
 const [first,last]=[edges[0],edges.at(-1)];
 const west=[...Array.from({length:low?20:33},(_,i)=>{
   const t=i/(low?20:33),x=lerp(-175,first[0],t);
   return [x,first[1]-.096*(first[0]-x),lerp(78,first[2],Math.pow(t,4))];
 }),...edges];
 const bankHeight=(x,z)=>{
   const w=wave(x,z),d=shore(x,z);
   const rise=1.87*smooth(d/4)+(13.9+5.4*w)*smooth((d-2)/34)+12*smooth((d-18)/55);
   const h=21.02+rise+w*(.34+5.2*smooth(d/22))-.41*Math.exp(-Math.max(0,d)*.42);
   // The section behind the smaller cascade is a higher, narrow brook;
   // conform its shoulders around the head rather than repaint the opening.
   if(x>2.2&&x<24&&z<-31.5&&z>-66){
     const u=smooth((-z-31.5)/11),c=z<-42.5?brookX(z):lerp(8.61,8.92,u);
     const radius=brookW(z)*.5;
     const dist=Math.abs(x-c);
     const f=smooth((dist-radius+.04)/3.15);
     const stream=lerp(24.62,brookY(z),u)-.22+f*(1.1+w*.62+Math.max(0,h-24.3)*.66);
     const influence=smooth((z+66)/6.4)*(1-smooth((dist-radius-1.05)/6.8));
     return lerp(h,stream,influence);
   }
   return h;
 };
 const dense=[];
 for(let i=0;i<rows;i++){
   const t=i/(rows-1);
   const crest=west.map(([x,y,z])=>{
     const Z=lerp(z+.065,-159,t);
     // Taper gently past the headwaters, and fade the join over the first
     // metres so scan-derived cliff relief still forms the visible brink.
     const h=bankHeight(x,Z);
     const d=shore(x,Z),inlet=d<1.6|| (x>6.9&&x<10.6&&Z<-31.9&&Z>-43);
     const blend=i===0?(inlet?1:0):smooth((z-Z)/(inlet?1.25:5.4));
     const supported=lerp(y-.12,h,blend);
     return [x, supported,Z];
   });
   // Anchor both ends instead of extruding the rim horizontally across the
   // street. The final column lands below the road bed at the inner verge.
   const [lipX,lipY,Z]=crest.at(-1);
   const toeX=jiuliRoadX(Z)-6.9;
   const m=low?12:22;
   const returnSlope=Array.from({length:m},(_,j)=>{
     const u=(j+1)/m, x=lerp(lipX,toeX,u);
     const ribs=1.83*Math.sin(Z*.21+u*8.4)+1.08*Math.sin(Z*.48-u*12.4);
     const rim=1-Math.pow(1-u,1.51);
     return [x,lerp(lipY,-.56,rim)+Math.sin(Math.PI*u)*ribs,Z];
   });
   dense.push([...crest,...returnSlope]);
 }
 // Roll the acquired ridge perimeter down to the west valley floor. The
 // old highland ended at its front edge, exposing sky behind the cliff.
 const shoulder=west.filter(r=>r[0]<=first[0]+.0001),toes=[];
 for(let row=0;row<=(low?12:22);row++){
   const f=row/(low?12:22);
   toes.push(shoulder.map(([x,y,z])=>{
     const flank=Math.exp(-(first[0]-x)*.028);
     const dx=7.3*flank*smooth(f*1.52);
     const v=f**1.11,span=20.9+11*(1-flank);
     const drop=(y+2.51)*smooth(v*1.42);
     const relief=Math.sin(Math.PI*f)*(.61*Math.sin(.31*x+f*4.8)+.44*Math.sin(.64*x-f*2.6));
     return [x+dx,y-.12-drop+relief,z+.065+f*span];
   }));
 }
 // The opposite hillside starts at the outdoor shoulder, not over the lane;
 // its single continuous floor hides the underside of the existing road
 // asphalt and lets the high slope meet ground without exposing the far plane.
 const roadFloor=[],roadRows=low?119:197;
 const outerWidths=[0,.42,1.1,1.85,2.8,4.1,5.9,8.2,11.8,16,22,30,42,57,76,101,133];
 for(let i=0;i<=roadRows;i++){
   const z=lerp(-159,123,i/roadRows),center=jiuliRoadX(z);
   const foot=[
     [center-11.3,-.76,z],[center-8.9,-.60,z],[center-6.9,-.56,z],
     [center-4.4,-.64,z],[center,-.59,z],[center+4.7,-.56,z]
   ];
   for(const run of outerWidths){
     const x=center+7.5+run,w=wave(x,z);
     const at=-.53+(.22+.14*w)*smooth(run/3)
       +(13.6+10*w+4.5*Math.sin(z*.074))*smooth((run-3.6)/26.4)
       +(5.2+3.1*Math.cos(z*.108))*smooth((run-17)/54);
     foot.push([x,at,z]);
   }
   roadFloor.push(foot);
 }
 const positions=[],rgb=[],indices=[];
 function append(grid,isToe=false,road=false){
   const offset=positions.length/3,n=grid[0].length;
   for(let i=0;i<grid.length;i++)for(let j=0;j<n;j++){
     const [x,y,z]=grid[i][j],d=shore(x,z),noise=.50+.48*wave(x*.92,z*.97);
     positions.push(x,y,z);
     color.copy(wet).lerp(moss,smooth(d/5)*(.64+.31*noise)).lerp(stone,.13*noise+.26*smooth((d-12)/55));
     if(isToe)color.lerp(stone,.34+.24*noise);
     if(road)color.lerp(stone,.46+.15*noise);
     color.multiplyScalar(.81+.24*noise);rgb.push(color.r,color.g,color.b);
     if(i>0&&j>0){
       const d=offset+i*n+j,c=d-1,b=d-n,a=b-1;
       if(isToe)indices.push(a,c,b,b,c,d);
       else indices.push(a,b,c,b,d,c);
     }
   }
 }
 append(dense);append(toes,true);append(roadFloor,true,true);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(indices);geo.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.97});
 mat.customProgramCacheKey=()=>'jiuli-upland-30';
 mat.onBeforeCompile=s=>{
   const v='varying vec3 upland;\n';
   s.vertexShader=v+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nupland=position;');
   s.fragmentShader=v+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     {
     vec3 p=upland*vec3(1.0,1.4,1.13);
     float seam=sin(dot(p,vec3(2.08,3.93,1.36))+1.73*sin(p.z*.51-p.x*.23));
     float coarse=sin(2.4*p.x+cos(1.18*p.z))*cos(2.28*p.z+.33*p.y);
     float detail=sin(p.x*18.1+p.y*7.9+p.z*19.7)*cos(4.9*p.x-17.2*p.y+9.1*p.z);
     float flecks=1.-smoothstep(.005,.13,length(fwidth(p)));
     vec3 n=normalize(cross(dFdx(p),dFdy(p)));
     float steep=1.-smoothstep(.36,.82,abs(n.y));
     float stripe=sin(p.y*1.32+.27*p.x+.41*p.z+1.4*sin(.18*p.z));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.142,.150,.120)*(.89+.22*stripe),steep*.69);
     float mass=.19*coarse+.091*seam+.074*detail*flecks;
     diffuseColor.rgb *= 1.+mass;
     }
   `);
 };
 const terrain=new T.Mesh(geo,mat);terrain.name='九鲤湖上游 · 连续山体与河床';k.group.add(terrain);
 // Forest roots use the actual triangles (including low quality LOD).
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
 ray.far=100;
 const hits=[],roots=[];
 const plant=(x,z,i,{road=false}={})=>{
   if(shore(x,z)<1.3||(Math.abs(x-brookX(z))<brookW(z)*.5+1.55&&z>-61&&z<-31))return;
   if(x>jiuliRoadX(z)-10.2&&x<jiuliRoadX(z)+13)return;
   ray.ray.origin.set(x,80,z);hits.length=0;ray.intersectObject(terrain,false,hits);
   const hit=hits[0];
   if(!hit||hit.point.y<(road?.35:21.42)||hit.face.normal.y*hit.face.normal.y<.29)return;
   const y=hit.point.y-.14,s=(.69+.73*(.5+.5*Math.sin(i*12.137)))*(z<-86?1.09:1);
   k.tree(x,y,z,s,i%9?['#426143','#4e7048','#5c7e4e','#698653']:['#4d6e40','#5a7942','#6a884a','#798e51']);
   roots.push([x,y,z]);
   if(i%5===0)k.add('bedrock',x+.29,y-.15,z,.84+s*.36,.33,.57,'#606851',i*1.337);
 };
 const grid=low?7.4:5.8;
 for(let row=0;row*(grid*.81)<84;row++)for(let col=0;col*grid<105;col++){
   const i=row*29+col;
   const x=-69+col*grid+grid*.79*Math.sin(i*1.941+row*7.1);
   const z=-105+row*grid*.81+grid*.5*Math.sin(i*8.631);
   const cluster=Math.sin(z*.35+x*.24)+Math.cos(x*.49-z*.31);
   if(cluster>(low?-.18:-.5))plant(x,z,i);
 }
 for(let i=0;i<(low?38:64);i++){
   const z=-69+i*(145/(low?38:64))+1.62*Math.sin(i*6.36);
   const x=jiuliRoadX(z)+15.4+11.8*(.5+.5*Math.sin(i*2.356));
   plant(x,z,i+800,{road:true});
 }
 terrain.userData.roots=roots;
 const creek=[];
 for(let i=0;i<41;i++){
   const z=-119+i,Z=z+1,[l,r]=throat(z),[L,R]=throat(Z);
   const y=v=>21.02+.054*smooth((-v-78)/33);
   creek.push([[l,y(z),z],[r,y(z),z],[L,y(Z),Z],[R,y(Z),Z],i%3===1?'#477e71':'#497c6e']);
 }
 const tick=batchSurface(T,k.group,'九鲤湖上游 · 山涧源流',creek,{water:'pool'});
 return {tick,terrain};
}

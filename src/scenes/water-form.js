// North-up imagery is used only as a plan reference. These regenerated
// surfaces carry no satellite pixels or photographic material.
import {animateWater} from './water-motion.js';
export function profile(stops){
  return x=>{
    for(let i=1;i<stops.length;i++) if(x<=stops[i][0]){
      const [x0,l0,r0]=stops[i-1],[x1,l1,r1]=stops[i],t=Math.max(0,(x-x0)/(x1-x0));
      return [l0+(l1-l0)*t,r0+(r1-r0)*t];
    }
    return stops[stops.length-1].slice(1);
  };
}
export function batchSurface(T, group, tag, tiles, options={}){
  const vertices=[],colors=[];
  function triangle(a,b,c,color){
    vertices.push(...a,...b,...c);
    const v=new T.Color(color);
    for(let i=0;i<3;i++)colors.push(v.r,v.g,v.b);
  }
  for(const [a,b,c,d,col,flip] of tiles)if(!d){
    triangle(a,b,c,col);
  }else if(flip){
    triangle(a,b,d,col);triangle(a,d,c,col);
  }else{
    triangle(a,b,c,col);triangle(b,d,c,col);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const mat=options.water?new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}):
                         new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,flatShading:true,roughness:.94,metalness:0});
  if(options.land)groundWear(mat,options.land,options.low);
  const obj=new T.Mesh(geo,mat);
  obj.name=tag;
  if(options.water)obj.userData.waterSpecular=true;
  group.add(obj);
  return options.water?animateWater(mat,options.water,options.stage):obj;
}


// Rock grain is defined in scene space so a wet streak crosses multiple
// rock triangles instead of restarting in every facet's UV square.
function groundWear(material,mode,low){
 const ravine=mode==='ravine',cliff=mode==='cliff'||ravine,scale=low?9:24;
 material.customProgramCacheKey=()=>('putian-ground-wear-'+mode+'-'+scale);
 material.onBeforeCompile=shader=>{
   const v='varying vec3 clayPoint;\n';
   shader.vertexShader=v+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nclayPoint=(modelMatrix*vec4(transformed,1.)).xyz;');
   shader.fragmentShader=v+shader.fragmentShader
    .replace('#include <color_fragment>',`
 #include <color_fragment>
 float fiber=clamp(sin(clayPoint.y*${cliff?'12.9':'9.2'} + sin(clayPoint.x*.78 + clayPoint.z*.56)*1.01 + sin(clayPoint.z*3.5)*.49),-.96,.96);
 vec3 unit=clayPoint*${scale}.;
 float flake=fract(sin(dot(floor(unit),vec3(251.7,196.9,42.71)))*43856.15);
 float chroma=1. + ${ravine?'.038':'.11'}*fiber + .23*(flake-.5);
 ${ravine?`
 vec2 run=clayPoint.xz;
 float vertical=.55*sin(run.x*17.81+run.y*13.9+.38*sin(clayPoint.y*.873))+.34*sin(run.x*35.4+run.y*19.7);
 chroma*=1.-.19*smoothstep(.48,.82,vertical)+.055*vertical;
 // Fissures cross polygon boundaries. Wet seams taper off as the wall
 // dries at the rim. Ferns visibly emerge from the moss-bearing ledges.
 float strata=run.x+.58*run.y+.096*clayPoint.y+.14*sin(clayPoint.y*.59+run.y*.46);
 float rib=sin(strata*1.71+.76*sin(strata*.93))+.42*sin(strata*4.11+.18*fiber);
 float fracture=smoothstep(.54,1.19,rib+.22*vertical+.23*flake);
 float ledge=.44*sin(run.x*1.63+.28*clayPoint.y)+.29*sin(run.y*1.21+.88*clayPoint.y)
        +.24*cos(run.x*.74-.52*clayPoint.y)+.18*sin(2.86*run.x+clayPoint.y*.61);
 float lichen=smoothstep(.17,.79,ledge+.24*(flake-.51)+.14*fracture)
    *smoothstep(-.3,1.25,clayPoint.y);
 float trace=fracture*(1.-smoothstep(16.,26.,clayPoint.y))*(.63+.37*flake);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.033,.048,.044),.49*trace);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.084,.132,.04)*(.7+.67*flake),.74*lichen);
 `:''}
 float seep=sin(clayPoint.x*1.41+clayPoint.z*.81+.66*sin(clayPoint.y*.62));
 float moss=smoothstep(.55,1.,seep)*smoothstep(.0,.83,sin(clayPoint.y*.36+sin(clayPoint.z*.25)));
 float moisture=${cliff?'1.-smoothstep(-.8,5.51,clayPoint.y)':'1.-smoothstep(-2.51,-.08,clayPoint.y)'};
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.11,.145,.081),.237*moss*moisture);
 diffuseColor.rgb*=chroma*(1.-.24*moisture);
 ${ravine?'moisture=max(moisture,trace*.89);':''}
    `).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.49,moisture);');
 };
}

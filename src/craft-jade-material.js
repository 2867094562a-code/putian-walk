import * as T from 'three';

/**
 * Jade is a solid dielectric, not alpha-blended glass: one closed, depth-writing
 * shell. The exposed surface scatters a blurred transmission sample, while the
 * stone rind is opaque and matte. Input thickness is a local chord estimate
 * from the same evolving blank; it is not a measured gemstone index.
 */
export function jadeMaterial(){
 const jade=new T.MeshPhysicalMaterial({
  vertexColors:true,roughness:.69,metalness:0,ior:1.56,transmission:0,
  thickness:.58,attenuationDistance:.78,attenuationColor:0x9ad2aa,
  transparent:false,depthWrite:true,side:T.FrontSide
 });
 const pale={value:0};
 jade.customProgramCacheKey=()=>'putian-jade-rind-and-diffusion-v23';
 jade.onBeforeCompile=shader=>{
  shader.uniforms.jadePale=pale;
  shader.vertexShader=shader.vertexShader
   .replace('#include <common>',`#include <common>
attribute float workbenchPolish;
attribute vec2 workbenchJade;
varying float vJadePolish;
varying vec2 vJadeOptics;
varying vec3 vJadePoint;`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
vJadePolish=workbenchPolish;
vJadeOptics=workbenchJade;
vJadePoint=position;`);
  shader.fragmentShader=shader.fragmentShader
   .replace('#include <common>',`#include <common>
uniform float jadePale;
varying float vJadePolish;
varying vec2 vJadeOptics;
varying vec3 vJadePoint;`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
float jadeExposure=smoothstep(0.035,0.96,vJadeOptics.x);
float jadeGauge=clamp(vJadeOptics.y,0.045,1.37);
float jadeFinish=clamp(vJadePolish,0.0,1.0);
roughnessFactor=mix(roughnessFactor,mix(0.40,0.25,jadeFinish),jadeExposure);`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
float jadeGrazing=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),1.85);
float jadeVeil=exp(-jadeGauge*1.82);
float jadeCloud=0.58 + 0.13*sin(5.1*vJadePoint.x-6.2*vJadePoint.y+2.6*vJadePoint.z)
 + 0.08*sin(11.3*vJadePoint.y + sin(6.9*vJadePoint.x + 4.2*vJadePoint.z));
vec3 jadeScattering=mix(vec3(0.245,0.549,0.396),vec3(0.829,0.791,0.632),jadePale);
totalEmissiveRadiance+=jadeScattering*(jadeExposure*jadeCloud*(0.036+0.207*jadeVeil+0.237*jadeVeil*jadeGrazing));`)
   .replace('#include <transmission_fragment>',
    T.ShaderChunk.transmission_fragment
     .replace('material.transmission = transmission;', 'material.transmission = transmission * jadeExposure * mix(0.63, 1.0, jadeVeil);')
     .replace('material.thickness = thickness;', 'material.thickness = clamp(jadeGauge * mix(1.0, 0.54, jadeGrazing), 0.045, 1.37);')
     .replace('n, v, material.roughness,', 'n, v, max(material.roughness, 0.50),')
     .replace('material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );',`
      // The vignette behind the workbench canvas is CSS, not WebGL. When there
      // is no opaque scene object behind this pixel, use diffuse internal scatter
      // as the missing field. Through any prop, the captured sample remains blurred.
      vec3 latentLight = jadeScattering * (0.27 + 0.49*jadeVeil) * (0.77 + 0.32*jadeCloud);
      transmitted.rgb = mix(latentLight, transmitted.rgb + latentLight*0.19, smoothstep(0.035, 0.82, transmitted.a));
      material.transmissionAlpha = 1.0;
     `));
 };
 function update({step,ore}){
  const transmission=step>0?.43:0;
  // Raw stones stay in the ordinary opaque pass. Once cut, the transmissive
  // pass is active, but the rind still receives a local transmission of zero.
  if(jade.transmission!==transmission){jade.transmission=transmission;jade.needsUpdate=true}
  pale.value=Number(ore===1);
  jade.attenuationColor.setHex(ore===1?0xe9dfbf:0x89cba2);
 }
 return {shade:jade,update};
}

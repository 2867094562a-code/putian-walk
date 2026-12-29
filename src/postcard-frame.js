// Render a single postcard at a fixed print size even on portrait screens.
// A separate camera keeps the same position, tilt and vertical field of view.
// No changes to the adaptive buffer scale or to the walk camera.
export function postcardFrame(T,renderer,world,cam){
 const w=1116,h=744,view=cam.clone(),previous=renderer.getRenderTarget();
 const target=new T.WebGLRenderTarget(w,h,{
  colorSpace:T.SRGBColorSpace,samples:Math.min(4,renderer.capabilities.maxSamples)
 });
 const image=document.createElement('canvas');
 image.width=w;image.height=h;
 try{
  view.aspect=w/h;view.updateProjectionMatrix();
  renderer.setRenderTarget(target);renderer.render(world,view);
  const bytes=new Uint8Array(w*h*4);
  renderer.readRenderTargetPixels(target,0,0,w,h,bytes);
  const ctx=image.getContext('2d'),data=ctx.createImageData(w,h);
  if(bytes[3]===0&&bytes[(w*(h/2)+w/2)*4+3]===0)throw Error('Empty render target');
  for(let y=0;y<h;y++){
   data.data.set(bytes.subarray(y*w*4,(y+1)*w*4),(h-1-y)*w*4);
  }
  ctx.putImageData(data,0,0);
  return image;
 }finally{
  renderer.setRenderTarget(previous);target.dispose();
 }
}

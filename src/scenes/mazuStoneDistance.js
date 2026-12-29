// The face and jewellery are only a few pixels high from the lower gate.
// Keep the detailed normals and the existing draw call. Resample the same
// surface grids for a second index range, without a second set of vertices.
export function distantGrid(out,start,n,m,wrap,closed){
 const stride=v=>v>=100?5:v>=32?3:v>=7?2:1;
 const dx=stride(n),dy=stride(m),w=wrap?n:n+1;
 const last=start+m*w;
 for(let i=0;i<n;i+=dx){
  const next=wrap&&i+dx>=n?0:Math.min(n,i+dx);
  if(closed&&i&&next){
   out.push(start,start+next,start+i,last,last+i,last+next);
  }
  for(let j=0;j<m;j+=dy){
   const row=start+j*w,top=start+Math.min(m,j+dy)*w;
   out.push(row+i,row+next,top+next,row+i,top+next,top+i);
  }
 }
}

// Use projected size instead of a fixed distance. The photo zoom, the
// inspection lens and the ordinary walk have different fields of view.
export function stoneDistance(T,mesh,nearCount,farCount){
 const geometry=mesh.geometry;
 const centre=new T.Vector3(),eye=new T.Vector3();
 geometry.setDrawRange(0,nearCount);
 mesh.onBeforeRender=(_renderer,_scene,camera)=>{
  centre.copy(geometry.boundingSphere.center).applyMatrix4(mesh.matrixWorld);
  eye.setFromMatrixPosition(camera.matrixWorld);
  const halfHeight=7.18*Math.abs(camera.projectionMatrix.elements[5]);
  const far=camera.isPerspectiveCamera&&eye.distanceTo(centre)*.468>halfHeight;
  geometry.setDrawRange(far?nearCount:0,far?farCount:nearCount);
 };
}

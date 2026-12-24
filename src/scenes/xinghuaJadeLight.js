// Reproject the saved workbench mesh. A small, cached depth pass avoids creating
// a second mobile WebGL context just to move a lamp over a stationary stone.
export function jadeLight(geom,low){
 if(!geom?.attributes.workbenchJade||!geom.index)return;
 const {position:p,color,normal,workbenchPolish:gloss,workbenchJade:stone}=geom.attributes;
 const tris=geom.index.array,N=low?234:374,half=N*.5;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=N;
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(N,N);
 const arr=n=>new Float32Array(n),Z=arr(N*N),F=arr(N*N),fields=Array.from({length:9},()=>arr(N*N));
 const [r,g,b,nx,ny,nz,reveal,chord,finish]=fields,u=arr(p.count),v=arr(p.count),z=arr(p.count);
 const vertex=[color.array,color.array,color.array,normal.array,normal.array,normal.array,stone.array,stone.array,gloss.array];
 const stride=[3,3,3,3,3,3,2,2,1],channel=[0,1,2,0,1,2,0,1,0];
 geom.computeBoundingSphere();const size=half*.94/geom.boundingSphere.radius,ctr=geom.boundingSphere.center;
 let angle=-10;
 function project(t){
  const cs=Math.cos(t),sn=Math.sin(t);angle=t;
  Z.fill(-Infinity);F.fill(Infinity);
  for(let i=0;i<p.count;i++){
   const x=p.getX(i)-ctr.x,y=p.getY(i)-ctr.y,w=p.getZ(i)-ctr.z;
   u[i]=half+(cs*x+sn*w)*size;v[i]=half-y*size;z[i]=cs*w-sn*x
  }
  for(let i=0;i<tris.length;i+=3){
   const a=tris[i],d=tris[i+1],e=tris[i+2];
   const dx=u[d]-u[a],dy=v[d]-v[a],ex=u[e]-u[a],ey=v[e]-v[a],det=dx*ey-ex*dy;
   if(Math.abs(det)<1e-6)continue;
   const left=Math.ceil(Math.min(u[a],u[d],u[e])),right=Math.floor(Math.max(u[a],u[d],u[e]));
   const top=Math.ceil(Math.min(v[a],v[d],v[e])),bottom=Math.floor(Math.max(v[a],v[d],v[e]));
   for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
    const h=x-u[a],k=y-v[a],l=(h*ey-k*ex)/det,m=(dx*k-dy*h)/det,j=1-l-m;
    if(l<-.00001||m<-.00001||j<-.00001)continue;
    const w=j*z[a]+l*z[d]+m*z[e],q=y*N+x;
    if(w<F[q])F[q]=w;
    if(w<=Z[q])continue;
    Z[q]=w;
    for(let f=0;f<fields.length;f++){
     const off=channel[f],s=stride[f],val=vertex[f];
     fields[f][q]=j*val[a*s+off]+l*val[d*s+off]+m*val[e*s+off]
    }
    const xx=nx[q],zz=nz[q];nx[q]=xx*cs+sn*zz;nz[q]=zz*cs-sn*xx
   }
  }
 }
 return (context,t,x,y,rim)=>{
  if(t!==angle)project(t);
  const rgba=image.data;
  for(let q=0;q<Z.length;q++){
   const i=q*4;if(!Number.isFinite(Z[q])){rgba[i+3]=0;continue}
   const dx=(x-396)/420-(q%N-half)/N,dy=(240-y)/420+(Math.floor(q/N)-half)/N;
   const D=dx*dx+dy*dy,rad=Math.exp(-17*D);
   const tone=.37+.62*Math.max(0,-nx[q]*.46+ny[q]*.59+nz[q]*.68);
   const thickness=Math.max(.015,.79*(Z[q]-F[q])+.21*chord[q]);
   const shine=rim?2.95*rad*reveal[q]*Math.exp(-2.18*thickness):rad*(.76+.29*nz[q]);
   const spec=Math.pow(Math.max(0,Math.min(1,-nx[q]*.26+ny[q]*.35+nz[q]*.9)),32)*(.07+.38*finish[q]);
   const factor=tone+shine;
   rgba[i]=255*Math.sqrt(r[q]*factor+spec+.13*shine);
   rgba[i+1]=255*Math.sqrt(g[q]*factor+spec+.116*shine);
   rgba[i+2]=255*Math.sqrt(b[q]*factor+spec+.08*shine);rgba[i+3]=255
  }
  ctx.putImageData(image,0,0);context.drawImage(canvas,186,30,420,420)
 }
}

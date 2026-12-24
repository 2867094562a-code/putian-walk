// Small, scene-local grounding map for the two water scenes. It is not a
// camera-space SSAO or a second render pass; positions come from real meshes.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const zero=()=>({map:{value:null},area:{value:null},count:0,dispose(){}});
export function bankContact(T,avatar,id,low){
 if(!['jiulihu','mulan'].includes(id)||!Array.isArray(avatar.bounds)||typeof avatar.ground!=='function')return zero();
 const [l,r,n,s]=avatar.bounds;
 if(![l,r,n,s].every(Number.isFinite)||r<=l||s<=n)return zero();
 const W=low?128:256,H=W,dx=(r-l)/W,dz=(s-n)/H;
 const bytes=new Uint8Array(W*H*4),M=new T.Matrix4(),P=new T.Matrix4();
 const yMin=-2.7,ySpan=15.3;
 let count=0;
 function bake(x,y,z,a,b,strength){
  if(x+a<l||x-a>r||z+b<n||z-b>s)return;
  const x0=clamp(Math.floor((x-a-l)/dx),0,W-1),x1=clamp(Math.ceil((x+a-l)/dx),0,W-1);
  const z0=clamp(Math.floor((z-b-n)/dz),0,H-1),z1=clamp(Math.ceil((z+b-n)/dz),0,H-1);
  const level=clamp(Math.round((y-yMin)/ySpan*255),1,254);
  let wrote=false;
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
   const u=(l+(i+.5)*dx-x)/a,v=(n+(j+.5)*dz-z)/b;
   const d2=u*u+v*v;
   if(d2>=1)continue;
   const j4=(j*W+i)*4,w=Math.round(strength*255*(1-d2)**2);
   if(w>bytes[j4]){
    bytes[j4]=w;
    // Premultiply the height so bilinear filtering doesn't invent altitude at mask edges.
    bytes[j4+1]=Math.round(w*level/255);
    wrote=true;
   }
  }
  if(wrote)count++;
 }
 avatar.group.traverse(o=>{
  if(!o.isInstancedMesh||!/^Landscape · (pole|grain|stone|rough|bedrock)$/.test(o.name))return;
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,M);P.multiplyMatrices(o.matrixWorld,M);
   const p=P.elements,x=p[12],z=p[14],y=p[13];
   if(x<l-2||x>r+2||z<n-2||z>s+2)continue;
   const sx=Math.hypot(p[0],p[1],p[2]),sy=Math.hypot(p[4],p[5],p[6]),sz=Math.hypot(p[8],p[9],p[10]);
   const floor=avatar.ground(x,z);
   if(!Number.isFinite(floor))continue;
   const pole=o.name.endsWith('pole'),rock=(o.name.endsWith('rough')||o.name.endsWith('bedrock'));
   if(pole){
    if(sy<1.38||sx>.51||sz>.51||Math.abs(y-sy*.5-floor)>.41)continue;
    bake(x,floor,z,.53+1.6*sx,.50+1.64*sz,.30);
   }else if(rock){
    if(sx<.49||sz<.42||sx>3.1||sz>3.22||sy<.36||Math.abs(y-sy*.88-floor)>.56)continue;
    bake(x,floor,z,.41+1.07*sx,.41+1.09*sz,.22);
   }else{
    if(sy<.83||sy>1.55||sx>.71||sz>.71||Math.abs(y-sy*.5-floor)>.28)continue;
    bake(x,floor,z,.33+1.03*sx,.33+1.08*sz,.23);
   }
  }
 });
 if(!count)return zero();
 const tex=new T.DataTexture(bytes,W,H,T.RGBAFormat);
 tex.name='V16 · 接地阴影图';tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;
 tex.colorSpace=T.NoColorSpace;tex.needsUpdate=true;
 return {map:{value:tex},area:{value:new T.Vector4(l,n,1/(r-l),1/(s-n))},count,
  dispose(){tex.dispose()}};
}

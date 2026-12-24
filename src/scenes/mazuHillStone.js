// A newly drawn, standing silhouette in pale granite. The crown, ru-yi and
// shoulder stole refer to the temple's account, not to an imported replica.
// https://www.mazuorigin.com/zh-cn/information/news-4533695
export function hillStone(k,low,world){
 const {orb,rod,quad,box,block,local}=k;
 const snow=0xf1ead7,stone=0xd4d3c8,light=0xe4e1d3,dark=0x9ca5a5,shade=0xb6b9b3;
 const tau=Math.PI*2;
 block(0,0,6.98,6.83,18);
 for(const [y,b,r,c] of [[0,.22,3.98,dark],[.22,.39,3.87,light],[.39,.82,3.58,shade],[.82,1,3.71,stone]])
   rod([0,y,0],[0,b,0],r,c,16,r-.04);
 for(let i=0;i<18;i++)local(0,0,0,i*tau/18,()=>{
   orb(.05,1.09,2.77,.57,.45,.58,stone,8,4);
   const p=h=>[Math.cos(h*.48)*(.41-.027*h),1.4+Math.sin(h*.48)*(.51-.037*h),3.12];
   for(let j=0;j<9;j++)rod(p(j),p(j+1),.093,light,4,.076,false);
 });
 // Sculpted contours are sampled from vertical sections. Small alternating
 // pleats narrow progressively towards the waist and reappear at the cuffs.
 const profile=[[1.03,3.15,2.91,0,.03],[1.68,2.93,2.25,0,.076],[1.92,2.84,2.08,0,.071],[2.18,2.67,1.93,0,.064],[3.3,2.18,1.63,.02,.055],[5.3,1.68,1.31,0,.046],[6.58,1.41,1.11,0,.031],[6.79,1.53,1.2,.007,.024],[7.04,1.46,1.13,.01,.025],[8.46,1.62,1.31,0,.026],[9.44,2.06,1.25,-.11,.032],[9.71,1.84,1.06,-.07,.014],[10.07,.68,.65,-.04,.012],[10.54,.59,.63,.03,.013]];
 const hem=(j,a,r=0)=>{
   const [y,rx,rz,z,f]=profile[j],m=1+f*Math.sin(a*16)+r;
   return [rx*Math.sin(a)*m,y,z+rz*Math.cos(a)*m];
 };
 const n=low?40:64;
 if(world?.T){
   const {T,x,y,z}=world,verts=[],index=[],colors=[],color=new T.Color();
   // Shared normals across adjacent folds keep the chisel-work silhouette
   // but avoid the old slab-wide specular jumps at each strip boundary.
   for(let j=0;j<profile.length;j++)for(let i=0;i<n;i++){
     const a=i*tau/n;
     verts.push(...hem(j,a));
     const pigment=.92+.036*Math.sin(a*9+j*1.36)+.021*Math.cos(a*17-j*.2);
     color.setHex(0xdcd8c9).multiplyScalar(pigment);colors.push(color.r,color.g,color.b);
     if(j+1<profile.length){
       const p=j*n+i,b=j*n+(i+1)%n;index.push(p,b,b+n,p,b+n,p+n);
     }
   }
   const mesh=new T.BufferGeometry();
   mesh.setAttribute('position',new T.Float32BufferAttribute(verts,3));
   mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   mesh.setIndex(index);mesh.computeVertexNormals();
   const drape=new T.Mesh(mesh,new T.MeshStandardMaterial({vertexColors:true,roughness:.89}));
   drape.position.set(x,y,z);drape.name='山顶石像 · 石袍';k.group.add(drape);
 }else for(let j=0;j<profile.length-1;j++){
  for(let i=0;i<n;i++){
   const a=i*tau/n,b=(i+1)*tau/n;
   quad(hem(j,a),hem(j,b),hem(j+1,b),hem(j+1,a),[shade,light,dark,stone,stone,stone,shade,light,stone,stone,light,light,stone][j]);
  }
 }
 for(const s of [-1,1]){
  // Layered sash, sweeping upwards over the robe, articulated sleeves and hands.
  for(let j=2;j<8;j++){
    const a=.31+.076*Math.sin(.63*j),b=.31+.076*Math.sin(.63*(j+1));
    quad(hem(j,s*a,.029),hem(j,s*(a+.178),.029),hem(j+1,s*(b+.178),.029),hem(j+1,s*b,.029),light);
    rod(hem(j,s*a,.038),hem(j+1,s*b,.038),.036,shade,5,.036,false);
  }
  rod([s*1.22,9.33,-.18],[s*1.88,6.87,.59],.887,stone,low?16:31,1.02);
  orb(s*1.75,6.97,.59,1.122,1.04,1.014,stone,low?16:28,low?8:16);
  rod([s*1.84,6.97,.72],[s*.847,7.88,1.61],1.018,stone,low?17:32,.873);
  rod([s*.87,7.867,1.595],[s*.706,8.018,1.712],.919,light,low?18:32,.86);
  rod([s*.71,8.023,1.719],[s*.65,8.063,1.758],.722,shade,low?18:32,.69);
  orb(s*.379,8.099+.13*s,1.813,.577,.33,.442,light,low?14:25,low?9:14);
  for(let i=0;i<4;i++)orb(s*.306,7.889+.128*i+.144*s,2.134,.361,.094,.127,light,9,4);
  for(let i=0;i<4;i++)rod([s*(1.79+i*.143),6.31+i*.183,1.376],[s*(.781+i*.134),7.293+i*.167,2.00],.061,light,5,.082,false);
  rod([s*1.49,9.75,.492],[0,8.42,1.318],.188,light,8,.146);
  rod([s*1.217,9.858,.566],[0,8.776,1.371],.072,shade,6);
 }
 // Ruyi head and handle. The three lobes remain visible from a low viewpoint.
 rod([-.91,7.4,2.23],[.59,8.99,2.25],.116,shade,10,.143);
 rod([.59,8.98,2.25],[.38,9.274,2.22],.14,light,10,.177);
 for(const [x,y,r] of [[.14,9.39,.233],[.45,9.57,.352],[.743,9.36,.239]])orb(x,y,2.278,r,r,.169,light,10,6);
 orb(.466,9.49,2.444,.152,.116,.049,shade);
 orb(0,11.67,-.292,1.343,1.51,1.184,shade,low?20:34,low?13:22);
 orb(0,11.36,.173,1.176,1.429,1.1,light,low?30:41,low?18:25);
 for(const s of [-1,1]){
   orb(s*1.094,11.338,.12,.198,.336,.197,light,9,5);
   orb(s*1.19,10.947,.171,.089,.286,.081,stone);
   for(const [h,c] of [[11.674,dark],[11.43,0x899495]]){
    const p=j=>[s*(.18+.115*j),h+(h>11.5?.14:-.087)*Math.sin(j*.558),1.266-.018*j-.0115*j*j];
    for(let i=0;i<6;i++)rod(p(i),p(i+1),h>11.5?.058:.036,c,5,.032);
   }
 }
 orb(0,11.19,1.239,.118,.254,.164,stone,9,5);
 orb(0,10.855,1.235,.259,.062,.047,dark,10,5);
 orb(0,10.795,1.207,.216,.062,.061,light,10,5);
 // Court crown, bead curtain and flat cap.
 for(const [a,b,r,w,c] of [[12.136,12.41,1.297,1.337,stone],[12.421,12.54,1.391,1.375,light],[12.54,13.783,1.35,1.177,stone],[13.783,13.933,1.215,1.28,shade]])
   rod([0,a,-.11],[0,b,-.11],r,c,20,w);
 for(let i=-5;i<=5;i++){
   const a=i*.257;
   orb(1.283*Math.sin(a),12.945,1.283*Math.cos(a)-.102,.154,i%2?.227:.327,.134,light,7,5);
   const x=i*.302,end=12.59-.037*i*i;
   rod([x,14.01,1.638],[x,end,1.638],.027,stone,5);
   for(let j=0;j<7;j++)orb(x,end+(14.05-end)*j/7,1.64,.069,.081,.068,light,6,3);
 }
 for(const s of [-1,1])for(let i=0;i<4;i++){
   const z=i*.542-.93;
   rod([s*1.529,14,z],[s*1.529,10.219,z],.05,stone,5);
   for(let j=0;j<12;j++)orb(s*1.529,10.308+j*.31,z,.093,.132,.093,light,5,3);
 }
 box(0,14.055,0,3.37,.249,3.48,shade);
 box(0,14.259,0,3.534,.182,3.596,light);
}

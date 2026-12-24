// Short site-specific continuation beyond the two original square road ends.
// Curves share existing lane widths, levelling, curb and road marking colours.
const exits={
 stone:[{length:20,bend:6.8},{length:23,bend:8.2}],
 hill:[{length:22,bend:7.1},{length:20,bend:7.3}]
};
export function roadEndLayout(surface,street){
 return exits[surface]?.map((end,i)=>({...end,sign:i?1:-1,start:street[i]}))??[];
}
export function roadEndShift(exit,z){
 const u=Math.max(0,Math.min(1,(z-exit.start)*exit.sign/exit.length));
 return exit.bend*u*u;
}
export function makeRoadEnds(T,root,surface,street){
 const layout=roadEndLayout(surface,street);
 if(!layout.length)return null;
 const bank=surface==='river'?0x737e5a:0x78836b;
 const rows=[
   [-6.35,-5.215,.121,bank],
   [-5.215,-1.817,.129,0xb0aba0],[-1.817,-1.626,.132,0xc3bfb1],[-1.648,-1.626,.002,0x515e59],
   [-1.648,5.643,0,0x555e5c],
   [5.643,5.804,.132,0xc3bfb1],[5.804,7.152,.129,0xa8a497],[7.152,9.7,.117,bank]
 ];
 const mount=new T.Group();mount.name='站外道路延伸';root.add(mount);
 for(const E of layout){
  const delta=t=>roadEndShift(E,E.start+E.sign*t);
  const at=(x,y,t)=>[x+delta(t),y,E.start+E.sign*t];
  const add=(dest,lo,hi,h,t,T0)=>{
   // Positive and negative extensions need opposite winding for top normals.
   const a=at(lo,h,t),b=at(hi,h,t),c=at(hi,h,T0),d=at(lo,h,T0);
   dest.push(...(E.sign>0?[...a,...d,...b,...b,...d,...c]:[...a,...b,...d,...b,...c,...d]));
  };
  const put=(name,colour,data)=>{
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(data,3));g.computeVertexNormals();
   const m=new T.Mesh(g,new T.MeshStandardMaterial({color:colour,roughness:.92}));m.name=name;mount.add(m);
  };
  for(const [lo,hi,h,colour] of rows){
   const data=[];
   for(let i=0,n=Math.ceil(E.length/.6);i<n;i++)
    add(data,Math.min(lo,hi),Math.max(lo,hi),h,E.length*i/n,E.length*(i+1)/n);
   put(h===0?'连续车道':'路缘与坡肩',colour,data);
  }
  // Bottom edges sink into the old terrace base rather than leaving a
  // thin floating top surface. The two inner edges remain shallow curbs.
  for(const [x,reverse,top,bed,material] of [[-1.626,false,.132,0,0xb5b0a2],[5.643,true,.132,0,0xb5b0a2],
      [-6.35,true,.121,-.48,bank],[9.7,false,.117,-.48,bank]]){
   const data=[];
   for(let i=0,n=Math.ceil(E.length/.6);i<n;i++){
    const l=E.length*i/n,r=E.length*(i+1)/n, p=at(x,bed,l),q=at(x,top,l),s=at(x,top,r),t=at(x,bed,r);
    data.push(...(reverse===(E.sign>0)?[...p,...q,...s,...p,...s,...t]:[...p,...s,...q,...p,...t,...s]));
   }
   put('路缘立面',material,data);
  }
  const center=[],edge=[];
  for(let z=.8;z<E.length-1.4;z+=4.8)add(center,1.949,2.029,.008,z,Math.min(E.length-.2,z+2.11));
  for(const x of [-1.444,5.55])for(let i=0,n=Math.ceil(E.length/.62);i<n;i++)add(edge,x-.026,x+.026,.009,E.length*i/n,E.length*(i+1)/n);
  put('双向分道虚线',0xddc489,center);
  put('车行道边缘白线',0xe0dfce,edge);
 }
 return {layout,contains(x,z){return layout.some(e=>{
  const d=(z-e.start)*e.sign;
  if(d<=0||d>=e.length-.24)return false;
  const c=x-roadEndShift(e,z);return c>=-5.215&&c<=7.15;
 })},height(x,z){
  const e=layout.find(r=>(z-r.start)*r.sign>0);
  const c=x-roadEndShift(e,z);return c>=-1.71&&c<=5.74?-.129:0;
 }};
}

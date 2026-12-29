// Small cylindrical eave lanterns in pairs or stacks. Half of the original
// shop bays have lower globes or awnings. Only the taller ends need chains.
export function silkStrings(k,T,low){
 const p=[],uv=[];
 const {rod,box}=k;
 function set(to,x,top,z,count,cream){
  const [a,b]=to(x,z),rise=.548;
  rod([x,top+.053,z],[x,top-.084-count*rise,z],.014,0x572d25,4,.012,false);
  for(let j=0;j<count;j++){
    const h=top-.341-rise*j;
    for(const s of [-1,1]){
      rod([x,h+s*.184,z],[x,h+s*.23,z],.097,0xd39947,8,.088);
      rod([x,h+s*.229,z],[x,h+s*.249,z],.067,0x582f23,7);
    }
    const n=low?8:14;
    const profile=[[-.202,.091],[-.155,.144],[0,.162],[.155,.144],[.202,.091]];
    const add=(i,r)=>{
      const [dy,R]=profile[r],A=i*2*Math.PI/n;
      p.push(a+R*Math.sin(A),h+dy,b+R*Math.cos(A));
      uv.push(i/n,(cream?.5:0)+.247+dy*1.17);
    };
    for(let i=0;i<n;i++)for(let j=0;j<4;j++){
     add(i,j);add(i+1,j);add(i+1,j+1);
     add(i,j);add(i+1,j+1);add(i,j+1);
    }
  }
  const h=top-.082-rise*count;
  rod([x,h,z],[x,h-.169,z],.019,cream?0xc77245:0x992d26,6,.046,true);
  if(!low)for(const d of [-.029,.024])rod([x,h-.02,z],[x+d,h-.207,z],.006,0xff9d40,3,.008,false);
 }
 function street(to,W,f,H,j){
   if(j%6===2||j%6===5)return;
   const sign=j%2===0?-1:1;
   const x=sign*W*.405;
   const y=H-.038;
   const count=y>4.82?3:2;
   box(x,y,f+.463,.057,.089,.835,0x724531);
   rod([x,y-.255,f+.145],[x,y-.031,f+.79],.023,0x914c29,5);
   set(to,x,y,f+.764,count,j===3||j===10);
 }
 function court(s){
   for(const u of [-4.986,.974,4.984]){
     const y=3.875;
     box(u,y,.337,.066,.083,.72,0x834c31);
     rod([u,y-.334,.063],[u,y-.034,.49],.028,0x6a462e,5);
     set((x,z)=>[s*(4.5+z),-x*s],u,y,.62,u===.974?2:3,u===.974);
   }
 }
 function finish(){
   if(typeof document==='undefined'||!p.length)return ()=>{};
   const tex=document.createElement('canvas');
   tex.width=512;tex.height=512;
   const g=tex.getContext('2d');
   for(let j=0;j<2;j++){
     g.save();g.translate(0,256*j);
     const red=j===1;
     const a=g.createLinearGradient(0,0,0,256);
     const colors=red?['#6f1811','#c91d19','#ff5135','#d4251c','#771816']:['#ac5627','#f3b356','#ffe7b6','#f8b451','#b14620'];
     colors.forEach((c,i)=>a.addColorStop(i/4,c));
     g.fillStyle=a;g.fillRect(0,0,512,256);
     for(let i=0;i<16;i++){
      g.fillStyle='rgba(67,25,8,.21)';g.fillRect(32*i,0,3,256);
      g.fillStyle='rgba(255,205,121,.19)';g.fillRect(32*i+4,0,3,256);
     }
     for(const y of [26,36,217,227]){
       g.fillStyle=red?'#ffbd58':'#ac4829';g.fillRect(0,y,512,4);
     }
     for(let i=0;i<4;i++){
       g.save();g.translate(64+128*i,128);
       for(let j=0;j<8;j++){
        g.rotate(Math.PI*.25);g.beginPath();g.ellipse(0,21,10,28,0,0,2*Math.PI);
        g.strokeStyle=red?'#ffad54':'#ad3826';g.lineWidth=3.3;g.stroke();
       }
       g.restore();
     }
     g.restore();
   }
   const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace;map.anisotropy=low?1:4;
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.computeVertexNormals();
   const mat=new T.MeshLambertMaterial({map,emissive:0xffd081,emissiveMap:map,emissiveIntensity:0});
   const mesh=new T.Mesh(geo,mat);mesh.name='县巷 · 绢纱花灯';k.group.add(mesh);
   return t=>{mat.emissiveIntensity=.052+t*1.379};
 }
 return {street,court,finish};
}

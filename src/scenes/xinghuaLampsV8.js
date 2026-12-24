// Fixed warm sources are real, shaded 3D fixtures. A small fixed pool of
// constant shader light slots is retargeted to the occupied/visible room,
// not one point light compiled for every lamp in the street.
export function shopLights(k,T,low){
 const {box,rod,orb,group}=k,items=[],forms=['opal','paper','spot'];
 const wood=0x594335,brass=0x94714d,cord=0x584c41;
 const palette=[0xffe6bd,0xffdbad,0xffefcf];
 const zoneSmooth=(x)=>{const a=Math.max(0,Math.min(1,x));return a*a*(3-2*a);};
 const create=(to,u,z,H,ceiling,style,room)=>{
   const kind=forms[style];
   const [x,w]=to(u,z);
   let y=H;
   if(kind==='spot'){
     // Bronze downlighter with an opaque upper shade; no upward cone.
     box(u,ceiling-.033,z,.175,.064,.175,wood);
     rod([u,H+.07,z],[u,ceiling-.04,z],.021,cord,6);
     rod([u,H,z],[u,H+.106,z],.172,brass,low?10:14,.083);
     y=H-.014;
   }else if(kind==='paper'){
     // Octagonal khaki paper over a bamboo cage with a wired modern bulb.
     box(u,ceiling-.034,z,.193,.067,.193,wood);
     rod([u,H+.167,z],[u,ceiling-.05,z],.023,cord,6);
     for(const a of [-1,1])rod([u,H+a*.176,z],[u,H+a*.141,z],.129,brass,8,.159);
     for(let i=0;i<8;i++){
       const t=i*Math.PI/4;
       rod([u+.138*Math.cos(t),H-.16,z+.138*Math.sin(t)],[u+.138*Math.cos(t),H+.16,z+.138*Math.sin(t)],.012,wood,5);
     }
   }else{
     // Frosted glass beneath a spun metal shoulder; the wire joins a beam.
     box(u,ceiling-.035,z,.193,.067,.193,wood);
     rod([u,H+.116,z],[u,ceiling-.04,z],.021,cord,6);
     rod([u,H+.104,z],[u,H+.201,z],.153,brass,12,.052);
   }
   items.push({s:style,x,y,z:w,room,sourceY:H-.119});
 };
 let strength=0;
 const colored=palette.map(c=>new T.Color(c)),lightColor=new T.Color();
 const fixtures=[];
 const xyz=new T.Matrix4(),slots=[];
 for(let i=0;i<(low?2:4);i++){
   const L=new T.PointLight(0xffe0b0,0,5.6,2);
   L.name='兴化店铺 · 就近照明 '+(i+1);
   group.add(L);slots.push({L,id:null});
 }
 let dirty=true,last;
 const finish=()=>{
  // Three lightshade batches, built once after authoring all rooms.
  for(const [s,n] of forms.entries()){
   const form=n==='paper'?new T.CylinderGeometry(.149,.149,.303,8)
    :n==='spot'?new T.CylinderGeometry(.139,.139,.032,12)
    :new T.SphereGeometry(.14,low?9:14,low?5:8);
   const list=items.filter(o=>o.s===s);
   const gl=new T.InstancedMesh(form,new T.MeshBasicMaterial({color:palette[s],toneMapped:false}),list.length);
   gl.material.color.multiplyScalar(.91);gl.name='店铺灯罩 · '+n;
   for(const [i,lamp] of list.entries())gl.setMatrixAt(i,xyz.makeTranslation(lamp.x,lamp.y,lamp.z));
   group.add(gl);fixtures.push({gl,s});
  }
  dirty=true;
 };
 const roomWeight=(lamp,p)=>{
   const r=lamp.room,dx=p.x-r.x,dz=p.z-r.z;
   const u=dx*r.cs-dz*r.sn,v=dx*r.sn+dz*r.cs;
   if(Math.abs(u)>r.w*.5+.20||v<-r.d*.5-.26||v>r.d*.5+3.1)return 0;
   // Between two shop walls there is never a full-strength secondary room.
   // From the street the front cone blends across a three-metre band.
   if(v<=r.d*.5+.045)return 1;
   return zoneSmooth((3.1-(v-r.d*.5))/2.76)*zoneSmooth((r.w*.55-Math.abs(u))/(r.w*.3))*.82;
 };
 const update=(dt,position,mode)=>{
   if(!position)return;
   if(dirty||!last||last.x!==position.x||last.y!==position.y||last.z!==position.z||last.mode!==mode){
     last={x:position.x,y:position.y,z:position.z,mode};
     const ranked=items.map((a,id)=>{
       const distance=Math.hypot(a.x-position.x,a.z-position.z);
       const influence=position.y>4.6||mode==='tour'||mode==='arrival'?0:roomWeight(a,position)*zoneSmooth((8.4-distance)/3.2);
       return {id,a,influence,score:influence/(1+distance*.35)};
     }).filter(o=>o.score>.001).sort((a,b)=>b.score-a.score);
     for(const slot of slots){
       const found=ranked.findIndex(r=>r.id===slot.id);
       if(0<=found&&found<slots.length){
         slot.current=ranked[found];ranked[found].keep=true;
       }else slot.current=null;
     }
     const next=ranked.slice(0,slots.length).filter(r=>!r.keep);
     for(const slot of slots)if(!slot.current){
       slot.current=next.shift()??null;slot.id=slot.current?.id??null;
       if(slot.current){
         const q=slot.current.a;
         slot.L.position.set(q.x,q.sourceY,q.z);
         slot.L.color.copy(colored[q.s]);
         slot.L.distance=q.s===2?4.73:5.72;
       }
     }
     dirty=false;
   }
   for(const slot of slots){
     const n=slot.current;
     const target=n?(n.a.s===2?20:22)*(.83+.38*strength)*n.influence:0;
     slot.L.intensity+= (target-slot.L.intensity)*(1-Math.exp(-11*Math.max(dt,.001)));
   }
 };
 const setNight=t=>{
   if(Math.abs(strength-t)<.0002)return;
   strength=t;
   for(const {gl,s} of fixtures)gl.material.color.copy(lightColor.copy(colored[s]).multiplyScalar(.91+.37*t));
 };
 return {create,finish,update,setNight,items,slots};
}

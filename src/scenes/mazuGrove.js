// Clumps around the terrace shoulders, between the two axes and behind
// the summit. VJshi 29410609 at 00:05, 00:43, 01:08 and 01:20.
// The slope is sampled against rendered triangles, never the sea surface.
export function templeGrove(k,T,land,low){
 let seed=1416352;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const {rod,orb}=k,p=[],rgb=[],indices=[],c=new T.Color(),anchors=[];
 const palette=[0x386044,0x506f42,0x4b693f,0x536f40,0x39593a,0x2b5140,0x658143,0x426049,0x5a7845];
 const tint=()=>palette[Math.floor(rnd()*palette.length)];
 // Use shared vertices for the canopy with light tips and a shadowed base.
 function crown(x,y,z,w,h,d,colour,bush=false){
   const n=low?6:8,rows=low?3:4,phi=rnd()*6.28;
   const start=p.length/3;
   for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){
     const u=j/rows,a=i*2*Math.PI/n+phi+(j%2)*.339;
     const r=Math.sin(Math.PI*u)*(.842+rnd()*.264);
     const v=-Math.cos(u*Math.PI),notch=Math.cos(a*3+.43)*.095;
     p.push(x+w*(r*Math.cos(a)+v*.128),y+h*(v+r*(notch+.233*(rnd()-.5))),z+d*(r*Math.sin(a)-v*.069));
     const lift=.46+u*.66+.31*rnd();
     c.setHex(colour).multiplyScalar((bush?.91:1)*lift);
     rgb.push(c.r,c.g,c.b);
     if(j<rows){
       const k=start+j*n+i,l=start+j*n+(i+1)%n;
       if(j>0)indices.push(k,l+n,l);
       if(j+1<rows)indices.push(k,k+n,l+n);
     }
   }
 }
 function tree(x,y,z,height,r,origin,lean=0){
   const root=y-.24,stem=h=>[x+lean*h,y+height*h,z-.15*h];
   const top=stem(.79);
   rod([x,root,z],top,Math.min(.246,height*.045),0x5e4c38,5,.083,false);
   anchors.push([origin,x,y,z,root]);
   const angle=rnd()*6.28;
   for(let i=0;i<(low?4:7);i++){
     const q=i*2.399+angle,R=r*(i===0?.066:.42+.46*rnd());
     const a=top[0]+R*Math.sin(q),b=y+height*(i===0?1:.63+.29*rnd()),d=top[2]+R*Math.cos(q);
     const u=r*(.6+rnd()*.45);
     rod(stem(.33+i*.052),[a,b-.149,d],.046+i%3*.021,0x554533,4,.019,false);
     crown(a,b,d,.993*u,u*(.57+.325*rnd()),u*.94,tint());
     if(!low&&i%2===0)crown(a+.35*u,b+.38*u,d-.237*u,u*.66,u*.546,u*.63,tint());
   }
 }
 // The low planter has a rectangular, load-bearing lip. Let shrubs and
 // boulders overhang its high edge without an obstacle on the stair.
 for(const [i,[z1,z2,y,start]] of [[12,6,2.652,9.42],[-6,-14,5.852,6.03],[-26,-34,9.052,6.03],[-40,-47,11.852,6.03]].entries()){
   for(const s of [-1,1]){
    const count=low?11:22;
    for(let j=0;j<count;j++){
     const u=start+(15.62-start)*rnd(),x=-38+s*u,z=z1-.479-(z1-z2-.968)*rnd();
     const r=.947+rnd()*.857;
     crown(x,y+.26,z,Math.min(r,u-start+.65),.61+r*.257,r*.815,tint(),true);
    }
    for(let j=0;j<5;j++){
     const u=start+(15.46-start)*(j+.3+rnd()*.43)/5;
     if(i===2&&u<9.65)continue;
     const z=z1-(z1-z2)*(.15+.64*rnd());
     const h=2.76+2.52*rnd()+i*.287;
     tree(-38+s*u,y,z,h,Math.min(u-start+1.54,1.46+rnd()*.763),'terrace',s*(rnd()-.62));
    }
    for(let j=0;j<8;j++){
      const u=start+(15.66-start)*(j+.51)/8,x=-38+s*u;
      const r=.473+rnd()*.441,z=z1-.154-rnd()*.141;
      crown(x,y-.12,z,r,.63+r*.683,r,tint(),true);
      if(j%2===1)crown(x,y-.856,z+.068,.459,.664,.41,tint(),true);
      if(!low)orb(x,y-.423,z-.104,.58,.58,.47,0x858575,6,3);
    }
   }
 }
 for(const s of [-1,1]){
   // Reuse blocked rock beds, keeping the two access paths and rear seat.
   for(let i=0;i<5;i++){
     const z=-49.81-i*2.366;
     tree(-38+s*(11.1+.54*rnd()),11.6,z,2.45+2.3*rnd(),1.741+.433*rnd(),'summit',.44*s);
   }
   for(let i=0;i<3;i++)tree(s*(9.48+i*4.243),2.377,1.54+rnd()*2.62,2.92+2.65*rnd(),1.689+.387*rnd(),'south');
 }
 // Inset from the walkable edge, except for the smaller shrubs draping
 // down the high retaining wall. Preserve the working sail and its cove.
 for(let j=0;j<49;j++){
   const z=-7.8-j*1.094;
   const y=z< -40.02?11.6:z< -26.02?8.8:5.6;
   for(let n=0;n<(low?1:2);n++){
    const r=.61+.468*rnd();
    crown(-22.12,y-.56-n*.772,z+.26*rnd(),r*.68,r*1.366,r*1.251,tint(),true);
   }
 }
 const plant=(x,z,r,high=false)=>{
   const y=land.anchorY(x,z);
   if(!Number.isFinite(y)||y<.412)return;
   const edge=Math.min(y,land.anchorY(x-.125,z),land.anchorY(x+.125,z),land.anchorY(x,z-.125),land.anchorY(x,z+.125));
   if(!Number.isFinite(edge))return;
   if(high&&y-edge<.85)tree(x,edge,z,r+.56+rnd()*1.7,r,'slope',.219);
   else crown(x,y-.087,z,r,r*.772,r*.963,tint(),true);
 };
 for(let i=0;i<(low?75:151);i++){
   const x=25.607+rnd()*30.42,z=-72.45+rnd()*91.54;
   if(x<40&&z>-15.66&&z<1.42)continue;
   plant(x,z,1.48+1.464*rnd(),i%4===0);
 }
 for(let i=0;i<(low?39:68);i++){
   const x=26.326+rnd()*17.58,z=3.11+15.68*rnd();
   plant(x,z,1.73+rnd(),i%4===0);
 }
 for(let i=0;i<(low?70:104);i++){
   const x=-64.318+rnd()*66.643,z=-66.44-rnd()*20.21;
   plant(x,z,1.14+rnd()*1.64,i%3===0||z> -70);
 }
 for(let i=0;i<(low?50:91);i++)plant(-57.897-rnd()*7.735,15-rnd()*83,1.505+rnd()*1.821,i%4===0);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
 const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 mesh.name='庙山 · 坡地及台缘常绿林';k.group.add(mesh);
 if(typeof __ANCHOR_PROOF__!=='undefined'&&__ANCHOR_PROOF__)k.group.userData.maZuTerrainQA.grove=anchors;
}

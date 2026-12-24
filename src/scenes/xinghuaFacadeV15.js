/** Original exterior model details based on the relative profiles visible from Wenxian Road.
 * Transformed model coordinates are design units, not a measured site survey.
 */
const plaster=0x9d4c40,stone=0xaf9e89;

export function steppedEndWing(k,x,side,outerEdge){
 const {box,finishQuad}=k,back=4.178,front=6.657,w=4.44,half=w*.5,edge=side*(outerEdge-.002);
 // From the street the stone is the narrow foot of the red-faced platform,
 // not an uncovered grey castle wall. Wrap courses around the corner rather
 // than treating a return like a blank box with only a strip on its front.
 for(const [lo,hi,offset,colour] of [[-.015,.172,.075,0x9f907c],[.172,.529,.042,stone],[.529,5.581,0,plaster]]){
   const h=hi-lo,d=front-back+offset,mid=(lo+hi)*.5;
   box(x+side*offset*.3,mid,back+d*.5,w+offset*.6,h,d,colour);
   const cap=front+offset+.001,flank=edge+side*(offset*.6+.005);
   const kind=lo<.5?'granite':'brick';
   const v=kind==='brick'?h*.77:h*.48;
   const tint=kind==='brick'?0xd7aca0:0xc2b09e;
   finishQuad(kind,[x-half,lo,cap],[x+half,lo,cap],[x+half,hi,cap],[x-half,hi,cap],3.7,v,side*.37,lo*.53,tint);
   finishQuad(kind,[flank,lo,front+offset],[flank,lo,back],[flank,hi,back],[flank,hi,front+offset],2.055,v,side*.45,lo*.53,tint);
 }
 // Pale top coping caps the red wall; roofs above remain the existing
 // walkable tower assembly, with no change to the deck or entrance.
 box(x,5.575,5.396,4.476,.152,2.528,0xbcaa95);
}

export function wenxianSkyline(k,low){
 const {local,box,block}=k;
 // Keep the release's ground collision footprints. The blocks lie beyond
 // the old-town route; above its roofline their masses differ east to west.
 const parcels=[
  [-31.95,19.86,17.69,12.76,25.9,'office',0xcdc6b8],
  [-39.4,28.8,14.04,9.01,17.2,'office',0xd1cabc],
  [-33.6,4.23,11.2,9.46,33.64,'balcony',0xb7bbb4],
  [-26.7,-9.6,8.52,9.31,42.66,'balcony',0xc6c0b1],
  [-44.6,12.7,11.34,9.4,30.42,'plain',0xbbc0b8],
  [31.95,19.86,17.69,12.76,18.46,'plain',0xc5c5b9],
  [39.4,28.8,14.04,9.01,16.3,'office',0xbdb7a9],
  [33.6,4.23,11.2,9.46,36.64,'balcony',0xcdc9bf],
  [26.7,-9.6,8.52,9.31,39.66,'balcony',0xc3c6b9],
  [44.6,12.7,11.34,9.4,24.47,'plain',0xc4bda9]
 ];
 for(const [x,z,w,d,h,kind,tint] of parcels){
  const office=kind==='office',balcony=kind==='balcony',west=x<0;
  local(x,0,z,0,()=>{
   const base=office?3.77:2.99,baseH=office?5.15:3.72,floor=office?2.74:2.97;
   // Cheap batched solids, with actual facade relief/sills visible on an
   // oblique view. Original patterns are intentionally not named addresses.
   box(0,h/2,0,w,h,d,tint);
   box(0,baseH/2,d*.04,w+.107,baseH,d*1.082,office?0xa9a397:0xaca99c);
   box(0,h+.131,0,w+.123,.264,d+.123,0x918f80);
   box((west?-.17:.22)*w,h+.55,-d*.21,w*.23,.87,d*.27,0xa9a598);
   const count=west?Math.ceil(w/(office?2.48:2.67)):Math.ceil(w/(balcony?2.4:2.82));
   for(let f=0;f<Math.floor((h-base)/floor);f++){
    const y=base+(f+.51)*floor,zFront=d/2;
    if(office)box(0,y-floor*.47,zFront+.016,w+.107,.084,.257,0xb1a99a);
    for(let i=0;i<count;i++){
      const kw=(w-.32)/count,u=(i+.5-count/2)*(w-.32)/count;
      const paint=office?0xaca89b:0xafaea2;
      const glazing=[0x747c7a,0x868986,0x697678,0x838579][(i+f*(west?3:2)+(west?0:1))%4];
      const width=office?kw*.724:kw*.62;
      box(u,y,zFront+.014,width,floor*.52,.056,paint);
      box(u,y+.02,zFront+.059,width*.826,floor*.433,.042,glazing);
      if(!low||office||i%2===0)box(u,y-floor*.239,zFront+.08,width*.98,.074,.148,0xc0baac);
      if(balcony&&(i+(west?1:0))%3!==2){
       const face=zFront+.285;
       box(u,y-floor*.31,face,width*1.068,.134,.694,0xbeb9a8);
       box(u,y-floor*.133,face+.328,width*1.068,.279,.075,0x898f85);
       if(!low)box(u,y+floor*.035,face+.342,width*1.067,.053,.077,0xc6bfad);
      }
    }
   }
   for(const s of [-1,1])local(s*w/2,0,0,s*Math.PI/2,()=>{
    const columns=Math.max(2,Math.floor(d/2.93));
    for(let f=0;f<Math.floor((h-base)/floor);f++)for(let i=0;i<columns;i++){
     const y=base+(f+.51)*floor,u=(i+.5-columns/2)*d/columns;
     box(u,y,.019,office?1.38:1.04,floor*.455,.081,i===0&&balcony?0x8c938b:0x747e7b);
     if(!low&&(i+f)%3!==1)box(u,y-.67,.08,1.44,.076,.124,0xb7b2a5);
    }
   });
   // Kept from V14 where these parcels meet playable limits.
   if(z<45&&Math.abs(x)<32)block(0,0,w,d,x<0&&z===19.86?27.2:z===-9.6?42.66:h);
  });
 }
}

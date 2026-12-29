// County Lane surroundings. The top-down pass of 30837036, 02:11–02:48,
// shows modest, sometimes offset roof lights and short masonry gables.
// Fill the block between the shop backs and the streets of taller flats.
export function courtyardBlocks(k,low){
 const {local,box,flat,quad,tri,rod,finishQuad,block}=k;
 const brown=[0xe0c5b0,0xe9dace,0xffead4,0xd1c7bf,0xe6deda,0xd7c5bb];
 const shell=[0xb47454,0xdccbb3,0xb37b5f,0xe6d6c3,0xb6735d,0xb98e70];
 let seed=645;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function ridge(a,b,r=.083){
  rod(a,b,r,0xb9b1a1,low?4:6,r,false);
 }
 // Each strip turns in towards a piece of actual floor. Both roof planes
 // are held apart at the centre by the small, unobstructed sky opening.
 function span(x,y,z,w,d,t,h,j,turn=0){
  local(x,0,z,turn,()=>{
   const l=-w*.5,r=-l,q=-(d*.5),f=-q;
   const wall=shell[j%6];
   box(0,y*.5-.08,0,w,y+.16,d,wall);
   const l2=l-.109,r2=r+.109;
   const c=y+h;
   const tone=brown[(j+2)%6];
   for(const s of [-1,1]){
    const p=(f+.152)*s;
    finishQuad(j%13===0?'greyTile':'clayTile',[l2,c,t],[r2,c,t],[r2,y,p],[l2,y,p],
      w/1.68,Math.abs(t-p)*.537,j*.73,0,tone);
    box(0,y-.039,p,w+.247,.133,.154,0x604b3d);
    tri([s*r,y,q],[s*r,c,t],[s*r,y,f],wall);
    ridge([s*r,c+.054,t],[s*r,y+.043,p],.058);
    if(!low)for(let i=-2;i<=2;i++){
      const u=i*w*.179;
      quad([u-w*.059,y-.593,s*(f+.016)],[u+w*.059,y-.593,s*(f+.016)],
        [u+w*.059,y-1.793,s*(f+.016)],[u-w*.059,y-1.793,s*(f+.016)],0x57473c);
    }
   }
   ridge([l2,c+.043,t],[r2,c+.043,t]);
  });
 }
 for(const s of [-1,1]){
   // First eave is outside the playable strip. The two solid backs are
   // outside the shop walls but still meet the edge of the walking area.
   flat(s*30.83,.003,-8.1,18.29,63.84,0x887467);
   const start=22.44,end=38.41;
   block(s*(start+.35),-8.53,.7,62.376,5.95);
   for(let i=0;i<6;i++){
     const pitch=10.47,w=pitch-.49;
     const z=-34.87+i*pitch;
     const code=i+(s>0?5:0);
     const spacer=2.539+rnd()*1.61;
     const h=4.03+rnd()*2.55+(i%3===1?.87:0);
     const d=4.74+rnd()*1.52,left=start+d+.267,right=left+spacer;
     const outer=end-right,inner=w*.23;
     const peak=.68+rnd()*.949;
     span(s*(start+d/2),h,z,w,d,(rnd()-.5)*.81,peak,code,Math.PI/2);
     span(s*(right+outer/2),h+.825-rnd()*1.04,z,w,outer,(rnd()-.5)*1.2,1.67,code+2,Math.PI/2);
     for(const q of [-1,1]){
       const mid=z+q*(w/2-inner/2);
       span(s*(left+spacer/2),h-.47,mid,spacer-.283,inner-.225,0,.548,code+3);
     }
     // A separate lintel and a mottled floor can be seen at the bottom.
     flat(s*(left+spacer/2),.012,z,spacer,4.69,0x514a42);
     box(s*(left+spacer*.19),h*.63,z,.135,.156,4.649,0x6a4836);
   }
 }
}

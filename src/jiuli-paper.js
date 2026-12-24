const clip=x=>Math.max(0,Math.min(1,x));
export const scrollStops=[{text:'山色',value:.39},{text:'亭榭',value:.77},{text:'飞瀑',value:1}];
export function jiuliPaper(kind,onChange=()=>{}){
 const W=60,H=38,cells=new Uint8Array(W*H);let revealed=0,spread=0;
 function stamp(x,y){
  x=clip(x);y=clip(y);const cx=x*(W-1),cy=y*(H-1);
  for(let j=Math.max(0,Math.floor(cy-4));j<Math.min(H,cy+4.1);j++)for(let i=Math.max(0,Math.floor(cx-4));i<Math.min(W,cx+4.1);i++){
   const f=1-Math.hypot(i-cx,j-cy)/4;
   const value=Math.round(255*clip(f*2.85));
   const q=j*W+i,old=cells[q];
   if(value<=old)continue;
   revealed+=value-old;cells[q]=value;
  }
 }
 return {
  kind,cells,W,H,
  ratio:()=>kind==='rubbing'?revealed/(255*W*H):spread,
  spread:value=>{spread=clip(value);onChange();},
  brush(x,y,endX=x,endY=y){
   const n=Math.max(1,Math.ceil(Math.hypot((endX-x)*W,(endY-y)*H)*.77));
   for(let i=0;i<=n;i++)stamp(x+(endX-x)*i/n,y+(endY-y)*i/n);
   onChange();
  },
  fill(){cells.fill(255);revealed=255*W*H;spread=1;onChange()},
  reset(){cells.fill(0);revealed=spread=0;onChange()}
 };
}
// The artist's image is immutable. The sheet uses a sampled mask so new
// ink appears at the stamp, not as a linear screen wipe behind the pointer.
export function paperPainter(original,sheet,state){
 if(!original||!sheet)return ()=>{};
 const mask=document.createElement('canvas');mask.width=state.W;mask.height=state.H;
 const mc=mask.getContext('2d'),ctx=sheet.getContext('2d');
 const px=mc.createImageData(mask.width,mask.height);
 return ()=>{
   const {width:w,height:h}=sheet;
   ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,w,h);
   if(state.kind==='scroll'){ctx.drawImage(original,0,0,w,h);return;}
   for(let i=0;i<state.cells.length;i++)px.data[i*4+3]=state.cells[i];
   mc.putImageData(px,0,0);
   ctx.drawImage(original,0,0,w,h);
   ctx.globalCompositeOperation='destination-in';ctx.drawImage(mask,0,0,w,h);
   ctx.globalCompositeOperation='destination-over';
   ctx.fillStyle='#e9d8b4';ctx.fillRect(0,0,w,h);
   ctx.strokeStyle='#b7a77f';ctx.lineWidth=Math.max(2,w*.005);ctx.strokeRect(5,5,w-10,h-10);
   ctx.globalCompositeOperation='source-over';
 };
}

// Ink lives in paper space; the same UV chart follows the ribs at every fold.
export let design=[];
try{const a=JSON.parse(sessionStorage.getItem('pt.umbrella.ink.1'));if(Array.isArray(a)&&a.every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)))design=a.slice(-128)}catch{}
export function setDesign(a){
 design=a.slice(-128);try{sessionStorage.setItem('pt.umbrella.ink.1',JSON.stringify(design))}catch{}
}
export function paintInk(c,marks=design){
 for(const [x,y,flower] of marks){
  c.save();c.translate(x,y);c.rotate(Math.atan2(y,x));
  if(flower){
   for(let i=0;i<8;i++){
    c.rotate(Math.PI/4);c.strokeStyle='#2c4337';c.lineWidth=3;c.strokeRect(-7,-7,14,14);c.strokeRect(6,-7,14,14)
   }
  }else{
   c.fillStyle='#2c6248';c.beginPath();c.ellipse(6,-17,7,16,.75,0,Math.PI*2);c.fill();
   for(const p of [[-12,-4],[9,7],[-13,17]]){
    c.beginPath();c.arc(...p,12,0,Math.PI*2);c.fillStyle='#b91b2a';c.fill();
    c.strokeStyle='#821b1d';c.lineWidth=2;c.stroke();
    for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){c.fillStyle='#ff8960';c.fillRect(p[0]+i*6,p[1]+j*6,2,2)}
   }
  }
  c.restore()
 }
}
export function inkMap(T){
 const cv=document.createElement('canvas');cv.width=cv.height=512;const ctx=cv.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,512,512);ctx.translate(256,256);paintInk(ctx);
 const texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace;return texture
}

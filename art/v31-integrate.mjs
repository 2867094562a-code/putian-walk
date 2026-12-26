// Screened Poisson integration for a Blender tangent (+Y) normal field.
// Work in the image's top-first order. This makes dh/dx = -Nx/Nz and
// dh/drow = Ny/Nz. Never invert the green channel on the exported normal.
const vec=n=>new Float64Array(n);
function grid(w,h,wrap,screen){
  const n=w*h,left=new Int32Array(n),right=new Int32Array(n),up=new Int32Array(n),down=new Int32Array(n);
  for(let i=0;i<n;i++){
    const x=i%w,y=Math.floor(i/w);
    left[i]=x?i-1:wrap?i+w-1:i;
    right[i]=x+1<w?i+1:wrap?i-w+1:i;
    up[i]=y?i-w:wrap?i+n-w:i;
    down[i]=y+1<h?i+w:wrap?i-n+w:i;
  }
  const coarse=w>6&&h>6&&w%2===0&&h%2===0?grid(w/2,h/2,wrap,screen*4):null;
  const b=vec(n),u=vec(n),D=4+screen;
  function relax(passes){
    for(let a=0;a<passes;a++)for(let l=0;l<n;l++){
      const i=a&1?l:n-1-l;
      u[i]=(b[i]+u[left[i]]+u[right[i]]+u[up[i]]+u[down[i]])/D;
    }
  }
  function cycle(){
    if(!coarse){relax(52);return;}
    relax(4);coarse.u.fill(0);coarse.b.fill(0);
    // Four times the averaged residual gives the coarse-grid source.
    for(let i=0;i<n;i++){
      const j=(i%w>>1)+(i/w>>1)*coarse.w;
      coarse.b[j]+=b[i]-D*u[i]+u[left[i]]+u[right[i]]+u[up[i]]+u[down[i]];
    }
    coarse.cycle();
    const c=coarse.u;
    for(let i=0;i<n;i++){
      const x=i%w,y=Math.floor(i/w),j=(x>>1)+(y>>1)*coarse.w;
      const k=(x&1?coarse.right:coarse.left)[j],row=y&1?coarse.down:coarse.up;
      u[i]+=(9*c[j]+3*c[k]+3*c[row[j]]+c[row[k]])/16;
    }
    relax(4);
  }
  return {w,h,b,u,left,right,up,down,cycle};
}
function correlation(aa,bb,ab){
  return +((ab/Math.sqrt(Math.max(1e-12,aa*bb))).toFixed(4));
}
export function integrate(rgb,width,height,options={}){
  const {wrap=true,aspect=width/height,w=width,h=height,ox=0,oy=0,wavelength=180}=options;
  const {b,u,left,right,up,down,cycle}=grid(w,h,wrap,(2*Math.PI/wavelength)**2);
  const n=w*h,gx=vec(n),gy=vec(n),scaleX=aspect*h/w;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const k=3*((oy+y)*width+ox+x),i=y*w+x;
    const nz=Math.max(42,rgb[k+2]-127.5);
    gx[i]=-(rgb[k]-127.5)*scaleX/nz;gy[i]=(rgb[k+1]-127.5)/nz;
  }
  // Each edge contributes opposite finite differences to the two pixels.
  for(let i=0;i<n;i++){
    const r=right[i],d=down[i],dx=.5*(gx[i]+gx[r]),dy=.5*(gy[i]+gy[d]);
    b[i]-=dx+dy;b[r]+=dx;b[d]+=dy;
  }
  for(let i=0;i<5;i++)cycle();
  const sorted=u.slice().sort(),floor=sorted[Math.floor(.003*n)],cap=sorted[Math.floor(.997*n)];
  const range=Math.max(.0001,cap-floor);
  const data=Buffer.alloc(n);
  for(let i=0;i<n;i++)data[i]=Math.max(0,Math.min(255,Math.round(9+237*(u[i]-floor)/range)));
  let aa=0,bb=0,ab=0,cc=0,dd=0,cd=0,sum=0;
  for(let i=0;i<n;i++){
    const a=data[right[i]]-data[left[i]],c=data[down[i]]-data[up[i]];
    aa+=a*a;bb+=gx[i]**2;ab+=a*gx[i];cc+=c*c;dd+=gy[i]**2;cd+=c*gy[i];sum+=data[i];
  }
  return {data,range:+range.toFixed(4),mean:+(sum/(n*255)).toFixed(4),
    slopeMatch:[correlation(aa,bb,ab),correlation(cc,dd,cd)]};
}

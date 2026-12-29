// The 2025 orbit of the pagoda shows a lower square pavement, a pair of
// steles and a stream beyond the hedge. Keep the 7.5 m pilgrimage ring free.
const c=10.4,edge=8.56,drop=.45,stairWidth=1.72,tread=.32;
export function courtLevel(x,z){
  const u=Math.abs(x-c),v=Math.abs(z),inset=edge-Math.max(u,v);
  if(inset<=0)return 0;
  if(Math.min(u,v)<stairWidth&&inset<2*tread)return inset<tread?-.15:-.30;
  return -drop;
}

export function towerCourt(T,K){
  const {box,quad,ashlar,block,shade,beam,stone,cyl,low}=K;
  let state=2129;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const slab=[0xc9c4af,0xc6c0ae,0xc0bfaf,0xd1c9b6,0xbab5a4];
  const center=[0xada28a,0xb3a48d,0xbaad93,0xafa491,0xb7a28c];
  function pave(x0,x1,z0,z1,y,palette){
    const nx=Math.max(1,Math.round((x1-x0)/1.56)),nz=Math.max(1,Math.round((z1-z0)/.93));
    box((x0+x1)/2,y-.14,(z0+z1)/2,x1-x0,.26,z1-z0,0x7a705e);
    for(let j=0;j<nz;j++){
      const a=z0+j*(z1-z0)/nz+.008,b=z0+(j+1)*(z1-z0)/nz-.008;
      const w=(x1-x0)/nx;
      for(let i=0;i<=nx;i++){
        const x=x0+w*(i-(j%2)*.5),l=Math.max(x0,x)+.008,r=Math.min(x1,x+w)-.008;
        if(r>l)quad([l,y,a],[l,y,b],[r,y,b],[r,y,a],palette[Math.floor(rand()*palette.length)],'paving');
      }
    }
  }
  pave(-22,22,-24.5,-edge,0,slab);
  pave(-22,22,edge,30.5,0,slab);
  pave(-22,c-edge,-edge,edge,0,slab);
  pave(c+edge,22,-edge,edge,0,slab);
  pave(c-edge,c+edge,-edge,edge,-drop,center);
  const face=(i,r,s,y)=>[[c+s,y,r],[c+r,y,-s],[c-s,y,-r],[c-r,y,s]][i];
  for(let i=0;i<4;i++){
    const band=(r,s,y,w,h,d,color)=>ashlar(...face(i,r,s,y),w,h,d,color,i*Math.PI*.5);
    for(const side of [-1,1]){
      const span=edge-stairWidth;
      const mid=side*(edge-span*.5);
      band(edge+.10,mid,-.25,span,.5,.204,0x867961);
      band(edge+.13,mid,.006,span,.058,.268,0xb7af94);
      band(edge-.018,mid,-.421,span,.064,.068,0x736955);
      for(let j=0;j<6;j++)band(edge+.002,side*(stairWidth+span*(j+.5)/6),-.199,span/6-.024,.285,.041,j%2?0x9a8e73:0x92836a);
    }
    for(let j=0;j<2;j++){
      const h=.15*(2-j),r=edge-tread*(j+.5);
      band(r,0,-drop+h/2,stairWidth*2,h,tread,j?0xb4a990:0xc6b696);
      band(r-tread/2+.012,0,-drop+h-.025,stairWidth*2,.048,.063,0xd0c3a9);
    }
  }
  shade(c,-drop,0,7.7,7.7,.53);
  shade(c-.74,-drop,-.92,7.26,7.4,.24);
  // The current stele and an earlier pale marker stand together by a corner.
  // Use the monument name only rather than fabricating a historical text.
  for(const [i,x] of [15.98,17.04].entries()){
    const z=7.72,w=i?.54:.78,h=i?1.41:1.18;
    ashlar(x,-drop+.114,z,w+.23,.228,.447,i?0x91816e:0x68635a);
    ashlar(x,-drop+.21+h*.5,z,w,h,.186,i?0xbfb29c:0x373634);
    if(i)ashlar(x,-drop+.21+h,z,w-.095,.077,.17,0xc4b699);
    shade(x,-drop,z,.74,.44,.31);
    block(x,z,w+.24,.45,-drop,h+.2);
    if(typeof document==='undefined')continue;
    const canvas=document.createElement('canvas');canvas.width=128;canvas.height=512;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=i?'#554936':'#e7b491';ctx.textAlign='center';ctx.font='bold 72px SimSun,serif';
    Array.from('释迦文佛塔').forEach((v,j)=>ctx.fillText(v,64,91+j*92));
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const label=new T.Mesh(new T.PlaneGeometry(.25,h*.85),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
    label.position.set(x,-drop+.21+h*.5,z+.096);K.group.add(label);
  }
  // Rectangular hedge beds broken at the cross paths. Their end points sit
  // outside the tower circuit and the gate-to-hall walking axis.
  function hedge(x,z,w,d){
    ashlar(x,.071,z,w,.141,d,0x9d9984);
    box(x,.289,z,w-.095,.35,d-.10,0x47622e);block(x,z,w,d,0,.72);
    const n=Math.ceil(Math.max(w,d)/.32);
    for(let j=0;j<n;j++){
      const t=(j+.5)/n-.5;
      stone(x+t*(w>d?w:0),.47+rand()*.065,z+t*(w>d?0:d),.39,.24+.06*rand(),.38,
        [0x748939,0x587634,0x80923e,0x698835][Math.floor(rand()*4)],j);
    }
  }
  for(const side of [-1,1]){
    hedge(5.448,side*10.87,5.156,.79);
    hedge(15.98,side*10.87,5.41,.79);
  }
  hedge(20.07,0,.83,19.24);
  for(let j=0;j<10;j++){
    const z=-8.86+j*1.97;
    const h=1.63+rand()*.47;
    cyl(20.07,.84,z,.075,1.6,0x4e4029);
    for(let m=0;m<3;m++)stone(20.07,1.03+h*(.23+.16*m),z,.59-.1*m,h*(.37-.04*m),.63-.102*m,[0x274f39,0x376244,0x517544][m],j);
  }
  for(let j=0;j<=12;j++){
    const z=-10.2+j*1.7;
    ashlar(21.66,.48,z,.166,.97,.164,0xb4b19b);
    ashlar(21.66,1.009,z,.231,.121,.225,0xdacfb6);
    if(j<12)for(const y of [.17,.84])ashlar(21.66,y,z+.85,.119,.126,1.69,0xc7bea7);
  }
  block(21.66,0,.21,20.48,0,1.12);
  // Embanked channel in the eastern gap. It remains beyond the play boundary.
  const point=(x,y,z)=>[x+Math.max(0,-21-z)**1.47*.024,y,z];
  const rows=[[21.78,.02],[22.42,.09],[23.74,-.38],[30.11,-.38],[31.52,.086],[35.89,.104],[36.21,-.213]];
  for(let j=0;j<30;j++){
    const z=-59+3*j;
    for(let i=0;i<rows.length-1;i++){
      const a=rows[i],b=rows[i+1];
      quad(point(...a,z),point(...a,z+3),point(...b,z+3),point(...b,z),[0xaeab95,0x818177,0x326162,0x8c8b7e,0xbcb6a5,0x789553][i]);
    }
    if(z<-26)continue;
    ashlar(31.7,.16,z+1.5,.33,.17,3,0x978b75);
    for(let m=0;m<5;m++){
      const u=24.3+rand()*5.1,v=z+.3+rand()*2.47;
      const length=.36+rand()*1.07;
      quad(point(u,-.368,v),point(u+.22,-.368,v+.026),point(u+.15,-.368,v+length),point(u-.04,-.368,v+length*.56),m%2?0x47756e:0x356765);
    }
  }
  for(let j=0;j<12;j++){
    const z=-23+j*4.56;
    if(Math.abs(z-8)<3)continue;
    cyl(36.29,1.7,z,.16,3.8,0x564334);
    for(let m=0;m<4;m++)stone(36.29+Math.sin(m*2.4),3.24+rand()*1.49,z+Math.cos(m*2.4),1.67,1.86,1.7,m%2?0x35603b:0x527545,m);
  }
  for(const z of [8.35]){
    ashlar(27.1,.14,z,11.12,.31,2.42,0xb8ac91);
    for(const dz of [-1.12,1.12]){
      for(let j=0;j<10;j++)ashlar(22.1+j*1.14,.72,z+dz,.148,.93,.15,0xc0baa8);
      ashlar(27.1,1.2,z+dz,10.35,.135,.166,0xb8b397);
    }
  }
  for(let i=0;i<11;i++){
    const x=43+rand()*7.7,z=-54+i*7.68,h=5.3+rand()*5.6;
    box(x,h/2-.15,z,7.9,h,6.73,i%3?0xd5c6ac:0xcca38e);
    for(const side of [-1,1])quad([x-4.4,h,z+side*3.76],[x+4.4,h,z+side*3.76],[x+4.4,h+1.27,z],[x-4.4,h+1.27,z],i%3?0xa65339:0x776e5c);
    for(let j=0;j<3;j++)for(let m=0;m<2;m++)box(x-3.968,h-.98-m*2.86,z-2.39+j*2.28,.053,1.29,1.02,0x46534d);
  }
}

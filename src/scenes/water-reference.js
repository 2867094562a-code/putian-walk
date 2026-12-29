import {batchSurface} from './water-form.js';

const mix=(a,b,t)=>a+(b-a)*t;
const inks={
  rock:['#5b6356','#6d6c5a','#666451','#77735e','#535a4f','#82745e'],
  pier:['#897e68','#827967','#797666','#928771','#a19882','#6c6b61'],
  mud:['#605942','#635e49','#685e48','#635940','#6e675a'],
  moss:['#465b40','#516a43','#537048','#6b754c']
};
function roller(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
const sample=(rand,arr)=>arr[Math.floor(rand()*arr.length)];

function wedge(tiles,ring,yTop,floor,crown,colors,rand,riven=false,cap=null){
  // A counterclockwise XZ ring points down in Three's Y-up world. Keep
  // both banks outward-facing so normalBias always moves toward daylight.
  const inward=ring.reduce((area,[x,z],i)=>{
    const [X,Z]=ring[(i+1)%ring.length];
    return area+x*Z-z*X;
  },0)>0;
  function face(a,b,c,d,col,flip){
    tiles.push(inward?[a,c,b,d,col,flip]:[a,b,c,d,col,flip]);
  }
  const center=ring.reduce(([x,z],[a,b])=>[x+a/ring.length,z+b/ring.length],[0,0]);
  const top=ring.map(([x,z],i)=>[mix(x,center[0],.085),yTop+.04*(rand()-.5),mix(z,center[1],.12)]);
  const lip=ring.map(([x,z])=>[x,yTop-crown,z]);
  const bottom=ring.map(([x,z])=>[mix(x,center[0],-.033),floor,mix(z,center[1],-.039)]);
  const near=ring.map(([x,z],i)=>[mix(x,center[0],.16),yTop+(cap?.027:.018*(i%3)),mix(z,center[1],.15)]);
  const mid=[center[0],yTop+.029,center[1]];
  for(let i=0;i<ring.length;i++){
    const j=(i+1)%ring.length, col=sample(rand,colors);
    if(riven){
      // A low chamfer follows the perimeter of each stone rather than
      // adding mesh objects. Original foundation, all deck levels and ends
      // remain exactly where they were in V17.
      const nib=k=>[mix(bottom[k][0],lip[k][0],.73),mix(floor,lip[k][1],.68),mix(bottom[k][2],lip[k][2],.73)];
      const a=nib(i),b=nib(j);
      face(bottom[i],bottom[j],a,b,col,j%2===0);
      face(a,b,lip[i],lip[j],col,i%2===0);
    }else face(bottom[i],bottom[j],lip[i],lip[j],col,j%2===0);
    face(lip[i],lip[j],top[i],top[j],col,i%2===0);
    face(top[i],top[j],near[i],near[j],cap||col);
    const base=sample(rand,colors);
    face(near[i],near[j],mid,null,cap||base);
  }
}
function footprint(rand,x,z,rx,rz,a,kind=6){
  const cs=Math.cos(a),sn=Math.sin(a);
  return Array.from({length:kind},(_,i)=>{
    const t=i*Math.PI*2/kind,d=.78+rand()*.28, u=Math.cos(t)*rx*d,v=Math.sin(t)*rz*d;
    return [x+u*cs-v*sn,z+u*sn+v*cs];
  });
}
function tab(tiles,[x,y,z],[X,Y,Z],w,W,col){
  const d=Math.hypot(X-x,Z-z)||1,nx=(Z-z)/d,nz=-(X-x)/d;
  tiles.push([[x+nx*w,y,z+nz*w],[X+nx*W,Y,Z+nz*W],[x-nx*w,y,z-nz*w],[X-nx*W,Y,Z-nz*W],col]);
}
export function jiuliFieldDetail(T,k,low,{mainFoot,sideFoot}){
  const rand=roller(5531027), beds=[], cracks=[], rushing=[];
  // Gallery 005/073: weathered, angular boulders enter the pool below both
  // falls. The faster tail runs around them and down the narrower gap.
  const groups=[[-6.3,-13.1,2.1,3.8,13],[9.2,-17.2,2.9,5.9,13],[-5.7,-6.5,2.6,3.0,12],
   [9.44,-6.39,2.35,2.7,10],[-.75,-5.24,2.2,1.65,7],[4.35,-3.62,2.8,.74,8],[-1.9,-2.36,1.1,.24,4]];
  for(const [x,z,rx,rz,count] of groups)for(let i=0;i<(low?Math.ceil(count*.79):count);i++){
    const px=x+(rand()-.5)*rx*1.6,pz=z+(rand()-.5)*rz*1.6;
    const r=.29+rand()*1.04,s=.57+rand()*.66, h=(i%5===0?.73:.01)+rand()*.67;
    const colors=i%5===2&&h>.34?inks.moss:inks.rock;
    wedge(beds,footprint(rand,px,pz,r,r*s,.64+rand()*.81),-1.28+h,-1.62,.06+rand()*.11,colors,rand);
    if(i%4===0){
      const look=rand()-.5,q=px+look*r*.81;
      tab(cracks,[q,-1.252+h,pz-r*.24],[q+.35*r,-1.253+h,pz+r*.18],.019,.008,'#343c34');
    }
    if(i%3===0) tab(rushing,[px+r*.51,-1.216,pz-.62],[px+r*.35,-1.216,pz+r*.91],.082,.27,'#88a79d');
  }
  for(const [x,z] of [[-2.65,-7.07],[3.27,-5.73],[4.48,-4.76],[6.62,-6.96]]){
    const n=low?8:14;
    for(let i=0;i<n;i++){
      const d=(i/n-.5)*2.34,X=x+d,Z=z+.28*Math.sin(d*1.7);
      tab(rushing,[X,-1.216,Z],[X+.37*Math.sin(d*1.2),-1.216,Z+.78+rand()*.95],.056+rand()*.05,.03+rand()*.09,
        sample(rand,['#819c93','#94afa6','#b0c5ba','#a1b7ab']));
    }
  }
  batchSurface(T,k.group,'霞客谷 · 潭沿块石与浅滩',beds,{land:'cliff',low});
  batchSurface(T,k.group,'薄片溪岩 · 矿物裂纹',cracks);
  const wake=batchSurface(T,k.group,'水绕乱石 · 出潭流向',rushing,{water:'ravineTail'});

  // Billboard textures are procedural. The opaque sprays still move behind
  // these soft low mist pockets, which expand downstream from the impact.
  const size=64, rgba=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=(y*size+x)*4,u=(x+.5)/size*2-1,v=(y+.5)/size*2-1;
    const g=Math.max(0,1-u*u-v*v), m=.75+.25*Math.sin(u*11+Math.cos(v*10)*1.69)*Math.cos(v*12);
    rgba[i]=249;rgba[i+1]=253;rgba[i+2]=252;rgba[i+3]=Math.round(155*g*g*m);
  }
  const tex=new T.DataTexture(rgba,size,size);tex.colorSpace=T.SRGBColorSpace;
  tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
  const n=low?5:9,puffs=[];
  for(const [x,z,sw,high,force] of [[mainFoot[0],mainFoot[1],4.7,2.43,1],[sideFoot[0],sideFoot[1],1.93,1.15,.52]]){
    for(let i=0;i<n;i++){
      const mat=new T.SpriteMaterial({map:tex,color:0xdfede8,opacity:.35,transparent:true,depthWrite:false,rotation:(rand()-.5)*.49});
      const obj=new T.Sprite(mat);
      obj.userData.waterSpecular=true;obj.userData.photoIgnore=true;obj.renderOrder=2;
      k.group.add(obj);
      puffs.push({x:x+(rand()-.5)*sw,z:z+rand()*1.21,seed:rand(),w:1.09+rand()*sw*.89,h:high*(.53+rand()*.48),obj,force});
    }
  }
  let light=1;
  const tick=t=>{
    wake(t);
    for(const {x,z,seed,w,h,obj,force} of puffs){
      const q=(t*(.13+.097*seed)+seed)%1,f=Math.sin(Math.PI*q);
      obj.position.set(x+Math.sin(t*.8+seed*21)*.32,-1.17+h*(.31+.48*q),z+q*(1.68+1.28*seed));
      obj.scale.set(w*(.67+q*.57),h*(.78+q*.73),1);
      obj.material.opacity=(.10+.35*f)*force*light;
    }
  };
  tick.setNight=t=>{light=1-.78*t;};
  return tick;
}

// Keep the flat footpath readable through the layered cutwaters without
// flattening the downstream noses. Split at the path edges so adjacent
// triangles arrive at exactly the same height instead of leaving slivers.
function crestClearance(tiles){
  const inner=.865,outer=1.085,out=[];
  const bands=[-outer,-inner,inner,outer];
  function split(poly,x){
    const left=[],right=[];
    for(let i=0;i<poly.length;i++){
      const p=poly[i],q=poly[(i+1)%poly.length],a=p[0]-x,b=q[0]-x;
      (a<0?left:right).push(p);
      if((a<0)!==(b<0)){
        const u=a/(a-b),v=[x,mix(p[1],q[1],u),mix(p[2],q[2],u)];
        left.push(v);right.push(v);
      }
    }
    return [left,right];
  }
  function tuck([x,y,z]){
    const fade=(Math.abs(x)-inner)/(outer-inner);
    return [x,fade>=1?y:Math.min(y,-.03+Math.max(0,fade)*.45),z];
  }
  function emit(row,col){
    const p=row.map(tuck);
    for(let i=1;i+1<p.length;i++){
      const [a,b,c]=[p[0],p[i],p[i+1]];
      const [x,y,z]=b.map((n,j)=>n-a[j]),[X,Y,Z]=c.map((n,j)=>n-a[j]);
      if(Math.hypot(y*Z-z*Y,z*X-x*Z,x*Y-y*X)>1e-9)out.push([a,b,c,null,col]);
    }
  }
  for(const row of tiles){
    const [a,b,c,d,col,flip]=row,v=d?[a,b,c,d]:[a,b,c];
    if(v.every(p=>p[1]<=-.03)||v.every(p=>p[0]<=-outer)||v.every(p=>p[0]>=outer)){
      out.push(row);continue;
    }
    const tris=!d?[v]:flip?[[a,b,d],[a,d,c]]:[[a,b,c],[b,d,c]];
    for(let p of tris){
      for(const x of bands){
        let part;[part,p]=split(p,x);emit(part,col);
      }
      emit(p,col);
    }
  }
  return out;
}

export function mulanFieldApron(T,k,low,{near,far,span,n}){
  const rand=roller(510583), all=[], braces=[],deck=[],joints=roller(901217);
  const fresh=['#9f9787','#ada894','#b2ac99','#958f82','#b3b09e'];
  const stained=['#676354','#757263','#595748','#85816e','#716959'];
  // On-site reporting corroborates the key reading of the footage: stone
  // nosings face the upstream side, and short columns secure the downstream pier tails.
  for(let i=0;i<=n;i++){
    const z=near-span*i,w=.435+rand()*.104;
    const age=.044*Math.sin(i*1.61)+.029*Math.sin(i*.52);
    const shoulder=.12*Math.sin(i*.8+.36)+.065*Math.cos(i*1.76);
    // One header alternates with a pair of stretchers. The front faces
    // step independently but overlap vertically, retaining a masonry core.
    for(let row=0;row<5;row++){
      const crest=.144-row*.207+age+.017*Math.sin(i*.94+row*.79);
      const front=1.66+row*.41+rand()*.207+shoulder+.158*Math.sin(i*3.79+row*6.8);
      const root=-.64-row*.2;
      const split=.257+.412*joints();
      const offset=.057*Math.sin(i*2.52+row*3.45),width=w+.013*row;
      const tone=row<2?inks.pier:stained;
      const stone=(l,r,X,L,cap)=>{
        const edge=l+(r-l)*(.42+.11*rand());
        const dl=.06+.111*joints(),dr=.076+.194*joints();
        const ring=[[L,z+l],[X-dl,z+l],[X+.017,z+l+.078],[X+cap,z+edge],
          [X-.031,z+r-.059],[X-dr,z+r],[L,z+r]];
        wedge(all,ring,crest,crest-.253,.021+rand()*.034,tone,rand,!low||row<2,tone[(row+3*i)%tone.length]);
      };
      if((row+i)%3===0){
        const cut=offset+(split*2-1)*width;
        stone(-width+offset,cut-.009,front,root,.063);
        stone(cut+.009,width+offset,front-.263+rand()*.12,root,.079);
      }else{
        const seam=root+(front-root)*(.46+.109*Math.sin(i*1.8+row*2.82));
        stone(-width+offset,width+offset,seam+.035,root,.031);
        stone(-width+offset-.032,width+offset+.023,front,seam,.082+rand()*.14);
      }
    }
    if(i<n){
      // A smaller dry central slab with independently fitted edge stones.
      // The full deck stays level throughout the walkable strip.
      const end=z-span;
      const left=-.52-.134*joints(),right=.52+.14*joints();
      const corners=[[-.864,left],[left,right],[right,.864]];
      for(let j=0;j<3;j++){
        const [a,b]=corners[j];
        const count=j===1?1:2+(i+j)%2;
        for(let m=0;m<count;m++){
          const l=a+.007,r=b-.007,f=end+m*span/count+.008,v=end+(m+1)*span/count-.008;
          const n=.025+.043*joints();
          const foot=[[l+n,f],[r-n,f],[r,f+n],[r,v-n],[r-n,v],[l+n,v],[l,v-n],[l,f+n]];
          wedge(deck,foot,-.029-.007*joints(),-.242,n*.531,j===1?fresh:stained,joints,false,sample(joints,j===1?fresh:stained));
        }
      }
    }
    // Braced little posts are outside the narrow passage, biased toward
    // the downstream tail and kept below the player's sight line.
    const posts=i%4===0?3:2;
    for(let j=0;j<posts;j++){
      const x=.94+j*.38+shoulder,z0=z+(j%2?-.135:.124);
      const widths=.086+(j%2)*.014;
      const ends=[[x-widths,z0-.071],[x+.094,z0-.061],[x+.085,z0+.087],[x-widths+.011,z0+.076]];
      wedge(braces,ends,.22-j*.078+age,-.192,.042,inks.pier,rand);
    }
    // Upstream pointed stone noses stay low so calm retained water reads clearly.
    // Two deeper courses reach below the minimum selectable headwater.
    for(let row=0;row<5;row++){
      const h=.042-row*.254+age*.53;
      const u=-2.412-row*.267-.214*rand()-.168*Math.cos(.8*i);
      const tip=z+shoulder*.33+.044*(rand()-.5);
      const ring=[[-.875,z-w],[u+.59,z-w*.95],[u+.267,z-w*.67],[u,tip],[u+.186,z+w*.51],[u+.574,z+w*.97],[-.89,z+w]];
      wedge(all,ring,h,h-.29,.027+rand()*.022,row?stained:inks.pier,rand,!low,(row?stained:inks.pier)[(row+i)%5]);
    }
  }
  batchSurface(T,k.group,'陂墩 · 长条面石与镶边',deck,{land:'bank',low});
  batchSurface(T,k.group,'陂墩 · 条石分层与圭头迎水',crestClearance(all),{land:'bank',low});
  batchSurface(T,k.group,'陂墩尾部 · 加固小石柱',braces,{land:'bank',low});

  // Gallery 059: the actual foot of the weir is one coupled strip of lower
  // terraces with raised rectangular armour panels, not detached islands.
  const slabs=[], seams=[], terraces=[9.91,11.02,12.41,14.18,16.14,18.42,20.72,22.94,25.15];
  const panels=[[-26.14,18.54,11.31,20.31],[-51.63,18.75,11.52,20.65]];
  // Neighbouring slabs share irregular joints. The bevels and small height
  // differences make dark seams without cutting triangular holes to water.
  const per=low?32:54,length=(near-far)/per,joint=roller(9106);
  const grid=terraces.map((x,j)=>Array.from({length:per+1},(_,i)=>[
    x+(j===0?0:(joint()-.5)*(j===terraces.length-1?.075:.188)),
    near-i*length+(i===0||i===per?0:(joint()-.5)*.19)
  ]));
  for(let j=0;j<terraces.length-1;j++){
    const [x,X]=terraces.slice(j,j+2);
    for(let i=0;i<per;i++){
      const z=near-(i+.5)*length;
      const raised=panels.find(([C,D,xA,xB])=>Math.abs(C-z)<D*.5 && x<xB && X>xA);
      const y=-1.869-.043*j+rand()*.024+(raised?.14:0)+.013*Math.sin(i*.52+j*.25);
      const yLow=y-(raised?.257:.11);
      const ring=[grid[j][i+1],grid[j+1][i+1],grid[j+1][i],grid[j][i]];
      const wash=raised?(i%4===0?inks.mud:inks.pier):(i%5===1?inks.pier:inks.mud);
      wedge(slabs,ring,y,yLow,raised?.052:.022,wash,rand,!!raised&&!low,wash[(i*5+j*3)%wash.length]);
      if(raised && (j===0||Math.abs(raised[0]-z)>raised[1]*.5-length*1.02)) {
        const c='#777763';
        tab(seams,[x+.06,y+.031,z-length*.36],[X-.05,y+.036,z-length*.36],.021,.031,c);
      }
    }
  }
  for(const [z,d,x,X] of panels) {
    for(const s of [-1,1])k.beam([x,-1.63,z+d*.5*s],[X,-1.756,z+d*.5*s],.188,'#7c7d6a',.111,'wetstone');
    k.beam([X,-1.756,z-d*.5],[X,-1.756,z+d*.5],.174,'#74786a',.111,'wetstone');
  }
  batchSurface(T,k.group,'石砌跌水台 · 连片护坦与方形加固区',slabs,{land:'bank',low});
  batchSurface(T,k.group,'护坦下游积水石缝',seams);
}

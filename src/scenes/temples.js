import {buildSurfaces} from '../materials/surfaces.js';
// Original low-poly construction kit, in metres. Only rigid repeated pieces are instanced.
// No external font, textures, models, or network requests.
export function templeKit(T, low, seed) {
  const group = new T.Group(), colliders = [], batches = new Map(), skins = new Map();
  const shadePos=[],shadeRGBA=[];
  const random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pick = arr => arr[Math.floor(random()*arr.length)];
  const up = new T.Vector3(0,1,0), pivot = new T.Object3D();
  const color = new T.Color();
  function add(key,make,x,y,z,w,h,d,c,rot=0) {
    if(!batches.has(key)) batches.set(key,{geo:make(),items:[]});
    pivot.position.set(x,y,z);
    if(typeof rot==='number') pivot.rotation.set(0,rot,0); else pivot.quaternion.copy(rot);
    pivot.scale.set(w,h,d); pivot.updateMatrix();
    batches.get(key).items.push([pivot.matrix.clone(),c]);
  }
  function box(x,y,z,w,h,d,c,rot=0) {
    add('box',()=>new T.BoxGeometry(1,1,1),x,y,z,w,h,d,c,rot);
  }
  function ashlar(x,y,z,w,h,d,c,rot=0) {
    add('cutstone',()=>new T.BoxGeometry(1,1,1),x,y,z,w,h,d,c,rot);
  }
  function timber(x,y,z,w,h,d,c,rot=0){
    add('cedar',()=>new T.BoxGeometry(1,1,1),x,y,z,w,h,d,c,rot);
  }
  function pillar(x,y,z,r,h,c) {
    add('column',()=>new T.CylinderGeometry(1,1,1,low?10:16),x,y,z,r,h,r,c);
  }
  // Two tiny, tileable material studies. Grayscale is in linear space; pigments
  // come from the instances. Their independent seeds keep paths invariant.
  function finishMap(wood=false) {
    const n=low?128:256,data=new Uint8Array(4*n*n);
    let state=wood?0x4ab8d79:0x431d745;
    const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
    const f=new Float32Array(n*n);
    for(let i=0;i<f.length;i++)f[i]=rand()-.5;
    const blend=(a,b,t)=>a+(b-a)*t;
    function noise(x,y,period){
      const i=x|0,j=y|0,u=x-i,v=y-j,mask=period-1;
      const a=j*n,b=((j+1)&mask)*n,k=(i+1)&mask;
      return blend(blend(f[a+i],f[a+k],u),blend(f[b+i],f[b+k],u),v);
    }
    for(let i=0;i<n*n;i++){
      const u=i%n/n,v=(i/n|0)/n,a=noise(u*4,v*4,4),b=noise(u*16,v*16,16);
      let value;
      if(wood){
        const vein=u*28+Math.sin(v*6.283+u*12.566)*.27+a*.73;
        value=226+Math.sin(vein*6.283)*11+Math.sin(vein*12.566)*6+f[i]*19+a*22+b*11;
      }else{
        const p=rand();
        value=225+f[i]*34+26*a+27*b+21*noise(u*64,v*64,64)+(p<.045?-49:p>.97?32:0);
      }
      const k=i*4;
      data[k]=data[k+1]=data[k+2]=Math.min(255,value);data[k+3]=255;
    }
    const t=new T.DataTexture(data,n,n,T.RGBAFormat);
    t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2;t.needsUpdate=true;
    return t;
  }
  function stone(x,y,z,w,h,d,c,rot=0) {
    add('rock',()=>new T.DodecahedronGeometry(1),x,y,z,w,h,d,c,rot);
  }
  function cyl(x,y,z,r,h,c,top=r,n=8,rot=0) {
    const k=+(top/r).toFixed(4);
    add('cyl'+n+':'+k,()=>new T.CylinderGeometry(k,1,1,n),x,y,z,r,h,r,c,rot);
  }
  function beam(a,b,w,c,square=false) {
    const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]), len=v.length();
    if(len<.0001)return;
    const q=new T.Quaternion().setFromUnitVectors(up,v.normalize());
    const p=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];
    if(square) box(...p,2*w,len,2*w,c,q); else cyl(...p,w,len,c,w,6,q);
  }
  function quad(a,b,c,d,hex,skin='carving',tileUV=null) {
    if(!skins.has(skin))skins.set(skin,{pos:[],colors:[],tex:[]});
    const {pos,colors,tex}=skins.get(skin);
    color.set(hex);
    const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],m=d[0]-a[0],n=d[1]-a[1],r=d[2]-a[2],
      nx=Math.abs(v*r-w*n),ny=Math.abs(w*m-u*r),nz=Math.abs(u*n-v*m);
    const p0=nx>ny&&nx>nz?2:0,p1=ny>=nx&&ny>=nz?2:1;
    for(const j of [0,1,2,0,2,3]) {
      const p=[a,b,c,d][j];
      pos.push(...p);colors.push(color.r,color.g,color.b);
      if(tileUV)tex.push(...tileUV[j]);else tex.push(p[p0]*.77,p[p1]*.77);
    }
  }
  function tileMap() {
    const size=low?96:192, rgba=new Uint8Array(size*size*4);
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      const u=(i+.5)/size,v=(j+.5)/size;
      const row=(u*8)%1;
      const ridge=(.5+.5*Math.cos((row-.37)*Math.PI*2))**.60;
      // Grey tile overlaps and dark channels follow the roof fall, not
      // world-planar stone texture. Both axes repeat without a hard seam.
      const overlap=(.5+.5*Math.cos(v*12*Math.PI))**34;
      const tone=229+13*ridge-42*(1-ridge)**3-27*overlap+6*Math.sin(8*Math.PI*u+2*Math.PI*v)+4*Math.sin(94*Math.PI*u)*Math.cos(122*Math.PI*v);
      const k=(j*size+i)*4;
      rgba[k]=rgba[k+1]=rgba[k+2]=Math.round(tone);rgba[k+3]=255;
    }
    const map=new T.DataTexture(rgba,size,size);
    map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
    map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.anisotropy=low?1:4;
    map.needsUpdate=true;
    return map;
  }
  // Soft baked contact shadows share one geometry. The lighting stays cheap
  // on phones and roofs cast no giant realtime shadow maps.
  function shade(x,y,z,rx,rz,a=.38) {
    const n=low?16:24,p=(j,r)=>[x+Math.cos(j*2*Math.PI/n)*rx*r,y+.024,z+Math.sin(j*2*Math.PI/n)*rz*r];
    function add(p,t){shadePos.push(...p);shadeRGBA.push(.03,.025,.02,a*t);}
    for(let j=0;j<n;j++){
      const A=p(j,.57),B=p(j+1,.57),C=p(j,1),D=p(j+1,1);
      add([x,y+.024,z],1);add(A,.84);add(B,.84);
      add(A,.84);add(C,0);add(D,0);
      add(A,.84);add(B,.84);add(D,0);
    }
  }
  function block(x,z,w,d,bottom=-2,top=40) {
    colliders.push({min:[x-w/2,bottom,z-d/2],max:[x+w/2,top,z+d/2]});
  }
  function finish() {
    const surface=buildSurfaces(T,low);
    const mat=new T.MeshLambertMaterial(),rockMap=finishMap(),grain=finishMap(true);
    const granite=surface('granite',{map:rockMap}),cedar=surface('wood',{map:grain});
    for(const [key,{geo,items}] of batches) {
      const surface=key==='cutstone'?granite:(key==='cedar'||key==='column')?cedar:mat;
      const mesh=new T.InstancedMesh(geo,surface,items.length);
      mesh.name='court/'+key;
      items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.set(c));});
      mesh.computeBoundingSphere(); mesh.receiveShadow=true;
      group.add(mesh);
    }
    for(const [skin,{pos,colors,tex}] of skins) {
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
      const params={vertexColors:true,map:skin==='roof'?tileMap():rockMap,side:T.DoubleSide};
      const mat=skin==='roof'?surface('templeRoof',params):skin==='paving'
        ?surface('granite',params):new T.MeshLambertMaterial(params);
      const mesh=new T.Mesh(geo,mat);
      mesh.name='courtyard/'+skin;mesh.receiveShadow=true;group.add(mesh);
    }
    if(shadePos.length){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(shadePos,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(shadeRGBA,4));
      const material=new T.MeshBasicMaterial({transparent:true,vertexColors:true,side:T.DoubleSide,depthWrite:false});
      material.forceSinglePass=true;
      const ao=new T.Mesh(geo,material);ao.name='courtyard/contact-shade';group.add(ao);
    }
    return {group,colliders};
  }
  function pavement(x,y,z,w,d,cols,rows,tones) {
    box(x,y-.14,z,w,.25,d,0x897d6d);
    const dx=w/cols,dz=d/rows;
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const l=x-w/2+i*dx+.009, r=l+dx-.018, f=z-d/2+j*dz+.009,b=f+dz-.018;
      quad([l,y,f],[l,y,b],[r,y,b],[r,y,f],pick(tones),'paving');
    }
  }
  // Flat-sided overlapping silhouettes, kept off the navigable rectangle.
  function hills(palette,southRoadEdge=0) {
    for(let layer=0;layer<2;layer++)for(let i=0;i<22;i++) {
      const a=i/22*Math.PI*2+layer*.14,r=62+layer*42+random()*15;
      const h=12+random()*18+layer*18;
      const x=Math.sin(a)*r,z=Math.cos(a)*r*(Math.cos(a)<0?1.82:1),w=19+random()*10,d=18+random()*9,c=pick(palette);
      const localClear=southRoadEdge&&z>0&&Math.abs(x)<59?Math.max(z,southRoadEdge+d*1.25):z;
      stone(x,-6,localClear,w,h,d,c,a);
    }
  }
  function tree(x,y,z,h,conifer=false,solid=true) {
    if(solid)block(x,z,h*.116,h*.116);
    const bark=conifer?0x604636:0x71503c;
    cyl(x,y+h*.29,z,h*.055,h*.59,bark,h*.0275,7);
    if(conifer) {
      for(let i=0;i<4;i++){
        const r=h*(.25-i*.038);
        cyl(x,y+h*(.46+i*.136),z,r,h*.345,[0x204c40,0x275b47,0x39725a,0x54835b][i],0,8,i);
      }
    } else {
      // Draw the same random sequence at either quality. The next tree bed,
      // including its collision box, must not move when changing quality.
      for(let i=0;i<8;i++) {
        const a=i*2.4,r=i===0?0:h*(.17+random()*.2);
        const X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r,Y=y+h*(1-r/h*.92+random()*.12);
        const crown=pick([0x346649,0x4f7845,0x6a8b48,0x65894b,0x437553]),tip=pick([0x719643,0x7d9950,0x698a40]);
        if(low&&i>=5) continue;
        beam([x,y+h*.35,z],[X,Y-h*.046,Z],h*.024,bark);
        stone(X,Y,Z,h*.31,h*.248,h*.28,crown,a);
        if(!low)stone(X,Y+h*.078,Z,h*.27,h*.2,h*.24,tip,a+.2);
      }
    }
  }
  function lantern(x,y,z,k=1,externalCore=false) {
    shade(x-.26*k,y,z-.19*k,1.14*k,.89*k,.36);
    cyl(x,y+.12*k,z,.55*k,.24*k,0x978e7d);
    cyl(x,y+.68*k,z,.23*k,.95*k,0xb6ab93,.18*k);
    cyl(x,y+1.23*k,z,.47*k,.2*k,0xb9ae96);
    if(!externalCore)box(x,y+1.6*k,z,.53*k,.62*k,.53*k,0xffd789);
    for(const h of [1.32,1.59,1.89])box(x,y+h*k,z,.59*k,.036*k,.59*k,0x76513a);
    for(const a of [-1,1])for(const b of [-1,1])box(x+a*.27*k,y+1.6*k,z+b*.27*k,.09*k,.65*k,.09*k,0x5c5b4b);
    cyl(x,y+2*k,z,.66*k,.32*k,0x675f53,.165*k,4,Math.PI/4);
    stone(x,y+2.25*k,z,.13*k,.17*k,.13*k,0x9f9680);
    block(x,z,k,k);
  }
  // Swept ridge and eaves; six bands approximate the concave traditional profile.
  function roof(x,y,z,w,d,h,tiles=0x46534d,trim=0x84432c,crest=0xc99b5b,openCeiling=false) {
    const N=low?8:14,M=low?4:6;
    for(const side of [-1,1]) {
      const at=(u,v)=>[x+u*w*.5*(1-v*.19), y+h*(v**1.8+.235*(Math.abs(u)**5)*(1-v*.41)), z+side*d*.5*(1-v)];
      const tilesN=Math.ceil(w/(low?.64:.397));
      for(let j=1;j<tilesN;j++) {
        const u=(2*j/tilesN)-1,base=at(u,0);
        const start=[base[0],base[1]-.015,base[2]+side*.19];
        const end=at(u,.16);
        beam(start,end,.075,tiles);
        if(!low)beam(start,[start[0],start[1],start[2]+side*.02],.046,crest);
      }
      for(let i=0;i<N;i++){
        const a=2*i/N-1,b=2*(i+1)/N-1;
        for(let j=0;j<M;j++){
          const v=j/M,t=(j+1)/M;
          const uv=(u,r)=>[u*w*.5*.31,r*Math.hypot(d*.5,h)*.38];
          quad(at(a,v),at(b,v),at(b,t),at(a,t),tiles,'roof',[uv(a,v),uv(b,v),uv(b,t),uv(a,t)]);
          if(!low||i%2===0)beam(at(a,v),at(a,t),.044,tiles);
        }
        beam(at(a,0),at(b,0),.102,trim,true);
        beam(at(a,0).map((v,j)=>v+(j===1?.108:0)),at(b,0).map((v,j)=>v+(j===1?.108:0)),.047,crest);
        if(side===1)beam(at(a,1),at(b,1),.115,crest);
      }
      for(const end of [-1,1]){
        for(let j=0;j<M;j++){
          const p=at(end,j/M),q=at(end,(j+1)/M);
          beam(p,q,.091,crest);
          quad(p,q,[q[0],y-.02,q[2]],[p[0],y-.02,p[2]],trim,'trim');
        }
        const p=at(end,1);
        if(side===1)beam(p,[p[0]+end*.53,p[1]+.46,p[2]],.115,crest);
      }
    }
    if(!openCeiling)box(x,y-.065,z,w*.94,.16,d*.97,trim);
  }
  function plaque(text,x,y,z,w,h) {
    box(x,y,z,w+.14,h+.14,.12,0xdbad60);
    box(x,y,z+.055,w,h,.07,0x272d2a);
    if(typeof document==='undefined')return;
    const c=document.createElement('canvas'); c.width=768; c.height=192;
    const ctx=c.getContext('2d'); if(!ctx)return;
    ctx.fillStyle='#252d28'; ctx.fillRect(0,0,768,192);
    ctx.font='bold 142px serif'; ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle='#ffd78c';ctx.fillText(text,384,100,730);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    m.position.set(x,y,z+.096); group.add(m);
  }
  return {low,group,colliders,random,pick,box,ashlar,timber,pillar,shade,stone,cyl,beam,quad,block,finish,pavement,hills,tree,lantern,roof,plaque};
}

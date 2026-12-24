// Demonstration pieces built for the virtual trail. Nothing is applied to an artefact.
function workbench(K,x,y,z,w,d) {
  const {block,shade,timber,ashlar,box}=K;
  for(const s of [-1,1]){
    timber(x+s*w*.39,y+.421,z,.184,.838,d*.815,0x603422);
    ashlar(x+s*w*.39,y+.099,z,.318,.198,d*.876,0x988772);
    box(x+s*w*.39,y+.637,z,.216,.063,d*.862,0xd19c44);
  }
  timber(x,y+.366,z,w*.812,.156,.143,0x874329);
  timber(x,y+.808,z,w,.189,d,0x854728);
  box(x,y+.871,z,w+.012,.027,d+.012,0xdeac60);
  block(x,z,w+.04,d+.05);shade(x-.137,y,z-.32,w*.735,d*1.07,.38);
}

// Draw the two paper states from a polar rosette, irregular fibre and a double rule.
// This CPU pass runs only at build time; manipulating the print needs no re-uploads.
function rubbingMap(T,low,ink){
  const n=low?256:512,data=new Uint8Array(4*n*n);
  let seed=1337;
  for(let i=0;i<n*n;i++){
    const u=((i%n)+.5)*2/n-1,v=((i/n|0)+.5)*2/n-1;
    const r=Math.hypot(u,v),a=Math.atan2(v,u);
    const m=Math.max(Math.abs(u),Math.abs(v));
    const petal=Math.cos(a*8),inner=Math.cos(a*8+Math.PI);
    const ridge=(f,d,w)=>Math.abs(f-d)<w;
    const ornament=ridge(r,.735,.02)||ridge(r,.812,.009)||ridge(r,.146,.017)||
      ridge(m,.923,.015)||ridge(m,.865,.008)||ridge(r,.29+.17*inner,.017)||
      ridge(r,.454+.205*petal,.022)||(r<.112&&r>.061)||
      (r>.762&&r<.792&&Math.sin(a*48)>.05)||
      (Math.hypot(Math.abs(u)-.71,Math.abs(v)-.71)<.091);
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const f=seed/4294967296;
    const dark=ink&&!ornament&&f>.023;
    const col=dark?[28,42,44]:[239,224,190];
    for(let k=0;k<3;k++)data[i*4+k]=Math.min(255,col[k]+(f-.45)*(dark?41:22));
    data[i*4+3]=255;
  }
  const map=new T.DataTexture(data,n,n);
  map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
  return map;
}

function inkTable(T,K,actions,motions){
  const {group,box,ashlar,beam,low}=K,x=-9.23,z=20.53,y=1.844;
  workbench(K,x,0,z,2.52,1.12);
  ashlar(x,y,z,1.98,1.98,.202,0x696b5d);
  for(const s of [-1,1]){
    box(x+1.032*s,y,z,.158,2.08,.22,0x623320);
    box(x,y+1.003*s,z,2.27,.102,.259,0xa67634);
    beam([x+s*1.026,.93,z+.41],[x+s*1.026,1.58,z],.05,0x673829,true);
  }
  // Geometric low relief remains visible when the paper is rolled up.
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4,b=a+Math.PI/8;
    const at=(t,c,h)=>[x+Math.sin(t)*c,y+Math.cos(t)*c,z+h];
    for(const s of [-1,1]){
      K.quad(at(a,.123,.114),at(a+.24*s,.431,.198),at(a,.715,.127),at(a,.489,.233),s<0?0xcdc0a3:0x9c947e);
      K.quad(at(b,.081,.12),at(b+.22*s,.312,.176),at(b,.456,.136),at(b,.277,.243),s<0?0xdcc9a2:0xbdb6a4);
    }
    beam(at(a,.842,.132),at(a+Math.PI/4,.842,.132),.027,0xe9d2a8);
  }
  const paper=(printed,depth)=>{
    const plane=new T.Mesh(new T.PlaneGeometry(1.84,1.84),new T.MeshLambertMaterial({map:rubbingMap(T,low,printed)}));
    plane.position.set(x,y,z+depth);plane.visible=false;group.add(plane);return plane;
  };
  const blank=paper(false,.248),ink=paper(true,.254);
  const bar=new T.Mesh(new T.CylinderGeometry(.065,.065,2.255,12),new T.MeshLambertMaterial({color:0x733e29}));
  bar.rotation.z=Math.PI/2;bar.position.set(x,y+.926,z+.308);group.add(bar);
  const tamp=new T.Mesh(new T.SphereGeometry(.116,12,8),new T.MeshStandardMaterial({color:0x252c2c}));
  tamp.visible=false;group.add(tamp);
  let mode=0,sheet=0,paint=0;
  actions.push({position:[x,1.65,z+3.26],title:'花纹拓印台',radius:3.85,hint:'过山门向左，沿院边石径走到拓印花板前。',label:()=>['覆上宣纸','扑墨显纹','收起拓片'][mode],
    activate(){mode=(mode+1)%3;return ['拓片已收。可以重新观察花纹。','纸已覆上，再操作一次扑墨。','观察墨色和留白。看看凹处的留白和凸处的墨纹。'][mode];}});
  motions.push(dt=>{
    const goal=Number(mode>0),print=Number(mode===2);
    if(Math.abs(sheet-goal)+Math.abs(paint-print)<.00001)return;
    const travel=(x,target,speed)=>x+T.MathUtils.clamp(target-x,-dt*speed,dt*speed);
    const display=(plane,k)=>{
      plane.visible=k>.0001;
      plane.scale.y=Math.max(.0001,k);plane.position.y=y+.92*(1-k);
      plane.material.map.repeat.y=k;plane.material.map.offset.y=1-k;
    };
    sheet=travel(sheet,goal,1.55);
    paint=Math.min(sheet,travel(paint,print,print?.684:1.55));
    display(blank,sheet);display(ink,paint);
    bar.position.y=y+.934-1.865*sheet;
    tamp.visible=mode===2&&paint>0&&paint<1;
    tamp.position.set(x+Math.sin(paint*37)*.791,y+.905-1.81*paint,z+.37);
  });
}

function lotusStudy(T,K,H,actions,motions){
  const {group,cyl}=K;
  // A folded, tapered patch anchored at the base can open without scaling.
  const positions=[],colors=[];
  const point=(u,t)=>[u*.176*Math.sin(t*Math.PI)**.72,t*.845,.124*Math.sin(t*Math.PI)*(1-u*u)+.168*t*t];
  for(let j=0;j<6;j++)for(let i=0;i<4;i++){
    const t=j/6,Tp=(j+1)/6,u=i*.5-1,U=u+.5;
    for(const [a,b] of [[u,t],[U,t],[U,Tp],[u,t],[U,Tp],[u,Tp]]){
      positions.push(...point(a,b));
      const c=new T.Color(0xffefd7).lerp(new T.Color(0xcf4d68),b*b*.979);colors.push(c.r,c.g,c.b);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const petals=new T.InstancedMesh(geo,mat,6*24);petals.frustumCulled=false;group.add(petals);
  const roots=[];
  for(const s of [-1,1])for(const [X,Z,h,k] of [[3.384,-60.44,.44,1],[5.16,-62.59,.23,.785],[6.582,-59.68,.29,.905]]){
    const x=s*X,y=H+.427+h;
    roots.push([x,y,Z,k]);cyl(x,H+.377+h*.5,Z,.036,h+.146,0x427458,.036,6);
    cyl(x,y+.089*k,Z,.179*k,.12*k,0xf6bb3f,.179*k,12);
    for(let j=0;j<8;j++)K.stone(x+.116*k*Math.cos(j*.7854),y+.146*k,Z+.116*k*Math.sin(j*.7854),.024,.041,.023,0xb07427);
  }
  const dummy=new T.Object3D();dummy.rotation.order='YXZ';
  function bloom(f){
    roots.forEach(([x,y,z,k],index)=>{
      for(let j=0;j<24;j++){
        const a=j*Math.PI/4+(j>>3)*Math.PI/8,ring=j>>3;
        dummy.position.set(x+.143*k*Math.sin(a),y,z+.143*k*Math.cos(a));
        dummy.rotation.set(.059-ring*.128+f*(1.243-ring*.347),a,0,'YXZ');
        dummy.scale.setScalar(k*(1-.09*ring));dummy.updateMatrix();
        petals.setMatrixAt(24*index+j,dummy.matrix);
      }
    });
    petals.instanceMatrix.needsUpdate=true;
  }
  bloom(0);
  let open=false,k=0;
  actions.push({position:[0,H+1.65,-60.88],title:'后池莲花',radius:4.57,hint:'由殿堂任一侧门绕到后院，面向莲池。',label:()=>open?'合拢莲瓣':'看莲花开放',
    activate(){open=!open;return open?'两池六朵莲花同时绽开。':'花瓣正缓缓合拢。';}});
  motions.push(dt=>{
    const target=Number(open);if(Math.abs(target-k)<.0005)return;
    k=T.MathUtils.damp(k,target,2.18,dt);bloom(k);
  });
}

function joinery(T,K,base,actions,motions){
  const x=-7.76,z=-10.64;
  workbench(K,x,base,z,3.257,2.119);
  const timber=0x9a4f26;
  for(const s of [-1,1]){
    K.timber(x+s*.936,base+1.12,z,.312,.431,.562,0x724022);
    K.box(x+s*.936,base+1.247,z,.329,.038,.571,0xcca55c);
    K.timber(x+s*.869,base+1.711,z,1.113,.756,.625,timber);
    K.box(x+s*1.398,base+1.711,z,.051,.77,.641,0xca8b3e);
  }
  K.timber(x,base+1.522,z,.625,.378,.625,timber);
  const loose=new T.Group();K.group.add(loose);loose.position.set(x,base+1.711,z);
  const geo=new T.BoxGeometry(1,1,1),mat=new T.MeshLambertMaterial({color:0xce9349});
  for(const s of [-1,0,1]){
    const piece=new T.Mesh(geo,mat);
    piece.position.set(0,s===0?.19:0,s*.799);
    piece.scale.set(.611,s===0?.374:.756,s===0?.638:.96);loose.add(piece);
  }
  // End-grain and a pair of brass edging straps are carried by the moving beam.
  const metal=new T.MeshStandardMaterial({color:0x9d5423,metalness:.16,roughness:.6});
  const rings=new T.InstancedMesh(new T.TorusGeometry(1,.036,4,24),metal,4);
  for(let i=0;i<4;i++){
    const r=.065+.053*i;
    rings.setMatrixAt(i,new T.Matrix4().makeScale(r,r*1.251,.071).setPosition(-.022+.004*i,.028,1.282));
  }
  loose.add(rings);
  const studs=new T.InstancedMesh(geo,metal,4);
  for(let j=0;j<4;j++)studs.setMatrixAt(j,new T.Matrix4().makeScale(.622,.768,.041).setPosition(0,0,(j<2?1:-1)*(.87+j%2*.246)));
  loose.add(studs);
  let stage=0,lift=1,slide=.642;
  loose.position.y+=lift;loose.position.x+=slide;
  actions.push({position:[x-2.214,base+1.65,z+3.493],radius:4.22,title:'木作合榫台',hint:'从山门前行，经过两侧莲池，在左手木作台观察榫卯。',label:()=>['横移对槽','落梁合榫','提梁复位'][stage],
    activate(){stage=(stage+1)%3;return ['木梁再次分离，留意两根梁上的缺口朝向。','两道槽口对正。再按一次，观察合榫。','上下各让出半厚，两根木梁合在同一平面。'][stage];}});
  motions.push(dt=>{
    const y=Number(stage!==2),offset=stage===0?.642:0;
    if(Math.abs(lift-y)+Math.abs(slide-offset)<.0001)return;
    if(stage!==0||lift>.97)slide=T.MathUtils.damp(slide,offset,6,dt);
    if(stage!==2||slide<.01)lift=T.MathUtils.damp(lift,y,6,dt);
    loose.position.set(x+slide,base+1.711+lift,z);
  });
}

export function addCraft(T,K,mountain,base,shrine,actions,motions){
  if(mountain){
    joinery(T,K,base,actions,motions);
  } else {
    inkTable(T,K,actions,motions);
    lotusStudy(T,K,shrine.H,actions,motions);
  }
}

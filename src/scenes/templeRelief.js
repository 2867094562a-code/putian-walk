// Reusable hand-drawn relief profiles, expressed directly as triangles for one
// instanced pass per profile. No texture or historical figure is copied.
export function leafProfile(T,low) {
  const pos=[],index=[],n=low?5:9,w=low?4:6;
  for(let j=0;j<=n;j++){
    const t=j/n,r=.013+.997*Math.sin(Math.PI*t)**.73*(1.12-.251*t);
    for(let i=0;i<=w;i++){
      const u=i/w*2-1;
      pos.push(r*u,t*2-1,r*(1-Math.abs(u)**1.43)-t*t*.31);
      if(i<w&&j<n){
        const a=j*(w+1)+i;
        index.push(a,a+1,a+w+1,a+w+1,a+1,a+w+2);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setIndex(index);geo.computeVertexNormals();return geo;
}

export function altarCraft(T,K,H,z,entry,isMountain){
  const {group,cyl,stone,beam,box,timber,low,shade}=K;
  const gold=0xe0aa51,bronze=isMountain?0x885327:0x487268,walnut=0x5b291c;
  const candles=[],lights=[];
  // A pair of pierced metal flower stands and a separate row of offering lamps.
  const shapes=new Map();
  function turn(name,x,y,z,profile,color,k=1){
    if(!shapes.has(name)){
      const pts=profile.map(([r,y])=>new T.Vector2(r,y));
      shapes.set(name,{geo:new T.LatheGeometry(pts,low?12:22),list:[]});
    }
    shapes.get(name).list.push([x,y,z,color,k]);
  }
  const vase=[[0,0],[.17,0],[.17,.071],[.131,.083],[.111,.16],[.159,.214],[.234,.29],[.269,.429],[.238,.558],[.126,.648],[.101,.753],[.16,.842],[.16,.89],[.106,.882],[.085,.76],[.083,.69],[0,.69]];
  const lamp=[[0,0],[.188,0],[.191,.046],[.116,.076],[.06,.146],[.132,.218],[.065,.276],[.05,.406],[.091,.461],[.179,.483],[.26,.555],[.285,.622],[.237,.624],[.174,.563],[0,.518]];
  // Vases sit in the intervals between the lotus bases, leaving the central sight line open.
  for(const s of [-1,1]){
    for(const a of [2.41,7.115]){
      const x=a*s,Z=z+1.527,base=H+.851;
      turn('bottle',x,base,Z,vase,bronze);
      for(const [r,h] of [[.155,.054],[.273,.421],[.129,.649],[.168,.854]])cyl(x,base+h,Z,r,.032,gold,r,12);
      for(let j=0;j<5;j++){
        const d=j-2,b=Math.cos(j*2.14),top=[x+d*.177,base+1.633-.104*Math.abs(d),Z+b*.129];
        beam([x,base+.741,Z],top,.017,0x557252);
        stone(...top,.112,.127,.106,0xffd49f);
        for(let i=0;i<5;i++){
          const a=i*Math.PI*.4;
          stone(top[0]+Math.cos(a)*.081,top[1]+.085,top[2]+Math.sin(a)*.08,.067,.112,.069,isMountain?0xe79060:0xf7cbcc,a);
        }
      }
    }
    for(const x of [1.32,3.54,5.92,7.658]){
      const p=[s*x,H+.855,z+2.037],k=x===7.658?1.44:.896;
      turn('oil-lamp',...p,lamp,0xcc8637,k);
      candles.push([p[0],p[1]+k*.762,p[2]]);
    }
  }
  const metal=new T.MeshStandardMaterial({roughness:.43,metalness:.27,side:T.DoubleSide});
  for(const [key,{geo,list}] of shapes){
    const object=new T.InstancedMesh(geo,metal,list.length);
    list.forEach(([x,y,z,c,k],i)=>{
      object.setMatrixAt(i,new T.Matrix4().makeScale(k,k,k).setPosition(x,y,z));
      object.setColorAt(i,new T.Color(c));
    });
    object.name='供台 / '+key;group.add(object);
  }
  // Carved timber valance: two different compositions share the same structural span.
  for(const [h,c] of [[7.378,gold],[7.512,walnut],[7.657,gold]])timber(0,H+h-(isMountain?0:1.97),z+.249,16.566,.132,.808,c);
  for(let i=-13;i<=13;i++){
    const x=i*.595,dd=isMountain?0:1.97;
    const h=(isMountain?.326:.247)+(1+Math.cos(i*Math.PI/4))*.133;
    timber(x,H+7.328-dd-h*.5,z+.548,.592,h,.189,isMountain?0x9d3023:0x326255);
    const pt=(a,b)=>[x+a,H+7.376-dd-h+b,z+.661];
    beam(pt(-.295,.06),pt(0,-.106),.029,gold,true);beam(pt(.295,.06),pt(0,-.106),.029,gold,true);
    stone(...pt(0,.104),.082,.139,.058,0xf1c878);
    if(i%4===0){
      cyl(x,H+7.031-dd-h,z+.64,.027,.419,gold,.027,6);
      cyl(x,H+6.769-dd-h,z+.64,.089,.215,isMountain?0x8e3727:0xdca344,.089,8);
    }
  }
  for(const sign of [-1,1]){
    const x=sign*8.331;
    timber(x,H+4.193,z-.739,.453,7.35,.483,walnut);
    for(const h of [.445,.713,.933,5.909,6.11,6.288,7.253])box(x,H+h,z-.739,.564,.113,.586,gold);
    for(let j=0;j<5;j++){
      const y=H+1.51+j*.94;
      box(x,y,z-.484,.312,.794,.068,bronze);
      for(const s of [-1,1]){
        beam([x,H+1.217+j*.94,z-.43],[x+s*.119,y,z-.43],.024,gold,true);
        beam([x,H+1.804+j*.94,z-.43],[x+s*.119,y,z-.43],.024,gold,true);
      }
    }
  }
  for(const sign of [-1,1]){
    for(const Z of [entry+1.56,entry-3.02,entry-8.31,entry-13.82]){
      const x=sign*(Z>entry?5.66:6.37),dd=isMountain?0:1.75;
      lights.push([x,H+5.253-dd,Z]);
      for(let j=0;j<10;j++){
        const a=j*Math.PI/5;
        cyl(x+.415*Math.sin(a),H+5.253-dd,Z+.415*Math.cos(a),.019,.854,gold,.019,6);
      }
      if(Z>entry)beamTag(x,H+4.758-dd,Z,1.06,4.504-dd);
    }
  }
  if(isMountain)beamTag(0,H+7.049,entry-9,3.32,6.97);
  function beamTag(x,y,z,radius,height){
    const anchor=new T.Object3D();
    anchor.name='殿堂 / 照明锚点';anchor.position.set(x,y,z);
    anchor.userData.beam={radius,height,color:0xffbc62};group.add(anchor);
  }
  shade(0,H+.051,z+2.702,9.135,1.332,.532);
  const flames=new T.InstancedMesh(new T.LatheGeometry([[0,-.142],[.054,-.074],[.048,.033],[0,.148]].map(p=>new T.Vector2(...p)),8),new T.MeshBasicMaterial({color:0xffcf63}),candles.length);
  const lanterns=new T.InstancedMesh(new T.CylinderGeometry(.41,.41,.863,10),new T.MeshBasicMaterial({color:0xffe6aa}),lights.length);
  const halo=new T.InstancedMesh(new T.SphereGeometry(1,10,7),new T.MeshBasicMaterial({color:0xffac37,transparent:true,opacity:.08,depthWrite:false,blending:T.AdditiveBlending}),candles.length+lights.length);
  candles.forEach((v,i)=>{flames.setMatrixAt(i,new T.Matrix4().makeTranslation(...v));halo.setMatrixAt(i,new T.Matrix4().makeScale(.143,.222,.143).setPosition(...v));});
  lights.forEach((v,i)=>{lanterns.setMatrixAt(i,new T.Matrix4().makeTranslation(...v));halo.setMatrixAt(candles.length+i,new T.Matrix4().makeScale(.625,.731,.625).setPosition(...v));});
  group.add(flames,lanterns,halo);
  const a=new T.Color(0xf6d499),b=new T.Color(0xffcd6b);
  return t=>{lanterns.material.color.copy(a).lerp(b,t);halo.material.opacity=.085+t*.244;};
}

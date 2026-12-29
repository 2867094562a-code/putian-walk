import {reliefRock} from '../materials/bedrock.js';
import {buildSurfaces} from '../materials/surfaces.js';
import {animateWater} from './water-motion.js';
// Original low-poly landscape kit. Batch static pieces by shape, not by colour.
export function kit(T, seed, low) {
  const group = new T.Group(), batches = new Map(), frames = [];
  const rng = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
  const pick = arr => arr[Math.floor(rng() * arr.length)];
  const cache = new Map(), temp = new T.Object3D();
  // Tile-sized textures generated once. The seed is deliberately independent of the
  // placement RNG, so adding a surface detail never moves a trail or a tree.
  function grain(wood) {
    const w=low?160:320,h=wood?w/2:w,rgba=new Uint8Array(4*w*h);
    let s=wood?287:39;
    const random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
    const slabs=Array.from({length:64},random);
    for(let j=0;j<h;j++) for(let i=0;i<w;i++){
      const u=(i+.5)/w,v=(j+.5)/h,k=(j*w+i)*4;
      const edge=Math.min(u,v,1-u,1-v),n=random();
      let light=0;
      if(wood) {
        const slant=v*14+Math.sin(7*u+v*5)*.11+.17*Math.sin(3*u+v*20);
        const line=Math.sin(slant*6.28+.5*Math.sin(26*u+v*24));
        light=217+8*line+14*n+17*slabs[Math.floor(v*64)]-(line>.89?22:0);
        if(Math.min(v,1-v)<.068)light-=20;
        if(Math.min(v,1-v)<.021)light-=57;
        if(Math.min(Math.abs(u-.065),Math.abs(u-.935))<.055)light-=7;
      } else {
        const wave=.5*Math.sin(14*u+9*v)+.25*Math.sin(10*v-6*u)+.18*Math.sin(55*u+33*v);
        light=209+20*wave+34*n+(n>.94?20:0)-(n<.075?70:0);
        if(edge<.047)light-=13;
        if(edge<.018)light-=44;
        if(v>.962&&v<.976)light+=33;
        if(edge<.16 && wave<-.39)light-=19;
      }
      light=Math.min(255,Math.max(32,light));
      rgba[k]=light;rgba[k+1]=light;rgba[k+2]=light;rgba[k+3]=255;
    }
    const tex=new T.DataTexture(rgba,w,h);
    tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
    tex.anisotropy=low?1:4;tex.needsUpdate=true;
    return tex;
  }
  function leaf(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute([
       0,0,0,  -.5,.16,.38,   0,.27,.39,   .5,.16,.38,  0,.07,1
    ],3));
    geo.setIndex([0,1,2,0,2,3, 1,4,2, 2,4,3]);
    geo.computeVertexNormals();
    return geo;
  }
  // Small directional signs are rendered locally, without an external font request.
  function sign(x,y,z,w,h,angle,text,ink='#ffe6b3',bg='#8b3824') {
    if(typeof document==='undefined')return;
    const cv=document.createElement('canvas');
    cv.width=low?384:640;cv.height=Math.round(cv.width*h/w);
    const g=cv.getContext('2d');if(!g)return;
    const W=cv.width,H=cv.height;
    g.fillStyle=bg;g.fillRect(0,0,W,H);
    g.strokeStyle=ink;g.lineWidth=H*.02;g.strokeRect(H*.07,H*.07,W-H*.14,H*.86);
    g.font='bold '+Math.floor(H*.54)+'px "STKaiti","KaiTi","Noto Serif CJK SC",serif';
    g.textBaseline='middle';g.textAlign='center';g.fillStyle=ink;g.fillText(text,W*.5,H*.536,W-H*.43);
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));
    mesh.position.set(x,y,z);mesh.rotation.y=angle;group.add(mesh);
  }
  // Thin, expanding wake rings with alternating intervals; all rings share one draw.
  function ripples(list) {
    const geometry=new T.RingGeometry(.957,1,low?20:32);
    geometry.rotateX(-Math.PI/2);
    const wave=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({color:0xbce9dd,transparent:true,opacity:.61,depthWrite:false}),list.length);
    const m=new T.Matrix4(),v=new T.Color();
    const update=t=>{
      list.forEach(([x,y,z,rx,rz,offset],i)=>{
        const phase=(t*.31+offset)%1,size=.14+.86*phase;
        m.makeScale(rx*size,1,rz*size);m.setPosition(x,y+.017,z);wave.setMatrixAt(i,m);
        const fade=Math.sin(Math.PI*phase);
        v.setRGB(.22+.78*fade,.39+.61*fade,.39+.61*fade);
        wave.setColorAt(i,v);
      });
      wave.instanceMatrix.needsUpdate=true;wave.instanceColor.needsUpdate=true;
    };
    update(0);wave.frustumCulled=false;frames.push(update);group.add(wave);
    return wave;
  }
  function spray(x,z,width,y) {
    const count=low?67:152;
    const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xe9fffb,transparent:true,opacity:.6,depthWrite:false}),count);
    const rows=Array.from({length:count},()=>[rng(),rng(),rng(),rng()]);
    const m=new T.Matrix4();
    const update=t=>{
      rows.forEach(([a,b,c,d],i)=>{
        const f=(t*(.68+d*.69)+a)%1,r=(.018+.056*c)*Math.sin(f*Math.PI);
        m.makeScale(r,1.3*r,r);
        m.setPosition(x+width*b+(b-.5)*2*f,y+4*f*(1-f)*(.45+1.23*c),z+f*(.32+d*1.72));
        mesh.setMatrixAt(i,m);
      });
      mesh.instanceMatrix.needsUpdate=true;
    };
    update(0);mesh.frustumCulled=false;frames.push(update);group.add(mesh);
  }
  const makers = {
    waterfall: () => new T.BoxGeometry(),
    weir: () => new T.BoxGeometry(),
    foam: () => new T.IcosahedronGeometry(1,0),
    froth: () => new T.CylinderGeometry(1,1,1,10),
    grain: () => new T.BoxGeometry(),
    stone: () => new T.BoxGeometry(),
    wetstone: () => new T.BoxGeometry(),
    leaf,
    box: () => new T.BoxGeometry(),
    round: () => new T.DodecahedronGeometry(1, 0),
    rough: () => new T.IcosahedronGeometry(1, 0),
    bedrock: () => reliefRock(T),
    pole: () => new T.CylinderGeometry(.76, 1, 1, low ? 6 : 8),
    spike: () => new T.ConeGeometry(1, 1, 6),
    disc: () => new T.CylinderGeometry(1, 1, 1, 10)
  };
  function add(shape,x,y,z,w,h,d,c,ry=0,rx=0,rz=0) {
    if(!batches.has(shape)) batches.set(shape, []);
    temp.position.set(x,y,z); temp.rotation.set(rx,ry,rz,'YXZ');
    temp.scale.set(w,h,d); temp.updateMatrix();
    batches.get(shape).push([temp.matrix.clone(),new T.Color(c)]);
  }
  const box = (...args) => add('box', ...args);
  const rock = (x,y,z,w,h,d,c) => add(Math.max(w,h,d)<12?'bedrock':'rough',x,y,z,w,h,d,c,rng()*Math.PI,(rng()-.5)*.24,(rng()-.5)*.24);
  function beam(a,b,w,c,h=w,shape='box') {
    const [x,y,z] = a, dx=b[0]-x, dy=b[1]-y, dz=b[2]-z;
    add(shape,x+dx/2,y+dy/2,z+dz/2,w,h,Math.hypot(dx,dy,dz),c,Math.atan2(dx,dz),-Math.atan2(dy,Math.hypot(dx,dz)));
  }
  function tree(x,y,z,size=1,palette=['#416c45','#508353','#75a358','#93b65e']) {
    const angle=rng()*6.28, h=size*(2.9+rng()*1.7);
    add('pole',x,y+h/2,z,.17*size,h,.17*size, '#644735', angle);
    add('round',x,y+h*.94,z,1.58*size,1.19*size,1.54*size,palette[0],angle);
    const n=low?3:5;
    for(let i=0;i<n;i++){
      const a=i*6.28/n+angle, dx=Math.sin(a)*size, dz=Math.cos(a)*size;
      const cy=y+h+(.3+rng()*.86)*size;
      if(i%2===0) beam([x,y+h*.56,z],[x+dx,cy-.56*size,z+dz],.14*size,'#6a513a');
      add(low?'rough':'round',x+dx,cy,z+dz,(1+rng()*.65)*size,(.82+rng()*.56)*size,1.17*size,palette[1+Math.floor(rng()*2)],a);
    }
    add('rough',x+.37*size,y+h+1.57*size,z+.38*size,1.55*size,.96*size,1.4*size,palette[3],angle);
  }
  function rail(x1,z1,x2,z2,y=0,stone=false) {
    const n=Math.ceil(Math.hypot(x2-x1,z2-z1)/2.5);
    const color=stone?'#a39882':'#795339', cap=stone?'#c3b9a2':'#a97b50';
    for(let i=0;i<=n;i++) {
      const t=i/n, x=x1+(x2-x1)*t,z=z1+(z2-z1)*t;
      const key=x.toFixed(2)+'/'+z.toFixed(2)+'/'+y;
      if(cache.has(key)) continue; cache.set(key,1);
      const grain=stone?'stone':'grain';
      add(grain,x,y+.51,z,.157,1.02,.157,color);
      box(x,y+.923,z,.171,.098,.171,stone?'#705e48':'#493e31');
      box(x,y+.358,z,.174,.059,.174,stone?'#8f846e':'#614a36');
      if(!low || !stone) {
        const bolt=stone?'#b59a72':'#bd9353';
        box(x,y+.92,z,.19,.04,.04,bolt);
        box(x,y+.92,z,.04,.04,.19,bolt);
        box(x,y+.32,z,.185,.032,.185,bolt);
      }
      box(x,y+1.025,z,.21,.08,.21,cap);
      box(x,y+.15,z,.22,.28,.22,stone?'#807d6d':'#4a4339');
    }
    beam([x1,y+.91,z1],[x2,y+.91,z2],.126,cap,.11);
    beam([x1,y+.39,z1],[x2,y+.39,z2],.084,color,.085);
  }
  // Faceted surface: little slivers of sky are gently advected by the current.
  function water(x,z,w,d,y,colors,count=160,kind='river',shore=null) {
    const verts=[], tones=[], c=new T.Color(), nX=Math.ceil(w/4),nZ=Math.ceil(d/4);
    function sample(u,v,inset=0){
      const X=x+w*(u-.5),Z=z+d*(v-.5);
      if(!shore)return [X,y,Z];
      const isRiver=shore.axis==='x';
      // A stage-enabled surface is authored to its high-water perimeter;
      // the actual sloping banks depth-clip it at lower elevations.
      const bounds=inset>0?shore.bounds:shore.highBounds??shore.bounds;
      const [left,right]=bounds(isRiver?X:Z);
      const margin=(right-left)*inset,a=isRiver?v:u;
      const across=(left+margin)+(right-left-2*margin)*a;
      return isRiver?[X,y,across]:[across,y,Z];
    }
    const point=(i,j)=>sample(i/nX,j/nZ);
    for(let i=0;i<nX;i++) for(let j=0;j<nZ;j++){
      const a=point(i,j),b=point(i+1,j),cc=point(i,j+1),dd=point(i+1,j+1);
      for(const tri of [[a,cc,b],[cc,dd,b]]){
        c.set(pick(colors));
        for(const v of tri){verts.push(...v);tones.push(c.r,c.g,c.b);}
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(tones,3));
    const quietRiver=kind==='mulanStill'||kind==='mulanTail';
    const waterMat=new T.MeshBasicMaterial({vertexColors:true});
    frames.push(animateWater(waterMat,kind,shore?.stage));
    const sheet=new T.Mesh(geo,waterMat);sheet.name=shore?.name||'流动水面';group.add(sheet);
    const n=low?Math.round(count*.45):count;
    const glints=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),n);
    const state=[];
    for(let i=0;i<n;i++){
      const [u,,v]=sample((1.5+rng()*(w-3))/w,(.5+rng()*(d-1))/d,shore?.margin??.06);
      state.push([u,v,rng()*6.28,.22+rng()*1.6]);
      const shard=new T.Color(pick(['#8bccc0','#b1ddcb','#78bbba','#ffffff']));
      if(kind==='pool'||kind==='gorgePool')shard.lerp(new T.Color(kind==='pool'?'#3f5c4d':'#568276'),kind==='pool'?.84:.56);
      if(quietRiver)shard.lerp(new T.Color(kind==='mulanStill'?'#72968e':'#819a89'),.79);
      glints.setColorAt(i,shard);
    }
    const mat=new T.Matrix4(), poolLike=kind==='pool'||kind==='gorgePool';
    const update=t=>{
      for(let i=0;i<n;i++){
        const [u,v,q,width]=state[i],phase=(t*.28+q)%1;
        const sway=.19*Math.sin(q+t*1.62),drift=(phase-.5)*4.12;
        const fade=Math.sin(Math.PI*phase);
        mat.makeScale(width*fade*(quietRiver?.72:1),.008,(quietRiver?.036:.066)*fade);
        mat.setPosition(u+(poolLike?sway:drift),y+.012,v+(poolLike?drift:sway));
        glints.setMatrixAt(i,mat);
      }
      glints.instanceMatrix.needsUpdate=true;
    };
    glints.userData.waterSpecular=true;update(0); frames.push(update);group.add(glints);
    return {setOffset(value){sheet.position.y=value;glints.position.y=value;},y:()=>y+sheet.position.y};
  }
  // Flowing pale streaks on a downward sheet, each staying within its own lane.
  function flow(lanes, random=rng) {
    const moving=new T.InstancedMesh(new T.OctahedronGeometry(.5,0),new T.MeshBasicMaterial({transparent:true,opacity:.54,depthWrite:false}),lanes.length);
    moving.userData.waterSpecular=true;
    const rows=lanes.map(([a,b,w,span],i)=>{
      const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v),l=d.length();
      const rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),d.clone().normalize());
      const tint=['#cddbd5','#a4c2bb','#f3fff7','#c1d7d2'];
      moving.setColorAt(i,new T.Color(tint[Math.floor(random()*tint.length)]));
      return {v,d,rot,scale:new T.Vector3(w,.033,l*span),span,offset:random(),speed:.46+random()*.48};
    });
    const m=new T.Matrix4(),p=new T.Vector3(),s=new T.Vector3();
    function update(t) {
      rows.forEach(({v,d,rot,scale,span,offset,speed},i)=>{
        const q=(t*speed+offset)%1;
        p.copy(v).addScaledVector(d,span/2+q*(1-span));
        s.copy(scale).multiplyScalar(.88*Math.sin(Math.PI*q));
        m.compose(p,rot,s);moving.setMatrixAt(i,m);
      });
      moving.instanceMatrix.needsUpdate=true;
    }
    moving.frustumCulled=false; update(0);frames.push(update);group.add(moving);
  }
  // Advect the larger rafts of foam beyond the turbulence, in the same
  // direction as the wave shader. They vanish before each loop restarts.
  function slideFroth(mesh,rows,river) {
    const m=new T.Matrix4(),v=new T.Vector3();
    const update=time=>{
      rows.forEach(([base],i)=>{
        const q=(time*(river?.43:.28)+i*.618034)%1,s=Math.sin(Math.PI*q);
        const drift=(q-.39)*(river?4.7:3.26),sway=.19*Math.sin(q*5.7+i);
        v.set(s*(river?.6:1),1,s*(river?1:.74));
        m.copy(base).scale(v);
        m.elements[12]+=river?drift:sway;
        m.elements[14]+=river?sway:drift;
        mesh.setMatrixAt(i,m);
      });
      mesh.instanceMatrix.needsUpdate=true;
    };
    update(0);mesh.frustumCulled=false;frames.push(update);
  }
  function finish(data) {
    const surface=buildSurfaces(T,low);
    for(const [shape,rows] of batches){
      const pattern=shape==='grain'||shape==='stone'||shape==='wetstone';
      const map=pattern?grain(shape==='grain'):null;
      const material=shape==='wetstone'
        ?surface('wetRock',{flatShading:true,map})
        :shape==='stone'?surface('rock',{flatShading:true,map})
        :shape==='bedrock'?surface('rock',{vertexColors:true})
        :new T.MeshLambertMaterial({flatShading:true,map,side:shape==='leaf'?T.DoubleSide:T.FrontSide});
      if(shape==='waterfall'||shape==='weir'||shape==='foam')frames.push(animateWater(material,shape));
      const mesh=new T.InstancedMesh(makers[shape](),material,rows.length);
      rows.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c);});
      if(shape==='froth')slideFroth(mesh,rows,batches.has('weir'));
      mesh.name='Landscape · '+shape;group.add(mesh);
    }
    return {group,ground:()=>0,update:(dt,time=0)=>frames.forEach(f=>f(time)),...data};
  }
  return {group,rng,pick,add,box,rock,beam,tree,rail,water,flow,finish,ripples,spray,sign};
}
export function barrier(x0,x1,z0,z1) {return {min:[x0,-2,z0], max:[x1,4,z1]};}

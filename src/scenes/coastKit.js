import {buildSurfaces} from '../materials/surfaces.js';
import {craftSurface} from '../materials/craft-surfaces.js';
// Small, deterministic architectural primitives. All solid faces are baked into
// vertex-colour batches. Large sites use local batches for frustum culling.
export function kit(T,low,seed) {
  const group = new T.Group(), fixtures=[], colliders=[], pos=[], rgb=[], colors=new Map();
  const tau=Math.PI*2;
  let tr=[0,0,0,1,0];
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const local=(x,y,z,rot,fn)=>{const prev=tr; tr=[...pt(x,y,z),Math.cos(rot)*tr[3]-Math.sin(rot)*tr[4],Math.sin(rot)*tr[3]+Math.cos(rot)*tr[4]];fn();tr=prev};
  function pt(x,y,z){return [tr[0]+x*tr[3]+z*tr[4],tr[1]+y,tr[2]+z*tr[3]-x*tr[4]]}
  function block(x,z,w,d,h=7,y=0) {
    const [u,v,s]=pt(x,y,z),wx=(Math.abs(tr[3]*w)+Math.abs(tr[4]*d))/2,dz=(Math.abs(tr[3]*d)+Math.abs(tr[4]*w))/2;
    colliders.push({min:[u-wx,v,s-dz],max:[u+wx,v+h,s+dz]});
  }
  function tri(a,b,c,col) {
    if(!colors.has(col)) colors.set(col,new T.Color(col).toArray());
    const C=colors.get(col); pos.push(...pt(...a),...pt(...b),...pt(...c));rgb.push(...C,...C,...C);
  }
  function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
  function flat(x,y,z,w,d,col) {
    quad([x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],col);
  }
  function box(x,y,z,w,h,d,col) {
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,n=z-d/2,f=z+d/2;
    const A=[l,b,n],B=[l,b,f],C=[r,b,f],D=[r,b,n],E=[l,t,n],F=[l,t,f],G=[r,t,f],H=[r,t,n];
    quad(E,F,G,H,col);quad(A,D,C,B,col);quad(B,C,G,F,col);quad(D,A,E,H,col);quad(A,B,F,E,col);quad(C,D,H,G,col);
  }
  function rod(a,b,r,c,segments=low?5:7,end=r,caps=true) {
    const axis=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a)).normalize();
    const u=new T.Vector3().crossVectors(axis,Math.abs(axis.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize();
    const v=new T.Vector3().crossVectors(axis,u);
    function ring(p,k,theta) {
      const ca=Math.cos(theta)*k,sa=Math.sin(theta)*k;
      return [p[0]+u.x*ca+v.x*sa,p[1]+u.y*ca+v.y*sa,p[2]+u.z*ca+v.z*sa];
    }
    let a0=ring(a,r,0),b0=ring(b,end,0);
    for(let i=1;i<=segments;i++){
      const a1=ring(a,r,tau*i/segments),b1=ring(b,end,tau*i/segments);
      quad(a0,a1,b1,b0,c);if(caps){tri(a,a1,a0,c);tri(b,b0,b1,c)} a0=a1;b0=b1;
    }
  }
  function orb(x,y,z,rx,ry,rz,c,k=7,m=4) {
    function at(i,j) {
      const a=tau*i/k,b=Math.PI*j/m;
      return [x+rx*Math.cos(a)*Math.sin(b),y+ry*Math.cos(b),z+rz*Math.sin(a)*Math.sin(b)];
    }
    for(let i=0;i<k;i++)for(let j=0;j<m;j++) {
      if(j>0)tri(at(i,j),at(i+1,j),at(i,j+1),c);
      if(j<m-1)tri(at(i+1,j),at(i+1,j+1),at(i,j+1),c);
    }
  }
  // Six hand-drawn, seamless finishes shared across the whole street or court.
  // Glazed ridges follow roof-space; wood grain and infill panels follow each leaf.
  // No network requests and no bitmap/photo sources.
  const finishes=new Map(), surface=buildSurfaces(T,low);
  function texture(kind) {
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas'),N=c.height=c.width=low?256:512;
    const g=c.getContext('2d',{willReadFrequently:true});if(!g)return null;
    g.scale(N/512,N/512);
    let st=54721;
    const rand=()=>((st=Math.imul(st,1664525)+1013904223>>>0)/4294967296);
    function rect(fill,x,y,w,h){g.fillStyle=fill;g.fillRect(x,y,w,h)}
    function line(stroke,width,...pts) {
      g.strokeStyle=stroke;g.lineWidth=width;g.beginPath();g.moveTo(pts[0],pts[1]);
      for(let j=2;j<pts.length;j+=2)g.lineTo(pts[j],pts[j+1]);g.stroke();
    }
    function ring(x,y,r,stroke,w){g.beginPath();g.arc(x,y,r,0,tau);g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
    function grain(amount) {
      const px=g.getImageData(0,0,N,N);
      for(let j=0;j<px.data.length;j+=4){
        const q=(rand()-.5)*amount;
        for(let k=0;k<3;k++)px.data[j+k]+=q;
      }
      g.putImageData(px,0,0);
    }
    if(kind==='brick'||kind==='granite') {
      const red=kind==='brick',rows=red?14:7,columns=red?4:3;
      rect(red?'#dfa285':'#847967',0,0,512,512);
      for(let j=0;j<rows;j++){
        const d=512/rows,h=512/columns;
        for(let k=-1;k<=columns;k++){
          const x=(k+(j%2)*.5)*h,y=j*d;
          rect(red?['#ad563b','#b85e42','#a84e38','#bd684c','#be6547'][Math.floor(rand()*5)]:['#c4b8a2','#c9baa5','#bfb49e','#c3b39d'][Math.floor(rand()*4)],x+1.6,y+1.6,h-3,d-3);
          rect('rgba(67,44,32,.16)',x+2,y+2,h-4,2.4);
          rect('rgba(255,235,203,.2)',x+2,y+d-5,h-3,2);
          for(let i=0;i<18;i++)rect('rgba(74,49,32,.11)',x+rand()*h,y+rand()*d,2+rand()*6,1+rand()*2);
        }
      }
      grain(red?22:34);
    }else if(kind==='redTile'||kind==='greyTile'||kind==='clayTile'){
      const red=kind==='redTile';
      const pal=kind==='clayTile'?['#482e24','#d3ae84','#a08063','#6d4e42','#b48465','#845847']:red?['#8f381d','#f69b4c','#ca5626','#9b351d','#d66733','#b54a22']:['#2b3639','#848d8a','#626760','#3a4141','#6b736d','#495049'];
      for(let i=0;i<8;i++){
        const a=i*64,t=g.createLinearGradient(a,0,a+64,0);
        for(const [j,k] of [0,.16,.29,.42,.76,1].entries())t.addColorStop(k,pal[j]);
        rect(t,a,0,64,512);
        for(let j=0;j<6;j++){
          const b=j*512/6;
          rect('rgba(35,31,20,.23)',a,b,64,3);
          rect('rgba(255,246,207,.18)',a,b-2,64,2);
          if(kind==='clayTile'){
            // Separate bands of aged clay keep the eight pan courses aligned
            // to the existing roof normal texture. A few pieces have been replaced.
            const shade=rand();
            rect(shade<.48?'rgba(48,41,37,'+(.07+shade*.74)+')':'rgba(235,211,178,'+((shade-.48)*.39)+')',a,b,64,512/6);
            for(let m=0;m<13;m++)rect('rgba(57,43,34,.13)',a+rand()*61,b+rand()*83,3+rand()*5,1+rand()*6);
          }else rect(rand()>.5?'rgba(75,35,19,.07)':'rgba(248,215,172,.06)',a,b,64,512/6);
        }
      }
      grain(13);
    }else if(kind==='wood'){
      rect('#773c2b',0,0,512,512);
      for(let i=0;i<300;i++){
        const x=rand()*512;
        g.beginPath();g.moveTo(x,0);
        for(let j=0;j<10;j++)g.lineTo(x+Math.sin(j*.78+i*.33)*rand()*7,j*61);
        g.strokeStyle=i%4?'rgba(43,15,12,.21)':'rgba(253,166,86,.18)';g.lineWidth=rand()*2.5+.7;g.stroke();
      }
      for(let k=0;k<4;k++){
        const x=k*128;
        line('#472719',5,x,0,x,512);line('#b17142',2,x+4,0,x+4,512);
      }
      grain(12);
    }else if(kind==='lattice'){
      rect('#4a342b',0,0,512,512);
      for(let j=-1;j<5;j++)for(let k=-1;k<5;k++) {
        const x=j*128,y=k*128;
        for(const [c,w] of [['#814628',11],['#d98d51',4]]) {
          line(c,w,x,y+64,x+64,y,x+128,y+64,x+64,y+128,x,y+64);
          line(c,w,x+42,y+42,x+86,y+42,x+86,y+86,x+42,y+86,x+42,y+42);
        }
        ring(x+64,y+64,8,'#e1a351',5);
      }
    }else if(kind==='cloud'){
      rect('#224d48',0,0,512,512);
      for(const s of [-1,1]){
        g.save();g.translate(256,256);g.scale(s,1);
        for(let j=0;j<3;j++){
          const r=39+j*11,x=89+j*37;
          g.beginPath();g.moveTo(-2,122-j*21);
          g.bezierCurveTo(x-33,162-j*33,x+106,17-j*27,x+45,-72);
          g.bezierCurveTo(x-24,-174,x-50,-21,x,-36);
          g.bezierCurveTo(x+35,-48,x+8,-81,x-2,-63);
          g.strokeStyle=j===1?'#7db3a3':'#e3ac5f';g.lineWidth=j===1?10:7;g.stroke();
        }
        g.restore();
      }
      for(const j of [16,36,476,496])line('#e8b65f',7,0,j,512,j);
      for(const [r,c,w] of [[85,'#ecc875',22],[67,'#b93f2c',19],[45,'#ebac50',7],[22,'#ecc875',17]])ring(256,256,r,c,w);
      grain(9);
    }else if(kind==='paving'){
      rect('#ffffff',0,0,512,512);
      for(let i=0;i<2000;i++){
        const x=rand()*512,y=rand()*512;
        rect('rgba(100,77,52,.16)',x,y,1+rand()*6,.8+rand()*1.7);
      }
      grain(19);
    }
    const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;
    tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=low?1:4;
    return tx;
  }
  function finishQuad(kind,a,b,c,d,repeatX=1,repeatY=1,u=0,v=0,tint=0xffffff,outerU=null){
    if(!finishes.has(kind))finishes.set(kind,{p:[],uv:[],rgb:[]});
    const arr=finishes.get(kind),C=new T.Color(tint).toArray();
    // Roof pitches are mirrored about the ridge. Keep the same A–C diagonal
    // and the same texture at each corner when facing both pitches up.
    const flip=(kind==='greyTile'||kind==='redTile'||kind==='clayTile')&&
      (b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])< -1e-9;
    for(const f of flip?[a,c,b,a,d,c]:[a,b,c,a,c,d]){arr.p.push(...pt(...f));arr.rgb.push(...C)}
    const U=u+repeatX,V=v+repeatY;
    const [left,right]=outerU??[u,U];
    if(flip)arr.uv.push(u,v,right,V,U,v,u,v,left,V,right,V);
    else arr.uv.push(u,v,U,v,right,V,u,v,right,V,left,V);
  }
  // Physically shaded detail meshes are batched by finish, while sharing
  // the existing transform and leaving all gameplay extents independent.
  const details=new Map(),contact={p:[],rgb:[]};
  function detail(kind,geometry,tint=0xffffff,baseShade=1){
    const c=new T.Color(tint).multiplyScalar(baseShade),p=geometry.getAttribute('position'),q=geometry.getAttribute('normal'),u=geometry.getAttribute('uv');
    if(!details.has(kind))details.set(kind,{p:[],n:[],uv:[],rgb:[]});
    const arr=details.get(kind),ind=geometry.getIndex(),n=ind?.count??p.count;
    for(let i=0;i<n;i++){
      const j=ind?ind.getX(i):i;
      arr.p.push(...pt(p.getX(j),p.getY(j),p.getZ(j)));
      arr.n.push(q.getX(j)*tr[3]+q.getZ(j)*tr[4],q.getY(j),q.getZ(j)*tr[3]-q.getX(j)*tr[4]);
      arr.uv.push(u.getX(j),u.getY(j));arr.rgb.push(c.r,c.g,c.b);
    }
    geometry.dispose();
  }
  function detailShadow(x,y,z,w,d,alpha){
    const N=low?7:10,at=(a,r)=>pt(x+w*r*Math.cos(a),y,z+d*r*Math.sin(a));
    const emit=(a,b,c,one,two,three)=>{
      contact.p.push(...a,...b,...c);for(const q of [one,two,three])contact.rgb.push(.18,.113,.067,q);
    };
    for(let i=0;i<N;i++){
      const a=i*tau/N,b=(i+1)*tau/N,O=pt(x,y,z),A=at(a,.43),B=at(b,.43),C=at(a,1),D=at(b,1);
      emit(O,B,A,alpha,alpha*.67,alpha*.67);
      emit(A,B,C,alpha*.67,alpha*.67,0);emit(C,B,D,0,alpha*.67,0);
    }
  }
  function addCraftDetails(){
   for(const [kind,batch] of details){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(batch.p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(batch.n,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(batch.uv,2));
    g.setAttribute('color',new T.Float32BufferAttribute(batch.rgb,3));
    const o=new T.Mesh(g,craftSurface(T,kind,low));o.name='器物细节 · '+kind;o.receiveShadow=true;group.add(o);
   }
   details.clear();
   if(contact.p.length){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(contact.p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(contact.rgb,4));
    const o=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}));
    o.name='展架接地 · 原位阴影';group.add(o);
    contact.p.length=contact.rgb.length=0;
   }
  }
  function panel(kind,x,y,z,w,h,rx=1,ry=1,c=0xffffff){
    finishQuad(kind,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],rx,ry,0,0,c);
  }
  function paving(x,y,z,w,d,c) {
    finishQuad('paving',[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],1,1,0,0,c);
  }
  function addFinishes(){
    for(const [kind,batch] of finishes){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(batch.p,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(batch.uv,2));
      geo.setAttribute('color',new T.Float32BufferAttribute(batch.rgb,3));
      geo.computeVertexNormals();geo.computeBoundingSphere();
      const mesh=new T.Mesh(geo,surface(kind==='clayTile'?'greyTile':kind,{map:texture(kind),vertexColors:true,side:T.DoubleSide}));
      mesh.name='细部 · '+kind;group.add(mesh);
    }
    finishes.clear();
  }
  function lantern(x,y,z,s=1,silk=null) {
    fixtures.push([...pt(x,y,z),s]);
    local(x,y,z,0,()=>{
      const gold=0xeab047;
      rod([0,.27*s,0],[0,.60*s,0],.017*s,0x684638,4);
      orb(0,0,0,.255*s,.33*s,.255*s,silk??(rnd()>.45?0xcd3d27:0xe75627),low?7:10,5);
      for(const sign of [-1,1])rod([0,sign*.285*s,0],[0,sign*.343*s,0],.15*s,gold,8);
      rod([0,-.34*s,0],[0,-.61*s,0],.022*s,0xc33620,5,.048*s);
      if(!low)for(let k=0;k<5;k++){
        const u=.042*(k-2)*s;
        rod([u*.38,-.45*s,0],[u,-(.645+.014*(k%2))*s,.01],.008*s,0xc03726,3,.016*s,false);
      }
      if(!low)rod([0,-.378*s,0],[0,-.41*s,0],.049*s,gold);
    });
  }
  function plaque(text,x,y,z,w,h,ink='#ffe6a3',bg='#253e3b') {
    box(x,y,z,w+.095,h+.095,.105,0xbd8639);
    box(x,y,z+.03,w,h,.09,bg);
    if(typeof document==='undefined')return;
    const cv=document.createElement('canvas'),pw=cv.width=low?256:512,ph=cv.height=Math.round(pw*h/w);
    const ctx=cv.getContext('2d'); if(!ctx)return;
    ctx.fillStyle=bg;ctx.fillRect(0,0,pw,ph);
    ctx.strokeStyle=ink;ctx.lineWidth=1.9;ctx.strokeRect(4,4,pw-8,ph-8);
    ctx.lineWidth=.85;ctx.strokeRect(8,8,pw-16,ph-16);
    for(const x of [13,pw-13])for(const y of [13,ph-13]){
      ctx.beginPath();ctx.arc(x,y,4.2,0,tau);ctx.stroke();
    }
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ink;
    ctx.font='600 '+Math.round(Math.min(ph*.76,pw*.78/text.length))+'px "STKaiti","KaiTi","Noto Serif CJK SC",serif';
    for(let i=0;i<text.length;i++)ctx.fillText(text[i],pw*(.08+.84*(i+.5)/text.length),ph*.52);
    const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;
    const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx}));
    plane.position.set(...pt(x,y,z+.08));plane.rotation.y=Math.atan2(tr[4],tr[3]);group.add(plane);
  }
  function tree(x,y,z,s=1,ever=false) {
    local(x,y,z,0,()=>{
      const greens=ever?[0x38594b,0x49705a,0x5e825c,0x6a8b61]:[0x476c47,0x6b8c47,0x7d9952,0x91aa58];
      rod([0,0,0],[.07*s,2.95*s,.14*s],.19*s,0x6e4c39,7,.10*s);
      for(let j=0;j<(low?5:8);j++){
        const a=tau*j/5.5,d=(j<5?1.06:.45)*s,px=Math.cos(a)*d,pz=Math.sin(a)*d,py=(2.65+rnd()*.65+(j>=5?.85:0))*s;
        rod([0,1.3*s,0],[px,py,pz],.102*s,0x664630,5,.05*s);
        orb(px,py,pz,(.85+rnd()*.45)*s,(ever?.53:.91)*s,(.86+.25*rnd())*s,greens[j%4],low?5:7,low?3:4);
      }
    });
  }
  // Two bowed roof sheets with rising tips and a separate ridge cap.
  function roof(x,y,z,w,d,h,temple=true,clay=null) {
    local(x,y,z,0,()=>{
      const lift=h*(temple?.4:.115),edge=temple?0x943625:0x393e3d,trim=temple?0xeeae53:0x8e8477;

      const n=low?10:16,rows=temple?4:2;
      function at(u,v,sign,dy=0) {
        return [u*w*.5*(1-(temple?.16:0)*(1-v)),h*(1-v)*(1-v*(temple?.39:.10))+Math.pow(Math.abs(u),4)*lift*(1-.35*v)+dy,sign*v*d*.5];
      }
      for(const sign of [-1,1]){
        for(let i=0;i<n;i++){
          const a=i*2/n-1,b=(i+1)*2/n-1;
          for(let j=0;j<rows;j++){
            const l=j/rows,r=(j+1)/rows;
            const rx=w/1.82,ry=d/3.5;
            finishQuad(temple?'redTile':clay?'clayTile':'greyTile',at(a,l,sign),at(b,l,sign),at(b,r,sign),at(a,r,sign),
              rx/n,ry/rows,rx*i/n,ry*j/rows,clay??0xffffff);
            if(temple&&!low)rod(at(a,l,sign,.02),at(a,r,sign,.02),.044,0xe68c47,4,.044,false);
            if(!i||i===n-1){
              const e=i?b:a;
              rod(at(e,l,sign),at(e,r,sign),.095,trim,5,.095,false);
              const o=at(e,l,sign),p=at(e,r,sign);
              quad([o[0],-.08,o[2]],o,p,[p[0],-.08,p[2]],temple?0xbc4934:0xd9bfa4);
            }
          }
          quad(at(a,1,sign),at(b,1,sign),at(b,1,sign,-.17),at(a,1,sign,-.17),edge);
          rod(at(a,1,sign),at(b,1,sign),.048,trim,4,.048,false);
          if(sign===1)rod(at(a,0,sign,.08),at(b,0,sign,.08),temple?.14:.093,trim,6,temple?.14:.093,false);
        }
        if(temple){
          const a=at(sign,0,1,.08),b=[a[0]+sign*.54,a[1]+.28,0],c=[a[0]+sign*.92,a[1]+.83,0];
          rod(a,b,.15,trim,6,.12);rod(b,c,.12,trim,6,.023);
          rod(b,[b[0]+sign*.44,b[1]+.18,0],.08,0xb64427,5,.02);
        }
      }
      box(0,-.13,0,w*.96,.16,d*.97,edge);
      if(temple){
        // Raised cap ends and exposed rafters keep a readable profile from below.
        for(const s of [-1,1]){
          const count=Math.floor(w/(low?.44:.29));
          for(let j=0;j<count;j++){
            const t=(j+.5)/count*2-1;
            const [px,py,pz]=at(t,1,s,-.094);
            rod([px,py,pz],[px,py,pz+s*.065],.057,0xf5bd69,low?5:7);
            if(!low&&j%2===0)box(px,-.234,s*d*.39,.094,.116,d*.184,0x64261e);
          }
          panel('cloud',0,-.196,s*d*.488,s*w*.921,.17,w/.95,1);
        }
      }
    });
  }
  // Offline shadow projection: bake the silhouette of nearby roofs, branches
  // and posts onto a transparent floor decal, avoiding per-frame shadow maps.
  function shade(x0,x1,z0,z1,base) {
    if(typeof document==='undefined')return;
    const w=x1-x0,d=z1-z0,px=low?15:27;
    const cv=document.createElement('canvas');
    cv.width=Math.round(w*px);cv.height=Math.round(d*px);
    const ctx=cv.getContext('2d',{willReadFrequently:true});if(!ctx)return;
    ctx.fillStyle='#28323a';ctx.strokeStyle='#28323a';ctx.lineWidth=.8;
    const u=i=>(pos[i]-x0-(pos[i+1]-base)*.56)*px;
    const v=i=>(pos[i+2]-z0-(pos[i+1]-base)*.56)*px;
    for(let i=0;i<pos.length;i+=9) {
      if(Math.max(pos[i+1],pos[i+4],pos[i+7])<base+.17)continue;
      if(pos[i]<x0-2||pos[i]>x1+8||pos[i+2]<z0-2||pos[i+2]>z1+8)continue;
      // Back faces are covered by the same object's top or near side.
      const ax=u(i),ay=v(i),bx=u(i+3),by=v(i+3),cx=u(i+6),cy=v(i+6);
      if((cx-ax)*(by-ay)-(bx-ax)*(cy-ay)<(low?3:6))continue;
      ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.lineTo(cx,cy);
      ctx.closePath();ctx.fill();ctx.stroke();
    }
    const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;
    const plane=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:tx,transparent:true,opacity:.235,depthWrite:false}));
    plane.name='日影';plane.rotation.x=-Math.PI*.5;plane.position.set((x0+x1)/2,base+.012,(z0+z1)/2);group.add(plane);
  }
  function finish({coastal=false}={}) {
    addFinishes();addCraftDetails();
    // A single sphere around both the distant rocks and the whole temple
    // intersects the camera even from a beach chair facing out to sea.
    // Split only this large, non-indexed triangle soup. Every face stays
    // intact with its original winding and colours, sharing one material.
    const paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    function chunk(points,tints){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.BufferAttribute(points,3));
      geo.setAttribute('color',new T.BufferAttribute(tints,3));
      geo.computeVertexNormals();geo.computeBoundingSphere();
      const mesh=new T.Mesh(geo,paint);
      mesh.name='建筑与地景';mesh.receiveShadow=true;group.add(mesh);
    }
    if(!coastal)chunk(new Float32Array(pos),new Float32Array(rgb));
    else{
      const groups=Array.from({length:7},()=>({size:0})),tags=new Uint8Array(pos.length/9);
      for(let i=0,t=0;i<pos.length;i+=9,t++){
        const x=(pos[i]+pos[i+3]+pos[i+6])/3,z=(pos[i+2]+pos[i+5]+pos[i+8])/3;
        const id=x< -56||x>26||z< -66||z>28?6:(x< -22?0:3)+(z< -28?0:z<5?1:2);
        tags[t]=id;groups[id].size+=9;
      }
      for(const g of groups){
        g.points=new Float32Array(g.size);g.tints=new Float32Array(g.size);g.start=0;
      }
      for(let i=0,t=0;i<pos.length;i+=9,t++){
        const g=groups[tags[t]],d=g.start;
        for(let j=0;j<9;j++){g.points[d+j]=pos[i+j];g.tints[d+j]=rgb[i+j]}
        g.start+=9;
      }
      for(const g of groups)if(g.size)chunk(g.points,g.tints);
    }
    // Keep collider and GPU buffers, not JS backing arrays.
    pos.length=rgb.length=0;colors.clear();
    return {group,colliders};
  }
  return {group,fixtures,local,toWorld:pt,box,panel,paving,finishQuad,flat,tri,quad,block,rod,orb,tree,lantern,plaque,roof,rnd,shade,finish,detail,detailShadow,detailLow:low};
}

import * as T from 'three';
import {createBusDriver} from "./bus-driver.js";
import {addDriverEnclosure} from "./bus-driver-enclosure.js";
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {kit,label} from './kit.js';
import {TessellateModifier} from 'three/examples/jsm/modifiers/TessellateModifier.js';

const PI=Math.PI, half=PI/2;
export const boardingZ=4.10, exitZ=-.65, deckY=.34;
export function createBus(step, destination, {parked=false}={}) {
  // The walk view sees the outside of a parked vehicle. The cabin used for
  // actual boarding retains the high-frequency edge and body subdivisions.
  const parkedFinish={tints:parked};
  const root=new T.Group(), seats=[],windows=[];
  const {b,r,bake,seatTag}=kit(root,parkedFinish);
  // 55: Foton body, paintwork and cabin reference supplied by owner.
  const family=String(step.line),foton=family==='55'||family==='155',coast=family==='361',
    mountain=family==='90',shuttle=family==='K699';
  // 90 and K699 silhouettes/liveries: trip footage 7708329946272448064 (00:09)
  // and 7498699647063444747 (00:13, 00:19). Livery details, not fleet inventory.
  const shell=coast?0xf1f6f6:shuttle?0xf6f6ef:mountain?0xceba94:0xf5f2df;
  const exterior=coast?0x2d78c0:shuttle?0xf3f3ec:mountain?0xceba94:0x0778ae;
  const trim=coast?0xaad9ed:shuttle?0xced4d1:mountain?0xac916d:0x13a3bc;
  const seatTrim=coast?0x246fa4:shuttle?0x20528a:mountain?0x3c8185:0x1677b4;
  // Keep the collision graph and seats in common local coordinates. A single
  // vehicle transform maps them to world metres; tyres compensate for Z scale.
  const nominal=foton?8.69:coast?8.5:shuttle?7.62:mountain?8.91:0;
  const lengthScale=nominal?nominal/10.704:1;
  root.scale.z=lengthScale;
  const white=foton?0xf8d209:shell, blue=foton?0xe5c006:exterior, pale=foton?0xe3e5de:0xcbe8ec,
    navy=foton?0x10191e:mountain||shuttle?0x161d23:0x172d3e, steel=0xaebac1, gold=foton?0xffbc20:mountain?0xd6bd79:shuttle?0xc5b388:0xe3b943, teal=0x13878b;
  const green=0x287354, rust=0x9f3624, amber=0xe59e33;
  let featureTarget=root;
  // Body vinyl follows the actual plane. +Z is the nose of the vehicle.
  function patch(color,points){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
    g.setIndex([0,1,2,2,3,0]);g.computeVertexNormals();
    featureTarget.add(new T.Mesh(g,new T.MeshStandardMaterial({color,side:T.DoubleSide})));
  }
  const roundedGeoms=new Map(), roundedFinishes=new Map(), roundedBatches=new Map();
  function rounded(color,x,y,z,w,h,d,radius){
    if(!roundedFinishes.has(color))roundedFinishes.set(color,color?.isMaterial?color:new T.MeshStandardMaterial({color,roughness:.55,metalness:.08}));
    const id=[w,h,d,radius].join('|');
    if(!roundedGeoms.has(id)){
      const shape=new RoundedBoxGeometry(w,h,d,parked?(radius>.093?2:1):3,radius);shape.isBusRounded=true;
      roundedGeoms.set(id,shape);
    }
    const item=new T.Mesh(roundedGeoms.get(id),roundedFinishes.get(color));
    item.position.set(x,y,z);featureTarget.add(item);return item;
  }
  function batchRounded(){
    for(const item of root.children){
      if(item.geometry?.type!=='RoundedBoxGeometry'&&!item.geometry?.isBusRounded)continue;
      const key=item.geometry.id+':'+item.material.id;
      if(!roundedBatches.has(key))roundedBatches.set(key,[]);
      roundedBatches.get(key).push(item);
    }
    for(const list of roundedBatches.values()){
      if(list.length<3)continue;
      const batch=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);
      if(list.some(o=>o.userData.seatId!==undefined))batch.userData.seatIds=list.map(o=>o.userData.seatId);
      list.forEach((o,i)=>{o.updateMatrix();batch.setMatrixAt(i,o.matrix);root.remove(o)});
      root.add(batch);
    }
  }

  const finish=(color,roughness=.45,metalness=.10)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const metal=finish(0xc9d4d5,.36,.42), hub=finish(0x909ba1,.36,.36),
    rubber=finish(0x1b2023,.93,.025), rubberLip=finish(0x292f34,.8), black=finish(0x11181e,.53),
    amberLens=finish(0xe4a148,.29,.12), redLens=finish(0xa32325,.31,.16), lightLens=finish(0xdfedee,.32,.22),
    grille=finish(0xb0bec1,.31,.38), grilleBlue=finish(0x7c9ca7,.36,.25), headLamp=finish(0xffffff,.34,.18);
  const glass=new T.MeshStandardMaterial({color:0x8baebb,roughness:.18,metalness:0,transparent:true,opacity:.142,depthWrite:false,side:T.DoubleSide});
  const glassShade=new T.MeshStandardMaterial({color:0x6e9aa9,roughness:.26,metalness:0,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide});
  const reflection=new T.MeshBasicMaterial({color:0xe2f2ff,transparent:true,opacity:.065,depthWrite:false,side:T.DoubleSide});
  // Glazing is a single transparent surface, not a thick box layering front/back faces.
  function skin(finish,points,triangles){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
    if(triangles)g.setIndex(triangles);
    else {const ix=[];for(let i=1;i+1<points.length;i++)ix.push(0,i,i+1);g.setIndex(ix);}
    g.computeVertexNormals();
    const item=new T.Mesh(g,finish);
    root.add(item);return item;
  }
  function stripe(side,min,max,samples,low,high,mat){
    const p=[],ix=[];
    for(let i=0;i<=samples;i++){
      const z=min+(max-min)*i/samples;
      p.push([side*1.249,low(z),z],[side*1.249,high(z),z]);
      if(i!==0){const k=i*2;ix.push(k-2,k-1,k,k-1,k+1,k);}
    }
    skin(mat,p,ix);
  }
  function sculptedFace(mat,outline,z,depth=.026,bevel=.01){
    const poly=new T.Shape();
    outline.forEach(([u,v],i)=>i===0?poly.moveTo(u,v):poly.lineTo(u,v));poly.closePath();
    const geometry=new T.ExtrudeGeometry(poly,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,steps:1});
    const mesh=new T.Mesh(geometry,mat);mesh.position.z=z;featureTarget.add(mesh);
    return mesh;
  }
  function pipe(points,size,material){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    const mesh=new T.Mesh(new T.TubeGeometry(path,10,size,7,false),material);
    featureTarget.add(mesh);return mesh;
  }
  function ink(txt,x,y,z,w,h,angle,color,background='rgba(0,0,0,0)'){
    const o=label(featureTarget,txt,x,y,z,w,h,angle,color,background);
    if(background[0]!=='#') {o.material.transparent=true;o.material.depthWrite=false;}
    return o;
  }
  const sidePaint=finish(shuttle?0x2b8650:coast?0x86b7d5:0x9f9076);
  const sideWave=finish(shuttle?0xe7d885:0x5ea5d9);
  sidePaint.side=sideWave.side=T.DoubleSide;
  const lamp=new T.MeshBasicMaterial({color:0xfffee4}), tire=rubber;
  const doors=[];
  const lowerWave=z=>.55+.21*Math.pow(Math.cos((z+3.6)*.48),2);

  // Sweep a shared CAD-like section around each end, so roof, window masks,
  // windscreen, beltline and bumper actually join at their tangent lines.
  // These are display surfaces. Door pivots, walk bounds and seats are untouched.
  const tangent=s=>s===1?(shuttle?4.752:mountain?4.815:coast?4.894:4.914)
    :(shuttle?4.53:mountain?4.71:coast?4.81:4.90);
  const spans=[[.185,1.145],[.244,1.214],[.293,1.248],[.46,1.249],[.85,1.249],[1.11,1.245],
    [1.17,1.235],[1.206,1.207],[2.262,1.207],[2.317,1.221],[2.486,1.227],[2.595,1.238],
    [2.641,1.219],[2.685,1.175],[2.727,1.106],[2.768,1.013],[2.796,.79],[2.807,.35],[2.81,0]];
  const coachExt=[[.185,5.015],[.261,5.27],[.35,5.388],[.53,5.384],[.83,5.326],[1.108,5.322],
    [1.22,5.315],[1.45,5.292],[1.8,5.235],[2.107,5.164],[2.326,5.093],[2.482,5.016],
    [2.581,4.958],[2.674,4.905],[2.751,4.839],[2.81,4.761]];
  const cityExt=[[.185,5.02],[.261,5.269],[.35,5.36],[.49,5.353],[.86,5.313],[1.108,5.291],
    [1.33,5.285],[1.87,5.252],[2.17,5.221],[2.37,5.188],[2.478,5.144],[2.59,5.085],
    [2.682,5.035],[2.761,4.987],[2.81,4.95]];
  const coachRear=[[.185,4.86],[.275,5.26],[.35,5.341],[.56,5.326],[1.03,5.307],[1.36,5.279],
    [1.58,5.216],[1.89,5.158],[2.16,5.09],[2.33,5.035],[2.49,4.954],[2.67,4.796],[2.75,4.697],[2.81,4.602]];
  const cityRear=[[.185,4.95],[.29,5.29],[.39,5.322],[.83,5.31],[1.26,5.265],[1.60,5.236],
    [2.08,5.217],[2.29,5.192],[2.49,5.117],[2.641,5.064],[2.75,5.015],[2.81,4.94]];
  function interp(points,y){
    let i=points.findIndex(p=>p[0]>=y);
    if(i<=0)return points[i<0?points.length-1:0][1];
    const [x0,y0]=points[i-1], [x1,y1]=points[i];
    const m0=i<2?(y1-y0)/(x1-x0):(y1-points[i-2][1])/(x1-points[i-2][0]);
    const m1=i+1===points.length?(y1-y0)/(x1-x0):(points[i+1][1]-y0)/(points[i+1][0]-x0);
    const d=x1-x0,t=(y-x0)/d,t2=t*t,t3=t2*t;
    return (2*t3-3*t2+1)*y0+(t3-2*t2+t)*m0*d+(-2*t3+3*t2)*y1+(t3-t2)*m1*d;
  }
  function endPoint(s,y,u,offset=0){
    const edge=tangent(s), height=interp(spans,y), abs=Math.min(1,Math.abs(u)), side=Math.sign(u)||1;
    const profile=s===1?(shuttle?coachExt:cityExt):(shuttle?coachRear:cityRear);
    const peak=Math.max(edge+.012,interp(profile,y)+(mountain&&s===1&&y<2.479?.025:0));
    const flat=shuttle?(s===1?.55:.48):mountain?.61:coast?.69:.735;
    const crown=Math.min(peak-edge,.014+Math.max(0,peak-edge)*.06);
    if(abs<=flat){
      const f=abs/flat;
      return [side*height*abs,y,s*(peak-crown*f*f*(3-2*f)+offset)];
    }
    const a=half*(abs-flat)/(1-flat);
    return [side*(height*(flat+(1-flat)*Math.sin(a))+offset*Math.sin(a)),y,
      s*(edge+(peak-edge-crown)*Math.cos(a)+offset*Math.cos(a))];
  }
  function endAtX(s,x,y){
    const width=Math.max(.001,interp(spans,y)), f=Math.min(1,Math.abs(x)/width);
    const flat=shuttle?(s===1?.55:.48):mountain?.61:coast?.69:.735;
    const u=f<=flat?f:flat+(1-flat)*Math.asin((f-flat)/(1-flat))/half;
    return endPoint(s,y,Math.sign(x)*u)[2];
  }
  function grid(mat,columns,rows,fun){
    const v=[],ix=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){v.push(fun(i/columns,j/rows));
      if(j&&i){const a=j*(columns+1)+i;ix.push(a-columns-2,a-columns-1,a,a-columns-2,a,a-1);}
    }
    return skin(mat,v,ix);
  }
  const shellMat=finish(white,.43,.13), darkMat=finish(navy,.53), bodyMat=finish(shuttle?shell:blue,.48,.09),
    bumperMat=finish(foton?green:shuttle?0x2b8650:coast?0x2977b8:0xc0a77d,.48,.1),
    goldWaveMat=finish(0xe7d885,.49,.11), blackSeal=finish(0x10181f,.43);
  for(const m of [shellMat,darkMat,bodyMat,bumperMat,goldWaveMat,blackSeal,metal,sidePaint,redLens])m.side=T.DoubleSide;
  function endBand(mat,s,lo,hi,ul=-1,ur=1,off=0){
    const left=typeof ul==='function'?ul:()=>ul,right=typeof ur==='function'?ur:()=>ur;
    const start=typeof lo==='function'?lo:()=>lo,end=typeof hi==='function'?hi:()=>hi;
    return grid(mat,48,Math.max(3,Math.ceil(Math.abs(end(0)-start(0))*32)),(u,v)=>{
      const q=u*2-1,y=start(q)+(end(q)-start(q))*v;
      return endPoint(s,y,left(v)+(right(v)-left(v))*u,off);
    });
  }
  // Construction of rear masks is separate from the front; no mirrored
  // duplicate windshield or rear pair of wiper blades through the cabin.
  for(const s of [-1,1]){
    const front=s===1, K=shuttle;
    if(K){
      const endZ=s*(tangent(s)+.013), endPaint=lowerWave(endZ), bodyK=finish(shell,.42,.12);
      bodyK.side=T.DoubleSide;
      endBand(bodyK,s,.185,1.132);
      if(front){
        endBand(bumperMat,s,.247,u=>.339+(endPaint-.339)*Math.pow(Math.abs(u),4),-1,1,.012);
        endBand(goldWaveMat,s,u=>.339+(endPaint-.339)*Math.pow(Math.abs(u),4),u=>.408+(endPaint-.335)*Math.pow(Math.abs(u),4),-1,1,.015);
      }else{
        endBand(bumperMat,s,.247,u=>.432+(endPaint-.432)*Math.pow(Math.abs(u),2.4),-1,1,.012);
        endBand(goldWaveMat,s,u=>.432+(endPaint-.432)*Math.pow(Math.abs(u),2.4),u=>.501+(endPaint-.428)*Math.pow(Math.abs(u),2.4),-1,1,.015);
      }
    } else {
      endBand(shellMat,s,.185,1.124);
      endBand(bumperMat,s,.222,foton?.47:coast?.44:.346,-1,1,.012);
      if(foton){
        endBand(front?darkMat:shellMat,s,.477,1.116,-1,1,.003);
        endBand(shellMat,s,.454,.505,-1,1,.009);
      }
    }

    const glassLo=front?(u=>1.135+.091*Math.abs(u)**6):K?u=>1.62+.041*Math.abs(u)**4:u=>(coast?1.385:1.407)+.06*Math.abs(u)**4;
    const glassHi=front?(u=>2.431-(K?.135:.108)*Math.abs(u)**4):K?u=>2.126-.030*Math.abs(u)**4:u=>(foton?2.275:2.246)-.032*Math.abs(u)**4;
    const offset=front?.007:.009;
    endBand(shellMat,s,1.117,glassLo,-1,1,.001);
    if(!K||front){
      endBand(blackSeal,s,u=>glassLo(u)-.028,glassLo,-1,1,.009);
      endBand(blackSeal,s,glassHi,u=>glassHi(u)+.032,-1,1,.009);
    }
    endBand(K&&!front?shellMat:darkMat,s,u=>glassHi(u)+.029,2.57,-1,1,.006);
    if(!front){
      const mask=K?.67:foton?.90:coast?.91:.88;
      // Narrower dedicated rear window with curved, rounded-corner gasket.
      const limit=t=>mask-.054*(Math.abs(t-.5)*2)**6, windowU=t=>limit(t)-.016;
      endBand(K?shellMat:darkMat,s,glassLo,glassHi,-1,t=>-limit(t)+.025,offset);
      endBand(K?shellMat:darkMat,s,glassLo,glassHi,t=>limit(t)-.025,1,offset);
      if(K){
        endBand(blackSeal,s,u=>glassLo(u)-.022,glassLo,-.625,.625,offset+.014);
        endBand(blackSeal,s,glassHi,u=>glassHi(u)+.026,-.625,.625,offset+.014);
        endBand(shellMat,s,glassHi,u=>glassHi(u)+.039,-1,1,offset+.002);
      }
      endBand(blackSeal,s,glassLo,glassHi,t=>-limit(t)-.005,t=>-windowU(t),offset+.004);
      endBand(blackSeal,s,glassLo,glassHi,t=>windowU(t),t=>limit(t)+.005,offset+.004);
      const rearGlass=glassShade.clone();rearGlass.color.setHex(K?0x7195aa:coast?0x82aabd:0x879fa8);rearGlass.opacity=K?.212:.172;
      endBand(rearGlass,s,glassLo,glassHi,t=>-windowU(t),windowU,offset-.003);
      endBand(reflection,s,u=>glassHi(u)-.113,u=>glassHi(u)-.065,t=>-windowU(t)*.94,t=>windowU(t)*.94,offset+.007);
      const heated=new T.MeshBasicMaterial({color:0x8b6660,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide});
      for(let i=1;i<=7;i++){const k=i/8,line=u=>glassLo(u)+(glassHi(u)-glassLo(u))*k;
        endBand(heated,s,line,u=>line(u)+.0041,K?-.59:-.77,K?.59:.77,offset+.010);
      }
      // Interior engine shelf is low, so you can still see the high-seat cabin.
      rounded(0x596065,0,.987,-4.997,K?1.740:1.853,.214,.142,.045);
      if(K)rounded(0xc6d0ce,0,1.132,-5.014,1.732,.088,.131,.032);
    }else{
      endBand(glassShade,s,glassLo,glassHi,-1,1,offset);
      endBand(reflection,s,u=>glassHi(u)-.128+(u+1)*.022,u=>glassHi(u)-.065+(u+1)*.024,-.92,.92,offset+.006);
    }
    const pillar=front?(K?.025:.038):.036;
    if(!K||front){
      endBand(blackSeal,s,1.14,2.432,-1,-1+pillar,offset+.007);
      endBand(blackSeal,s,1.14,2.432,1-pillar,1,offset+.007);
    }
    endBand(shellMat,s,2.565,2.81,-1,1,.003);
    if(mountain||shuttle){
      endBand(mountain?goldWaveMat:metal,s,2.579,2.599,-1,1,.014);
    }
    if(!front){
      endBand(redLens,s,2.552,2.577,-.29,.29,.008);
    }
  }

  for(const side of [-1,1]){
    const len=tangent(1)+tangent(-1), center=(tangent(1)-tangent(-1))*.5;
    grid(shellMat,3,18,(u,v)=>{
      const y=2.565+v*.245;
      return [side*interp(spans,y),y,center+(u-.5)*len];
    });
    b(darkMat,side*1.187,2.423,center,.063,.234,len);
    b(foton?green:shuttle?sidePaint:mountain?trim:0x2a4664,side*1.200,.245,center,.081,.091,len);
    if(mountain||shuttle)b(mountain?trim:steel,side*1.24,2.587,center,.017,.022,len);
  }

  const frontFinish=new T.Group(), rearFinish=new T.Group();
  const finishKits={1:kit(frontFinish,parkedFinish),'-1':kit(rearFinish,parkedFinish)};
  const tessellateFace=new TessellateModifier(parked?.098:.052,8);
  function layOnEnd(group,s){
    const temp=new T.Matrix4(),pos=new T.Vector3(),q=new T.Quaternion(),sc=new T.Vector3(),point=new T.Vector3();
    for(const o of [...group.children]){
      if(o.isInstancedMesh){
        for(let i=0;i<o.count;i++){
          o.getMatrixAt(i,temp);temp.decompose(pos,q,sc);
          const ref=pos.y>1.10?5.223:5.310, x=pos.x;
          const k=(endAtX(s,x+.008,pos.y)-endAtX(s,x-.008,pos.y))/.016;
          const yq=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-Math.atan(k));
          pos.z=endAtX(s,x,pos.y)+s*(Math.abs(pos.z)-ref+.011);
          temp.compose(pos,yq.multiply(q),sc);o.setMatrixAt(i,temp);
        }
        o.computeBoundingSphere();continue;
      }
      o.updateMatrix();
      const labelMode=o.geometry.type==='PlaneGeometry';
      if(labelMode){
        const {width,height}=o.geometry.parameters;
        o.geometry.dispose();o.geometry=new T.PlaneGeometry(width,height,28,6);
      }else o.geometry=tessellateFace.modify(o.geometry.clone());
      const p=o.geometry.attributes.position;
      const signOffset=labelMode&&o.position.y>2.0;
      const zCenter=signOffset?Math.sign(o.position.z)*s:1;
      for(let i=0;i<p.count;i++){
        point.fromBufferAttribute(p,i).applyMatrix4(o.matrix);
        const ref=point.y>1.10?5.222:5.309;
        const dz=signOffset?.021*zCenter:Math.abs(point.z)-ref+.015;
        const z=endAtX(s,point.x,point.y)+s*dz;
        p.setXYZ(i,point.x,point.y,z);
      }
      o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere();
      o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.setScalar(1);
      o.geometry.isBusRounded=false;
    }
    root.add(group);
  }
  // Local forward +Z. With China right-hand traffic both doors are on -X.
  const nearTail=-tangent(-1), nearNose=tangent(1), middle=(nearTail+nearNose)/2, L=nearNose-nearTail;
  b(navy,0,.227,middle,2.38,.16,L);b(0x6d7573,0,.32,middle,2.42,.04,L);
  // Footwells and dashboard floor extend beyond the body tangent into the rounded shell.
  for(const end of [-1,1]){
    const xs=[-1,-.72,-.42,0,.42,.72,1], yy=.334;
    const near=xs.map(u=>endPoint(end,yy,u,-.022)),far=xs.map(u=>[u*1.197,yy,end*(tangent(end)-.004)]);
    const floor=finish(0x758082,.85);floor.side=T.DoubleSide;
    for(let i=1;i<xs.length;i++)skin(floor,[far[i-1],near[i-1],near[i],far[i]]);
  }
  if(foton){
    rounded(white,0,2.835,2.793,2.272,.36,3.884,.175);
    for(const sign of [-1,1])for(let j=0;j<8;j++)b(navy,sign*(.157+.106*j),2.864,4.736,.055,.145,.013,0,0,sign*.31);
    r(navy,0,2.854,4.737,.143,.015,.143,half);
    rounded(white,0,2.845,-2.44,2.232,.317,4.763,.13);
    rounded(navy,0,2.842,-4.768,1.741,.183,.036,.016);
    for(const s of [-1,1]){

      rounded(navy,s*1.119,2.846,-2.41,.016,.148,4.157,.007);

    }
  }else{
    if(coast){
      rounded(shell,0,2.904,-.16,2.206,.252,8.95,.118);
      for(const side of [-1,1]){
        b(trim,side*1.096,2.913,-.16,.031,.051,8.28);
        for(let n=0;n<7;n++)b(navy,side*1.103,2.891,-4.02+n*.23,.021,.162,.132);
      }
    }else if(shuttle){
      rounded(0xe5e9e5,0,2.823,-.56,1.948,.132,6.83,.062);
      rounded(0xe1e5e0,0,2.88,-.91,1.72,.118,3.666,.055);
      for(const z of [-3.72,2.245]){
        b(0x969d9d,0,2.789,z,1.13,.096,.982);
        for(let i=0;i<10;i++)b(black,0,2.841,z-.38+i*.084,.96,.012,.039);
      }
    }else{
      rounded(0xd4c4a9,0,2.796,-.46,2.187,.133,5.58,.064);
      for(const z of [-4.13,3.579])rounded(0xdbccb2,0,2.778,z,1.357,.082,.764,.04);
      for(let i=0;i<6;i++)b(trim,0,2.864,2.343+i*.082,1.685,.014,.038);
    }
  }
  // Warm-neutral cabin pools, separate from the visible ceiling diffusers.
  // Downlighting and compact reach keep spill away from buildings/street;
  // no shadow maps or extra draw geometry for mobile boarding scenes.
  const cabinLights=new T.Group();cabinLights.name='bus-cabin-lights';root.add(cabinLights);
  for(const [x,z,power] of [[-.30,-3.32,5.2],[.30,-.28,5.5],[-.26,2.85,5.25]]){
    const light=new T.SpotLight(0xffeedc,power,3.65,Math.PI*.42,.63,2);
    light.position.set(x,2.305,z);
    light.target.position.set(x*.10,.39,z);
    cabinLights.add(light,light.target);
  }
  for(const x of [-.88,.88]){
    b(pale,x,2.53,middle,.53,.18,L-.11);
    b(lamp,x,2.432,middle,.10,.025,L-.23);
    for(let j=0;j<23;j++)b(navy,x*.825,2.43,nearTail+.236+j*(L-.46)/22,.09,.01,.28);
  }
  const panels=(side,min,max)=>{
    const touchesTail=min<=-5, touchesNose=max>=5;
    min=Math.max(min,nearTail);max=Math.min(max,nearNose);
    const z=(min+max)/2, length=max-min;if(length<.001)return;
    b(blue,side*1.194,.56,z,.102,.61,length);
    b(white,side*1.194,1.001,z,.102,.29,length);
    b(pale,side*1.129,.743,z,.03,.804,length);
    if(foton){
      b(green,side*1.252,.36,z,.017,.222,length);
      b(white,side*1.252,.862,z,.017,.046,length);
      if(touchesTail){
        const decal=(c,x,v)=>patch(c,v.map(([u,y])=>[side*x,y,u]));
        const low=side===1?-.93:-1.303;
        decal(green,1.264,[[-2.974,1.145],[-1.985,1.145],[low,.455],[low-1.12,.455]]);
        decal(rust,1.265,[[-3.27,1.145],[-2.974,1.145],[low-1.12,.455],[low-1.42,.455]]);
        decal(rust,1.266,[[low-1.42,.455],[low-1.12,.455],[low-.643,.25],[low-.943,.25]]);
        
      }
    }else if(shuttle){
      stripe(side,min,max,Math.ceil(length/.18),()=>.271,lowerWave,sidePaint);
      stripe(side,min,max,Math.ceil(length/.18),lowerWave,z=>lowerWave(z)+.073,sideWave);
      b(trim,side*1.252,1.111,z,.013,.021,length);
    }else if(mountain){
      b(metal,side*1.252,1.086,z,.012,.022,length);
      b(trim,side*1.252,.328,z,.012,.036,length);
    }else{
      b(trim,side*1.252,.804,z,.013,.122,length);
      for(let j=0,count=Math.ceil(length/.18);j<count;j++){
        const pos=min+length*(j+.5)/count;
        b(trim,side*1.253,.483+.104*Math.cos(pos*2.147),pos,.014,.031,length/count*1.08,.227*Math.sin(pos*2.147));
      }
    }
    b(navy,side*1.188,1.161,z,.084,.079,length);
    const inset=side*1.207;
    skin(glass,[[inset,1.201,min],[inset,1.201,max],[inset,2.314,max],[inset,2.314,min]]);
    skin(reflection,[[side*1.209,2.23,min],[side*1.209,2.276,max],[side*1.209,2.311,max],[side*1.209,2.311,min]]);
    if(coast)b(navy,side*1.215,2.096,z,.045,.029,length);
    b(black,side*1.208,2.302,z,.034,.042,length);
    if(length<.095)return;
    const n=Math.ceil(length/(foton?2.018:shuttle?2.32:mountain?1.83:1.7));
    for(let i=0;i<=n;i++){
      const pitch=(length-.05)/n;
      const z0=min+.025+pitch*i;
      if(i<n&&!parked){
        // Keep the sightline to the sea or street clear of posts and curtains.
        const shade=foton&&pitch>.65&&z0<3.38;
        windows.push({x:inset,lo:z0+(shade?.29:.055),hi:z0+pitch-.055});
      }
      if((touchesTail&&i===0)||(touchesNose&&i===n))continue;
      b(navy,side*1.19,1.746,z0,.11,1.15,.05);
      if(mountain||shuttle)b(black,side*1.229,1.748,z0,.034,1.12,shuttle?.082:.062);
      if(coast&&i<n)b(steel,side*1.22,1.198,z0+pitch*.5,.024,.018,pitch*.91);
      if(foton){
        b(navy,side*1.23,1.753,z0,.057,1.13,.092);
        if(i<n&&pitch>.65&&z0<3.38){
          for(let k=0;k<6;k++){
            const y=1.749,zz=z0+.071+k*.027;
            b(k%2?0x1974c1:0x3e9dd8,side*(1.109+.022*(k%2)),y,zz,.034,1.114,.045,-.029*k);
          }
          b(0x224c72,side*1.081,1.66,z0+.134,.042,.039,.166);
        }
      }
    }
  };
  panels(1,-5.2,5.2);
  panels(-1,-5.2,exitZ-.65);panels(-1,exitZ+.65,boardingZ-.65);panels(-1,boardingZ+.65,5.2);
  for(const s of [-1,1]){
    // Flush service hatches and moulded sill cuts, outside the collision mesh.
    for(const [a,w,h] of [[-4.09,.68,.43],[-2.36,.68,.39],[.85,.77,.405],[1.72,.48,.358]]){
      if(s<0&&(Math.abs(a-exitZ)<.9||Math.abs(a-boardingZ)<.94))continue;
      const y=.569, xx=s*1.255, edge=mountain?trim:shuttle?0xb7c7c5:foton?0xaf8b16:0x155a90;
      for(const dy of [-h/2,h/2])b(edge,xx,y+dy,a,.009,.009,w);
      for(const dz of [-w/2,w/2])b(edge,xx,y,a+dz,.009,h,.009);
      b(black,s*1.261,y+.127,a+Math.min(.18,w*.29),.013,.029,.098);
      b(metal,s*1.268,y+.127,a+Math.min(.18,w*.29),.007,.012,.075);
    }
    for(const z of [-3.39,2.43]){
      const tyreY=.446;
      r(tire,s*1.14,tyreY,z,.864,.271,.864/lengthScale,0,0,half);
      // Reinforced radial tire shoulders, sidewall grooves and a recessed alloy rim.
      for(const [d,at,m] of [[.881,1.186,rubber],[.832,1.290,rubberLip],[.776,1.313,rubber],[.694,1.319,rubberLip],[.604,1.325,hub],[.571,1.341,metal],[.523,1.355,black],[.453,1.369,hub],[.363,1.383,metal],[.199,1.396,hub],[.155,1.404,metal]]){
        r(m,s*(at-.033),tyreY,z,d,.019,d/lengthScale,0,0,half);
      }
      for(let j=0;j<10;j++){
        const a=j*PI/5, y=tyreY+.208*Math.cos(a), dz=.208*Math.sin(a)/lengthScale;
        r(black,s*1.344,y,z+dz,.058,.018,.058/lengthScale,0,0,half);
        r(metal,s*1.372,tyreY+.125*Math.cos(a),z+.125*Math.sin(a)/lengthScale,.033,.027,.033/lengthScale,0,0,half);
      }
      const lip=new T.Mesh(new T.TorusGeometry(.473,.017,7,22,PI),black);
      lip.rotation.y=half*s;lip.scale.x=1/lengthScale;
      lip.position.set(s*1.268,tyreY,z);root.add(lip);
      b(pale,s*.817,.64,z,.606,.6,1);
    }
    for(let j=0;j<7;j++){
      const z=nearTail+.15+j*(L-.30)/6;
      b(black,s*1.258,2.567,z,.021,.055,.115);
      b(amberLens,s*1.271,2.567,z,.01,.037,.094);
      b(lightLens,s*1.277,2.577,z,.005,.006,.077);
    }
    {
    featureTarget=s===1?frontFinish:rearFinish;
    const {b,r}=finishKits[s];
    if(foton){
      if(s===1){
        for(let i=0;i<4;i++)b(0x1d3943,0,.841+i*.067,5.317,1.773,.017,.022);
        for(const sx of [-1,1]){
          patch(0x155b9d,[[0,.542,5.352],[sx*.586,.561,5.352],[sx*.813,.742,5.352],[0,.779,5.352]]);
          b(steel,sx*.697,.646,5.361,.031,.295,.016,0,0,-sx*.887);
          b(steel,sx*.335,.557,5.363,.513,.019,.012);
          b(steel,sx*.052,.526,5.363,.112,.018,.013,0,0,sx*.594);
          b(navy,sx*.877,.791,5.32,.557,.109,.022,0,0,sx*.36);
        }
        for(let j=0;j<3;j++)for(let k=-18-j*2;k<=18+j*2;k++)b(0x193552,.032*k+(j%2)*.012,.602+j*.052,5.355,.024,.021,.012,0,0,.785);
        r(steel,0,.659,5.373,.158,.016,.158,half);
        r(navy,0,.659,5.384,.112,.016,.112,half);
        label(featureTarget,'F O T O N',0,.906,5.351,.738,.157,0,'#ebeff1','#12212a');
        for(const k of [-1,1]){
          patch(0x2b3946,[[k*.75,.528,5.33],[k*1.186,.528,5.33],[k*1.186,.921,5.33],[k*1.115,.921,5.33]]);
          for(let j=0;j<6;j++){
            const x=k*([1.094,.992,1.127,1.023,.904,1.148][j]),y=[.574,.574,.661,.656,.577,.751][j];
            r(navy,x,y,5.349,.079,.038,.079,half);
            r(lamp,x,y,5.371,.055,.016,.055,half);
          }
          b(steel,k*.965,.735,5.34,.034,.527,.022,0,0,-k*.802);
          b(lamp,k*1.194,.73,5.338,.024,.393,.026);
          b(lamp,k*1.064,.526,5.353,.247,.023,.014,0,0,k*.147);
        }
      }else{
        for(let i=0;i<6;i++)b(navy,0,.646+i*.059,-5.314,1.335,.022,.018);
        for(const k of [-1,1])for(let j=0;j<3;j++)r(j===2?amber:0xbb2219,k*1.046,.605+j*.173,-5.312,.146,.063,.146,half);
      }
    }else{
      if(s<0&&(shuttle||mountain)){
        for(let i=0;i<8;i++)b(black,0,.622+i*.039,-5.327,1.09,.014,.023);
        b(metal,0,1.086,-5.293,1.399,.016,.021);
      }
      if(coast){
        if(s>0)rounded(0xe6edf1,0,.413,5.32,1.955,.055,.056,.024);
        b(black,0,.631,s*5.329,1.612,.075,.018);
        b(steel,0,.645,s*5.341,1.486,.017,.009);
        r(metal,0,.793,s*5.345,.127,.023,.127,half);
        r(black,0,.793,s*5.358,.096,.018,.096,half);
      }
    }
    for(const sx of [-1,1]){
      if(foton)continue;
      if((mountain||shuttle)&&s===1)continue;
      const c=s===1?lamp:redLens;
      if(mountain){
        rounded(black,sx*.988,.724,-5.315,.351,.344,.061,.073);
        for(const [px,y,d] of [[1.055,.649,.107],[.917,.649,.107],[1.017,.797,.126]]){
          r(hub,sx*px,y,-5.351,d,.024,d,half);
          r(c,sx*px,y,-5.368,d*.74,.013,d*.74,half);
        }
      }else if(coast){
        b(navy,sx*.868,.756,s*5.308,.576,.187,.051,0,0,sx*.28);
        b(lightLens,sx*.881,.748,s*5.336,.468,.092,.027,0,0,sx*.28);
        b(c,sx*.873,.754,s*5.352,.386,.037,.012,0,0,sx*.28);
        for(let j=0;j<5;j++) b(s===1?lightLens:redLens,sx*(.738+j*.063),.750+j*.018,s*5.359,.029,.047,.008,0,0,sx*.28);
        b(black,sx*.98,.422,s*5.350,.229,.083,.022,0,0,-sx*.27);
        r(headLamp,sx*.987,.419,s*5.367,.064,.022,.064,half);
      }else if(shuttle){
        rounded(black,sx*.995,.765,-5.304,.312,.427,.075,.065);
        for(const [y,material] of [[.879,redLens],[.754,redLens],[.624,amberLens]]){
          b(hub,sx*1.001,y,-5.347,.231,.083,.025);
          b(material,sx*1.001,y,-5.366,.199,.052,.015);
        }
      }else{
        b(navy,sx*.862,.745,s*5.307,.526,.25,.046);
        b(c,sx*.87,.746,s*5.335,.417,.112,.024);
        b(amber,sx*1.127,.745,s*5.312,.039,.172,.046);
      }
    }
    }
  }

  {
  featureTarget=frontFinish;
  const {b,r}=finishKits[1];
  // Distinct front tooling, not just an alternate paint job on the generic city bus.
  if(mountain){
    const smile=[[-1.13,.960],[-.85,.918],[-.58,.892],[-.33,.878],[0,.872],[.33,.878],[.58,.892],[.85,.918],[1.13,.960],[1.085,.749],[.85,.665],[.58,.596],[.30,.558],[0,.548],[-.30,.558],[-.58,.596],[-.85,.665],[-1.085,.749]];
    sculptedFace(black,smile,5.283,.053,.012);
    pipe([[-1.07,.974,5.339],[-.56,.907,5.356],[0,.885,5.363],[.56,.907,5.356],[1.07,.974,5.339]],.009,metal);
    for(let row=0;row<6;row++)for(let i=-19+row;i<=19-row;i++){
      const x=(i+(row%2)*.47)*.041, y=.806-row*.044+.176*x*x;
      r((row+i+31)%4===0?grilleBlue:grille,x,y,5.347,.023,.014,.023,half);
    }
    r(metal,0,.798,5.363,.168,.026,.168,half);
    r(black,0,.798,5.378,.135,.013,.135,half);
    b(metal,-.018,.798,5.385,.018,.078,.005,0,0,-.46);
    b(metal,.018,.798,5.385,.018,.078,.005,0,0,.46);
    for(const s of [-1,1]){
      const pod=[[.697,.448],[.742,.396],[.97,.402],[1.103,.471],[1.173,.589],[1.154,.642],[1.062,.655],[.849,.569]].map(([x,y])=>[s*x,y]);
      sculptedFace(metal,pod,5.299,.047,.017);
      const inPod=pod.map(([x,y])=>[s*.935+(x-s*.935)*.91,.522+(y-.522)*.82]);
      sculptedFace(black,inPod,5.351,.012,.009);
      for(const [x,y,size] of [[.806,.468,.074],[.908,.498,.087],[1.031,.537,.105],[1.105,.586,.080]]){
        r(hub,s*x,y,5.376,size,.024,size,half);
        r(headLamp,s*x,y,5.392,size*.72,.013,size*.72,half);
        r(lamp,s*x,y,5.401,size*.38,.008,size*.38,half);
      }
      b(metal,s*.984,.421,5.375,.184,.008,.01,0,0,s*.32);
    }
  } else if(shuttle){
    rounded(black,0,.755,5.299,1.92,.187,.09,.068);
    ink('GOLDEN DRAGON',0,.752,5.351,.99,.147,0,'#e4e8e9');
    ink('仙 游',-.561,.967,5.33,.54,.146,0,'#af1d20');
    ink('公 交', .561,.967,5.33,.54,.146,0,'#af1d20');
    r(metal,0,.968,5.325,.172,.024,.172,half);
    r(black,0,.968,5.342,.145,.012,.145,half);
    for(const yaw of [-.6,.6])b(metal,0,.965,5.35,.091,.015,.008,0,0,yaw);
    for(const s of [-1,1]){
      const pod=[[.685,.647],[.759,.607],[.924,.629],[1.095,.733],[1.179,.903],[1.151,.953],[1.014,.872],[.824,.755]].map(([x,y])=>[s*x,y]);
      sculptedFace(black,pod,5.297,.043,.015);
      sculptedFace(metal,pod.map(([x,y])=>[s*.925+(x-s*.925)*.94,.78+(y-.78)*.87]),5.343,.018,.010);
      for(const [p,y,d] of [[.805,.695,.107],[.951,.739,.118],[1.06,.817,.101]]){
        r(black,s*p,y,5.367,d,.018,d,half);
        r(hub,s*p,y,5.379,d*.84,.016,d*.84,half);
        r(headLamp,s*p,y,5.389,d*.61,.013,d*.61,half);
        r(lamp,s*p,y,5.397,d*.24,.006,d*.24,half);
      }
      pipe([[s*.716,.643,5.375],[s*.949,.671,5.376],[s*1.088,.772,5.369],[s*1.145,.874,5.355]],.01,lightLens);
      r(black,s*.958,.378,5.331,.141,.039,.141,half);
      r(metal,s*.958,.378,5.356,.113,.02,.113,half);
      r(headLamp,s*.958,.378,5.369,.083,.014,.083,half);
    }
  }
  label(featureTarget,step.line+'   '+step.direction,0,shuttle?2.459:2.438,5.23,shuttle?1.737:1.972,shuttle?.214:.229,0,foton?'#ff3528':'#ffae3e','#122126');
  if(coast)ink('莆 田 公 交',0,.928,5.32,1.0,.153,0,'#173f66');
  featureTarget=rearFinish;
  label(rearFinish,step.line+'   '+step.direction,0,shuttle?2.30:2.386,-5.24,shuttle?1.56:1.58,.206,PI,foton?'#ff3528':'#ffbd4b','#142728');
  finishKits[1].bake();finishKits[-1].bake();
  layOnEnd(frontFinish,1);layOnEnd(rearFinish,-1);
  featureTarget=root;
  const wipe=finish(0x20292a,.57,.11);
  // Thin outer blades with backface culling; a rear view should read the
  // window, not mistake the front blades for a second set on the tailgate.
  function blade(x,y,v,w,thickness,off){
    const l=Math.hypot(v-x,w-y), dx=(w-y)/l*thickness, dy=(x-v)/l*thickness;
    skin(wipe,[[x-dx,y-dy],[x+dx,y+dy],[v+dx,w+dy],[v-dx,w-dy]].map(([a,h])=>[a,h,endAtX(1,a,h)+off]));
  }
  for(const x of [-.601,.484]){
    blade(x,1.164,x+.202,1.358,.013,.032);
    blade(x+.087,1.201,x+.553,1.684,.013,.026);
  }
  }
  label(root,step.line+'   '+step.direction,-1.27,2.405,2.178,2.32,.231,-half,foton?'#ff3528':'#ffd060','#112426');
  if(coast)ink('莆 田 公 交',-1.263,.589,1.27,1.32,.211,-half,'#fdfdf4');
  if(shuttle)for(const s of [-1,1])ink('纯电动公交车',s*1.264,.98,-2.93,2.83,.196,s*half,'#b31e22');
  for(const sx of [-1,1]){
    if(shuttle){
      pipe([[sx*1.134,2.283,endAtX(1,sx*1.134,2.283)+.007],[sx*1.33,2.453,5.271],[sx*1.50,2.403,5.446],[sx*1.585,2.276,5.442]],.042,metal);
      rounded(steel,sx*1.586,2.169,5.435,.232,.364,.164,.077);
      rounded(black,sx*1.587,2.168,5.355,.177,.303,.026,.012);
      rounded(0x8eb3bf,sx*1.587,2.175,5.336,.145,.266,.014,.006);
    }else{
      pipe([[sx*1.206,2.357,endAtX(1,sx*1.206,2.357)-.011],[sx*1.442,2.39,5.155],[sx*1.565,2.337,5.145],[sx*1.572,2.245,5.143]],.038,black);
      rounded(black,sx*1.57,2.139,5.146,.213,.402,.137,.065);
      rounded(0x829da7,sx*1.57,2.151,5.071,.151,.32,.016,.007);
      rounded(0x657e89,sx*1.57,1.977,5.074,.121,.044,.014,.006);
    }
  }
  // Bucket shells, softened upholstery and accent piping. Every mesh remains
  // in the same per-passenger tag contract for ray-picking, including headrests.
  function seat(x,z,driver=false){
    const c=driver?navy:seatTrim, shell=driver?0x2a343b:shuttle?0x2b3c46:0xc6d3d2;
    const bottom=(Math.abs(z+3.39)<.64||Math.abs(z-2.43)<.57)&&!driver?.995:.79;
    const mk=(color,x,y,z,w,h,d,radius,tilt=0)=>{
      const mesh=rounded(color,x,y,z,w,h,d,radius);
      mesh.rotation.x=tilt;
      if(!driver)mesh.userData.seatId=seats.length;
    };
    if(!driver)seatTag(seats.length);
    for(const dx of [-.117,.117]){
      b(black,x+dx,(bottom+deckY)/2,z+.029,.043,bottom-deckY,.179);
      b(hub,x+dx,deckY+.024,z+.029,.077,.047,.259);
    }
    const high=shuttle&&!driver;
    mk(shell,x,bottom-.029,z,.448,.103,.454,.034);
    mk(c,x,bottom+.028,z+.012,.421,.104,.412,.047);
    mk(shell,x,bottom+(high?.41:.278),z-.224,.428,high?.824:.554,.093,.040,-.119);
    mk(c,x,bottom+(high?.402:.271),z-.174,.397,high?.775:.518,.085,.039,-.119);
    const strap=shuttle?0x88a7c8:mountain?0x528f91:coast?0x73b6d2:0x4896c8;
    if(high){
      mk(strap,x,bottom+.735,z-.183,.322,.128,.077,.036,-.105);
      for(const h of [.157,.389,.606])b(0x5a7c9b,x,bottom+h,z-.105-.06*h,.328,.008,.006);
      mk(c,x+(x<0?.216:-.216),bottom+.179,z+.010,.05,.056,.289,.022);
    }else{
      for(const sx of [-1,1])r(gold,x+sx*.145,bottom+.569,z-.238,.025,.114,.025);
      mk(gold,x,bottom+.629,z-.243,.32,.034,.032,.016);
      mk(strap,x,bottom+.047,z+.199,.319,.022,.025,.008);
    }
    if(!driver)seats.push({x,z,y:bottom+.778,pickY:bottom+.29,pickZ:z-.18});
    seatTag(undefined);
  }
  for(const s of [-1,1]){
    for(const z of [-4.5,-3.56,-2.6,-1.66,-.7,.26,1.22,2.18,3.14]){
      if(s===-1&&(z>2.8||z> -1.5&&z<.5))continue;
      if(shuttle&&(z===-2.6||z===2.18))continue;
      seat(s*.85,z);
    }
    for(const z of [-4.33,-2.407,.565,2.42]){
      if(s===-1&&z===.565)continue;
      r(gold,s*.544,1.426,z,.034,2.164,.034);
      b(navy,s*.544,1.30,z,.089,.133,.085);
      b(0xb84330,s*.544,1.31,z+.046,.05,.063,.013);
    }
    r(gold,s*.544,2.32,-.413,.038,8.254,.038,half);
    for(let n=0;n<14;n+=shuttle?2:1){
      const z=-4.003+n*.551;
      b(navy,s*.544,2.22,z,.027,.177,.044);
      b(gold,s*.544,2.122,z,.035,.037,.151);
      for(const dz of [-.064,.064])b(gold,s*.544,2.064,z+dz,.035,.122,.028);
      r(gold,s*.544,2,z,.035,.159,.035,half);
    }
  }
  // Front fare reader, instrument console and wheel.
  seat(.74,4.017,true);
  root.add(createBusDriver(family));
  b(navy,.61,.905,4.959,1.156,.465,.374);
  b(navy,.782,1.17,4.846,.502,.14,.183);
  for(const dx of [-.106,.106])r(steel,.784+dx,1.195,4.742,.094,.027,.094,half);
  // Instruments face the driver rather than floating in the windscreen.
  for(const [x,y,z] of [[.682,1.207,4.734],[.886,1.207,4.734]]){
    r(black,x,y,z,.081,.011,.081,half);
    for(let n=-4;n<=4;n++){
      const a=n*.46;
      b(0xb8cfcc,x+Math.sin(a)*.029,y+Math.cos(a)*.029,z-.007,.003,.005,.005,0,0,-a);
    }
    b(0xe36e51,x,y+.009,z-.009,.004,.032,.005,0,0,-.58);
  }
  const monitor=finish(0x213b46,.49,.04);
  monitor.emissive.setHex(0x143540);monitor.emissiveIntensity=.42;
  rounded(black,.501,1.233,4.755,.12,.10,.027,.011);
  b(monitor,.501,1.242,4.739,.093,.049,.008);
  b(0x77a6a2,.501,1.246,4.734,.071,.004,.003);
  for(const [i,c] of [0x98b8ad,0xcaaa72,0xb8655b,0x899a9c].entries()){
    b(c,1.018,1.187,4.69+i*.037,.038,.017,.024);
  }
  r(navy,.721,.916,4.569,.055,.786,.055);
  const rim=new T.Mesh(new T.TorusGeometry(.203,.016,8,28),new T.MeshStandardMaterial({color:navy}));
  rim.position.set(.721,1.29,4.569);rim.rotation.x=1.04;root.add(rim);
  b(navy,.72,1.29,4.569,.396,.029,.029);
  // Inner toe panel prevents reverse-side trim from showing through the curved nose.
  const toePanel=finish(foton?0x726d53:mountain?0x8a8173:0x889393,.82,.025);
  toePanel.side=T.DoubleSide;
  endBand(toePanel,1,.382,u=>1.115+.082*Math.abs(u)**6,-.94,.94,-.064);
  const animateDriverFan=addDriverEnclosure(root,family);
  r(gold,.364,1.446,3.657,.033,2.20,.033);
  b(teal,.364,1.467,3.657,.141,.29,.184);
  b(0x9dd6b4,.29,1.482,3.657,.018,.161,.137);
  for (const mid of [boardingZ,exitZ]){
    b(gold,-1.16,.35,mid,.169,.02,1.294);
    for(const side of [-1,1]){
      const leaf=new T.Group(),k=kit(leaf,parkedFinish);
      root.add(leaf);
      k.b(navy,0,.612,0,.072,.493,.634);
      const window=new T.Mesh(new T.PlaneGeometry(.596,1.327),glass);
      window.rotation.y=half;window.position.set(-.041,1.527,0);leaf.add(window);
      const gloss=new T.Mesh(new T.PlaneGeometry(.573,.052),reflection);
      gloss.rotation.y=half;gloss.position.set(-.043,2.147,0);leaf.add(gloss);
      k.b(black,-.054,.974,0,.029,.07,.585);
      k.b(metal,-.040,.989,0,.014,.016,.549);
      k.b(black,-.059,1.219,side*.249,.039,.230,.041);
      k.b(metal,-.067,1.221,side*.248,.024,.149,.019);
      k.b(amberLens,-.057,.431,.20,.020,.048,.069);
      for(const z of [-.3,.3])k.b(navy,0,1.588,z,.071,1.455,.042);
      k.b(navy,0,2.241,0,.07,.132,.637);
      k.b(gold,0,1.153,0,.074,.035,.591);
      if(foton){
        k.b(white,-.043,.659,0,.019,.348,.496);
        k.b(green,-.046,.449,0,.021,.083,.500);
      }else if(shuttle){
        const y=Math.max(.46,Math.min(.751,lowerWave(mid+side*.32)));
        k.b(white,-.044,.640,0,.015,.378,.494);
        k.b(sidePaint,-.054,(y+.453)*.5,0,.015,y-.453,.494);
        k.b(sideWave,-.056,y+.028,0,.014,.056,.493);
      }else{
        k.b(blue,-.039,.607,0,.079,.357,.494);
        if(coast)k.b(trim,-.08,.738,0,.011,.077,.494);
      }
      k.bake();
      doors.push({mid,side,leaf});
    }
  }
  bake();batchRounded();
  function setDoors(front,back,seconds){
    animateDriverFan(seconds);
    for(const {mid,side,leaf} of doors){
      const open=mid===boardingZ?front:back;
      leaf.position.set(-1.213-open*.131,0,mid+side*(.321+open*.633));
    }
  }
  setDoors(1,0);
  return {root,seats,windows,setDoors,lengthScale};
}

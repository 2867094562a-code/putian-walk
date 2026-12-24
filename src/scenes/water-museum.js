import {barrier} from './water-kit.js';
import {rest} from './water-visit.js';

// Interpretive park + museum. The doors stay open; no teleportation or
// toggling collisions to enter. The model is an exhibit, not a live control.
export function park(k,low,colliders,seats=[]){
  const {box,beam,add,pick,tree,rock,sign,rail,rng}=k;
  const block=(x,z,w,d)=>colliders.push(barrier(x-w/2,x+w/2,z-d/2,z+d/2));
  const stone=['#d2c4ac','#cdc0a6','#c9b99d','#d5c7ac','#c3b59f'];
  const red='#9b462e',dark='#663a27',ochre='#d39a55';
  for(let i=0;i<20;i++)for(let j=0;j<14;j++){
    const x=-28.5+3*i,z=13+2*j;
    add('stone',x,-.09,z,2.983,.18,1.988,pick(stone));
  }
  for(const s of [-1,1])rail(30*s,12,30*s,40,0,true);
  rail(-30,40,30,40,0,true);
  // Raised tree islands and frame stones shape a garden path. One side
  // opens onto the riverside pavilion, the other onto the exhibition hall.
  function bed(x,z,w,d){
    block(x,z,w,d);
    add('stone',x,.13,z,w,.26,d,'#928675');
    box(x,.26,z,w-.46,.14,d-.46,'#79843e');
    for(let i=0;i<Math.floor(w*d/5);i++){
      const tx=x+(rng()-.5)*(w-1.6),tz=z+(rng()-.5)*(d-1.6);
      rock(tx,.41,tz,.63,.36+rng()*.57,.66,pick(['#91aa57','#859943','#637c3f','#b2ac52']));
    }
    const n=Math.max(1,Math.floor(Math.max(w,d)/5));
    for(let i=0;i<n;i++){
      const f=(i+.5)/n-.5;
      tree(x+(w>d?f*w:0),.3,z+(d>=w?f*d:0),.83+rng()*.33,['#a5a142','#798844','#84983e','#789150']);
    }
  }
  for(const b of [[-21,16,10,5],[-25,27,3,10],[-15,25,9,5],[-9,34,11,4],[-4,25,4,7],[1,15.8,8,4],[22,16,8,4],[25,25,4,7],[24,34,5,4],[10,37,15,2]])bed(...b);
  for(const [idx,[x,z,yaw]] of [[-21,19.1,Math.PI],[-15,28.2,Math.PI],[-8,31.3,0],[1,18.55,Math.PI],
    [22,18.6,Math.PI],[24,31.28,0],[10,35.35,0]].entries()){
    rest(k,colliders,seats,'mulan-garden-'+idx,'花园长凳',x,z,0,2.56,yaw);
  }
  for(let i=0;i<20;i++)tree(-33+i*3.4,-.14,42+rng()*2,.83+rng()*.5);
  for(const s of [-1,1])for(const d of [-1,1])block(-9+s*2.9,15.8+d*2.22,.62,.62);
  for(const s of [-1,1]){
    const x=-9+s*2.9,yaw=s*Math.PI*.5;
    rest(k,colliders,seats,'mulan-pavilion-'+s,'临水小亭长凳',x,15.8,.275,2.94,yaw);
  }
  // The orientation board moves beside the planter, outside the central aisle.
  for(const x of [4.75,5.91])box(x,.755,13.67,.08,1.51,.114,dark);
  block(5.33,13.67,1.4,.15);
  box(5.33,1.281,13.67,1.39,.466,.131,dark);
  sign(5.33,1.282,13.597,1.31,.403,Math.PI,'纪念馆 ↗','#ffedb9','#325946');

  // Three doors, bracketed red colonnade, lime plaster and ridged tile roof.
  function wall(x,z,w,d) {
    block(x,z,w,d);
    box(x,1.99,z,w,3.98,d,'#f3e4c7');
    add('stone',x,.266,z,w+.035,.53,d+.035,'#877564');
    box(x,.55,z,w+.06,.084,d+.06,red);
  }
  wall(10,32,18,.3);
  for(const s of [-1,1]){
    wall(10+s*5.5,22,7,.3);
    for(const b of [-1,1])wall(10+s*9,27+b*3.3,.3,3.4);
    for(const z of [25.32,28.68]){
      box(10+9*s,1.96,z,.45,3.92,.284,red);
      block(10+9*s,z,.45,.284);
    }
    box(10+9*s,3.68,27,.42,.65,3.31,dark);
    box(10+9*s,3.35,27,.46,.085,3.27,ochre);
    // Window grilles visible from both faces of the front facade.
    for(const face of [-1,1]){
      const x=10+s*5.51,z=22+face*.175;
      box(x,1.97,z,4.85,2.15,.062,dark);
      box(x,1.97,z+face*.05,4.65,1.94,.054,'#64867f');
      for(let i=-7;i<=7;i++)box(x+i*.317,1.97,z+face*.11,.054,2.03,.099,red);
      for(const i of [-.86,-.56,.56,.86])box(x,1.97+i,z+face*.115,4.72,.079,.102,red);
    }
    for(const offset of [2.116,5.51,8.91]){
      const x=10+s*offset;
      block(x,21.03,.594,.594);
      add('stone',x,.18,21.03,.59,.36,.59,'#88765a');
      add('pole',x,2.075,21.03,.197,3.65,.197,red);
      for(const y of [.435,3.41])add('disc',x,y,21.03,.216,.067,.216,ochre);
      for(let i=0;i<3;i++)box(x,3.52+i*.145,21.03,.46+i*.29,.16,.51+i*.12,i%2?dark:red);
    }
    box(10+s*2.07,1.97,22,.24,3.94,.5,red);
    block(10+s*2.07,22,.24,.5);
    box(10,4.8,27+s*3.04,20.52,.23,6.52,'#44483e',0,s*.341);
    box(10,3.74,27+s*6.06,20.5,.23,.22,dark);
    for(let i=-30;i<=30;i++)beam([10+i*.334,6.015,27],[10+i*.334,3.807,27+s*6.17],.107,i%2?'#756c57':'#655945');
    beam([10+s*9.12,6.064,27],[10+s*11.23,6.88,27],.235,red);
    beam([10+s*9.64,6.14,27],[10+s*11.35,6.98,27],.081,ochre);
  }
  box(10,6.025,27,20.2,.25,.34,red);
  box(10,3.98,27,18.96,.14,10.48,'#ad7350');
  box(10,3.813,21.03,19.64,.34,.34,red);
  box(10,3.22,21.03,4.05,.84,.28,dark);
  sign(10,3.22,20.879,3.88,.745,Math.PI,'木兰陂纪念馆','#ffe6a1','#284a46');
  for(let i=0;i<7;i++){
    box(1.42+i*2.86,3.8,27,.22,.232,10.1,dark);
    box(10,3.87,22.58+i*1.5,18.15,.138,.093,red);
  }
  for(const x of [4,10,16])for(const z of [24,30]){
    add('pole',x,3.63,z,.043,.6,.043,dark);
    add('disc',x,3.24,z,.258,.49,.258,'#ffcb71');
    for(const s of [-1,1])add('disc',x,3.24+s*.24,z,.267,.082,.267,red);
  }
  // Sequential exhibition, right-to-left in world coordinates, so the
  // approach from the door reads chronologically from the visitor's left.
  for(const [i,title] of ['1064 · 钱四娘','1068 · 林从世','1083 · 李宏与冯智日'].entries()){
    const x=15.4-5.4*i;
    box(x,1.93,31.766,4.83,2.41,.148,dark);
    box(x,1.93,31.683,4.65,2.21,.049,'#ddc69b');
    sign(x,2.574,31.652,4.28,.573,Math.PI,title,'#f8e6ab','#4a5441');
    // Layered wooden reliefs of the stream, hills and dike.
    for(let h=0;h<3;h++){
      const X=x+(h-1)*1.17;
      for(const s of [-1,1])beam([X+s*.789,1.26,31.618],[X,1.89+.31*Math.sin(h*2.4+i),31.618],.084,'#627249');
    }
    for(let j=0;j<3;j++)box(x,1.084+j*.107,31.597,4.22,.058,.063,'#448889');
    for(let j=-4;j<=4;j++)box(x+j*.399,1.363,31.538,.31,.162,.13,j<2*i?'#896d4e':'#c3a97b');
  }
  // The cutaway teaching model, intentionally only three bays.
  block(10,27,5.56,2.42);
  add('grain',10,.38,27,5.3,.76,2.29,dark);
  box(10,.76,27,5.56,.156,2.42,'#ba8542');
  box(10,.848,27,5.31,.1,2.19,'#385950');
  sign(10,.45,25.846,2.53,.39,Math.PI,'堰闸原理 · 示意模型','#ffedb9','#325946');
  box(10,.933,27.645,4.8,.16,.791,'#48a8a6');
  for(let j=0;j<4;j++){
    const x=10+1.238*(j-1.5);
    add('stone',x,1.3,27,.202,.819,.72,'#b3a68a');
    for(let k0=0;k0<4;k0++)add('stone',x,1.04-.038*k0,26.58-k0*.153,.201,.24-.071*k0,.162,'#988f75');
    add('stone',x,1.721,27,.266,.073,.782,'#dfcfab');
    for(const s of [-1,1])box(x+s*.11,1.415,26.916,.061,.792,.094,'#57463b');
  }
  for(const s of [-1,1]){
    for(let j=0;j<6;j++)rock(10+s*2.212,.961,26.25+.29*j,.211,.125,.195,pick(stone));
  }
  return (x,z)=>Math.abs(x+9)<3.85&&Math.abs(z-15.8)<3.235?.275:0;
}

export function parkActions(T,scene,k){
  const {group}=scene;
  // Animated traces only; the player's switch cannot alter the historic weir.
  const pose=new T.Object3D();
  const traces=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(),3*5*2);
  traces.frustumCulled=false;traces.visible=false;traces.name='水流方向 · 堰前、闸口、护坦';group.add(traces);
  const reviewColors=[new T.Color('#83cab7'),new T.Color('#ffe293'),new T.Color('#bfe0bf')];
  const gates=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial(),3*5);
  for(let bay=0;bay<3;bay++)for(let p=0;p<5;p++){
    pose.position.set(10+(bay-1)*1.238,.991+p*.125,26.98);
    pose.scale.set(1.012,.12,.136);pose.updateMatrix();
    gates.setMatrixAt(5*bay+p,pose.matrix);gates.setColorAt(5*bay+p,new T.Color(p===4?'#b57b36':p%2?'#99502d':'#7b4027'));
  }
  const flume=new T.InstancedMesh(new T.BoxGeometry(.974,.072,1.19),new T.MeshBasicMaterial({color:'#4fbfc2'}),3);
  const streams=new T.InstancedMesh(new T.BoxGeometry(.069,.018,.213),new T.MeshBasicMaterial({color:'#ecfff7'}),3*7);
  for(let i=0;i<3;i++)flume.setMatrixAt(i,new T.Matrix4().makeTranslation(10+1.238*(i-1),.967,26.48));
  flume.visible=streams.visible=false;streams.frustumCulled=false;
  group.add(gates,flume,streams);
  let on=false,clock=0;
  const open=[0,0,0],lift=[0,0,0];
  gates.userData.open=open;
  gates.userData.lift=lift;
  const {add,box,sign}=k;
  // Controls are mounted on the skirt outside the old model collider.
  for(const [bay,place] of [[0,'右'],[1,'中'],[2,'左']]){
   const x=10+(bay-1)*1.238;
   sign(x,.726,25.741,.61,.18,Math.PI,place+'闸','#fff3ba','#425d53');
   add('grain',x,.864,25.741,.36,.13,.134,'#ae8453');
   box(x,.907,25.692,.21,.026,.05,'#a9824c');
  }
  const frame=scene.update;
  scene.update=(dt,t=0)=>{
    frame(dt,t);clock+=dt;
    if(on){
      for(let line=0;line<3;line++)for(let i=0;i<5;i++){
        const phase=(clock*.094+i*.2+line*.036)%1, x=-9+23*phase;
        const z=5-2.65*(3.5+line*5);
        const level=scene.riverStage?.visual;
        // Three quiet strands always ride the same surfaces as the advancing water.
        const start=-.613+(level?.x??0),end=-2.095+(level?.y??0);
        const y=T.MathUtils.lerp(start,end,T.MathUtils.smoothstep(x,1.45,11.5))+.062*Math.sin(Math.PI*phase);
        const color=reviewColors[x<-.6?0:x<6.2?1:2], width=x<-.6?.79:x<6.2?1.06:.93;
        for(let side=0;side<2;side++){
          const s=side*2-1, index=(line*5+i)*2+side, spread=Math.sin(Math.PI*phase);
          pose.position.set(x-s*.059,y+s*.006,z+s*.11);pose.scale.set(width*.48*spread,.016,.045*spread);
          pose.rotation.set(0,s*.069,0);pose.updateMatrix();
          traces.setMatrixAt(index,pose.matrix);traces.setColorAt(index,color);
        }
      }
      traces.instanceMatrix.needsUpdate=true;traces.instanceColor.needsUpdate=true;
    }
    const using=lift.some(a=>a>.01)||open.some(Boolean);
    if(using)for(let bay=0;bay<3;bay++){
      const x=10+1.238*(bay-1);
      lift[bay]=T.MathUtils.damp(lift[bay],.231*open[bay],5.5,dt);
      if(lift[bay]<.001)lift[bay]=0;
      for(let p=0;p<5;p++){
        pose.position.set(x,.991+p*.125+lift[bay],26.98);
        pose.scale.set(1.012,.12,.136);pose.rotation.set(0,0,0);pose.updateMatrix();
        gates.setMatrixAt(5*bay+p,pose.matrix);
      }
      const fscale=lift[bay]>.011?Math.min(1,lift[bay]/.161):0;
      pose.position.set(x,.958+fscale*.009,26.48);pose.scale.set(fscale,1,fscale);
      pose.updateMatrix();flume.setMatrixAt(bay,pose.matrix);
      for(let i=0;i<7;i++){
        const f=(clock*(.8+fscale*.6)+i*.69)%1;
        pose.position.set(x+.12*(i-3)*fscale,.998+fscale*.016,26.795-f*.778);
        pose.scale.set(fscale,fscale,fscale);pose.updateMatrix();streams.setMatrixAt(bay*7+i,pose.matrix);
      }
    }
    streams.visible=flume.visible=lift.some(a=>a>.019);
    if(using){gates.instanceMatrix.needsUpdate=true;flume.instanceMatrix.needsUpdate=true;streams.instanceMatrix.needsUpdate=true;}
  };
  scene.interactions=[
    {position:[13.6,1.65,7.58],title:'堰上水流',radius:7,label:()=>on?'隐藏水流方向':'追踪水流',
      activate(){traces.visible=on=!on;return on?'青色箭头从堰前过来，金色经过闸口，浅绿越过护坦。跟着一支箭看，水从哪里降了下去。':'已隐藏导览箭头。'}},
    {id:'mulan-model',position:[10,1.65,23.82],target:[10,1.31,25.76],title:'馆内水工模型',hint:'站到模型前，正对模型可整排升降闸板。',
      radius:2.5,label:()=>open.some(Boolean)?'三闸归位':'同时提起三闸',
      activate(){const on=!open.some(Boolean);open.fill(on?2:0);return on?'三道水束同时经过闸下。':'三块闸板落下，观察闸前留住的水。';}},
    ...['右','中','左'].map((place,bay)=>{
      const x=10+(bay-1)*1.238,z=bay===1?24.77:24.5;
      return {id:'mulan-model-'+bay,position:[x,1.65,z],target:[x,.917,25.713],
       title:'水工模型 · '+place+'闸',radius:1.58,
       hint:'对准标明'+place+'闸的拨片，逐档调节，比较三条水槽。',
       label:()=>open[bay]===0?'提'+place+'闸至半开':open[bay]===1?'全开'+place+'闸':'落下'+place+'闸',
       activate(){open[bay]=(open[bay]+1)%3;return open[bay]?'观察'+place+'闸下方的出水。':place+'闸落下，等这一槽退水。';}};
    })
  ];
  return scene;
}

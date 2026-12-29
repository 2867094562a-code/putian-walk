// County Lane. Sources for the two distinct gates, their reading order and ornament:
// https://fjpt.wenming.cn/wmjj/202209/t20220927_7815108.shtml
// https://bbs.0594.com/thread-661917-1-1.html and VJshi 35949720, 00:02–00:11.
// Both axes are compressed around the walkable workshops. All carvings are original
// approximations of the subjects, rather than images copied from the photographs.
export const countyGates=[
  {z:16.49,facing:1,inscription:'邦名獻文',name:'文献名邦'},
  {z:-13.27,facing:-1,inscription:'邑雄蘭壺',name:'壶兰雄邑'}
];

function reliefCanvas(low){
 const cv=document.createElement('canvas'),N=low?512:1024;
 cv.width=N;cv.height=N;
 const g=cv.getContext('2d');
 g.scale(N/1024,N/1024);
 g.lineCap='round';g.lineJoin='round';
 let seed=4742;
 const step=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 // Bevel the cut lines with a grey foot and a lighter north-west rim.
 const cut=(path,w)=>{
   for(const [dy,tone,sw] of [[4,'#535658',w+3],[0,'#e2dfd5',w],[1,'#aeaead',w*.62]]){
     g.save();g.translate(0,dy);g.strokeStyle=tone;g.lineWidth=sw;g.stroke(path);g.restore();
   }
 };
 const line=(a,w=6)=>cut(new Path2D(a),w);
 const frame=(i,h,flat)=>{
   g.setTransform(N/1024,0,0,N/1024,0,i*N/1024);
   const gradient=g.createLinearGradient(0,0,0,h);
   gradient.addColorStop(0,flat?'#b6b6b1':'#595956');
   gradient.addColorStop(.28,flat?'#dddbd1':'#999a92');
   gradient.addColorStop(1,flat?'#cdccc4':'#7c7c7a');
   g.fillStyle=gradient;g.fillRect(0,0,1024,h);
   g.fillStyle='rgba(56,52,47,.16)';
   for(let j=0;j<h*14;j++)g.fillRect(step()*1024,step()*h,step()*3,step()*2.5);
   if(typeof Path2D==='function'){
     const frame=new Path2D();frame.rect(13,9,998,h-19);cut(frame,6);
   }
 };
 for(const [i,q] of countyGates.entries()){
   frame(i*236,236,true);
   g.fillStyle='#253d36';g.textAlign='center';g.textBaseline='middle';
   g.font='600 160px "STKaiti","KaiTi","Noto Serif CJK SC",serif';
   Array.from(q.inscription).forEach((ch,j)=>{
     g.fillStyle='#f8f3db';g.fillText(ch,194+j*213,130);
     g.fillStyle='#233832';g.fillText(ch,191+j*213,127);
   });
 }
 // A canvas recorder without a native path rasterizer can still audit the text.
 if(typeof Path2D!=='function')return cv;
 // Cloud scroll band under the coping.
 frame(472,138,false);
 for(let i=0;i<10;i++){
  g.save();g.translate(59+i*100,62);g.scale(i%2?-1:1,1);
  line('M-44 30 Q-48 -19 -26 -11 C-31 -52 34 -54 24 -13 C59 -23 54 45 20 28 Q-36 53 -14 1 Q11 -25 16 1 Q13 19 0 9',8);
  g.restore();
 }
 for(let north=0;north<2;north++){
  frame(610+207*north,207,false);
  // Mountains above shallow water. The five southern figures are silhouettes
  // under their caps. At the north gate the landforms occupy the whole slab.
  for(let n=0;n<2;n++){
   let path='M28 '+(90+n*29);
   for(let j=0;j<40;j++)path+=' L'+(47+j*24)+' '+(89+n*27-(1+Math.sin(j*1.71+n))*(16+step()*15)-step()*21);
   line(path,7+n*4);
  }
  for(let j=0;j<25;j++){
   const x=24+j*38,y=151+step()*20;
   line('M'+x+' '+y+' q20 -9 36 1',4);
  }
  for(let j=0;j<5;j++){
   g.save();g.translate(133+j*188,0);
   if(north&&j%2){
    for(let y=59;y<=139;y+=20)line('M-41 '+y+' l41 -13 41 13 h-82',7);
    line('M-22 63 v86 h44 v-86 M0 44 V26',8);
   }else if(!north){
    g.fillStyle='#a1a29b';g.fill(new Path2D('M-20 80 L-41 168 L39 166 L19 80 Z'));
    line('M-36 48 L-15 49 Q-12 28 14 37 L18 49 H36 M-13 51 Q-17 84 0 83 Q18 76 12 52 Z',7);
    line('M-14 78 Q-45 81 -46 128 L-30 135 L-37 165 L35 165 L28 130 L49 120 Q33 77 14 78 L-8 125 L-18 148 M-16 82 L18 112 L31 131 M-36 122 L-6 102',9);
   }else for(let k=0;k<3;k++){
    g.save();g.translate(k*27-29,18*(k%2));
    line('M-9 136 L-6 94 Q14 67 2 44 M-7 97 L-24 82 M-6 126 L23 106 M-11 60 Q-4 27 24 53 Q14 41 -11 60 M-43 83 Q-33 60 -10 79 Z M1 106 Q27 80 38 105 Z',7);
    g.restore();
   }
   g.restore();
  }
 }
 return cv;
}

export function countyLane(k,T,low,bounce){
 const {box,local,rod,block,orb,quad}=k;
 const stone=0xc8c6bd,edge=0xe0dfd4,base=0xb7b6b0,oxide=0x747570;
 const surface=[],uv=[];
 for(const gate of countyGates)local(0,0,gate.z,0,()=>{
  // The lettering is read from right to left. Draw a fresh front face for
  // each approach so the inscription is never mirrored on the reverse.
  function band(x,y,w,h,d,offset,length,side){
   const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
   for(const j of [0,1,2,0,2,3]){
    const [a,b]=corners[j];
    surface.push(x+a*w*.5*side,y+b*h*.5,gate.z+side*d);
    uv.push(a<0?.004:.996,1-(offset+(b<0?length-2:2))/1024);
   }
  }
  for(const s of [-1,1])for(const inside of [true,false]){
   const x=s*(inside?1.904:3.42),h=inside?5.53:4.906;
   const w=inside?.429:.36;
   block(x,0,w+.158,inside?1.1:.779,h+.756);
   box(x,.086,0,w+.176,.16,inside?1.121:.79,base);
   box(x,(h+.1)/2,0,w,h-.1,w,stone);
   // The bottom of each post is held by two lower, tapered cheek stones.
   for(const front of [-1,1]){
    const a=x-w*.5-.037,b=x+w*.5+.037;
    const z=front*(inside?.499:.348),top=inside?1.426:1.287;
    const q=front*w*.42;
    for(const u of [a,b])quad([u,.134,q],[u,.134,z],[u,top-.13,z],[u,top,q]);
    quad([a,.134,z],[b,.134,z],[b,top-.13,z],[a,top-.13,z]);
    quad([a,top-.13,z],[b,top-.13,z],[b,top,q],[a,top,q]);
    if(inside){
     box(x,top-.068,z*.797,.404,.071,.256,edge);
     orb(x,top+.024,z*.809,.145,.096,.11,base,7,4);
     orb(x,top+.149,z*.86,.122,.123,.112,edge,7,4);
     for(const u of [-1,1])orb(x+u*.095,top+.208,z*.86,.045,.046,.042,base,5,3);
    }
   }
   // Tall spiral-carved uprights with lateral cloud-shaped wings.
   box(x,h,0,w+.149,.074,w+.173,edge);
   box(x,h-.067,0,w+.067,.072,w+.067,base);
   rod([x,h,0],[x,h+.79,0],w*.445,stone,low?8:12,w*.387);
   const n=low?16:32;
   const at=i=>[x+Math.cos(8*Math.PI*i/n)*w*.402,h+.074+.66*i/n,Math.sin(8*Math.PI*i/n)*w*.402];
   for(let i=0;i<n;i++)rod(at(i),at(i+1),.058,edge,4,.058,false);
   for(const side of [-1,1]){
     const y=h-.463;
     rod([x,y,0],[x+.524*side,y+.225,0],.124,base,6,.06);
     for(const [a,b,r] of [[.235,.052,.115],[.365,.084,.159],[.49,.193,.117]]){
       orb(x+a*side,y+b,0,r,r,.12,stone,6,3);
       if(!low)for(const c of [-1,1])orb(x+a*side,y+b,.105*c,r*.64,r*.65,.051,edge,7,3);
     }
   }
   for(const front of [-1,1]){
    const Z=gate.z+w*.501*front;
    bounce.post(x,Z,front,w,h);
    box(x,h-.079,front*w*.563,.145,.08,.111,oxide);
   }
  }
  box(0,4.38,0,3.66,1.41,.294,stone);
  box(0,4.342,0,2.25,.574,.356,edge);
  for(const [y,h,d,c] of [[3.823,.373,.422,base],[4.041,.053,.4,edge],[4.688,.058,.393,edge],[5.049,.073,.49,edge]])box(0,y,0,3.59,h,d,c);
  for(const f of [-1,1]){
    band(0,4.348,2.165,.511,.182,gate.facing>0?0:236,236,f);
    band(0,4.862,3.341,.283,.151,472,138,f);
    band(0,3.823,3.378,.387,.214,gate.facing===f&&gate.name==='文献名邦'?610:817,207,f);
    bounce.lintel(0,gate.z+.222*f,f,3.383,3.604,5.044);
    for(const s of [-1,1]){
     band(s*1.399,4.332,.502,.493,.154,817,207,f);
     const x=s*2.675;
     band(x,3.735,1.095,.352,.172,gate.facing<0?817:610,207,f);
     for(const y of [3.33,4.079])band(x,y,1.094,.233,.138,472,138,f);
    }
  }
  for(const s of [-1,1]){
   const x=s*2.675;
   box(x,3.739,0,1.491,1.046,.265,stone);
   box(x,3.735,0,1.37,.412,.333,base);
   box(x,4.223,0,1.508,.087,.424,edge);
   for(const [offset,sign,y] of [[1.653,-1,3.563],[2.126,1,3.16],[3.172,-1,3.16]]){
    rod([s*offset,y-.201,0],[s*(offset+.22*sign),y+.075,0],.099,base,6,.085);
    orb(s*(offset+sign*.121),y,0,.153,.134,.128,stone,6,3);
   }
  }
 });
 if(typeof document==='undefined')return;
 const tex=new T.CanvasTexture(reliefCanvas(low));
 tex.anisotropy=low?1:4;tex.colorSpace=T.SRGBColorSpace;
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(surface,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({map:tex}));
 mesh.name='县巷 · 南坊五贤与北坊山水';k.group.add(mesh);
}

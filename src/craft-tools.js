import * as T from 'three';
// Tools live in the same perspective as the stock, including the guide for the saw.
export function toolRig(scene,kind,flow,enabled){
 const rig=new T.Group(),wheel=new T.Group(),chips=[],blade=new T.Group(),saw=new T.Group(),knife=new T.Group();
 scene.add(rig);rig.add(wheel,knife);wheel.add(blade);rig.add(saw);
 const part=(parent,g,c,x=0,y=0,z=0,metal=0)=>{
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,metalness:metal,roughness:metal?.33:.67}));
  m.position.set(x,y,z);parent.add(m);return m;
 };
 const box=(...a)=>new T.BoxGeometry(...a),rod=(...a)=>new T.CylinderGeometry(...a);
 const steel=0xc9ccc4,body=0x295d59,gold=0xe3af60;
 part(wheel,rod(.152,.129,.63,24),0x173434,0,.53,.11).rotation.x=.24;
 part(wheel,box(.38,.36,.231),body,0,.254,0);
 for(let i=0;i<3;i++)part(wheel,box(.28,.022,.17),steel,0,.39+i*.05,.143);
 part(blade,rod(.282,.282,.077,64),steel,0,0,.13,.42).rotation.x=1.571;
 part(blade,rod(.222,.222,.089,64),0x657069,0,0,.134,.28).rotation.x=1.571;
 part(blade,rod(.071,.071,.126,6),gold,0,0,.138,.32).rotation.x=1.571;
 for(let i=0;i<10;i++)part(blade,rod(.021,.021,.016,12),0x263638,.169*Math.sin(i*.628),.169*Math.cos(i*.628),.185).rotation.x=1.571;
 part(saw,box(1.81,.017,.014),0xfde089);
 part(knife,rod(.069,.053,.487,24),0x8c3813,0,.54);
 part(knife,rod(.064,.062,.055,24),gold,0,.289,0,.2);
 part(knife,box(.072,.234,.031),steel,0,.15,0,.38);
 part(knife,rod(.041,.002,.069,4),steel,0,.035,0,.33);
 for(let i=0;i<15;i++)chips.push(part(rig,box(.052,.012,.02),i%2?0xf8cd8a:0xc78c4b));
 const point=new T.Vector3(),normal=new T.Vector3();
 let when=-Infinity,mode='',ac=null,last=-Infinity;
 function cue(type,p){
  if(kind==='clay')return;
  const now=performance.now();if(now-when<65&&type===mode)return;
  when=now;mode=type;point.copy(p);normal.copy(p).normalize();
  if(!enabled()||now-last<95)return;
  last=now;
  try{
    ac??=new AudioContext();ac.resume().catch(()=>{});
    const t=ac.currentTime,g=ac.createGain(),o=ac.createOscillator(),motor=type==='saw'||type==='wheel';
    o.type=motor?'sawtooth':'triangle';o.frequency.setValueAtTime(motor?206:660,t);
    o.frequency.exponentialRampToValueAtTime(motor?426:116,t+(motor?.26:.058));
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(motor?.025:.095,t+.006);
    g.gain.exponentialRampToValueAtTime(.0001,t+(motor?.45:.14));
    o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.47);
    const buf=ac.createBuffer(1,Math.floor(ac.sampleRate*.115),ac.sampleRate),data=buf.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*Math.exp(-5*i/data.length);
    const source=ac.createBufferSource();source.buffer=buf;source.connect(g);source.start();
  }catch{}
 }
 function tick(hide=false,action){
  const t=(performance.now()-when)/535,active=t<1&&!hide,motor=mode==='saw'||mode==='wheel';
  const ready=kind==='jade'&&flow.step===0&&action!=='orbit';
  const grind=kind==='jade'&&['rough','polish'].includes(action);
  saw.visible=ready&&!hide;
  saw.rotation.z=flow.angle*Math.PI/180;
  saw.position.set(0,0,.856);
  wheel.visible=(active&&motor||ready||grind)&&!hide;
  knife.visible=active&&!motor;
  const u=active?t:0,a=flow.angle*Math.PI/180;
  if(mode==='wheel'&&active)wheel.position.copy(point).add(new T.Vector3(.055*Math.sin(7*t),.18,.068));
  else if(grind&&!active)wheel.position.set(.81,.407,.158);
  else wheel.position.set((u*1.83-.9)*Math.cos(a),.27+(u*1.83-.9)*Math.sin(a),.79);
  blade.rotation.z=u*29;
  knife.rotation.set(.45,0,-.82+u*.25);
  knife.position.copy(point).addScaledVector(normal,.19*(1-Math.sin(Math.PI*u)));
  knife.position.x+=(u-.5)*.173;
  chips.forEach((c,i)=>{
    c.visible=active&&kind==='wood'&&t>.19;
    if(!c.visible)return;
    const f=(t-.19)*1.2;
    c.position.copy(point).addScaledVector(normal,f*.36);
    c.position.x+=Math.sin(i*2.4)*.5*f;c.position.y+=(.48+i*.055)*f-1.41*f*f;
    c.rotation.set(i+u*5,i*.87+u*6,i*.91+u*3);c.scale.setScalar(1-u*u);
  });
  return active;
 }
 return {tick,cue,dispose(){ac?.close().catch(()=>{});rig.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});scene.remove(rig)}};
}

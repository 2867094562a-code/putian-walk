import {stageFigures,musicGallery,actor} from './xinghuaStageV21.js';
import {lute as instrument,cluster,displays} from './coastMarket.js';
import {lanternNight} from './coastNight.js';
import {kit} from './coastKit.js';
import {gongPlate,craftBevelBox,musicBenchTop,musicBenchFeetShadow,musicFloor} from './coastInstrumentDetail.js';

// Original secular exhibits. No photographs, brand names or temple statues.
// See docs/coast-v4.md for sources and the distinction from a site survey.
const wood=0x8c4a31,dark=0x533024,amber=0xe7ac54,bone=0xf5dfb0,teal=0x275958,stone=0xaf9e87;

function gong(k,x,y,z,r){
  const {rod}=k;
  const R=r*1.29,d=Math.min(.99,r/.442);
  for(const s of [-1,1]){
    craftBevelBox(k,x+s*R,y,z,.063,2*R+.18,.076,.010,'timber',0x70462e,true);
    craftBevelBox(k,x+s*R,y-R-.03,z,.128,.108,.41,.013,'timber',0x865538);
    // Thin felt as a real support between the large model's feet and its
    // fixed exhibit bench. Small pieces of the cloud-gong rack share legs.
    if(r===.442)craftBevelBox(k,x+s*R,y-R-.092,z,.118,.016,.372,.003,'timber',0x594e3c);
    const attachment=[x+s*r*.47,y+.837*r,z-.012*d],peg=[x+s*r*.71,y+R,z];
    rod(attachment,peg,.008*d,0xb29b72,5);
    rod([attachment[0]+s*.005*d,attachment[1],attachment[2]+.006*d],
        [peg[0]+s*.005*d,peg[1],peg[2]+.006*d],.0042*d,0xd1b384,5);
  }
  craftBevelBox(k,x,y+R,z,2*R+.31,.078,.099,.011,'timber',0x97633e);
  gongPlate(k,x,y,z,r,k.detailLow);
}
// A room seen from outside is also a room from inside. Its central door remains
// free even when the decorative panels and workshop exhibits are present.
export function shopRoom(k,W,D,j,caption,H,c,through,low,custom=false){
 const {panel,box,block,flat,rod,local,orb,plaque}=k;
 const f=D/2,hole=custom?1.347:1.162,w=W/2-hole,x=hole+w/2;
 const brick=j%3?0xffefe3:0xffe6d6;
 const floor=[0xb99171,0xbc9a7d,0xc6a47e][j%3];
 // Floors, painted purlins and floor above. The upper storey is not enterable.
 if(caption==='十音八乐'){
   flat(0,.0134,0,W,D,0x7d6855);
   musicFloor(k,W,D);
 }else{
   flat(0,.014,0,W,D,0x806454);
   for(let i=0;i<12;i++)flat((i-5.5)*W/12,.015,0,W/12-.014,D-.01,i%3?floor:0xc2a381);
 }
 box(0,(3.39+H)/2,0,W-.027,H-3.39,D,c);
 box(0,3.396,0,W-.026,.074,D,0x8e573d);
 for(let i=-1;i<=1;i++)box(0,3.257,i*D*.315,W-.075,.17,.142,dark);
 box(0,3.012,f-.09,W,.798,.18,c);
 if(j%3!==1)panel('brick',0,(H+2.613)/2,f+.007,W-.045,H-2.613,W/1.53,(H-2.613)/1.53,brick);
 if(!through){
   box(0,1.73,-f+.094,W,3.46,.188,c);block(0,-f+.094,W,.23);
   // Mud, paper, objects and book print read best in their own rear-wall
   // treatment; storefront masonry is shared, but interiors aren't reskins.
   const back=custom&&({
     米粉:[0xc7b5a2,'plaster'],刻木:[0xa88865,'wood'],茶寮:[0xb7aa8a,'plaster'],
     莆仙戏:[0xa88776,'wood'],荔枝:[0xe6bc9d,'brick'],书铺:[0xbbae92,'plaster'],
     纸伞:[0xb8a587,'plaster'],古建构件:[0xb2a693,'plaster'],泥塑:[0xb58a6e,'brick'],
     香铺:[0xa48064,'wood'],听戏:[0xa37e6e,'wood'],玉雕:[0xb0a796,'plaster']
   })[caption];
   if(!back||back[1]==='brick')panel('brick',0,1.73,-f+.193,W-.27,3.28,W/1.53,2.1,back?.[0]??brick);
   else if(back[1]==='wood')panel('wood',0,1.733,-f+.193,W-.033,3.473,W/1.47,1.48,back[0]);
   else{
     const y=1.727,z=-f+.196;
     box(0,y,z,W-.036,3.452,.01,back[0]);
     panel('granite',0,.497,z+.016,W-.037,.968,W/1.113,.498,0x8c8279);
     box(0,.981,z+.018,W-.033,.054,.041,0xa79a88);
   }
   if(!custom){
     box(0,1.84,-f+.215,3.1,1.96,.1,dark);
     panel('lattice',0,1.84,-f+.269,2.85,1.76,3.3,1.9);
     // The gong rack crosses this rear board; the facade already carries
     // the shop name and the interactive bench has its own exhibit caption.
     if(caption!=='云锣')plaque(caption,0,caption==='南琶'?2.84:1.84,-f+.282,1.47,.509,'#f9d895','#343130');
   }
 }else if(caption!=='木雕'){
   box(0,3.01,-f+.10,W,.82,.197,wood);
   for(const s of [-1,1]){
     box(s*x,1.30,-f+.096,w,2.60,.19,c);block(s*x,-f+.096,w,.228);
     panel('lattice',s*x,1.64,-f+.197,w-.33,1.52,2.18,1.43);
     box(s*hole,1.344,-f+.081,.133,2.68,.288,dark);
   }
   box(0,2.646,-f+.067,2.53,.135,.269,amber);
 }
 for(const s of [-1,1]){
   // Solid side walls. For adjacent shops the exterior faces meet along the lot line.
   const wallX=s*(W/2-.102);
   box(wallX,1.736,0,.2,3.47,D,c);block(wallX,0,.221,D);
   local(wallX-s*.102,0,0,-s*Math.PI/2,()=>{
     panel('wood',0,.481,0,D-.36,.91,D/1.72,.66);
     box(0,.962,0,D-.33,.087,.078,wood);
     for(const u of [-.79,.79]){
       box(u,2.04,.018,1.23,1.72,.041,dark);
       panel('lattice',u,2.04,.041,1.066,1.55,1.12,1.64);
     }
   });
   box(s*x,1.31,f-.078,w,2.62,.157,c);block(s*x,f,w,.52);
   if(j%3!==1)panel('brick',s*x,1.31,f+.01,w-.015,2.62,w/1.53,1.71,brick);
   panel('granite',s*x,.29,f+.042,w-.019,.578,w/1.85,.31);
   box(s*x,.598,f+.061,w,.092,.14,stone);
   const p=s*W*.306;
   box(p,1.657,f+.052,W*.244,1.844,.087,dark);
   panel(j%3===2?'wood':'lattice',p,1.654,f+.10,W*.218,1.579,1.49,1.4);
   for(let i=-2;i<=2;i++)box(p+i*.301,1.65,f+.123,.041,1.659,.065,wood);
   for(let i=-1;i<=1;i++)box(p,1.65+i*.537,f+.153,1.64,.045,.054,wood);
   box(s*hole,1.369,f,.162,2.744,.409,wood);
   // Hinged back against the jamb. The door leaf's real footprint is solid.
   box(s*hole,1.236,f-.599,.106,2.47,1.06,wood);
   block(s*hole,f-.598,.153,1.13);
   local(s*(hole-.066),0,f-.578,-s*Math.PI/2,()=>{
     panel('wood',0,1.22,0,1.02,2.41,1,1);
     for(const y of [.22,1.085,2.20])box(0,y,.024,1.068,.066,.073,dark);
     orb(s*.281,1.296,.047,.061,.071,.066,amber,6,3);
   });
   if(custom)continue;
   if(caption==='十音八乐'&&s>0){
     // The gong rack is behind the listening table on the same display
     // wall. Both face the aisle, not the door leaf or the other worktop.
     local(2.42,0,-1.35,-Math.PI/2,()=>{
       const b=1.291,d=1.04;
       musicBenchTop(k,0,.794,0,b,.119,d);
       musicBenchFeetShadow(k,0,0,b,d);
       for(const u of [-1,1])for(const v of [-1,1])box(u*(b/2-.115),.385,v*.371,.094,.77,.094,dark);
       gong(k,0,1.52,0,.442);
       block(0,0,b+.04,d+.055,2.41);
     });
     continue;
   }
   // Display bench and exhibits leave a continuous central path.
   const boat=caption==='非遗工坊'&&s<0;
   const a=boat?-1.812:s*2.013;
   const b=boat?1.77:1.291;
   // Only the musical exhibits use the denser surface batch.
   if(['十音八乐','云锣','南琶','听戏'].includes(caption)){
     musicBenchTop(k,a,.794,0,b,.119,1.04);
     musicBenchFeetShadow(k,a,0,b,1.04);
   }else box(a,.794,0,b,.119,boat?1.56:1.04,wood);
   block(a,0,b+.04,boat?1.58:1.095,2.41);
   for(const u of [-1,1])for(const v of [-1,1])box(a+u*(b/2-.115),.385,v*(boat?.608:.371),.094,.77,.094,dark);
   if(boat)continue;
   if(caption==='非遗工坊'){
     for(let i=0;i<5;i++){
       const x=a+(i-2)*.168;
       rod([x,.88,-.36],[x,.88,.205],.033,i%2?0xa08965:wood,6,.019);
       orb(x,.889,.214,.032,.036,.089,0x89928d,7,3);
     }
     box(a,1.114,-.216,.83,.078,.426,0xb48459);
     for(const t of [-1,1])box(a+t*.353,.962,-.216,.064,.295,.073,dark);
   }else if(caption==='南琶'&&s>0){
     box(a,.874,0,.987,.149,.559,0x907049);
     for(let i=0;i<4;i++)rod([a+(i-1.5)*.198,.956,-.223],[a+(i-1.5)*.198,.956,.232],.013,bone,5);
   }else if(caption==='云锣'&&s>0){
     for(const r of [.151,.209,.253]){
       const x=a+(r-.2)*7.5;
       rod([x,.854,-.15],[x,1.057,-.15],.067,dark,7);
       rod([x,1.085,-.179],[x,1.085,-.124],r,amber,14);
     }
   }else if(caption==='云锣'){
     for(let n=-1;n<=1;n++)for(const r of [0,1,2])gong(k,a+n*.363,1.093+r*.397,0,.132);
   }else if(caption==='莆仙戏'){
     // Folded silk and scrolls, distinct from the instrumental displays.
     for(let i=0;i<5;i++){
       const y=.899+i*.094,tint=[teal,0xb3372f,bone,0x366980,0xbd5043][i];
       box(a,y,0,.689,.084,.491,tint);
       box(a,y,.249,.685,.016,.02,amber);
       for(const t of [-1,1])box(a+t*.213,y,.25,.044,.086,.016,amber);
     }
     for(const t of [-1,1]){
       rod([a+t*.451,.866,0],[a+t*.451,1.443,0],.081,bone,9);
       rod([a+t*.451,1.072,0],[a+t*.451,1.118,0],.084,teal,9);
     }
   }else if(caption==='南琶'||caption==='十音八乐'||caption==='听戏'){
     instrument(k,a,1.224,0,.948);
   }else if(caption==='书铺'||caption==='刻木'||caption==='木雕'){
     for(let i=0;i<5;i++){
       box(a+(i%2?.049:-.047),.903+i*.089,0,.69,.072,.46,caption==='书铺'?bone:0xe6a16c);
       box(a+(i%2?.049:-.047),.945+i*.089,0,.716,.019,.476,i%2?teal:dark);
     }
     for(const d of [-1,1])rod([a+d*.51,.866,-.071],[a+d*.51,1.438,-.071],.063,amber,7);
   }else if(caption==='荔枝'||caption==='米粉'){
     rod([a,.854,0],[a,1.094,0],.343,0xb4753e,10,.443);
     rod([a,1.083,0],[a,1.117,0],.458,amber,10);
     if(caption==='荔枝'){
       cluster(k,a,1.258,.011,.106,low);
       cluster(k,a-.172,1.17,.142,.077,low);
     }else for(let i=0;i<18;i++){
       const t=i*2.4,r=Math.sqrt(i)*.08;
       orb(a+r*Math.cos(t),1.238-r*.316,r*Math.sin(t),.086,.087,.083,bone,5,3);
     }
   }else{
     for(let i=-1;i<=1;i++){
       const u=a+i*.336,h=i===0?.37:.25,col=[teal,0xca653e,bone][i+1];
       orb(u,.87+h*.66,0,.141,h*.655,.141,col,8,4);
       rod([u,.89+h,0],[u,.933+h,0],.092,col,8,.066);
       rod([u,.93+h,0],[u,.966+h,0],.086,amber,8);
     }
   }
 }
 if(caption==='十音八乐')craftBevelBox(k,0,.027,f,hole*1.87,.042,.25,.006,'porousStone',0xa49788);
 else box(0,.027,f,hole*1.87,.042,.25,stone);
 if(!low)for(const u of [-.74,0,.74])box(u,3.195,0,.072,.067,D-.072,wood);
}

export function backCourt(k,low,opera){
 const {box,flat,block,panel,plaque,local,roof,rod,lantern,tree,paving}=k;
 flat(0,-.006,-30.91,24.63,14.93,0x72594d);
 for(let i=-9;i<=9;i++)for(let j=0;j<18;j++)
    paving(i*1.275,0,-24.76-j*.765,1.252,.744,[0xc5ac8c,0xc2ae96,0xd1b795][Math.abs(i+j)%3]);
 box(0,1.889,-38.005,23.64,3.79,.52,0xb07954);
 panel('brick',0,1.886,-37.736,23.61,3.67,14,2.36);
 box(0,3.82,-37.995,23.93,.19,.91,0x554d43);
 for(const s of [-1,1]){
   const x=s*11.659;
   local(x,0,-31.12,-s*Math.PI/2,()=>{
     box(0,1.97,0,13.67,3.94,.327,0xd9ae84);
     panel('brick',0,1.886,.169,13.63,3.67,7.53,2.4);
     for(const u of [-6,-4,-2,0,2,4,6]) {
       box(u,1.927,.198,1.5,1.94,.074,wood);
       panel('lattice',u,1.92,.25,1.34,1.73,1.33,1.76);
       if(s<0||u!==-2&&u!==0){
         rod([u,0,2.87],[u,3.65,2.87],.117,wood,7);block(u,2.87,.292,.292,4);
       }
       if(u%4===0&&(s<0||u!==0))lantern(u,2.95,2.49,.806);
     }
     if(s>0){
       rod([-1,0,2.87],[-1,3.65,2.87],.117,wood,7);block(-1,2.87,.292,.292,4);
     }
     box(0,3.46,2.87,13.66,.162,.183,dark);
     roof(0,3.72,1.573,13.76,4.27,1.04,false);
   });
   block(s*14.27,-31.09,5.64,13.58,6);
   // Close the outside seams between the last side shop and back court.
   block(s*14.13,-22.84,5.23,3.46,6);
   const a=s*5.695;
   box(a,.294,-27.21,1.57,.58,1.52,stone);
   block(a,-27.21,1.65,1.58,4);tree(a,.54,-27.21,1.147);
   box(a,.389,-30.636,1.79,.152,.656,wood);
   for(const d of [-1,1])box(a+d*.67,.18,-30.636,.174,.37,.467,dark);
   block(a,-30.636,1.85,.715,1);
 }
 // Low stage and offset wings, shifted together beyond the enlarged courtyard.
 local(0,0,-2.36,0,()=>{
 box(0,.388,-33.655,8.85,.77,3.25,wood);
 panel('cloud',0,.438,-32.020,8.71,.411,9.43,1);
 block(0,-33.655,8.99,3.33,5);
 for(const s of [-1,1]){
   rod([s*4.137,.22,-32.19],[s*4.137,4.97,-32.19],.181,0xb03829,10);
   lantern(s*3.769,3.682,-32.404,1.07);

 }
 box(0,4.43,-32.2,8.77,.346,.41,teal);
 box(0,4.79,-32.2,8.83,.347,.38,wood);
 plaque('莆仙戏',0,4.496,-31.97,2.68,.681,'#ffecb7','#244a43');
 roof(0,5.02,-33.633,10.02,4.44,1.474,false);
 stageFigures(k,low);
 });
 // Two eave keys overlap at centre stage; eave aisle fixtures light the
 // approach instead of painting an additive disk under each lantern.
 if(opera)for(const s of [-1,1]){
   const side=s<0?'左':'右';
   rod([s*2.93,4.58,-34.48],[s*2.93,4.318,-34.48],.026,wood,5);
   opera.add('莆仙戏大台 · '+side+'面光',[s*2.93,4.278,-34.48],[s*.91,1.38,-35.98],
     {power:low?66:76,range:8.65,angle:.55,body:.138});
   rod([s*8.79,3.49,-30.95],[s*8.79,3.036,-30.95],.025,dark,5);
   opera.add('戏乐后院 · '+side+'廊灯',[s*8.79,2.998,-30.95],[s*6.98,.011,-31.18],
     {power:low?32:39,range:7.2,angle:.7,body:.102,color:0xffd8a3});
 }
 return musicGallery(k,low);
}

export function streetActions(k,T,low){
 let turn=0,opened=true,openness=1;
 k.rod([-1.83,3.596,14.957],[1.83,3.596,14.957],.029,wood,4);
 // Keep each sample clear of its neighbours, including the first rendered frame.
 const lights=[-2,-1,0,1,2].map(i=>{
   const line=kit(T,low,3266+Math.abs(i)*212);
   line.lantern(0,-.445,0,.752);
   const lamp=line.finish().group;
   lamp.name='街口红灯';lamp.position.set(.825*i,3.596,14.957);
   k.group.add(lamp);return lamp;
 });
 let brightness=.50,nightLevel=0;
 const players=[-1,0,1].map(i=>{
  const player=actor(T,low,i+1),podium=new T.Group();podium.add(player.body);
  podium.position.set(i*1.884,.879,-2.36-(i===0?33.556:33.931));podium.rotation.y=-i*.258;
  k.group.add(podium);return player;
 });
 const base=kit(T,low,442);const t=kit(T,low,776);
 base.rod([0,0,0],[0,.078,0],.689,dark,22);
 base.rod([0,.076,0],[0,.121,0],.633,amber,22);
 t.orb(0,.276,0,.763,.201,.266,wood,15,7);
 t.orb(0,.363,0,.781,.125,.246,0xc18450,15,5);
 t.rod([-.159,.36,0],[-.159,1.403,0],.038,dark,8);
 t.rod([.492,.304,0],[.492,.984,0],.025,dark,7);
 for(const s of [-1,1]){
   t.quad([-.14,.941,s*.015],[.362,.941,s*.015],[.202,1.102,s*.015],[-.14,1.364,s*.015],bone);
   t.tri([-.195,.547,s*.015],[-.212,1.287,s*.015],[-.624,.601,s*.015],0xc74a2d);
   t.tri([.493,.949,s*.015],[.52,.502,s*.015],[.841,.463,s*.015],amber);
   t.rod([-.689,.33,s*.099],[-.837,.579,s*.083],.052,dark,7);
 }
 for(let i=0;i<2;i++)t.rod([-.145,.984+.105*i,.024],[.292-.074*i,.984+.105*i,.024],.009,wood,5);
 // A shallow cargo hold enclosed by coaming and a hinged plank lid.
 t.box(.17,.508,.023,.362,.036,.302,dark);
 for(const z of [-.121,.167])t.box(.17,.548,z,.376,.082,.022,wood);
 for(const x of [-.01,.35])t.box(x,.548,.023,.021,.082,.298,wood);
 for(let i=0;i<4;i++)t.box(.052+i*.078,.544,.013,.064,.042,.193,i%2?bone:amber);
 const p=kit(T,low,443);
 for(let i=0;i<5;i++)p.box(.034+i*.07,.013,.149,.068,.025,.309,i%2?0x995530:0xb07341);
 const ship=base.finish().group,hull=t.finish().group,hatch=p.finish().group;
 hatch.position.set(0,.59,-.132);hull.add(hatch);ship.add(hull);ship.name='木船转台';ship.position.set(-1.812,.856,3);k.group.add(ship);
 const curtains=[-1,1].map(s=>{
   const a=kit(T,low,49);
   for(let i=0;i<12;i++){
     a.box(s*(i+.5)*.298,0,i%2?.04:0,.301,3.352,.068,i%2?0x9f2521:0xb93528);
     a.box(s*(i+.5)*.298,-1.51,i%2?.04:0,.306,.109,.081,amber);
   }
   const g=a.finish().group;g.position.set(0,2.555,-34.992);g.name='舞台帷幕';k.group.add(g);return g;
 });
 const exhibits=displays(k,T,low);
 const lanterns=lanternNight(T,k);
 const interactions=[
  {title:'街口红灯',position:[0,1.65,18.55],radius:5.6,label:()=>'转看样灯',workbench:['lane','lampion'],
   model:{eye:[0,3.17,15.95],at:[0,3.16,14.957],fov:52,portraitFov:68,
    pose(a,l,t,x,g,lit){this.value=a*180/Math.PI;lights[2].rotation.y=a;brightness=lit;setNight(nightLevel)}}},
  {title:'工坊木船',position:[0,1.65,3.8],radius:3.72,hint:'进非遗工坊，向左看木船展台。',label:()=>'转船看舱',workbench:['lane','ship'],
   model:{eye:[-.05,2.26,4.67],at:[-1.812,1.536,3],fov:51,portraitFov:78,
    pose(a,l,t){turn=a;this.value=turn*180/Math.PI;ship.rotation.y=a;
      hull.rotation.x=t;hull.position.y=.048*Math.sin(t);hatch.rotation.x=-l*1.51}}},
  {title:'戏台帷幕',position:[0,1.65,-31.76],radius:5.66,hint:'走进戏乐后院，面向莆仙戏台。',label:()=>'拉幕观戏',workbench:['lane','stage'],
   model:{value:100,eye:[0,1.81,-29.81],at:[0,2.3,-35.75],fov:54,portraitFov:89,
    pose(a){this.value=Math.round(a*100);opened=openness=a;applyCurtain()},
    perform(t){this.time=Math.round(t*100);players.forEach((a,i)=>a.pose(i===1?t:t*t*(3-2*t)))}}},
  ...exhibits.interactions
 ];
 function update(dt,time=0){
   exhibits.update(dt);
   const f=1-Math.exp(-4.6*dt);

   for(const [i,lamp] of lights.entries()){

     lamp.rotation.z=Math.sin(time*1.64+i*.47)*.034;
   }
   ship.rotation.y+=(turn-ship.rotation.y)*f;
   openness+=(Number(opened)-openness)*f;
   applyCurtain();
 }
 function applyCurtain(){
   for(const [i,g] of curtains.entries()){
     g.position.x=(i===0?-1:1)*2.952*openness;
     g.scale.x=1-.825*openness;
   }
 }
 function setNight(t){
   nightLevel=t;lanterns(t);
   for(const lamp of lights)lamp.children[0].material.emissive.setRGB(.78*t,.105*t,.028*t);
   lights[2].children[0].material.emissive.setRGB(brightness*.84,brightness*.23,brightness*.051);
 }
 return {interactions,update,setNight};
}

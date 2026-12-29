import {courtLevel,towerCourt} from './guanghuaCourt.js';
import {templeV9Play} from './templeV9Play.js';
import {expandedGallery,galleryZones} from './templePavilions.js';
import { addRitual } from '../ritual.js';
import { templeHall } from './templeHall.js';
import { templeVisits } from './templeVisits.js';
import { templeKit } from './temples.js';
import { towerWitness,towerCarvedRelief } from './templeV15.js';
import { templeLandmarkStations } from './templeV11.js';
import { bakedTemple } from './templeAtlasV18.js';
import { guanghuaRelight } from './guanghuaRelight.js';
import { guanghuaGate,guanghuaCloister } from './guanghuaArchitecture.js';

// An interpretation of the tower's silhouette, not a survey of the temple grounds.
// Fujian Ethnic & Religious Affairs Dept., “从建筑之美触摸莆田文脉”, 2018-06-05.
export function build(THREE,{low=false}={}) {
  const K=templeKit(THREE,low,1165);
  const {group,box,ashlar,pillar,timber,shade,cyl,stone,beam,quad,block,pavement,tree,roof,pick,random}=K;
  group.name='南山广化寺 · 石塔院';
  const stoneLamps=[];
  const lamp=(x,y,z,k)=>{
    K.lantern(x,y,z,k,true);stoneLamps.push([x,y+1.6*k,z,k]);
  };
  const baked=bakedTemple(THREE,group,low,'guanghua');
  const face=Math.PI/4,half=face/2,k=Math.cos(half),towerX=10.4;
  const dark=0x736752,ash=0x9e9177,light=0xcabd9e,edge=0x8d826c;
  const granites=[0xb5a68b,0xa69c85,0xad9f85,0xb9aa8d,0x9c9280,0xb0a081];
  // In the courtyard photograph the eaves project beyond the slender
  // shafts. Preserve the octagon and all floor/door coordinates.
  const projections=[1.91,1.89,1.77,1.65,1.51];
  const ring=(y,r,h,c)=>cyl(towerX,y,0,r,h,c,r,8,half);
  function polar(a,r,s,y){return [towerX+Math.sin(a)*r+Math.cos(a)*s,y,Math.cos(a)*r-Math.sin(a)*s];}
  function panel(a,r,s,y,w,h,d,c){ashlar(...polar(a,r,s,y),w,h,d,c,a);}
  // Keep the original ashlar sides/gaps and the deep witness doorway; this
  // receiver is only the outer front of a real stone or inset panel.
  function bakedFront(chart,a,r,s,y,w,h,c){
    baked.quad(chart,[polar(a,r,s-w/2,y-h/2),polar(a,r,s+w/2,y-h/2),
      polar(a,r,s+w/2,y+h/2),polar(a,r,s-w/2,y+h/2)],c);
  }
  // Shallow, faceted flower reliefs; these are original decorative abstractions.
  function flower(a,r,s,y,w,h){
    const petals=low?6:8;
    for(let i=0;i<petals;i++){
      const t=i*Math.PI*2/petals;
      const p=(u,v,d)=>polar(a,r+d,s+w*u*Math.cos(t+v),y+h*u*Math.sin(t+v));
      const root=p(.13,0,0),tip=p(1,0,.014),mid=p(.53,0,.04);
      quad(root,p(.66,.34,.007),tip,mid,0xd1c4a4);
      quad(root,mid,tip,p(.66,-.34,.007),0xa89776);
    }
    if(!low)stone(...polar(a,r+.034,s,y),w*.17,h*.21,.04,0xe3ce98,a);
  }
  const paths=[0xd5c8af,0xcbc0ac,0xd1c6b5,0xd8cbb6,0xcac0b2];
  box(0,-.86,0,270,.65,270,0x879455);
  // Keep distant hills beyond the full southern road width, not just its bus bays.
  K.hills([0x608276,0x83a08a,0x708d79,0x96a583],59.4);
  // Reserve the same 26 × 34 seed draws as the former unbroken floor.
  for(let i=0;i<26*34;i++)random();
  towerCourt(THREE,K);
  shade(-.95,0,-30.37,11,3.8,.29);
  ring(-.222,6.31,.458,0x897961);
  ring(-.324,6.54,.21,0xb2a488);
  ring(-.064,6.46,.124,0xa4977b);
  // The collision hull closely follows the footprint rather than the overhanging eaves.
  for(const [w,d] of [[11.66,6.45],[10.04,9.1],[9.1,10.04],[6.45,11.66]])block(towerX,0,w,d);
  ring(.094,6.31,.188,edge); ring(.275,6.11,.18,light);ring(.623,5.97,.53,ash);
  ring(.905,6.04,.10,dark);ring(1.038,6.11,.165,light);
  for(let i=0;i<8;i++){
    const a=i*face;
    for(let j=-2;j<=2;j++){
      const mid=j*.911;
      const tint=pick(granites);
      panel(a,5.56,mid,.637,.902,.472,.117,0xcac0a6);
      bakedFront('base',a,5.62,mid,.637,.884,.44,0xd3c6a5);
      // A continuous pale scroll band follows the octagonal plinth.
      for(const row of [-1,1]){
        const count=low?6:14;
        const arc=t=>polar(a,5.64,mid+.448*(t*2-1),.638+row*(.091+.072*Math.cos(t*4*Math.PI)));
        for(let l=0;l<count;l++)beam(arc(l/count),arc((l+1)/count),.038,0xe3dbc3);
        if(!low)for(const o of [-1,1]){
          stone(...polar(a,5.641,mid+o*.216,.628+row*.118),.084,.078,.049,tint,a);
          stone(...polar(a,5.66,mid+o*.216,.634+row*.118),.054,.05,.043,0xe8dbc4,a);
        }
      }
    }
  }
  let y=1.12;
  [5.8,5.32,4.91,4.61,4.51].forEach((H,f)=>{
    const r=5.56-f*.423, wall=r*k, sideW=r*Math.sin(half)*2, eave=y+H-1.17;
    const wallH=eave-y-.51;
    // Back the representative footprint with a solid core behind its carved
    // face, retaining the existing sealed pavilion and navigation envelope.
    ring(y+(H-.36)*.5,r-(f===towerWitness.tier?.303:.01),H-.36,0x696b60);
    ring(y+.135,r+.18,.26,edge);ring(y+.31,r+.167,.1,light);
    ring(eave-.538,r+.123,.18,dark);
    ring(eave-.417,r+.27,.14,light);
    ring(eave-.183,r+.49,.105,0x5e584c);
    ring(eave-.061,r+.68,.15,0x716653);
    ring(eave+.046,r+.78,.071,0x514c40);
    for(let i=0;i<8;i++){
      const a=i*face,isDoor=f===0||i%2===0;
      const doorW=(isDoor?.35:.31)*sideW,doorH=(isDoor?.76:.50)*wallH;
      const center=y+.35+doorH*.5+(isDoor?0:wallH*.143);
      const witness=f===towerWitness.tier&&i===towerWitness.face&&isDoor;
      const opening=doorW*.49,doorBottom=center-doorH*.487,doorTop=center+doorH*.486;
      const back=wall-towerWitness.depth;
      for(let j=0;j<6;j++){
        const step=(wallH-.43)/6;
        const courses=j%2?[-.5,-1/3,0,1/3,.5]:[-.5,-1/6,1/6,.5];
        for(let l=0;l<courses.length-1;l++){
          const left=sideW*courses[l]+.008,right=sideW*courses[l+1]-.008;
          const lo=y+.387+step*j,hi=lo+step-.018,c=pick(granites);
          const tile=(u,v,b,t)=>{
            if(v-u>.002&&t-b>.002){
              panel(a,wall,(u+v)*.5,(b+t)*.5,v-u,t-b,.03,c);
              bakedFront('stone',a,wall+.017,(u+v)*.5,(b+t)*.5,v-u,t-b,c);
            }
          };
          if(!witness||right<=-opening||left>=opening||hi<=doorBottom||lo>=doorTop)tile(left,right,lo,hi);
          else{
            tile(left,Math.min(right,-opening),lo,hi);tile(Math.max(left,opening),right,lo,hi);
            const u=Math.max(left,-opening),v=Math.min(right,opening);
            tile(u,v,lo,Math.min(hi,doorBottom));tile(u,v,Math.max(lo,doorTop),hi);
          }
        }
      }
      const shaft=polar(a+half,r-.057,0,y+.42+wallH*.446);
      cyl(...shaft,.17,wallH*.9,light,.17,8,half);
      if(f<2||!low){
        cyl(...polar(a+half,r-.055,0,y+.532),.252,.31,edge,.252,8,half);
        cyl(...polar(a+half,r-.055,0,y+.706),.216,.087,light,.216,8,half);
        cyl(...polar(a+half,r-.055,0,eave-.738),.227,.163,light,.227,8,half);
      }
      if(witness){
        // A cut face, a darker back and projecting side reliefs, all in
        // genuine depth, not three layered flat decals on the same front.
        panel(a,back,0,center,doorW,doorH,.022,0x38342d);
        panel(a,(back+wall)*.5,0,doorBottom-.018,doorW*.97,.072,towerWitness.depth+.10,0x9e8b6e);
        panel(a,(back+wall)*.5,0,doorTop+.012,doorW*.97,.062,towerWitness.depth+.071,0x615849);
        for(const sign of [-1,1])panel(a,(back+wall)*.5,sign*(opening+.015),center,.058,doorH*.977,towerWitness.depth+.068,sign<0?0x96846a:0x796c55);
      }else{
        panel(a,wall+.045,0,center,doorW+.34,doorH+.31,.11,dark);
        panel(a,wall+.107,0,center,doorW,doorH,.07,isDoor?0x312d27:0x70634e);
      }
      if(!witness&&isDoor&&f>0){
        // A dark inner rectangle and projecting carved frame read separately at court distance.
        panel(a,wall+.146,0,center+.019,doorW*.748,doorH*.864,.071,0x37322b);
        panel(a,wall+.18,0,center-doorH*.467,doorW*.91,.08,.115,0x8b7659);
      }
      for(const sign of [-1,1]){
        panel(a,wall+.18,sign*(doorW*.5+.09),center,.155,doorH+.18,.19,light);
        panel(a,wall+.215,0,center+sign*(doorH*.5+.096),doorW+.4,.16,.22,edge);
        const tint=pick(granites);
        if(f===0){
          towerCarvedRelief(K,polar,panel,a,wall,sign*.338*sideW,center,doorH,light,low);
        }else{
          const mid=sign*.361*sideW;
          panel(a,wall+.087,mid,center,.32,doorH*.87,.135,tint);
          if(f===1&&!low){
            panel(a,wall+.162,mid,center,.267,doorH*.79,.04,0xa89982);
            for(let j=-1;j<=1;j++){
              const level=center+j*doorH*.257;
              bakedFront('relief',a,wall+.185,mid,level,.239,.278,0xc0ad8e);
            }
          }
        }
      }
      if(!isDoor){
        // Recesses are simplified geometrically: no invented iconography.
        panel(a,wall+.152,0,center,doorW*.66,doorH*.82,.05,edge);
        for(let j=-1;j<=1;j++)panel(a,wall+.19,j*doorW*.21,center,.062,doorH*.8,.06,0xb1a78f);
      }else if(!f){
        if(witness||i===4){
          const r=witness?wall-.079:wall+.165;
          for(let j=-3;j<=3;j++)panel(a,r,j*doorW/8,center,.032,doorH,.039,0x697074);
          for(const row of [-1,0,1])panel(a,r+.025,0,center+row*doorH*.258,doorW,.039,.037,0x848786);
          for(const side of [-1,1])panel(a,r,side*doorW*.453,center,.085,doorH,.06,0x788184);
        }else{
          // The adjacent facets have closed timber leaves beneath a stone lintel.
          for(let j=-2;j<=2;j++)panel(a,wall+.158,j*doorW*.186,center,doorW*.184,doorH*.975,.042,j%2?0x624f3c:0x604d39);
          for(const side of [-1,1])panel(a,wall+.194,side*doorW*.46,center,.047,doorH,.055,0x8c795d);
        }
      }
      if(f===0||!low){
        const y0=center+doorH*.5+.208;
        panel(a,wall+.246,0,y0,doorW+.652,.09,.296,light);
        panel(a,wall+.189,0,y0+.182,doorW+.401,.23,.17,dark);
        for(let j=-2;j<=2;j++) {
          const x=j*(doorW+.25)/5;
          if(f===0||!low&&f===1)flower(a,wall+.28,x,y0+.18,.143,.092);
          else panel(a,wall+.305,x,y0+.18,.174,.095,.064,light);
        }
      }
      // Ribbed archivolts, beaded swags and small inset carvings on the gallery side.
      // Original floral ornament, not a reconstruction of any one carved panel.
      if(f===0 || (!low&&f===1)) {
        const halfWidth=doorW*.605;
        const line=t=>polar(a,wall+.342,(t-.5)*halfWidth*2,
          center+doorH*.5+.368+.108*Math.pow(Math.sin(Math.PI*t),2));
        for(let j=0;j<14;j++){
          beam(line(j/14),line((j+1)/14),.036,0xe1d4b8);
          if(j%2===0)stone(...line(j/14),.054,.057,.044,0x897e6b,a);
        }
        for(const sign of [-1,1]){
          const x=sign*halfWidth;
          const yy=center+doorH*.5+.101;
          panel(a,wall+.341,x,yy,.045,.497,.043,0xa99b7f);
          stone(...polar(a,wall+.347,x,yy-.312),.058,.136,.05,0xd3c5a5,a);
          for(const j of [0,1])panel(a,wall+.332,x,yy-.101*j,.109,.043,.09,0x82755f);
        }
      }
      if(f<2){
        // Convex courses beneath the eaves. Extend the half-width at each
        // radius so the mitres close cleanly around all eight faces.
        const courses=[[.1,-.68],[.327,-.633],[.472,-.52],[.524,-.375],[.529,-.238]];
        const segments=low?6:10;
        const point=([d,v],u,relief=0)=>polar(a,wall+d+relief,(2*u-1)*(wall+d+relief)*Math.tan(half),eave+v);
        for(let j=0;j<segments;j++){
          const left=j/segments,right=(j+1)/segments;
          for(let g=1;g<courses.length;g++){
            const l=courses[g-1],h=courses[g];
            quad(point(l,left),point(l,right),point(h,right),point(h,left),j%3===0?0xb7a787:0xc2b295);
            if(!low)beam(point(l,left,.005),point(h,left,.005),.014,0xd8c8a9);
          }
          if(!low)flower(a,wall+.531,(left+right-1)*(wall+.529)*Math.tan(half),eave-.359,.131,.098);
        }
      }
      for(let s=-2;s<=2;s++) {
        const offset=sideW*s*.215;
        if(f>1||s%2===0)panel(a,wall+.29,offset,eave-.29,.24,.23,.67,ash);
        if(f>1||s%2===0)panel(a,wall+.388,offset,eave-.185,.37,.12,.8,light);
        if(!low&&f>=2)panel(a,wall+.226,offset,eave-.7,.45,.16,.18,light);
      }
      // Five projecting stone canopies, not flat slabs. A concave span and a
      // sharper hip tip cast the bands visible in the documentary photographs.
      const E=(u,v)=>{
        const radius=(r+projections[f])*(1-v)+(f===4?.77:r-.38)*v;
        const bend=(.675+.118*f)*Math.pow(Math.abs(u),4.45)*(1-v)**1.34;
        const pitch=(f===4?2.36:1.12)*(Math.pow(v,1.68)*.85+.15*v);
        return polar(a,radius*k,u*radius*Math.sin(half),eave+.019+bend+pitch);
      };
      const count=low?8:16, bands=low?3:4;
      const wet=[0x666760,0x706e61,0x646357,0x797569,0x656255];
      const fascia=[0x8c836c,0x857862,0x878170,0x94866d,0x797361];
      const drop=(p,d)=>[p[0],p[1]-d,p[2]];
      const lip=towerWitness.lowerEave-f*.0035;
      for(let j=0;j<count;j++){
        const m=j*2/count-1,n=(j+1)*2/count-1,front=E(m,0),next=E(n,0);
        quad(front,next,drop(next,.056),drop(front,.056),fascia[f]);
        quad(drop(front,.056),drop(next,.056),drop(next,.099),drop(front,.099),0x4c453a);
        quad(drop(front,.099),drop(next,.099),drop(next,lip),drop(front,lip),wet[(i+f+j)%5]);
        quad(drop(front,lip),drop(next,lip),drop(E(n,.51),.209),drop(E(m,.51),.209),0x68604d);
        if(j%2===0){
          const v=(m+n)*.5;
          // Each stone rafter ends at the same lower fascia it supports.
          beam(drop(E(v,.03),lip+.014),drop(E(v,.54),.204),.059,0xa09580,true);
        }
        for(let l=0;l<bands;l++){
          const u=l/bands,v=(l+1)/bands;
          // The modular stone cover chart is repeated as units along a
          // facet, with unbroken UVs across the curved slope bands.
          const strip=low?4:8, a0=(j%strip)/strip,a1=a0+1/strip;
          baked.quad('roof',[E(m,u),E(n,u),E(n,v),E(m,v)],
            wet[(i+f+j+2*l)%5],[[a0,u],[a1,u],[a1,v],[a0,v]]);
        }
        if(j>0&&(!low||j%2===0)){
          const edgeRib=E(m,.38);
          beam(front,edgeRib,.044,0x59594c);
          if(!low)beam(edgeRib,E(m,f===4?.91:.72),.039,0x555348);
        }
      }
      if(witness)for(let q=-4;q<=4;q++){
        const p=drop(E(q*.191,0),.032);
        beam([p[0],p[1],p[2]+.021],drop(E(q*.191,.067),.022),.052,q%2?0x837e70:0x918877);
      }
      const tip=E(1,0), hip=E(1,.56);
      beam(tip,hip,.092,0x716958);
      const jog=[towerX+(tip[0]-towerX)*1.018,tip[1]+.21,tip[2]*1.018];
      beam(tip,jog,.083,0x625c4e,true);
      beam(jog,[towerX+(tip[0]-towerX)*1.031,jog[1]+.22,jog[2]*1.031],.059,0x554d40,true);
      // Staggered darker dripstones sit inside the silhouette, not at standing height.
      for(let q=-2;q<=2;q++){
        const lead=drop(E(q*.266,.17),.244),back=drop(E(q*.266,.48),.175);
        beam(lead,back,.064,q%2?0x675a45:0x82745b,true);
      }
    }
    y+=H;
  });
  baked.finish();
  ring(y+1.30,.91,.21,edge);ring(y+1.474,.68,.18,0x777061);
  ring(y+1.66,.298,.219,0x55524a);
  cyl(towerX,y+1.92,0,.162,.35,0x61584a,.091,low?8:12);
  stone(towerX,y+2.136,0,.178,.165,.178,0x595246);
  const side=galleryZones.guanghua;
  // Ring court: two sheltered galleries, trees in raised stone beds and a far hall.
  for(const sign of [-1,1]) {
    const spans=sign>0?[[-24.5,-10.19],[10.19,30.5]]:[[-24.5,side.start],[side.end,30.5]];
    guanghuaCloister(K,sign,spans);
    if(sign<0){
      for(const z of [side.start,side.end]){
        ashlar(-20.62,1.71,z,2.38,3.419,.48,0xb5a798);block(-20.62,z,2.38,.49);
        box(-20.62,3.43,z,2.51,.22,.64,0x645546);
      }
      ashlar(-20.62,.014,(side.start+side.end)*.5,2.997,.035,side.end-side.start,0xa59d90);
    }
    for(let j=-6;j<=6;j++){
      const z=3+4*j;
      if(sign>0&&Math.abs(z)<10.19)continue;
      if(sign<0 && z>side.start-.1&&z<side.end+.2)continue;
      pillar(sign*19.54,1.97,z,.16,3.34,0x88392b);
      ashlar(sign*19.54,.16,z,.44,.29,.46,0xb4ab98);
      cyl(sign*19.54,.39,z,.24,.197,0xbbaf9a);block(sign*19.54,z,.47,.49,0,3.72);
      box(sign*19.54,3.52,z,.57,.26,.79,0x663a2d);
      box(sign*21.4,2.26,z, .22,1.23,1.5,0x6a4839);
      for(let t=-2;t<=2;t++)box(sign*21.26,2.26,z+t*.286,.1,1.28,.071,0xe2bf85);
    }
    for(const z of (sign>0?[-14.5,16.9,25.8]:[-14.5,3.9,16.9,25.8])){
      const tx=sign*(14.6+random()*1.7);
      shade(tx-.75,0,z-.73,4.87,4.28,.327);
      box(tx,.186,z,4.15,.366,4.15,0x918c77);box(tx,.39,z,3.76,.08,3.75,0x718147);
      block(tx,z,4.15,4.15);tree(tx,.45,z,7+random()*3,false,false);
      for(let j=0;j<8;j++){
        const p=polar(j*face,1.47,0,.54);
        stone(tx+p[0]-towerX,.54,z+p[2],.54,.37+random()*.42,.63,pick([0x59784b,0x839249,0x618042]),j);
      }
    }
    for(const z of [-12.7,12.7])lamp(sign*11.7,0,z,.65);
  }
  // The south courtyard genuinely opens on the connector to Nanshan Road.
  // Keep the original wall and coping both sides; build solid end returns.
  for(const [L,R] of [[-22,-5.85],[2.55,22]]) {
    const z=30,width=R-L,x=(R+L)*.5,end=L<0?R:L;
    box(x,1.38,z,width,2.76,.59,0xb29585);box(x,2.8,z,width,.238,.91,0x4f6056);
    box(x,.35,z,width,.7,.7,0xb8ad92);block(x,z,width,.68);
    box(end+(L<0?-.126:.126),1.47,z,.263,2.93,.762,0xb9a999);
    box(end+(L<0?-.126:.126),2.988,z,.388,.121,.923,0x4f6056);
  }

  const gateLights=guanghuaGate(THREE,K);
  for(const sign of [-1,1])for(const z of [-17,-9,10,18,26]) {
    if(sign>0&&Math.abs(z)<10.19||sign<0&&z>side.start-1.5&&z<side.end+1.5)continue;
    const x=sign*21.10;
    K.lantern(x,0,z,.62,true);stoneLamps.push([x,.992,z,.62]);
  }

  for(const x of [-9.13,9.13]){
    K.lantern(x,.58,-60.72,.63,true);stoneLamps.push([x,.58+1.6*.63,-60.72,.63]);
  }

  // The tower is a protected exterior exhibit. Walk around it to reach the hall;
  // the hall occupies a separate, deliberately compressed architectural sequence.
  pavement(0,0,-27.25,40.8,5.5,23,4,paths);
  for(const sign of [-1,1]){
    box(sign*19.86,1.711,-27.102,.71,3.422,5.86,0xe6b35c);
    box(sign*19.86,3.555,-27.102,1.412,.281,5.86,0x645f52);
    block(sign*19.86,-27.102,.72,5.86);
    // Two small stone standards mark the route without reproducing sacred inscriptions.
    const sx=sign*5.61,sz=-24.64;
    shade(sx-.29,0,sz-.41,1.87,1.67,.43);
    for(const [h,r,t,c] of [[.2,.98,.4,edge],[.49,.77,.193,light],[2.124,.411,3.153,ash],[3.772,.715,.214,light],[4.07,.545,.319,edge],[4.36,.62,.261,light],[4.601,.303,.233,edge]])cyl(sx,h,sz,r,t,c,r,8,half);
    for(let i=0;i<8;i++){
      const a=i*face;
      ashlar(sx+.384*Math.sin(a),2.124,sz+.384*Math.cos(a),.218,2.77,.062,light,a);
    }
    block(sx,sz,1.82,1.82);
    for(const z of [-16,-22,-28])lamp(sign*13.53,0,z,1.09);
  }
  // Soft, asymmetric fill grazes only one side of the lower stone reliefs.
  // Leave the upper silhouette in natural twilight rather than wash out stone detail.
  const stoneFill=new THREE.SpotLight(0xf1e3cd,0,17,.50,.83,2.0);
  stoneFill.name='塔院 / 夜间石刻侧光';
  stoneFill.position.set(towerX-8.75,1.09,6.15);
  stoneFill.target.position.set(towerX-4.19,2.78,3.54);
  group.add(stoneFill,stoneFill.target);
  // East cloister and hall approach end at staggered wall lines.
  // Close their one blind corner; keep the courtyard/arches west of x=20.19 clear.
  const returnX=20.86, returnZ=-24.445;
  box(returnX,1.776,returnZ,1.34,3.566,.64,0xb29283);
  ashlar(returnX,.232,returnZ,1.37,.493,.735,0x9f9a8a);
  box(returnX,3.641,returnZ,1.43,.228,.767,0x645f52);
  block(returnX,returnZ,1.37,.738,-.08,3.81);

  const shrine=templeHall(THREE,K,0,-30,false);
  const visits=templeVisits(THREE,K,false,0,shrine);
  const gallery=expandedGallery(THREE,K,false,0);
  const playV9=templeV9Play(THREE,K,false,0,shrine);
  for(let i=0;i<(low?25:51);i++){
    const a=i*2.4,X=Math.sin(a)*37,Z=Math.cos(a)*(Math.cos(a)<0?85:39)+3,ht=6+random()*7;
    if(X<side.x1+1&&Z>side.z0-2&&Z<side.z1+2)continue;
    // Relocate southern grove trunks with their whole canopies, not merely
    // disable their collision in the actual two-bay roadway.
    const nearSouthSlot=Math.abs(X)<20.4&&Z>31.5&&Z-ht*.61<47.1;
    tree(X,-.3,nearSouthSlot?52.57+Math.max(0,Z-40.75)*.47:Z,ht,false,false);
  }
  for(const sign of [-1,1])for(let i=0;i<32;i++){
    const x=sign*(24.85+random()*4),z=-68+random()*101;
    const dx=2.4+random(),dy=1.42+random()*2,c=pick([0x607a4b,0x829154,0x537444]);
    if(x>0&&z>-59||x<side.x1&&z>side.z0-4&&z<side.z1+4)continue;
    stone(x,-.29,z,dx,dy,3.8,c,i);
  }
  const landmarkStations=templeLandmarkStations('guanghua',shrine,0);
  let lookMode=0,comparisonGlow=0,phaseNight=0;
  const carvingView={title:'塔身凿痕 · 两侧明暗',position:[3.52,1.2,-6.8],radius:2.08,
    hint:'从塔院西侧转到塔后，在开阔石径上回望塔身。',
    label:()=>['看石刻迎光面','换到石刻背光面','恢复自然光'][lookMode],
    activate(){
      lookMode=(lookMode+1)%3;
      return ['恢复塔院原有光线。','光线从低处掠过石面，先看纹样突起的边缘。','光线转到另一侧，观察凹刻里阴影的方向。'][lookMode];
    }};
  const interactions=[...visits.interactions,...gallery.actions,...playV9.interactions,carvingView];
  const avatar={...K.finish(),...visits,

    publicDoors:[
      ...side.doors.map((z,i)=>({id:'stone-gallery-'+(i+1),title:'石构展室 '+(i+1)+'号门',outside:[-23.58,z],inside:[-25.77,z]})),
      ...[-7.47,0,7.47].map((x,i)=>({id:'main-hall-front-'+i,title:'大雄宝殿前门 '+(i+1),outside:[x,shrine.entry+1.23],inside:[x,shrine.entry-1.11]})),
      ...[-1,1].map(s=>({id:'main-hall-side-'+s,title:s<0?'大雄宝殿西侧门':'大雄宝殿东侧门',outside:[s*14.36,shrine.entry-6.49],inside:[s*12.01,shrine.entry-6.49]})),
    ],
    photoPockets:{guanghua:{x:-7.22,z:12.86,yaw:.40},guanghuaHall:{x:3.45,z:-26.34,yaw:0}},
    landmarkStations,
    roomZones:playV9.zones,seats:gallery.seats,interactions,
    setNight(t){visits.setNight(t);gallery.setNight(t);gateLights.paint(t);paintLight(t);phaseNight=t;stoneFill.intensity=48*t*t+comparisonGlow*(83-47*t);},
    update(dt,time,p,mode){
      visits.update(dt,time,p,mode);gallery.update(dt,time,p,mode);playV9.update(dt);
      const near=p&&mode==='walk'&&Math.hypot(p.x-3.52,p.z+6.8)<7.3;
      if(p&&!near)lookMode=0;
      const active=lookMode>0&&near;
      comparisonGlow=THREE.MathUtils.damp(comparisonGlow,Number(!!active),7,dt);
      const z=[6.15,1.25,-7.45][active?lookMode:0];
      stoneFill.position.z=THREE.MathUtils.damp(stoneFill.position.z,z,6.25,dt);
      stoneFill.target.position.z=THREE.MathUtils.damp(stoneFill.target.position.z,active?-1.62:3.54,6.25,dt);
      stoneFill.intensity=48*phaseNight*phaseNight+comparisonGlow*(83-47*phaseNight);
    },
    ground:(x,z)=>{
      if(x>1.8&&x<21.51&&Math.abs(z)<10.19)return courtLevel(x,z);
      if(Math.abs(x)>18.91&&Math.abs(x)<21.51&&z>=-24.5&&z<=30.5&&
        (x>0||z<side.start||z>side.end))return .035;
      return x<side.x1&&(z<side.z0+.27||z>side.z1-.27)?NaN:shrine.ground(z);
    },sky:0xdce9d9,fog:{color:0xe1e7d6,near:36,far:119},
    templeBounce:[0,shrine.H+2.94,shrine.altar+5.25,10.4,10.8],
    spawn:[-4.3,1.65,26.8],look:[10.4,12.9,0],bounds:[side.x0+.24,21.73,-67.31,29.3],
    tour:[
      {position:[20,27,38],look:[6,14.5,9]},
      {position:[-5.5,28,25],look:[towerX,17.5,0]},
      {position:[-18,17,10],look:[-24,3.1,-1.4]},
      {position:[-17,22,-30],look:[0,5.9,-39.2]},
      {position:[-15,22,-66],look:[0,3.3,-58.7]},
      {position:[-20,23,-29],look:[0,5.8,-34.2]},
      {position:[-14.6,15,15.5],look:[towerX,17.9,0]},
      {position:[-4.3,1.65,26.8],look:[10.4,12.9,0]}
    ],
    hotspots:[...gallery.hotspots,
      {position:[9.32,1.55,9.19],title:'五层八角',text:'南山广化寺东侧的释迦文佛塔是一座宋代石塔。站远一些数五道塔檐；在院口朝塔走近，能看见低层暗门与两侧凸起的石刻。'},
      {position:[3.58,1.01,.86],title:'以石仿木',text:'石材做出了木建筑的柱、枋和层层挑出的檐口。走到侧面，抬头看转角处怎样托起屋檐。'},
      {position:[3.52,1.03,-6.8],title:'绕塔看门龛',text:'沿塔基转过一个角，石门和佛龛便换了位置。顺着左边的石道，前面就是两座石经幢。'},
      {position:[.28,1.65,-24.12],title:'石幢之间',text:'穿过两座石经幢，抬头就能看到大雄宝殿的三处殿门。'},
      {position:[0,shrine.H+1.65,shrine.entry-5.73],title:'大雄宝殿',text:'殿中以三尊坐像为中心。留意莲座的层次、身后的圆光和头顶的八角藻井。再走到殿门一侧，顺着窗格看光落向供台。'},
      {position:[0,shrine.H+1.65,-60.88],title:'莲池回望',text:'沿池边回望殿后檐口，再从两侧廊道回到殿前。'}
    ]};
  const result=addRitual(THREE,avatar,{
    shop:[-12.31,0,11.12],light:[-7.9,0,-20.56],urn:[0,0,-27.41],
    cushions:shrine.cushions,yaw:0
  });
  const paintLight=guanghuaRelight(THREE,group,low,shrine,stoneLamps,visits.lanternSockets,gateLights.sockets);
  return result;
}

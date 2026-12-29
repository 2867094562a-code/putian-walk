import {attachWaterRelief} from './water-surface-v18.js';
import {weirInteractions,roomFill} from './water-interact.js';
import {installWaterExhibits} from './water-displays.js';
import {riverDisplays} from './water-section.js';
import {park,parkActions} from './water-museum.js';
import {kit,barrier} from './water-kit.js';
import {profile,batchSurface} from './water-form.js';
import {tideStop} from './water-visit.js';
import {mulanSpray} from './mulan-spray.js';
import {mulanFieldApron} from './water-reference.js';
import {mulanNorthernShoulder,mulanWetEdges} from './mulan-water-finish.js';
import {recessMulanShoulder} from '../mulan-site.js';
import {MULAN_LEVELS,mulanStage} from './water-level.js';

// The 29 openings, the cutwaters and the apron refer to the real Mulan Weir.
// Span, elevations and approach are deliberately compressed for this walkthrough.
// Source: Fujian Department of Water Resources / Fujian Daily, 2026-07-30.
export function build(THREE, {low=false}={}) {
  const k=kit(THREE,31642,low);
  const {rng,pick,add,box,rock,beam,tree,rail,water,flow,finish,ripples,sign}=k;
  const granite=['#8b8576','#969182','#797d72','#968c7b','#7b8072'];
  const pavers=['#c7b699','#bbab91','#c2b097','#c8b99f','#ad9e89','#c9baa1'];
  const vegetation=['#747e40','#938d45','#79844b','#5b773e'];
  const span=2.65,n=29,near=5,far=near-n*span,cz=(near+far)/2;
  // The local axes follow the historic diagonal: river +X is NE, +Z
  // is the SE/museum bank. Both ends of the crest retain the park connections.
  const shores=profile([[-135,far-5,17],[-70,far-8,11],[-42,far-4,6],[-30,far,near],
    [-6,far,near],[-1.4,far+1.3,near-.96],[3.3,far+1.96,near-.79],[9,far+1.01,near-.32],
    [28,far+.44,near],[43,far+3.1,near-2.7],[64,far+8.8,near-9.2],[110,far+15,near-15]]);
  // Let the static shore slope intersect the moving horizontal sheet. The
  // maximum extent stays under solid bank geometry and joins the lower toe.
  const wetted=x=>{const [l,r]=shores(x),extra=x<0?4.39:2.55;return [l-extra,r+extra]};
  const stageOffset=new THREE.Vector2();
  const upperWater=water(-66.5,cz,131,n*span,MULAN_LEVELS.upper.base,['#5c7762','#586f60','#657b68','#5b7865','#57745f'],475,'mulanStill',
    {axis:'x',bounds:shores,highBounds:wetted,stage:stageOffset,name:'西南上游 · 蓄淡水面'});
  const lowerWater=water(57,cz,111,n*span,MULAN_LEVELS.lower.base,['#778b7a','#728878','#758977','#7b8d7b','#798a7a'],501,'mulanTail',
    {axis:'x',bounds:shores,highBounds:wetted,stage:stageOffset,name:'东北下游 · 感潮河面'});
  const landscape=[];
  for(const sgn of [-1,1]){
    for(let i=0;i<60;i++){
      const x=-130+i*4.2,X=x+4.2,j=sgn>0?1:0,z=shores(x)[j],Z=shores(X)[j];
      const slope=sgn>0?5.4:5.7,y=x<0?-.63:-2.19, Y=X<0?-.63:-2.19;
      // A narrow riverbed toe continues below the old bank so dropping the
      // water reveals bed rather than a gap under the landscape.
      landscape.push([[x,y-.62,z-sgn*.92],[X,Y-.62,Z-sgn*.92],[x,y,z],[X,Y,Z],i%4===0?'#797761':'#777965']);
      landscape.push([[x,y,z],[X,Y,Z],[x,-.06,z+sgn*slope],[X,-.06,Z+sgn*slope],pick(['#9a9975','#928f75','#9c9b82','#a9a487'])]);
      landscape.push([[x,-.06,z+sgn*slope],[X,-.06,Z+sgn*slope],[x,-.25,z+sgn*44],[X,-.25,Z+sgn*44],pick(['#818958','#8a905d','#83915c','#7e8a56'])]);
    }
  }
  box(-.435,-2.16,cz,3.83,2.52,n*span,'#716d60');
  box(-.03,-.322,cz,1.68,.27,n*span,'#888171');
  const streams=[],wakes=[],curtains=[];
  let flowSeed=41074,priorSpillStreaks=0;
  const flowRandom=()=>((flowSeed=Math.imul(flowSeed,1664525)+1013904223>>>0)/4294967296);
  const stairX=[1.11,1.38,2.62,3.94,5.51,7.36,9.91],stairY=[-.223,-.79,-.938,-1.073,-1.254,-1.492,-1.816];
  for(let i=0;i<=n;i++){
    const z=near-span*i,dw=.65+(i%5)*.032;
    // The legible walk is a narrow row of long stones. Photo 034 shows
    // rough exposed bands crossing under it, not cubical pylons above it.
    add('stone',-.62,-.568,z,2.91,1.012,dw,pick(granite));
    add('stone',-.93,.024,z,.32,.11,dw*.95,pick(granite));
    box(-1.32,-.17,z+.086,.074,.428,.114,'#534f46');
    if(i===n)continue;
    const zm=z-span*.5,gate=i%11===1||i%11===5?1:i%7===0?2:0;
    const yLift=i===0?-.21:0;
    const mouth=span-dw-.15;
    const sill=.203+(i%5)*.021;
    add('wetstone',.38,-.788+yLift,zm,.31,.087,mouth+.014,'#50534b');
    add('wetstone',-.41,-.49+yLift,zm,.154,.059,mouth+sill,'#53574e');
    for(let t=0;t<3-gate;t++){
      const y=-.672+t*.179+yLift;
      add('grain',-1.786,y,zm,.099,.163,mouth,pick(['#635343','#53453a','#594b3d']));
      if(!low||t===2){
        box(-1.733,y+.029,zm-.038,.02,.055,.12,'#362f29');
        box(-1.736,y+.073,zm-.038,.032,.019,.14,'#905e44');
      }
    }
    // The jointed crest is built below with the cutwaters. Keep a dark
    // recessed core beneath the long granite slabs and their edge seams.
    add('wetstone',-.002,-.193,zm,1.71,.161,span-.013,pick(granite));
    rng();
    if(!low)for(let f=0;f<15;f++)rng();

    // A jointed masonry apron, not a series of unrelated blue waterfalls.
    // Water is thin, so occasional uncovered stones remain readable.
    for(let j=0;j<stairX.length-1;j++){
      const [x,X]=stairX.slice(j,j+2),dx=X-x,y=stairY[j]+yLift;
      for(let f=0;f<3;f++){
        const seam=.079*Math.sin(i*1.17+j*.94),zz=zm+span*(f-1)/3+seam;
        const stagger=f===1?.011*Math.sin(i*1.17-j*.43):.054*Math.sin(i*1.17+j*1.3+f);
        const length=span/3-((i+j+f)%6===0?.033:.013);
        // Long interlocked blocks, with an old thin waterline and shallower recessed seams.
        add((i+2*f+j)%6===1?'stone':'wetstone',(x+X)/2+stagger,y-1.50+stagger*.32,zz,dx-.012,2.99,length,pick(granite));
        if(!low&&rng()<.28)box(x+.49*dx,y+.006,zz,.42*dx,.012,.07,pick(['#696953','#a5a18a','#535b49']),-.1+rng()*.33);
      }
      // Exact V10 random draw ordering, so bed details and scenery only
      // change where the new geometry intentionally differs.
      const n2=low?3:6;
      for(let u=0;u<n2;u++){
        if(u===n2-1&&(i+j)%5===0)continue;
        rng();if(j>=4&&(!(u%2)||!low)){rng();rng();priorSpillStreaks++;}
      }
    }
    // A continuous ribbon per bay, with a steep drop just below the gate
    // followed by shallower reaches. Longitudinal flow follows the masonry
    // rather than restarting independently on each checkerboard tile.
    // The lips clear the full stagger, surface ripple and minimum head.
    // Start each drop at the outer edge, keeping dry shoulders between slots.
    const path=[[.84,-.158],[1.47,-.137],[1.535,-.42],[1.61,-.67],[2.1,-.703],
      [2.728,-.697],[2.82,-.83],[4.045,-.85],[4.14,-.966],[5.615,-.99],
      [5.695,-1.124],[7.47,-1.15],[7.58,-1.362],[10.005,-1.39],[10.36,-1.62],[11.52,-1.739],[12.48,-1.916],[13.67,-2.20]];
    const openness=.704+.151*Math.sin(i*1.193)+.121*Math.sin(i*2.917)+.115*gate+.119*(i===0?1:0);
    const spread=5.562+1.55*Math.cos(i*1.74)+.87*(1-gate);
    const W=low?4:8,curve=(j,u)=>{
      const [x,y]=path[j],v=(x-.84)/(13.67-.84);
      // Each thread starts inside the sill. Meet its neighbours on the
      // apron at a shared height and z edge, including the southern low slot.
      const a=Math.min(1,Math.max(0,(x-2.42)/Math.min(spread,7.47))),merge=a*a*(3-2*a);
      const narrow=Math.min(span*.945,mouth*(openness+.045+.23*v+.064*Math.sin(j*.79+i)));
      const width=narrow+(span-narrow)*merge;
      const cross=Math.sin(u*Math.PI),seam=1-merge;
      const tumble=.018*Math.sin(i+u*3.18+j*.94)+.014*Math.sin(i*2.9+j*1.2);
      const wave=.124*(.52+.48*Math.sin(i*4.63+j*.691+Math.sin(5.78*u)))*cross;
      return [x+wave,y+yLift*(1-v)*seam+tumble*(seam+merge*cross)+.016*Math.sin(.57*j)+.036*wave,
        zm+(u-.5)*width+.119*Math.sin(j*.73+i*.85)*Math.sin(v*Math.PI)*seam];
    };
    for(let j=0;j<path.length-1;j++){
      for(let f=0;f<W;f++){
        // Geometry stays connected in each slot. Shader streaks form dry
        // narrow-looking lanes at the edges without actual mesh gaps.
        const u=f/W,v=(f+1)/W;
        const colors=j<5?['#a9b8a9','#b1beb1','#91a79f','#a5bba9']:['#8fa697','#93ac9a','#9fafa1','#a8b8a7'];
        const col=colors[Math.floor(flowRandom()*colors.length)];
        curtains.push([curve(j,u),curve(j,v),curve(j+1,u),curve(j+1,v),col,f%7===0]);
        if(j>=8&&j<13&&f%3===0)streams.push([curve(j,u+.046),curve(j+1,v-.046),.028+.03*flowRandom(),.16+.2*flowRandom()]);
      }
    }
    if(i%4!==2)wakes.push([14.2+.66*Math.sin(i*1.65),-2.16,zm,.91,.48,i*.41]);
    if(!low)wakes.push([13.72,-2.153,zm-.44,.39,.29,.95+i*.43]);
    for(let j=0;j<(low?2:5);j++) {
      const px=13.06+rng()*1.34,pz=zm+(rng()-.5)*mouth;
      add('froth',px,-2.141+rng()*.004,pz,.08+rng()*.27,.007,.03+rng()*.086,
          pick(['#bed0c2','#c0d0bf','#94aaa0']),.22*Math.sin(3*i+j*1.74));
    }
  }
  mulanFieldApron(THREE,k,low,{near,far,span,n});
  mulanNorthernShoulder(THREE,k,far,low);
  // Broad sloped ends lock the thin crest into the riverbanks. Keep them
  // below the public walking slab and do not narrow either approach.
  for(const [z,s] of [[near,1],[far,-1]]){
    const toes=[];
    const c=near===z?2.16:3.98;
    for(let i=0;i<9;i++){
      const h=i/9,H=(i+1)/9,top=(x,t)=>[x,-.125-t*.041,z-s*(.11+t*c)];
      const root=top(-3.75*(1-h)-.83,h),a=top(-3.75*(1-H)-.83,H),
        b=top(8.67*(1-h)+.84,h),d=top(8.67*(1-H)+.84,H);
      toes.push(s>0?[root,b,a,d,pick(granite)]:[root,a,b,d,pick(granite)]);
      toes.push([a,[a[0],-2.43,a[2]],root,[root[0],-2.43,root[2]],pick(granite)]);
      toes.push([d,[d[0],-2.43,d[2]],b,[b[0],-2.43,b[2]],pick(granite)]);
    }
    // The north sloping face is continuous with the granite gravity dam.
    // Expose its carved finish above the waterline on the river side.
    const name=s<0?'陂墩 · 北岸重力坝迎水斜护堤':'两岸向陂身收束 · 南岸斜护堤';
    batchSurface(THREE,k.group,name,toes,{land:'bank',low});
  }
  const spillTick=batchSurface(THREE,k.group,'二十九分槽 · 连续跌水至护坦',curtains,{water:'weirApron30',stage:stageOffset});
  for(let i=0;i<priorSpillStreaks*3;i++)rng();
  flow(streams,flowRandom);const wakeSheet=ripples(wakes);
  // The straight deck and slender repeated piers seen beyond the calm
  // water in 023/059 are a distant modern crossing, separate from the weir.
  const bridgeA=[-66.5,2.52,near+5.9],bridgeB=[-71.9,2.52,far-7.5];
  beam(bridgeA,bridgeB,3.14,'#939c95',.269);
  // Continue each distant bridge deck onto its bank; the side aerial would
  // otherwise show the concrete slab stopping in mid-air above the shore.
  for(const [start,dx,dz] of [[bridgeA,.75,12.7],[bridgeB,-.75,-12.7]]){
    const end=[start[0]+dx,.14,start[2]+dz];
    beam(start,end,3.14,'#8d9388',.25);
    for(const s of [-1,1])beam([start[0]+s*1.48,start[1]+.25,start[2]],
      [end[0]+s*1.48,end[1]+.25,end[2]],.092,'#a5aca0',.10);
    for(const t of [.20,.53,.83]){
      const x=start[0]+dx*t,z=start[2]+dz*t,h=(2.52-.14)*(1-t);
      box(x,h*.46-.22,z,2.98,h*.91+.42,.63,'#8e9383');
    }
  }
  for(const s of [-1,1]){
    const x=bridgeA[0]+s*1.52;
    beam([x,3.17,bridgeA[2]],[x-5.4,3.17,bridgeB[2]],.075,'#bec6bb',.087);
    for(let i=0;i<=29;i++){
      const t=i/29;
      box(x-5.4*t,2.88,bridgeA[2]+(bridgeB[2]-bridgeA[2])*t,.074,.69,.072,'#a9b5b4');
    }
  }
  for(let i=1;i<9;i++){
    const t=i/9,x=-66.5-5.4*t,z=bridgeA[2]+(bridgeB[2]-bridgeA[2])*t;
    add('stone',x,-.14,z,.59,5.22,.81,'#a7a294');
    box(x,2.33,z,1.42,.25,1.13,'#989589');
  }
  // A short spur of exposed silt outlines one side of the channel and
  // recedes toward the bend, matching its shape without fixing a tide level.
  for(let i=0;i<(low?24:60);i++){
    const a=6.28*i/(low?24:60),x=45+24*Math.cos(a)+4*Math.sin(a),z=far+24+11*Math.sin(a)+2.4*Math.cos(a);
    rock(x,-2.93,z,3.85+rng()*2.2,.79+rng()*.42,2.34+rng()*1.5,pick(['#8f856b','#8e8d6a','#9b9374','#868b6a']));
  }
  // Two banks. Each end of the weir opens onto a different riverside walk.
  function bank(z,dir,R){
    // Hide the structural fill under the planted terrace. Keep it behind the
    // curving waterline even at the widest part of the upstream pool.
    box(0,-1.54,z+dir*39,250,2.5,50,'#758459');
    box(0,-.8,z+dir*3.67,R*2+.32,1.28,7.36,'#877b69');
    for(let row=0;row<5;row++){
      for(let x=-44;x<44;x+=1.72){
        add('stone',x+(row%2)*.86,-.24-.47*row,z+dir*.32,1.701,.456,.62,pick(granite));
      }
    }
    for(let x=-R+1;x<R;x+=2){
      for(let j=0;j<7;j++){
        add('stone',x,-.096,z+dir*(j+.5),1.978,.192,.98,pick(pavers));
      }
      if(dir<0)add('stone',x,-.38,z+dir*7.29,1.975,.91,.56,pick(granite));
    }
    rail(-R,z+.28*dir,-1.52,z+.28*dir,0,true);
    rail(1.52,z+.28*dir,R,z+.28*dir,0,true);
    rail(-R,z+.28*dir,-R,z+dir*7,0,true);
    if(dir===1){
      // East park lane enters the stop at z 10. The old perimeter rail
      // continued through that opening even though the walk mesh did not.
      rail(R,z+.28,R,8.39,0,true);
      rail(R,11.83,R,z+7,0,true);
    }else rail(R,z+.28*dir,R,z+dir*7,0,true);
    for(let i=0;i<(low?35:52);i++){
      const x=rng()*98-49,dist=10+rng()*15;
      if(dir===1&&Math.abs(x)<34)continue;
      // Legacy landscaping predates the eastern bus street; move the
      // tree, crown and companion rock together beyond the far sidewalk.
      // Keep the sampling order stable between the two graphics profiles.
      const roadTree=dir===1&&x>34.75&&x<51.62;
      const plant=roadTree?53.65+(x-34.75)*.48:x;
      tree(plant,-.24,z+dir*dist,.85+rng()*.82,['#617338','#7d8a43','#9b9e50','#b6ad55']);
      rock(plant,.09,z+dir*(dist-1.6),2.34,.9,1.5,pick(vegetation));
    }
    for(let i=0;i<80;i++){
      const x=rng()*72-36,dist=8.09+rng()*2.1;
      if(dir===1&&Math.abs(x)<34)continue;
      rock(x,.01,z+dir*dist,1.08,.72,1.0,pick(vegetation));
    }
    for(let i=0;i<24;i++) {
      const x=rng()*158-79,w=4+rng()*7,h=2+rng()*4,d=4+rng()*3;
      const zz=z+dir*((dir===1?41:22)+14*rng());
      box(x,h/2-.23,zz,w,h,d,pick(['#eadabe','#d5ba95','#c68e65']));
      for(const s of [-1,1])box(x,h+.32,zz+s*d*.26,w+.68,.21,d*.64,pick(['#8b4e39','#915235','#97593e']),0,s*.36);
      box(x,h+1.04,zz,w+.94,.23,.22,'#744331');
      // Keep the doors facing the river and the openings discernible from
      // the first sweep without putting detailed interiors outside the park.
      const front=zz-dir*(d*.5+.02);
      box(x,.89,front,.13*w,1.89,.08,'#695547');
      for(const s of [-1,1])box(x+s*w*.29,h*.54,front,.21*w,.74,.09,'#6a7067');
      if(h>3.93)box(x,h-.97,front,.76*w,.54,.07,'#776e5e');
      if(!low)box(x,h-.115,front,w+.72,.17,.75,'#613e31');
    }
    // Low, connected landforms beyond the opposite buildings, not isolated pointed rocks.
    // These keep the river plain and city beyond the weir readable in air and on the crest.
    const ridges=[];
    for(let layer=0;layer<2;layer++){
     const edges=dir===1?[58,79]:[49,65],at=edges[layer];
     const shape=x=>Math.max(2.2,6.7+4.6*layer+(2.6+layer*.64)*Math.sin(.091*x+dir+layer*1.97)
       +1.82*Math.cos(.168*x-layer)+1.6*Math.sin(.328*x+layer*1.21));
     const line=(x,w)=>[x,shape(x)*Math.sin(w*Math.PI)-.34,z+dir*(at+layer*4.5+(w-.16)*32+2.21*Math.sin(.073*x))];
     for(let i=0,n=low?26:42;i<n;i++){
      const x=-122+257*i/n,X=-122+257*(i+1)/n;
      for(let j=0;j<5;j++)ridges.push([line(x,j/5),line(X,j/5),line(x,(j+1)/5),line(X,(j+1)/5),layer?'#7b9087':'#6d8367']);
     }
    }
    batchSurface(THREE,k.group,'远岸地势 · 低丘与河谷',ridges,{low});
    // Preserve the seeded placement of the old paths and reed banks.
    for(let x=-70;x<=70;x+=11){rng();rng();rng();rng();}
  }
  bank(near,1,30);bank(far,-1,14);
  // A continuous paved surface on the eastern bay approach. Several parts
  // of the former bank were 15 cm lower than the visitor's walking plane.
  const busWalk=[[13.65,7.65],[17.2,9.89],[24.26,10.1],[30.25,10.08]];
  // One mitred strip through the original walk centres. No overlapping
  // slab caps at its bends; the mortar exists only below the tile joints.
  const tangents=busWalk.slice(0,-1).map(([x,z],i)=>{
    const [X,Z]=busWalk[i+1],h=Math.hypot(X-x,Z-z);
    return [(X-x)/h,(Z-z)/h];
  });
  const transverse=busWalk.map(([x,z],i)=>{
    const [a,b]=tangents[Math.max(0,i-1)],[c,d]=tangents[Math.min(i,tangents.length-1)];
    const nx=-b-d,nz=a+c,den=nx*(-b)+nz*a;
    const tail=i===0?-.15:i===tangents.length?.15:0;
    return [[x+c*tail+nx*.995/den,z+d*tail+nz*.995/den],[x+c*tail-nx*.995/den,z+d*tail-nz*.995/den]];
  });
  const walkTiles=[];
  for(let i=1;i<transverse.length;i++){
    const s=transverse[i-1],e=transverse[i];
    const d=Math.hypot(busWalk[i][0]-busWalk[i-1][0],busWalk[i][1]-busWalk[i-1][1]),n=Math.ceil(d/.88);
    const station=(r,p,y)=>[s[p][0]*(1-r)+e[p][0]*r,y,s[p][1]*(1-r)+e[p][1]*r];
    walkTiles.push([station(0,0,.003),station(1,0,.003),station(0,1,.003),station(1,1,.003),'#9e9887']);
    for(let j=0;j<n;j++){
      const r=j/n+(j===0?0:.011/d),t=(j+1)/n-((j===n-1&&i===transverse.length-1)?0:.011/d);
      walkTiles.push([station(r,0,.018),station(t,0,.018),station(r,1,.018),station(t,1,.018),'#b8b19b']);
    }
    for(const p of [0,1])walkTiles.push([station(0,p,-.18),station(1,p,-.18),station(0,p,.018),station(1,p,.018),'#a19882']);
  }
  for(const [i,r] of [[0,0],[transverse.length-1,1]]){
    const [a,b]=transverse[i],u=[a[0],.018,a[1]],v=[b[0],.018,b[1]];
    walkTiles.push([u,v,[a[0],-.18,a[1]],[b[0],-.18,b[1]],'#a19882']);
  }
  batchSurface(THREE,k.group,'东岸公交石道 · 连续石面',walkTiles);
  // Low mountain folds beyond the upstream bend close the terrain below
  // the sky. Use continuous ridges so the far trees have a grounded outline.
  const folds=[];
  const spine=(row,j)=>{
    const z=-157+j*5.5,phase=row*.98+z*.042;
    const x=-125-row*6.1-3.6*Math.sin(phase*.54)-1.4*Math.cos(z*.115+row);
    const peak=4.7+3.3*Math.cos(phase)+1.6*Math.sin(z*.115+row)+.97*Math.sin(j*8.17+row*3.74);
    return [x,[-3.5,peak*.58,peak+2,peak*.66+2,peak+6.4,peak+8.6,-3.5][row],z];
  };
  for(let row=0;row<6;row++)for(let j=0;j<48;j++){
    const tone=['#667e63','#738d6b','#718675','#799584','#8b9f95','#889b92'][row];
    folds.push([spine(row,j),spine(row,j+1),spine(row+1,j),spine(row+1,j+1),tone]);
  }
  batchSurface(THREE,k.group,'上游远岫',folds);
  // Two planted ribbons follow the turn of the river. Mesh and planting
  // share the same coordinates and a separate seed from the museum garden.
  const riparian=['#4e7147','#5d7c4d','#71894e','#8a9b57','#607945'];
  let groveSeed=87059;
  const grove=()=>((groveSeed=Math.imul(groveSeed,1664525)+1013904223>>>0)/4294967296);
  for(const dir of [1,-1]){
    const reach=dir>0?98:248,steps=Math.ceil(reach/(low?2:1.4));
    const bankZ=x=>shores(x)[dir>0?1:0];
    const point=(x,d)=>{
      const z=bankZ(x)+dir*d;
      const roll=.47+.38*Math.sin(x*.23+d*.31)+.41*Math.cos(x*.33-d*.12);
      const scale=Math.max(0,Math.min(1,(-x-33)/18,(d-5)/6,(20-d)/8,Math.abs(x+69-dir*3)*.29-.84));
      return [x,-.098+.028*Math.cos(d*.49+x*.21)+roll*scale,z];
    };
    const rows=[5.45,8.4,12.2,17.2,22.7,31,46,60];
    for(let j=0;j<steps;j++){
      const x=-129+j*reach/steps,X=x+reach/steps;
      for(let i=0;i<rows.length-1;i++){
        const a=rows[i],b=rows[i+1];
        const hues=['#858e54','#7c8b4e','#708049','#839155','#859056','#738354','#78885b'];
        landscape.push([point(x,a),point(X,a),point(x,b),point(X,b),hues[i]]);
      }
    }
    for(let i=0;i<(low?120:210);i++){
      const x=-33.8-86.9*grove(),d=5.52+grove()*12.8;
      const [,y,z]=point(x,d);
      if(Math.abs(x+69-dir*3)<2.86||Math.sin(x*.21+dir)+grove()*1.45<.21)continue;
      const a=grove()*Math.PI,r=.66+grove()*(low?1.14:.92);
      if(d>7.2&&grove()>.61){
        const h=1.95+r*1.64;
        add('pole',x,y+h*.36-.12,z,.17,h*.91,.17,'#705942',a);
        add('round',x,y+h*.83,z,r*1.48,r*1.26,r*1.43,riparian[i%3],a);
        add('round',x+r*.28,y+h*.98,z+r*.33,r*1.27,r*1.13,r*1.29,riparian[i%3+1],a+.71);
      }else add('round',x,y+.22,z,r*1.29,r*.66,r,riparian[i%5],a);
    }
  }
  // Trees hide the outer maintenance edge but keep the pavilion and two
  // landings in view. The bus spur lies on the other bank.
  for(let i=0;i<(low?99:154);i++){
    const x=16.2+grove()*68,z=shores(x)[0]-7.71-grove()*12.7;
    if(x<37&&grove()<.71)continue;
    const s=.7+grove()*1.14,h=2.18+s*1.28;
    if(i%3===0){
      add('pole',x,h*.39-.16,z,.16,h*.95,.15,'#705942',x);
      add('round',x,h*.91,z,1.57*s,s*1.21,s*1.52,riparian[i%5],x);
    }else add('round',x,.23,z,s*1.51,s*.83,s,riparian[i%4],x);
  }
  batchSurface(THREE,k.group,'沿河岸线 · 上游展开下游收窄',recessMulanShoulder(landscape),{land:'bank',low});
  // Park trees and a restrained city silhouette sit behind the water.
  for(let i=0;i<(low?16:30);i++){
    const d=19+rng()*34,x=-83-rng()*43,side=i%2?1:-1,z=shores(x)[side>0?1:0]+side*d;
    // Low groups of broadleaf crowns give a continuous deciduous edge.
    const w=2.6+rng()*1.3,h=2.4+rng()*1.55,depth=2.1+rng()*1.74,tone=pick(riparian);
    const angle=rng()*Math.PI,ox=rng()*2.41,dz=rng()*1.55;
    add('round',x,h*.58,z,w,h,depth,tone,angle);
    add('round',x-ox,h*.35,z+dz,w,h*.82,depth,riparian[i%3],angle+.7);
    tree(x,-.28+rng()*.1,z-side*3,1.0+rng()*.92,['#67834b','#789359','#829956','#869354']);
  }
  for(let i=0;i<11;i++){
    const x=-126-i*1.61,z=near+10+i*3.93+rng()*8,h=6.9+rng()*8.61;
    box(x,h*.5-.34,z,3.16,h,2.65,pick(['#d0bbb4','#c9bab0','#c5b9b0','#b6bbb9']));
    box(x,h-.31,z,3.4,.23,2.92,'#968c7e');
    for(let n=0;n<Math.floor(h/.83);n++)box(x+1.586,n*.83+.37,z,.047,.098,2.29,'#a4a9a9');
  }
  // The tree line on the far bank sits in front of two uneven groups
  // of modern blocks. Retain a clear saddle between them for the ridge.
  for(const [i,[x,d,h,w]] of [
    [-66,31,11.7,5.1],[-59,39,17.4,4.8],[-53.3,38,16.5,5.2],[-45.7,33,8.6,6.6],
    [-24,35,9.6,4.6],[-17.4,41,13.8,4.87],[-12,40,14.4,4.32],[-6.1,43,11.36,5.74],
    [12,38,7.32,7.8],[31.2,34,11.42,6.58],[39.19,31,9.78,6.68]
  ].entries()){
    const z=far-d,face=z+2.72;
    const paint=['#c4b9aa','#adada6','#b2b5b4','#bb9a80','#cdb096'][i%5];
    box(x,(h-.54)/2,z,w,h+.54,5.43,paint);
    box(x+w*.19,h+.34,z,w*.39,.79,3.66,paint);
    box(x,h+.09,z,w+.13,.19,5.63,'#8d8880');
    for(let j=0;j<Math.floor((h-3)/1.45);j++){
      const y=h-.73-1.45*j;
      box(x,y,face,w*.8,.39,.047,'#798283');
      if(!low)box(x+w*.52,y,z,.24,.41,3.57,'#838987');
    }
    if(!low)for(const s of [-1,1])box(x+s*w*.164,h*.5,face+.05,.23,h,.17,paint);
  }
  // Resting pavilion opposite the river; tile courses and red painted brackets.
  function pavilion(x,z){
    box(x,-.24,z,7.9,.74,6.6,'#8d8473');
    box(x,.19,z,7.7,.17,6.47,'#d3c3a8');
    for(const sx of [-1,1])for(const sz of [-1,1]){
      const px=x+sx*2.9,pz=z+sz*2.22;
      add('pole',px,2.12,pz,.18,3.92,.18,'#ac3f23');
      add('disc',px,.45,pz,.31,.39,.31,'#827664');
      box(px,3.8,pz,.78,.26,.68,'#b2542b');box(px,3.51,pz,.52,.2,.53,'#75472f');
      if(sz>0)box(px,3.95,z,.23,.25,5.4,'#912f1f');
    }
    for(const s of [-1,1]){
      box(x,3.92,z+s*2.22,7.9,.33,.23,'#9b3820');
      box(x,4.64,z+s*1.67,8.35,.24,3.85,'#554e43',0,s*.375);
      for(let j=-13;j<=13;j++)beam([x+j*.303,5.46,z],[x+j*.303,4.12,z+s*3.51],.094,'#786553');
      for(const side of [-1,1])beam([x+side*3.56,5.46,z],[x+side*4.86,5.97,z],.18,'#a5472a');
      box(x,4.06,z+s*3.4,8.36,.16,.17,'#b3532d');
    }
    box(x,5.47,z,8.3,.24,.28,'#b95836');
  }
  pavilion(-9,15.8);
  // Visible grain along the paved bank, shore rocks and low near-water reeds.
  for(let i=0;i<(low?160:440);i++){
    const x=(rng()-.5)*57,z=5.5+rng()*6.2;
    box(x,.002,z,.046+rng()*.167,.004,.014,pick(granite),-.08+rng()*.23);
  }
  for(let i=0;i<53;i++){
    const x=(rng()-.5)*67;
    if(Math.abs(x)<8)continue;
    const h=x<0?-.79:-2.34,z=4.2-rng()*.84;
    rock(x,h,z,.48+rng(),.71+rng()*.51,.89,pick(granite));
    if(i%2)for(let q=0;q<7;q++)add('spike',x+(rng()-.5)*.44,h+.7,z,.054,.8+rng(),.098,pick(vegetation),q*.94,rng()*.44);
  }
  // Dark tide lines follow the two different water levels. Thin grasses
  // break up the mortar joints at the water's edge.
  for(const [bankZ,side] of [[near,-1],[far,1]]) {
    for(let i=0;i<64;i++){
      const x=-39+i*1.24;
      if(Math.abs(x)<4.8)continue;
      const waterY=x<0?-.66:-2.16;
      box(x,waterY+.058,bankZ+side*.018,1.239,.151,.078,pick(['#526453','#545f48','#585f43','#696a4d']));
      if(i%3===0)for(let k=0;k<(low?6:11);k++){
        const length=.41+rng()*.69,sign=side>0?0:Math.PI;
        add('leaf',x+rng()*.6,waterY+.038,bankZ+side*.08,.084,.25,length,pick(['#80a04b','#72954a','#a7aa49']),sign+(rng()-.5)*2.1,-.77-rng()*.68);
      }
    }
  }
  // A modern wayfinding plaque, not a reconstruction of a historical inscription.
  const plaque=(x,z,rot,name)=>{
    const nx=Math.sin(rot),nz=Math.cos(rot);
    add('stone',x,.15,z,2.24,.31,.48,'#897962',rot);
    add('stone',x,.91,z,1.99,1.33,.252,'#85765e',rot);
    add('stone',x,1.63,z,2.16,.19,.41,'#c5b794',rot);
    box(x,1.51,z,2.05,.043,.32,'#675741',rot);
    sign(x+.131*nx,.974,z+.131*nz,1.84,.674,rot,name,'#f8e6ae','#334e45');
    box(x,.504,z,2.04,.05,.31,'#af8f52',rot);
  };
  plaque(-3.28,near+.65,0,'木 兰 陂');
  plaque(3.43,far-.65,Math.PI,'木 兰 陂');
  const colliders=[
    [-4.44,-2.1,near,near+.9],[2.29,4.56,far-.9,far],
    [-32,-.86,far,near],[.86,32,far,near],
    [-32,-14,far-7,far],[14,32,far-7,far]
  ].map(a=>barrier(...a));
  const seats=[],ground=park(k,low,colliders,seats),tide=tideStop(THREE,k,colliders,seats,stageOffset);
  const locations=[
    {title:'木兰陂纪念馆 · 水工剖示展',position:[10.1,1.65,24.3],description:'沿东南岸步道向公园走，进木兰陂纪念馆中央门。水工构造和陂基模型可操作，室内为导览展陈。'},
    {title:'临水小亭',position:[-9,1.925,15.8],description:'公园西边，从临河方向进四角凉亭。两侧可坐，中央留路。'},
    {title:'退水侧观察点',position:[23.34,1.65,7.23],description:'从陂岸沿栏杆往下游走，靠近短标尺就能调节堰前和堰后的河面。'},
    {title:'自流灌溉示意棚',position:[-21.52,1.65,21.13],description:'从临水小亭向园内走，绕树池到绿瓦棚，操作田间自流灌溉沙盘。'},
    {title:'低堰石面 · 过陂',position:[0,1.65,-14.85],description:'从陂头沿中央石面走到对岸，一侧看堰前平水，另一侧看水跌进石阶。'},
  ];
  const landmarkStations=[
    {id:'mulan-approach-crest',title:'陂岸 · 先认上游与低堰',position:[13.6,1.65,7.58],look:[.2,.35,-5.7],status:'verified'},
    {id:'mulan-quiet-water',title:'上游岸 · 回看细墩桥',position:[-11.28,1.65,6.65],look:[-64.6,2.04,-22.78],status:'verified'},
    {id:'mulan-cutwater-crossing',title:'陂身 · 条石道与圭头墩',position:[.08,1.65,-9.12],look:[1.46,-.44,-17.84],status:'estimated'},
    {id:'mulan-tail-stones',title:'下游岸 · 侧看连片护坦',position:[22.45,1.65,6.83],look:[8.13,-1.35,-15.86],status:'verified'},
  ];
  const exhibits=riverDisplays(THREE,k,low,colliders);
  for(const [x,z] of [[-21.2,7.55],[-12.6,7.55],[-4.7,7.55],[5.55,8.03],[13.7,9.66],[23.8,9.45],[28.45,10.82],[.51,far-2.7]]){
    // Low, shielded route markers at already-protected edges, no lamp in the water.
    add('stone',x,.16,z,.25,.34,.251,'#827c69');
    box(x,.495,z,.115,.368,.115,'#495146');
    box(x,.825,z,.19,.052,.207,'#4b5044');
    colliders.push({min:[x-.096,0,z-.096],max:[x+.096,.853,z+.096]});
  }
  exhibits.lamps([[-21.2,.73,7.55,-21.15,0,8.35],[-12.6,.73,7.55,-12.55,0,8.35],[-4.7,.73,7.55,-4.7,0,8.25],[5.55,.73,8.03,5.55,0,8.8],
    [13.7,.73,9.66,13.7,0,9.5],[23.8,.73,9.45,23.6,0,10.1],[28.45,.73,10.82,28.45,0,10.22],[.51,.73,far-2.7,.51,0,far-2.69]],true,.155);
  const newActivities=weirInteractions(THREE,k,low,colliders,far);
  for(const entry of [[[5.2,3.18,26.8],7.62,.73,.68,false],[[14.8,3.18,27.7],7.62,.73,.68,false],
    [[-9,3.88,15.8],4.9,.55,.49,true],[[-21.52,2.69,23.22],3.7,.73,.48,true]])
    newActivities.dimmers.push(roomFill(THREE,k,...entry));
  const scene=installWaterExhibits(parkActions(THREE,finish({
    footstepsAt:()=> 'stone',
    spawn:[12.4,1.65,6.06],look:[.2,-.45,-6.98],
    bounds:[-29.61,29.61,far-6.64,39.65],colliders,ground,seats,locations,landmarkStations,
    roomZones:[
      {id:'mulan-museum-hall',title:'木兰陂纪念馆',bounds:[1.22,18.78,22.26,31.72,-.09,1.29]},
      {id:'mulan-riverside-pavilion',title:'临水小亭',bounds:[-11.78,-6.22,13.55,18.05,.17,1.53]},
      {id:'mulan-irrigation-shed',title:'自流灌溉示意棚',bounds:[-23.19,-19.85,22.35,25.44,-.09,1.29]},
    ],
    publicDoors:[
      {id:'mulan-hall-front',title:'木兰陂纪念馆正门',outside:[10,20.04],inside:[10,23.11]},
      {id:'mulan-hall-west',title:'木兰陂纪念馆西侧门',outside:[.17,27],inside:[2.22,27]},
      {id:'mulan-hall-east',title:'木兰陂纪念馆东侧门',outside:[20.34,27],inside:[17.82,27]},
      {id:'mulan-rest-bank',title:'临水小亭向河敞口',outside:[-9,11.91],inside:[-9,14.67]},
      {id:'mulan-rest-garden',title:'临水小亭园侧敞口',outside:[-9,19.77],inside:[-9,17.59]},
      {id:'mulan-irrigation',title:'自流灌溉示意棚敞口',outside:[-21.52,21.04],inside:[-21.52,22.72]},
    ],
    photoPockets:{mulan:{x:19.83,z:13.12,yaw:Math.PI}},
    photoKeepClear:[[[0,6.51],[28.33,6.51],.6],[[10.1,10.26],[10.1,24.3],.6]],
    sky:0xe0edf3,fog:{color:0xc3d1d1,near:65,far:174},
    tour:[
      {position:[47,43,14],look:[-5,0,-32]},
      {position:[27,17,-32],look:[-2.5,-.87,-32]},
      {position:[11,4.7,-9],look:[2.3,-1.32,-14]},
      {position:[.12,2.6,-4.5],look:[0,1.7,-33]},
      {position:[-35,12,12],look:[-69,0,-12]},
      {position:[13.6,1.65,7.58],look:[.2,.35,-5.7]}
    ],
    hotspots:[tide.story,
      {position:[10,1.65,24.5],title:'馆内水工模型',text:'走到沙盘前，升起模型里的木板。看水从闸板与石墩之间穿过，沿石阶流向护坦。落下闸板，再看哪一边留住了水。'},
      {position:[10,1.65,30.5],title:'三次筑陂',text:'北宋时，钱四娘和林从世先后尝试筑陂。李宏与冯智日总结前人的经验，选择新的陂址，终于在 1083 年建成木兰陂。'},
      {position:[-9,1.925,15.8],title:'亭中望陂',text:'从临水小亭向河面看，闸墩把溪水分成一道道水流。沿岸走向陂头，再对比上下游水位。'},
      {position:[-22,1.65,29],title:'沿溪小园',text:'木兰溪畔的亲水公园把古陂和今天的休闲步道连在一起。沿园路绕过树池，回到河堤，或往纪念馆看筑陂故事。'},
      {position:[7.3,1.38,5.33],title:'一陂分咸淡',text:'木兰陂横跨木兰溪感潮河段。北宋元丰六年（1083）建成后，上游淡水可引去灌田，下游咸潮则被挡住。'},
      {position:[-1.6,1.42,.15],title:'石槽与木板',text:'沿着石面往前看，成排的堰闸共有 29 孔。石槽里装的是可以增减的木闸板，水多时撤板泄洪。'},
      {position:[1.62,1.22,-12.56],title:'顺水消能',text:'迎水的闸墩像船头一样分开来流。转向白浪一侧，逐级降低的石阶让下泄水流消耗能量，减轻对坝基的冲刷。'},
      {position:[-.2,1.37,far-2.5],title:'脚下的基础',text:'走到对岸，再回头看这道长陂。条石下还有碎石和松木桩，帮助分散坝体施加在软地基上的压力。'}
    ]
  }),k),exhibits);
  const spray=mulanSpray(THREE,scene.group,low,{near,span,n},stageOffset);
  const stage=mulanStage(THREE,upperWater,lowerWater,wakeSheet,
    t=>{spillTick(t);spray.tick(t);},scene.group.getObjectByName('Landscape · froth'));
  tide.bindStage(stage);
  scene.riverStage=stage;
  scene.interactions.push(tide.action);
  const old=scene.update;scene.update=(dt,t,...args)=>{
    stage.tick(dt,t);stageOffset.copy(stage.visual);old(dt,t,...args);tide.update(dt);
  };
  const site=mulanWetEdges(attachWaterRelief(THREE,installWaterExhibits(scene,newActivities),'mulan',low),stageOffset);
  const atNight=site.setNight;
  site.setNight=t=>{atNight?.(t);spray.night(t);};
  return site;
}

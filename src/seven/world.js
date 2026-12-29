import {createLighting} from '../lighting.js';
import {attachSiteRelief} from '../materials/site-relief.js';
import {buildSet} from './sets.js';

// Camera, subject and the hour on this visit. Time is local to this story.
// The user's free-walk clock, avatar, river level and route stay independent.
const views={
 1:[.22,1.83,22.65,0,3.4,15.91,101],
 2:[7.24,1.72,9.72,8.31,2.88,-6.44,140],
 3:[-7.87,1.65,1,-11.6,2.43,-12.1,160],
 4:[-.37,1.65,27.92,.46,2.42,22.26,206],
 5:[-1.42,1.72,4.27,.14,2.04,-.84,255],
 6:[1.79,1.74,3.53,-.32,1.36,-.52,273],
 7:[.32,1.52,3.25,0,1.28,-.64,295],
 8:[-1.25,1.83,3.35,.19,1.32,-.55,348],
 9:[0,1.52,4.46,0,1.89,-1.02,469],
 10:[.28,1.65,-24.12,0,4.63,-40.14,47],
 11:[-1.15,1.65,4.55,4.8,5.1,1.15,81],
 12:[-4.3,1.65,26.8,10.4,12.9,0,111],
 13:[1.25,23.9,57.15,0,6.1,-13.58,236],
 14:[0,2.54,8.8,0,7.76,-11.96,354],
 15:[0,1.65,24.1,0,5.91,-11.95,427],
 16:[-19,1.38,75.5,-10,-.62,92,401],
 17:[0,1.71,4.08,0,1.94,-2.95,114],
 18:[.97,1.72,3.84,-.47,1.75,-2.47,147],
 19:[-1.61,1.73,3.53,.14,1.97,-2.15,210],
 20:[7.24,1.72,9.72,8.31,2.88,-6.44,324],
 21:[-7.87,1.65,1,-11.6,2.43,-12.1,365],
 22:[.4,2.26,-19,0,3.79,-13.54,397],
 23:[0,1.76,4.4,0,1.97,-1.32,126],
 24:[-.9,1.68,3.72,.48,1.99,-1.42,143],
 25:[1.06,1.92,3.51,-.38,1.57,-1.34,191],
 26:[4,1.65,11.6,1.03,8.82,-20.5,248],
 27:[12,33,23,2,10,-22,301],
 28:[2.16,1.65,.96,1.15,10.24,-20.98,382],
 29:[4.32,3.71,-1.92,2.48,2.49,-17,38],
 30:[1.28,1.72,4,-.3,2.15,-.9,147],
 31:[-.84,1.96,3.6,.2,1.54,-.8,272],
 32:[1.5,1.83,3.57,-.1,1.5,-.63,346],
 33:[0,1.95,4.28,0,1.67,-.87,388],
 34:[0,1.8,-29.65,0,2.15,-33.64,405],
 35:[.63,2.36,-30.85,0,2.36,-33.5,419],
 36:[-.62,1.93,-29.76,0,2.22,-33.73,437],
 37:[.22,1.83,-29.18,0,2.13,-33.74,452],
 38:[0,1.65,35.06,0,5.6,16.1,74],
 39:[0,1.65,21.12,0,8.51,4,101],
 40:[0,4.95,-12.57,0,11.203,-26.747,132],
 41:[13.6,1.65,7.58,.2,.35,-5.7,212],
 42:[8.82,2.11,-5.62,.66,-1.17,-20.8,261],
 43:[10.71,2.51,1.39,-.2,-.58,-10.48,307],
 44:[3.68,1.76,5.75,-.61,1.87,-2.15,129],
 45:[-1.4,1.68,5.22,.25,2.43,-2.2,148]
};
// Optional views use the live scene without advancing the crossing.
const islandViews={
 summit:[[-36.117,22.459,-51.398,-38,24.202,-55.467,207],[-36.567,22.614,-52.111,-38,24.233,-55.42,207]],
 altar:[[-.738,6.03,-14.91,0,7.044,-19.19,219],[-.697,6.239,-15.64,0,7.084,-19.18,219]]
};
// Distances travelled as the player's actions advance.
const legs={10:[0,0,-2.6],13:[-.9,-12.9,-16],20:[.22,0,-5],26:[-.57,1.65,-4.6],41:[-3.48,0,-1.21]};
export function storyWorld({T,meta,renderer,disposeGroup,reduced,economy}){
 const camera=new T.PerspectiveCamera(55,1,.052,250),target=new T.Vector3();
 let scene,model,lighting,site,n,pose,feature,leg,x=0,end=0,seconds=0,stage,beat=0,
     width=0,height=0,side=0,bottom=0,layout=true,dirty=true,pausedFrame=false;
 function reset(){
  if(scene){
   lighting?.dispose();disposeGroup(scene);scene.clear();renderer.renderLists.dispose();
  }
  scene=model=stage=lighting=site=null;
 }
 function show(step){
  n=step.number;pose=views[n];feature=null;leg=legs[n];x=end=beat=0;layout=dirty=true;
  if(step.site!==site){
   reset();
   const info=meta.find(item=>item.id===step.site),low=economy();
   scene=new T.Scene();site=step.site;
   if(info){
    model=info.build(T,{low});scene.add(model.group);
    attachSiteRelief(T,model.group,site,low);
    lighting=createLighting(T,scene,model,{id:site,low,reduced});
   }else{
    model=buildSet(T,scene,site,low);scene.add(model.group);
   }
  }
  stage=n>=34&&n<=37?model.interactions.find(o=>o.workbench?.[1]==='stage')?.model:null;
  stage?.pose(1);stage?.perform(0);model.riverStage?.reset(true);
  model.setTime?.(pose[6]);model.setDoor?.(n===17?0:1);
 }
 function render(dt,stopped){
  if(!scene)return;
  const screen=renderer.domElement,w=screen.clientWidth||1,h=screen.clientHeight||1;
  const view=feature?feature[h/w>1.62?1:0]:pose;
  if(layout||width!==w||height!==h){
   width=w;height=h;layout=false;dirty=true;
   // Off-axis projection leaves the subject visible beside or above the card.
   camera.aspect=w/h;
   camera.fov=w>=h?53:Math.min(83,53+32*(h/w-1));
   camera.setViewOffset(w,h,-Math.round(Math.min(.31*w,side*.47)),Math.round(Math.min(.29*h,bottom*.43)),w,h);
   camera.updateProjectionMatrix();
  }
  if(stopped&&pausedFrame&&!dirty)return;
  dirty=false;pausedFrame=stopped;
  if(stopped)dt=0;
  seconds+=dt;
  x=reduced?end:x+(end-x)*(1-Math.exp(-dt*6.5));
  const drift=reduced?0:Math.sin(seconds*.58)*.034;
  camera.position.set(view[0]+drift,view[1],view[2]);
  if(leg&&!feature){
   camera.position.x+=leg[0]*x;camera.position.y+=leg[1]*x;camera.position.z+=leg[2]*x;
   if(!reduced)camera.position.y+=Math.sin(x*Math.PI*10)*(n===13?.19:.035);
  }
  target.set(view[3],view[4],view[5]);
  camera.lookAt(target);
  lighting?.update(camera,view[6]);
  model.update?.(dt,seconds,camera.position,'tour');
  if(stage){
   beat=Math.max(0,beat-dt*1.72);
   stage.perform(reduced?Math.round(beat):Math.sin(beat*Math.PI));
  }
  renderer.render(scene,camera);
 }
 return {show,render,reset,
  frameCard(w,h){side=w;bottom=h;layout=true},
  sight(key){
   feature=site==='mazu'&&islandViews[key]||null;
   dirty=true;
  },
  travel(t){end=t},
  close(t){model?.setDoor?.(t)},
  strike(){beat=1},
  channels(left,right){model?.riverStage?.preset(36-(left+right)*.31,(left+right)*.51-26)}
 };
}

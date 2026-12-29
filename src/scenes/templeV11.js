// Visual calibration. Private or unlicensed reference material stays out of the build.
export function templeLandmarkStations(scene,shrine,base){
 const station=(id,title,position,look,status)=>({id,title,position,look,status});
 return scene==='guanghua'?[
  station('gh-tower-court','院口完整看五道石檐',[-4.3,1.65,26.8],[10.4,12.9,0],'verified'),
  station('gh-tower-west-face','侧步看转角托檐和石龛',[-1.15,1.65,4.55],[4.80,5.1,1.15],'verified'),
  station('gh-main-hall-front','过石幢看红砖殿面',[.28,1.65,-24.12],[0,4.63,-40.14],'estimated'),
  station('gh-stone-workroom','从展室看手工石样',[-32.5,1.65,-.61],[-32.5,1.17,.53],'interpretive'),
 ]:[
  station('sl-entrance-divider','过石牌坊才到山门',[.35,1.65,30.86],[0,4.36,23.76],'verified'),
  station('sl-mountain-gate','阶前抬头看朱柱与歇山顶',[0,1.65,21.12],[0,base+5.21,4],'estimated'),
  station('sl-hall-stairs','越莲池望正殿',[0,base+1.65,-12.57],[0,shrine.H+5.2,shrine.entry+.9],'verified'),
  station('sl-culture-gallery','东侧展厅静姿图册',[31.58,base+1.65,-6.63],[31.58,base+1.16,-5.54],'interpretive'),
 ];
}

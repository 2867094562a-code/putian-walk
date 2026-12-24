import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
const before=process.argv.includes('before');
const file=read(new URL('../'+(before?'orig':'src')+'/transit.js',import.meta.url),'utf-8');
const segment=(start,end)=>file.slice(file.indexOf(start),file.indexOf(end,file.indexOf(start)));
const src=segment('function busWalkable(', 'export function mountTransit')+segment('function move(', 'function transferPort(');
const wenjia=JSON.parse(JSON.stringify(Function('return '+read(new URL('../src/ferry-sea.js',import.meta.url),'utf-8').match(/const wenjia=Object.freeze\((\{[^}]+\})\)/)[1])()));
const scale=8.5/10.704;
function motion({x=0,z=-13.736,boat=true,yaw=0}={}){
 const state={x,z,yaw},keys=new Set(),joy={x:0,y:0},aux={station:false,aboard:false};
 const move=new Function('player','keys','joy','phase','boat','vehicle','chair','wenjia','transferPort','boarding','departDock','boardingZ','exitZ',src+';return move;')(state,keys,joy,boat?'port-walk':'station',boat,{lengthScale:boat?1:scale},null,wenjia,()=>{aux.station=true},()=>{aux.aboard=true},{wenjia:!boat},4.1,-.65);
 return {state,keys,joy,aux,move};
}
const failures=[],stationFailures=[];
for(let ms=7;ms<=120;ms++)for(const touch of [false,true]){
 const a=motion();if(touch)a.joy.y=-1;else a.keys.add('KeyW');
 for(let n=0;n<Math.ceil(12000/ms)&&!a.aux.station;n++)a.move(ms/1000);
 if(!a.aux.station)failures.push({ms,touch,z:a.state.z});else if(!before)assert.equal(a.state.z,wenjia.endZ);
 const st=motion({boat:false,x:-wenjia.busX,z:(wenjia.endZ-wenjia.busZ)/scale});if(touch)st.joy.y=-1;else st.keys.add('KeyW');
 for(let n=0;n<Math.ceil(1000/ms);n++)st.move(ms/1000);
 if(st.state.z>7.8)stationFailures.push({ms,touch,z:st.state.z});
}
console.log(JSON.stringify({before,totalCases:228,crossingFailures:failures.length,at110ms:failures.find(x=>x.ms===110),stationFailures:stationFailures.length,at16ms:stationFailures.find(x=>x.ms===16)},null,2));
if(before){assert.equal(failures.find(x=>x.ms===110).z.toFixed(4),'-24.7316');assert(stationFailures.length>0)}else{
 assert.equal(failures.length+stationFailures.length,0);
 for(const x of [-2.125,-1.377,0,1.377,2.125]){
  const a=motion({x,z:-24.75});a.keys.add('KeyW');a.move(.11);assert.equal(a.aux.station,true);assert.equal(a.state.z,-24.8);
  const st=motion({boat:false,x:x-wenjia.busX,z:(wenjia.endZ-wenjia.busZ)/scale});st.keys.add(x<0?'KeyD':'KeyA');for(let n=0;n<80&&Math.abs(st.state.x+wenjia.busX)>.035;n++)st.move(1/60);
  assert(Math.abs(st.state.x+wenjia.busX)<.035);st.keys.clear();st.keys.add('KeyW');
  for(let n=0;n<110&&st.state.z>4.1;n++)st.move(1/60);assert(Math.abs(st.state.z-4.1)<.06);st.keys.clear();st.keys.add('KeyD');
  for(let n=0;n<180&&!st.aux.aboard;n++)st.move(1/60);assert(st.aux.aboard);
 }
 for(const x of [-1.76,1.76]){
  const a=motion({x,z:-23.9});a.keys.add('KeyW');for(let n=0;n<15;n++)a.move(.12);assert(a.state.z>-24.18);assert(!a.aux.station);
 }
 const back=motion({z:-24.79,yaw:Math.PI});back.keys.add('KeyW');back.move(.12);assert(back.state.z>-24.79);assert(!back.aux.station);
 const side=motion({x:2.36,z:-24.79});side.keys.add('KeyW');side.move(.12);assert(!side.aux.station);side.keys.clear();side.keys.add('KeyA');side.move(.12);assert(!side.aux.station);side.keys.clear();side.keys.add('KeyW');side.move(.12);assert(side.aux.station);
 console.log('PASS 5 waypoint paths to front door, sign posts blocked, reverse and lateral edges remain aboard pier until forward crossing.');
}

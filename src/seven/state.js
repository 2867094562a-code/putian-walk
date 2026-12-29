import {tasks,days,goods,colors,patterns,dreams,wishes} from './catalog.js';

export const saveKey='putian.new-year.1';
export const fresh=()=>({scores:[],lamp:0,reveal:18,dream:0,wish:0,pack:[]});
export const tickets=run=>days.filter(day=>day.end<=run.scores.length);
const integer=(n,limit,alt=0)=>Number.isInteger(n)&&n>=0&&n<limit?n:alt;
const validPack=v=>Array.isArray(v)&&v.length===6&&new Set(v).size===6&&v.every(key=>goods.some(g=>g.id===key));
export function restoreRun(obj){
 const run=fresh();
 if(!Array.isArray(obj?.scores))return run;
 // Preserve only the contiguous prefix, and never trust cached unlocks,
 // card names, SVG colours, counts or arbitrary strings from localStorage.
 for(const score of obj.scores.slice(0,tasks.length)){
  if(integer(score,3,-1)<0)break;
  if(run.scores.length===43&&!validPack(obj.pack))break;
  run.scores.push(score);
 }
 const n=run.scores.length;
 if(n>=3)run.lamp=integer(obj.lamp,colors.length*patterns.length);
 if(n>=5)run.reveal=integer(obj.reveal,41,18);
 if(n>=29)run.dream=integer(obj.dream,dreams.length);
 if(n>=33)run.wish=integer(obj.wish,wishes.length);
 if(n>=44)run.pack=obj.pack.slice();
 return run;
}
export function advance(run,number,grade,selection={}){
 if(number!==run.scores.length+1||number>tasks.length)return null;
 const next=restoreRun({...run,...selection,scores:[...run.scores,grade]});
 return next.scores.length===number?next:null;
}
export function journal(){
 let db={run:fresh(),album:null},durable=true;
 try{
  const raw=localStorage.getItem(saveKey),data=raw&&JSON.parse(raw);
  if(data?.v===1){
   db.run=restoreRun(data.run);
   const copy=restoreRun(data.album);
   db.album=copy.scores.length===tasks.length?copy:db.run.scores.length===tasks.length?db.run:null;
  }
 }catch{durable=false}
 function save(){
  try{localStorage.setItem(saveKey,JSON.stringify({...db,v:1}));durable=true}catch{durable=false}
 }
 save();
 return {
  get run(){return db.run},get album(){return db.album},
  get durable(){return durable},
  replay(){if(db.run.scores.length===tasks.length){db.run=fresh();save()}},
  complete(number,grade,selection){
   if(number===db.run.scores.length&&number>=1&&number<tasks.length){
    // A retry can improve a score and change the player's choice.
    // Revalidate the selection before using it in a later task.
    const scores=db.run.scores.slice();
    if(integer(grade,3,-1)<0)return false;
    scores[number-1]=Math.max(scores[number-1],grade);
    const revised=restoreRun({...db.run,...selection,scores});
    if(revised.scores.length!==number)return false;
    db.run=revised;save();return true;
   }
   const next=advance(db.run,number,grade,selection);
   if(!next)return false;
   db.run=next;
   if(number===tasks.length)db.album=next;
   save();return true;
  }
 };
}

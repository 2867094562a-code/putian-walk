import assert from 'node:assert/strict';
import {tasks,days,locations,goods,colors,patterns,lantern} from '../src/seven/catalog.js';
import {activities} from '../src/seven/tasks.js';
import {art} from '../src/seven/art.js';
import {advance,fresh,journal,restoreRun,saveKey,tickets} from '../src/seven/state.js';

const stops=[9,16,22,29,37,43,45];
const ids=goods.map(g=>g.id);
assert.equal(tasks.length,45);
assert.equal(activities.length,45);
assert.deepEqual(days.map(d=>d.end),stops);
assert.deepEqual(days.map(d=>d.start),[1,10,17,23,30,38,44]);
assert.equal(locations.length,13);
for(const site of ['mazu','xinghua','guanghua','jiulihu','shaolin','mulan']){
 assert.ok(tasks.some(t=>t.site===site),site);
}
for(const [i,item] of tasks.entries()){
 assert.equal(item.number,i+1);
 assert.equal(item.day.index,stops.findIndex(n=>i<n));
 assert.equal(typeof activities[i],'function');
 assert.ok(item.intro&&item.outro&&item.reward&&item.place);
 assert.match(art(item.icon),/<(circle|ellipse|path|rect|g)\b/,item.title+' has no reward illustration');
}
assert.equal(new Set(ids).size,10);
for(const id of ids)assert.ok(tasks.slice(0,43).some(t=>t.icon===id),id+' not collected');
const codes=Array.from({length:colors.length*patterns.length},(_,i)=>i);
assert.equal(new Set(codes.map(i=>art('lantern',i))).size,28);
assert.equal(new Set(codes.map(i=>lantern(i).name)).size,28);
assert.equal(advance(fresh(),2,2),null);
assert.equal(advance(fresh(),1,3),null);
assert.equal(advance(fresh(),1,-1),null);
assert.equal(advance(fresh(),1,1.5),null);
assert.deepEqual(restoreRun({scores:[1,2,null,0],lamp:8,pack:ids.slice(0,6)}),{...fresh(),scores:[1,2]});
assert.equal(restoreRun({scores:[2,2,2],lamp:'<img onerror=bad>'}).lamp,0);
assert.equal(restoreRun({scores:[2,2,2,2,2],reveal:Infinity}).reveal,18);
const packed=ids.slice(2,8);
const corrupt={scores:Array(52).fill(2),pack:['xyz',...ids.slice(0,5)],lamp:-1,dream:4,reveal:-5,wish:'1'};
assert.equal(restoreRun(corrupt).scores.length,43);
assert.equal(restoreRun({...corrupt,pack:Array(6).fill('cake')}).scores.length,43);
const restored=restoreRun({...corrupt,pack:packed});
assert.equal(restored.scores.length,45);
assert.equal(restored.wish,0);assert.equal(restored.dream,0);
let raw='{broken';
globalThis.localStorage={
 getItem(key){assert.equal(key,saveKey);return raw},
 setItem(key,value){assert.equal(key,saveKey);raw=value}
};
let book=journal();
assert.deepEqual(book.run,fresh());assert.equal(book.album,null);
const select={3:{lamp:27},5:{reveal:14},29:{dream:2},33:{wish:2},44:{pack:packed}};
for(let n=1;n<=45;n++){
 if(n===44)assert.equal(book.complete(44,2,{pack:ids}),false);
 assert.ok(book.complete(n,n%3,select[n]));
 assert.equal(book.run.scores.length,n);
 assert.equal(tickets(book.run).length,stops.filter(k=>k<=n).length);
 if(n===5){
  assert.ok(book.complete(n,0,{reveal:16}));
  assert.equal(book.run.reveal,16);assert.equal(book.run.scores[4],2);
 }
 if(n<45){
  book.replay();
  assert.equal(book.run.scores.length,n);
  assert.equal(book.album,null);
 }
 const opened=journal();assert.deepEqual(opened.run,book.run);book=opened;
}
assert.equal(book.complete(46,2),false);
assert.deepEqual(book.album,book.run);
assert.deepEqual(book.run.pack,packed);
assert.deepEqual([book.album.lamp,book.album.reveal,book.album.dream,book.album.wish],[27,16,2,2]);
const souvenir=book.album;
book.replay();book=journal();assert.deepEqual(book.run,fresh());assert.deepEqual(book.album,souvenir);
book.complete(1,2);assert.equal(journal().album.scores.length,45);
raw=JSON.stringify({v:2,run:restored,album:restored});assert.deepEqual(journal().run,fresh());
globalThis.localStorage={getItem(){throw new Error('disabled')},setItem(){throw new Error('quota')}};
const temporary=journal();
assert.equal(temporary.durable,false);
for(let n=1;n<=45;n++)assert.ok(temporary.complete(n,2,select[n]));
assert.deepEqual(temporary.album.pack,packed);
assert.equal(temporary.durable,false);
delete globalThis.localStorage;
console.log('七日莆田 · 45 tasks, 7 tickets, 28 lanterns, 10 gifts, reload/retry/replay, invalid or unavailable storage OK');

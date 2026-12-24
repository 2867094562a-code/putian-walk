import {createRideParty,rideSeatCount} from '../src/transit-party.js';
import {linkedJourneys as routes} from '../src/journey-routes.js';
import assert from 'node:assert/strict';
const before=process.argv.includes('before');
const cases=[];const report=(id,conditions)=>{console.log(id,conditions);cases.push(id)};
const trip=(n,leg=0)=>({route:routes[n].id,leg});
function room(){
 const ids=Array.from({length:8},(_,i)=>'p'+i),q=[],drop=new Set();let now=1000,skipAck=-1;
 const a=ids.map((self,i)=>createRideParty({
   roomInfo:()=>({self,host:'p0',ids,links:ids.filter(id=>id!==self&&!drop.has(id))}),
   send(to,msg){if(drop.has(self)||drop.has(to))return false; if(i===skipAck&&msg[1]==='ack')return true;q.push([ids.indexOf(to),self,structuredClone(msg)]);return true},clock:()=>now}));
 function flush(){let count=0;while(q.length){assert(++count<2000);const [i,self,msg]=q.shift();a[i].handle(self,msg);}}
 const cmd=(i,op,arg=null,route)=>{let rid=a[i].command(op,arg,route);assert(rid>0,i+' '+op);flush();return rid};
 const state=i=>a[i].snapshot().local,seat=i=>state(i).members.find(m=>m.id==='p'+i).seat;
 const board=(arr,r)=>{for(const i of arr)cmd(i,'board',null,r)};
 const clock=t=>{now=t;a[0].tick();flush();};
 return {a,cmd,state,seat,board,clock,drop,tick:()=>clock(now),muteAck:i=>{skipAck=i}};
}
for(let n=0;n<5;n++){
 const r=room(),trip0=trip(n);r.board([0,1],trip0);r.cmd(0,'sit',0);r.cmd(1,'sit',1);
 r.cmd(0,'depart');let v=r.state(0);assert.equal(v.phase,'running');assert.equal(v.startAt,1500);
 r.clock(v.startAt-1);r.cmd(1,'stand');const atLead=r.seat(1);
 if(before)assert.equal(atLead,null);else assert.equal(atLead,1);
 r.clock(v.startAt+1);r.cmd(1,'stand');assert.equal(r.seat(1),null);
 report('depart-lock-'+trip0.route,{standingAtLead:atLead===null,canStandUnderway:r.seat(1)===null});
}
for(const n of [0,1,2,3,4]){
 const r=room(),rid=trip(n);r.board([0,1,2,3,4,5,6,7],rid);
 const max=rideSeatCount(routes[n].steps.filter(x=>x.kind!=='walk')[0]);
 assert.equal(max,[28,15,11,15,15][n]);r.cmd(0,'sit',max);assert.equal(r.seat(0),null);
 r.cmd(0,'sit',max-1);r.cmd(1,'sit',max-1);assert.equal(r.seat(1),null);
 for(let i=1;i<=7;i++)r.cmd(i,'sit',i);
 r.cmd(2,'stand');r.cmd(3,'depart');assert.equal(r.state(3).phase,'boarding');r.cmd(2,'sit',2);
 r.drop.add('p2');r.tick();r.cmd(1,'depart');assert.equal(r.state(1).phase,'boarding');r.drop.delete('p2');r.tick();
 r.muteAck(5);r.cmd(7,'depart');assert.equal(r.state(4).phase,'prepare');r.cmd(2,'stand');assert.equal(r.seat(2),2);
 r.clock(6200);assert.equal(r.state(1).phase,'boarding');r.muteAck(-1);r.cmd(7,'depart');
 assert(r.a.every(a=>a.snapshot().local.phase==='running'));r.clock(7400);r.cmd(2,'skip');assert(r.a.every(a=>a.snapshot().local.phase==='skipped'));
 if(n===0){const parent=r.state(0).key;for(const i of [0,1,2])r.cmd(i,'board',parent,trip(0,1));assert.equal(r.state(0).members.length,3);assert.equal(r.state(4).members.length,5);assert.equal(r.state(4).leg,0);r.cmd(0,'sit',0);r.cmd(1,'sit',14);r.cmd(2,'sit',12);r.cmd(0,'depart');assert.equal(r.state(1).phase,'running');assert.equal(r.state(7).phase,'skipped')}
 report('8same-'+rid.route,{max,duplicateSeat:'rejected',standing:'blocked',offline:'blocked',missingAck:'reset',depart:'all',skip:'all'});
}
for(let host=0;host<8;host++){
 const r=room(),ids=Array.from({length:8},(_,i)=>(host+i)%8);const teams=[ids.slice(0,3),ids.slice(3,5),ids.slice(5,7)],shore=ids[7];
 for(const [j,g] of teams.entries()){r.board(g,trip(j+1));for(const [i,p] of g.entries()){r.cmd(p,'sit',i);assert.equal(r.seat(p),i)}}
 const [a,b,c]=teams.map(t=>t[0]);assert.equal(r.state(shore),null);
 r.cmd(c,'stand');r.cmd(c,'depart');assert.equal(r.state(c).phase,'boarding');r.cmd(b,'depart');assert.equal(r.state(b).phase,'running');
 r.cmd(a,'depart');assert.equal(r.state(a).phase,'running');r.clock(2200);r.cmd(a,'skip');assert.equal(r.state(a).phase,'skipped');assert.equal(r.state(b).phase,'running');assert.equal(r.state(c).phase,'boarding');assert.equal(r.state(shore),null);
 report('3+2+2+1-offset-'+host,{groupPhases:r.a[0].snapshot().groups.map(g=>g.phase),shore});
}
const r=room();r.board([2,4],trip(1));r.cmd(2,'sit',1);r.cmd(4,'sit',3);r.cmd(2,'depart');r.board([6,7],trip(1));r.cmd(6,'sit',1);r.cmd(7,'sit',3);assert.notEqual(r.state(2).key,r.state(7).key);assert.equal(r.state(2).phase,'running');assert.equal(r.state(7).phase,'boarding');report('same-route-later-vehicle','separate');
console.log('Completed',cases.length,before?'before (bug reproduced)':'after');

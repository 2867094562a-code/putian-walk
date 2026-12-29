// Measure reachability on the same terrain and solids used by visitors.
// Scan from the real spawn and test each opportunity from a reachable
// standing point in display range, with line of sight to its target.
import {build} from 'esbuild';
import {standPoint,targetAvailable} from '../src/walk-interactions.js';
import assert from 'node:assert/strict';
const bundle=await build({entryPoints:['test/v31-world.js'],bundle:true,platform:'node',format:'esm',
  write:false,loader:{'.webp':'dataurl','.jpg':'dataurl','.png':'dataurl','.svg':'dataurl'}});
const {census,auditCanvas,scenes}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'));
auditCanvas();
// [number of interactions, pairs of entry/exit points] from the visit map.
const expected={mazu:[29,7],xinghua:[36,22],guanghua:[20,7],jiulihu:[11,3],mulan:[18,6],shaolin:[16,10]};
assert.deepEqual(Object.keys(scenes).sort(),Object.keys(expected).sort());
const failures=[];
for(const low of [false,true])for(const id of Object.keys(scenes)){
  if(process.argv.length>2&&!process.argv.includes(id))continue;
  const {a}=census(id,low),[x0,x1,z0,z1]=a.bounds;
  const step=.265,rows=Math.ceil((z1-z0)/step)+3,cols=Math.ceil((x1-x0)/step)+3;
  const idx=(x,z)=>(1+Math.round((z-z0)/step))*cols+1+Math.round((x-x0)/step);
  const at=n=>[x0+(n%cols-1)*step,z0+(Math.floor(n/cols)-1)*step];
  const cache=new Array(rows*cols),seen=new Uint8Array(rows*cols);
  function here(n){
    if(cache[n]===undefined)cache[n]=standPoint(a,at(n));
    return cache[n];
  }
  const start=idx(a.spawn[0],a.spawn[2]);
  assert(here(start),id+' spawn obstructed');
  const queue=[start];seen[start]=1;
  for(let k=0;k<queue.length;k++){
    const n=queue[k],p=here(n);
    for(const m of [n-1,n+1,n-cols,n+cols]){
      if(seen[m])continue;
      const q=here(m);
      if(!q||Math.abs(p[1]-q[1])>.5)continue;
      seen[m]=1;queue.push(m);
    }
  }
  const passes=[],failed=[];
  function inRange(x,z,r,ok){
    const origin=idx(x,z),extent=Math.ceil(r/step)+1;
    for(let i=0;i<=extent;i++)for(let j=-i;j<=i;j++){
      for(const offset of [j-i*cols,j+i*cols,i+j*cols,-i+j*cols]){
        const n=origin+offset;
        if(!seen[n])continue;
        const p=here(n);
        if(Math.hypot(p[0]-x,p[2]-z)<=r&&ok([p[0],p[1]+(a.eye||1.65),p[2]]))return true;
      }
    }
    return false;
  }
  for(const d of a.publicDoors??[]){
    const {outside,inside}=d;
    if(!outside||!inside)continue;
    const crossing=[outside,inside].every(q=>inRange(q[0],q[1],.56,()=>true));
    if(!crossing)failed.push(d.id);
    if(id==='shaolin'||id==='guanghua'){
      for(let j=0;j<=23;j++){
        const p=outside.map((v,i)=>v+(inside[i]-v)*j/23);
        if(!standPoint(a,p)){failed.push('threshold '+d.id);break;}
      }
    }
  }
  for(const item of a.interactions){
    const [x,y,z]=item.position;
    const ok=inRange(x,z,item.radius??4,p=>Math.abs(y-p[1])<=1.85&&targetAvailable(a,item,p,0,{aim:false}));
    (ok?passes:failed).push(item.title??item.kind);
  }
  if(id==='xinghua'){
    // Walk through all six clear openings at the two stone gates, then
    // check each stone sole is a solid stop at the same height.
    for(const z of [16.49,-13.27]){
      for(const x of [-2.676,0,2.676])for(let j=-12;j<=12;j++){
        assert(standPoint(a,[x,z+j*.1]),'county gate blocked '+[x,z,j]);
      }
      for(const x of [-3.42,-1.904,1.904,3.42])assert(!standPoint(a,[x,z]),'pass-through pillar');
    }
  }
  if(id==='shaolin'){
    for(let x of [-.64,0,.64])for(let i=0;i<=310;i++)assert(standPoint(a,[x,36.69-i*.2]),'temple axis blocked at '+[x,36.69-i*.2]);
  }
  if(id==='guanghua'){
    for(const s of [-1,1])for(const a0 of [true,false]){
      const h=[];
      for(let i=0;i<22;i++){
        const r=8.791-i*.051;
        h.push(a.ground(10.4+(a0?0:r*s),a0?s*r:0));
      }
      assert.deepEqual([...new Set(h)],[0,-.15,-.30,-.45]);
    }
  }
  const result={id,low,walkableSamples:queue.length,doorPairs:a.publicDoors?.length??0,interactions:passes.length,failed};
  console.log(JSON.stringify(result));
  if(failed.length)failures.push(result);
  else assert.deepEqual([passes.length,result.doorPairs],expected[id],id+' visit coverage');
  a.group.clear();
}
assert.deepEqual(failures,[]);

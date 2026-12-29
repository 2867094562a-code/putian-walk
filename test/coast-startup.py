"""Measure phase boundaries on disk with the page's own progress indicator.
Run a single browser at a time. Times include the initial camera transition.
"""
import os
os.environ['PT_COAST']='1'
from v31_common import *
import argparse
args=argparse.ArgumentParser()
args.add_argument('name')
args.add_argument('--previous',action='store_true')
args.add_argument('--phone',action='store_true')
args.add_argument('--trace',action='store_true')
args.add_argument('--file',type=Path)
args.add_argument('--trips',type=int,default=2)
args.add_argument('--sites',nargs='+',choices=SCENES,default=['mazu','xinghua'])
options=args.parse_args()
dest=OUT/'timing'/options.name
dest.mkdir(exist_ok=True,parents=True)
source=options.file or (ROOT/'dist'/('next' if options.previous else 'coast')/'index.html')
phone=options.phone
with sync_playwright() as pw:
 b=launch(pw)
 p=page(b,390 if phone else 1280,844 if phone else 800,phone,'economy' if phone else 'fine')
 p.add_init_script(r"""(()=>{
  const stats=window.measurements={marks:[],programs:[],sources:{},ops:[]},shaders=new WeakMap(),pairs=new WeakMap();
  const mark=what=>{stats.marks.push([what,Math.round(performance.now())])};
  const proto=WebGL2RenderingContext.prototype;
  for(const key of ['shaderSource','attachShader','linkProgram','getProgramParameter','getShaderParameter','texImage2D','texSubImage2D','bufferData','getUniformLocation','useProgram']){
    const f=proto[key];proto[key]=function(...args){
     const now=performance.now(),item=args[0],res=f.apply(this,args);
     const t=performance.now()-now;
     if(t>8)stats.ops.push([key,Math.round(now),Math.round(t)]);
     if(key==='shaderSource')shaders.set(item,args[1]);
     if(key==='attachShader'){
      if(!pairs.has(item))pairs.set(item,[]);
      pairs.get(item).push(shaders.get(args[1])||'');
     }
     if(key==='linkProgram'){
       const text=(pairs.get(item)||[]).join('\n'),configs=text.match(/^#define (?:SHADER_TYPE|USE_)[^\n]*/gm)?.map(x=>x.slice(8))||[];
       const label=configs.join(' ');
       stats.sources[label]=1+(stats.sources[label]||0);
       stats.programs.push([Math.round(now),text.length,label]);
     }
     return res;
    }
  }
  document.addEventListener('DOMContentLoaded',()=>{
   const progress=document.querySelector('#loading progress');
   new MutationObserver(()=>mark('stage'+progress.value)).observe(progress,{attributes:true,attributeFilter:['value']});
   new MutationObserver(()=>mark(document.body.dataset.phase)).observe(document.body,{attributes:true,attributeFilter:['data-phase']});
  });
 })();""")
 p.goto(source.resolve().as_uri());phase(p,'province');routes(p,phone)
 cdp=p.context.new_cdp_session(p)
 result=[]
 try:
  for loop in range(options.trips):
   for sid in options.sites:
    p.wait_for_timeout(315)
    p.evaluate('()=>{const s=measurements;s.marks=[];s.programs=[];s.sources={};s.ops=[]}')
    trace=options.trace and loop==0
    if trace:cdp.send("Profiler.enable");cdp.send("Profiler.start")
    visit(p,sid,phone)
    p.wait_for_timeout(250)
    if trace:
     profile=cdp.send('Profiler.stop')['profile'];cdp.send("Profiler.disable")
     save(dest/(sid+'.cpuprofile'),profile)
    check(p)
    r=p.evaluate('measurements');marks=dict(r['marks'])
    times=[marks[k] for k in ['loading','stage2','stage3','transition','walk']]
    phases=[b-a for a,b in zip(times,times[1:])]
    print(sid,loop,'total',times[-1]-times[0],'build/lighting/compile/render',phases,'shaders',len(r['programs']),'ops',r['ops'][:3],flush=True)
    result.append(dict(scene=sid,cycle=loop,data=r,ms=phases))
    save(dest/'stages.json',result)
    back(p,phone)
 finally:b.close()

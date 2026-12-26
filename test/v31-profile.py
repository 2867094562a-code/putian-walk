"""Measure actual offline launches, steady RAF intervals, and retained WebGL objects on return."""
from v31_common import *
old='old' in sys.argv
phone='phone' in sys.argv
repeat=3 if 'repeat' in sys.argv else 1
result={'viewport':[390,844] if phone else [1280,800],'rows':[]}
out=OUT/('before' if old else 'after')/('phone' if phone else 'desktop')
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    b=launch(pw)
    p=page(b,*result['viewport'],phone,'economy' if phone else 'fine')
    track_gpu(p)
    t=time.perf_counter()
    load(p,old=old)
    result['loadMs']=round((time.perf_counter()-t)*1000)
    result['gpu']=p.evaluate("""()=>{let gl=document.querySelector('#stage canvas').getContext('webgl2');let ext=gl.getExtension('WEBGL_debug_renderer_info');return ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)}""")
    result['settings']=p.evaluate('__putianRenderQA()')
    def picture(id):
        if repeat==1:p.screenshot(path=str(out/(id+'.jpg')),quality=93)
    p.wait_for_timeout(320)
    picture('cover')
    routes(p,phone)
    p.wait_for_timeout(370)
    picture('routes')
    for i in range(repeat):
        for sid in SCENES:
            t=time.perf_counter()
            visit(p,sid,phone)
            ms=round((time.perf_counter()-t)*1000)
            p.wait_for_timeout(570)
            picture(sid)
            record=p.evaluate("""n=>new Promise(resolve=>{
              let a=[],prev=null;
              function tick(now){
                if(prev!=null)a.push(now-prev);
                prev=now;
                if(a.length<n){requestAnimationFrame(tick);return;}
                const {drawCalls,triangles,geometry,pos,lighting}=__putianQA();
                a.sort((a,b)=>a-b);
                resolve({drawCalls,triangles,geometry,pos,ms50:+a[Math.floor(n*.50)].toFixed(2),ms95:+a[Math.floor(n*.95)].toFixed(2),lighting,sceneGl:retained()});
              }
              requestAnimationFrame(tick)
            })""",90 if repeat==1 else 10)
            back(p,phone)
            p.wait_for_timeout(280)
            record.update(scene=sid,enterMs=ms,cycle=i,retained=p.evaluate('retained()'))
            print(sid,ms,record['ms50'],record['ms95'],record['retained'],flush=True)
            result['rows'].append(record)
            save(out/('cycles.json' if repeat>1 else 'render.json'),result)
            check(p)
    b.close()
if repeat>1:
    steady=result['rows'][len(SCENES)-1]['retained']
    for row in result['rows'][len(SCENES):]:
        assert row['retained']==steady,(row['cycle'],row['scene'],row['retained'],steady)

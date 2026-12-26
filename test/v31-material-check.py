"""Inspect actual webgl height/offset fields in six scenes and both tiers."""
import base64,io,json,os,sys
from pathlib import Path
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
out=root/'quality/materials'
out.mkdir(parents=True,exist_ok=True)
base='base' in sys.argv
url=(root/'quality/base303/index.html' if base else out/'index.html').as_uri()
scenes=['mazu','xinghua','guanghua','jiulihu','mulan','shaolin']
chosen=[s for s in scenes if s in sys.argv] or scenes
poses={
 'mazu':([-.8,1.65,14.9],[-.6,.15,10.6]),
 'xinghua':([-8.1,1.61,.36],[-11.32,2.51,-6.99]),
 'guanghua':([-1.15,1.65,4.55],[7,5,2]),
 'jiulihu':([4,1.65,11.3],[4,.1,7.2]),
 'mulan':([0,1.65,-12],[1.48,.3,-8]),
 'shaolin':([.3,1.65,20.12],[-2,2.5,11]),
}
near={
 'mazu':{'carving':([.5,4.65,-6.05],[1.71,5.6,-7.17]), 'lacquer':([.81,4.65,-6.44],[1.86,5.6,-7.76])},
 'xinghua':{'gate':([3.04,1.65,33.6],[1.84,2.2,30.88]),'inner':([-.5,1.65,28.3],[-1.85,2,26])},
 'guanghua':{'granite':([-.35,1.65,31.25],[.95,2.4,30.35])},
 'shaolin':{'plinth':([27.54,4.95,-13.26],[27.54,4.345,-14.45])},
 'mulan':{'shoulder':([.35,1.65,-71],[1.,-.2,-71.7])},
 'jiulihu':{'falls':([-.1,2.5,1.4],[-3,4,-8.6])},
}
def take(pg,pose,tag,debug=0,enabled=True):
    encoded=pg.evaluate("""([pose,debug,enabled])=>{
     window.__ptReliefQA?.(debug,enabled);
     const data=window.__putianAnchorProof({...pose,second:111});
     return debug>=6?document.querySelector('#stage canvas').toDataURL('image/png'):data;
    }""",[pose,debug,enabled])
    data=base64.b64decode(encoded.split(',')[1])
    if debug>=6:return np.asarray(Image.open(io.BytesIO(data)))
    (out/(tag+'.jpg')).write_bytes(data)
def open_scene(pg,scene):
    pg.goto(url)
    pg.wait_for_function('window.__putianQA?.().mode==="province"',timeout=60000)
    pg.click('#enter')
    pg.click(f'.route[data-scene="{scene}"]')
    pg.wait_for_function('window.__putianQA().mode==="walk"',timeout=75000)
    pg.wait_for_timeout(280)
errors=[];results={}
def error(v):
    if len(errors)<3:print(str(v),flush=True)
    errors.append(str(v))
def ready(pg,low):
    pg.wait_for_function("""(low)=>window.__putianQA?.().low===low&&window.__ptReliefQA?.().low===low
            &&Object.values(window.__ptReliefQA().entries).every(v=>v.status!=='waiting')""",arg=low,timeout=25000)
    data=pg.evaluate('window.__ptReliefQA()')
    assert all(v['status']=='ready' for v in data['entries'].values()),data
    m=data['monitor']
    assert m['failed']==0 and m['created']-m['disposed']==len(data['entries']),data
    assert bool(data['entries'])!=low,data
    return data
def interior(img,entries):
    # Resolve and edge antialiasing can mix a mesh's marker into adjacent
    # vegetation. Require a 3 x 3 patch of the same raw material marker.
    exact=(img[:,:,0]==12)&np.isin(img[:,:,2],[v['marker'] for v in entries.values()])
    inside=exact.copy()
    for dx,dy in [(1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,1),(1,-1),(-1,-1)]:
        inside&=np.roll(exact,(dy,dx),(0,1))&(img[:,:,2]==np.roll(img[:,:,2],(dy,dx),(0,1)))
    return img[inside]
def pixels(pg,pose,entries):
    def render(mode,on=True):
        img=take(pg,pose,'',mode,on)
        return interior(img,entries)
    heights=render(6)
    shifts=render(7)
    normals=render(8)
    result={}
    for k,meta in entries.items():
        h=heights[heights[:,2]==meta['marker'],1]
        off=shifts[shifts[:,2]==meta['marker'],1]
        check=normals[normals[:,2]==meta['marker'],1]
        if len(h)>=32 and len(check)>=32 and np.std(h)>1.:
            result[k]=dict(px=len(h),orientation=round(float(check.mean()/127.5-1.),3),std=round(float(h.std()),2),shift=int(np.count_nonzero(off>4)),
                           p95=round(float(np.percentile(off,95)/(.15*255)),2) if len(off) else 0.)
    return result
def cycle(pg,scene):
    states=[]
    for profile in ['economy','fine']*2:
        pg.evaluate("""mode=>{
            document.querySelector('#routeGuide').click();
            document.querySelector('#guideBack').click();
            document.querySelector('#renderProfile').value=mode;
            document.querySelector('#guide .close').click();
        }""",profile)
        data=ready(pg,profile=='economy')
        states.append(data['monitor'])
    pg.evaluate("document.querySelector('#backMap').click()")
    pg.wait_for_function("window.__putianQA().mode==='routes'",timeout=32000)
    m=pg.evaluate('window.__ptReliefQA().monitor')
    assert m['created']==m['disposed'],m
    states.append(m)
    return states
def inspect(pg,scene,low):
    mode='base' if base else 'economy' if low else 'fine'
    key=f'{scene}-{mode}'
    pose=dict(zip(['position','look'],poses[scene]))
    state=pg.evaluate('window.__putianQA()')
    print(key,state['geometry'],state['drawCalls'],state['triangles'],flush=True)
    assert state['low']==low
    landmarks=pg.evaluate('window.__putianLandmarkProof()')
    if not base:
        qa=ready(pg,low)
        assert qa['site']==scene
        if low:assert qa['monitor']['created']==0,qa
    outdata=results[key]={'geometry':state['geometry'],'drawCalls':state['drawCalls'],'triangles':state['triangles']}
    take(pg,pose,key+'-lit')
    for i,p in enumerate(landmarks):take(pg,p,key+f'-anchor{i}')
    if not base:
        outdata.update(dict(maps=qa['entries'],originals=pg.evaluate('window.__putianSurfacesQA()')))
        assert outdata['originals'],outdata
    if not base and not low:
        sample=outdata['samples']={}
        for i,p in enumerate(landmarks):
            sample['anchor'+str(i)]=dict(name=p.get('title',p.get('id',str(i))),pose=p,visible=pixels(pg,p,qa['entries']))
        for name,pair in near[scene].items():
            pos=dict(zip(('position','look'),pair))
            take(pg,pos,key+'-'+name)
            sample[name]=dict(pose=pos,visible=pixels(pg,pos,qa['entries']))
        for i,name in enumerate(('height','normal','rough','shift'),1):take(pg,pose,key+'-'+name,i)
        take(pg,pose,key+'-flat',0,False)
        off=take(pg,pose,'',7,False)
        unexpected=np.count_nonzero(interior(off,qa['entries'])[:,1]>0)
        assert unexpected<12,(scene,unexpected)
        sample['lit']=dict(pose=pose,visible=pixels(pg,pose,qa['entries']))
        observed={s for p in sample.values() for s in p['visible']}
        assert observed==set(qa['entries']),(scene,observed,set(qa['entries'])-observed)
        assert len(landmarks)==4
        for name,p in sample.items():
            assert sum(r['px'] for r in p['visible'].values())>250,(scene,name)
            # Distant landmarks may correctly have no measurable displacement.
            # Demand actual displaced samples at each close diagnostic position.
            if not name.startswith('anchor'):
                assert sum(r['shift'] for r in p['visible'].values())>100,(scene,name)
        print('  Visible',sorted(observed),'missing',sorted(set(qa['entries'])-observed))
        for name,row in sample.items():
            print(' ',name,' '.join(f"{k} {v['px']}/{v['shift']}" for k,v in row['visible'].items()))
        if 'cycles' in sys.argv:outdata['lifecycle']=cycle(pg,scene)
    assert not errors,errors[:1]
    (out/(key+'.json')).write_text(json.dumps(outdata,indent=2,ensure_ascii=False),encoding='utf8')
def transit(pg):
    # One renderer serves the street, the bus, the preview and the next walk.
    # Hold KHR completion for a deterministic cancel while the driver is busy.
    open_scene(pg,'xinghua')
    src=ready(pg,False)
    existing=len(src['entries'])
    def wait(condition):
        try:
            pg.wait_for_function(condition,timeout=40000)
        except Exception:
            print("Transit check failed",condition,pg.evaluate("""()=>{
              const u=window.__putianQA(),v=window.__putianTransitProof(),d=window.__ptReliefQA();
              return [u.mode,u.sceneId,u.interaction,v.phase,v.seated,v.worldStage,v.progress,d.site,d.monitor];
            }"""),flush=True)
            pg.screenshot(path=out/'transit-interrupted.png')
            raise
    def live():
        m=pg.evaluate("window.__ptReliefQA().monitor")
        assert not m['failed']
        return m,m['created']-m['disposed']
    checks=[]
    pending=pg.evaluate("""()=>{
        const gl=document.querySelector('#stage canvas').getContext('webgl2');
        const ext=gl.getExtension('KHR_parallel_shader_compile');
        if(!ext)return false;
        const read=gl.getProgramParameter;
        window.pollsHeld=0;
        gl.getProgramParameter=function(program,name){
            if(name===ext.COMPLETION_STATUS_KHR){window.pollsHeld++;return false;}
            return read.call(this,program,name);
        };
        window.resumePrograms=()=>{gl.getProgramParameter=read;};
        return true;
    }""")
    for case in (['pending'] if pending else [])+['discard','adopt']:
        cancel=case!='adopt'
        assert pg.evaluate('window.__putianTransitStreetPose()')
        wait("(window.__putianQA().interaction??'').includes('55')")
        pg.keyboard.press("e")
        wait("window.__putianTransitProof().phase==='cabin'&&window.__putianTransitProof().seatTargets.length>0")
        pg.keyboard.press("r")
        wait("window.__putianTransitProof().seated")
        pg.keyboard.press("e")
        wait("window.__putianTransitProof().phase==='travel'&&!document.querySelector('#ptJourney22 [data-t=action]').disabled")
        if case=='pending':
            wait("window.pollsHeld>0&&window.__ptReliefQA().site==='guanghua'")
            pg.locator('#ptJourney22 [data-t=leave]').click()
            wait("!window.__putianTransitProof().active&&window.__putianQA().mode==='walk'")
            info,n=live()
            assert n>existing and pg.evaluate("window.__putianQA().sceneId==='xinghua'"),info
            checks.append(info)
            pg.evaluate('window.resumePrograms()')
            wait(f"window.__ptReliefQA().monitor.created-window.__ptReliefQA().monitor.disposed==={existing}")
            checks.append(live()[0])
            continue
        pg.keyboard.press("e")
        wait("window.__putianTransitProof().phase==='arrived'")
        wait("window.__ptReliefQA().site==='guanghua'&&Object.values(window.__ptReliefQA().entries).every(r=>r.status==='ready')")
        nextcount=pg.evaluate('Object.keys(window.__ptReliefQA().entries).length')
        info,n=live()
        assert n==existing+nextcount,(n,existing,nextcount)
        checks.append(info)
        if cancel:
            pg.screenshot(path=out/'transit-preview.jpg',quality=87)
        if cancel:pg.locator('#ptJourney22 [data-t=leave]').click()
        else:pg.keyboard.press("e")
        wait("!window.__putianTransitProof().active&&window.__putianQA().mode==='walk'")
        info,n=live()
        assert n==(existing if cancel else nextcount),info
        checks.append(info)
    assert pg.evaluate("window.__putianQA().sceneId==='guanghua'")
    pg.screenshot(path=out/'transit-walk.jpg',quality=87)
    pg.evaluate("document.querySelector('#backMap').click()")
    wait("window.__putianQA().mode==='routes'")
    info,n=live()
    assert n==0,info
    checks.append(info)
    print('Transit previews, discard and adoption',checks,flush=True)
    (out/'transit-lifetime.json').write_text(json.dumps(checks,indent=2),encoding='utf8')
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('P2P_BROWSER',r'C:\Program Files\Google\Chrome\Application\chrome.exe'),headless=True,args=['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])
    for low in ([False] if base or 'fine' in sys.argv else [True] if 'economy' in sys.argv else [False,True]):
        mode='economy' if low else 'fine'
        p=b.new_page(viewport={'width':390,'height':844} if low else {'width':1152,'height':720},has_touch=low,is_mobile=low,reduced_motion='reduce',offline=True)
        p.on('pageerror',error)
        p.on('console',lambda m:error(m.text) if m.type=='error' or any(t in m.text for t in ('VALIDATE_STATUS','INVALID_','GL_INVALID','glGetProgramiv','context lost')) else None)
        p.on('request',lambda r:error(r.url) if r.url.startswith(('http://','https://')) else None)
        p.add_init_script(f"localStorage.setItem('putian-render-profile','{mode}')")
        if 'transit' in sys.argv:
            if not low:transit(p)
        else:
            for site in chosen:
                open_scene(p,site);inspect(p,site,low)
        p.close()
    b.close()
assert not errors,(len(errors),errors[:3])
allmaps={s for key,result in results.items() for p in result.get('samples',{}).values() for s in p['visible']}
if not base and allmaps and chosen==scenes:
    manifest=json.loads(next((root/'art').glob('V31_*/maps.json')).read_text(encoding='utf8'))
    assert allmaps==set(manifest),allmaps
    summary={}
    for name in sorted(allmaps):
        records=[p['visible'][name] for s in results.values() for p in s.get('samples',{}).values() if name in p['visible']]
        live=max(records,key=lambda v:v['shift'])
        summary[name]=live
        print(name,live)
        assert live['shift']>250 and live['orientation']>.26,(name,live)
    (out/'visible.json').write_text(json.dumps(summary,indent=2),encoding='utf8')
if 'transit' in sys.argv:
    assert 'economy' not in sys.argv
    print('PASS transit cancellation and adoption')
else:
    print('PASS',len(results),'cases',len(allmaps),'visible fields',sorted(allmaps))

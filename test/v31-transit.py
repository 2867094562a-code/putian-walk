"""Traverse all six sites without reloading the tab, using existing QA curb poses."""
from v31_common import *
out=OUT/('journey-repeat' if 'repeat' in sys.argv else 'journey')
out.mkdir(exist_ok=True)
phone='touch' in sys.argv
rec=[]
with sync_playwright() as pw:
    b=launch(pw)
    p=page(b,390 if phone else 1200,844 if phone else 750,phone,'economy' if phone else 'fine',reduce=False)
    p.on('console',lambda m:p.issues.append(m.text[:220]) if any(s in m.text for s in ['GL_INVALID','WebGL: INVALID','glGetProgramiv','VALIDATE_STATUS','context lost']) else None)
    track_gpu(p)
    repeating='repeat' in sys.argv
    history=[]
    if repeating:
        # Distinguish any unreleased shadow map shader variants
        # from textures and buffers that belong to an individual ride.
        p.add_init_script(r"""(()=>{
            const proto=WebGL2RenderingContext.prototype,live=new Map(),source=new WeakMap();
            const remove=proto.deleteProgram,attach=proto.attachShader,shader=proto.shaderSource;
            let serial=0;
            proto.shaderSource=function(s,text){
                const uses=Array.from(text.matchAll(/^#define (?:USE_[A-Z0-9_]+|SHADER_TYPE[^\n]+|DEPTH_PACKING[^\n]*)/mg),m=>m[0].slice(8));
                source.set(s,{size:text.length,uses,spots:text.match(/uniform SpotLight spotLights\[ (\d+) /)?.[1]});
                return shader.call(this,s,text);
            };
            proto.attachShader=function(program,s){
                if(this.canvas?.closest?.('#stage')){
                    if(!live.has(program))live.set(program,{id:++serial,shaders:[]});
                    live.get(program).shaders.push(source.get(s));
                }
                return attach.call(this,program,s);
            };
            proto.deleteProgram=function(program){live.delete(program);return remove.call(this,program)};
            window.retainedPrograms=()=>Array.from(live.values());
        })()""")
    go=lambda s:tap(p,s,phone)
    press=lambda:go('#ptJourney22 [data-t=action]')
    def state(phase):
        p.wait_for_function('ph=>__putianTransitProof().phase===ph',arg=phase)
    def picture(tag):
        p.wait_for_timeout(240)
        p.screenshot(path=out/(('touch-' if phone else '')+tag+'.jpg'),quality=90)
    def ride(line):
        state('cabin')
        assert p.evaluate('getComputedStyle(document.getElementById("ptJourney22"),"::backdrop").backdropFilter')=="none"
        p.wait_for_function('__putianTransitProof().seatTargets.length>0')
        data=p.evaluate('__putianTransitProof()')
        assert str(data['step']['line'])==line,data['step']
        if phone:
            c=p.locator('#ptJourney22 canvas').bounding_box()
            seat=min(data['seatTargets'],key=lambda a:abs(a['x']-.5)+abs(a['y']-.5))
            p.touchscreen.tap(c['x']+seat['x']*c['width'],c['y']+seat['y']*c['height'])
        else:p.keyboard.press('r')
        p.wait_for_function('__putianTransitProof().seated')
        if line=='忠湄轮渡':
            assert abs(p.evaluate('__putianTransitProof().player.pitch'))<.1
        press()
        state('travel')
        p.wait_for_function("!document.querySelector('#ptJourney22 [data-t=action]').disabled")
        picture('aboard-'+line)
        press()
        state('arrived')
        picture('arrived-'+line)
        print(line,'arrived',p.evaluate('window.slowFrames.splice(0)'),flush=True)
        press()
    try:
        p.add_init_script("""window.slowFrames=[];
         {let last=0;function watch(t){
           if(last && t-last>350)window.slowFrames.push([Math.round(t-last),window.__putianQA?.().sceneId,window.__putianTransitProof?.().phase]);
           last=t;requestAnimationFrame(watch)
         }requestAnimationFrame(watch);}""")
        load(p,qa=True)
        routes(p,phone)
        for idx in range(3 if repeating else 1):
            prior=p.evaluate('retained()')
            visit(p,'mazu',phone)
            for i,transport in enumerate([['忠湄轮渡','361'],['55'],['K699'],['155'],['90']]):
                origin,dest=SCENES[i],SCENES[i+1]
                assert p.evaluate('__putianQA().sceneId')==origin
                assert p.evaluate('__putianTransitStreetPose()')
                p.wait_for_function('line=>(__putianQA().interaction||"").includes(line)',arg=transport[0],timeout=45000)
                picture('curb-'+origin)
                print(origin,'curb',p.evaluate('window.slowFrames.splice(0)'),flush=True)
                go('#interact')
                ride(transport[0])
                if i==0:
                    state('port-walk');press();state('station')
                    picture('transfer');press();ride(transport[1])
                p.wait_for_function("dest=>!__putianTransitProof().active&&__putianQA().mode==='walk'&&__putianQA().sceneId===dest",arg=dest)
                p.wait_for_function('__putianQA().grounded')
                picture('walk-'+dest)
                q=p.evaluate('__putianQA()')
                rec.append(dict(origin=origin,destination=dest,lines=transport,grounded=q['grounded'],position=q['pos'],profile=q['low']))
                print(origin,'->',dest,q['pos'],flush=True)
                save(out/('touch.json' if phone else 'desktop.json'),rec)
                check(p)
            back(p,phone)
            p.wait_for_timeout(370)
            gpu=dict(before=prior,after=p.evaluate('retained()'))
            print('Map resource use',gpu,flush=True)
            save(out/('touch-gpu.json' if phone else 'desktop-gpu.json'),gpu)
            check(p)
            if repeating:
                programs=p.evaluate('retainedPrograms()')
                assert len(programs)==gpu['after']['Program']
                history.append(dict(gpu=gpu,programs=programs))
                save(out/('touch-caches.json' if phone else 'desktop-caches.json'),history)
                depth=[q for q in programs if 'SHADER_TYPE MeshDepthMaterial' in q['shaders'][0]['uses']]
                assert not depth,depth
                if idx:assert gpu['before']==gpu['after'],gpu
    except Exception:
        print(p.issues,p.remote,flush=True)
        print(p.evaluate("""()=>{const q=__putianQA(),s=__putianTransitProof();return [q.mode,q.sceneId,q.interaction,s.phase,s.seated,s.step?.line]}"""),flush=True)
        picture('failed')
        raise
    finally:b.close()

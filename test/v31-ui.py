"""Exercise real controls in offline Chromium. --water also checks QA-only staff placement."""
from v31_common import *

def perform(p,phone):
    folder=OUT/'ui'/('touch' if phone else 'mouse')
    folder.mkdir(exist_ok=True,parents=True)
    go=lambda selector:tap(p,selector,phone)
    wait=lambda fn:p.wait_for_function(fn)
    def picture(name):
        p.wait_for_timeout(175)
        p.screenshot(path=str(folder/(name+'.jpg')),quality=91)
    report={}
    qa='--water' in sys.argv
    load(p,qa=qa)
    routes(p,phone)
    if qa:
        visit(p,'mulan',phone)
        ok=p.evaluate("""()=>{
            const title='上下游水位标尺',a=__putianQA().actions.find(q=>q.title===title);
            return a && window.__putianWorkbenchPose(title,a.position)
        }""")
        assert ok
        wait("__putianQA().interaction==='上下游水位标尺'")
        go('#interact')
        wait("document.querySelector('#riverStagePanel').open")
        go('[data-stage-lines]')
        report['stages']=[]
        for head,tail in [(-36,90),(40,-36),(-36,-36),(40,90)]:
            for key,value in [('upper',head),('lower',tail)]:
                field=p.locator('[data-stage-input='+key+']')
                field.press('End' if value>0 else 'Home')
            wait('__putianQA().riverStage.settled')
            q=p.evaluate('__putianQA().riverStage')
            assert q['upperOffset']==head and q['lowerOffset']==tail and q['showLines']
            assert abs(q['head']-(1.5+(head-tail)*.01))<.005
            report['stages'].append(q)
            go('[data-stage-look=upper]');picture(f'{head}-{tail}-up')
            go('[data-stage-look=lower]');picture(f'{head}-{tail}-down')
        go('[data-stage-close]')
        go('#tips')
        p.select_option('#renderProfile','fine' if phone else 'economy')
        go('#guide .close')
        wait('__putianQA().low==='+str(not phone).lower())
        q=p.evaluate('__putianQA().riverStage')
        assert q['upperOffset']==40 and q['lowerOffset']==90 and q['showLines'],q
        go('#interact')
        wait("document.querySelector('#riverStagePanel').open")
        go('[data-stage-reset]')
        wait('__putianQA().riverStage.settled')
        q=p.evaluate('__putianQA().riverStage')
        assert q['upperOffset']==0 and q['lowerOffset']==0 and not q['showLines']
        go('[data-stage-close]')
    else:
        visit(p,'guanghua',phone)
        go('#openReading')
        assert p.locator('#readSheet').is_visible()
        report['note']=p.inner_text('#refTitle')
        assert len(p.inner_text('#refBlurb'))>60
        picture('reading')
        go('#readRoute')
        assert p.locator('#sceneSheet').is_visible() and p.locator('#actionList button').count()>0
        picture('actions')
        go('#guide .close')
        report['hours']=[]
        for seconds,txt in [(8,'06:16'),(127,'10:14'),(343,'17:26'),(439,'20:38')]:
            go('#dayClock')
            if seconds==127:picture('hour-panel')
            go(f'[data-sun="{seconds}"]')
            wait('__putianQA().lighting.fixed&&__putianQA().lighting.seconds==='+str(seconds))
            assert txt in p.inner_text('#dayClock')
            picture(f'light-{seconds}')
            report['hours'].append(p.evaluate('__putianQA().lighting'))
        before=p.evaluate('__putianQA().pos')
        if phone:go('#jump')
        else:p.keyboard.press('Space')
        wait('__putianQA().jumpCount>0 && __putianQA().grounded')
        go('#cameraMode')
        wait('__putianPhotoQA().open')
        go('button[data-take]:visible')
        wait('__putianPhotoQA().image?.size>5000')
        report['photo']=p.evaluate('__putianPhotoQA().image')
        picture('photo')
        go('button[data-retake]:visible')
        go('button[data-exit]:visible')
        wait('!__putianPhotoQA().open')
        assert p.evaluate('__putianQA().pos')==before
        back(p,phone)
        visit(p,'shaolin',phone)
        wait('__putianQA().lighting.fixed&&__putianQA().lighting.seconds===439')
        picture('same-time')
        go('#dayClock')
        go('[data-sun=auto]')
        wait('!__putianQA().lighting.fixed&&__putianQA().lighting.seconds>439')
        report['resume']=p.evaluate('__putianQA().lighting.seconds')
    back(p,phone)
    check(p)
    save(folder/('river.json' if qa else 'visit.json'),report)
    print('PASS',folder,tuple(report),flush=True)

with sync_playwright() as pw:
    b=launch(pw)
    for phone in [False,True]:
        if 'touch' in sys.argv and not phone:continue
        if 'mouse' in sys.argv and phone:continue
        w,h=(390,844) if phone else (1280,800)
        p=page(b,w,h,phone,'economy' if phone else 'fine')
        try:perform(p,phone)
        except Exception:
            p.screenshot(path=str(OUT/'ui'/'failed.jpg'))
            print(p.issues,p.remote,flush=True)
            raise
        p.context.close()
    b.close()

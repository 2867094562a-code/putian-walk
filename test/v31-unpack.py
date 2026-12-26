"""Open the archive in a clean location and exercise each linked offline page."""
from v31_common import *
import tempfile, zipfile

with tempfile.TemporaryDirectory(prefix='解压核对 ',dir=OUT) as tmp:
    base=Path(tmp).resolve()
    with zipfile.ZipFile(ROOT/'走进莆田_V31_六景离线包.zip') as z:
        assert all((base/key).resolve().is_relative_to(base) for key in z.namelist())
        z.extractall(base)
    folder=base/'走进莆田_V31'
    with sync_playwright() as pw:
        b=launch(pw)
        p=page(b,1110,775)
        requests=[]
        p.context.on('request',lambda r:requests.append(r.url) if r.url.startswith(('file:','http:','https:')) else None)
        p.goto((folder/'V31_六景核对.html').as_uri())
        p.wait_for_function("document.querySelector('#now').naturalWidth===1280")
        assert p.evaluate("scenes.every(s=>s.photos.every(q=>!q.src))")
        for j in [2,1,3]:
            with p.expect_popup() as opened:
                p.click('.nav a:nth-child('+str(j)+')')
            tab=opened.value
            tab.on('pageerror',lambda err:p.issues.append(str(err)))
            tab.on('console',lambda msg:p.issues.append(msg.text[:200]) if msg.type=='error' else None)
            tab.wait_for_load_state()
            if j==2:
                assert tab.locator('#grid button').count()==22
                for i in range(22):
                    tab.select_option('select',str(i))
                    tab.evaluate("Promise.all([...document.images].map(img=>img.decode()))")
                print('All 22 material families loaded',flush=True)
            else:
                version='30.3' if j==1 else '31.0'
                assert tab.locator('meta[name=build-version]').get_attribute('content')==version
                tab.wait_for_function("window.__putianQA?.().mode==='province'")
                routes(tab)
                if j==3:
                    visit(tab,'xinghua')
                    tab.click('#dayClock')
                    tab.click('[data-sun="439"]')
                    tab.wait_for_function("__putianQA().lighting.fixed&&__putianQA().lighting.seconds===439")
                    tab.screenshot(path=OUT/'unpacked-night.jpg',quality=91)
                print('Archive link',version,'passed',flush=True)
            tab.close()
        check(p)
        assert requests and all(x.startswith(folder.as_uri()+'/') for x in requests),[x for x in requests if not x.startswith(folder.as_uri()+'/')]
        print('PASS inside extracted directory',len(requests),'local file requests',flush=True)
        b.close()

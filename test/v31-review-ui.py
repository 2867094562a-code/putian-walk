"""Validate local references, every render, responsive layout and slider interaction."""
from v31_common import *
portable='portable' in sys.argv
base=OUT/'portable' if portable else ROOT
out=OUT/('portable-review' if portable else 'review')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    b=launch(pw)
    for w,h in [(1440,960),(390,844),(320,568)]:
        phone=w<600
        p=page(b,w,h,phone)
        go=lambda s:tap(p,s,phone)
        seen=[]
        p.on('request',lambda r:seen.append(r.url) if r.url.startswith('file:') else None)
        p.goto((base/'V31_六景核对.html').as_uri())
        p.wait_for_function('document.querySelector("#now").naturalWidth>0')
        p.screenshot(path=out/f'{w}.jpg',quality=91,full_page=True)
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        for i,sid in enumerate(SCENES):
            go(f'nav button:nth-child({i+1})')
            p.wait_for_function('sid=>location.hash.startsWith("#"+sid)',arg=sid)
            refs=p.evaluate('scene.photos.map(p=>!!p.src)')
            if portable:
                assert not any(refs)
                assert p.inner_text('.credit h2')=='另一机位'
                p.wait_for_function("!document.querySelector('#ref').disabled")
                go('#ref')
                p.wait_for_function("document.querySelector('dialog').open&&document.querySelector('dialog img').naturalWidth===1280")
                assert 'V31' in p.inner_text('dialog span')
                go('dialog button')
            for j,v in enumerate(refs):
                if not v:continue
                if j:go(f'.choices button:nth-child({j+1})')
                p.wait_for_function("document.querySelector('#ref img').naturalWidth>0&&!document.querySelector('#ref img').hidden",timeout=3500)
                go('#ref')
                p.wait_for_function("document.querySelector('dialog').open")
                go('dialog button')
            for j in range(8):
                go(f'#rail button:nth-child({j+1})')
                p.wait_for_function("""()=>['#now','#prior'].every(s=>{const e=document.querySelector(s);
                    return e.complete&&e.naturalWidth===1280&&e.naturalHeight===800})""",timeout=3000)
                if portable:
                    p.wait_for_function("document.querySelector('#ref img').naturalWidth===1280&&!document.querySelector('#ref').disabled")
                    assert p.inner_text('#key')==('V31 · 全景' if j==6 else 'V31 · 俯瞰')
            go('.versions button:nth-child(1)')
            assert p.input_value('#track')=='100'
            go('.versions button:nth-child(3)')
            assert p.input_value('#track')=='0'
            go('.versions button:nth-child(2)')
            p.locator('#stage').scroll_into_view_if_needed()
            r=p.locator('#stage').bounding_box()
            x=r['x']+.66*r['width'];y=r['y']+.50*r['height']
            if phone:p.touchscreen.tap(x,y)
            else:p.mouse.click(x,y)
            assert 62<=float(p.input_value('#track'))<=74
            if not phone:
                p.locator('#track').press('End')
                assert p.input_value('#track')=='100'
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        check(p)
        if portable:assert seen and all(x.startswith(base.as_uri()+'/') for x in seen),seen
        print(w,'pass 6 x 8,', 'other angles' if portable else 'references', 'slider and layout',flush=True)
        p.context.close()
    b.close()

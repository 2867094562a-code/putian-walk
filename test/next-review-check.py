"""Exercise all pictures, modes, links and controls in the offline comparison."""
from v31_common import *
target=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else ROOT
out=ROOT/'quality/next/compare'
out.mkdir(parents=True,exist_ok=True)
def verify(p,w,h):
    p.set_default_timeout(5600)
    ev=p.evaluate
    p.goto((target/'V31.1_山海行记核对.html').as_uri())
    def snap(name):
        p.screenshot(path=out/(str(w)+'-'+name+'.jpg'),quality=93)
    def frames():
        ev("""async()=>{for(const id of ['after','before','detail']){
          const e=document.getElementById(id);if(e.hidden)continue;await e.decode();if(e.naturalWidth!==926||e.naturalHeight!==578)throw Error(id)
        }
        const w=document.documentElement.scrollWidth;
        if(w>innerWidth+1)throw Error('overflow '+w+' > '+innerWidth)
        }""")
    go=p.click
    frames();snap('open')
    rect=p.locator('#cut').bounding_box()
    p.mouse.move(rect['x']+rect['width']*.42,rect['y']+rect['height']*.5)
    p.mouse.down();p.mouse.move(rect['x']+rect['width']*.7,rect['y']+rect['height']*.5,steps=4);p.mouse.up()
    assert 67<=int(p.input_value('#cut'))<=73
    p.locator('#cut').press('Home');assert p.input_value('#cut')=='0'
    p.locator('#cut').press('End');assert p.input_value('#cut')=='100'
    p.locator('#cut').press('ArrowLeft');assert p.input_value('#cut')=='99'
    p.locator('#cut').press('Home')
    go('[data-key=new]');go('[data-key=both]')
    assert p.input_value('#cut')=='50'
    if w!=320:
        for key in ['day','night','low']:
            go('[data-key='+key+']')
            for i,place in enumerate(['hall','prince','oct','hex','gallery','pavilion']):
                go('[data-key='+place+']');frames()
                if w==1280:
                    go('[data-key=old]');frames()
                    go('[data-key=new]');frames()
                    go('[data-key=both]')
                go('#zoom');frames()
                assert p.locator('#before').is_hidden()==(i<4)
                if place=='oct' and key=='night':snap('night')
                go('#zoom')
                assert p.locator('#cut').is_visible()
        go('#next')
        assert p.locator('#places button[aria-pressed=true]').get_attribute('data-key')=='hall'
        go('#prev')
        assert p.locator('#places button[aria-pressed=true]').get_attribute('data-key')=='pavilion'
        for item in p.locator('#demos button').all():
            item.click();ev("document.querySelector('#full').decode()")
            assert p.locator('#box').is_visible()
            p.keyboard.press('Escape')
            p.locator('#box').wait_for(state='hidden')
        snap('demos')
    check(p)
    for href in ev("Array.from(document.links,l=>l.getAttribute('href')).filter(h=>!h.startsWith('#'))"):
        assert (target/href).is_file(),href
    print('PASS',w,h,flush=True)
with sync_playwright() as pw:
    browser=launch(pw)
    for w,h in [(1280,850),(390,844),(320,568)]:
        p=page(browser,w,h,w!=1280)
        try:verify(p,w,h)
        except Exception:
            print(p.issues,p.remote,flush=True)
            p.screenshot(path=out/'failed.jpg')
            raise
        finally:p.context.close()
    browser.close()

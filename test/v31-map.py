"""Check label and model hit testing, including short viewports."""
from pathlib import Path
import json,sys
from playwright.sync_api import sync_playwright
from v31_common import *
out=OUT/sys.argv[1]
out.mkdir(exist_ok=True,parents=True)

touch='touch' in sys.argv
with sync_playwright() as pw:
 b=launch(pw)
 p=b.new_page(viewport=dict(width=1280,height=800),offline=True,reduced_motion='reduce',is_mobile=touch,has_touch=touch)
 action=p.tap if touch else p.click
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 load(p,qa='test' in sys.argv)
 for w,h in [(320,568),(568,320),(667,375),(390,844),(768,768),(1280,800)]:
  p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(220)
  p.screenshot(path=out/f'cover-{w}-{h}.jpg',quality=90)
 action('#enter')
 p.wait_for_function("window.__putianQA().mode==='routes'")
 p.mouse.move(0,0)
 results={}
 for w,h in [(1280,800),(1920,1080),(390,844),(320,568),(375,667),(844,390),(667,375),(568,320),(1024,768),(768,1024),(768,768),(1440,576)]:
  p.set_viewport_size(dict(width=w,height=h))
  p.wait_for_timeout(310)
  pins=p.evaluate("""()=>[...document.querySelectorAll(".pin:not(.main)")].map(e=>{
    let r=e.getBoundingClientRect(),dy=parseFloat(getComputedStyle(e).getPropertyValue('--disk-y')),x=r.x+r.width/2,y=r.bottom+dy;
    let inside=(u,v)=>e.contains(document.elementFromPoint(u,v));
    return {id:e.textContent,x,y,top:r.top,left:r.x,right:r.right,bottom:r.bottom,
      label:inside(x,r.y+r.height/2),disk:inside(x,y),
      edges:[inside(r.x+6,r.y+6),inside(r.right-6,r.y+6),inside(r.x+6,r.bottom-6),inside(r.right-6,r.bottom-6)]}
  })""")
  bad=[t for t in pins if not t['label'] or not t['disk'] or not all(t['edges'])]
  print(w,h,'bad',bad)
  results[f'{w}-{h}']=bad
  p.screenshot(path=out/f'map-{w}-{h}.jpg',quality=90)
 if 'click' in sys.argv:
  p.set_viewport_size(dict(width=390,height=844))
  for i,site in enumerate(SCENES):
   p.wait_for_timeout(320)
   x,y=p.evaluate("""i=>{let e=document.querySelectorAll(".pin:not(.main)")[i],r=e.getBoundingClientRect();return [r.x+r.width/2,r.bottom+parseFloat(getComputedStyle(e).getPropertyValue('--disk-y'))]}""",i)
   if touch:p.touchscreen.tap(x,y)
   else:p.mouse.click(x,y)
   p.wait_for_function("window.__putianQA().mode==='walk'",timeout=60000)
   assert p.evaluate("window.__putianQA().sceneId")==site
   print('touch' if touch else 'click',site)
   action('#backMap')
   p.wait_for_function("window.__putianQA().mode==='routes'")
 b.close()
 (out/'map.json').write_text(json.dumps(results,indent=2,ensure_ascii=False),encoding='utf8')
 assert not any(results.values()) and not errors,(results,errors)

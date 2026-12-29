"""A visible lower-deck seat after boarding and returning, with no manual turn."""
import os
os.environ['PT_COAST']='1'
from v31_common import *
import argparse
parser=argparse.ArgumentParser()
parser.add_argument('--file',type=Path)
parser.add_argument('--out',default='seats')
options=parser.parse_args()
with sync_playwright() as pw:
 for touch in (True,False):
  tag='touch' if touch else 'desktop'
  out=OUT/options.out/tag
  out.mkdir(exist_ok=True,parents=True)
  sizes=[(320,568),(375,812),(360,900),(428,926),(768,1024),(568,320),(844,390),(390,844)] if touch else [(1024,768),(2560,1080),(1280,800)]
  browser=launch(pw)
  p=page(browser,*sizes[-1],touch,'economy' if touch else 'fine',reduce=False)
  click=lambda selector:tap(p,selector,touch)
  ctrl=lambda key:click('#ptJourney22 [data-t='+key+']')
  tr=lambda:p.evaluate('__putianTransitProof()')
  if options.file:
   p.goto(options.file.resolve().as_uri());phase(p,'province')
  else:load(p,qa=True)
  routes(p,touch);visit(p,'mazu',touch)
  click('#journeyButton');click('[data-jr-key=station]')
  p.wait_for_function("(__putianQA().interaction||'').includes('忠湄轮渡')")
  click('#interact')
  p.wait_for_function("__putianTransitProof().phase==='cabin'")
  rows=[]
  for point in ('boarding','down'):
   if point=='down':
    ctrl('seat')
    ctrl('cafe-up')
    p.wait_for_function("()=>{const f=__putianTransitProof().ferry;return f.area==='cafe'&&!f.walking}")
    ctrl('cafe-down')
    p.wait_for_function("()=>{const f=__putianTransitProof().ferry;return f.area==='lower'&&!f.walking}")
   for w,h in sizes:
    p.set_viewport_size(dict(width=w,height=h))
    p.wait_for_timeout(430)
    d=tr()
    row=dict(point=point,w=w,h=h,pose=d['player'],targets=d['seatTargets'])
    rows.append(row)
    print(tag,point,w,h,len(row['targets']),flush=True)
    p.screenshot(path=out/(f'{point}-{w}x{h}.jpg'),quality=89)
    save(out/'checks.json',rows)
   assert all(t['targets'] for t in rows),[t for t in rows if not t['targets']]
   if touch:
    c=p.locator('#ptJourney22 canvas').bounding_box()
    seat=min(d['seatTargets'],key=lambda t:abs(t['x']-.5)+abs(t['y']-.5))
    p.touchscreen.tap(c['x']+seat['x']*c['width'],c['y']+seat['y']*c['height'])
   else:p.keyboard.press('r')
   p.wait_for_function('__putianTransitProof().seated')
   assert tr()['seatId']<20
   check(p)
  browser.close()

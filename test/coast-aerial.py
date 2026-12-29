"""Inspect flight framing beyond the walkable area using QA-only cameras."""
import os
os.environ['PT_COAST']='1'
from v31_common import *
import argparse,hashlib
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument("tag")
parser.add_argument("--file",type=Path,default=ROOT/'quality/anchor-proof/index.html')
parser.add_argument("--sites",nargs="+",choices=SCENES,default=SCENES)
parser.add_argument("--width",type=int,default=1200)
parser.add_argument("--height",type=int,default=540)
parser.add_argument("--light",action='store_true')
parser.add_argument("--level",nargs=2,type=int,metavar=('UP','DOWN'))
parser.add_argument("--second",type=int,default=127)
parser.add_argument("--stops",nargs='+',type=int,default=[4,9,15,22,29,38,46,55,63,70,79,87,94])
opts=parser.parse_args()
folder=OUT/'framing'/opts.tag
folder.mkdir(parents=True,exist_ok=True)
meta={'file':hashlib.sha256(opts.file.read_bytes()).hexdigest(),'time':opts.second,'size':[opts.width,opts.height],'low':opts.light,'sites':{}}
with sync_playwright() as pw:
 b=launch(pw)
 p=page(b,opts.width,opts.height,False,'economy' if opts.light else 'fine')
 for site in opts.sites:
  p.goto(opts.file.resolve().as_uri());phase(p,'province');routes(p);visit(p,site)
  p.wait_for_timeout(410)
  if opts.level:
   assert site=='mulan'
   ok=p.evaluate("""()=>{
    const title='上下游水位标尺',a=__putianQA().actions.find(q=>q.title===title);
    return a && window.__putianWorkbenchPose(title,a.position)
   }""")
   assert ok
   p.wait_for_function("__putianQA().interaction==='上下游水位标尺'")
   p.click('#interact')
   p.wait_for_selector('#riverStagePanel[open]')
   for key,value in zip(('upper','lower'),opts.level):
    p.locator('[data-stage-input='+key+']').press('End' if value>0 else 'Home')
   p.wait_for_function('__putianQA().riverStage.settled')
   stage=p.evaluate('__putianQA().riverStage')
   assert [stage['upperOffset'],stage['lowerOffset']]==opts.level,stage
   meta['stage']=stage
   p.click('[data-stage-close]')
  p.evaluate('s=>__putianLightQA(s)',opts.second)
  p.click('#air');phase(p,'tour')
  frames=meta['sites'][site]={}
  for step in opts.stops:
   assert 0<step<100
   f=step*.01
   p.evaluate('u=>!!__putianTourFrame(u)',f)
   p.wait_for_timeout(65)
   row=p.evaluate('u=>__putianTourFrame(u)',f)
   uri=row.pop('image')
   assert len(uri)>7000,(site,step)
   write_picture(folder/(f'{site}-{step:02d}.jpg'),uri)
   frames[step]=row
  check(p);save(folder/'views.json',meta)
  print(site,len(frames),'frames',max(a['draw'] for a in frames.values()),'max draws',flush=True)
 b.close()

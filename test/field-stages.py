"""Check the submerged portions of the weir through the actual stage controls."""
import os
os.environ['PT_FIELD']='1'
from v31_common import *
def run(b,tier):
 p=page(b,1280,800,False,tier)
 folder=OUT/'levels'/tier
 folder.mkdir(parents=True,exist_ok=True)
 poses=json.loads((ROOT/'test/field-cameras.json').read_text('utf8'))['mulan']
 poses['low']={'position':[5.41,-.206,-4.523],'look':[1.905,-.443,-8.667],'second':156}
 try:
  load(p,qa=True);routes(p);visit(p,'mulan')
  assert p.evaluate("""()=>{const t='上下游水位标尺',a=__putianQA().actions.find(t0=>t0.title===t);
  return a&&__putianWorkbenchPose(t,a.position)}""")
  p.wait_for_function("__putianQA().interaction==='上下游水位标尺'")
  tap(p,'#interact',False)
  p.wait_for_function("document.querySelector('#riverStagePanel').open")
  results=[]
  for marker,head,tail in [('bothlow',-36,-36),('tide',-36,90),('head',40,-36),('bothhigh',40,90)]:
   for role,value in [('upper',head),('lower',tail)]:
    p.locator('[data-stage-input='+role+']').press('End' if value>0 else 'Home')
   p.wait_for_function('__putianQA().riverStage.settled')
   snap=p.evaluate('__putianQA().riverStage')
   assert [snap['upperOffset'],snap['lowerOffset']]==[head,tail]
   results.append(snap)
   for key in ('upriver','sluice','low','water'):
    pic=p.evaluate('q=>__putianAnchorProof(q)',poses[key])
    assert pic and len(pic)>15000
    write_picture(folder/(marker+'-'+key+'.jpg'),pic)
   # Restore the walk tick that advances the stage servo after frozen poses.
   p.evaluate("()=>{document.body.classList.remove('qa-hide-hud');document.getElementById('play').style.visibility=''}")
  check(p);save(folder/'levels.json',results)
  print('PASS',tier,'4 stages and 16 photos',flush=True)
 finally:p.context.close()
with sync_playwright() as pw:
 b=launch(pw)
 try:
  for tier in ('fine','economy'):run(b,tier)
 finally:b.close()

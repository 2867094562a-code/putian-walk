"""Capture fixed cameras and time of day at all six sites, without modifying player data."""
import hashlib
import os
os.environ['PT_COAST']='1'
from v31_common import *
low='low' in sys.argv
prior='earlier' in sys.argv
tag=sys.argv[1]
folder=OUT/'scenery'/tag
folder.mkdir(parents=True,exist_ok=True)
baseline=json.loads((ROOT/'test/coast-cameras.json').read_text('utf8'))
target=ROOT/('quality/atlas-1229/earlier/quality/anchor-proof/index.html' if prior else 'quality/anchor-proof/index.html')
if '--file' in sys.argv:target=Path(sys.argv[sys.argv.index('--file')+1]).resolve()
run=dict(sha256=hashlib.sha256(target.read_bytes()).hexdigest(),size=[1280,800],low=low)
source=folder/'source.json'
with sync_playwright() as pw:
 b=launch(pw);p=page(b,1280,800,False,'economy' if low else 'fine')
 p.set_default_timeout(30000)
 def shot(sid,name,position,look,second=127):
  params=dict(position=position,look=look,second=second)
  ev('s=>!!__putianAnchorProof(s)',params)
  p.wait_for_timeout(115)
  photo=ev('s=>__putianAnchorProof(s)',params)
  assert photo and len(photo)>14000
  write_picture(folder/(sid+'-'+name+'.jpg'),photo)
  return params
 ev=p.evaluate
 manifest=folder/'views.json'
 chosen=[s for s in SCENES if s in sys.argv] or SCENES
 current={}
 if len(chosen)<len(SCENES) and source.is_file() and json.loads(source.read_text('utf8'))==run and manifest.is_file():
  current=json.loads(manifest.read_text('utf8'))
 save(manifest,current)
 save(source,run)
 try:
  for sid in chosen:
   p.goto(target.as_uri())
   phase(p,'province')
   routes(p);visit(p,sid)
   p.wait_for_timeout(370)
   stations=ev('__putianLandmarkProof()')
   report=current[sid]={}
   for i,s in enumerate(stations,1):
    anchor=baseline[sid][str(i)]
    assert s['position']==anchor['position'] and s['look']==anchor['look'],(sid,i)
   for key,pose in baseline[sid].items():
    report[key]=shot(sid,key,**pose)
   check(p);save(manifest,current)
   print(tag,sid,len(report),'OK',flush=True)
 finally:b.close()

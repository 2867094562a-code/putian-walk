"""Pair documentary and aerial views at fixed coordinates, lens and solar time."""
import argparse,hashlib,os
os.environ["PT_FIELD"]="1"
from v31_common import *
from field_angles import summit_pose
args=argparse.ArgumentParser()
args.add_argument("tag")
args.add_argument("--sites",nargs="+",choices=SCENES,default=SCENES)
args.add_argument("--light",action="store_true")
args.add_argument("--views",nargs="+")
args.add_argument("--file",type=Path)
a=args.parse_args()
camera=json.loads((ROOT/'test/field-cameras.json').read_text('utf8'))
file=a.file or ROOT/('quality/anchor-proof/index.html' if a.tag=='earlier' else 'quality/field-proof/index.html')
directory=OUT/'pairs'/a.tag
directory.mkdir(parents=True,exist_ok=True)
manifest=dict(file=hashlib.sha256(file.read_bytes()).hexdigest(),size=[1280,800],tier='economy' if a.light else 'fine',sites={})
with sync_playwright() as pw:
 b=launch(pw)
 p=page(b,*manifest['size'],False,manifest['tier'])
 try:
  for sid in a.sites:
   p.goto(file.resolve().as_uri())
   phase(p,'province');routes(p);visit(p,sid)
   p.wait_for_timeout(375)
   row=manifest['sites'][sid]={}
   for key,pose in camera[sid].items():
    if a.views and key not in a.views:continue
    if a.tag!="earlier":pose=summit_pose(sid,key,pose)
    p.evaluate('q=>!!__putianAnchorProof(q)',pose)
    p.wait_for_timeout(140)
    image=p.evaluate('q=>__putianAnchorProof(q)',pose)
    assert image and len(image)>15000,(sid,key)
    jpg=directory/f'{sid}-{key}.jpg'
    write_picture(jpg,image)
    row[key]=dict(pose=pose,sha=hashlib.sha256(jpg.read_bytes()).hexdigest())
   check(p)
   save(directory/'views.json',manifest)
   print(a.tag,sid,len(row),'OK',flush=True)
 finally:b.close()

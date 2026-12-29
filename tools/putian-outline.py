"""Trace the numerical outline of the supplied satellite still. Original pixels are never saved."""
import argparse
import hashlib
import json
from pathlib import Path
import cv2
import numpy as np
from shapely.geometry import Polygon, MultiPolygon

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('still',type=Path,nargs='?',help='Original 1279 x 1441 satellite still for a full retrace')
parser.add_argument('--write',action='store_true',help='regenerate src/map/shoreline.js')
args=parser.parse_args()
if args.still is None:
 if args.write:
  parser.error('--write requires the original source')
 path=Path(__file__).resolve().parents[1]/'src/map/shoreline.js'
 text=path.read_text('utf8')
 data=text.split('export const shoreline=',1)[1].strip().removesuffix(';')
 rings=json.loads(data.replace(',\n]', '\n]'))
 area=MultiPolygon([Polygon(r) for r in rings])
 if not area.is_valid or len(rings)!=10 or [len(r) for r in rings]!=[424,31,63,10,10,8,5,7,6,7]:
  raise ValueError('Invalid archived geometry')
 fingerprint=hashlib.sha256(text.encode()).hexdigest()
 if fingerprint!='8f709e09a2acddf3132e31f5a022904d96855bd0e92f5fdf492056d009060739':
  raise ValueError('Archived geometry changed. Retrace with original and review.')
 print('Ten valid polygons. Verified stored trace only, no raw comparison run.')
 raise SystemExit(0)
source=args.still.read_bytes()
if hashlib.sha256(source).hexdigest()!='460f5a96bd0aa8567f9af738c0ee878a72ed819f5cff14311056f4760d9ef319':
 raise ValueError('Pass the original 1279 x 1441 satellite reference. Channel landmarks refer to that specific frame.')
img=cv2.imdecode(np.frombuffer(source,dtype=np.uint8),cv2.IMREAD_COLOR)
mask=np.uint8(img.min(axis=2)>193)
cs=sorted(cv2.findContours(mask[:1010],cv2.RETR_LIST,cv2.CHAIN_APPROX_SIMPLE)[-2],key=cv2.contourArea,reverse=True)
raw=np.asarray(cs[1]).reshape(-1,2)
# Source coordinates for the travel illustration. Extract only the contours of the white outline.
def reduce(idx):
 c=cv2.approxPolyDP(cs[idx],1.35 if idx==1 else .93,True)
 return c.reshape(-1,2).tolist()
c=reduce(1)
a=c.index([747,795]); b=c.index([741,826]); e=c.index([725,822]); f=c.index([670,811])
land=c[:a+1]+[[738,798],[731,794],[724,797],[722,803],[713,806],[702,802],[688,806]]+c[f:]
isle=[[726,820],[734,819]]+c[b:e]+[[720,825]]
loops=[land,isle]+[reduce(i) for i in [3,5,7,13,14,15,16,17]]
polys=[Polygon(s) for s in loops]
assert all(g.is_valid for g in polys) and MultiPolygon(polys).is_valid
ref=Polygon(raw).buffer(0); ours=polys[0].union(polys[1])
n=Polygon(cs[3][:,0]).buffer(0)
def metric(a,b):return dict(iou=round(a.intersection(b).area/a.union(b).area,7),errorPixels=round(a.hausdorff_distance(b),3))
stat=dict(reference=hashlib.sha256(source).hexdigest(),outline=metric(ours,ref),nanri=metric(n,polys[2]),gap=round(polys[0].distance(polys[1]),2),points=[len(s) for s in loops])
if stat['outline']['iou']<.99 or stat['nanri']['iou']<.98:
 raise ValueError('Outline diverges from the source')
lines=['// Local illustration coordinates in the supplied 1279 × 1441 outline.',
 '// The Wenjia–Gongxia channel separates Meizhou from the mainland.',
 'export const shoreline=[']
for s in loops:
 line='  '
 for i,pt in enumerate(s):
  line+=('[' if i==0 else '')+json.dumps(pt,separators=(',',':'))+(',' if i+1<len(s) else '],')
  if len(line)>115:
   lines.append(line);line='   '
 if line.strip():lines.append(line)
lines.append('];')
target=Path(__file__).resolve().parents[1]/'src/map/shoreline.js'
data='\n'.join(lines)+'\n'
if args.write:
 target.write_bytes(data.encode('utf8'))
elif target.read_text('utf8')!=data:
 raise ValueError('The checked-in illustration differs from the trace')
print(json.dumps(stat))

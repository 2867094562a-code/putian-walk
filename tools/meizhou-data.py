"""Optional build-time conversion. Run from the project root with numpy, scipy,
scikit-image, shapely, requests and tifffile. Only windowed numeric COG blocks
enter the cache. npm, the viewer and the offline HTML make no data requests.
"""
import os,math,json,io,requests,tifffile,numpy as np,concurrent.futures as cf
from pathlib import Path
q=Path('quality/atlas-1229/geo')
q.mkdir(parents=True,exist_ok=True)
geoUrls={
 'classes':'https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N24E117_Map.tif',
 'terrain':'https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N25_00_E119_00_DEM/Copernicus_DSM_COG_10_N25_00_E119_00_DEM.tif'
}
def fetch(tag,start,end):
 out=q/(tag+'_'+str(start)+'_'+str(end)+'.bin')
 if out.exists():return out.read_bytes()
 for retry in range(5):
  try:
   url=geoUrls[tag]
   if tag=="classes" and retry%2==0:url=url.replace(".eu-central-1","")
   if tag=="terrain" and retry%2==1:url=url.replace(".s3.",".s3.eu-central-1.")
   resp=requests.get(url,headers={'Range':f'bytes={start}-{end-1}'},timeout=25)
   resp.raise_for_status()
   assert resp.status_code==206 and len(resp.content)==end-start,(len(resp.content),start,end)
   out.write_bytes(resp.content)
   return resp.content
  except Exception as e:
   if retry==4:raise
def info(tag):
 header=fetch(tag,0,262144)
 tf=tifffile.TiffFile(io.BytesIO(header))
 p=tf.pages[0]
 print(tag,p.shape,p.compression.name,p.predictor,p.tilewidth,p.tilelength,p.dtype,p.tags[33550].value,p.tags[33922].value,len(p.dataoffsets))
 return p
import zlib
def dem():
 p=info("terrain")
 i=12;offset=p.dataoffsets[i]
 block=fetch('terrain',offset,offset+p.databytecounts[i])
 a=np.frombuffer(zlib.decompress(block),dtype='uint8').reshape(1024,4096)
 a=a.cumsum(axis=1,dtype=np.uint8).reshape(1024,4,1024).transpose(0,2,1).copy()
 a=np.ascontiguousarray(a).view('>f4').squeeze().astype('f4')
 np.save(q/'dem.npy',a[:528,:])
def surface():
 p=info("classes")
 def tile(i):
  off=p.dataoffsets[i]
  raw=fetch('classes',off,off+p.databytecounts[i])
  return np.frombuffer(zlib.decompress(raw),dtype='uint8').reshape(1024,1024)
 with cf.ThreadPoolExecutor(4) as pool:
  a,b,c,d=pool.map(tile,[22*36+24,22*36+25,23*36+24,23*36+25])
  land=np.block([[a,b],[c,d]])
  print(np.unique(land,return_counts=True))
  np.save(q/'classes.npy',land)
dem()
surface()
import numpy as np,scipy.ndimage as ni
from pathlib import Path
classes=np.load(q/"classes.npy");dem=np.load(q/"dem.npy")
def ll(x,y):return [(24576+x+.5)/12000+117,27-(22528+y+.5)/12000]
def xy(lon,lat):return [round((lon-117)*12000-24576-.5),round((27-lat)*12000-22528-.5)]
a=ni.binary_closing(classes!=80,iterations=2)
labels,N=ni.label(a)
counts=np.bincount(labels.ravel());ids=np.argsort(counts)[::-1]

from scipy.spatial import Delaunay
from skimage.measure import find_contours
from shapely.geometry import Polygon
from shapely import contains_xy
from pathlib import Path
import struct,base64,json
# Reproject to a local east/south frame, one art unit = about 100 m.
def world(x,y):
 lon,lat=ll(x,y)
 return (lon-119.122)*1008.,(25.065-lat)*1108.
def pixel(x,z):return (x/1008.+2.122)*12000-24576-.5,(1.935+z/1108.)*12000-22528-.5
def height(x,z):
 return ni.map_coordinates(smoothed,[(.935+z/1108.)*3600-3072,(.122+x/1008.)*3600],order=1)
smoothed=ni.gaussian_filter(np.clip(dem,0,120),1.77)
rng=np.random.default_rng(3621)
main=labels[xy(119.14221,25.0919)[1],xy(119.14221,25.0919)[0]]
mask=ni.binary_fill_holes(ni.binary_closing(labels==main,iterations=5))
contour=max(find_contours(ni.gaussian_filter(mask.astype('f4'),1.5),.5),key=len)
P=Polygon(np.stack(world(contour[:,1],contour[:,0]),axis=1)).buffer(0).simplify(.125,preserve_topology=True)
print("area in sq km",P.area*.01,"ring",len(P.exterior.coords),P.bounds)
assert 12<P.area*.01<17 and P.is_valid
# Add vertices along the edge so no long triangles cover the small inlets.
ring=[]
from math import ceil
def densify(points,spacing,out):
 pts=np.asarray(points)
 for a,b in zip(pts,pts[1:]):
  n=ceil(np.linalg.norm(a-b)/spacing)
  out.extend([a+(b-a)*j/n for j in range(n)])
densify(P.exterior.coords,.73,ring)
near=[]
inner=P.buffer(-.44).simplify(.21)
for part in getattr(inner,'geoms',[inner]):
 if part.area>.1:densify(part.exterior.coords,.68,near)
a=np.arange(-33.,34.,.814)
b=np.arange(-46.,46.,.702)
gx,gz=np.meshgrid(a,b)
gx[1::2]+=.407
pts=np.stack([gx.flatten(),gz.flatten()],axis=1)+rng.uniform(-.181,.181,(gx.size,2))
m=contains_xy(P.buffer(-.8),pts[:,0],pts[:,1])
nodes=np.concatenate([np.array(ring),np.array(near),pts[m]])
# Quantize horizontal positions before triangulation.
nodes=np.round(nodes*25)/25
nodes=nodes[np.sort(np.unique(nodes,axis=0,return_index=True)[1])]
alltri=Delaunay(nodes).simplices.copy()
p=nodes[alltri]
test=(p+np.roll(p,1,axis=1))/2
incl=contains_xy(P.buffer(.044),test[:,:,0],test[:,:,1]).all(axis=1)
mid=p.mean(axis=1)
incl &= contains_xy(P.buffer(.02),mid[:,0],mid[:,1])
tri=alltri[incl]
area=(np.abs(np.linalg.det((nodes[tri][:,1:]-nodes[tri][:,:1]))).sum()/2)
print('v/t',len(nodes),len(tri),'area ratio',area/P.area)
assert .995<area/P.area<1.005
x,z=nodes.T
xx,yy=pixel(x,z)
classes_used=[10,30,40,50,60]
weights=[ni.map_coordinates(ni.gaussian_filter((classes==cat).astype('f4'),3.12),[yy,xx],order=1) for cat in classes_used]
zone=np.argmax(weights,axis=0)
h=height(x,z)
n=len(ring)
# Coastal strip: sand in the east bays, exposed rock around the capes.
sandy=(((x>4)&(z> -27)&(z<14))|((x<0)&(z>24)&(z<36))|((x< -8)&(z<0)&(z> -13)))
rim=np.arange(len(x))<n
inner=np.arange(len(x))<n+len(near)
zone[inner&~sandy]=5
zone[inner&sandy]=4
zone[rim&~sandy]=6
zone[rim&sandy]=7
h=np.where(rim,0,np.where(inner,np.clip(h*.84,1.5,13),np.clip(h,2,124)))
h=np.round(h/2)*2
# Pack quantized x/z (12 bits each), height (7 bits), and land-cover class.
def raw(data):
 b=base64.b64encode(data).decode()
 return "+\n".join("'"+b[i:i+128]+"'" for i in range(0,len(b),128))
vb=bytearray()
for a,b,c,d in zip(x,z,h,zone):
 i=round(a*25)+2048;j=round(b*25)+2048
 assert 0<i<4096 and 0<j<4096
 vb+=bytes([i&255,j&255,(i>>8)+((j>>8)<<4),int(c*.5),int(d)])
faces=np.array(tri[:,[2,1,0]],dtype='<u2').tobytes()
text='// Derived, simplified island relief. Run tools/meizhou-data.py to regenerate.\n'
text+='// Data and attribution are listed in island-credits.js.\n'
text+=f'export const rimCount={n};\nexport const relief=\n'+raw(vb)+';\nexport const faces=\n'+raw(faces)+';\n'
Path('src/map/island-data.js').write_text(text,encoding='utf8',newline='\n')
metrics={'areaIllustrationKm2':round(area*.01,3),'points':len(nodes),'triangles':len(tri),'peakM':float(h.max()),'simplifiedRim':n}
(q/'report.json').write_text(json.dumps(metrics))
print(metrics)
for lon,lat in [(119.142,25.092),(119.14194,25.09861),(119.1307,25.082),(119.108,25.041),(119.1158,25.028),(119.151,25.10)]:
 k=((x-(lon-119.122)*1008)**2+(z-(25.065-lat)*1108)**2).argmin()
 print(lon,lat,x[k],z[k],h[k],zone[k])

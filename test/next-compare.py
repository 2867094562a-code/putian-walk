"""Capture matched V31.0 / candidate camera pairs, locally and offline.
Requires npm ci, npm run build:qa, Python Playwright and the V31.0 git revision.
No files or programs from the incoming suggestion package are used.
"""
from v31_common import *
import io,subprocess,zipfile,shutil,hashlib
BASE='e9aaac160edb60bb942ed38316e93f4ce0bebf89'
folder=ROOT/'quality/next/compare'
folder.mkdir(parents=True,exist_ok=True)
# The old core has solid facades. Interior close-ups are new-only views.
# Both sign close-ups are paired since they lie in front of the pavilions.
views={
 'mazu':[
  ('hall',[-43,7.25,-20],[-48,7.2,-20]),
  ('hall-detail',[-47.32,7.286,-20],[-49.7,6.97,-20]),
  ('prince',[-33,7.25,-20],[-28.1,7.26,-20]),
  ('prince-detail',[-28.68,7.286,-20],[-26.6,7.04,-20]),
  ('oct',[-43.92,10.45,-34.4],[-46.38,10.94,-36.86]),
  ('oct-detail',[-45.96,10.512,-36.44],[-47.21,10.30,-37.69]),
  ('hex',[-32.62,10.45,-35.13],[-29.62,10.82,-36.86]),
  ('hex-detail',[-30.25,10.512,-36.5],[-28.81,10.29,-37.33])
 ],
 'jiulihu':[
  ('gallery',[-3,1.65,7.6],[-3,2.56,12.97]),
  ('gallery-detail',[-1.9,1.65,10.6],[-3,2.8,12.97]),
  ('pavilion',[-2,3.75,43],[-2,4.72,37.6]),
  ('pavilion-detail',[-1.42,3.75,40.2],[-2,5.04,37.6])
 ]
}
def baseline():
    path=folder/'original'
    data=subprocess.check_output(['git','archive','--format=zip',BASE,'src','build.mjs'],cwd=ROOT)
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        archive.extractall(path)
    f=Path('node_modules/three/LICENSE')
    (path/f).parent.mkdir(exist_ok=True,parents=True)
    shutil.copyfile(ROOT/f,path/f)
    subprocess.run(['node','build.mjs','--qa'],cwd=path,check=True)
    return path/'quality/anchor-proof/index.html'
def capture(b,target,side):
    out=folder/side
    out.mkdir(exist_ok=True)
    for low in [False,True]:
        p=page(b,926,578,False,'economy' if low else 'fine')
        p.add_init_script("let seed=10129;Math.random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}")
        p.goto(target.as_uri())
        phase(p,'province')
        assert p.locator('[name=build-version]').get_attribute('content')==('31.0' if side=='before' else '31.1-preview')
        routes(p)
        for sid,poses in views.items():
            visit(p,sid)
            for name,position,look in poses:
                if side=='before' and sid=='mazu' and name.endswith('-detail'):continue
                for second in ([127,439] if not low else [127]):
                    uri=p.evaluate('a=>__putianAnchorProof(a)',dict(position=position,look=look,second=second))
                    assert uri.startswith('data:image/jpeg;base64,') and len(uri)>13000
                    dst=out/f"{'low' if low else 'fine'}-{name}-{second}.jpg"
                    write_picture(dst,uri)
            print(side,sid,'economy' if low else 'fine',flush=True)
            p.evaluate('document.body.classList.remove("qa-hide-hud");document.querySelector("#play").style.visibility=""')
            back(p)
        check(p)
        p.close()
    save(out/'info.json',dict(version=side,sha256=hashlib.sha256(target.read_bytes()).hexdigest(),views=views))
with sync_playwright() as pw:
    b=launch(pw)
    if '--after' not in sys.argv:capture(b,baseline(),'before')
    capture(b,ROOT/'quality/anchor-proof/index.html','after')
    b.close()
print('PASS 24 matched pairs and 12 interior views')

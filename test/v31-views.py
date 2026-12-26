"""Reproduce the local 30.3/31.0 paired renders. Uses only the local Git checkout."""
from v31_common import *
import subprocess, tempfile, zipfile, io, shutil

REV='d8f77170eff85695b24e090744b0ac8336d16b94'

def assemble():
    env=dict(os.environ,PUTIAN_QA_ANCHORS='1',PUTIAN_QA_MATERIALS='0')
    # A clean export keeps the current worktree, original HTML and npm modules intact.
    z=subprocess.check_output(['git','archive','--format=zip',REV,'src','build.mjs','package.json'],cwd=ROOT)
    with tempfile.TemporaryDirectory(dir=OUT) as temp:
        with zipfile.ZipFile(io.BytesIO(z)) as f:f.extractall(temp)
        license_file=Path('node_modules/three/LICENSE')
        (Path(temp)/license_file).parent.mkdir(parents=True)
        shutil.copyfile(ROOT/license_file,Path(temp)/license_file)
        subprocess.run(['node','build.mjs'],cwd=temp,env=env,check=True)
        dest=ROOT/'quality/base303'
        dest.mkdir(exist_ok=True)
        shutil.copyfile(Path(temp)/'quality/anchor-proof/index.html',dest/'index.html')
    subprocess.run(['node','build.mjs'],cwd=ROOT,env=env,check=True)

# Identical comparison positions for both releases, including extra flight
# and evening frames. Field photographs have independent lenses and framing.
air={
 'mazu':([-17,31,43],[-17,4,-8]),'xinghua':([20,23,48],[0,6,24]),
 'guanghua':([-7,27,29],[8.5,12,0]),'jiulihu':([12,33,23],[2,10,-22]),
 'mulan':([27,17,-32],[-2.5,-.87,-32]),'shaolin':([12,22,36],[0,7,-2])}
night={
 'mazu':([0,1.65,24.1],[0,5.91,-11.95]),'xinghua':([0,1.711,48.66],[0,6.84,26.72]),
 'guanghua':([-4.3,1.65,26.8],[10.4,12.9,0]),'jiulihu':([4,1.65,11.6],[1.03,8.82,-20.5]),
 'mulan':([13.6,1.65,7.58],[.2,.12,-5.7]),'shaolin':([0,1.65,35.06],[0,5.6,16.1])}
refs={
 'mazu':([0,5.82,10.25],[0,6.92,-12.1]),'xinghua':([.08,1.65,35.1],[0,4.73,30.9]),
 'guanghua':([-2.05,8.27,26.42],[10.4,12.0,0]),'jiulihu':([2.16,1.65,.96],[1.15,10.24,-20.98]),
 'mulan':([10.71,2.51,1.39],[-.2,-.58,-10.48]),'shaolin':([0,1.65,35.06],[0,5.6,16.1])}

# These photographs of the 3D models use an additional editorial camera only
# in the review sheet. The in-game spawn and landmark cameras are unchanged.
portraits={
 'mazu':([7.4,11.3,17.2],[0,8.3,-11.9]),'xinghua':([-10.1,7.9,48.6],[0,7.6,26.72]),
 'guanghua':([-6.8,11.6,28.5],[10.4,12.5,0]),'jiulihu':([2.3,9.1,2.4],[1.6,10.75,-20.6]),
 'mulan':([14.6,4.1,1.5],[-1.54,-1.4,-9.6]),'shaolin':([-4.1,3.1,37.16],[0,4.9,20.2])}

def capture(p,old):
    out=OUT/('before' if old else 'after')
    out.mkdir(exist_ok=True)
    def frame(file):
        p.screenshot(path=out/(file+'.jpg'),quality=92)
    def pose(file,spot):
        p.evaluate('s=>!!__putianAnchorProof(s)',spot)
        p.wait_for_timeout(105)
        uri=p.evaluate('s=>__putianAnchorProof(s)',spot)
        write_picture(out/(file+'.jpg'),uri)
    dest=out/'manifest.json'
    chosen=[s for s in SCENES if s in sys.argv] or list(SCENES)
    report=json.loads(dest.read_text(encoding='utf8')) if dest.exists() else {}
    for i,sid in enumerate(chosen):
        load(p,qa=True,old=old)
        p.wait_for_timeout(400)
        if not i:frame('cover')
        routes(p)
        p.wait_for_timeout(385)
        if not i:frame('routes')
        visit(p,sid)
        p.wait_for_timeout(630)
        frame(sid)
        q=p.evaluate('__putianQA()')
        r=report[sid]={k:q[k] for k in ('pos','yaw','pitch','low','geometry','drawCalls','triangles')}
        stations=r['stations']=p.evaluate('__putianLandmarkProof()')
        assert len(stations)==4
        for j,v in enumerate(stations):
            pose(f'{sid}-{j+1}',{**v,'second':155})
        r['extra']={}
        for title,view,sec in [('detail',refs[sid],155),('sky',air[sid],127),('night',night[sid],439),('portrait',portraits[sid],127)]:
            trial={'position':view[0],'look':view[1],'second':sec}
            r['extra'][title]=trial
            pose(sid+'-'+title,trial)
        check(p)
        save(dest,report)
        print(out.name,sid,flush=True)

if __name__=='__main__':
    if '--build' in sys.argv:assemble()
    with sync_playwright() as pw:
        b=launch(pw)
        for old in [True,False]:
            if '--after' in sys.argv and old or '--before' in sys.argv and not old:continue
            p=page(b)
            capture(p,old)
            p.context.close()
        b.close()

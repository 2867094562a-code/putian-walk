"""Apply a patch against a known source base, merge into the candidate only if every hunk resolves."""
import re,subprocess,sys,tempfile,shutil
from pathlib import Path
patch=Path(sys.argv[1]).resolve();root=Path(sys.argv[2]).resolve()
paths=list(dict.fromkeys(re.findall(r'^\+\+\+ b/(.+)$',patch.read_text(),re.M)))
assert paths and all(p.startswith('src/') and '..' not in Path(p).parts for p in paths)
with tempfile.TemporaryDirectory() as td:
 td=Path(td); t=td/'theirs';t.mkdir()
 for p in paths:
  base=root/p
  if base.exists(): (t/p).parent.mkdir(parents=True,exist_ok=True);shutil.copy2(base,t/p)
 subprocess.run(['git','apply',str(patch)],cwd=t,check=True)
 result={};errors=[]
 for p in paths:
  b=root/p;n=t/p;o=Path(p)
  base=b.read_bytes() if b.exists() else b'';our=o.read_bytes() if o.exists() else b'';new=n.read_bytes()
  if our==base or our==new:result[o]=new
  elif new==base:result[o]=our
  elif all(f.exists() for f in (o,b,n)):
   r=subprocess.run(['git','merge-file','-p','-L','candidate','-L','base','-L','incoming',str(o.resolve()),str(b),str(n)],capture_output=True)
   if r.returncode:
    out=Path('test/output/conflicts')/(o.name+'.merge')
    out.parent.mkdir(parents=True,exist_ok=True);out.write_bytes(r.stdout or r.stderr);errors.append(p)
   else:result[o]=r.stdout
  else:errors.append(p)
 if errors:raise SystemExit('Conflict; no files updated: '+', '.join(errors))
 for o,data in result.items():o.parent.mkdir(parents=True,exist_ok=True);o.write_bytes(data);print('MERGED',o)

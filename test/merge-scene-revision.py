"""Merge a scene's new source onto a staged integration, using the previously applied scene patch as merge base."""
import re,subprocess,sys,tempfile,shutil
from pathlib import Path
owner=Path(sys.argv[1]).resolve()
full=Path(sys.argv[2]).resolve()
base_repo=Path('../putian_v29_review').resolve()
old=[Path(f).resolve() for f in sys.argv[3:]]
paths=list(dict.fromkeys(re.findall(r'^\+\+\+ b/(.+)$',full.read_text(),flags=re.M)))
assert paths and all(p.startswith('src/') and '..' not in Path(p).parts for p in paths)
with tempfile.TemporaryDirectory() as tmp:
 tmp=Path(tmp); ref=tmp/'ref';ref.mkdir()
 shutil.copytree(base_repo/'src',ref/'src')
 for patch in old:
  subprocess.run(['git','apply',str(patch)],cwd=ref,check=True,capture_output=True)
 merged={}
 for rel in paths:
  dst=Path(rel);b=ref/rel;n=owner/rel
  assert n.is_file(),rel
  ours=dst.read_bytes() if dst.exists() else b''
  base=b.read_bytes() if b.exists() else b''
  new=n.read_bytes()
  if rel=='src/field-notes.js' and owner.name=='shaolin-reset-v30':
   merged[dst]=ours # two reviewed per-scene keys grafted above
   continue
  if ours==base or ours==new:
   merged[dst]=new
  elif new==base:
   merged[dst]=ours
  else:
   r=subprocess.run(['git','merge-file','-p','-L','integration','-L','prior scene revision','-L','new scene revision',str(dst.resolve()),str(b),str(n)],capture_output=True)
   if r.returncode:
    reports=Path('test/output/conflicts');reports.mkdir(parents=True,exist_ok=True)
    chk=reports/(dst.name+'.merge');chk.write_bytes(r.stdout or r.stderr)
    print('CONFLICT',rel,chk)
    continue
   merged[dst]=r.stdout
 if len(merged)!=len(paths):raise SystemExit(2)
 for dst,s in merged.items():
  dst.parent.mkdir(parents=True,exist_ok=True);dst.write_bytes(s)
  print('MERGED',dst)

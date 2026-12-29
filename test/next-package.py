"""Compile the offline review and assemble only redistributable project files."""
from pathlib import Path
import base64,hashlib,json,re,sys,zipfile
root=Path(__file__).resolve().parents[1]
out=root/'quality/next'
name='V31.1_山海行记核对.html'
document='docs/v31.1-建议包核对.md'
bundle=root/'走进莆田_V31.1_本地体验包.zip'
def image(f):
    b=f.read_bytes()
    assert b.startswith(b'\xff\xd8') and b.endswith(b'\xff\xd9'),f
    return 'data:image/jpeg;base64,'+base64.b64encode(b).decode()
def make():
    shots={}
    for mode,quality,time in [('day','fine',127),('night','fine',439),('low','low',127)]:
        shots[mode]={}
        for key in ['hall','prince','oct','hex','gallery','pavilion']:
            for detail in ['','-detail']:
                name=key+detail
                shot={}
                for side in ['before','after']:
                    if detail and side=='before' and key not in ('gallery','pavilion'):continue
                    shot[side]=image(out/'compare'/side/f'{quality}-{name}-{time}.jpg')
                shots[mode][name]=shot
    shots['demo']={name:image(out/sub/'touch'/src) for name,sub,src in [
      ('riddle','choices','猜荔枝灯谜.jpg'),('tea','guide','tea.jpg'),
      ('ferry','choices','midpoint.jpg'),('card','guide','all-stamps.jpg')]}
    encoded=json.dumps(shots,ensure_ascii=False,separators=(',',':'))
    assert encoded.count('data:image/jpeg;base64,')==64
    template=(root/'test/next-review.html').read_text(encoding='utf8')
    assert template.count('/*CAPTURES*/')==1
    return template.replace('/*CAPTURES*/',encoded)
def sha(data):return hashlib.sha256(data).hexdigest()
def clean(data):
    assert 'file:///' not in data and not re.search(r'[A-Za-z]:[/\\]{1,2}(Users|走进莆田|wechat)',data,re.I)
review=root/name
if '--reuse' not in sys.argv:
    html=make()
    clean(html)
    review.write_bytes(html.encode())
    print('Updated',review.name,review.stat().st_size,flush=True)
if '--page-only' in sys.argv:sys.exit(0)
intro="""走进莆田 · 山海行记  V31.1 本地预览

请先完整解压。用支持 WebGL 2 的浏览器打开 V31.1_山海行记核对.html。
拖动图片分界线，或在“仅原版”“仅预览”之间切换。点右上角“打开预览”开始游览。

想直接体验，打开 dist/next/index.html。原版位于 dist/index.html。
电脑上 WASD 走动、鼠标环顾、E 互动、空格跳跃。触屏使用左侧摇杆和右侧滑动。
从妈祖祖庙进入，点“手记”展开西轴四处展厅，选一处到门前再向前走。
“手记”还能去下一站车船点、看实景图册和延读、制作纪念卡。寄语保存在本浏览器。
点“？”设置快步、题签和单人自动入座。报站默认字幕，普通话需本机中文语音。
本包供本地单人使用。部分外部资料链接需要联网。模型、班次和线路为漫游创作。

题材取舍与来源见 docs/v31.1-建议包核对.md。图像、音频和许可详见 THIRD_PARTY_NOTICE.md 及 src 目录。
"""
files=[name,document,'dist/index.html','dist/next/index.html','THIRD_PARTY_NOTICE.md',
       'src/photos/attribution-heritage.json','src/photo-plaques.js','src/heritage-media.js']
entries={f:(root/f).read_bytes() for f in files}
assert sha(entries['dist/index.html'])=='746fc40098152df65eaf39cd9afb389cb4a78507b8fe015ff9aeb40619b9816c'
assert b'content="31.1-preview"' in entries['dist/next/index.html']
assert entries[name].count(b'data:image/jpeg;base64,')==64
for b in entries.values():clean(b.decode('utf8'))
entries['先读我.txt']=intro.replace('\n','\r\n').encode('utf-8-sig')
entries['SHA256SUMS.txt']=''.join(f'{sha(data)}  {f}\n' for f,data in entries.items()).encode()
tmp=out/'next-packing.zip'
with zipfile.ZipFile(tmp,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=7) as z:
    for f,data in entries.items():z.writestr(f,data)
with zipfile.ZipFile(tmp) as z:
    assert z.testzip() is None and z.namelist()==list(entries)
    for f,data in entries.items():assert data==z.read(f)
tmp.replace(bundle)
print('Verified',bundle.name,len(entries),'files',bundle.stat().st_size,sha(bundle.read_bytes()))

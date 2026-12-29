"""Render two offline contact sheets from the review sources without cropping game UI."""
import os,json,hashlib
os.environ['PT_COAST']='1'
from v31_common import *
from html import escape
q=OUT
digest=hashlib.sha256((ROOT/'dist/coast/index.html').read_bytes()).hexdigest()
template="""<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><title>走进莆田 · 画面一览</title>
<style>
*{box-sizing:border-box}
body{margin:0;width:1440px;color:#123e38;background:#faf6eb;font:18px/1.5 "Microsoft YaHei",sans-serif}
main{padding:38px 50px 28px}
header,footer,h2,article{display:flex;align-items:center}
header,footer,h2{justify-content:space-between}
header{align-items:flex-end;border-bottom:1px solid #17443955;padding-bottom:21px}
h1,h2,p,figure{margin:0}
h1{font:600 42px/1.25 SimSun,serif;letter-spacing:3px}
h1 b{display:block;color:#9d3b21;font:600 16px/1.4 "Microsoft YaHei",sans-serif;letter-spacing:4px;margin-bottom:7px}
p{text-align:right;font-size:17px;color:#406860;line-height:1.65}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:24px 34px;margin:21px auto 28px}
figure{min-width:0}
h2{font-size:22px;font-weight:600;margin:0 0 10px}
h2 em{color:#a94428;font:italic 22px Georgia,serif;margin-right:12px}
h2 small{font-weight:400;font-size:16px;color:#4a625a}
article{gap:9px;justify-content:center}
img{display:block;min-width:0;width:100%;height:auto;object-fit:contain;border-radius:8px}
.pair img{flex:none}
footer{font-size:16px;padding-top:18px;color:#3f6058;border-top:1px solid #17443955}
footer strong{color:#173d35;font-weight:500;letter-spacing:2px}
</style><main>"""
def make(browser,name,title,callout,entries,notes):
 blocks=[]
 for idx,(head,sub,images) in enumerate(entries,1):
  for src,_ in images:assert (q/src).is_file(),src
  content=''.join(f'<img alt="{escape(head)}" src="{src}" style="width:{width:.3f}px">' for src,width in images)
  blocks.append(f'<figure><h2><span><em>{idx:02d}</em>{head}</span><small>{sub}</small></h2><article class="{"pair" if len(images)>1 else "single"}">{content}</article></figure>')
 html=template+f'<header><h1><b>走进莆田　/　V31.2</b>{title}</h1><p>{callout}</p></header><div class="grid">'+''.join(blocks)+f'</div><footer><strong>莆田六景　·　山海漫游</strong><span>{notes}</span></footer></main></html>'
 pagefile=q/(name+'.html')
 pagefile.write_text(html,encoding='utf8')
 p=browser.new_page(viewport=dict(width=1440,height=880),offline=True)
 p.goto(pagefile.as_uri())
 p.evaluate('Promise.all([...document.images].map(img=>img.decode()).concat([document.fonts.ready]))')
 assert p.evaluate("""()=>document.documentElement.scrollWidth<=1440&&[...document.images].every(i=>i.naturalWidth>100&&i.getBoundingClientRect().right<1392)""")
 p.screenshot(path=q/(name+'.jpg'),full_page=True,quality=94)
 print(name,p.evaluate('[document.body.clientWidth,document.body.clientHeight]'))
 p.close()
def show(browser):
 base=q/'display/r34'
 config=json.loads((base/'native/checks.json').read_text('utf8'))
 hand=json.loads((base/'hand/checks.json').read_text('utf8'))
 assert config['digest']==hand['digest']==digest
 w,h=config['viewports'][0]
 panel=644/(w/h+390/844)
 scenes=[
 ('湄洲妈祖祖庙','白天 · 正殿与石阶',''),
 ('兴化府历史文化街区','夜景 · 古谯楼灯火','-night'),
 ('广化寺与释迦文佛塔','白天 · 五层石塔',''),
 ('仙游九鲤湖','白天 · 观瀑栈桥',''),
 ('木兰陂','白天 · 溪上溢流',''),
 ('莆田南少林寺','夜景 · 山门匾额','-night')]
 views=[]
 for sid,(name,label,suffix) in zip(SCENES,scenes,strict=True):
  views.append((name,label,[(f'display/r34/native/{sid}-{w}x{h}{suffix}.jpg',panel*w/h),
                             (f'display/r34/hand/{sid}-390x844{suffix}.jpg',panel*390/844)]))
 make(browser,'六景横竖屏','六景同看　电脑与手机',
      f'左　Windows 实际浏览器窗口　{w} × {h}<br>右　Chrome 手机竖屏模拟　390 × 844',
      views,'所有画面按原始比例缩放，完整保留游戏界面。其他窗口与空中导览详见核对页。')
def trail(browser):
 cards=[('莆田六景','按参考图重绘海岸与离岛','atlas-final/map-1280-800'),
        ('湄洲岛鸟瞰','旋转和缩放全岛地形','island-release/desktop/pano-1280'),
        ('莲池澳沙滩','铲沙、筑塔、插旗','beach-release/desktop/sand-4'),
        ('海边小憩','在遮阳伞下坐看海潮','beach-release/desktop/sea'),
        ('忠湄轮渡二楼','靠窗入座，点一碗莆田卤面','ferry/desktop/noodles'),
        ('观景甲板','航行中看海岛与尾浪','ferry/desktop/sea-deck')]
 make(browser,'地图与滨海','从莆田六景到海上轮渡','展开六景　→　湄洲妈祖祖庙　→　手记<br>在这里前往全岛、沙滩和码头',
      [(a,b,[(c+'.jpg',653)]) for a,b,c in cards],
      '全岛图提供五处观察点，三处可进入地面漫游。餐厅与游览线路为游戏设计。')
with sync_playwright() as pw:
 browser=launch(pw)
 if 'coast' not in sys.argv:show(browser)
 if 'screens' not in sys.argv:trail(browser)
 browser.close()

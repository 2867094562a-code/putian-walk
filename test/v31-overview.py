"""Render a contact print of six local Three.js frames with their scene times."""
from v31_common import *
import html
rows=[
 ('湄洲妈祖祖庙','天后殿','mazu-portrait','10:14'),
 ('兴化府历史文化街区','古谯楼','xinghua-night','20:38'),
 ('南山广化寺','释迦文佛塔','guanghua-portrait','10:14'),
 ('仙游九鲤湖','峡谷双瀑','jiulihu-portrait','10:14'),
 ('木兰陂','陂墩与护坦','mulan-portrait','10:14'),
 ('莆田南少林寺','石牌坊','shaolin-detail','11:10'),
]
plates=[]
for i,(title,subtitle,key,hour) in enumerate(rows):
    img=OUT/'after'/(key+'.jpg')
    assert img.is_file()
    plates.append(f'<figure><img alt="{title}" src="{html.escape(img.as_uri())}"><figcaption><b>0{i+1}</b><h2>{title}</h2><span>·　{subtitle}</span><time>{hour}</time></figcaption></figure>')
sheet="""<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><title>走进莆田 · 六景实渲预览</title>
<style>
*{box-sizing:border-box;margin:0}body{background:#f6f4ea;color:#163d37;font-family:"Microsoft YaHei",sans-serif}
main{width:1660px;padding:26px 48px 27px}
header,figure figcaption,footer{display:flex;align-items:center}
header{border-bottom:1px solid #becbbd;padding-bottom:22px}
svg{margin-right:19px}
h1,h2{font-family:"Songti SC","Noto Serif CJK SC","SimSun",serif}
h1{font-size:50px;letter-spacing:.115em}
small{font-size:22px;color:#597469;letter-spacing:.19em;padding-left:29px;margin-left:23px;border-left:1px solid #c3caba}
em,time,b{font:italic 21px Georgia}em{margin-left:auto;color:#a7462e;letter-spacing:.07em;font-size:28px}
section{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 20px;margin-top:23px}
figure img{width:100%;aspect-ratio:8/5;display:block;object-fit:contain;border-radius:5px}
figcaption{height:57px}h2{font-size:24px;white-space:nowrap;letter-spacing:.035em}
b{color:#ad4a31;margin-right:13px}time{margin-left:auto;color:#597469;font-size:18px}span{margin-left:10px;white-space:nowrap;color:#657767;font-size:17px}
footer{border-top:1px solid #becbbd;padding-top:18px;margin-top:4px;justify-content:space-between;color:#52695e;font-size:16px;letter-spacing:.1em}
</style>
<main><header><svg viewBox="0 0 40 40" width="57" height="57" fill="none"><rect x="1" y="1" width="38" height="38" rx="7" fill="#ae462c"/><path d="M7 23l9-13 8 12m-5-6 5-8 10 15M7 27q4-4 12-1t14-1m-26 6q5-4 12-1t14-1" stroke="#fcf2d6" stroke-width="1.7" stroke-linecap="round"/></svg>
<h1>走进莆田</h1><small>六景三维漫游</small><em>V31</em></header>
<section>""" + ''.join(plates) + """</section>
<footer>莆田 · 福建<span>Three.js　/　细节画质　/　场景实渲</span></footer>
</main></html>"""
source=OUT/'contact-print.html'
source.write_text(sheet,encoding='utf8')
with sync_playwright() as pw:
    b=launch(pw)
    p=b.new_page(viewport={'width':1660,'height':980},offline=True)
    p.goto(source.as_uri())
    p.wait_for_function('[...document.images].every(i=>i.complete&&i.naturalWidth>0)')
    p.locator('main').screenshot(path=ROOT/'V31_六景实渲预览.jpg',quality=96)
    b.close()

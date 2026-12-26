"""Assemble the local review kit without absolute paths or reference photographs."""
import hashlib
import json
from pathlib import Path
import re
import zipfile

root = Path(__file__).resolve().parents[1]
stage = root / "quality/v31/portable"
stage.mkdir(parents=True, exist_ok=True)
bundle = root / "走进莆田_V31_六景离线包.zip"
name = "V31_六景核对.html"
review = (root / name).read_text(encoding="utf-8")
start = review.index("const scenes=") + len("const scenes=")
scenes, end = json.JSONDecoder().raw_decode(review, start)
assert len(scenes) == 6 and all(len(s["shots"]) == 8 for s in scenes)
assert sum(len(s["photos"]) for s in scenes) == 8
for scene in scenes:
    for photo in scene["photos"]:
        photo["src"] = ""
    for shot in scene["shots"]:
        assert all(shot[side].startswith("data:image/jpeg;base64,") for side in ("before", "after"))
data = json.dumps(scenes, separators=(",", ":"), ensure_ascii=False).replace("<", r"\u003c")
page = review[:start] + data + review[end:]
page = page.replace("实景照片从本机素材盘读取。原图不可用时，右侧显示标有 V31 的另一机位。",
                    "本离线包只含工程实渲图。右侧为 V31 的另一机位。")
assert "file:///" not in page and not re.search(r"[A-Za-z]:[/\\]{1,2}(Users|走进莆田)", page)
intro = """走进莆田 · V31 六景离线包

请先完整解压，再用支持 WebGL 2 的浏览器打开 V31_六景核对.html。
右上角“进入新版”打开 V31 漫游，“原版存档”打开 V30.3 归档。
页面上左右拖动分界，下面的小图可切换 8 个机位。右侧可以放大另一个角度。
本包保留两版共 96 张实渲截图，不包含本机参照照片、照片盘路径或联机服务。

也可直接打开 dist/index.html 离线单人体验。
WASD 行走，鼠标转向，空格跳跃，E 互动。手机用左下角摇杆和右侧滑动。
点右上角的时钟可切换晨曦、晴昼、夕照和夜色。
点“？”查看游览说明。场景画质选择“细节”时开启近景视差，轻量档适合手机。
材质图册位于 art/V31_材质贴图/贴图预览.html，包含 22 组法线和高度图。
图片、音频及其他素材保留各自许可和署名，详见 THIRD_PARTY_NOTICE.md 和 src 目录。
本项目为个人创作，建筑比例、水位和接驳经过艺术处理。
"""
files = ["dist/index.html", "dist/v30.3/index.html", "V31_六景实渲预览.jpg",
         "THIRD_PARTY_NOTICE.md", "src/photos/attribution-heritage.json", "src/heritage-media.js"]
art = root / "art/V31_材质贴图"
files.extend(f.relative_to(root).as_posix() for f in sorted(art.iterdir())
             if f.suffix in (".png", ".js", ".json", ".html"))
assert sum(s.endswith(".png") for s in files) == 44
content = {name: page.encode("utf-8"), "打开说明.txt": intro.encode("utf-8-sig")}
for key in files:
    content[key] = (root / key).read_bytes()
    if key.endswith((".js", ".html", ".json", ".md")):
        assert b"file:///" not in content[key], key
for key, blob in content.items():
    path = stage / key
    path.parent.mkdir(exist_ok=True, parents=True)
    path.write_bytes(blob)
prefix = "走进莆田_V31/"
with zipfile.ZipFile(bundle, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    for key in content:
        z.write(stage / key, prefix + key)
with zipfile.ZipFile(bundle, "r") as z:
    assert set(z.namelist()) == {prefix + key for key in content}
    for key, expected in content.items():
        assert z.read(prefix + key) == expected
print(bundle.name, bundle.stat().st_size, "bytes", len(content), "files",
      hashlib.sha256(bundle.read_bytes()).hexdigest())

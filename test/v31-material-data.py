"""Numerical map checks and offline material catalogue smoke tests."""
import json, os
from pathlib import Path

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
album = root / "art" / "V31_材质贴图"
runtime = root / "src" / "materials" / "v31"
report = root / "quality" / "materials"
report.mkdir(parents=True, exist_ok=True)
maps = json.loads((album / "maps.json").read_text(encoding='utf8'))


def field_check(key, record):
    normal = np.array(Image.open(album / (key + "-Normal-OpenGL.png")))
    height = np.array(Image.open(album / (key + "-Height.png")))
    packed = np.array(Image.open(runtime / (key + ".webp")).convert("RGB"))
    assert packed.shape == normal.shape == (record["H"], record["W"], 3)
    assert height.shape == normal.shape[:2]
    assert abs(height.mean() / 255 - record["mean"]) < .00006 and height.std() > 3
    assert np.array_equal(packed[:, :, 2], height)
    if record["method"] == "procedural":
        assert np.array_equal(packed[:, :, :2], normal[:, :, :2])
    else:
        assert np.array_equal(packed[:, :, 0], height) and np.array_equal(packed[:, :, 1], height)

    # +Y points upward in the material plane, image rows advance downward.
    # Compute independent chart derivatives. Ignore single-pixel boundaries
    # and weight each axis by its energy so straight grains stay meaningful.
    grid = 2 if key in ("paifang", "tower") else 1
    h, w = record["H"] // grid, record["W"] // grid
    scores = []
    for y in range(0, record["H"], h):
        for x in range(0, record["W"], w):
            n = normal[y:y+h, x:x+w].astype(float) - 127.5
            dy, dx = np.gradient(height[y:y+h, x:x+w].astype(float))
            nz = np.maximum(42, n[:, :, 2])
            weights, corrs = [], []
            for g, s in ((dx, -n[:, :, 0]/nz), (dy, n[:, :, 1]/nz)):
                a, b = (v[1:-1, 1:-1].reshape(-1) for v in (g, s))
                corrs.append(np.corrcoef(a, b)[0, 1])
                weights.append(np.mean(b*b))
            scores.append(round(float(np.average(corrs, weights=weights)), 4))
    print(key, scores)
    assert min(scores) > .8, (key, scores)
    return scores


assert len(maps) == 22
scores = {k: field_check(k, m) for k, m in maps.items()}
(report / 'slope-match.json').write_text(json.dumps(scores, indent=2), encoding='utf8')
assert sum(len(v) for v in scores.values()) == 28
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("P2P_BROWSER", r"C:\Program Files\Google\Chrome\Application\chrome.exe"), headless=True)
    for width, height in ((1220, 880), (390, 844)):
        page = browser.new_page(viewport={"width": width, "height": height}, offline=True)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("request", lambda r: errors.append(r.url) if r.url.startswith(("http:", "https:")) else None)
        page.goto((album / "贴图预览.html").as_uri())
        assert page.locator("#grid button").count() == len(maps)
        page.screenshot(path=report / ("catalog-" + str(width) + ".png"), full_page=True)
        area = page.locator('figure .panel').first
        initial = area.screenshot()
        page.locator('input').fill('45')
        assert initial != area.screenshot(), "Changing the light should relight the height field"
        for i, (key, record) in enumerate(maps.items()):
            page.select_option("select", str(i))
            page.evaluate("Promise.all([...document.images].map(img=>img.decode()))")
            assert page.locator('#normal').get_attribute("href") == key + "-Normal-OpenGL.png"
            assert page.locator('#height').get_attribute("href") == key + "-Height.png"
            assert page.locator('#tiling').is_enabled() == record["wrap"]
            assert page.evaluate("document.body.scrollWidth<=innerWidth"), key
            if i == 0:
                page.locator("#tiling").click()
                assert page.locator(".panel img").count() == 12
            if key == 'arch':
                assert page.locator(".panel img").count() == 3
        page.locator('#next').click()
        assert page.locator('select').input_value() == "0"
        page.close()
    browser.close()
assert not errors, errors
print("PASS 22 normal/height pairs, 28 charts and 2 offline viewport tests")

"""Mobilsida till gig 4-PDF: hela mobilsidan (390 bred, dpr 3) renderad vid virtuell tid, delad i två telefonskärmar
mot sidans egen bakgrund, 2000×1500 kant till kant."""
import os, sys, io
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from render import server, open_page, shot, run_to, DT, UT
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFilter

BG = "/tmp/claude-1000/s/490365595142/scratchpad/wellness-img/bgmax.png"
T = 9200  # karusellkort 3 (bioavailability)

s = server()
try:
    with sync_playwright() as p:
        b, pg, cdp = open_page(p, 390, 1420, 3, mobile=True)
        run_to(pg, 0, round(T / DT) + 1); pg.evaluate("__cap.frame()")
        full = Image.open(io.BytesIO(shot(cdp))).convert("RGB")
        b.close()
finally:
    s.terminate()
full.save(os.path.join(UT, "eliasb-wellness-mobil-helsida.png"))
print("helsida", full.size)

W, H = 2000, 1500
bg = Image.open(BG).convert("RGB")
bw, bh = bg.size; nw = round(bh * 4 / 3)
bg = bg.crop(((bw - nw) // 2, 0, (bw - nw) // 2 + nw, bh)).resize((W, H), Image.LANCZOS)
bg = Image.blend(bg, Image.new("RGB", (W, H), (18, 40, 16)), 0.35)

sh_h = 1300; sc = sh_h / 844
sw = round(390 * sc)
fw, fh = full.size
k = fw / 390
screens = [full.crop((0, 0, fw, round(844 * k))), full.crop((0, fh - round(844 * k), fw, fh))]
gap = 110; x0 = (W - (2 * sw + gap)) // 2; y0 = (H - sh_h) // 2
bez = 16; rad = 70
canvas = bg.copy()
for i, scr in enumerate(screens):
    x = x0 + i * (sw + gap)
    # skugga
    sh = Image.new("L", (W, H), 0); ImageDraw.Draw(sh).rounded_rectangle((x - bez, y0 - bez + 30, x + sw + bez, y0 + sh_h + bez + 30), rad + bez, fill=150)
    sh = sh.filter(ImageFilter.GaussianBlur(40))
    canvas.paste(Image.new("RGB", (W, H), (5, 15, 5)), (0, 0), sh)
    # ram
    ImageDraw.Draw(canvas).rounded_rectangle((x - bez, y0 - bez, x + sw + bez, y0 + sh_h + bez), rad + bez, fill=(12, 14, 12))
    m = Image.new("L", (sw, sh_h), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, sw - 1, sh_h - 1), rad, fill=255)
    canvas.paste(scr.resize((sw, sh_h), Image.LANCZOS), (x, y0), m)
out = os.path.join(UT, "eliasb-wellness-mobil-4x3.png")
canvas.save(out); print(out, canvas.size)

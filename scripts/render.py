"""EliasB wellness hero – deterministisk 4K-inspelning (virtuell tid, 60 fps) av den statiska exporten i out/.
  python3 scripts/render.py probe DPR t1 t2 ...       → PNG vid virtuella ms
  python3 scripts/render.py video [START_MS] [END_MS] → 3840×2160 60 fps H.264 (metadata rensad) + förhandsvisning < 30 MB
  python3 scripts/render.py stills                    → 4K 16:9, 4:3 (2880×2160) och mobil (1170×2532)
"""
import base64, os, subprocess, sys, time
from playwright.sync_api import sync_playwright

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIVERR = "/var/home/adblue/Documents/Företaag/Fiverr"
UT = os.path.join(FIVERR, "portfolio-eliasb-wellness")
TMP = "/tmp/claude-1000/s/490365595142/scratchpad/wellness"
FF = os.path.expanduser("~/.local/opt/video-tools/ffmpeg-master-latest-linux64-gpl/bin/ffmpeg")
SHIM = open(os.path.join(D, "scripts", "capture_shim.js"), encoding="utf-8").read()
PORT = 4521
URL = f"http://127.0.0.1:{PORT}/"
FPS = 60
DT = 1000.0 / FPS
os.makedirs(UT, exist_ok=True); os.makedirs(TMP, exist_ok=True)


def server():
    s = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "-d", os.path.join(D, "out")],
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.8)
    return s


def open_page(p, vw, vh, dpr, mobile=False):
    b = p.chromium.launch(channel="chrome", args=["--force-color-profile=srgb", "--hide-scrollbars", "--disable-lcd-text"])
    pg = b.new_page(viewport={"width": vw, "height": vh}, device_scale_factor=dpr, is_mobile=mobile, has_touch=mobile)
    pg.on("pageerror", lambda e: print("PAGEERROR", e, flush=True))
    pg.on("console", lambda m: print("CONSOLE", m.type, m.text, flush=True) if m.type in ("error", "warning") else None)
    pg.add_init_script(SHIM)
    pg.goto(URL, wait_until="load")
    pg.evaluate("document.fonts.ready.then(() => 1)")
    pg.evaluate("Promise.all([...document.images].map(i => i.decode().catch(() => {})))")
    bad = pg.evaluate("[...document.images].filter(i => getComputedStyle(i).display !== 'none' && (!i.complete || !i.naturalWidth)).map(i => i.src)")
    if bad:
        raise SystemExit(f"bilder laddades inte: {bad}")
    # bakgrundsbilder (CSS) – vänta tills de är hämtade
    pg.evaluate("""Promise.all([...document.querySelectorAll('*')].map(e => getComputedStyle(e).backgroundImage)
        .filter(b => b.startsWith('url(')).map(b => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = b.slice(5, -2); })))""")
    time.sleep(0.3)
    pg.evaluate("__cap.sync()")
    cdp = pg.context.new_cdp_session(pg)
    cdp._dims = (vw, vh, dpr)
    return b, pg, cdp


def shot(cdp):
    vw, vh, dpr = cdp._dims
    r = cdp.send("Page.captureScreenshot", {"format": "png", "optimizeForSpeed": True,
                                            "clip": {"x": 0, "y": 0, "width": vw, "height": vh, "scale": dpr}})
    return base64.b64decode(r["data"])


def run_to(pg, k_from, k_to):
    for k in range(k_from, k_to):
        pg.evaluate("t => __cap.advance(t)", k * DT)


def probe(dpr, times):
    s = server()
    try:
        with sync_playwright() as p:
            b, pg, cdp = open_page(p, 1920, 1080, dpr)
            k = 0
            for t in sorted(times):
                kt = round(t / DT)
                run_to(pg, k, kt + 1); k = kt + 1
                pg.evaluate("__cap.frame()")
                open(f"{TMP}/probe-{t:05d}.png", "wb").write(shot(cdp))
                print("probe", t, flush=True)
            b.close()
    finally:
        s.terminate()


def encode_preview(src, out):
    xp = "colorprim=bt709:transfer=bt709:colormatrix=bt709:keyint=120"
    base = [FF, "-y", "-v", "error", "-i", src, "-c:v", "libx264", "-preset", "slow", "-b:v", "6200k", "-maxrate", "9000k",
            "-bufsize", "18000k", "-passlogfile", f"{TMP}/p2", "-profile:v", "high", "-level", "5.2", "-x264-params", xp]
    subprocess.run(base + ["-pass", "1", "-an", "-f", "mp4", "/dev/null"], check=True)
    subprocess.run(base + ["-pass", "2", "-movflags", "+faststart", f"{TMP}/prev-raw.mp4"], check=True)
    sys.path.insert(0, FIVERR)
    from g4_video_edit import strip
    strip(f"{TMP}/prev-raw.mp4", out)
    print(f"FÖRHANDSVISNING {out}  {os.path.getsize(out) / 1048576:.1f} MiB", flush=True)


def video(start_ms, end_ms):
    raw = f"{TMP}/wellness-raw.mp4"
    out = os.path.join(UT, "eljas-eliasb-wellness-4k.mp4")
    enc = subprocess.Popen([FF, "-y", "-v", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "png", "-i", "-",
                            "-vf", "scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p",
                            "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-profile:v", "high", "-level", "5.2",
                            "-x264-params", "colorprim=bt709:transfer=bt709:colormatrix=bt709:keyint=120:aq-mode=3",
                            "-movflags", "+faststart", raw], stdin=subprocess.PIPE)
    s = server()
    try:
        with sync_playwright() as p:
            b, pg, cdp = open_page(p, 1920, 1080, 2)
            k0, k1 = round(start_ms / DT), round(end_ms / DT)
            run_to(pg, 0, k0)
            t0 = time.time()
            for k in range(k0, k1):
                pg.evaluate("t => __cap.advance(t)", k * DT)
                pg.evaluate("__cap.frame()")
                enc.stdin.write(shot(cdp))
                if (k - k0) % 120 == 0:
                    el = time.time() - t0
                    print(f"bildruta {k - k0}/{k1 - k0}  {el:.0f}s", flush=True)
            b.close()
    finally:
        s.terminate()
    enc.stdin.close(); enc.wait()
    sys.path.insert(0, FIVERR)
    from g4_video_edit import strip
    h = strip(raw, out)
    print(f"KLART {out}  {(k1 - k0) / FPS:.2f} s  {os.path.getsize(out) / 1e6:.1f} MB  (hdlr nollade: {h})", flush=True)
    encode_preview(out, os.path.join(UT, "eljas-eliasb-wellness-4k-forhandsvisning.mp4"))


# (namn, viewport, dpr, mobil, virtuell tid i ms)
STILLS = [
    ("4k-formula", 1920, 1080, 2, False, 2600),
    ("4k-bioavailability", 1920, 1080, 2, False, 9200),
    ("4x3-organic", 1440, 1080, 2, False, 5700),
    ("mobil", 390, 844, 3, True, 2600),
]


def stills():
    s = server()
    try:
        for name, vw, vh, dpr, mob, t in STILLS:
            with sync_playwright() as p:
                b, pg, cdp = open_page(p, vw, vh, dpr, mob)
                run_to(pg, 0, round(t / DT) + 1)
                pg.evaluate("__cap.frame()")
                path = os.path.join(UT, f"eliasb-wellness-{name}.png")
                open(path, "wb").write(shot(cdp))
                print(path, flush=True)
                b.close()
    finally:
        s.terminate()


if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "probe":
        probe(float(sys.argv[2]), [int(x) for x in sys.argv[3:]])
    elif mode == "video":
        video(int(sys.argv[2]) if len(sys.argv) > 2 else 900, int(sys.argv[3]) if len(sys.argv) > 3 else 11300)
    elif mode == "stills":
        stills()

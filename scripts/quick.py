import sys, subprocess, time, os
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
O="/tmp/claude-1000/s/490365595142/scratchpad/wellness"; os.makedirs(O,exist_ok=True)
srv=subprocess.Popen([sys.executable,"-m","http.server","4521","--bind","127.0.0.1","-d",os.path.join(D,"out")],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(0.8)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--force-color-profile=srgb","--hide-scrollbars"])
    for name,vw,vh,mob in [("desk",1920,1080,False),("lap",1440,900,False),("tab",820,1180,False),("mob",390,844,True)]:
        pg=b.new_page(viewport={"width":vw,"height":vh},device_scale_factor=1,is_mobile=mob,has_touch=mob)
        logs=[]; pg.on("console",lambda m: logs.append(f"{m.type}: {m.text}") if m.type in ("error","warning") else None); pg.on("pageerror",lambda e: logs.append(f"PAGEERROR {e}"))
        pg.goto("http://127.0.0.1:4521/"); pg.wait_for_timeout(4200)
        pg.screenshot(path=f"{O}/{name}.png", full_page=(name in ("tab","mob")))
        print(name, logs[:5])
        pg.close()
    b.close()
finally:
  srv.terminate()

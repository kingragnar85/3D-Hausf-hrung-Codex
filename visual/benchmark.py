"""Measure real requestAnimationFrame intervals along five camera movements at High."""

import json, os
from pathlib import Path
from statistics import median
from playwright.sync_api import sync_playwright

route = [
    ("Außenanlage", "overview", False),
    ("Poolterrasse", "pool", False),
    ("Wohnraum", "living", False),
    ("Balkonverglasung", "master", False),
    ("Pool bei Nacht", "pool", True),
]
with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=[
            "--enable-unsafe-swiftshader",
            "--use-angle=swiftshader",
            "--disable-dev-shm-usage",
        ],
    )
    page = browser.new_page(
        viewport={"width": 1100, "height": 740}, device_scale_factor=1
    )
    page.goto(os.environ.get("VILLA_URL", "http://127.0.0.1:3000"))
    page.wait_for_function("document.getElementById('loading').hidden", timeout=120000)
    info = page.evaluate("""async()=>{
      const entry=[...document.scripts].find(s=>s.src && new URL(s.src).pathname.endsWith('/main.js'));
      window.a=(await import(entry.src)).app;
      window.views=(await import(new URL('stations.js',entry.src))).sceneById;
      const gl=a.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
      return {gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
        width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,dpr:devicePixelRatio,quality:a.state.quality};
    }""")
    info["browser"] = "Chromium " + browser.version
    info["route"] = []
    for name, view, night in route:
        result = page.evaluate(
            """async ([id,night])=>{
          a.state.night=night;
          if(id==='overview') a.api.overview(); else a.api.place(views[id]);
          const frame=()=>new Promise(requestAnimationFrame);
          const base=id==='overview'?a.state.orbit.theta:a.state.player.yaw;
          for(let i=0;i<8;i++) await frame();
          let prev=await frame();const ms=[];
          for(let i=0;i<24;i++){
            const angle=base+.34*i/23;
            if(id==='overview')a.state.orbit.theta=angle;
            else {
              a.state.player.yaw=angle;
              a.nav.move(a.state.player,-.022*Math.sin(base),-.022*Math.cos(base));
            }
            const now=await frame();ms.push(now-prev);prev=now;
          }
          return ms;
        }""",
            [view, night],
        )
        info["route"].append(
            {
                "name": name,
                "median_ms": round(median(result), 1),
                "p95_ms": round(sorted(result)[22], 1),
                "max_ms": round(max(result), 1),
                "frames_ms": [round(x, 1) for x in result],
            }
        )
        print(name, info["route"][-1]["median_ms"], flush=True)
        if os.environ.get("VILLA_MOTION_DIR"):
            page.locator("#canvas").screenshot(
                path=f"{os.environ['VILLA_MOTION_DIR']}/{view}-{night}.jpg", type="jpeg"
            )
    Path(__file__).with_name("messung.json").write_text(
        json.dumps(info, ensure_ascii=False, indent=2) + "\n"
    )
    browser.close()

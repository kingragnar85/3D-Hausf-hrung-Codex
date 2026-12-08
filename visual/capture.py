"""Reproduce the 960 × 540 browser photographs against npm run dev."""

import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument("edition", choices=["vorher", "nachher"])
parser.add_argument("--url", default="http://127.0.0.1:3000")
args = parser.parse_args()
out = root / "vergleich" / args.edition
out.mkdir(parents=True, exist_ok=True)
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
        viewport={"width": 960, "height": 540}, device_scale_factor=1
    )
    page.on("pageerror", lambda e: print(e, flush=True))
    page.on(
        "console",
        lambda m: print(m.text[:1600], flush=True) if m.type == "error" else None,
    )
    page.goto(args.url)
    page.wait_for_function("document.getElementById('loading').hidden", timeout=120000)
    if args.edition == "nachher":
        for i, shot in enumerate(json.loads((root / "cameras.json").read_text()), 1):
            ident = f"{i:02}"
            page.evaluate("id=>location.hash='motiv='+id", ident)
            page.wait_for_function("id=>document.body.dataset.motiv===id", arg=ident)
            page.evaluate(
                "()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))))"
            )
            page.screenshot(
                path=str(out / f"{ident}.jpg"),
                type="jpeg",
                quality=94,
                style=".photo-exit { visibility:hidden !important }",
            )
            print(i, shot["name"], flush=True)
        browser.close()
        raise SystemExit
    page.evaluate("""async () => {
      const entry = [...document.scripts].find(s=>s.src && new URL(s.src).pathname.endsWith('/main.js'));
      window.app = (await import(entry.src)).app;
      app.renderer.setAnimationLoop(null);
      const canvas = app.renderer.domElement;
      document.body.append(canvas);
      canvas.style.cssText = 'position:fixed;inset:0;width:960px;height:540px;z-index:9999';
      app.renderer.setPixelRatio(1);
      app.renderer.setSize(960,540,false);
    }""")
    for i, shot in enumerate(json.loads((root / "cameras.json").read_text()), 1):
        page.evaluate(
            """s => {
          const {renderer,camera,world} = app;
          renderer.setAnimationLoop(null);
          app.state.night = s.night;
          // Use the ordinary walk state for camera-proximal lighting.
          Object.assign(app.state.player,{x:s.eye[0],z:s.eye[2],level:s.eye[1]>3 && s.eye[1]<7?1:0});
          app.state.mode='walk';
          for(let k=0;k<75;k++)app.step(1/30);
          camera.position.set(...s.eye);
          camera.lookAt(...s.target);
          camera.aspect=16/9;camera.fov=s.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();
          renderer.setPixelRatio(1);renderer.setSize(960,540,false);
          renderer.setAnimationLoop(()=>renderer.render(world.scene,camera));
        }""",
            shot,
        )
        page.evaluate(
            "()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))"
        )
        page.screenshot(path=str(out / f"{i:02}.jpg"), type="jpeg", quality=94)
        print(i, shot["name"], flush=True)
    browser.close()

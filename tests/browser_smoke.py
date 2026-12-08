"""Run against the development server. Requires Python Playwright and a Chromium executable."""

import os
from playwright.sync_api import sync_playwright

base = os.environ.get("VILLA_URL", "http://127.0.0.1:3000")
with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"),
        args=[
            "--enable-unsafe-swiftshader",
            "--use-angle=swiftshader",
            "--disable-dev-shm-usage",
        ],
    )
    page = browser.new_page(viewport={"width": 1100, "height": 730})
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on(
        "response",
        lambda r: errors.append(f"{r.status} {r.url}") if r.status >= 400 else None,
    )
    page.goto(base)
    page.wait_for_function("document.getElementById('loading').hidden")
    # Advance the actual controllers deterministically, independently of software-GPU speed.
    page.evaluate("""async () => {
      const entry = [...document.scripts].find(s=>s.src && new URL(s.src).pathname.endsWith('/main.js'));
      window.a = (await import(entry.src)).app;
      a.renderer.setAnimationLoop(null);
      window.tick = secs => { for(let i=0;i<Math.ceil(secs*30);i++) a.step(1/30); };
      window.draw = () => a.renderer.render(a.world.scene,a.camera);
      window.aim = (x,y,z) => {
        const p=a.state.player,d=a.camera.position.clone().set(x-p.x,y-a.camera.position.y,z-p.z);
        p.yaw=Math.atan2(-d.x,-d.z);p.pitch=Math.atan2(d.y, Math.hypot(d.x,d.z));a.step(0);
      };
      window.project = v => {const ndc=v.clone().project(a.camera), r=document.getElementById('canvas').getBoundingClientRect();
        return [r.left+(ndc.x+1)*.5*r.width,r.top+(1-ndc.y)*.5*r.height];};
      tick(.15);
    }""")
    js = page.evaluate

    def tick(n):
        page.evaluate("n=>tick(n)", n)

    def click(selector):
        page.locator(selector).click()

    def choose(view):
        page.locator("#filters button").first.click()
        click('[data-id="' + view + '"]')
        tick(0.55)

    def quit_home():
        click("#leave")
        click("#yes")
        tick(0.60)

    start = js("a.state.orbit.theta")
    page.mouse.move(350, 200)
    page.mouse.down()
    page.mouse.move(450, 224, steps=6)
    page.mouse.up()
    assert abs(js("a.state.orbit.theta") - start) > 0.2
    page.mouse.down(button="right")
    page.mouse.move(427, 238)
    page.mouse.up(button="right")
    assert js("Math.abs(a.state.orbit.x+.30)>.05")
    r = js("a.state.orbit.radius")
    page.mouse.wheel(0, -120)
    page.wait_for_timeout(120)
    assert js("a.state.orbit.radius") < r
    click("#reset")
    tick(0.1)
    # Choose a visible facade triangle under the pointer, then exercise the persistent hover card.
    hit = js("""()=>{for(const x of [-5.2,.25,5.75]){const v=a.camera.position.clone().set(x,5.95,4.95);
      const screen=project(v);if(screen[1]>114)return screen;} }""")
    page.mouse.move(*hit)
    page.wait_for_timeout(380)
    page.mouse.move(hit[0] + 1, hit[1])
    tick(0.65)
    assert page.locator("dialog").is_visible()
    click("#no")
    tick(0.7)
    assert not page.locator("dialog").is_visible()
    page.mouse.move(25, 92)
    tick(0.12)
    page.mouse.move(*hit)
    tick(0.65)
    assert page.locator("#question").inner_text() == "Haus betreten?"
    click("#yes")
    tick(1.05)
    assert js("a.state.mode") == "walk" and page.locator("#leave").is_visible()
    initial = js("[a.state.player.x,a.state.player.z,a.state.player.yaw]")
    click("#leave")
    click("#no")
    assert initial == js("[a.state.player.x,a.state.player.z,a.state.player.yaw]")
    # Reach and leave every saved interior viewpoint, including garage and balcony.
    for view in [
        "entry",
        "living",
        "bath",
        "guest",
        "garage",
        "master",
        "twin",
        "spa",
        "balcony",
    ]:
        choose(view)
        assert page.locator("#leave").is_visible(), view
        quit_home()
        assert not page.locator("#leave").is_visible(), view
    choose("garden")
    assert js("a.state.mode") == "walk"
    choose("pool")
    assert page.locator("#place-title").inner_text() == "Poolterrasse"
    # Move with a single mouse button, right-hold walking and wheel steps.
    b = page.locator("#dpad button").first.bounding_box()
    page.mouse.move(b["x"] + 8, b["y"] + 8)
    before = js("[a.state.player.x,a.state.player.z]")
    page.mouse.down()
    tick(0.14)
    page.mouse.up()
    assert before != js("[a.state.player.x,a.state.player.z]")
    after = js("[a.state.player.x,a.state.player.z]")
    tick(0.25)
    assert after == js("[a.state.player.x,a.state.player.z]")
    page.mouse.move(320, 230)
    page.mouse.down(button="right")
    tick(0.12)
    page.mouse.up(button="right")
    assert after != js("[a.state.player.x,a.state.player.z]")
    before = js("[a.state.player.x,a.state.player.z]")
    page.mouse.wheel(0, 120)
    page.wait_for_timeout(100)
    tick(0.32)
    assert before != js("[a.state.player.x,a.state.player.z]")
    # Click a visible floor target using the real canvas and a camera aimed from a free point.
    js(
        """()=>{a.api.place({point:[-8.6,10.1],look:[-8.6,11.4]});a.step(0);aim(-8.6,-.003,11.40);}"""
    )
    rect = page.locator("#canvas").bounding_box()
    page.mouse.click(rect["x"] + rect["width"] / 2, rect["y"] + rect["height"] / 2)
    tick(1.7)
    assert abs(js("a.state.player.z") - 11.4) < 0.16, js("a.state.player.z")
    # Actual ray picking of every leaf, both normal actions and the drag/click boundary.
    js("""async()=>{const url=performance.getEntriesByType('resource').find(e=>new URL(e.name).pathname.endsWith('/three.js')).name;
      window.checker=new (await import(url)).Raycaster();}""")
    for part in js("a.world.parts.map(p=>p.id)"):
        for target in [1, 0]:
            result = page.evaluate(
                """([id,target])=>{
              const p=a.api.part(id);if(p.target===target){p.target=1-target; p.update(1-target);}
              const targetPoint=p.pivot.localToWorld(a.camera.position.clone().set(p.width*(p.type==='slider'?.25:.52),p.height*.55,0));
              for(const dist of [1.32,1.05,1.69,.75])for(let i=0;i<20;i++){
                const x=targetPoint.x+dist*Math.cos(i*.314159),z=targetPoint.z+dist*Math.sin(i*.314159);
                if(!a.nav.free(x,z,p.level))continue;
                a.api.place({point:[x,z],level:p.level,look:[targetPoint.x,targetPoint.z]});a.step(0);
                aim(targetPoint.x,targetPoint.y,targetPoint.z);
                const candidate=project(targetPoint),camera=a.camera;
                const origin=camera.position.clone(),dir=targetPoint.clone().sub(origin).normalize();
                // Check the frontmost surface from each candidate position.
                const checker=window.checker;
                checker.set(origin,dir);
                const h=checker.intersectObjects(a.world.pickables,false)[0];
                if(h?.object.userData.part===p&&h.distance<2.6)return candidate;
              }
              return null;
            }""",
                [part, target],
            )
            assert result, (part, target, "kein Sichtkontakt")
            page.mouse.move(*result)
            if part == "entry" and target == 1:
                page.mouse.down()
                page.mouse.move(result[0] + 14, result[1])
                page.mouse.up()
                assert js("a.api.part('entry').target") == 0
                js("a.state.player.yaw+=14*.0041;a.step(0)")
            page.mouse.click(*result)
            assert page.evaluate("id=>a.api.part(id).target", part) == target, (
                part,
                target,
            )
            tick(1.75)
    # Stairs from both levels via the same stable hover handler.
    for up in [True, False]:
        js(
            """up=>{a.api.place(up?{point:[-3.63,1.56],look:[-5.2,1.48]}:{point:[-4.86,-2.05],level:1,look:[-5.16,-1.75]});
            a.step(0); if(up)aim(-5.22,1.00,1.52);else aim(-5.15,3.265,-1.76);}""",
            up,
        )
        r = page.locator("#canvas").bounding_box()
        page.mouse.move(60, 125)
        tick(0.02)
        page.mouse.move(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2)
        tick(0.70)
        assert page.locator("dialog").is_visible(), ("Treppe", up)
        click("#yes")
        tick(0.8)
        assert js("a.state.player.level") == int(up)
    quit_home()
    click("#switch-mode")
    tick(0.55)
    # Complete tour, cancellation, re-entry and state preservation.
    click("#demo")
    tick(0.85)
    click("#demo")
    assert not js("a.state.demo")
    click("#demo")
    tick(14)
    click("#night")
    tick(2)
    assert js("a.state.night && a.state.demo")
    click("#full")
    assert js("!!document.fullscreenElement")
    click("#full")
    assert not js("!!document.fullscreenElement")
    indexes = js("""()=>{const seen=new Set();let seconds=0;
      while(a.state.demo && seconds<410){seen.add(a.demo.index);tick(.2);seconds+=.2;}
      return [Array.from(seen),seconds,a.state.demo,a.state.mode];}""")
    print("Demo", indexes, flush=True)
    assert indexes[0][-1] == 17 and not indexes[2] and indexes[3] == "overview"
    for station in [2, 9, 16]:
        click("#demo")
        js(
            """station=>{for(let i=0;i<5500&&a.state.demo&&a.demo.index<station;i++)a.step(.06);}""",
            station,
        )
        assert js("a.demo.index") == station
        click("#demo")
        assert not js("a.state.demo")
        before = js(
            "[a.state.mode,a.state.player.x,a.state.player.z,a.state.player.yaw,a.state.orbit.theta]"
        )
        tick(1)
        assert before == js(
            "[a.state.mode,a.state.player.x,a.state.player.z,a.state.player.yaw,a.state.orbit.theta]"
        )
    click("#day")
    click("#help")
    assert page.locator("dialog").is_visible()
    for quality, shadow, side in [
        ("standard", 1024, 320),
        ("ultra", 4096, 1024),
        ("high", 2048, 512),
    ]:
        page.select_option("#quality", quality)
        result = js("""()=>[a.state.quality,
            a.world.scene.children.find(x=>x.isDirectionalLight).shadow.mapSize.x,
            ...a.world.reflections.map(x=>x.getRenderTarget().width)]""")
        assert result == [quality, shadow, side, side, side], result
    click("#yes")
    page.set_viewport_size({"width": 750, "height": 600})
    js("draw()")
    assert not errors, errors
    print(
        "Chromium",
        browser.version,
        "– Maussteuerung, Standpunkte, Öffnungen, Dialoge, Vollbild und Demo geprüft.",
        flush=True,
    )
    browser.close()

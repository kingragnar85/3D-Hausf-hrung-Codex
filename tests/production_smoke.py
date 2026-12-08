"""Browserprüfung für einen laufenden statischen Build. VILLA_URL endet mit einem Schrägstrich."""

from playwright.sync_api import sync_playwright
from statistics import median
import os

base = os.environ.get("VILLA_URL", "http://127.0.0.1:4174/villa/")

with sync_playwright() as pw:
    b = pw.chromium.launch(
        executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"),
        args=[
            "--enable-unsafe-swiftshader",
            "--use-angle=swiftshader",
            "--disable-dev-shm-usage",
        ],
    )
    page = b.new_page(viewport={"width": 1280, "height": 720})
    errors = []
    paths = set()
    page.on(
        "console",
        lambda msg: errors.append(msg.text[:600]) if msg.type == "error" else None,
    )
    page.on("pageerror", lambda e: errors.append(str(e)))

    def response(r):
        paths.add(r.url)
        if r.status >= 400:
            errors.append(str(r.status) + " " + r.url)

    page.on("response", response)
    page.goto(base, wait_until="networkidle", timeout=90000)
    page.wait_for_function("document.getElementById('loading').hidden")
    assert (
        page.locator("#filters button").count() == 4
        and page.locator(".view").count() == 13
    )
    assert all(u.startswith(base) for u in paths), paths
    times = page.evaluate("""()=>new Promise(resolve=>{let samples=[],last=0;function frame(t){if(last)samples.push(t-last);last=t;
 if(samples.length===15)resolve(samples);else requestAnimationFrame(frame);}requestAnimationFrame(frame);})""")
    print(
        "Chromium",
        b.version,
        "Fenster 1280x720, Zeichenfläche",
        page.locator("#canvas").evaluate("(canvas)=>[canvas.width,canvas.height]"),
        "Median Frame ms",
        round(median(times), 1),
        flush=True,
    )

    page.click("#help")
    page.select_option("#quality", "eco")
    page.click("#yes")
    page.click("#switch-mode")
    page.wait_for_function(
        "document.getElementById('mode-label').textContent.includes('Rundgang')"
    )
    page.click('[data-id="master"]')
    page.wait_for_function(
        "document.getElementById('place-title').textContent==='Hauptschlafzimmer'"
    )
    page.click("#night")
    page.wait_for_timeout(600)
    page.click("#leave")
    page.click("#no")
    assert page.locator("#place-title").inner_text() == "Hauptschlafzimmer"
    page.click("#leave")
    page.click("#yes")
    page.wait_for_function("document.getElementById('leave').hidden")
    page.click("#demo")
    page.wait_for_function("document.getElementById('demo-info').hidden===false")
    page.click("#full")
    assert page.evaluate("!!document.fullscreenElement")
    page.keyboard.press("Escape")
    page.wait_for_timeout(250)
    esc = not page.evaluate("!!document.fullscreenElement")
    assert esc
    page.click("#demo")
    assert page.locator("#demo-info").is_hidden()
    page.set_viewport_size({"width": 650, "height": 600})
    page.click("#help")
    page.click("#yes")
    print(
        "Escape verließ natives Vollbild:",
        esc,
        "Ressourcen:",
        len(paths),
        "Fehler:",
        errors,
        flush=True,
    )
    assert not errors, errors
    b.close()

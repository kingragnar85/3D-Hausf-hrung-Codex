"""Prüft die ausgelieferte ZIP offline. Optional in einem Dokument mit isoliertem Ursprung."""

import argparse
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument(
    "archive",
    nargs="?",
    type=Path,
    default=Path("build/offline/Villa-Kreta-Offline.zip"),
)
parser.add_argument(
    "--isolated-document",
    action="store_true",
    help="Für Browser, deren Administrator lokale Dateiadressen sperrt.",
)
args = parser.parse_args()

with (
    TemporaryDirectory(prefix="Villa Kreta – ") as folder,
    ZipFile(args.archive) as archive,
    sync_playwright() as pw,
):
    assert archive.testzip() is None
    entry = Path(folder) / "index.html"
    entry.write_bytes(archive.read("index.html"))
    browser = pw.chromium.launch(
        executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"),
        args=[
            "--enable-unsafe-swiftshader",
            "--use-angle=swiftshader",
            "--disable-dev-shm-usage",
        ],
    )
    context = browser.new_context(offline=True, viewport={"width": 900, "height": 650})
    page = context.new_page()
    errors, unexpected = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on(
        "console",
        lambda msg: errors.append(msg.text[:240]) if msg.type == "error" else None,
    )

    def check_request(request):
        if request.url != entry.as_uri() and request.url.startswith(
            ("file:", "http:", "https:")
        ):
            unexpected.append(request.url[:200])

    context.on("request", check_request)
    if args.isolated_document:
        page.set_content(
            '<iframe id="villa" name="villa" sandbox="allow-scripts" style="border:0;width:98vw;height:97vh"></iframe>'
        )
        page.locator("#villa").evaluate(
            "(frame, html) => {frame.srcdoc = html}", entry.read_text()
        )
        frame = page.frame(name="villa")
        frame.wait_for_function(
            "location.href === 'about:srcdoc' && window.origin === 'null'"
        )
    else:
        page.goto(entry.as_uri())
        frame = page.main_frame

    frame.wait_for_function(
        "document.querySelector('#loading')?.hidden === true", timeout=60000
    )
    assert frame.locator(".view").count() == 13
    frame.wait_for_function(
        "Array.from(document.querySelectorAll('img')).every(im => im.complete && im.naturalWidth > 0)"
    )
    assert frame.evaluate(
        "getComputedStyle(document.body).fontFamily.includes('DM Sans')"
    )
    assert frame.evaluate(
        "() => !!document.querySelector('#canvas').getContext('webgl2')"
    )
    frame.evaluate("document.fonts.ready")
    assert frame.evaluate(
        "Array.from(document.fonts).some(f => f.family.includes('DM Sans') && f.status === 'loaded')"
    )

    frame.locator("#night").click()
    frame.wait_for_function(
        "document.querySelector('#night').getAttribute('aria-pressed') === 'true'"
    )
    frame.locator('[data-id="master"]').click()
    frame.wait_for_function(
        "document.querySelector('#place-title').textContent === 'Hauptschlafzimmer'"
    )
    frame.locator("#leave").click()
    frame.locator("#yes").click()
    frame.wait_for_function("document.querySelector('#leave').hidden")
    frame.locator("#demo").click()
    frame.wait_for_function("!document.querySelector('#demo-info').hidden")
    frame.locator("#demo").click()
    assert frame.locator("#demo-info").is_hidden()
    assert not errors, errors
    assert not unexpected, unexpected
    mode = "isoliertes Dokument" if args.isolated_document else "lokale Datei"
    print(
        f"Chromium {browser.version} · {mode} · Villa, Bilder, Schrift, Nacht, Raumwechsel und Demo ohne externe Ressourcen geprüft."
    )
    browser.close()

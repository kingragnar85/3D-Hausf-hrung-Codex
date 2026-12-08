"""Build the static comparison gallery and the downloadable ten-page PDF."""

from pathlib import Path
import json
from PIL import Image, ImageOps
from reportlab import rl_config
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor

root = Path(__file__).resolve().parent
repo = root.parent
shots = json.loads((root / "cameras.json").read_text())
ref_dir = root / "vergleich/referenz"
ref_dir.mkdir(exist_ok=True)
dest = repo / "downloads/Villa-Kreta-Bildvergleich.pdf"
rl_config.useA85 = False
pdf = Canvas(str(dest), pagesize=(652, 1222), pageCompression=1, invariant=1)
pdf.setTitle("Villa Kreta · Die zehn Bildvergleiche")
sections = []
for number, shot in enumerate(shots, 1):
    key = f"{number:02}"
    ref = next(repo.glob(f"*-{shot['ref']}.png"))
    ImageOps.fit(Image.open(ref).convert("RGB"), (960, 540)).save(
        ref_dir / (key + ".jpg"), quality=91
    )
    cards = []
    pdf.setFillColor(HexColor("#153f38"))
    pdf.setFont("Helvetica-Bold", 22)
    pdf.drawString(26, 1180, f"{key}    {shot['name']}")
    for row, (folder, label) in enumerate(
        [("vorher", "Vorher"), ("nachher", "Überarbeitet"), ("referenz", "Referenz")]
    ):
        src = f"vergleich/{folder}/{key}.jpg"
        cards.append(
            f'<figure><figcaption>{label}</figcaption><a href="{src}"><img width="960" height="540" loading="lazy" src="{src}" alt="{shot["name"]}, {label}"></a></figure>'
        )
        top = 1140 - row * 370
        pdf.setFillColor(HexColor("#334d45"))
        pdf.setFont("Helvetica", 12)
        pdf.drawString(26, top, label)
        pdf.drawImage(str(root / src), 26, top - 346, width=600, height=337.5)
    pdf.setFont("Helvetica", 9)
    pdf.drawString(
        26,
        20,
        f"Villa Kreta   /   Browseraufnahmen 960 × 540   /   Referenzbild {shot['ref']}",
    )
    pdf.showPage()
    sections.append(
        f'<section id="motiv-{key}"><div class="section-title"><h2>{key} · {shot["name"]}</h2><a href="../dist/#motiv={key}">Standpunkt in 3D öffnen ↗</a></div><div class="pictures">{"".join(cards)}</div></section>'
    )
pdf.save()
(root / "index.html").write_text(
    """<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Villa Kreta · Bildvergleich</title>
<style>
@font-face{font-family:DM Sans;src:url('../dist/assets/__BODY_FONT__')}
*{box-sizing:border-box}body{margin:0;background:#f5f2e9;color:#203b34;font:16px/1.45 'DM Sans',system-ui,sans-serif}
main{max-width:1800px;margin:auto;padding:clamp(18px,3vw,52px)}header{border-bottom:1px solid #bbc6b8;padding-bottom:24px}
h1,h2{font-family:Georgia,serif;font-weight:400;margin:0}h1{font-size:clamp(34px,4vw,70px)}h2{font-size:clamp(21px,2.1vw,36px)}
p{max-width:76ch}nav{display:flex;gap:12px 24px;flex-wrap:wrap}a{color:#215b49;text-underline-offset:3px}
section{margin:32px 0 42px}.section-title{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 12px}
.pictures{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}figure{margin:0}figcaption{font-size:.86rem;margin:0 0 6px;color:#405c50}
img{display:block;width:100%;height:auto}figure a{display:block}a:focus-visible{outline:3px solid #217562;outline-offset:3px}
@media(max-width:740px){.pictures{grid-template-columns:1fr;gap:14px}section{border-bottom:1px solid #bbc6b8;padding-bottom:24px}}
</style></head><body><main><header><h1>Villa Kreta im Vergleich</h1>
<p>Die beiden Browseraufnahmen zeigen den gleichen Kamerastandpunkt. Das dritte Bild ist die zugehörige Vorlage. Jedes Bild lässt sich in voller Größe öffnen.</p>
<nav><a href="../dist/">Hausführung öffnen</a><a href="../downloads/Villa-Kreta-Bildvergleich.pdf" download>Bildvergleich als PDF</a>
<a href="https://github.com/kingragnar85/3D-Hausf-hrung-Codex/blob/main/visual/README.md">Technik und Messwerte</a></nav></header>""".replace(
        "__BODY_FONT__",
        next((repo / "dist/assets").glob("dm-sans-latin-400-normal-*.woff2")).name,
    )
    + "\n".join(sections)
    + "</main></body></html>\n"
)

"""Pack Blender's linear RGB probe data into a lossless slice atlas."""

import sys
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1]
src = Image.frombytes(
    "RGB", (120, 3000), (Path(sys.argv[1]) / "light.raw").read_bytes()
)
dst = Image.new("RGB", (720, 500))
for k in range(30):
    dst.paste(src.crop((0, k * 100, 120, k * 100 + 100)), (k % 6 * 120, k // 6 * 100))
dst.save(root / "public/textures/irradiance.png", optimize=True)

floor = Image.frombytes(
    "RGB", (600, 500), (Path(sys.argv[1]) / "contact.raw").read_bytes()
)
floor.save(root / "public/textures/floor-contact.png", optimize=True)

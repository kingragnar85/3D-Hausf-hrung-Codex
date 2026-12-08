"""Run inside Blender with --python bake-light.py -- TEMP, after bake-geometry.mjs TEMP."""

import array, json, math, sys
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree

temp = Path(sys.argv[-1])
vertices = array.array("f")
with (temp / "triangles.raw").open("rb") as f:
    vertices.frombytes(f.read())
pts = list(zip(vertices[::3], vertices[1::3], vertices[2::3]))
tree = BVHTree.FromPolygons(
    pts, [(i, i + 1, i + 2) for i in range(0, len(pts), 3)], all_triangles=True
)
lamps = json.loads((temp / "lamps.json").read_text())
nx, nz, ny = 120, 100, 30
data = bytearray(nx * nz * ny * 3)
directions = []
for i in range(36):
    h = (i + 0.5) / 18 - 1
    r = math.sqrt(1 - h * h)
    angle = i * 2.399963
    directions.append(Vector((r * math.cos(angle), h, r * math.sin(angle))))
for j in range(nz):
    z = -9.5 + (j + 0.5) * 0.25
    for i in range(nx):
        x = -15 + (i + 0.5) * 0.25
        nearby = [
            (Vector((a, b, c)), p)
            for a, b, c, p in lamps
            if (a - x) ** 2 + (c - z) ** 2 < 32
        ]
        for k in range(ny):
            y = (k + 0.5) * 0.25
            org = Vector((x, y, z))
            sky = 0
            access = 0
            warm = 0
            for d in directions:
                _, _, _, t = tree.ray_cast(org, d, 13)
                access += 1 if t is None else min(1, t / 0.91)
                if d.y > 0:
                    sky += 1 if t is None else min(0.37, t * 0.033)
            for pos, power in nearby:
                delta = pos - org
                dist = delta.length
                if dist > 5.6 or dist < 0.001:
                    continue
                _, _, hit, _ = tree.ray_cast(
                    org, delta.normalized(), max(0.002, dist - 0.11)
                )
                if hit is None:
                    # Up/down facade washes, downward ceiling light and tree uplights.
                    cone = 1
                    if pos.z > 4.9 and abs(pos.z - 5.29) < 0.09 and pos.y > 1.8:
                        cone = 0.22 + 1.15 * abs(delta.y / dist) ** 1.8
                    elif pos.y % 3.25 > 2.65:
                        cone = 0.3 + 0.85 * max(0, delta.y / dist)
                    warm += power * 0.14 * cone / (0.4 + dist * dist)
            idx = 3 * ((k * nz + j) * nx + i)
            data[idx : idx + 3] = bytes(
                (
                    round(255 * sky / 18),
                    round(255 * access / 36),
                    round(255 * (1 - math.exp(-warm * 0.91))),
                )
            )
(temp / "light.raw").write_bytes(data)

# Finer hemispherical sampling close to the floors retains chair-leg and bed contacts.
floor_w, floor_h = 600, 500
floor_data = bytearray([255]) * (floor_w * floor_h * 3)
rays = []
for i in range(32):
    v = (i + 0.5) / 32
    r = math.sqrt(v)
    rays.append(
        Vector(
            (r * math.cos(i * 2.399963), math.sqrt(1 - v), r * math.sin(i * 2.399963))
        )
    )
for j in range(floor_h):
    z = -9.5 + (j + 0.5) / 20
    for i in range(floor_w):
        x = -15 + (i + 0.5) / 20
        for level in range(2):
            if level and (abs(x) > 6.3 or z > 6.9 or z < -5.0):
                continue
            origin = Vector((x, level * 3.25 + 0.039, z))
            vis = 0
            for ray in rays:
                _, _, _, t = tree.ray_cast(origin, ray, 1.08)
                vis += 1 if t is None else min(1, (t / 1.08) ** 0.72)
            floor_data[3 * (j * floor_w + i) + level] = round(255 * vis / len(rays))
(temp / "contact.raw").write_bytes(floor_data)

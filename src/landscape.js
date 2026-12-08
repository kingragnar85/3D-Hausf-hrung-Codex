import * as T from "three";
import { poolSurface } from "./reflections.js";
import { cushion } from "./upholstery.js";
import { randomSeed } from "./world.js";

const leafGeo = new T.IcosahedronGeometry(0.5, 0);
const spray = new T.PlaneGeometry(1, 1);
// Tapered, spiral-fluted olive wood, shared by every woody branch.
function trunkShape() {
  const geo = new T.CylinderGeometry(0.28, 0.5, 1, 16, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) + 0.5,
      x = pos.getX(i),
      z = pos.getZ(i);
    const a = Math.atan2(z, x);
    const groove =
      1 + 0.135 * Math.sin(5 * a + 2.6 * y) + 0.085 * Math.cos(3 * a - 4 * y);
    pos.setXYZ(
      i,
      x * groove + 0.115 * Math.sin(y * 4.3),
      y - 0.5,
      z * groove + 0.074 * Math.sin(y * 5.2),
    );
  }
  geo.computeVertexNormals();
  return geo;
}
const trunkGeo = trunkShape();
const branchGeo = new T.CylinderGeometry(0.34, 0.5, 1, 7);
export function landscape(w) {
  const rand = randomSeed(1938),
    range = (a, b) => a + (b - a) * rand();
  const { box, add, block } = w,
    outside = { tag: "scenery" },
    ground = { tag: "floor" };
  // Split the ground slab around the 8 x 4 m excavated basin.
  function groundRect(x1, z1, x2, z2) {
    box(
      (x1 + x2) / 2,
      -0.84,
      (z1 + z2) / 2,
      x2 - x1,
      1.48,
      z2 - z1,
      "grass",
      ground,
    );
  }
  groundRect(-15.15, -10, 14.15, 7.18);
  groundRect(-15.15, 11.18, 14.15, 17);
  groundRect(-15.15, 7.18, 4.14, 11.18);
  groundRect(12.14, 7.18, 14.15, 11.18);
  box(-8.57, -0.054, 9.54, 5.25, 0.1, 9.68, "paving", ground);
  box(-4.81, -0.055, 9.57, 2.1, 0.1, 9.7, "paving", ground);
  box(-6.07, -0.066, 6.11, 2.38, 0.096, 2.31, "paving", ground);
  box(-8.03, -0.051, -3.62, 4.22, 0.1, 4.46, "paving", ground);
  box(0.51, -0.055, 6.31, 11.44, 0.101, 3.05, "paving", ground);
  // Four copings frame a recessed water plane; decking never crosses the basin.
  const X = 8.14,
    Z = 9.18,
    pw = 8,
    pd = 4;
  for (const z of [6.3, 12.06])
    box(X, -0.055, z, 10.48, 0.1, 1.76, "paving", ground);
  for (const x of [3.51, 12.77])
    box(x, -0.055, Z, 1.26, 0.1, 4, "paving", ground);
  for (const z of [Z - pd / 2, Z + pd / 2])
    box(X, 0.055, z, pw + 0.36, 0.15, 0.2, "paving");
  for (const x of [X - pw / 2, X + pw / 2])
    box(x, 0.055, Z, 0.2, 0.15, pd, "paving");
  block(
    0,
    X - pw / 2 - 0.08,
    Z - pd / 2 - 0.08,
    X + pw / 2 + 0.08,
    Z + pd / 2 + 0.08,
  );
  const water = poolSurface(w, pw, pd, X, Z);
  box(X, -1.45, Z, pw, 0.12, pd, "tile");
  for (const z of [Z - pd / 2, Z + pd / 2])
    box(X, -0.68, z, pw, 1.43, 0.12, "tile");
  for (const x of [X - pw / 2, X + pw / 2])
    box(x, -0.68, Z, 0.12, 1.43, pd, "tile");
  for (let i = 0; i < 3; i++)
    box(
      11.9 - i * 0.24,
      -0.84 - i * 0.15,
      10.48,
      0.46,
      1.18 - i * 0.28,
      1.18,
      "tile",
    );
  for (const x of [5.21, 7.99, 10.77]) {
    add("cylinder", x, -0.53, 7.249, 0.2, 0.027, 0.2, "rail", {
      rot: [Math.PI / 2, 0, 0],
    });
    add("cylinder", x, -0.53, 7.267, 0.154, 0.018, 0.154, "aqua", {
      rot: [Math.PI / 2, 0, 0],
    });
  }
  // Pergola with deep beams, repeated battens and a six-place dining table.
  for (const x of [-1.76, 4.82])
    for (const z of [5.03, 7.73]) {
      box(x, 1.48, z, 0.19, 2.96, 0.19, "teak");
      block(0, x - 0.1, z - 0.1, x + 0.1, z + 0.1);
    }
  for (const z of [5.02, 7.73]) box(1.53, 2.91, z, 7.02, 0.23, 0.18, "teak");
  for (let i = 0; i < 24; i++)
    box(-1.88 + i * 0.296, 3.066, 6.37, 0.092, 0.13, 3.19, "teak");
  for (let i = 0; i < 7; i++)
    add("round", 1.38, 0.78, 6.18 + i * 0.119, 2.32, 0.074, 0.114, "teak");
  add("bowl", 1.41, 0.822, 6.52, 0.38, 0.085, 0.38, "pot");
  block(0, 0.22, 6.12, 2.54, 6.96);
  for (const x of [0.53, 2.23]) box(x, 0.39, 6.54, 0.115, 0.76, 0.62, "teak");
  for (let i = 0; i < 3; i++)
    for (const side of [-1, 1]) {
      const x = 0.53 + i * 0.85,
        z = 6.54 + side * 0.68;
      box(x, 0.46, z, 0.51, 0.1, 0.47, "teak");
      add(cushion, x, 0.535, z, 0.48, 0.105, 0.46, "linen");
      for (let j = 0; j < 3; j++)
        box(x, 0.65 + j * 0.076, z + side * 0.21, 0.48, 0.058, 0.045, "teak");
      for (const dx of [-0.199, 0.199])
        box(x + dx, 0.65, z + side * 0.21, 0.041, 0.44, 0.038, "teak");
      for (const dx of [-0.18, 0.18])
        for (const dz of [-0.16, 0.16])
          box(x + dx, 0.23, z + dz, 0.048, 0.43, 0.048, "teak");
      block(0, x - 0.26, z - 0.23, x + 0.26, z + 0.23);
    }
  for (const x of [5.2, 7.28, 9.36, 11.44]) {
    const z = 12.02;
    box(x, 0.26, z, 0.81, 0.13, 1.76, "teak");
    add(cushion, x, 0.37, z - 0.23, 0.76, 0.12, 1.21, "linen");
    add(cushion, x, 0.59, z + 0.55, 0.76, 0.12, 0.87, "linen", {
      rot: [-0.57, 0, 0],
    });
    for (const dx of [-0.3, 0.3])
      for (const dz of [-0.62, 0.62])
        box(x + dx, 0.14, z + dz, 0.088, 0.27, 0.088, "teak");
    for (const dx of [-0.31, 0.31]) {
      box(x + dx, 0.49, z + 0.54, 0.062, 0.07, 0.87, "teak", {
        rot: [-0.57, 0, 0],
      });
      add("cylinder", x + dx, 0.13, z + 0.72, 0.21, 0.057, 0.21, "teak", {
        rot: [0, 0, Math.PI / 2],
      });
    }
    block(0, x - 0.42, z - 0.86, x + 0.42, z + 0.91);
  }
  for (const x of [-3.88, -1.7, 4.79]) {
    box(x, 2.17, 4.97, 0.13, 0.31, 0.14, "bronze");
    box(x, 2.04, 5.012, 0.11, 0.064, 0.13, "glow");
    w.fixtures.push([x, 2.14, 5.3, 8]);
  }
  for (const x of [-10.99, -6.27, -5.27]) {
    box(x, 1.86, 4.95, 0.137, 0.315, 0.14, "bronze");
    box(x, 1.996, 4.974, 0.114, 0.028, 0.125, "glow");
    box(x, 1.722, 4.974, 0.114, 0.028, 0.125, "glow");
    w.fixtures.push([x, 1.86, 5.27, 8]);
  }
  for (const x of [-1.53, 4.61]) {
    box(x, 2.78, 7.63, 0.18, 0.055, 0.12, "glow");
    w.fixtures.push([x, 2.66, 7.59, 4]);
  }
  for (const x of [-11.16, -6.29, -5.44, -3.82]) {
    box(x, 1.47, 14.666, 0.159, 0.28, 0.1, "bronze");
    box(x, 1.47, 14.722, 0.105, 0.163, 0.025, "glow");
    box(x, 1.47, 14.737, 0.124, 0.026, 0.029, "bronze");
    w.fixtures.push([x, 1.46, 14.1, 5]);
  }
  for (const [x, z] of [
    [-5.97, 11],
    [-5.97, 8],
    [2.98, 10.5],
    [12.68, 6.21],
    [-12.02, 5.43],
    [2.61, 12.84],
  ]) {
    box(x, 0.31, z, 0.1, 0.62, 0.1, "bronze");
    box(x, 0.58, z, 0.105, 0.1, 0.105, "glow");
    w.fixtures.push([x, 0.72, z, 5]);
  }
  function stick(a, b, r, mat = "bark") {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...b),
      dir = B.clone().sub(A);
    const rotation = new T.Euler().setFromQuaternion(
      new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        dir.clone().normalize(),
      ),
    );
    add(
      r > 0.25 ? trunkGeo : branchGeo,
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      (a[2] + b[2]) / 2,
      r,
      dir.length(),
      r,
      mat,
      { ...outside, rot: [rotation.x, rotation.y, rotation.z] },
    );
  }
  function tree(x, z, s, orange = false, collides = true) {
    const y0 = -0.06;
    const trunk = [x + s * 0.1, s * 1.28, z + s * 0.05];
    const fork = [x - s * 0.1, s * 0.7, z + s * 0.04];
    stick([x, y0, z], fork, s * (orange ? 0.37 : 0.56));
    stick(fork, trunk, s * (orange ? 0.3 : 0.43));
    if (!orange)
      for (let j = 0; j < 4; j++) {
        const a = j * 1.63;
        stick(
          [x + Math.sin(a) * s * 0.38, y0, z + Math.cos(a) * s * 0.36],
          fork,
          s * 0.21,
        );
      }
    if (collides)
      block(0, x - s * 0.18, z - s * 0.18, x + s * 0.18, z + s * 0.18);
    for (let i = 0; i < 8; i++) {
      const a = i * 2.39 + range(-0.3, 0.3),
        r = range(0.61, 1.13) * s;
      const tip = [
        x + Math.cos(a) * r,
        s * range(1.73, 2.73),
        z + Math.sin(a) * r,
      ];
      const elbow = [
        x + Math.cos(a + 0.29) * r * 0.6,
        s * range(1.32, 1.65),
        z + Math.sin(a + 0.29) * r * 0.6,
      ];
      stick(i % 3 === 0 ? fork : trunk, elbow, s * 0.23);
      stick(elbow, tip, s * 0.145);
      for (let j = 0; j < 4; j++) {
        const angle = range(0, 6.28),
          dx = Math.cos(angle) * s * 0.48,
          dz = Math.sin(angle) * s * 0.48;
        const cx = tip[0] + dx,
          cy = tip[1] + range(0.11, 0.56) * s,
          cz = tip[2] + dz;
        stick(tip, [cx, cy, cz], s * 0.06);
        for (let l = 0; l < 7; l++) {
          const ox = cx + range(-0.49, 0.49) * s,
            oy = cy + range(-0.23, 0.26) * s,
            oz = cz + range(-0.47, 0.47) * s;
          add(
            spray,
            ox,
            oy,
            oz,
            range(0.7, 1.12) * s,
            range(0.66, 1.05) * s,
            1,
            l === 6
              ? orange
                ? "citrusDetail"
                : "oliveDetail"
              : orange
                ? "citrusSpray"
                : "oliveSpray",
            {
              ...outside,
              cluster: x + "/" + z,
              shadow: l !== 6,
              rot: [range(-0.88, 0.88), range(0, 6.28), range(-0.97, 0.97)],
            },
          );
          if (l === 1 && orange)
            add(
              "sphere",
              ox,
              oy - 0.14 * s,
              oz,
              0.135 * s,
              0.14 * s,
              0.135 * s,
              "orange",
              outside,
            );
        }
      }
    }
    if (collides) w.fixtures.push([x + 0.35, 0.4, z + 0.24, 5]);
  }
  for (const [x, z, s, c] of [
    [-12.65, 7.46, 1.17, 0],
    [-1.6, 11.43, 1.04, 0],
    [11.52, 3.01, 1.32, 0],
    [11.6, -5.58, 1.11, 0],
    [-9.5, -3.9, 0.94, 1],
    [1.16, 12.66, 0.86, 1],
    [-12.98, -6.61, 0.98, 0],
    [2.81, -7.62, 1.17, 1],
    [8.95, -3.83, 0.8, 1],
  ])
    tree(x, z, s, c);
  function herb(x, z, s, lavender) {
    const species = lavender ? "lavender" : "rosemary",
      h = s * range(0.34, 0.55);
    const theta = range(0, 6.28);
    for (let i = 0; i < 4; i++) {
      const angle = theta + (i * Math.PI) / 4;
      add(
        spray,
        x + 0.045 * Math.sin(angle),
        h * 0.46 - 0.035,
        z + 0.045 * Math.cos(angle),
        h * 1.46,
        h,
        1,
        species,
        {
          ...outside,
          rot: [0.11 * Math.sin(angle), angle, 0.09 * Math.cos(angle)],
        },
      );
    }
  }
  for (const [cx, cz, a, b, n] of [
    [-1.6, 13.3, 8, 1.28, 58],
    [8.6, 13.58, 8, 1.02, 60],
    [-12.7, 10.83, 2.3, 4, 43],
    [10.39, 3.88, 4.6, 2.9, 48],
    [-2.15, 9.36, 3.4, 1.5, 31],
    [8, -6.98, 6, 2, 39],
  ]) {
    for (let i = 0; i < Math.round(n / 3); i++) {
      const px = cx + range(-a / 2, a / 2),
        pz = cz + range(-b / 2, b / 2),
        r = range(0.048, 0.15);
      add(leafGeo, px, -0.069, pz, r * 1.7, r * 0.92, r, "slab", {
        ...outside,
        rot: [0.31, range(0, 6.28), 0.19],
      });
    }
    for (let i = 0; i < n; i++)
      herb(
        cx + range(-a / 2, a / 2),
        cz + range(-b / 2, b / 2),
        range(0.66, 1.24),
        i % 4 !== 0,
      );
  }
  for (const [x, z, s] of [
    [-5.69, 5.39, 0.69],
    [5.6, 5.03, 0.54],
    [-5.26, 6.13, 0.49],
  ]) {
    add("jar", x, -0.01, z, s, s, s, "pot");
    for (let i = 0; i < 13; i++) {
      const a = i * 2.39;
      add(
        spray,
        x + 0.085 * Math.cos(a),
        s + 0.097,
        z + 0.085 * Math.sin(a),
        s * 0.8,
        s * 0.85,
        1,
        "rosemary",
        { ...outside, rot: [0.24 * Math.cos(a), a, 0.23 * Math.sin(a)] },
      );
    }
  }
  box(0, -0.17, 16.0, 126, 0.19, 3.25, "road", ground);

  // The plot blends into a sloping olive grove. Terrain stays below every walkable floor.
  const land = new T.PlaneGeometry(168, 160, 65, 58);
  land.rotateX(-Math.PI / 2);
  const pos = land.attributes.position,
    colors = [],
    tone = new T.Color();
  function terrainY(x, z) {
    const edge = Math.max(
      0,
      Math.abs(x + 0.5) - 14.6,
      Math.abs(z - 3.5) - 13.6,
    );
    return (
      -0.23 -
      edge * (0.145 + 0.07 * Math.sin(x * 0.071)) +
      Math.min(edge * 0.15, 2.45) * Math.sin(z * 0.18 + x * 0.12)
    );
  }
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i);
    pos.setY(i, terrainY(x, z));
    land.attributes.uv.setXY(i, x / 12, z / 12);
    tone
      .set(0xdacdb4)
      .offsetHSL(
        Math.sin(x * 0.09) * 0.012,
        Math.cos(z * 0.13) * 0.045,
        Math.sin(z * 0.15 + x * 0.13) * 0.048 + rand() * 0.04,
      );
    colors.push(tone.r, tone.g, tone.b);
  }
  // The terrain is hidden below the plot. Exclude its central triangles from the basin.
  const triangles = [],
    index = land.index.array;
  for (let i = 0; i < index.length; i += 3) {
    const verts = [index[i], index[i + 1], index[i + 2]];
    if (
      verts.every(
        (v) =>
          pos.getX(v) > -15 &&
          pos.getX(v) < 14.8 &&
          pos.getZ(v) > -9.9 &&
          pos.getZ(v) < 15.8,
      )
    )
      continue;
    triangles.push(...verts);
  }
  land.setIndex(triangles);
  land.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  land.computeVertexNormals();
  const terrain = new T.Mesh(
    land,
    w.mats?.hillside ??
      new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  );
  terrain.receiveShadow = true;
  w.scene.add(terrain);
  for (let i = 0; i < 440; i++) {
    const x = range(-78, 78),
      z = range(-77, 74);
    if ((x > -16 && x < 15 && z > -11 && z < 18.4) || Math.abs(z - 16) < 2)
      continue;
    const h = range(0.65, 2.7),
      y = terrainY(x, z);
    const a = range(0, Math.PI),
      height = h * 1.6;
    for (const angle of [a, a + Math.PI / 2])
      add(spray, x, y + height * 0.48, z, height * 1.12, height, 1, "grove", {
        ...outside,
        rot: [0, angle, 0],
      });
  }
  return water;
}

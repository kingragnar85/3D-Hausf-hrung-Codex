import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { cushion, duvet, curvedBack, piping, pillow } from "./upholstery.js";
import { trackedReflection } from "./reflections.js";
import { FLOOR } from "./world.js";

export function furnish(w) {
  let base = 0,
    level = 0;
  const setLevel = (l) => {
    level = l;
    base = FLOOR * l;
  };
  const item = (shape, x, y, z, a, b, c, mat, rot) =>
    w.add(shape, x, base + y, z, a, b, c, mat, { rot });
  const box = (...a) => item("cube", ...a),
    soft = (...a) => item("round", ...a),
    oval = (...a) => item("sphere", ...a),
    tube = (...a) => item("cylinder", ...a);
  const solid = (x, z, a, c) =>
    w.block(level, x - a / 2, z - c / 2, x + a / 2, z + c / 2);
  function cabinet(x, z, a, h, c) {
    const toe = 0.094,
      front = z + c / 2;
    box(x, toe / 2, z - 0.027, a - 0.065, toe, c - 0.075, "bronze");
    box(x, (h + toe) / 2, z - 0.012, a, h - toe, c - 0.03, "oak");
    solid(x, z, a, c);
    const n = Math.max(2, Math.round(a / 0.56)),
      span = a / n;
    for (let i = 0; i < n; i++) {
      const px = x - a / 2 + (i + 0.5) * span;
      box(
        px,
        (h + toe) / 2,
        front,
        span - 0.012,
        h - toe - 0.014,
        0.035,
        "oak",
      );
      if (h > 1.3)
        box(px + span * 0.31, 1.02, front + 0.03, 0.018, 0.29, 0.036, "bronze");
    }
  }
  const chairBack = curvedBack();
  function chair(x, z, rot = 0, mat = "fabric") {
    const cos = Math.cos(rot),
      sin = Math.sin(rot);
    function piece(shape, dx, y, dz, a, b, c, m, tilt = 0, roll = 0) {
      item(
        shape,
        x + dx * cos + dz * sin,
        y,
        z - dx * sin + dz * cos,
        a,
        b,
        c,
        m,
        [tilt, rot, roll, "YXZ"],
      );
    }
    piece("round", 0, 0.43, 0, 0.49, 0.068, 0.47, "oak");
    piece(cushion, 0, 0.488, 0, 0.47, 0.098, 0.45, mat);
    piece(chairBack, 0, 0.67, 0, 1, 1, 1, mat);
    for (const side of [-1, 1]) {
      piece(
        "cylinder",
        side * 0.175,
        0.22,
        -0.16,
        0.038,
        0.45,
        0.042,
        "oak",
        -0.09,
        -side * 0.09,
      );
      piece(
        "cylinder",
        side * 0.188,
        0.415,
        0.16,
        0.038,
        0.85,
        0.042,
        "oak",
        0.11,
        -side * 0.045,
      );
    }
    solid(x, z, 0.47, 0.46);
  }
  function table(x, z, a, c, ovalTop = false) {
    item(ovalTop ? "cylinder" : "round", x, 0.77, z, a, 0.095, c, "oak");
    for (const dx of [-0.32, 0.32])
      box(x + a * dx, 0.39, z, 0.14, 0.76, c * 0.7, "teak");
    solid(x, z, a, c);
  }
  const sprig = new T.PlaneGeometry(1, 1);
  function vase(x, y, z, scale = 0.35) {
    item("jar", x, y, z, scale, scale, scale, "pot");
    for (let i = 0; i < 5; i++) {
      const angle = i * 2.4;
      box(
        x + Math.sin(angle) * 0.055,
        y + scale + 0.12,
        z + Math.cos(angle) * 0.055,
        0.016,
        0.32,
        0.016,
        "herb",
        [0.23 * Math.cos(angle), 0, 0.23 * Math.sin(angle)],
      );
      item(
        sprig,
        x + Math.sin(angle) * 0.086,
        y + scale + 0.193,
        z + Math.cos(angle) * 0.086,
        0.21,
        0.3,
        1,
        "oliveSpray",
        [0.26, angle, Math.sin(angle) * 0.42],
      );
    }
  }
  function lamp(x, y, z) {
    tube(x, y - 0.07, z, 0.27, 0.12, 0.27, "bronze");
    tube(x, y - 0.14, z, 0.23, 0.04, 0.23, "glow");
    w.fixtures.push([x, base + y - 0.25, z, 7]);
  }
  function art(x, y, z, width, height, rot = 0) {
    const dx = Math.sin(rot),
      dz = Math.cos(rot);
    box(x, y, z, width, height, 0.046, "oak", [0, rot, 0]);
    box(
      x + dx * 0.028,
      y,
      z + dz * 0.028,
      width - 0.042,
      height - 0.042,
      0.012,
      "white",
      [0, rot, 0],
    );
    item(
      print,
      x + dx * 0.037,
      y,
      z + dz * 0.037,
      width - 0.115,
      height - 0.11,
      1,
      "print",
      [0, rot, 0],
    );
  }
  const print = new T.PlaneGeometry(1, 1);
  // Ground floor lounge, stone media wall and open oak kitchen.
  box(-2.87, 1.34, 2.4, 0.15, 2.69, 2.9, "stone");
  solid(-2.87, 2.4, 0.15, 2.9);
  box(-2.76, 1.43, 2.42, 0.09, 0.88, 1.65, "screen");
  box(-2.64, 0.32, 2.43, 0.36, 0.33, 2.55, "oak");
  soft(0.16, 0.29, 2.67, 0.97, 0.45, 2.85, "fabric");
  soft(0.6, 0.62, 2.67, 0.22, 0.64, 2.82, "fabric");
  for (const z of [1.73, 2.67, 3.61]) {
    item(cushion, 0.07, 0.52, z, 0.89, 0.24, 0.94, "fabric");
    item(piping(0.86, 0.91), 0.07, 0.523, z, 1, 1, 1, "seam");
    item(
      cushion,
      0.43,
      0.83,
      z,
      0.25,
      0.53,
      0.78,
      z > 3 ? "olive" : "fabric",
      [0.08, 0, -0.15],
    );
  }
  for (const z of [1.24, 4.1]) soft(0.16, 0.52, z, 0.95, 0.32, 0.17, "fabric");
  for (const [z, r] of [
    [1.63, 0.18],
    [3.64, -0.23],
  ])
    item(pillow, 0.26, 0.81, z, 0.51, 0.21, 0.53, "olive", [r, 0.06, 1.3]);
  solid(0.16, 2.67, 0.99, 3.03);
  box(-1.28, 0.012, 2.75, 2.18, 0.022, 2.8, "rug");
  tube(-1.24, 0.32, 2.77, 0.91, 0.12, 1.13, "oak");
  tube(-1.24, 0.17, 2.77, 0.47, 0.31, 0.52, "teak");
  solid(-1.24, 2.77, 0.82, 1.01);
  vase(-1.23, 0.38, 2.71, 0.16);
  cabinet(4.53, -0.58, 2.7, 2.68, 0.64);
  box(5.47, 0.47, 1.51, 0.83, 0.94, 3.55, "oak");
  box(5.47, 0.97, 1.51, 0.87, 0.065, 3.58, "white");
  solid(5.47, 1.51, 0.87, 3.58);
  box(5.45, 1.015, 2.11, 0.58, 0.019, 0.78, "screen");
  box(5.47, 1.014, 0.39, 0.49, 0.02, 0.57, "rail");
  cabinet(3.21, 0.7, 2.34, 0.9, 0.72);
  soft(3.2, 0.938, 0.74, 2.52, 0.066, 1, "slab");
  box(3.29, 0.975, 0.68, 0.78, 0.012, 0.48, "screen");
  for (const x of [3.1, 3.47])
    for (const z of [0.57, 0.78]) {
      const ring = new T.TorusGeometry(0.079, 0.003, 5, 32);
      item(ring, x, 0.983, z, 1, 1, 1, "rail", [-Math.PI / 2, 0, 0]);
    }
  for (const x of [2.01, 4.39]) box(x, 0.48, 0.74, 0.075, 0.91, 0.94, "slab");
  tube(5.58, 1.17, 0.35, 0.027, 0.33, 0.027, "brass");
  box(5.49, 1.326, 0.35, 0.2, 0.027, 0.027, "brass");
  for (let i = 0; i < 5; i++)
    box(5.046, 0.48, 0.13 + i * 0.67, 0.023, 0.82, 0.657, "oak");
  for (const x of [2.41, 3.2, 3.99]) {
    tube(x, 0.65, 1.48, 0.39, 0.08, 0.39, "oak");
    tube(x, 0.32, 1.48, 0.08, 0.62, 0.08, "bronze");
    item(cushion, x, 0.705, 1.48, 0.39, 0.07, 0.39, "linen");
    tube(x, 0.035, 1.48, 0.31, 0.043, 0.31, "bronze");
    solid(x, 1.48, 0.34, 0.34);
  }
  table(3.25, 3.4, 1.73, 0.85, true);
  for (const x of [2.75, 3.75]) {
    chair(x, 2.82, Math.PI);
    chair(x, 3.98);
  }
  for (const x of [2.67, 3.76]) {
    tube(x, 2.87, 3.41, 0.021, 0.41, 0.021, "bronze");
    item("bowl", x, 2.7, 3.41, 0.47, 0.29, 0.47, "oak", [Math.PI, 0, 0]);
    oval(x, 2.47, 3.41, 0.17, 0.13, 0.17, "glow");
  }
  for (const x of [4.67, 5.25]) {
    box(x, 1.53, -0.25, 0.48, 0.44, 0.038, "screen");
    box(x, 1.41, -0.22, 0.3, 0.043, 0.027, "rail");
  }
  lamp(3.23, 2.92, 3.4);
  lamp(-0.63, 3.1, 2.09);
  lamp(-3.52, 3.02, 1);
  item("bowl", 3.21, 0.817, 3.42, 0.39, 0.105, 0.35, "pot");
  for (let i = 0; i < 5; i++)
    oval(
      3.21 + Math.cos(i * 2.39) * 0.09,
      0.92,
      3.42 + Math.sin(i * 2.39) * 0.075,
      0.095,
      0.09,
      0.093,
      "orange",
    );
  box(5.41, 1.018, 2.8, 0.34, 0.026, 0.49, "teak");
  item("jar", 5.47, 1.02, 2.99, 0.14, 0.23, 0.14, "white");
  function bed(x, z, width, cover, angle = 0) {
    const c = Math.cos(angle),
      s = Math.sin(angle);
    const part = (shape, dx, y, dz, a, b, d, mat, tilt = 0, roll = 0) =>
      item(shape, x + c * dx + s * dz, y, z - s * dx + c * dz, a, b, d, mat, [
        tilt,
        angle,
        roll,
        "YXZ",
      ]);
    part("round", 0, 0.15, 0, width - 0.13, 0.26, 1.96, "teak");
    part("round", 0, 0.31, 0, width + 0.035, 0.24, 2.05, "oak");
    part("round", 0, 0.49, 0, width, 0.26, 2.06, "linen");
    part("round", 0, 0.73, -1.06, width + 0.12, 1.26, 0.105, "oak");
    part(cushion, 0, 0.86, -0.996, width + 0.04, 0.86, 0.14, "fabric");
    part(
      duvet(width, 1.53, x + z),
      0,
      0.633,
      -0.52,
      1,
      1,
      1,
      cover === "olive" ? "olive" : "linen",
    );
    if (cover !== "olive")
      part(duvet(width + 0.015, 0.53, z), 0, 0.675, 0.49, 1, 0.74, 1, cover);
    for (const dx of width > 1.3 ? [-width * 0.241, width * 0.241] : [0]) {
      const pw = width > 1.3 ? width * 0.475 : width * 0.87;
      part(pillow, dx, 0.849, -0.77, pw, 0.25, 0.59, "linen", 0.86, dx * 0.06);
      part(
        pillow,
        dx,
        0.752,
        -0.52,
        pw * 0.9,
        0.204,
        0.45,
        "linen",
        0.48,
        dx * 0.08,
      );
    }
    part(
      pillow,
      width * 0.12,
      0.772,
      -0.38,
      width * 0.36,
      0.16,
      0.37,
      cover,
      0.72,
      0.045,
    );
    solid(
      x,
      z,
      Math.abs(c) * (width + 0.08) + Math.abs(s) * 2.22,
      Math.abs(s) * (width + 0.08) + Math.abs(c) * 2.22,
    );
  }
  function nightstand(x, z) {
    soft(x, 0.265, z, 0.45, 0.5, 0.44, "oak");
    box(x, 0.33, z + 0.226, 0.37, 0.009, 0.012, "bronze");
    tube(x, 0.56, z, 0.14, 0.06, 0.14, "brass");
    tube(x, 0.69, z, 0.03, 0.24, 0.03, "brass");
    item(shade, x, 0.85, z, 0.3, 0.24, 0.3, "linen");
    oval(x, 0.761, z, 0.12, 0.08, 0.12, "glow");
    solid(x, z, 0.45, 0.44);
  }
  const shade = new T.CylinderGeometry(0.31, 0.5, 1, 36, 1, true);
  bed(-3.23, -3.53, 1.77, "olive");
  nightstand(-4.44, -4.28);
  nightstand(-2.02, -4.28);
  box(-3.22, 0.013, -2.8, 2.62, 0.023, 2.47, "rug");
  cabinet(-0.28, -4.24, 1.21, 2.49, 0.79);
  chair(-5.08, -1.62, 2.7);
  art(-3.25, 1.92, -4.67, 1.58, 0.78);
  lamp(-2.9, 3.01, -2.8);
  function bath(x, z, double) {
    for (const dx of double ? [-0.55, 0.55] : [0])
      w.fixtures.push([x + dx, base + 1.81, z - 0.16, 2.6]);
    const width = double ? 2.16 : 1.42;
    const offsets = double ? [-0.55, 0.55] : [0];
    const top = new T.Shape(),
      a = (width + 0.04) / 2,
      b = 0.32;
    top.moveTo(-a, -b);
    top.lineTo(a, -b);
    top.lineTo(a, b);
    top.lineTo(-a, b);
    top.closePath();
    for (const dx of offsets) {
      const hole = new T.Path();
      hole.absellipse(dx, 0.02, 0.275, 0.173, 0, Math.PI * 2, true, 0);
      top.holes.push(hole);
    }
    const counter = new T.ExtrudeGeometry(top, {
      depth: 0.046,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.006,
      bevelThickness: 0.006,
      curveSegments: 36,
    });
    item(counter, x, 0.834, z, 1, 1, 1, "slab", [-Math.PI / 2, 0, 0]);
    box(x, 0.49, z, width, 0.35, 0.56, "oak");
    box(x, 0.68, z + 0.26, width, 0.305, 0.045, "oak");
    for (const sign of [-1, 1])
      box(x + sign * (width / 2 - 0.022), 0.67, z, 0.045, 0.32, 0.55, "oak");
    solid(x, z, width, 0.62);
    for (const off of offsets) {
      const a = x + off;
      item("bowl", a, 0.687, z - 0.02, 0.575, 0.188, 0.37, "white");
      tube(a, 0.721, z - 0.02, 0.044, 0.008, 0.044, "rail");
      tube(a, 1.16, z - 0.313, 0.067, 0.027, 0.067, "brass", [
        Math.PI / 2,
        0,
        0,
      ]);
      box(a, 1.16, z - 0.209, 0.034, 0.032, 0.215, "brass");
      tube(a, 1.138, z - 0.1, 0.038, 0.057, 0.038, "brass");
      tube(a + 0.13, 1.14, z - 0.312, 0.057, 0.046, 0.057, "brass", [
        Math.PI / 2,
        0,
        0,
      ]);
      tube(a, 1.74, z - 0.35, 0.931, 0.025, 0.931, "glow", [Math.PI / 2, 0, 0]);
    }
    const discs = (double ? [-0.55, 0.55] : [0]).map((dx) =>
      new T.CircleGeometry(0.448, 72).translate(dx, 0, 0),
    );
    const mirror = new Reflector(mergeGeometries(discs), {
      clipBias: 0.004,
      textureWidth: 320,
      textureHeight: 320,
      multisample: 0,
      color: 0xbabab7,
    });
    mirror.position.set(x, base + 1.74, z - 0.335);
    trackedReflection(w, mirror, 6.4);
    // Fluted drawer fronts and small shadow gaps across the floating vanity.
    for (let i = 0; i < Math.floor(width / 0.039); i++)
      box(
        x - width / 2 + 0.028 + i * 0.039,
        0.566,
        z + 0.287,
        0.013,
        0.475,
        0.015,
        "oak",
      );
    box(x, 0.575, z + 0.3, width - 0.046, 0.012, 0.013, "bronze");
    const tx = x + width * 0.39;
    for (let i = 0; i < 2; i++)
      soft(tx, 0.906 + i * 0.04, z + 0.045, 0.21, 0.039, 0.18, "linen");
  }
  function wc(x, z) {
    item("bowl", x, 0.205, z, 0.46, 0.29, 0.62, "white");
    item("round", x, 0.5, z, 0.463, 0.051, 0.615, "white");
    box(x, 0.85, z - 0.31, 0.18, 0.115, 0.023, "bronze");
    for (const dx of [-0.039, 0.042])
      tube(x + dx, 0.85, z - 0.294, 0.052, 0.012, 0.052, "brass", [
        Math.PI / 2,
        0,
        0,
      ]);
    box(x, 0.6, z - 0.45, 0.64, 1.2, 0.32, "slab");
    solid(x, z, 0.46, 0.68);
  }
  function shower(x, z) {
    // A built-out wet wall leaves a genuine recessed, illuminated shelf.
    const wallZ = -4.57,
      left = x - 0.76,
      right = x + 0.76,
      nicheX = x + 0.1;
    box(x, 0.62, wallZ, 1.52, 1.24, 0.24, "slab");
    box(x, 2.38, wallZ, 1.52, 1.46, 0.24, "slab");
    box(
      (left + nicheX - 0.4) / 2,
      1.445,
      wallZ,
      nicheX - 0.4 - left,
      0.41,
      0.24,
      "slab",
    );
    box(
      (right + nicheX + 0.4) / 2,
      1.445,
      wallZ,
      right - nicheX - 0.4,
      0.41,
      0.24,
      "slab",
    );
    box(nicheX, 1.445, wallZ - 0.115, 0.8, 0.41, 0.017, "slab");
    box(nicheX, 1.641, wallZ + 0.067, 0.76, 0.014, 0.025, "glow");
    for (let i = 0; i < 2; i++) {
      tube(
        nicheX + 0.12 + i * 0.105,
        1.321,
        wallZ + 0.02,
        0.076,
        0.156,
        0.076,
        i ? "bronze" : "pot",
      );
      tube(
        nicheX + 0.12 + i * 0.105,
        1.416,
        wallZ + 0.02,
        0.037,
        0.039,
        0.037,
        "brass",
      );
    }
    w.fixtures.push([nicheX, base + 1.54, wallZ + 0.11, 2.8]);
    box(x, 0.033, z, 1.18, 0.066, 1.04, "paving");
    box(x - 0.59, 0.99, z, 0.035, 1.96, 1.05, "glass");
    for (const y of [0.27, 1.72])
      box(x - 0.59, y, z - 0.48, 0.076, 0.083, 0.05, "bronze");
    box(x - 0.586, 1.99, z, 0.034, 0.027, 1.04, "rail");
    box(x, 0.071, z - 0.29, 0.38, 0.008, 0.035, "bronze");
    box(x, 1.12, -4.368, 0.23, 0.071, 0.085, "brass");
    for (const y of [0.99, 1.22])
      tube(x + 0.13, y, -4.36, 0.052, 0.044, 0.052, "brass", [
        Math.PI / 2,
        0,
        0,
      ]);
    box(x - 0.59, 0.997, z + 0.514, 0.017, 1.95, 0.018, "rail");
    solid(x - 0.59, z, 0.05, 1.05);
    tube(x, 1.5, -4.372, 0.035, 1.18, 0.035, "brass");
    box(x, 2.07, -4.164, 0.034, 0.035, 0.43, "brass");
    tube(x, 2.049, -3.97, 0.28, 0.04, 0.28, "brass");
  }
  bath(1.59, -4.29, false);
  shower(5.03, -4.03);
  wc(3.31, -4.06);
  lamp(2.4, 3.05, -2.43);
  cabinet(-8.66, -0.91, 2.97, 0.94, 0.71);
  box(-8.66, 0.99, -0.91, 3.05, 0.08, 0.77, "oak");
  for (const y of [1.47, 1.98]) {
    box(-8.67, y, -1.12, 3, 0.07, 0.38, "oak");
    for (let i = 0; i < 5; i++)
      box(
        -9.75 + i * 0.44,
        y + 0.13,
        -1.11,
        0.29,
        0.21,
        0.23,
        i % 2 ? "bronze" : "soil",
      );
  }
  lamp(-8.65, 2.78, 1.75);
  setLevel(1);
  bed(-3.08, 2.32, 1.72, "fabric", Math.PI / 2);
  nightstand(-4.04, 0.99);
  nightstand(-4.04, 3.67);
  art(-4.245, 1.97, 2.32, 1.44, 0.68, Math.PI / 2);
  box(-2.52, 0.013, 2.29, 2.75, 0.023, 2.39, "rug");
  lamp(-1.9, 3.01, 2.2);
  bed(4.65, 0.96, 0.93, "blue", -Math.PI / 2);
  bed(4.65, 2.83, 0.93, "blue", -Math.PI / 2);
  nightstand(5.47, 1.91);
  art(5.865, 1.93, 1.0, 0.62, 0.75, -Math.PI / 2);
  box(3.94, 0.013, 1.92, 2.6, 0.022, 3.51, "rug");
  table(1.09, 3.66, 1.24, 0.6);
  chair(1.03, 3.03, Math.PI);
  lamp(3.41, 3, 2.35);
  bath(0.88, -4.34, true);
  shower(5.12, -4.1);
  wc(4.92, -2.66);
  box(4.22, 0.93, -2.71, 0.12, 1.86, 1.05, "plaster");
  solid(4.22, -2.71, 0.12, 1.05);
  const tubPoints = [];
  for (const [radius, y] of [
    [0.03, 0.026],
    [0.28, 0.026],
    [0.34, 0.052],
    [0.42, 0.19],
    [0.488, 0.46],
    [0.5, 0.565],
    [0.498, 0.593],
    [0.49, 0.609],
    [0.473, 0.614],
    [0.458, 0.6],
    [0.455, 0.565],
    [0.424, 0.402],
    [0.365, 0.218],
    [0.292, 0.144],
    [0.18, 0.13],
    [0, 0.13],
  ])
    tubPoints.push(new T.Vector2(radius, y));
  const tub = new T.LatheGeometry(tubPoints, 80);
  item(tub, 3.04, 0, -3.7, 0.92, 1, 1.74, "white");
  tube(3.04, 0.134, -3.7, 0.054, 0.008, 0.054, "bronze");
  tube(3.5, 0.4, -4.13, 0.045, 0.8, 0.045, "brass");
  box(3.4, 0.8, -4.13, 0.23, 0.04, 0.042, "brass");
  solid(3.04, -3.7, 0.92, 1.74);
  lamp(2.22, 3.02, -3.14);
  lamp(-3.04, 3, -2.64);
  chair(4.63, 5.75, -1.04);
  chair(-4.63, 5.75, 1.04);
}

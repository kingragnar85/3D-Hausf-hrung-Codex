import { PlaneGeometry } from "three";
import { curtain } from "./upholstery.js";
import { FLOOR } from "./world.js";
import { opening } from "./openings.js";

export function architecture(w) {
  const { box, block } = w;
  const foliage = new PlaneGeometry(1, 1);
  function wall(
    axis,
    at,
    start,
    end,
    level,
    openings = [],
    material = "plaster",
    height = FLOOR,
    thick = 0.2,
    tag = "house",
  ) {
    function segment(a, b, low, high, mat, collision) {
      if (b - a < 0.001 || high - low < 0.001) return;
      const mid = (a + b) / 2,
        y = level * FLOOR + (low + high) / 2;
      if (axis === "x") box(mid, y, at, b - a, high - low, thick, mat, { tag });
      else box(at, y, mid, thick, high - low, b - a, mat, { tag });
      if (axis === "x" && at === 4.8 && level === 0 && mat === "stone")
        box(
          mid,
          y,
          at - thick / 2 - 0.014,
          b - a,
          high - low,
          0.027,
          "plaster",
          { tag },
        );
      if (
        collision &&
        mat === "plaster" &&
        low === 0 &&
        high > 1 &&
        tag === "house"
      ) {
        if (axis === "x")
          box(
            mid,
            0.051 + level * FLOOR,
            at,
            b - a,
            0.102,
            thick + 0.025,
            "slab",
            { tag },
          );
        else
          box(
            at,
            0.051 + level * FLOOR,
            mid,
            thick + 0.025,
            0.102,
            b - a,
            "slab",
            { tag },
          );
      }
      if (collision) {
        if (axis === "x") block(level, a, at - thick / 2, b, at + thick / 2);
        else block(level, at - thick / 2, a, at + thick / 2, b);
      }
    }
    let pos = start;
    for (const [
      a,
      width,
      id,
      type = "door",
      sill = 0,
      h = 2.34,
      reverse = false,
    ] of openings) {
      segment(pos, a, 0, height, material, true);
      segment(a, a + width, 0, sill, material, sill > 0);
      segment(a, a + width, sill + h, height, material, false);
      opening(w, {
        id,
        x: axis === "x" ? a : at,
        z: axis === "x" ? at : a,
        axis,
        level,
        width,
        height: h,
        sill,
        type,
        reverse,
        material: type === "garage" ? "gate" : "oak",
      });
      pos = a + width;
    }
    segment(pos, end, 0, height, material, true);
  }
  const floor = (x, z, a, b, level = 0, material = "paving") => {
    box(x, level * FLOOR - 0.095, z, a, 0.19, b, material, { tag: "floor" });
    if (level)
      box(x, level * FLOOR - 0.197, z, a, 0.014, b, "plaster", {
        tag: "house",
      });
  };
  floor(0, 0, 12, 9.6);
  floor(-8.6, 1.7, 5.2, 6.2);
  // One continuous slab surrounds the actual stairwell opening.
  floor(0.82, 0, 10.36, 9.6, 1);
  floor(-5.18, -3.14, 1.64, 3.32, 1);
  floor(-5.18, 4.35, 1.64, 0.9, 1);
  floor(0, 5.77, 12, 1.96, 1);
  wall("x", 4.8, -6, -2.36, 0, [[-4.06, 1.28, "entry"]], "stone");
  wall(
    "x",
    4.8,
    -2.36,
    6,
    0,
    [
      [-1.85, 3.2, "lounge-slide", "slider", 0, 2.61],
      [2, 3.55, "dining-slide", "slider", 0, 2.61],
    ],
    "stone",
  );
  wall("x", -4.8, -6, 6, 0, [
    [-1.62, 1.52, "guest-back", "window", 1.15, 1.1],
    [2.65, 1.75, "shower-window", "window", 1.62, 0.68],
  ]);
  wall("z", -6, -4.8, 4.8, 0, [
    [-4.1, 2.45, "garden-slide", "slider"],
    [3.24, 1.25, "garage-link"],
  ]);
  wall("z", 6, -4.8, 4.8, 0, [
    [0.22, 3.4, "kitchen-window", "window", 1.07, 1.42],
  ]);
  wall("x", -1.05, -6, 6, 0, [
    [-2.5, 1.25, "guest-door"],
    [1.18, 1.25, "bath-door"],
  ]);
  wall("z", 0.5, -4.8, -1.05, 0);
  wall(
    "x",
    4.8,
    -11.2,
    -6,
    0,
    [[-10.73, 4.14, "garage", "garage", 0, 2.49]],
    "plaster",
    2.94,
  );
  wall("z", -11.2, -1.4, 4.8, 0, [], "stone", 2.94);
  wall("x", -1.4, -11.2, -6, 0, [], "plaster", 2.94);
  box(-8.6, 2.99, 1.7, 5.52, 0.23, 6.56, "roof", { tag: "house" });
  wall("x", 4.8, -6, 6, 1, [
    [-3.79, 3.1, "master-slide", "slider", 0, 2.61],
    [0.85, 3.85, "twin-slide", "slider", 0, 2.61],
  ]);
  wall("x", -4.8, -6, 6, 1, [
    [-3.1, 1.6, "landing-window", "window", 1.02, 1.25],
    [2.1, 2.25, "spa-window", "window", 1.54, 0.8],
  ]);
  wall(
    "z",
    -6,
    -4.8,
    4.8,
    1,
    [[-3.85, 1.54, "stairs-window", "window", 1.02, 1.26]],
    "stone",
  );
  wall("z", 6, -4.8, 4.8, 1, [
    [3.44, 1.17, "twin-window", "window", 0.59, 2.03],
  ]);
  wall("x", -0.14, -4.36, 6, 1, [
    [-2.65, 1.24, "master-door"],
    [0.92, 1.24, "twin-door"],
  ]);
  wall("z", 0, -0.14, 4.8, 1);
  wall("x", -2.05, -0.6, 6, 1, [
    [0.76, 1.26, "spa-door", "door", 0, 2.34, true],
  ]);
  wall("z", -0.6, -4.8, -2.05, 1);
  box(0, 6.56, 0, 12.37, 0.22, 9.98, "roof", { tag: "house" });
  for (const z of [-4.84, 4.84])
    box(0, 6.77, z, 12.25, 0.25, 0.19, "plaster", { tag: "house" });
  for (const x of [-6.03, 6.03])
    box(x, 6.77, 0, 0.19, 0.25, 9.7, "plaster", { tag: "house" });
  // The deep eave and limestone side returns frame the shared upper loggia.
  box(0, 6.56, 5.75, 12.37, 0.265, 2.01, "plaster", { tag: "house" });
  box(0, 6.705, 6.69, 12.41, 0.054, 0.21, "slab", { tag: "house" });
  for (const x of [-5.91, 5.91]) {
    box(x, 4.87, 5.64, 0.225, 3.24, 1.77, "stone", { tag: "house" });
    block(1, x - 0.113, 4.76, x + 0.113, 6.53);
  }
  for (const z of [-4.84, 4.84])
    box(0, 6.909, z, 12.31, 0.048, 0.29, "slab", { tag: "house" });
  box(-8.6, 3.14, 4.86, 5.54, 0.085, 0.29, "slab", { tag: "house" });
  // A full-height limestone pier ties the two floors together beside the entrance.
  box(-5.09, 3.34, 4.94, 1.76, 6.65, 0.18, "stone", { tag: "house" });
  box(-5.09, 6.71, 4.94, 1.82, 0.12, 0.25, "roof", { tag: "house" });
  box(-3.44, 2.52, 5.02, 1.65, 0.15, 0.65, "roof", { tag: "house" });
  for (const x of [-4.02, 0.08, 5.56]) {
    box(x, 4.83, 4.96, 0.14, 0.29, 0.12, "bronze", { tag: "house" });
    box(x, 4.72, 5.025, 0.11, 0.08, 0.08, "glow", { tag: "house" });
    w.fixtures.push([x, 4.72, 5.27, 8]);
  }
  function drapery(x, z, width, h, level, angle = 0) {
    const tag = { tag: "house", rot: [0, angle, 0] },
      c = Math.cos(angle),
      s = Math.sin(angle);
    const y = level * FLOOR;
    box(x, y + h + 0.052, z, width + 0.3, 0.045, 0.055, "bronze", tag);
    for (const sign of [-1, 1]) {
      const along = sign * (width / 2 - 0.16);
      w.add(
        curtain(0.41, h, sign * 0.63),
        x + c * along,
        y + 0.048,
        z - s * along,
        1,
        1,
        1,
        "linen",
        tag,
      );
      for (let j = 0; j < 6; j++) {
        const a = along + (j - 2.5) * 0.064;
        box(
          x + c * a,
          y + h + 0.015,
          z - s * a,
          0.018,
          0.077,
          0.016,
          "rail",
          tag,
        );
      }
    }
  }
  drapery(-2.24, 4.54, 3.1, 2.7, 1);
  drapery(2.78, 4.54, 3.85, 2.7, 1);
  drapery(-0.25, 4.53, 3.22, 2.7, 0);
  drapery(3.77, 4.53, 3.55, 2.7, 0);
  drapery(-5.73, -2.88, 2.47, 2.55, 0, -Math.PI / 2);
  for (const [x, z] of [
    [-5.3, 6.21],
    [5.5, 6.19],
  ]) {
    w.add("jar", x, FLOOR, z, 0.5, 0.53, 0.5, "paving");
    box(x, FLOOR + 0.75, z, 0.055, 0.59, 0.055, "bark");
    for (let i = 0; i < 16; i++) {
      const angle = i * 2.39;
      w.add(
        foliage,
        x + 0.14 * Math.cos(angle),
        FLOOR + 0.83 + 0.13 * Math.sin(i),
        z + 0.14 * Math.sin(angle),
        0.49,
        0.48,
        1,
        "oliveSpray",
        { rot: [-0.25 + Math.cos(i) * 0.45, angle, Math.sin(i) * 0.3] },
      );
    }
    block(1, x - 0.24, z - 0.24, x + 0.24, z + 0.24);
  }
  const stairFront = 2.74,
    stairBack = -1.49;
  for (let i = 0; i < 18; i++) {
    const rise = ((i + 1) * FLOOR) / 18;
    const depth = (stairFront - stairBack) / 18;
    box(
      -5.18,
      rise / 2,
      stairFront - (i + 0.5) * depth,
      1.4,
      rise,
      depth,
      "paving",
      { tag: "stairs" },
    );
  }
  block(0, -5.95, stairBack, -4.46, stairFront);
  const railRun = stairFront - stairBack - 0.24,
    railRise = FLOOR - FLOOR / 18;
  box(
    -4.42,
    0.96 + FLOOR / 18 + railRise / 2,
    (stairFront + stairBack) / 2,
    0.065,
    0.09,
    Math.hypot(railRun, railRise),
    "bronze",
    {
      rot: [Math.atan2(railRise, railRun), 0, 0],
      tag: "stairs",
    },
  );
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    box(
      -4.42,
      0.48 + FLOOR / 18 + t * railRise,
      stairFront - 0.12 - t * railRun,
      0.045,
      0.96,
      0.045,
      "bronze",
      { tag: "stairs" },
    );
  }
  wall("z", -4.36, -0.14, 3.92, 1, [], "plaster", 3.24, 0.15);
  function glassRail(x, z, width, depth, tag = "house") {
    box(x, FLOOR + 0.55, z, width, 1.1, depth, "glass", { tag });
    box(x, FLOOR + 1.12, z, width + 0.016, 0.045, depth + 0.016, "rail", {
      tag,
    });
    const length = Math.max(width, depth),
      count = Math.ceil(length / 1.53);
    for (let i = 0; i <= count; i++)
      box(
        x + (width > depth ? (i / count - 0.5) * width : 0),
        FLOOR + 0.54,
        z + (depth > width ? (i / count - 0.5) * depth : 0),
        0.035,
        1.08,
        0.035,
        "rail",
        { tag },
      );
    block(1, x - width / 2, z - depth / 2, x + width / 2, z + depth / 2);
  }
  glassRail(0, 6.71, 12, 0.04);
  for (const x of [-5.98, 5.98]) glassRail(x, 5.75, 0.04, 1.94);
  glassRail(-4.36, -0.81, 0.045, 1.33, "stairs");
  glassRail(-5.16, 3.92, 1.64, 0.045, "stairs");
  // Landing nosing is a visible target from the upper hall.
  box(-5.16, FLOOR + 0.006, -1.76, 1.5, 0.018, 0.54, "oak", { tag: "stairs" });
  // Roadside boundary opens at both gates.
  const boundary = (a, b) => {
    box((a + b) / 2, 0.56, 14.4, b - a, 1.12, 0.36, "stone");
    box((a + b) / 2, 1.145, 14.4, b - a, 0.069, 0.405, "slab");
    block(0, a, 14.22, b, 14.58);
  };
  boundary(-15, -11.0);
  boundary(-6.43, -5.28);
  boundary(-3.97, 14);
  for (const x of [-11.16, -6.29, -5.44, -3.82]) {
    box(x, 0.86, 14.4, 0.31, 1.72, 0.44, "stone");
    block(0, x - 0.16, 14.18, x + 0.16, 14.62);
  }
  opening(w, {
    id: "drive-gate",
    x: -11,
    z: 14.08,
    width: 4.57,
    height: 1.55,
    type: "gate",
    material: "gate",
  });
  opening(w, {
    id: "foot-gate",
    x: -5.28,
    z: 14.4,
    width: 1.31,
    height: 1.48,
    type: "wicket",
    material: "gate",
    reverse: true,
  });
  for (const x of [-15, 14]) box(x, 0.43, 2.5, 0.32, 0.86, 24, "stone");
  box(-0.5, 0.42, -9.6, 29, 0.84, 0.32, "stone");
}

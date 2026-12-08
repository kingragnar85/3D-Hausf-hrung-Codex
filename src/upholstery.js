import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Grids are authored in metres; normals follow the folds across adjoining faces.
function surface(columns, rows, position, repeatU = 1, repeatV = 1) {
  const pos = [],
    uv = [],
    indices = [];
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= columns; i++) {
      const u = i / columns,
        v = j / rows;
      pos.push(...position(u, v));
      uv.push(u * repeatU, v * repeatV);
      if (i < columns && j < rows) {
        const a = j * (columns + 1) + i,
          b = a + columns + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
const signedPow = (x, k) => Math.sign(x) * Math.abs(x) ** k;
export const cushion = surface(
  48,
  24,
  (u, v) => {
    const lon = u * Math.PI * 2,
      lat = Math.PI * (v - 0.5);
    const x = signedPow(Math.cos(lon), 0.51) * signedPow(Math.cos(lat), 0.43);
    const z = signedPow(Math.sin(lon), 0.51) * signedPow(Math.cos(lat), 0.43);
    const crease =
      0.045 * Math.sin(z * 12 + x * 7) * (Math.abs(x) ** 5 + Math.abs(z) ** 5);
    return [x * 0.5, (signedPow(Math.sin(lat), 0.72) + crease) * 0.5, z * 0.5];
  },
  3.5,
  2,
);
// Two sewn faces meet at the edge. The fill compresses at each corner.
export const pillow = mergeGeometries(
  [1, -1].map((side) =>
    surface(
      38,
      28,
      (u, v) => {
        const a = 2 * u - 1,
          b = (2 * v - 1) * side;
        const loft = Math.max(0, (1 - a * a) * (1 - b * b));
        const edge = Math.max(Math.abs(a), Math.abs(b));
        const tuck =
          0.045 * Math.sin(21 * a + 6 * b) * Math.cos(14 * b - a) * edge ** 3;
        return [
          a * (0.462 + 0.038 * b * b),
          side * (0.54 * loft ** 0.55 + tuck * Math.min(1, loft * 5)),
          b * (0.458 + 0.042 * a * a),
        ];
      },
      2.1,
      1.6,
    ),
  ),
);
export function duvet(width, length, seed) {
  // The perimeter rolls over the mattress and gathers at the foot.
  const skirt = 0.2;
  return surface(
    56,
    48,
    (u, v) => {
      const a = (u - 0.5) * (width + 2 * skirt),
        b = v * (length + skirt);
      const side = Math.max(0, Math.abs(a) - width / 2),
        foot = Math.max(0, b - length);
      const hem = Math.max(side, foot) / skirt;
      const ripple =
        0.008 * Math.sin(a * 16 + b * 2.7 + seed) +
        0.008 * Math.cos(a * 8 - b * 5 + seed);
      const creases =
        0.018 *
        Math.pow(
          0.5 + 0.5 * Math.cos(a * 13 + b * 5 + 1.6 * Math.sin(b * 3)),
          5,
        );
      const fold = 0.034 * Math.exp(-((b - 0.16) ** 2) / 0.003);
      return [
        Math.sign(a) *
          (Math.min(Math.abs(a), width / 2) +
            0.052 * Math.sin((side / skirt) * 1.52) +
            ripple * hem),
        0.018 + ripple + creases + fold - 0.21 * hem ** 1.27,
        Math.min(b, length) +
          0.055 * Math.sin((foot / skirt) * 1.52) +
          0.014 * Math.sin(a * 10 + seed) * hem,
      ];
    },
    width / 0.28,
    length / 0.28,
  );
}
export function curtain(width, height, phase = 0) {
  return surface(
    44,
    14,
    (u, v) => {
      const fold =
        u * Math.PI * 12 + phase + 0.34 * Math.sin(v * 2.8 + u * 5) * (1 - v);
      return [
        (u - 0.5) * width * (1 + 0.18 * (1 - v)),
        height * v + 0.013 * (1 - v) * Math.cos(fold),
        0.061 * Math.cos(fold) +
          0.013 * Math.sin(fold * 2) +
          0.018 * Math.cos(v * 3 + u * 2),
      ];
    },
    width / 0.28,
    height / 0.28,
  );
}
export function piping(width, depth, radius = 0.006) {
  const points = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    points.push(
      new T.Vector3(
        signedPow(Math.cos(a), 0.4) * width * 0.5,
        0,
        signedPow(Math.sin(a), 0.4) * depth * 0.5,
      ),
    );
  }
  return new T.TubeGeometry(
    new T.CatmullRomCurve3(points, true),
    64,
    radius,
    5,
    true,
  );
}
export function curvedBack() {
  return surface(
    22,
    5,
    (u, v) => {
      const a = (u - 0.5) * 2.1;
      return [
        0.267 * Math.sin(a),
        v * 0.198 + 0.022 * Math.cos(2 * a),
        0.23 * Math.cos(a) + 0.045 * v,
      ];
    },
    1.8,
    0.7,
  );
}

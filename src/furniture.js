import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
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
    box(x, h / 2, z, a, h, c, "oak");
    solid(x, z, a, c);
    const n = Math.max(2, Math.round(a / 0.57));
    for (let i = 1; i < n; i++)
      box(
        x - a / 2 + (a * i) / n,
        h / 2,
        z + c / 2 + 0.005,
        0.012,
        h - 0.05,
        0.01,
        "bronze",
      );
  }
  function chair(x, z, rot = 0, mat = "fabric") {
    const cos = Math.cos(rot),
      sin = Math.sin(rot);
    function piece(dx, y, dz, a, b, c, m) {
      box(x + dx * cos + dz * sin, y, z - dx * sin + dz * cos, a, b, c, m, [
        0,
        rot,
        0,
      ]);
    }
    piece(0, 0.45, 0, 0.49, 0.09, 0.49, "oak");
    piece(0, 0.71, 0.22, 0.46, 0.39, 0.07, mat);
    soft(x, 0.52, z, 0.47, 0.09, 0.46, mat, [0, rot, 0]);
    for (const a of [-0.19, 0.19])
      for (const b of [-0.18, 0.18])
        piece(a, 0.22, b, 0.043, 0.45, 0.043, "teak");
    solid(x, z, 0.47, 0.46);
  }
  function table(x, z, a, c, ovalTop = false) {
    item(ovalTop ? "cylinder" : "round", x, 0.77, z, a, 0.095, c, "oak");
    for (const dx of [-0.32, 0.32])
      box(x + a * dx, 0.39, z, 0.14, 0.76, c * 0.7, "teak");
    solid(x, z, a, c);
  }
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
      oval(
        x + Math.sin(angle) * 0.1,
        y + scale + 0.23,
        z + Math.cos(angle) * 0.1,
        0.07,
        0.17,
        0.055,
        "olive",
        [0.5, angle, 0.4],
      );
    }
  }
  function lamp(x, y, z) {
    tube(x, y - 0.07, z, 0.27, 0.12, 0.27, "bronze");
    tube(x, y - 0.14, z, 0.23, 0.04, 0.23, "glow");
    w.fixtures.push([x, base + y - 0.25, z, 7]);
  }
  function art(x, y, z, width, height) {
    box(x, y, z, width, height, 0.055, "oak");
    box(x, y, z + 0.035, width - 0.065, height - 0.065, 0.018, "linen");
    oval(
      x - width * 0.12,
      y - height * 0.08,
      z + 0.054,
      width * 0.52,
      height * 0.53,
      0.012,
      "olive",
    );
    oval(
      x + width * 0.16,
      y + height * 0.14,
      z + 0.06,
      width * 0.35,
      height * 0.3,
      0.012,
      "soil",
    );
  }
  // Ground floor lounge, stone media wall and open oak kitchen.
  box(-2.87, 1.34, 2.4, 0.15, 2.69, 2.9, "stone");
  solid(-2.87, 2.4, 0.15, 2.9);
  box(-2.76, 1.43, 2.42, 0.09, 0.88, 1.65, "screen");
  box(-2.64, 0.32, 2.43, 0.36, 0.33, 2.55, "oak");
  soft(0.16, 0.29, 2.67, 0.97, 0.45, 2.85, "fabric");
  soft(0.6, 0.62, 2.67, 0.22, 0.64, 2.82, "fabric");
  for (const z of [1.73, 2.67, 3.61]) {
    soft(0.1, 0.51, z, 0.83, 0.14, 0.91, "linen");
    soft(
      0.46,
      0.77,
      z,
      0.2,
      0.39,
      0.55,
      z > 3 ? "olive" : "fabric",
      [0.08, 0, -0.15],
    );
  }
  for (const z of [1.24, 4.1]) soft(0.16, 0.52, z, 0.95, 0.32, 0.17, "fabric");
  solid(0.16, 2.67, 0.99, 3.03);
  box(-1.28, 0.012, 2.75, 2.18, 0.022, 2.8, "linen");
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
  box(3.2, 0.95, 0.74, 2.52, 0.1, 1, "paving");
  for (const x of [2.41, 3.2, 3.99]) {
    tube(x, 0.65, 1.48, 0.39, 0.08, 0.39, "oak");
    tube(x, 0.32, 1.48, 0.08, 0.62, 0.08, "bronze");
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
  vase(3.21, 0.83, 3.41, 0.2);
  function bed(x, z, width, cover) {
    soft(x, 0.26, z, width, 0.39, 2.09, "oak");
    soft(x, 0.49, z, width - 0.03, 0.22, 2.07, "linen");
    soft(x, 0.86, z - 1.08, width + 0.1, 1.12, 0.13, "fabric");
    soft(x, 0.62, z + 0.27, width + 0.02, 0.11, 1.5, cover);
    soft(x, 0.68, z - 0.26, width + 0.025, 0.07, 0.28, cover);
    for (const off of width > 1.3 ? [-0.24, 0.24] : [0])
      soft(
        x + off * width,
        0.68,
        z - 0.7,
        width > 0.9 ? width * 0.38 : 0.65,
        0.16,
        0.43,
        "white",
      );
    solid(x, z, width, 2.25);
  }
  function nightstand(x, z) {
    box(x, 0.32, z, 0.44, 0.47, 0.42, "oak");
    tube(x, 0.62, z, 0.17, 0.12, 0.17, "brass");
    oval(x, 0.79, z, 0.22, 0.22, 0.22, "glow");
    solid(x, z, 0.44, 0.42);
  }
  bed(-3.23, -3.4, 1.77, "olive");
  nightstand(-4.44, -4);
  nightstand(-2.02, -4);
  cabinet(-0.28, -4.24, 1.21, 2.49, 0.79);
  chair(-5.08, -1.62, 2.7);
  art(-3.25, 1.71, -4.66, 1.24, 0.68);
  lamp(-2.9, 3.01, -2.8);
  function bath(x, z, double) {
    const width = double ? 2.16 : 1.42;
    box(x, 0.57, z, width, 0.54, 0.56, "oak");
    box(x, 0.86, z, width + 0.04, 0.07, 0.58, "paving");
    solid(x, z, width, 0.58);
    for (const off of double ? [-0.55, 0.55] : [0]) {
      const a = x + off;
      item("bowl", a, 0.89, z, 0.64, 0.2, 0.43, "white");
      tube(a, 0.931, z, 0.044, 0.008, 0.044, "bronze");
      tube(a, 1.12, z - 0.185, 0.03, 0.45, 0.03, "brass");
      box(a, 1.33, z - 0.11, 0.034, 0.03, 0.17, "brass");
      oval(a, 1.79, z - 0.265, 0.77, 0.77, 0.055, "glow");
      oval(a, 1.79, z - 0.228, 0.71, 0.71, 0.034, "mirror");
    }
    const discs = (double ? [-0.55, 0.55] : [0]).map((dx) =>
      new T.CircleGeometry(0.351, 40).translate(dx, 0, 0),
    );
    const mirror = new Reflector(mergeGeometries(discs), {
      clipBias: 0.004,
      textureWidth: 320,
      textureHeight: 320,
      color: 0xdfdbd1,
    });
    mirror.position.set(x, base + 1.79, z - 0.205);
    const reflect = mirror.onBeforeRender;
    mirror.onBeforeRender = function (renderer, scene, camera, ...args) {
      if (
        camera.position.distanceTo(mirror.position) < 5.4 &&
        camera.position.z > mirror.position.z
      )
        reflect.call(this, renderer, scene, camera, ...args);
    };
    w.scene.add(mirror);
  }
  function wc(x, z) {
    soft(x, 0.37, z, 0.44, 0.44, 0.62, "white");
    oval(x, 0.575, z + 0.04, 0.36, 0.032, 0.47, "paving");
    box(x, 0.66, z - 0.27, 0.43, 0.7, 0.19, "white");
    solid(x, z, 0.46, 0.68);
  }
  function shower(x, z) {
    box(x, 0.033, z, 1.18, 0.066, 1.04, "paving");
    box(x - 0.59, 0.99, z, 0.035, 1.96, 1.05, "glass");
    solid(x - 0.59, z, 0.05, 1.05);
    tube(x, 1.46, z - 0.44, 0.035, 1.18, 0.035, "brass");
    box(x, 2.04, z - 0.24, 0.034, 0.035, 0.43, "brass");
    tube(x, 2.02, z - 0.03, 0.28, 0.04, 0.28, "brass");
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
  bed(-2.55, 2.52, 1.8, "fabric");
  nightstand(-3.78, 1.51);
  nightstand(-1.29, 1.51);
  box(-2.55, 1.02, 1.35, 2.45, 1.3, 0.13, "oak");
  art(-1.0, 1.88, 0.013, 0.74, 0.5);
  chair(-3.68, 3.51, -0.71);
  lamp(-1.9, 3.01, 2.2);
  bed(3.15, 1.63, 0.93, "blue");
  bed(4.66, 1.63, 0.93, "blue");
  nightstand(3.9, 0.69);
  cabinet(5.52, 3.57, 0.6, 2.41, 1.57);
  table(1.09, 3.66, 1.24, 0.6);
  chair(1.03, 3.03, Math.PI);
  lamp(3.41, 3, 2.35);
  bath(0.88, -4.34, true);
  shower(5.12, -4.1);
  wc(4.92, -2.66);
  box(4.22, 0.93, -2.71, 0.12, 1.86, 1.05, "plaster");
  solid(4.22, -2.71, 0.12, 1.05);
  item("bowl", 2.98, 0.018, -4.04, 1.8, 0.62, 0.91, "white");
  tube(2.98, 0.126, -4.04, 0.054, 0.008, 0.054, "bronze");
  tube(3.52, 0.4, -4.61, 0.045, 0.8, 0.045, "brass");
  box(3.52, 0.8, -4.48, 0.045, 0.04, 0.3, "brass");
  solid(2.98, -4.04, 1.78, 0.9);
  lamp(2.22, 3.02, -3.14);
  lamp(-3.04, 3, -2.64);
  chair(4.63, 5.75, -1.04);
  chair(-4.63, 5.75, 1.04);
}

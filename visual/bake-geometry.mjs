// Exports opaque static triangles in world metres. Moving joinery is handled by the renderer.
import fs from "node:fs";
import * as T from "three";
import { shapes } from "../src/world.js";
import { architecture } from "../src/architecture.js";
import { furnish } from "../src/furniture.js";
import { landscape } from "../src/landscape.js";
const output = process.argv[2];
const chunks = [],
  object = new T.Object3D(),
  point = new T.Vector3(),
  raw = new Map();
const omit = new Set([
  "glass",
  "glow",
  "aqua",
  "grove",
  "oliveSpray",
  "citrusSpray",
  "lavender",
  "rosemary",
  "leaf",
  "bloom",
  "herb",
]);
function add(shape, x, y, z, width, height, depth, mat, options = {}) {
  if (options.parent || omit.has(mat) || Math.max(width, height, depth) < 0.07)
    return;
  const g = typeof shape === "string" ? shapes[shape] : shape;
  if (!raw.has(g))
    raw.set(g, (g.index ? g.toNonIndexed() : g).attributes.position);
  object.position.set(x, y, z);
  object.scale.set(width, height, depth);
  object.rotation.set(...(options.rot || [0, 0, 0]));
  object.updateMatrix();
  const pos = raw.get(g),
    out = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++)
    point
      .fromBufferAttribute(pos, i)
      .applyMatrix4(object.matrix)
      .toArray(out, 3 * i);
  chunks.push(Buffer.from(out.buffer));
}
const w = {
  scene: new T.Scene(),
  parts: [],
  fixtures: [],
  pickables: [],
  add,
  box: (...a) => add("cube", ...a),
  block() {},
};
architecture(w);
furnish(w);
landscape(w);
fs.writeFileSync(output + "/triangles.raw", Buffer.concat(chunks));
fs.writeFileSync(output + "/lamps.json", JSON.stringify(w.fixtures));

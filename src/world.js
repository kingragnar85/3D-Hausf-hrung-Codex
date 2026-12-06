import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const FLOOR = 3.25;
export const BASE = import.meta.env?.BASE_URL || "./";
const cube = new T.BoxGeometry(1, 1, 1);
const round = new RoundedBoxGeometry(1, 1, 1, 2, 0.1);
const sphere = new T.SphereGeometry(0.5, 16, 12);
const cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 20);
const jar = new T.LatheGeometry(
  [
    [0.2, 0],
    [0.35, 0.03],
    [0.48, 0.3],
    [0.49, 0.55],
    [0.4, 0.77],
    [0.29, 0.87],
    [0.29, 0.94],
    [0.32, 0.96],
    [0.32, 1],
    [0.25, 1],
    [0.25, 0.84],
  ].map((p) => new T.Vector2(...p)),
  20,
);
const bowl = new T.LatheGeometry(
  [
    [0, 0],
    [0.28, 0],
    [0.36, 0.055],
    [0.43, 0.3],
    [0.49, 0.78],
    [0.5, 0.94],
    [0.49, 1],
    [0.46, 1],
    [0.445, 0.91],
    [0.41, 0.63],
    [0.34, 0.33],
    [0.22, 0.19],
    [0, 0.16],
  ].map((p) => new T.Vector2(...p)),
  48,
);
export const shapes = { cube, round, sphere, cylinder, jar, bowl };
export function createWorld(scene, manager) {
  const mats = {},
    batches = new Map(),
    blockers = [[], []],
    fixtures = [],
    parts = [],
    pickables = [];
  const texLoader = new T.TextureLoader(manager);
  for (const [name, color, texture] of [
    ["plaster", 0xf3e7d2],
    ["stone", 0xffffff, "limestone"],
    ["paving", 0xffffff, "travertine"],
    ["oak", 0xffffff, "oak"],
    ["teak", 0xb48353, "oak"],
    ["bronze", 0x594a3c],
    ["rail", 0x988b72],
    ["roof", 0xe8deca],
    ["gate", 0x514f48],
    ["fabric", 0xe9ddc9],
    ["olive", 0x87906a],
    ["blue", 0x849ca8],
    ["white", 0xf4eee2],
    ["screen", 0x272d2c],
    ["brass", 0xb3905b],
    ["soil", 0xaa9272],
    ["grass", 0x9c9b6c],
    ["road", 0x92948c],
    ["bark", 0x796f51],
    ["leaf", 0x708052],
    ["leafLight", 0x929e76],
    ["citrus", 0x4a703f],
    ["citrusLight", 0x67864d],
    ["orange", 0xe79529],
    ["herb", 0x7d8964],
    ["bloom", 0x9c84ac],
    ["pot", 0xb48261],
    ["water", 0x57b8b2],
    ["mirror", 0xbbc5b8],
    ["linen", 0xf7eedb],
  ]) {
    const m = new T.MeshStandardMaterial({ color, roughness: 0.82 });
    mats[name] = m;
    if (texture) {
      const map = texLoader.load(BASE + "textures/" + texture + ".jpg");
      map.wrapS = map.wrapT = T.RepeatWrapping;
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = 4;
      m.map = map;
    }
  }
  for (const [name, file] of [
    ["oliveSpray", "olive-leaves"],
    ["citrusSpray", "orange-leaves"],
    ["grove", "grove"],
  ]) {
    const map = texLoader.load(
      BASE + "textures/" + file + (file === "grove" ? ".webp" : ".png"),
    );
    map.colorSpace = T.SRGBColorSpace;
    mats[name] = new T.MeshStandardMaterial({
      map,
      side: T.DoubleSide,
      alphaTest: 0.43,
      roughness: 0.88,
    });
  }
  mats.glass = new T.MeshStandardMaterial({
    color: 0xbcd8d7,
    transparent: true,
    opacity: 0.25,
    roughness: 0.14,
    side: T.DoubleSide,
    depthWrite: false,
  });
  mats.glow = new T.MeshStandardMaterial({
    color: 0xffe6a8,
    emissive: 0xffb661,
    emissiveIntensity: 0.3,
  });
  mats.aqua = new T.MeshStandardMaterial({
    color: 0xb8ffff,
    emissive: 0x68eceb,
    emissiveIntensity: 0.4,
  });
  const textureCubes = new Map(),
    dummy = new T.Object3D();
  function add(shape, x, y, z, w, h, d, mat, options = {}) {
    let geometry = typeof shape === "string" ? shapes[shape] : shape;
    let sx = w,
      sy = h,
      sz = d;
    if (geometry === cube && mats[mat]?.map) {
      const key = [w, h, d].join("/");
      if (!textureCubes.has(key)) {
        const g = new T.BoxGeometry(w, h, d);
        const uv = g.attributes.uv;
        for (let i = 0; i < 24; i++) {
          const face = Math.floor(i / 4);
          const a = face < 2 ? d : w,
            b = face === 2 || face === 3 ? d : h;
          uv.setXY(i, (uv.getX(i) * a) / 2.5, (uv.getY(i) * b) / 2.5);
        }
        textureCubes.set(key, g);
      }
      geometry = textureCubes.get(key);
      sx = sy = sz = 1;
    }
    const group = options.parent;
    if (group) {
      const obj = new T.Mesh(geometry, mats[mat]);
      obj.position.set(x, y, z);
      obj.scale.set(sx, sy, sz);
      obj.rotation.set(...(options.rot || [0, 0, 0]));
      obj.castShadow = mat !== "glass";
      obj.receiveShadow = true;
      group.add(obj);
      return obj;
    }
    dummy.position.set(x, y, z);
    dummy.rotation.set(...(options.rot || [0, 0, 0]));
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    const tag = options.tag || "solid";
    const key = [geometry.uuid, mat, tag, options.shadow !== false].join("/");
    if (!batches.has(key))
      batches.set(key, {
        geometry,
        mat,
        tag,
        shadow: options.shadow !== false,
        matrices: [],
      });
    batches.get(key).matrices.push(dummy.matrix.clone());
  }
  function block(level, x1, z1, x2, z2) {
    blockers[level].push({
      x1: Math.min(x1, x2),
      x2: Math.max(x1, x2),
      z1: Math.min(z1, z2),
      z2: Math.max(z1, z2),
    });
  }
  function finish() {
    const small = new Map();
    for (const { geometry, mat, tag, shadow, matrices } of batches.values()) {
      if (matrices.length < 12 && geometry.attributes.position.count < 1600) {
        const id = [mat, tag, shadow].join("/");
        if (!small.has(id)) small.set(id, { mat, tag, shadow, geos: [] });
        for (const m of matrices) {
          const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
          g.applyMatrix4(m);
          small.get(id).geos.push(g);
        }
        continue;
      }
      const mesh = new T.InstancedMesh(geometry, mats[mat], matrices.length);
      matrices.forEach((v, i) => mesh.setMatrixAt(i, v));
      mesh.computeBoundingSphere();
      mesh.userData.tag = tag;
      mesh.castShadow = shadow && mat !== "glass";
      mesh.receiveShadow = true;
      scene.add(mesh);
      if (tag !== "scenery") pickables.push(mesh);
    }
    for (const { mat, tag, shadow, geos } of small.values()) {
      const mesh = new T.Mesh(mergeGeometries(geos), mats[mat]);
      mesh.userData.tag = tag;
      mesh.castShadow = shadow && mat !== "glass";
      mesh.receiveShadow = true;
      scene.add(mesh);
      if (tag !== "scenery") pickables.push(mesh);
      geos.forEach((g) => g.dispose());
    }
    batches.clear();
  }
  return {
    scene,
    mats,
    add,
    box: (...a) => add("cube", ...a),
    block,
    blockers,
    fixtures,
    parts,
    pickables,
    finish,
  };
}
export function randomSeed(seed) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

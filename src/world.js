import { assetUrl } from "./asset-url.js";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const FLOOR = 3.25;
const cube = new T.BoxGeometry(1, 1, 1);
const round = new RoundedBoxGeometry(1, 1, 1, 2, 0.1);
const sphere = new T.SphereGeometry(0.5, 24, 16);
const cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 48);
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
  40,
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
  const textures = new Map();
  function texture(file, color = false) {
    if (!textures.has(file)) {
      const t = texLoader.load(assetUrl("textures/" + file));
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.colorSpace = color ? T.SRGBColorSpace : T.NoColorSpace;
      t.anisotropy = 8;
      textures.set(file, t);
    }
    return textures.get(file);
  }
  for (const [name, color, tile, metres, relief, rough] of [
    ["plaster", 0xf0dfc6, "lime", 1.15, 0.12, 0.98],
    ["stone", 0xfbf3e7, "limestone", 2.45, 0.9, 0.95],
    ["paving", 0xf7f2e9, "travertine", 2.42, 0.47, 0.83],
    ["slab", 0xfff7e9, "slab", 1.25, 0.31, 0.62],
    ["oak", 0xf7e7ce, "oak", 1.13, 0.32, 0.76],
    ["teak", 0xc3a17b, "oak", 1.38, 0.48, 0.85],
    ["bronze", 0x56493a],
    ["rail", 0x8c806c],
    ["roof", 0xe7d9c4, "lime", 1.1, 0.22, 0.93],
    ["gate", 0x716c62],
    ["fabric", 0xd7c8b3],
    ["olive", 0x858765],
    ["blue", 0x8296a0],
    ["white", 0xf6f1e7],
    ["screen", 0x151b1c],
    ["brass", 0xba9464],
    ["soil", 0xb9a68c],
    ["grass", 0xefebce, "gravel", 1.17, 0.7, 0.97],
    ["road", 0x7d7a70, "lime", 1.75, 0.7, 0.98],
    ["bark", 0xd2c7af, "bark", 1, 0.8, 0.97],
    ["leaf", 0x71805c],
    ["leafLight", 0x9ca58a],
    ["citrus", 0x526d3e],
    ["citrusLight", 0x6f874d],
    ["orange", 0xf09828],
    ["herb", 0x879473],
    ["bloom", 0x9980aa],
    ["pot", 0xb48b6e],
    ["water", 0x50a7a5],
    ["mirror", 0xb5bfba],
    ["linen", 0xece3d3],
    ["rug", 0xc3b194],
    ["seam", 0xb4a48d],
    ["tile", 0xabdbd6, "slab", 0.8, 0.22, 0.57],
  ]) {
    const m = (mats[name] = new T.MeshStandardMaterial({
      color,
      roughness: rough ?? 0.76,
    }));
    m.name = name;
    if (tile) {
      m.map = texture(tile + ".jpg", true);
      m.normalMap = texture(tile + "-n.webp");
      m.roughnessMap = texture(tile + "-r.webp");
      m.normalScale.setScalar(relief);
      m.userData.metres = metres;
    }
  }
  for (const name of ["fabric", "linen", "olive", "blue", "rug", "seam"]) {
    const m = mats[name];
    m.map = texture("woven.jpg", true);
    m.normalMap = texture("weave-normal.jpg");
    m.roughnessMap = texture("weave-arm.jpg");
    m.normalScale.setScalar(name === "rug" ? 0.75 : 0.38);
    m.userData.metres = name === "rug" ? 0.42 : 0.29;
    m.roughness = 0.98;
  }
  for (const [name, metalness, roughness] of [
    ["bronze", 0.72, 0.38],
    ["gate", 0.36, 0.51],
    ["rail", 0.83, 0.3],
    ["brass", 0.82, 0.29],
    ["white", 0.02, 0.21],
    ["mirror", 0.99, 0.09],
    ["screen", 0.28, 0.19],
    ["pot", 0.04, 0.59],
  ])
    Object.assign(mats[name], { metalness, roughness });
  for (const [name, file] of [
    ["oliveSpray", "olive-leaves.png"],
    ["citrusSpray", "orange-leaves.png"],
    ["lavender", "lavender.webp"],
    ["rosemary", "rosemary.webp"],
    ["grove", "grove.webp"],
  ]) {
    mats[name] = new T.MeshStandardMaterial({
      name,
      map: texture(file, true),
      side: T.DoubleSide,
      alphaTest: 0.39,
      alphaToCoverage: true,
      roughness: 0.88,
    });
  }
  for (const [name, color] of [
    ["oliveSpray", 0xa2b38a],
    ["grove", 0xb4bd98],
    ["citrusSpray", 0xb0ba95],
    ["lavender", 0xb2b998],
    ["rosemary", 0xabb98d],
  ])
    mats[name].color.set(color);
  mats.hillside = new T.MeshStandardMaterial({
    map: texture("hillside.webp", true),
    vertexColors: true,
    roughness: 1,
  });
  for (const name of ["oliveDetail", "citrusDetail"]) {
    mats[name] =
      mats[name === "oliveDetail" ? "oliveSpray" : "citrusSpray"].clone();
    mats[name].name = name;
  }
  mats.print = new T.MeshStandardMaterial({
    map: texture("print.webp", true),
    roughness: 0.96,
  });
  for (const n of ["fabric", "linen", "olive", "blue", "rug"])
    mats[n].side = T.DoubleSide;
  mats.glass = new T.MeshPhysicalMaterial({
    name: "glass",
    color: 0xa2c8bc,
    metalness: 0.16,
    roughness: 0.045,
    transparent: true,
    opacity: 0.2,
    side: T.FrontSide,
    depthWrite: false,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.4,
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
  const detailMeshes = [];
  const textureCubes = new Map(),
    dummy = new T.Object3D();
  function add(shape, x, y, z, w, h, d, mat, options = {}) {
    let geometry = typeof shape === "string" ? shapes[shape] : shape;
    let sx = w,
      sy = h,
      sz = d;
    if (geometry === cube && mats[mat]?.userData.metres) {
      const metres = mats[mat].userData.metres;
      const grain = mat === "oak" || mat === "teak";
      const anchored =
        !options.parent &&
        !options.rot &&
        ["plaster", "paving", "stone", "roof", "grass"].includes(mat);
      const key = [w, h, d, metres, grain, ...(anchored ? [x, y, z] : [])].join(
        "/",
      );
      if (!textureCubes.has(key)) {
        const g = new T.BoxGeometry(w, h, d);
        const uv = g.attributes.uv;
        for (let i = 0; i < 24; i++) {
          const face = Math.floor(i / 4);
          const a = face < 2 ? d : w,
            b = face === 2 || face === 3 ? d : h;
          const u = (uv.getX(i) * a) / metres,
            v = (uv.getY(i) * b) / metres;
          if (anchored) {
            const originU = [-z, z, x, x, x, -x][face] - a / 2;
            const originV = (face === 2 ? -z : face === 3 ? z : y) - b / 2;
            uv.setXY(i, u + originU / metres, v + originV / metres);
          } else if (grain && b > a) uv.setXY(i, v, -u);
          else uv.setXY(i, u, v);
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
    const key = [
      geometry.uuid,
      mat,
      tag,
      options.shadow !== false,
      options.cluster ?? "",
    ].join("/");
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
      if (mat.endsWith("Detail")) detailMeshes.push(mesh);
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
    reflections: [],
    updateDetail(camera) {
      for (const mesh of detailMeshes)
        mesh.visible =
          camera.position.distanceTo(mesh.boundingSphere.center) <
          27 + mesh.boundingSphere.radius;
    },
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

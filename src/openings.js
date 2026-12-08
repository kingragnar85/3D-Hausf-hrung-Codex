import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { FLOOR } from "./world.js";

export function opening(w, spec) {
  const {
    id,
    level = 0,
    x,
    z,
    axis = "x",
    width,
    height = 2.32,
    sill = 0,
    type = "door",
    material = "oak",
    reverse = false,
  } = spec;
  const root = new T.Group();
  root.position.set(x, level * FLOOR + sill, z);
  root.rotation.y = axis === "x" ? 0 : -Math.PI / 2;
  w.scene.add(root);
  const pivot = new T.Group();
  root.add(pivot);
  const kind = {
    door: "Tür",
    slider: "Schiebetür",
    window: "Fenster",
    garage: "Garagentor",
    gate: "Tor",
    wicket: "Gartentor",
  }[type];
  const p = {
    ...spec,
    level,
    axis,
    width,
    height,
    sill,
    type,
    root,
    pivot,
    kind,
    progress: 0,
    target: 0,
    segments: [],
  };
  const add = (a, b, c, ww, hh, dd, m, parent = pivot) =>
    w.box(a, b, c, ww, hh, dd, m, { parent });
  const f = 0.055;
  const glazed = type === "window" || type === "slider";
  const sliding = type === "slider" || type === "gate";
  const garage = type === "garage";
  const leafW = type === "slider" ? width / 2 : width;
  if (type !== "gate" && type !== "wicket") {
    add(0, height / 2, 0, f, height, 0.16, "bronze", root);
    add(width, height / 2, 0, f, height, 0.16, "bronze", root);
    add(width / 2, height, 0, width + 0.05, 0.08, 0.16, "bronze", root);
  }
  if (glazed) {
    add(
      width / 2,
      -0.026,
      0,
      width + 0.085,
      0.054,
      type === "window" ? 0.27 : 0.22,
      "slab",
      root,
    );
    if (type === "slider")
      for (const rail of [-0.088, 0.001])
        add(width / 2, 0.016, rail, width, 0.028, 0.021, "rail", root);
  } else if (type === "door")
    for (const y of [0.23, height * 0.53, height - 0.24])
      add(0.016, y, 0.045, 0.038, 0.113, 0.038, "brass");
  function sash(start, span, parent) {
    add(
      start + span / 2,
      height / 2,
      0,
      span - 0.04,
      height - 0.08,
      0.035,
      "glass",
      parent,
    );
    for (const a of [start + 0.035, start + span - 0.035])
      add(a, height / 2, 0, 0.065, height, 0.075, "bronze", parent);
    for (const b of [0.045, height - 0.045])
      add(start + span / 2, b, 0, span, 0.09, 0.075, "bronze", parent);
  }
  if (glazed) {
    sash(0, leafW, pivot);
    if (type === "slider") {
      const fixed = new T.Group();
      fixed.position.z = -0.09;
      root.add(fixed);
      sash(width / 2, width / 2, fixed);
    }
    add(leafW - 0.12, height * 0.48, 0.065, 0.035, 0.23, 0.055, "brass");
  } else {
    if (type === "gate" || type === "wicket" || garage) {
      const n = garage ? 10 : 13,
        step = height / n;
      for (let i = 0; i < n; i++)
        add(
          leafW / 2,
          (i + 0.5) * step,
          0,
          leafW - 0.025,
          step - (garage ? 0.009 : 0.019),
          0.085,
          material,
        );
      for (const x of [0.038, leafW - 0.038])
        add(x, height / 2, -0.026, 0.061, height, 0.095, "gate");
    } else
      add(
        leafW / 2,
        height / 2,
        0,
        leafW - 0.04,
        height - 0.04,
        0.095,
        material,
      );
    if (garage || type === "gate" || type === "wicket") {
      if (garage) add(leafW * 0.77, 0.92, 0.063, 0.2, 0.044, 0.035, "rail");
    } else {
      for (let i = 1; i < 6; i++)
        add(
          (leafW * i) / 6,
          height / 2,
          0.051,
          0.009,
          height - 0.06,
          0.008,
          "teak",
        );
      for (const side of [-1, 1])
        add(leafW - 0.15, 1.05, side * 0.083, 0.16, 0.045, 0.086, "brass");
    }
  }
  if (type === "gate") {
    for (const z of [-0.24, 0.6]) {
      add(-0.14, 1.02, z, 0.18, 0.27, 0.055, "bronze", root);
      add(
        -0.14,
        1.04,
        z + (z > 0 ? 0.033 : -0.033),
        0.08,
        0.08,
        0.019,
        "brass",
        root,
      );
    }
  }
  p.update = (v) => {
    p.progress = v;
    const t = v * v * (3 - 2 * v);
    if (garage) {
      pivot.rotation.x = -t * Math.PI * 0.5;
      pivot.position.set(0, height * (1 - Math.cos(pivot.rotation.x)), 0);
    } else if (sliding) {
      pivot.position.x = t * (type === "slider" ? width * 0.48 : -width * 0.98);
    } else pivot.rotation.y = t * (reverse ? 1 : -1) * Math.PI * 0.5;
    root.updateMatrixWorld(true);
    function segment(a, b, parent) {
      const A = parent.localToWorld(
        new T.Vector3(a, garage ? height * 0.08 : 0.5, 0),
      );
      const B = parent.localToWorld(
        new T.Vector3(b, garage ? height * 0.08 : 0.5, 0),
      );
      return [A.x, A.z, B.x, B.z];
    }
    p.segments = [];
    if (!garage) p.segments.push(segment(0, leafW, pivot));
    else if (pivot.position.y < 1.78) {
      const limit = Math.min(
        height,
        (1.78 - pivot.position.y) / Math.max(0.001, Math.cos(pivot.rotation.x)),
      );
      const slices = Math.max(
        1,
        Math.ceil((limit * Math.abs(Math.sin(pivot.rotation.x))) / 0.2),
      );
      for (let i = 0; i <= slices; i++) {
        const a = pivot.localToWorld(new T.Vector3(0, (limit * i) / slices, 0));
        const b = pivot.localToWorld(
          new T.Vector3(leafW, (limit * i) / slices, 0),
        );
        p.segments.push([a.x, a.z, b.x, b.z]);
      }
    }
    if (type === "slider") p.segments.push(segment(width / 2, width, root));
  };
  // Batch stationary and moving joinery separately, keeping their hinge transforms.
  for (const group of [
    root,
    pivot,
    ...root.children.filter((child) => child.isGroup && child !== pivot),
  ]) {
    const groups = new Map();
    for (const child of [...group.children]) {
      if (!child.isMesh) continue;
      if (!groups.has(child.material)) groups.set(child.material, []);
      groups.get(child.material).push(child);
    }
    for (const [material, meshes] of groups) {
      if (meshes.length < 2) continue;
      const copies = meshes.map((mesh) => {
        mesh.updateMatrix();
        group.remove(mesh);
        return mesh.geometry.clone().applyMatrix4(mesh.matrix);
      });
      const result = new T.Mesh(mergeGeometries(copies), material);
      result.castShadow = meshes[0].castShadow;
      result.receiveShadow = true;
      group.add(result);
      copies.forEach((g) => g.dispose());
    }
  }
  p.update(0);
  root.traverse((o) => {
    if (o.isMesh) {
      o.userData.part = p;
      w.pickables.push(o);
    }
  });
  w.parts.push(p);
  return p;
}
export function distanceToSegment(x, z, [ax, az, bx, bz]) {
  const dx = bx - ax,
    dz = bz - az;
  const t = Math.max(
    0,
    Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)),
  );
  return Math.hypot(x - ax - t * dx, z - az - t * dz);
}
export function animateOpenings(parts, dt, player) {
  for (const p of parts) {
    const old = p.progress;
    if (old === p.target) continue;
    p.update(
      old +
        Math.sign(p.target - old) *
          Math.min(
            Math.abs(p.target - old),
            dt * (p.type === "garage" ? 0.7 : 1.55),
          ),
    );
    if (
      player &&
      player.level === p.level &&
      p.type !== "window" &&
      p.segments.some((s) => distanceToSegment(player.x, player.z, s) < 0.28)
    ) {
      p.update(old);
      p.target = old < p.target ? 0 : 1;
    }
  }
}

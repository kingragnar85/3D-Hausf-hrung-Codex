import * as T from "three";
import { randomSeed } from "./world.js";
const rand = randomSeed(1938);
const range = (a, b) => a + (b - a) * rand();
const leafGeo = new T.IcosahedronGeometry(0.5, 0);
const spray = new T.PlaneGeometry(1, 1);
const tuft = new T.ConeGeometry(0.5, 1, 5);
const branchGeo = new T.CylinderGeometry(0.34, 0.5, 1, 7);
export function landscape(w) {
  const { box, add, block } = w,
    outside = { tag: "scenery" },
    ground = { tag: "floor" };
  box(-0.5, -0.36, 3.5, 29.3, 0.52, 27, "grass", ground);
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
  const water = new T.Mesh(
    new T.PlaneGeometry(pw, pd),
    new T.ShaderMaterial({
      uniforms: { time: { value: 0 }, night: { value: 0 } },
      vertexShader:
        "varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}",
      fragmentShader: `varying vec3 world;uniform float time;uniform float night;
    void main(){vec2 p=world.xz;float t=time*.36;
      float a=sin(p.x*7.+sin(p.y*8.+t)*1.3+t)+sin(p.y*7.-p.x*2.-t);
      float b=sin(p.y*11.+cos(p.x*5.-t)*1.7)+sin(p.x*10.+p.y*4.+t);
      float lace=pow(max(0.,1.-abs(a)*.69),7.)*.24+pow(max(0.,1.-abs(b)*.73),9.)*.14;
      float wave=sin(p.y*4.3+p.x*2.+t+sin(p.x*5.))*.5+.5;
      vec3 day=mix(vec3(.018,.28,.31),vec3(.06,.53,.54),wave*.43+smoothstep(7.,11.,p.y)*.45);
      vec3 dark=vec3(.02,.23,.27)+vec3(.04,.31,.32)*exp(-abs(p.y-7.2)*.80)*(.40+.60*pow(cos(p.x*1.14),8.));
      gl_FragColor=vec4(mix(day,dark,night)+lace*vec3(.35,.52,.45)*(1.-night*.59),1.);
      #include <colorspace_fragment>
    }`,
    }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(X, 0.008, Z);
  w.scene.add(water);
  water.userData.tag = "water";
  w.pickables.push(water);
  for (const x of [5.21, 7.99, 10.77])
    box(x, 0.061, Z - pd / 2 + 0.11, 0.27, 0.055, 0.04, "aqua");
  // Pergola with deep beams, repeated battens and a six-place dining table.
  for (const x of [-1.76, 4.82])
    for (const z of [5.03, 7.73]) {
      box(x, 1.48, z, 0.19, 2.96, 0.19, "teak");
      block(0, x - 0.1, z - 0.1, x + 0.1, z + 0.1);
    }
  for (const z of [5.02, 7.73]) box(1.53, 2.91, z, 7.02, 0.23, 0.18, "teak");
  for (let i = 0; i < 24; i++)
    box(-1.88 + i * 0.296, 3.066, 6.37, 0.092, 0.13, 3.19, "teak");
  box(1.38, 0.78, 6.54, 2.32, 0.11, 0.84, "oak");
  block(0, 0.22, 6.12, 2.54, 6.96);
  for (const x of [0.53, 2.23]) box(x, 0.39, 6.54, 0.115, 0.76, 0.62, "teak");
  for (let i = 0; i < 3; i++)
    for (const side of [-1, 1]) {
      const x = 0.53 + i * 0.85,
        z = 6.54 + side * 0.68;
      box(x, 0.46, z, 0.51, 0.1, 0.47, "teak");
      box(x, 0.73, z + side * 0.2, 0.49, 0.43, 0.075, "teak");
      for (const dx of [-0.18, 0.18])
        for (const dz of [-0.16, 0.16])
          box(x + dx, 0.23, z + dz, 0.048, 0.43, 0.048, "teak");
      block(0, x - 0.26, z - 0.23, x + 0.26, z + 0.23);
    }
  for (const x of [5.2, 7.28, 9.36, 11.44]) {
    const z = 12.02;
    box(x, 0.26, z, 0.81, 0.13, 1.76, "teak");
    add("round", x, 0.37, z - 0.23, 0.76, 0.12, 1.21, "linen");
    add("round", x, 0.59, z + 0.55, 0.76, 0.12, 0.87, "linen", {
      rot: [-0.57, 0, 0],
    });
    for (const dx of [-0.3, 0.3])
      for (const dz of [-0.62, 0.62])
        box(x + dx, 0.14, z + dz, 0.088, 0.27, 0.088, "teak");
    block(0, x - 0.42, z - 0.86, x + 0.42, z + 0.91);
  }
  for (const x of [-3.88, -1.7, 4.79]) {
    box(x, 2.17, 4.97, 0.13, 0.31, 0.14, "bronze");
    box(x, 2.04, 5.012, 0.11, 0.064, 0.13, "glow");
    w.fixtures.push([x, 2.14, 5.3, 8]);
  }
  for (const x of [-11.16, -5.44, -3.82]) {
    box(x, 1.49, 14.65, 0.12, 0.26, 0.08, "glow");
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
      branchGeo,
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
    stick([x, y0, z], trunk, s * 0.39);
    if (collides)
      block(0, x - s * 0.18, z - s * 0.18, x + s * 0.18, z + s * 0.18);
    for (let i = 0; i < 8; i++) {
      const a = i * 2.39 + range(-0.3, 0.3),
        r = range(0.61, 1.13) * s;
      const tip = [
        x + Math.cos(a) * r,
        s * range(1.71, 2.44),
        z + Math.sin(a) * r,
      ];
      stick(trunk, tip, s * 0.18);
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
            range(0.92, 1.34) * s,
            range(0.69, 1.09) * s,
            1,
            orange ? "citrusSpray" : "oliveSpray",
            {
              ...outside,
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
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4,
        r = range(0.02, 0.37) * s,
        sz = range(0.27, 0.56) * s;
      const xx = x + Math.sin(a) * r,
        zz = z + Math.cos(a) * r;
      add(tuft, xx, sz * 0.5 - 0.045, zz, 0.21 * s, sz, 0.21 * s, "herb", {
        ...outside,
        rot: [Math.cos(a) * 0.26, 0, Math.sin(a) * 0.26],
      });
      if (lavender)
        add(
          leafGeo,
          xx,
          sz - 0.044,
          zz,
          0.072 * s,
          0.156 * s,
          0.072 * s,
          "bloom",
          outside,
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
    for (let i = 0; i < 8; i++)
      add(
        leafGeo,
        x + range(-0.2, 0.2),
        s + 0.17 + rand() * 0.28,
        z + range(-0.16, 0.16),
        0.22,
        0.59,
        0.22,
        "leaf",
        outside,
      );
  }
  box(0, -0.17, 16.0, 126, 0.19, 3.25, "road", ground);
  box(-0.5, -0.69, 3.55, 29.3, 0.51, 27.1, "soil", outside);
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
      edge * (0.28 + 0.12 * Math.sin(x * 0.071)) +
      Math.min(edge * 0.13, 1.25) * Math.sin(z * 0.18 + x * 0.12)
    );
  }
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i);
    pos.setY(i, terrainY(x, z));
    tone
      .set(0xa6a27c)
      .offsetHSL(
        Math.sin(x * 0.09) * 0.012,
        Math.cos(z * 0.13) * 0.045,
        Math.sin(z * 0.15 + x * 0.13) * 0.048 + rand() * 0.04,
      );
    colors.push(tone.r, tone.g, tone.b);
  }
  land.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  land.computeVertexNormals();
  const terrain = new T.Mesh(
    land,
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
  return water.material.uniforms;
}

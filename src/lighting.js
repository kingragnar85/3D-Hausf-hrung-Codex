import * as T from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { indirectLighting } from "./material-light.js";
import { assetUrl } from "./asset-url.js";

export function lighting(w, water, manager) {
  const scene = w.scene;
  const panorama = new T.TextureLoader(manager).load(
    assetUrl("textures/crete.webp"),
  );
  panorama.colorSpace = T.SRGBColorSpace;
  panorama.wrapS = T.RepeatWrapping;
  new HDRLoader(manager).load(assetUrl("textures/terrace-light.hdr"), (hdr) => {
    hdr.mapping = T.EquirectangularReflectionMapping;
    scene.environment = hdr;
    scene.environmentRotation.y = 0.91;
  });
  const hemi = new T.HemisphereLight(0xfff3dc, 0xc0ad8e, 1.8);
  const sun = new T.DirectionalLight(0xffe6bb, 3);
  sun.position.set(-12, 14, 24);
  sun.target.position.set(0, 1, 2);
  scene.add(sun.target);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -19,
    right: 19,
    top: 16,
    bottom: -16,
    near: 1,
    far: 78,
  });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.00012;
  sun.shadow.normalBias = 0.013;
  scene.add(hemi, sun);
  scene.fog = new T.FogExp2(0xc3d3cc, 0.009);
  const sky = new T.Mesh(
    new T.SphereGeometry(460, 48, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { night: { value: 0 }, panorama: { value: panorama } },
      vertexShader:
        "varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 dir;uniform float night;uniform sampler2D panorama;
      float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){vec3 d=normalize(dir);float h=max(0.,d.y);
      vec2 uv=vec2(atan(d.z,d.x)/6.2831853+.91,asin(clamp(d.y,-1.,1.))/3.14159265+.495);
      vec2 dx=dFdx(uv),dy=dFdy(uv);dx.x-=round(dx.x);dy.x-=round(dy.x);
      vec3 day=textureGrad(panorama,uv,dx,dy).rgb;
      vec3 dark=day*vec3(.066,.104,.18)+vec3(.006,.011,.025);
      float star=step(.9988,hash(floor(d.xz/(h+.65)*620.)))*smoothstep(.04,.44,h);
      gl_FragColor=vec4(mix(day,dark+vec3(star*.65),night),1.);
      #include <colorspace_fragment>
      }`,
    }),
  );
  scene.add(sky);
  const warm = indirectLighting(w, manager, water);
  const lamps = Array.from({ length: 3 }, () => {
    const l = new T.PointLight(0xffc183, 0, 9, 2);
    scene.add(l);
    return l;
  });
  let current = 0,
    t = 0,
    lastSort = -10;
  let ranked = [];
  function tick(dt, target, camera) {
    current +=
      Math.sign(target - current) *
      Math.min(Math.abs(target - current), dt * 0.56);
    if (Math.abs(current - warm.value) > 0.00001) w.reflectionRevision++;
    warm.value = current;
    t += dt;
    water.time.value = t;
    water.night.value = current;
    sky.material.uniforms.night.value = current;
    sun.intensity = 2.65 * (1 - current) + 0.12 * current;
    scene.environmentIntensity = 1.65 * (1 - current) + 0.075 * current;
    hemi.intensity = 1.52 * (1 - current) + 0.28 * current;
    sun.color.set(0xffe6c6).lerp(new T.Color(0xc2d6ff), current);
    hemi.color.set(0xfff6e8).lerp(new T.Color(0xa6bdde), current);
    hemi.groundColor.set(0xb7aa96).lerp(new T.Color(0x9b816d), current);
    scene.fog.color.set(0xc5d4ce).lerp(new T.Color(0x26374d), current);
    w.mats.glow.emissiveIntensity = 0.2 + current * 3.1;
    w.mats.aqua.emissiveIntensity = 0.2 + current * 2.3;
    if (t - lastSort > 0.24 || !ranked.length) {
      lastSort = t;
      ranked = [...w.fixtures]
        .sort((a, b) => score(a) - score(b))
        .slice(0, lamps.length);
      function score(f) {
        return (
          (camera.position.x - f[0]) ** 2 +
          (camera.position.z - f[2]) ** 2 +
          4 * (camera.position.y - f[1]) ** 2
        );
      }
    }
    lamps.forEach((l, i) => {
      const a = ranked[i];
      if (a) {
        l.position.set(a[0], a[1], a[2]);
        l.intensity = a[3] * (0.045 + current * 0.87);
      }
    });
  }
  function shadows(size, renderer) {
    if (sun.shadow.mapSize.x !== size) {
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
      sun.shadow.mapSize.set(size, size);
    }
    renderer.shadowMap.needsUpdate = true;
  }
  return { tick, shadows };
}

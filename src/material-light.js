import * as T from "three";
import { location, isInterior } from "./navigation.js";

// Two metre-based light fields preserve the warm light from distant fittings
// when the nearby point lights are being used elsewhere on the property.
export function indirectLighting(w) {
  const n = 144,
    data = new Uint8Array(n * n * 4),
    night = { value: 0 };
  const lamps = w.fixtures.map(([x, y, z, power]) => ({
    x,
    y,
    z,
    power,
    level: y > 3.32 ? 1 : 0,
    area: location(x, z, y > 3.32 ? 1 : 0),
  }));
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * 32 - 16,
        z = ((j + 0.5) / n) * 32 - 12,
        idx = 4 * (j * n + i);
      for (const level of [0, 1]) {
        const area = location(x, z, level);
        let value = 0;
        for (const light of lamps) {
          if (light.level !== level) continue;
          if (
            light.area !== area &&
            (isInterior(area) || isInterior(light.area))
          )
            continue;
          const d2 = (light.x - x) ** 2 + (light.z - z) ** 2;
          value +=
            light.power * 0.13 * Math.exp(-d2 / (isInterior(area) ? 7.4 : 3.1));
        }
        data[idx + level] = Math.round(255 * Math.min(1, value));
      }
      data[idx + 3] = 255;
    }
  const field = new T.DataTexture(data, n, n);
  field.minFilter = field.magFilter = T.LinearFilter;
  field.needsUpdate = true;
  for (const [name, m] of Object.entries(w.mats)) {
    if (["glass", "mirror", "glow", "aqua", "grove"].includes(name)) continue;
    m.onBeforeCompile = (shader) => {
      shader.uniforms.villaNight = night;
      shader.uniforms.lightField = { value: field };
      shader.vertexShader =
        "varying vec3 villaPosition;\n" +
        shader.vertexShader.replace(
          "#include <project_vertex>",
          `#include <project_vertex>
      vec4 sitePoint=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        sitePoint=instanceMatrix*sitePoint;
      #endif
      villaPosition=(modelMatrix*sitePoint).xyz;`,
        );
      shader.fragmentShader =
        "varying vec3 villaPosition; uniform float villaNight; uniform sampler2D lightField;\n" +
        shader.fragmentShader.replace(
          "#include <lights_fragment_end>",
          `#include <lights_fragment_end>
        vec2 coord=(villaPosition.xz+vec2(16.,12.))/32.;
        vec2 field=texture2D(lightField,coord).rg;
        float lit=mix(field.r,field.g,smoothstep(3.10,3.55,villaPosition.y));
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*lit*villaNight*vec3(.86,.43,.14);`,
        );
    };
  }
  return night;
}

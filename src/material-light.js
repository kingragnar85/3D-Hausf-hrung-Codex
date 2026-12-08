import * as T from "three";
import { assetUrl } from "./asset-url.js";

// Thirty horizontal irradiance slices, 25 cm spacing. Each texel stores sky
// visibility, short-range accessibility and the unobstructed warm fixture field.
export function indirectLighting(w, manager, water) {
  const night = { value: 0 },
    field = new T.TextureLoader(manager).load(
      assetUrl("textures/irradiance.png"),
    );
  field.colorSpace = T.NoColorSpace;
  field.flipY = false;
  field.generateMipmaps = false;
  field.minFilter = field.magFilter = T.LinearFilter;
  const ground = new T.TextureLoader(manager).load(
    assetUrl("textures/floor-contact.png"),
  );
  ground.flipY = false;
  ground.colorSpace = T.NoColorSpace;
  for (const [name, m] of Object.entries(w.mats)) {
    if (["glass", "glow", "aqua", "grove", "mirror", "hillside"].includes(name))
      continue;
    const pool = name === "tile",
      detail = name.endsWith("Detail");
    const floor = ["paving", "rug", "grass"].includes(name);
    m.customProgramCacheKey = () =>
      pool
        ? "pool-lining"
        : detail
          ? "foliage-detail"
          : floor
            ? "ground-contact"
            : "site-irradiance";
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        floorContact: { value: ground },
        villaNight: night,
        lightField: { value: field },
        poolTime: water.time,
      });
      shader.vertexShader =
        "varying vec3 sitePos;\n" +
        shader.vertexShader.replace(
          "#include <project_vertex>",
          `#include <project_vertex>
        vec4 sitePoint=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          sitePoint=instanceMatrix*sitePoint;
        #endif
        sitePos=(modelMatrix*sitePoint).xyz;`,
        );
      if (detail)
        shader.vertexShader = shader.vertexShader.replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
        #ifdef USE_INSTANCING
          float dist=distance(cameraPosition,(modelMatrix*instanceMatrix[3]).xyz);
          transformed*=1.-smoothstep(16.,26.,dist);
        #endif`,
        );
      shader.fragmentShader =
        `varying vec3 sitePos;
        uniform float villaNight,poolTime;uniform sampler2D lightField,floorContact;
        vec3 probe(vec2 xz,float layer){
          vec2 offset=vec2(mod(layer,6.)*120.,floor(layer/6.)*100.);
          return texture2D(lightField,(offset+clamp(xz,vec2(.5),vec2(119.5,99.5)))/vec2(720.,500.)).rgb;
        }\n` +
        shader.fragmentShader.replace(
          "#include <lights_fragment_end>",
          `#include <lights_fragment_end>
          vec3 ns=inverseTransformDirection(nonPerturbedNormal,viewMatrix);
          vec3 s=sitePos+ns*.145;
          vec2 xz=(s.xz+vec2(15.,9.5))*4.;
          float y=clamp(s.y*4.-.5,0.,29.),l=floor(y);
          vec3 field=mix(probe(xz,l),probe(xz,min(29.,l+1.)),fract(y));
          float contact=smoothstep(.04,.77,field.g);
          float openSky=smoothstep(.04,.85,field.r);
          float bounce=mix(.57,1.04,sqrt(openSky)) * mix(.48,1.,contact);
          reflectedLight.indirectDiffuse*=bounce;
          reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.94,.83)*(1.-villaNight)*(.12+.18*sqrt(field.r))*(.36+.64*contact);
          reflectedLight.indirectSpecular*=mix(.32,1.,openSky)*mix(.65,1.,contact);
          reflectedLight.indirectDiffuse+=diffuseColor.rgb * vec3(1.,.51,.22)
             * field.b * (villaNight*1.95+.13) * mix(.43,1.,contact);
          ${
            floor
              ? `vec2 groundField=texture2D(floorContact,(sitePos.xz+vec2(15.,9.5))/vec2(30.,25.)).rg;
            float groundVis=mix(groundField.r,groundField.g,step(2.9,sitePos.y));
            float low=1.-smoothstep(.04,.18,min(abs(sitePos.y),abs(sitePos.y-3.25)));
            float occlusion=mix(1.,.18+.82*pow(groundVis,1.5),low*smoothstep(.35,.8,ns.y));
            reflectedLight.indirectDiffuse*=occlusion;
            reflectedLight.indirectSpecular*=occlusion;`
              : ""
          }
          ${
            pool
              ? `vec2 p=sitePos.xz+sitePos.y*.38;float t=poolTime*.32;
            float wave=sin(p.x*8.+sin(7.*p.y+t)+t)+sin(p.y*8.-p.x*2.-t);
            float lace=pow(max(0.,1.-abs(wave)*.71),8.);
            float lamps=0.;for(int i=0;i<3;i++){vec3 d=sitePos-vec3(5.21+float(i)*2.78,-.51,7.27);
              lamps+=1./(.55+dot(d,d)*1.3);}
            reflectedLight.indirectDiffuse+=vec3(.025,.43,.45)*(.30+.57*lace+villaNight*lamps*1.95)*(1.-smoothstep(-.17,-.094,sitePos.y));`
              : ""
          }`,
        );
    };
  }
  return night;
}

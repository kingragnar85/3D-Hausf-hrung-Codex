import * as T from "three";
import { location } from "./navigation.js";
import { Reflector } from "three/addons/objects/Reflector.js";

export function trackedReflection(w, mirror, distance) {
  const update = mirror.onBeforeRender;
  const pool = mirror.userData.tag === "water";
  const room = location(
    mirror.position.x,
    mirror.position.z,
    mirror.position.y > 3.25 ? 1 : 0,
  );
  let previous = -Infinity,
    revision = -1;
  const eye = new T.Vector3(Infinity, Infinity, Infinity),
    rotation = new T.Quaternion();
  mirror.onBeforeRender = function (renderer, scene, camera) {
    if (
      renderer.getRenderTarget() ||
      camera.position.distanceTo(this.position) > distance
    )
      return;
    const visitorRoom = location(
      camera.position.x,
      camera.position.z,
      camera.position.y > 3.25 ? 1 : 0,
    );
    if (
      !pool &&
      (visitorRoom !== room ||
        Math.abs(camera.position.y - mirror.position.y) > 1.65)
    )
      return;
    if (
      pool &&
      ["Duschbad", "Familienbad", "Garage", "Gästezimmer"].includes(visitorRoom)
    )
      return;
    const now = performance.now(),
      moved =
        eye.distanceToSquared(camera.position) > 0.00004 ||
        1 - Math.abs(rotation.dot(camera.quaternion)) > 0.000002;
    if (
      now - previous < (w.reflectionInterval ?? 80) ||
      (!moved && revision === w.reflectionRevision)
    )
      return;
    update.call(this, renderer, scene, camera);
    eye.copy(camera.position);
    rotation.copy(camera.quaternion);
    previous = now;
    revision = w.reflectionRevision;
  };
  w.reflections?.push(mirror);
  w.scene.add(mirror);
}
export function poolSurface(w, width, depth, x, z) {
  const shader = {
    uniforms: {
      ...Reflector.ReflectorShader.uniforms,
      time: { value: 0 },
      night: { value: 0 },
    },
    vertexShader: `uniform mat4 textureMatrix; varying vec4 projected; varying vec3 site;
      void main(){projected=textureMatrix*vec4(position,1.);
      site=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(site,1.);}`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float time,night;
      varying vec4 projected; varying vec3 site;
      void main(){
        vec2 p=site.xz; float t=mod(time,800.)*.64;
        vec2 ripple=vec2(sin(dot(p,vec2(4.,2.3))+t)+.44*sin(p.y*9.2-t*1.1),
           cos(dot(p,vec2(-2.2,5.7))-t*.57)+.47*sin(p.x*11.+p.y*4.+t));
        vec3 n=normalize(vec3(ripple.x*.030,1.,ripple.y*.033));
        vec3 v=normalize(cameraPosition-site);
        float fres=.025+.92*pow(1.-clamp(dot(n,v),0.,1.),4.);
        vec3 reflection=texture2D(tDiffuse,clamp(projected.xy/projected.w+ripple*.00125,0.001,.999)).rgb;
        float glint=pow(max(0.,dot(reflect(-normalize(vec3(-14.,14.,19.)),n),v)),180.);
        float density=.62+.07*night;
        float alpha=fres+(1.-fres)*density;
        vec3 body=mix(vec3(.007,.19,.175),vec3(.003,.128,.145),night);
        gl_FragColor=vec4((reflection*fres+body*(1.-fres)*density)/alpha+glint*(1.-night)*.6,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  };
  const water = new Reflector(new T.PlaneGeometry(width, depth), {
    textureWidth: 512,
    textureHeight: 512,
    clipBias: 0.003,
    multisample: 0,
    shader,
  });
  water.material.transparent = true;
  water.material.depthWrite = false;
  water.rotation.x = -Math.PI / 2;
  water.position.set(x, -0.095, z);
  water.userData.tag = "water";
  w.pickables.push(water);
  trackedReflection(w, water, 65);
  return water.material.uniforms;
}

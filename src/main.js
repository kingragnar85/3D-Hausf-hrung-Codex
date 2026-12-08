import "./style.css";
import { preloadOverview } from "./asset-url.js";
import comparisonViews from "../visual/cameras.json";
import * as T from "three";
import { createWorld, FLOOR } from "./world.js";
import { architecture } from "./architecture.js";
import { furnish } from "./furniture.js";
import { landscape } from "./landscape.js";
import { lighting } from "./lighting.js";
import { animateOpenings, distanceToSegment } from "./openings.js";
import { location, isInterior, createNavigation, EYE } from "./navigation.js";
import { createDemo } from "./demo.js";
import { controls } from "./controls.js";
import { createUI, el } from "./ui.js";
import {
  views,
  sceneById,
  upperLanding,
  lowerLanding,
  outsideEntry,
} from "./stations.js";

const qualityLevels = {
  eco: { scale: 0.52, shadow: 1024, reflection: 192, interval: 260 },
  standard: { scale: 0.85, shadow: 1024, reflection: 320, interval: 160 },
  high: { scale: 1.6, shadow: 2048, reflection: 512, interval: 80 },
  ultra: { scale: 2, shadow: 4096, reflection: 1024, interval: 40 },
};
function boot() {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(43, 1, 0.055, 550);
  const renderer = new T.WebGLRenderer({
    canvas: el("canvas"),
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.55));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMappingExposure = 1.05;
  preloadOverview();
  const manager = new T.LoadingManager(),
    world = createWorld(scene, manager);
  architecture(world);
  furnish(world);
  const water = landscape(world);
  world.finish();
  const lights = lighting(world, water, manager);
  const nav = createNavigation(world),
    defaults = {
      theta: -0.3,
      elev: 0.265,
      radius: 30.6,
      x: -0.3,
      y: 1.55,
      z: 3.6,
    };
  const state = {
    mode: "overview",
    orbit: { ...defaults },
    player: { x: 0, z: 0, level: 0, yaw: 0, pitch: 0 },
    night: false,
    quality: "high",
    demo: false,
    dialog: null,
  };
  const marker = new T.Mesh(
    new T.RingGeometry(0.13, 0.21, 36),
    new T.MeshBasicMaterial({ color: 0x9fe5c2, side: T.DoubleSide }),
  );
  marker.rotation.x = -Math.PI / 2;
  marker.visible = false;
  scene.add(marker);
  let fadeState = null,
    ready = false,
    failed = false,
    preferredView = "overview",
    ui,
    input,
    demo;
  const part = (id) => world.parts.find((p) => p.id === id);
  const placeName = () =>
    state.mode === "overview"
      ? "Außenübersicht"
      : location(state.player.x, state.player.z, state.player.level);
  const inside = () => state.mode === "walk" && isInterior(placeName());
  const blocked = () => !ready || !!state.dialog || state.demo || !!fadeState;
  function refresh() {
    const place = placeName();
    let viewId =
      state.mode === "overview"
        ? "overview"
        : views.find((v) => v.name === place)?.id;
    if (state.mode === "walk" && ["Poolterrasse", "Pergola"].includes(place))
      viewId = "pool";
    if (state.mode === "walk" && place === "Garten")
      viewId = preferredView === "garden" ? "garden" : null;
    ui.update(state, place, inside(), viewId);
  }
  function place(v) {
    const p = state.player,
      [x, z] = v.point,
      l = v.level || 0;
    if (!nav.free(x, z, l)) return false;
    state.mode = "walk";
    Object.assign(p, {
      x,
      z,
      level: l,
      yaw: Math.atan2(x - v.look[0], z - v.look[1]),
      pitch: v.pitch ?? (v.id === "balcony" ? -0.24 : -0.1),
    });
    preferredView = v.id;
    refresh();
    return true;
  }
  function overview() {
    state.mode = "overview";
    Object.assign(state.orbit, defaults);
    preferredView = "overview";
    refresh();
  }
  function zoom(n) {
    state.orbit.radius = T.MathUtils.clamp(
      state.orbit.radius * Math.exp(n * 0.1),
      19.6,
      49,
    );
  }
  function pan(dx, dy) {
    const o = state.orbit,
      k = o.radius * 0.00145;
    o.x = T.MathUtils.clamp(
      o.x + k * (-Math.cos(o.theta) * dx + Math.sin(o.theta) * dy),
      -4.4,
      4.4,
    );
    o.z = T.MathUtils.clamp(
      o.z + k * (Math.sin(o.theta) * dx + Math.cos(o.theta) * dy),
      0.25,
      7.3,
    );
  }
  function turnToward(x, z, blend, pitch) {
    const p = state.player,
      aim = Math.atan2(p.x - x, p.z - z),
      delta = Math.atan2(Math.sin(aim - p.yaw), Math.cos(aim - p.yaw));
    p.yaw += delta * Math.min(1, blend);
    p.pitch += (pitch - p.pitch) * Math.min(1, blend);
  }
  function cancelFade() {
    fadeState = null;
    el("fade").style.opacity = 0;
  }
  function fade(action, done) {
    input?.stop();
    cancelFade();
    fadeState = { elapsed: 0, action, done, moved: false };
  }
  function tickFade(dt) {
    if (!fadeState || state.dialog) return;
    const f = fadeState;
    f.elapsed += dt;
    const t = Math.min(1, f.elapsed / 0.48);
    el("fade").style.opacity = Math.sin(t * Math.PI) ** 2;
    if (t >= 0.5 && !f.moved) {
      f.moved = true;
      f.action();
    }
    if (t === 1) {
      cancelFade();
      f.done?.();
    }
  }
  function ask(title, yes, help = false) {
    if (state.dialog) return;
    input.stop();
    state.dialog = { yes };
    ui.ask(title, help);
  }
  function dismiss() {
    if (!state.dialog) return;
    ui.close();
    state.dialog = null;
  }
  function answer(yes) {
    const dialog = state.dialog;
    if (!dialog) return;
    dismiss();
    if (yes) dialog.yes?.();
  }
  function safePlace(v) {
    if (place(v)) return;
    // A user-positioned door leaf can cover a saved viewpoint. Stay in its room.
    const [x, z] = v.point,
      room = location(x, z, v.level || 0);
    for (const d of [0.28, 0.5, 0.78, 1.1])
      for (let i = 0; i < 16; i++) {
        const point = [
          x + Math.cos((i * Math.PI) / 8) * d,
          z + Math.sin((i * Math.PI) / 8) * d,
        ];
        if (location(...point, v.level || 0) === room && place({ ...v, point }))
          return;
      }
    ui.notice("Dieser Standpunkt ist gerade belegt.");
  }
  function leave(next = () => safePlace(outsideEntry)) {
    ask("Haus wirklich verlassen?", () => {
      demo.stop();
      fade(next);
    });
  }
  function enter() {
    ask("Haus betreten?", () => {
      part("entry").target = 1;
      fade(() => safePlace(sceneById.entry));
    });
  }
  function stairs() {
    const up = !state.player.level;
    ask(up ? "Ins Obergeschoss wechseln?" : "Ins Erdgeschoss wechseln?", () =>
      fade(() => safePlace(up ? upperLanding : lowerLanding)),
    );
  }
  function select(id) {
    if (!ready || state.demo || state.dialog || fadeState) return;
    const v = sceneById[id],
      jump = () => (v.id === "overview" ? overview() : safePlace(v));
    if (inside() && v.group === "Außenanlage") {
      leave(jump);
      return;
    }
    fade(jump);
  }
  function applyQuality(value) {
    const q = qualityLevels[value] ?? qualityLevels.high;
    state.quality = value;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, q.scale));
    lights.shadows(q.shadow, renderer);
    world.reflectionInterval = q.interval;
    world.reflectionRevision = (world.reflectionRevision ?? 0) + 1;
    for (const mirror of world.reflections)
      mirror.getRenderTarget().setSize(q.reflection, q.reflection);
    resize();
  }
  ui = createUI({
    select,
    answer,
    leave: () => leave(),
    time: (v) => {
      state.night = v;
      refresh();
    },
    help: () => ask("Steuerung", null, true),
    quality: (value) => {
      if (!value) return state.quality;
      applyQuality(value);
      return value;
    },
    demo: () => {
      if (!ready || state.dialog) return;
      if (state.demo) demo.stop();
      else {
        cancelFade();
        demo.start();
      }
    },
    zoom: (n) => {
      if (!blocked()) zoom(n);
    },
    reset: () => {
      if (!blocked()) overview();
    },
    pad: (i) => input.pad(i),
    switchMode: () => {
      if (blocked()) return;
      fade(() =>
        state.mode === "overview" ? safePlace(outsideEntry) : overview(),
      );
    },
  });
  const api = {
    state,
    camera,
    world,
    nav,
    marker,
    inside,
    blocked,
    zoom,
    pan,
    stairs,
    enter,
    turnToward,
    overview,
    place: safePlace,
    fade,
    cancelFade,
    part,
    open: (id) => {
      part(id).target = 1;
    },
    dismiss,
    stopInput: () => input.stop(),
    updateUI: refresh,
    notice: ui.notice,
    progress: ui.progress,
    nearOpening: (p) =>
      world.parts.some(
        (o) =>
          o.level === p.level &&
          o.type !== "window" &&
          o.segments.some((seg) => distanceToSegment(p.x, p.z, seg) < 0.92),
      ),
  };
  input = controls(api);
  demo = createDemo(api);
  let photograph = null;
  function applyPhotograph() {
    const match = /^#motiv=(0[1-9]|10)$/.exec(window.location.hash);
    photograph = match ? comparisonViews[Number(match[1]) - 1] : null;
    document.body.classList.toggle("photograph", !!photograph);
    document.body.dataset.motiv = match?.[1] ?? "";
    if (photograph) {
      state.night = photograph.night;
      applyQuality("high");
      setCamera();
      lights.tick(2, state.night ? 1 : 0, camera);
    }
    resize();
    setCamera();
  }
  window.addEventListener("hashchange", applyPhotograph);
  function setCamera() {
    if (photograph) {
      camera.position.set(...photograph.eye);
      camera.lookAt(...photograph.target);
      camera.updateMatrixWorld();
      return;
    }
    if (state.mode === "overview") {
      const o = state.orbit,
        dist =
          o.radius *
          (camera.aspect < 1.12 ? 1.12 / Math.max(0.56, camera.aspect) : 1),
        d = dist * Math.cos(o.elev);
      camera.position.set(
        o.x + d * Math.sin(o.theta),
        o.y + Math.sin(o.elev) * dist,
        o.z + d * Math.cos(o.theta),
      );
      camera.lookAt(o.x, o.y, o.z);
      el("needle").style.transform = "rotate(" + -o.theta + "rad)";
    } else {
      const p = state.player;
      camera.position.set(p.x, p.level * FLOOR + EYE, p.z);
      camera.rotation.order = "YXZ";
      camera.rotation.set(p.pitch, p.yaw, 0, "YXZ");
      el("needle").style.transform = "rotate(" + -p.yaw + "rad)";
    }
    camera.updateMatrixWorld();
  }
  function resize() {
    const stage = el("stage");
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    camera.aspect = stage.clientWidth / stage.clientHeight;
    camera.fov = photograph
      ? photograph.fov
      : state.mode === "walk"
        ? 62
        : Math.max(33, Math.min(48, 72 / camera.aspect));
    camera.updateProjectionMatrix();
  }
  applyQuality("high");
  applyPhotograph();
  new ResizeObserver(resize).observe(el("stage"));
  resize();
  refresh();
  setCamera();
  manager.onError = (url) => {
    failed = true;
    el("loading").innerHTML =
      "<p>Ein Material konnte nicht geladen werden. Bitte lade die Seite erneut.</p>";
    console.error("Material fehlt", url);
  };
  manager.onProgress = (_, loaded, total) => {
    const label = el("loading").querySelector("p");
    if (label && !failed)
      label.textContent =
        "Villa wird geladen · " + Math.round((loaded / total) * 100) + " %";
  };
  manager.onLoad = () => {
    if (!failed) {
      renderer.shadowMap.needsUpdate = true;
      ready = true;
      el("loading").hidden = true;
    }
  };
  el("canvas").addEventListener("webglcontextlost", () => {
    input.stop();
    ready = false;
    el("loading").hidden = false;
    el("loading").textContent =
      "Die 3D-Verbindung wurde unterbrochen. Bitte lade die Seite neu.";
  });
  let previous,
    previousMode = "",
    lastDoors = "",
    lastUI = 0;
  function step(dt) {
    if (!state.dialog) {
      animateOpenings(
        world.parts,
        dt,
        state.mode === "walk" ? state.player : null,
      );
      tickFade(dt);
      if (state.demo) demo.update(dt);
      else input.update(dt);
    }
    if (previousMode !== state.mode) {
      resize();
      previousMode = state.mode;
    }
    setCamera();
    world.updateDetail(camera);
    lights.tick(dt, state.night ? 1 : 0, camera);
    const doors = world.parts.map((o) => o.progress.toFixed(2)).join("/");
    if (lastDoors !== doors) {
      renderer.shadowMap.needsUpdate = true;
      world.reflectionRevision++;
      lastDoors = doors;
    }
    lastUI += dt;
    if (lastUI > 0.08) {
      lastUI = 0;
      refresh();
    }
  }
  let slowFrames = 0,
    fastFrames = 0;
  document.addEventListener("visibilitychange", () => {
    previous = undefined;
  });
  renderer.setAnimationLoop((time) => {
    const elapsed = Math.max(0, (time - (previous ?? time)) / 1000);
    previous = time;
    if (document.hidden) return;
    if (ready && state.quality === "auto") {
      slowFrames = elapsed > 0.055 ? slowFrames + 1 : 0;
      fastFrames = elapsed > 0 && elapsed < 0.021 ? fastFrames + 1 : 0;
      const scale = renderer.getPixelRatio(),
        cap = Math.min(devicePixelRatio || 1, 1.55);
      if (slowFrames >= 4 && scale > 0.52) {
        renderer.setPixelRatio(Math.max(0.52, scale * 0.76));
        slowFrames = 0;
      } else if (fastFrames >= 220 && scale < cap) {
        renderer.setPixelRatio(Math.min(cap, scale + 0.12));
        fastFrames = 0;
      }
    }
    const dt = Math.min(0.5, elapsed);
    const count = Math.max(1, Math.ceil(dt / 0.05));
    for (let i = 0; i < count; i++) step(dt / count);
    if (ready) renderer.render(scene, camera);
  });
  return {
    state,
    nav,
    world,
    api,
    demo,
    step,
    camera,
    renderer,
    select,
    answer,
    ready: () => ready,
  };
}
let app;
try {
  app = boot();
} catch (e) {
  console.error(e);
  el("loading").textContent =
    "Die 3D-Ansicht konnte nicht starten. Bitte verwende einen Browser mit aktiviertem WebGL 2 und lade die Seite neu.";
}
export { app };

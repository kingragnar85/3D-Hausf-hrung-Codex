import * as T from "three";
import { el } from "./ui.js";
export function controls(api) {
  const c = el("canvas"),
    s = api.state,
    ray = new T.Raycaster(),
    ndc = new T.Vector2();
  let pointer = null,
    hover = null,
    suppressed = null,
    dirty = false,
    hoverTime = 0,
    movedAt = 0,
    pad = -1,
    wheel = 0,
    route = [],
    onCanvas = false,
    mx = 0,
    my = 0,
    gesture = null;
  const keys = new Set(),
    hint = el("hint");
  function stop() {
    gesture = null;
    pad = -1;
    wheel = 0;
    route = [];
    keys.clear();
    api.marker.visible = false;
    dirty = false;
    hoverTime = 0;
    setHover(null);
    c.style.cursor = "";
    pointer = null;
  }
  function setHover(next) {
    const previous = hover?.part;
    if (previous && previous !== next?.part)
      previous.pivot.traverse((o) => {
        if (o.isMesh && o.userData.highlight)
          o.material.emissive.copy(o.userData.highlight);
      });
    if (next?.part && previous !== next.part) {
      next.part.pivot.traverse((o) => {
        if (!o.isMesh) return;
        if (!o.userData.highlight) {
          o.material = o.material.clone();
          o.userData.highlight = o.material.emissive.clone();
        }
        o.material.emissive.set(0x33564c);
      });
    }
    hover = next;
    if (!next) {
      hint.hidden = true;
      return;
    }
    hint.textContent = next.part
      ? next.part.kind + " " + (next.part.target ? "schließen" : "öffnen")
      : next.key.startsWith("stairs")
        ? "Etage wechseln"
        : "Haus betreten";
    const rect = c.getBoundingClientRect();
    hint.style.left =
      Math.max(4, Math.min(mx - rect.left + 13, rect.width - 163)) + "px";
    hint.style.top =
      Math.max(5, Math.min(my - rect.top + 16, rect.height - 39)) + "px";
    hint.hidden = false;
    c.style.cursor = "pointer";
  }
  function cast() {
    const rect = c.getBoundingClientRect();
    ndc.set(
      ((mx - rect.left) / rect.width) * 2 - 1,
      (-(my - rect.top) / rect.height) * 2 + 1,
    );
    ray.setFromCamera(ndc, api.camera);
    ray.far = s.mode === "overview" ? 100 : 39;
    return ray.intersectObjects(api.world.pickables, false)[0];
  }
  function target(hit) {
    if (!hit) return null;
    const p = hit.object.userData.part,
      tag = hit.object.userData.tag;
    if (
      p &&
      s.mode === "walk" &&
      p.level === s.player.level &&
      hit.distance <= 2.65
    )
      return { key: p.id, part: p };
    if (
      tag === "stairs" &&
      s.mode === "walk" &&
      api.inside() &&
      hit.distance < 5.2
    )
      return { key: s.player.level ? "stairs-down" : "stairs-up" };
    if (
      !api.inside() &&
      (tag === "house" || (p && !["gate", "wicket"].includes(p.type)))
    )
      return { key: "enter" };
    return null;
  }
  function interact(target) {
    if (target.part) {
      target.part.target = 1 - target.part.target;
      setHover(target);
      return;
    }
    if (suppressed === target.key) return;
    suppressed = target.key;
    if (target.key.startsWith("stairs")) api.stairs();
    else api.enter();
  }
  function click() {
    if (api.blocked()) return;
    const hit = cast(),
      t = target(hit);
    if (t) {
      interact(t);
      return;
    }
    if (s.mode !== "walk" || hit?.object.userData.tag !== "floor") return;
    if (Math.abs(hit.point.y - s.player.level * 3.25) > 0.36) return;
    const goal = { x: hit.point.x, z: hit.point.z };
    const path = api.nav.path(s.player, goal, s.player.level);
    if (path) {
      route = path;
      api.marker.position.set(goal.x, hit.point.y + 0.035, goal.z);
      api.marker.visible = true;
    } else api.notice("Dieses Ziel ist von hier aus nicht erreichbar.");
  }
  function coords(e) {
    mx = e.clientX;
    my = e.clientY;
  }
  c.oncontextmenu = (e) => e.preventDefault();
  c.onpointerdown = (e) => {
    if (api.blocked() || ![0, 2].includes(e.button) || pointer !== null) return;
    coords(e);
    c.setPointerCapture(e.pointerId);
    pointer = e.pointerId;
    onCanvas = true;
    route = [];
    api.marker.visible = false;
    wheel = 0;
    gesture = {
      start: performance.now(),
      btn: e.button,
      x: mx,
      y: my,
      lastX: mx,
      lastY: my,
      drag: false,
    };
    hoverTime = 0;
    setHover(null);
    dirty = false;
    e.preventDefault();
  };
  c.onpointermove = (e) => {
    coords(e);
    onCanvas = true;
    if (api.blocked()) return;
    if (!gesture) {
      if (!hover || Math.hypot(e.movementX, e.movementY) > 2) hoverTime = 0;
      dirty = true;
      return;
    }
    if (e.pointerId !== pointer) return;
    const g = gesture;
    const dx = mx - g.lastX,
      dy = my - g.lastY;
    if (Math.hypot(mx - g.x, my - g.y) > 4) g.drag = true;
    if (g.drag) {
      c.style.cursor = "grabbing";
      movedAt = performance.now();
      if (s.mode === "overview") {
        if (g.btn === 2) api.pan(dx, dy);
        else {
          s.orbit.theta -= dx * 0.006;
          s.orbit.elev = T.MathUtils.clamp(
            s.orbit.elev + dy * 0.004,
            0.12,
            1.2,
          );
        }
      } else {
        const p = s.player;
        p.yaw -= dx * 0.0041;
        p.pitch = T.MathUtils.clamp(p.pitch - dy * 0.0037, -1.1, 1.1);
      }
    }
    g.lastX = mx;
    g.lastY = my;
  };
  c.onpointerup = (e) => {
    if (e.pointerId !== pointer || !gesture) return;
    const g = gesture;
    gesture = null;
    pointer = null;
    coords(e);
    if (c.hasPointerCapture(e.pointerId)) c.releasePointerCapture(e.pointerId);
    if (!g.drag && g.btn === 0 && performance.now() - g.start < 550) click();
    c.style.cursor = "";
    dirty = false;
    hoverTime = 0;
  };
  c.onpointercancel = stop;
  c.onlostpointercapture = () => {
    if (pointer !== null) stop();
  };
  c.onpointerleave = () => {
    onCanvas = false;
    if (!gesture) {
      setHover(null);
      dirty = false;
      hoverTime = 0;
      if (!s.dialog) suppressed = null;
    }
  };
  c.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      if (api.blocked()) return;
      movedAt = performance.now();
      dirty = false;
      setHover(null);
      hoverTime = 0;
      route = [];
      api.marker.visible = false;
      const steps = Math.max(
        -3,
        Math.min(3, e.deltaY / (e.deltaMode === 1 ? 3 : 85)),
      );
      if (s.mode === "overview") api.zoom(steps);
      else
        wheel = T.MathUtils.clamp(
          wheel - steps * (api.inside() ? 0.23 : 0.53),
          -1.6,
          1.6,
        );
    },
    { passive: false },
  );
  window.addEventListener("blur", stop);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  window.addEventListener("keydown", (e) => {
    if (!api.blocked() && ["w", "a", "s", "d"].includes(e.key.toLowerCase()))
      keys.add(e.key.toLowerCase());
  });
  window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
  function update(dt) {
    if (api.blocked()) return;
    const p = s.player;
    let forward = 0,
      side = 0;
    if (s.mode === "walk") {
      forward =
        Number(gesture?.btn === 2 || pad === 0 || keys.has("w")) -
        Number(pad === 2 || keys.has("s"));
      side =
        Number(pad === 3 || keys.has("d")) - Number(pad === 1 || keys.has("a"));
      if (forward || side || wheel) {
        route = [];
        api.marker.visible = false;
        const step = dt * (api.inside() ? 1.37 : 2.05),
          w = Math.sign(wheel) * Math.min(Math.abs(wheel), dt * 2);
        wheel -= w;
        const norm = Math.hypot(forward, side) || 1;
        forward = (forward * step) / norm + w;
        side = (side * step) / norm;
        api.nav.move(
          p,
          -Math.sin(p.yaw) * forward + Math.cos(p.yaw) * side,
          -Math.cos(p.yaw) * forward - Math.sin(p.yaw) * side,
        );
        movedAt = performance.now();
        dirty = false;
        setHover(null);
      } else if (route.length) {
        const d = route[0],
          dx = d.x - p.x,
          dz = d.z - p.z,
          dist = Math.hypot(dx, dz),
          step = Math.min(dist, dt * (api.inside() ? 1.4 : 2.05));
        if (dist < 0.00001) route.shift();
        else if (
          !api.nav.move(p, (dx * step) / dist, (dz * step) / dist, false)
        )
          route = [];
        if (!route.length) api.marker.visible = false;
        movedAt = performance.now();
        dirty = false;
        setHover(null);
      }
    }
    if (
      !onCanvas ||
      gesture ||
      forward ||
      side ||
      route.length ||
      performance.now() - movedAt < 350
    )
      return;
    if (dirty) {
      dirty = false;
      const t = target(cast());
      if (t?.key !== suppressed) suppressed = null;
      if (hover?.key !== t?.key) hoverTime = 0;
      setHover(t);
      if (!t) c.style.cursor = "";
    }
    if (hover && !hover.part && hover.key !== suppressed) {
      hoverTime += dt;
      if (hoverTime >= 0.47) interact(hover);
    }
  }
  return {
    update,
    stop,
    pad: (i) => {
      if (i < 0) {
        pad = -1;
        return;
      }
      if (!api.blocked()) {
        pad = i;
        route = [];
        api.marker.visible = false;
      }
    },
  };
}

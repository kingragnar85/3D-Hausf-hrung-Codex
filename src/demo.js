import { demoRoute } from "./stations.js";

export function createDemo(api) {
  let index = -1,
    phase = "idle",
    timer = 0,
    path = [],
    station,
    initialYaw = 0,
    frame = 0;
  const get = () => api.state;
  function show(i) {
    index = i;
    station = demoRoute[i];
    timer = 0;
    path = [];
    frame = 0;
    for (const id of station.doors || []) api.open(id);
    api.progress(i, demoRoute.length, station.name);
    const s = get();
    if (station.id === "overview") {
      phase = "transition";
      api.fade(
        () => api.overview(),
        () => {
          phase = "observe";
          initialYaw = api.state.orbit.theta;
        },
      );
      return;
    }
    if (s.mode === "overview" || s.player.level !== (station.level || 0)) {
      phase = "transition";
      api.fade(
        () => {
          if (s.mode === "overview")
            api.place({ point: [-8.65, 15.55], look: [-8.55, 11.5] });
          else api.place(station);
        },
        () => {
          phase = "plan";
        },
      );
      return;
    }
    phase = "plan";
  }
  function stop() {
    if (index < 0) return;
    api.cancelFade();
    index = -1;
    phase = "idle";
    path = [];
    api.state.demo = false;
    api.progress(-1);
    api.updateUI();
  }
  function start() {
    if (index >= 0) return;
    api.stopInput();
    api.dismiss();
    api.state.demo = true;
    show(0);
    api.updateUI();
  }
  function update(dt) {
    if (index < 0 || get().dialog) return;
    const s = get(),
      p = s.player;
    if (phase === "plan") {
      if ((station.doors || []).some((id) => api.part(id).progress < 0.999))
        return;
      const [x, z] = station.point;
      path = api.nav.path(p, { x, z }, p.level);
      if (!path) {
        stop();
        api.notice("Die Route ist an dieser Stelle versperrt.");
        return;
      }
      phase = "walk";
    }
    if (phase === "walk") {
      const dest = path[0];
      if (!dest) {
        phase = "observe";
        timer = 0;
        return;
      }
      const dx = dest.x - p.x,
        dz = dest.z - p.z,
        dist = Math.hypot(dx, dz);
      if (dist < 0.00001) {
        path.shift();
        return;
      }
      const step = Math.min(dist, dt * (api.nearOpening(p) ? 1.02 : 1.55));
      api.turnToward(dest.x, dest.z, dt * 3.1, -0.025);
      if (!api.nav.move(p, (dx * step) / dist, (dz * step) / dist, false)) {
        phase = "plan";
        return;
      }
    }
    if (phase === "observe") {
      timer += dt;
      frame += dt;
      if (s.mode === "overview") {
        s.orbit.theta =
          initialYaw +
          0.105 * Math.sin((timer / station.hold) * Math.PI * 0.72);
      } else {
        const [x, z] = station.look;
        api.turnToward(
          x + 0.21 * Math.sin(frame * 0.37),
          z,
          dt * 2.35,
          station.pitch ?? (station.id === "balcony" ? -0.24 : -0.09),
        );
      }
      if (timer >= station.hold) {
        if (index === demoRoute.length - 1) stop();
        else show(index + 1);
      }
    }
  }
  return {
    start,
    stop,
    update,
    get index() {
      return index;
    },
    get phase() {
      return phase;
    },
  };
}

import { distanceToSegment } from "./openings.js";

export const EYE = 1.65,
  RADIUS = 0.22;
export function location(x, z, level) {
  if (level === 1) {
    if (z > 4.89) return "Balkon";
    if (z < -2.05 && x > -0.6) return "Familienbad";
    if (z > -0.14 && x > -4.36)
      return x < 0 ? "Hauptschlafzimmer" : "Zweibettzimmer";
    return "Treppenpodest";
  }
  if (x >= -11.3 && x < -6 && z >= -1.49 && z < 4.87) return "Garage";
  if (x >= -6.09 && x <= 6.09 && z >= -4.9 && z <= 4.88) {
    if (z < -1.05) return x < 0.5 ? "Gästezimmer" : "Duschbad";
    return x < -2.83 ? "Eingangsbereich" : "Wohnen & Küche";
  }
  if (x < -6 && z < -1.49 && x > -11 && z > -6) return "Gartenterrasse";
  if (z > 4.86 && z < 7.98 && x > -2.05 && x < 4.98) return "Pergola";
  if (x > 2.8 && z > 5.33 && z < 13.2) return "Poolterrasse";
  return z > 14.45 || (x < -3 && z > 4.84) ? "Einfahrt" : "Garten";
}
export const isInterior = (n) =>
  !["Gartenterrasse", "Pergola", "Poolterrasse", "Einfahrt", "Garten"].includes(
    n,
  );
export function createNavigation(world) {
  const cell = 0.25;
  function free(x, z, l) {
    if (l === 1) {
      if (
        x < -5.85 + RADIUS ||
        x > 5.85 - RADIUS ||
        z < -4.77 + RADIUS ||
        z > 6.7 - RADIUS
      )
        return false;
      if (x < -4.36 + RADIUS && z > -1.49 - RADIUS && z < 3.9 + RADIUS)
        return false;
    } else if (
      x < -14.75 + RADIUS ||
      x > 13.79 - RADIUS ||
      z < -9.45 + RADIUS ||
      z > 17.31 - RADIUS
    )
      return false;
    for (const b of world.blockers[l]) {
      if (
        x > b.x1 - RADIUS &&
        x < b.x2 + RADIUS &&
        z > b.z1 - RADIUS &&
        z < b.z2 + RADIUS
      )
        return false;
    }
    for (const p of world.parts) {
      if (
        p.level === l &&
        p.type !== "window" &&
        p.segments.some((seg) => distanceToSegment(x, z, seg) < RADIUS + 0.047)
      )
        return false;
    }
    return true;
  }
  function line(a, b, l) {
    if (!free(b.x, b.z, l)) return false;
    const dx = b.x - a.x,
      dz = b.z - a.z;
    // Slab intersection on the radius-expanded footprint. Thin wall corners
    // must block the full segment even between two simulation samples.
    function crosses(x1, z1, x2, z2) {
      if (
        Math.max(a.x, b.x) < x1 ||
        Math.min(a.x, b.x) > x2 ||
        Math.max(a.z, b.z) < z1 ||
        Math.min(a.z, b.z) > z2
      )
        return false;
      const tx = dx
        ? [(x1 - a.x) / dx, (x2 - a.x) / dx]
        : [-Infinity, Infinity];
      const tz = dz
        ? [(z1 - a.z) / dz, (z2 - a.z) / dz]
        : [-Infinity, Infinity];
      return (
        Math.max(0, Math.min(...tx), Math.min(...tz)) <=
        Math.min(1, Math.max(...tx), Math.max(...tz))
      );
    }
    for (const r of world.blockers[l])
      if (crosses(r.x1 - RADIUS, r.z1 - RADIUS, r.x2 + RADIUS, r.z2 + RADIUS))
        return false;
    if (l === 1 && crosses(-6, -1.49 - RADIUS, -4.36 + RADIUS, 3.9 + RADIUS))
      return false;
    for (const p of world.parts) {
      if (p.level !== l || p.type === "window") continue;
      for (const seg of p.segments) {
        const [x1, z1, x2, z2] = seg,
          r = RADIUS + 0.047;
        if (
          !crosses(
            Math.min(x1, x2) - r,
            Math.min(z1, z2) - r,
            Math.max(x1, x2) + r,
            Math.max(z1, z2) + r,
          )
        )
          continue;
        const ex = x2 - x1,
          ez = z2 - z1,
          den = dx * ez - dz * ex;
        if (den) {
          const t = ((x1 - a.x) * ez - (z1 - a.z) * ex) / den,
            u = ((x1 - a.x) * dz - (z1 - a.z) * dx) / den;
          if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return false;
        }
        const travel = [a.x, a.z, b.x, b.z];
        if (
          Math.min(
            distanceToSegment(a.x, a.z, seg),
            distanceToSegment(b.x, b.z, seg),
            distanceToSegment(x1, z1, travel),
            distanceToSegment(x2, z2, travel),
          ) < r
        )
          return false;
      }
    }
    return true;
  }
  function move(p, dx, dz, slide = true) {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.095));
    let changed = false;
    for (let i = 0; i < n; i++) {
      const x = p.x + dx / n,
        z = p.z + dz / n;
      if (free(x, z, p.level)) {
        p.x = x;
        p.z = z;
        changed = true;
      } else if (slide && dx && free(x, p.z, p.level)) {
        p.x = x;
        changed = true;
      } else if (slide && dz && free(p.x, z, p.level)) {
        p.z = z;
        changed = true;
      } else break;
    }
    return changed;
  }
  // Eight-connected A* grid. Every diagonal and every simplified segment is swept with the camera radius.
  function path(a, b, l) {
    if (!free(b.x, b.z, l) || !free(a.x, a.z, l)) return null;
    if (line(a, b, l)) return [b];
    const key = (i, j) => (i + 70) * 160 + j + 50;
    function anchor(p) {
      const i = Math.round(p.x / cell),
        j = Math.round(p.z / cell);
      let best = null;
      for (let di = -2; di <= 2; di++)
        for (let dj = -2; dj <= 2; dj++) {
          const point = { x: (i + di) * cell, z: (j + dj) * cell },
            d = Math.hypot(point.x - p.x, point.z - p.z);
          if ((!best || d < best.d) && line(p, point, l))
            best = { i: i + di, j: j + dj, d };
        }
      return best;
    }
    const start = anchor(a),
      end = anchor(b);
    if (!start || !end) return null;
    const queue = [],
      seen = new Map(),
      cost = new Map();
    function push(node) {
      let i = queue.length;
      queue.push(node);
      while (i) {
        const parent = (i - 1) >> 1;
        if (queue[parent].f <= node.f) break;
        queue[i] = queue[parent];
        i = parent;
      }
      queue[i] = node;
    }
    function pop() {
      const top = queue[0],
        last = queue.pop();
      if (!queue.length) return top;
      let i = 0;
      while (i * 2 + 1 < queue.length) {
        let c = i * 2 + 1;
        if (c + 1 < queue.length && queue[c + 1].f < queue[c].f) c++;
        if (queue[c].f >= last.f) break;
        queue[i] = queue[c];
        i = c;
      }
      queue[i] = last;
      return top;
    }
    const h = (i, j) => Math.hypot(i - end.i, j - end.j);
    push({ ...start, g: 0, f: h(start.i, start.j), prev: null });
    cost.set(key(start.i, start.j), 0);
    while (queue.length) {
      const n = pop(),
        k = key(n.i, n.j);
      if (seen.has(k)) continue;
      seen.set(k, n);
      if (n.i === end.i && n.j === end.j) {
        let t = n;
        const raw = [b];
        while (t) {
          raw.push({ x: t.i * cell, z: t.j * cell });
          t = t.prev;
        }
        raw.reverse();
        const out = [];
        let from = a,
          i = 0;
        while (i < raw.length) {
          let furthest = i;
          while (furthest + 1 < raw.length && line(from, raw[furthest + 1], l))
            furthest++;
          out.push(raw[furthest]);
          from = raw[furthest];
          i = furthest + 1;
        }
        return out;
      }
      for (const [di, dj] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, 1],
        [-1, 1],
        [1, -1],
        [-1, -1],
      ]) {
        const i = n.i + di,
          j = n.j + dj,
          id = key(i, j),
          g = n.g + Math.hypot(di, dj);
        if (seen.has(id) || g >= (cost.get(id) ?? Infinity)) continue;
        if (
          !line(
            { x: n.i * cell, z: n.j * cell },
            { x: i * cell, z: j * cell },
            l,
          )
        )
          continue;
        cost.set(id, g);
        push({ i, j, g, f: g + h(i, j), prev: n });
      }
    }
    return null;
  }
  return { free, line, move, path };
}

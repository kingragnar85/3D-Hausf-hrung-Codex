import test from "node:test";
import assert from "node:assert/strict";
import { Scene } from "three";
import { architecture } from "../src/architecture.js";
import { furnish } from "../src/furniture.js";
import { landscape } from "../src/landscape.js";
import { createNavigation } from "../src/navigation.js";
import {
  demoRoute,
  views,
  lowerLanding,
  upperLanding,
  outsideEntry,
} from "../src/stations.js";
import { animateOpenings } from "../src/openings.js";

function setup() {
  const blockers = [[], []];
  const w = {
    scene: new Scene(),
    blockers,
    parts: [],
    fixtures: [],
    pickables: [],
    box() {},
    add() {},
    block(l, x1, z1, x2, z2) {
      blockers[l].push({ x1, x2, z1, z2 });
    },
  };
  architecture(w);
  furnish(w);
  landscape(w);
  return { w, nav: createNavigation(w) };
}
test("Alle manuellen Standpunkte und beide Treppenabsätze sind frei", () => {
  const { nav } = setup();
  for (const s of [...views, upperLanding, lowerLanding, outsideEntry].filter(
    (s) => s.point,
  ))
    assert.ok(nav.free(...s.point, s.level || 0), s.name);
});
test("Pool, Außenmauer, Deckenöffnung, Geländer und geschlossene Haustür sperren den Weg", () => {
  const { w, nav } = setup();
  for (const [x, z, l] of [
    [8, 9, 0],
    [0.4, 14.4, 0],
    [-5.15, 1, 1],
    [1.2, 6.7, 1],
    [-3.4, 4.8, 0],
  ])
    assert.equal(nav.free(x, z, l), false);
  const door = w.parts.find((p) => p.id === "entry");
  door.target = 1;
  animateOpenings(w.parts, 1, null);
  assert.ok(nav.line({ x: -3.4, z: 5.4 }, { x: -3.4, z: 4.15 }, 0));
  door.target = 0;
  animateOpenings(w.parts, 1, { x: -3.4, z: 4.8, level: 0 });
  assert.equal(door.target, 1);
});
test("Komplette Demoroute ist durch die tatsächlich geöffneten Bauteile begehbar", () => {
  const { w, nav } = setup();
  let prev = null;
  for (const dest of demoRoute) {
    for (const id of dest.doors || [])
      w.parts.find((p) => p.id === id).update(1);
    if (!dest.point) {
      prev = null;
      continue;
    }
    const level = dest.level || 0,
      b = { x: dest.point[0], z: dest.point[1] };
    if (!prev) prev = { x: -8.65, z: 15.55, level: 0 };
    assert.ok(nav.free(b.x, b.z, level), dest.name + " Ziel");
    if (prev.level === level) {
      const route = nav.path(prev, b, level);
      assert.ok(route, dest.name + " Weg ab " + JSON.stringify(prev));
      for (const p of route) {
        assert.ok(nav.line(prev, p, level));
        prev = { ...p, level };
      }
    }
    prev = { ...b, level };
  }
});
test("Alle Öffnungen besitzen eindeutige IDs und kehren in die ursprüngliche Stellung zurück", () => {
  const { w } = setup();
  assert.equal(new Set(w.parts.map((p) => p.id)).size, w.parts.length);
  for (const p of w.parts) {
    const initial = p.segments;
    p.update(1);
    assert.notDeepEqual(p.segments, initial, p.id);
    p.update(0);
    assert.deepEqual(p.segments, initial);
  }
});
test("Gartentür, Schiebetüren, Garage und Hausverbindung geben den sichtbaren Durchgang in beide Richtungen frei", () => {
  const { w, nav } = setup();
  for (const [id, x1, z1, x2, z2] of [
    ["garden-slide", -6.55, -3.53, -5.45, -3.53],
    ["lounge-slide", -1.1, 5.25, -1.1, 4.27],
    ["garage", -8.7, 5.35, -8.7, 4.25],
    ["garage-link", -6.6, 3.9, -5.5, 3.9],
    ["master-slide", -3.03, 5.35, -3.03, 4.26],
    ["twin-slide", 1.77, 5.35, 1.77, 4.26],
  ]) {
    const p = w.parts.find((part) => part.id === id),
      a = { x: x1, z: z1 },
      b = { x: x2, z: z2 };
    assert.equal(nav.line(a, b, p.level), false, id + " geschlossen");
    p.update(1);
    assert.ok(
      nav.line(a, b, p.level) && nav.line(b, a, p.level),
      id + " offen",
    );
  }
});

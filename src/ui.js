import map_pin from "lucide-static/icons/map-pin.svg?raw";
import play from "lucide-static/icons/play.svg?raw";
import square from "lucide-static/icons/square.svg?raw";
import sun from "lucide-static/icons/sun.svg?raw";
import moon from "lucide-static/icons/moon.svg?raw";
import maximize from "lucide-static/icons/maximize.svg?raw";
import minimize from "lucide-static/icons/minimize.svg?raw";
import circle_help from "lucide-static/icons/circle-help.svg?raw";
import layers_3 from "lucide-static/icons/layers-3.svg?raw";
import chevron_left from "lucide-static/icons/chevron-left.svg?raw";
import chevron_right from "lucide-static/icons/chevron-right.svg?raw";
import mouse from "lucide-static/icons/mouse.svg?raw";
import footprints from "lucide-static/icons/footprints.svg?raw";
import arrow_up_right from "lucide-static/icons/arrow-up-right.svg?raw";
import arrow_up from "lucide-static/icons/arrow-up.svg?raw";
import arrow_left from "lucide-static/icons/arrow-left.svg?raw";
import arrow_down from "lucide-static/icons/arrow-down.svg?raw";
import arrow_right from "lucide-static/icons/arrow-right.svg?raw";
import plus from "lucide-static/icons/plus.svg?raw";
import minus from "lucide-static/icons/minus.svg?raw";
import rotate_ccw from "lucide-static/icons/rotate-ccw.svg?raw";
import route from "lucide-static/icons/route.svg?raw";
import door_open from "lucide-static/icons/door-open.svg?raw";
import orbit from "lucide-static/icons/orbit.svg?raw";
import move from "lucide-static/icons/move.svg?raw";
import mouse_pointer_2 from "lucide-static/icons/mouse-pointer-2.svg?raw";
import scan from "lucide-static/icons/scan.svg?raw";
import { views } from "./stations.js";
import { assetUrl } from "./asset-url.js";
const icons = {
  "map-pin": map_pin,
  play: play,
  square: square,
  sun: sun,
  moon: moon,
  maximize: maximize,
  minimize: minimize,
  "circle-help": circle_help,
  "layers-3": layers_3,
  "chevron-left": chevron_left,
  "chevron-right": chevron_right,
  mouse: mouse,
  footprints: footprints,
  "arrow-up-right": arrow_up_right,
  "arrow-up": arrow_up,
  "arrow-left": arrow_left,
  "arrow-down": arrow_down,
  "arrow-right": arrow_right,
  plus: plus,
  minus: minus,
  "rotate-ccw": rotate_ccw,
  route: route,
  "door-open": door_open,
  orbit: orbit,
  move: move,
  "mouse-pointer-2": mouse_pointer_2,
  scan: scan,
};
const icon = (n) => '<i data-lucide="' + n + '"></i>';
export const el = (id) => document.getElementById(id);
export function createUI(actions) {
  let group = "Alle",
    night = false,
    active = "",
    timer,
    signature = "";
  function refreshIcons() {
    document.querySelectorAll("i[data-lucide]").forEach((node) => {
      node.outerHTML = icons[node.dataset.lucide].replace(
        "<svg",
        '<svg aria-hidden="true"',
      );
    });
  }
  function viewImage(view) {
    const image = night && view.nightImage ? view.nightImage : view.image;
    return assetUrl("views/" + image + ".webp");
  }
  function renderViews() {
    const items = views.filter((v) => group === "Alle" || v.group === group);
    el("view-list").innerHTML = items
      .map(
        (v) =>
          '<button class="view" data-id="' +
          v.id +
          '" aria-current="' +
          (active === v.id) +
          '"><img alt="" decoding="async" fetchpriority="low" src="' +
          viewImage(v) +
          '"><b>' +
          v.name +
          "</b></button>",
      )
      .join("");
    for (const b of el("view-list").children)
      b.onclick = () => actions.select(b.dataset.id);
    el("view-list").scrollLeft = 0;
    arrows();
  }
  function arrows() {
    const list = el("view-list");
    el("prev").disabled = list.scrollLeft <= 1;
    el("next").disabled =
      list.scrollLeft + list.clientWidth >= list.scrollWidth - 2;
  }
  for (const name of ["Alle", "Außenanlage", "Erdgeschoss", "Obergeschoss"]) {
    const b = document.createElement("button");
    b.textContent = name;
    b.setAttribute("aria-pressed", String(name === group));
    b.onclick = () => {
      group = name;
      for (const btn of el("filters").children)
        btn.setAttribute("aria-pressed", String(btn === b));
      renderViews();
    };
    el("filters").append(b);
  }
  el("view-list").onscroll = arrows;
  window.addEventListener("resize", arrows);
  for (const [id, d] of [
    ["prev", -1],
    ["next", 1],
  ])
    el(id).onclick = () =>
      el("view-list").scrollBy({
        left: el("view-list").clientWidth * 0.76 * d,
        behavior: "smooth",
      });
  for (const [i, n] of [
    "Vorwärts",
    "Nach links",
    "Rückwärts",
    "Nach rechts",
  ].entries()) {
    const btn = document.createElement("button");
    btn.className = "glass";
    btn.title = n;
    btn.setAttribute("aria-label", n);
    btn.innerHTML = icon(
      ["arrow-up", "arrow-left", "arrow-down", "arrow-right"][i],
    );
    el("dpad").append(btn);
    btn.onpointerdown = (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      btn.setPointerCapture(e.pointerId);
      actions.pad(i);
    };
    btn.onpointerup =
      btn.onpointercancel =
      btn.onlostpointercapture =
        () => actions.pad(-1);
  }
  el("day").onclick = () => actions.time(false);
  el("night").onclick = () => actions.time(true);
  el("demo").onclick = () => actions.demo();
  el("switch-mode").onclick = () => actions.switchMode();
  el("leave").onclick = () => actions.leave();
  el("plus").onclick = () => actions.zoom(-1);
  el("minus").onclick = () => actions.zoom(1);
  el("reset").onclick = () => actions.reset();
  el("help").onclick = el("help-link").onclick = () => actions.help();
  el("full").onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await el("app").requestFullscreen();
    } catch {
      notice("Vollbild ist in diesem Browserfenster nicht verfügbar.");
    }
  };
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      document.fullscreenElement &&
      !el("dialog").open
    ) {
      document.exitFullscreen().catch(() => {});
    }
  });
  document.addEventListener("fullscreenchange", () => {
    const full = !!document.fullscreenElement,
      b = el("full"),
      label = "Vollbild " + (full ? "beenden" : "einschalten");
    b.title = label;
    b.setAttribute("aria-label", label);
    b.innerHTML = icon(full ? "minimize" : "maximize");
    refreshIcons();
  });
  const dialog = el("dialog");
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    actions.answer(false);
  });
  function ask(title, help = false) {
    el("dialog-content").innerHTML =
      '<h2 id="question">' +
      title +
      "</h2>" +
      (help
        ? "<ul><li>Außenübersicht: links ziehen zum Drehen, rechts ziehen zum Verschieben. Das Mausrad zoomt.</li><li>Auf Augenhöhe: links ziehen zum Umschauen. Rechts gedrückt halten zum Gehen und Lenken.</li><li>Auf freien Boden klicken, mit dem Mausrad kleine Schritte machen oder die Pfeiltasten am Bildschirm halten.</li><li>Türen, Fenster und Tore aus der Nähe anklicken. Kurz auf Haus oder Treppe zeigen, um den Übergang zu wählen.</li></ul><label class='quality'>Grafikqualität <select id='quality'><option value='standard'>Standard</option><option value='high'>Hoch</option><option value='ultra'>Ultra</option><option value='auto'>Automatisch</option><option value='eco'>Sparsam</option></select></label>"
        : "") +
      '<div class="dialog-actions">' +
      (help ? "" : '<button id="no">Nein</button>') +
      '<button class="yes" id="yes">' +
      (help ? "Verstanden" : "Ja") +
      "</button></div>";
    dialog.setAttribute("aria-labelledby", "question");
    if (help) {
      el("quality").value = actions.quality();
      el("quality").onchange = (e) => actions.quality(e.target.value);
    }
    dialog.showModal();
    el("yes").onclick = () => actions.answer(true);
    if (el("no")) el("no").onclick = () => actions.answer(false);
  }
  function update(s, place, inside, viewId) {
    const overview = s.mode === "overview",
      key = [overview, place, inside, s.night, s.demo, viewId].join("|");
    if (key === signature) return;
    signature = key;
    el("stage").classList.toggle("walking", !overview);
    el("day").setAttribute("aria-pressed", String(!s.night));
    el("night").setAttribute("aria-pressed", String(s.night));
    el("mode-label").textContent = overview
      ? "Außenübersicht"
      : (s.player.level
          ? "Obergeschoss"
          : inside
            ? "Erdgeschoss"
            : "Außenanlage") + " · Rundgang";
    el("place-title").textContent = overview ? "Die Außenanlage" : place;
    el("leave").hidden = !inside;
    el("switch-mode").hidden = inside || s.demo;
    el("switch-mode").innerHTML =
      icon(overview ? "footprints" : "orbit") +
      "<span>" +
      (overview ? "Auf Augenhöhe erkunden" : "Außenübersicht") +
      "</span>" +
      icon("arrow-up-right");
    el("camera-tools").hidden = !overview || s.demo;
    el("dpad").hidden = overview || s.demo;
    const label = "Demo-Rundgang " + (s.demo ? "beenden" : "starten");
    el("demo").innerHTML =
      icon(s.demo ? "square" : "play") + "<span>" + label + "</span>";
    el("demo").title = label;
    el("demo").setAttribute("aria-label", label);
    el("demo").setAttribute("aria-pressed", String(s.demo));
    const hints = overview
      ? [
          ["orbit", "Ziehen zum Drehen"],
          ["mouse", "Scrollen zum Zoomen"],
          ["move", "Rechts ziehen zum Verschieben"],
        ]
      : [
          ["orbit", "Ziehen zum Umschauen"],
          ["footprints", "Rechts halten zum Gehen"],
          ["mouse-pointer-2", "Boden anklicken zum Gehen"],
        ];
    el("foot-hints").innerHTML = s.demo
      ? icon("route") + "Geführter Rundgang"
      : hints
          .map((a) => icon(a[0]) + "<span>" + a[1] + "</span>")
          .join('<i class="sep"></i>');
    if (night !== s.night) {
      night = s.night;
      for (const v of views.filter((v) => v.nightImage)) {
        const image = el("view-list").querySelector(
          '[data-id="' + v.id + '"] img',
        );
        if (image) image.src = viewImage(v);
      }
    }
    active = viewId;
    for (const b of el("view-list").children) {
      b.setAttribute("aria-current", String(active === b.dataset.id));
      b.disabled = s.demo;
    }
    refreshIcons();
  }
  function notice(msg) {
    el("notice").textContent = msg;
    el("notice").hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => (el("notice").hidden = true), 3200);
  }
  function progress(i, n, name) {
    el("demo-info").hidden = i < 0;
    if (i >= 0) {
      el("station").textContent = i + 1 + " / " + n + " · " + name;
      el("progress").max = n;
      el("progress").value = i + 1;
    }
  }
  renderViews();
  refreshIcons();
  return { update, ask, notice, progress, close: () => dialog.close() };
}

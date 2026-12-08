const media =
  typeof __VILLA_OFFLINE_MEDIA__ === "undefined"
    ? null
    : __VILLA_OFFLINE_MEDIA__;
const base = import.meta.env?.BASE_URL || "./";

export function assetUrl(path) {
  if (!media) return base + path;
  if (!media[path])
    throw new Error("Datei fehlt in der Offline-Ausgabe: " + path);
  return media[path];
}

export function preloadOverview() {
  if (media) return;
  for (const file of [
    "crete.webp",
    "limestone.jpg",
    "travertine.jpg",
    "olive-leaves.png",
  ]) {
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "image";
    link.fetchPriority = "high";
    link.crossOrigin = "anonymous";
    link.href = assetUrl("textures/" + file);
    document.head.append(link);
  }
}

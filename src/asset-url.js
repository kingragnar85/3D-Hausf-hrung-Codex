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

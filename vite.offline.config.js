import { readFileSync, readdirSync } from "node:fs";
import { extname, join } from "node:path";
import { mergeConfig } from "vite";
import webConfig from "./vite.config.js";
import { viteSingleFile } from "vite-plugin-singlefile";
import { strToU8, zipSync } from "fflate";

const mime = {
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".hdr": "application/octet-stream",
};

function dataUrl(path) {
  const type = mime[extname(path)];
  if (!type) throw new Error("Unbekanntes Bildformat: " + path);
  return (
    "data:" +
    type +
    ";base64," +
    readFileSync(join("public", path)).toString("base64")
  );
}

const images = {};
for (const dir of ["textures", "views"]) {
  for (const file of readdirSync(join("public", dir)).sort()) {
    const path = dir + "/" + file;
    images[path] = dataUrl(path);
  }
}

export default mergeConfig(webConfig, {
  define: { __VILLA_OFFLINE_MEDIA__: JSON.stringify(images) },
  build: {
    outDir: "../build/offline",
    copyPublicDir: false,
    modulePreload: false,
  },
  plugins: [
    {
      name: "villa-offline-logo",
      transformIndexHtml: {
        order: "pre",
        handler: (html) => html.replaceAll("./villa.svg", dataUrl("villa.svg")),
      },
    },
    viteSingleFile(),
    {
      name: "villa-download-zip",
      enforce: "post",
      generateBundle: {
        order: "post",
        handler(_, bundle) {
          const files = { "index.html": strToU8(bundle["index.html"].source) };
          for (const file of readdirSync("public/licenses").sort()) {
            files["licenses/" + file] = readFileSync(
              join("public/licenses", file),
            );
          }
          this.emitFile({
            type: "asset",
            fileName: "Villa-Kreta-Offline.zip",
            source: zipSync(files, { level: 6, mtime: new Date(1980, 0, 1) }),
          });
        },
      },
    },
  ],
});

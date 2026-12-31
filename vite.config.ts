import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";

import { defineConfig, type Plugin } from "vite";
import vue from "@vitejs/plugin-vue";
import vueDevTools from "vite-plugin-vue-devtools";
import tailwindcss from "@tailwindcss/vite";
import tailwindcssPostcss from "@tailwindcss/postcss";
import {
  LOGO_STAR,
  RING_HALVES,
  RING_LINES,
  SPARK_CUTOUT,
  SPARK_POINTS,
  SPARK_SIZE,
  STAR_CUTOUT,
  STAR_SIZE,
} from "./src/models/LogoShape";

const SPLASH_SHAPE = {
  LOGO_STAR,
  STAR_CUTOUT,
  SPARK_CUTOUT,
  RING_TOP_LINE: RING_LINES[1],
  RING_BOTTOM_LINE: RING_LINES[2],
  RING_TOP_HALF: RING_HALVES[1],
  RING_BOTTOM_HALF: RING_HALVES[2],
  SPARK_SCALE: SPARK_SIZE / STAR_SIZE,
  FIRST_SPARK: `${SPARK_POINTS[1].join("px ")}px`,
  SECOND_SPARK: `${SPARK_POINTS[2].join("px ")}px`,
};

function readRootFile(path: string) {
  const url = new URL(path, import.meta.url);
  return existsSync(url) ? readFileSync(url, "utf8") : "";
}

// Lu dans les fichiers de .git : l'image de build (node:alpine) n'a pas la commande git
function readCommit() {
  const head = readRootFile("./.git/HEAD").trim();
  if (head.startsWith("ref: ")) {
    const branch = head.slice("ref: ".length);
    const packed = readRootFile("./.git/packed-refs")
      .split("\n")
      .find(line => line.endsWith(` ${branch}`));
    return readRootFile(`./.git/${branch}`).trim() || packed?.split(" ")[0] || null;
  }
  return head || null;
}

/** Publie /version.json, où scripts/track-deployment.mjs lit la version réellement en ligne. */
function versionFile(): Plugin {
  return {
    name: "version-file",
    apply: "build",
    generateBundle() {
      const { version } = JSON.parse(readRootFile("./package.json"));
      const source = JSON.stringify({ version, commit: readCommit() });
      this.emitFile({ type: "asset", fileName: "version.json", source });
    },
  };
}

function splashShape(): Plugin {
  return {
    name: "splash-shape",
    transformIndexHtml: {
      order: "pre",
      handler: html =>
        Object.entries(SPLASH_SHAPE).reduce(
          (page, [name, value]) => page.replaceAll(`%${name}%`, String(value)),
          html
        ),
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueDevTools(), tailwindcss(), versionFile(), splashShape()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  css: {
    postcss: {
      plugins: [tailwindcssPostcss()],
    },
  },
  server: {
    host: true,
    port: 5173,
    strictPort: true,
  },
});

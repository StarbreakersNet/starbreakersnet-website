import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";

import { defineConfig, type Plugin } from "vite";
import vue from "@vitejs/plugin-vue";
import vueDevTools from "vite-plugin-vue-devtools";
import tailwindcss from "@tailwindcss/vite";
import tailwindcssPostcss from "@tailwindcss/postcss";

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

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueDevTools(), tailwindcss(), versionFile()],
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

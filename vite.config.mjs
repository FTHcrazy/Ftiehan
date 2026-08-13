import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  root: path.resolve(__dirname, "resources/webview"),

  base: "./",

  plugins: [react(), svgr()],

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "resources/webview/src"),
    },
  },

  build: {
    outDir: path.resolve(__dirname, "resources/dist"),

    emptyOutDir: true,

    sourcemap: true,

    rollupOptions: {
      input: path.resolve(__dirname, "resources/webview/index.html"),
    },
  },
});

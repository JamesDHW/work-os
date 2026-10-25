import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { vanillaExtractPlugin } from "@vanilla-extract/vite-plugin";
import react from "@vitejs/plugin-react";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

// The dev server proxies the API to the dev work-os server (pnpm dev), which listens on 4311 beside a running install on 4310.
const apiTarget = process.env["WORK_OS_DEV_SERVER_URL"] ?? "http://localhost:4311";

// The geist package exports its Next.js loaders only; its font files are reached through this alias instead.
const geistFonts = join(dirname(fileURLToPath(import.meta.resolve("geist/font/sans"))), "fonts");

export default defineConfig({
  plugins: [tanstackRouter({ target: "react", autoCodeSplitting: true }), react(), vanillaExtractPlugin()],
  resolve: { alias: { "geist-fonts": geistFonts } },
  server: { port: 5173, strictPort: true, proxy: { "/api": { target: apiTarget, ws: true } } },
  build: { outDir: "dist", emptyOutDir: true },
});

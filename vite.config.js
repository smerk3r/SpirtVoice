import { defineConfig } from "vite";

export default defineConfig({
  // Electron loads the production build through file://, so assets must be relative.
  base: "./",
  build: {
    outDir: "dist",
    emptyOutDir: true
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true
  }
});

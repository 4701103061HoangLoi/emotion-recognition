import { defineConfig } from "vite";

export default defineConfig({
  worker: { format: "es" },
  // Keep the WASM URL relative to the original runtime during development.
  optimizeDeps: { exclude: ["onnxruntime-web/wasm"] },
});

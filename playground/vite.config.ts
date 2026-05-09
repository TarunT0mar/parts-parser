import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Point "parts-parser" directly at the library source so Vite HMR
      // picks up changes in src/ without a separate build step.
      "parts-parser": path.resolve(__dirname, "../src/index.ts"),
      // Pin React to the playground's copy to prevent duplicate-React errors
      // when Vite traverses the library source tree.
      react: path.resolve(__dirname, "node_modules/react"),
      "react-dom": path.resolve(__dirname, "node_modules/react-dom"),
    },
  },
});

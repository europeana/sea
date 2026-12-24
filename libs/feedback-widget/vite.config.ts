import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";

import vue from "@vitejs/plugin-vue";
import svgLoader from "vite-svg-loader";

export default defineConfig({
  build: {
    emptyOutDir: true,
    lib: {
      entry: fileURLToPath(new URL("./src/index.ts", import.meta.url)),
      name: "EuropeanaFeedbackWidget",
      fileName: "europeana-feedback-widget",
      formats: ["es", "iife"],
    },
    rollupOptions: {
      external: ["vue"],
      output: {
        assetFileNames: "europeana-feedback-widget.[ext]",
        globals: {
          vue: "Vue",
        },
      },
    },
    sourcemap: true,
  },
  css: {
    preprocessorOptions: {
      scss: {
        // Silence deprecation warnings until Bootstrap 5 updates Sass
        silenceDeprecations: ["global-builtin", "import", "color-functions"],
      },
    },
  },
  define: {
    "process.env.NODE_ENV": JSON.stringify(process.env.NODE_ENV),
  },
  plugins: [vue(), svgLoader({ svgoConfig: false })],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});

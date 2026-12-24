import { defineVitestProject } from "@nuxt/test-utils/config";

import { fileURLToPath } from "node:url";

export default defineVitestProject({
  resolve: {
    conditions: ["@europeana/source", "node", "import", "require", "default"],
  },
  ssr: {
    resolve: {
      conditions: ["@europeana/source", "node", "import", "require", "default"],
    },
  },
  test: {
    environment: "nuxt",
    environmentOptions: {
      nuxt: {
        rootDir: fileURLToPath(new URL(".", import.meta.url)),
      },
    },
    server: {
      deps: {
        inline: [/^@europeana\//],
      },
    },
    setupFiles: ["../../vitest.nuxt.setup.ts"],
  },
});

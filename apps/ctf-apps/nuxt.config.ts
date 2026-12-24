import { name as packageName, version as packageVersion } from "./package.json";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-05-15",

  css: ["/assets/scss/main.scss"],

  devtools: { enabled: true },

  modules: ["@nuxt/eslint", "@nuxtjs/i18n"],

  extends: "@europeana/sea-base-layer",

  plugins: ["@europeana/sea-base-layer/plugins/client/bootstrap.client.ts"],

  nitro: {
    exportConditions: [
      "@europeana/source",
      "node",
      "import",
      "require",
      "default",
    ],
  },

  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          // Silence deprecation warnings until Bootstrap 5 updates Sass: https://github.com/twbs/bootstrap/issues/40962
          silenceDeprecations: [
            "global-builtin",
            "import",
            "color-functions",
            "if-function",
          ],
        },
      },
    },
    resolve: {
      conditions: ["@europeana/source"],
    },
    ssr: {
      resolve: {
        conditions: ["@europeana/source"],
        externalConditions: ["@europeana/source"],
      },
    },
  },

  runtimeConfig: {
    public: {
      elastic: {
        apm: {
          serviceName: packageName.replace(/^.*\//, ""),
          serviceVersion: packageVersion,
        },
      },
    },
  },
});

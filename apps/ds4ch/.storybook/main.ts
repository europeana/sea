import type { StorybookConfig } from "@storybook-vue/nuxt";

const config: StorybookConfig = {
  stories: [
    "../stories/**/*.mdx",
    "../stories/**/*.stories.@(js|jsx|mjs|ts|tsx)",
    "../components/**/*.stories.@(js|jsx|mjs|ts|tsx)",
    "../../../layers/base/components/**/*.stories.@(js|jsx|mjs|ts|tsx)",
  ],
  addons: ["@storybook/addon-links", "@storybook/addon-docs"],
  framework: {
    name: "@storybook-vue/nuxt",
    options: {
      docgen: "vue-component-meta",
    },
  },
  staticDirs: ["../public"],
  // get storybook's vite working with "@europeana/source" exports from workspace deps
  async viteFinal(config) {
    const prependCondition = (conditions: string[] = []) => [
      "@europeana/source",
      ...conditions.filter((c) => c !== "@europeana/source"),
    ];

    // 1. Top-level resolve.conditions (Vite 5 & 6)
    config.resolve = config.resolve || {};
    config.resolve.conditions = prependCondition(config.resolve.conditions);

    // 2. Vite 6+ Environment API (used by Nuxt / @nuxtjs/storybook v10)
    if (config.environments?.client?.resolve) {
      config.environments.client.resolve.conditions = prependCondition(
        config.environments.client.resolve.conditions,
      );
    }

    // 3. Ensure Rollup treats @europeana/* as source to bundle, not external
    config.build = config.build || {};
    config.build.rollupOptions = config.build.rollupOptions || {};

    return config;
  },
};

export default config;

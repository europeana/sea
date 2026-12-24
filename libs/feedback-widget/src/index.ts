import { createApp, reactive } from "vue";

import FeedbackWidget from "./components/FeedbackWidget.vue";
import { configProps, type FeedbackWidgetConfig } from "./config";

export { FeedbackWidget };

type ConfigKey = keyof FeedbackWidgetConfig;

type ConfigValue<K extends ConfigKey> = FeedbackWidgetConfig[K];

export class FeedbackWidgetWrapper {
  #app: ReturnType<typeof createApp>;
  #config: FeedbackWidgetConfig;

  constructor(
    target: string | HTMLElement,
    options: Partial<FeedbackWidgetConfig> = {},
  ) {
    const defaults: FeedbackWidgetConfig = {
      apiUrl: configProps.apiUrl.default,
      fallbackLocale: configProps.fallbackLocale.default,
      faqUrl: configProps.faqUrl.default,
      locale: configProps.locale.default,
    };

    this.#config = reactive({
      ...defaults,
      ...options,
    }) as unknown as FeedbackWidgetConfig;

    this.#app = createApp(
      FeedbackWidget,
      this.#config as unknown as Record<string, unknown>,
    );
    this.#app.mount(target);
  }

  get config(): FeedbackWidgetConfig {
    return this.#config;
  }

  get app() {
    return this.#app;
  }

  set<K extends ConfigKey>(name: K, value: ConfigValue<K>): void {
    Object.defineProperty(this.#config, name, { value });
  }
}

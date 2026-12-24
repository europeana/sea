import { createApp, computed, reactive } from "vue";

import DocumentBrowserComponent from "./components/DocumentBrowser.vue";

export { DocumentBrowserComponent };

/**
 * Wrapper class to mount DocumentBrowser outside of a Vue app context.
 * Useful for non-Vue 3 contexts or when you need programmatic control.
 *
 * @example
 * const browser = new DocumentBrowserWrapper('#container', {
 *   url: 'https://files.example.org/',
 *   select: false,
 * });
 */
export class DocumentBrowserWrapper {
  #app;
  #config = reactive({});

  constructor(target, options = {}) {
    for (const prop in DocumentBrowserComponent.props) {
      this.#config[prop] = options[prop];
    }

    this.#app = createApp(DocumentBrowserComponent);
    this.#app.provide(
      "config",
      computed(() => this.#config),
    );
    this.#app.mount(target);
  }

  get config() {
    return this.#config;
  }

  get app() {
    return this.#app;
  }

  /**
   * Update a config option if it's a known prop.
   * @param {string} name - Prop name
   * @param {*} value - New value
   */
  set(name, value) {
    if (Object.hasOwn(DocumentBrowserComponent.props, name)) {
      this.#config[name] = value;
    }
  }
}

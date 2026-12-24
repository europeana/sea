import { describe, it, expect, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { mockNuxtImport } from "@nuxt/test-utils/runtime";
import { DocumentBrowserComponent } from "@europeana/document-browser";

import DocumentBrowserWrapper from "./DocumentBrowserWrapper.vue";

mockNuxtImport("useI18n", () => () => ({
  t: (key, slot) => `${key} ${slot?.date ?? ""}`,
  te: () => true,
  d: (key, format) => format,
}));

const showCollapse = vi.fn();
const toggleCollapse = vi.fn();
class Collapse {
  show() {
    showCollapse();
  }
  toggle() {
    toggleCollapse();
  }
}
mockNuxtImport("useNuxtApp", () => () => ({ $bs: { Collapse } }));

const url = "https://files.example.org/";

vi.stubGlobal("fetch", async () => ({
  ok: true,
  json: async () => [],
}));

const factory = (props = {}) =>
  mount(DocumentBrowserWrapper, {
    props: {
      url,
      ...props,
    },
  });

describe("libs/sea-base-layer/components/Document/DocumentBrowserWrapper.vue", () => {
  it("renders the DocumentBrowserComponent from @europeana/document-browser", () => {
    const wrapper = factory();

    expect(wrapper.find(".accordion").exists()).toBe(true);
  });

  it("passes url and select props through to the underlying component", () => {
    const wrapper = factory({ select: true });

    const child = wrapper.findComponent(DocumentBrowserComponent);
    expect(child.exists()).toBe(true);
    expect(child.props("url")).toBe(url);
    expect(child.props("select")).toBe(true);
  });
});

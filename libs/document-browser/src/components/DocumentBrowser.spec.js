// @vitest-environment happy-dom

import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";
import { shallowMount, mount } from "@vue/test-utils";
import { nextTick } from "vue";

import DocumentBrowser from "./DocumentBrowser.vue";
import { fixtures } from "@test/fixtures.js";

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

const url = fixtures.url;

const createWrapper = ({ props } = {}) =>
  shallowMount(DocumentBrowser, {
    props: {
      url,
      data: fixtures.items,
      bootstrapCollapse: Collapse,
      t: (key, slot) => `${key} ${slot?.date ?? ""}`,
      te: () => true,
      d: (date, format) => format,
      ...props,
    },
  });

describe("@/components/DocumentBrowser.vue", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterAll(() => {
    vi.restoreAllMocks();
  });

  it("renders an accordion with directory as accordion header and file", () => {
    const wrapper = createWrapper();

    expect(wrapper.find(".accordion").exists()).toBe(true);
    expect(wrapper.find(".accordion-header").exists()).toBe(true);
    expect(wrapper.find(".file-link").exists()).toBe(true);
  });

  it("renders the file size and date", () => {
    const wrapper = mount(DocumentBrowser, {
      props: {
        url,
        data: fixtures.items,
        bootstrapCollapse: Collapse,
        t: (key, slot) => `${key} ${slot?.date ?? ""}`,
        te: () => true,
        d: (date, format) => format,
      },
    });

    expect(wrapper.find(".file-link a").text()).toContain(
      "Europeana Advocacy Framework.doc",
    );
    expect(wrapper.find(".file-info").text()).toContain("145.41 kB");
  });

  describe("when there is no data fetched", () => {
    it("items is an empty array", async () => {
      vi.stubGlobal("fetch", async () => ({
        ok: true,
        json: async () => [],
      }));

      const wrapper = shallowMount(DocumentBrowser, {
        props: {
          url,
          bootstrapCollapse: Collapse,
          t: (key, slot) => `${key} ${slot?.date ?? ""}`,
          te: () => true,
          d: (date, format) => format,
          data: null,
        },
      });

      await nextTick();
      expect(wrapper.vm.items).toEqual([]);
    });
  });

  it("sets accordion and collapse ids from unique instance id", async () => {
    const wrapper = createWrapper();

    await nextTick();
    const accordionId = wrapper.find(".accordion").element.id;
    expect(wrapper.findAll(`#${accordionId}`).length).toBe(1);
  });

  describe("when select prop is set to true", () => {
    it("renders a radio input for each item and associates the button or link as label", async () => {
      const wrapper = createWrapper({ props: { select: true } });

      await nextTick();

      expect(wrapper.findAll(".form-check-input").length).toBe(2);
    });
  });

  describe("singleFileName", () => {
    describe("when the URL prop specifies a directory", () => {
      it("is null", async () => {
        const wrapper = createWrapper({ props: { url } });

        await nextTick();

        expect(wrapper.vm.singleFileName).toBeNull();
      });
    });

    describe("when the URL prop specifies single file path", () => {
      const singleFileUrl =
        "https://files.example.org/dir/subdir/annual%20report.pdf";

      it("returns the file basename, URL-decoded", async () => {
        const wrapper = createWrapper({ props: { url: singleFileUrl } });

        await nextTick();

        expect(wrapper.vm.singleFileName).toBe("annual report.pdf");
      });
    });
  });

  describe("when the v-model specifies a nested path", () => {
    const model = `${url}dir/subdir/report.pdf`;

    it("opens the accordion for the next-level parent path", async () => {
      const wrapper = shallowMount(DocumentBrowser, {
        props: {
          url,
          data: fixtures.items,
          modelValue: model,
          bootstrapCollapse: Collapse,
          t: (key, slot) => `${key} ${slot?.date ?? ""}`,
          te: () => true,
          d: (date, format) => format,
        },
      });

      await nextTick();

      expect(wrapper.vm.opened).toContain(`${url}dir/`);
    });
  });

  describe("when there is an error fetching data", () => {
    it("shows a message the content is empty", async () => {
      vi.stubGlobal("fetch", async () => ({
        ok: false,
        status: 404,
      }));

      const wrapper = shallowMount(DocumentBrowser, {
        props: {
          url: "https://nonexistent.example.org/",
          bootstrapCollapse: Collapse,
          t: (key) => key,
          te: (key) => key === "documentBrowser.empty",
          data: null,
        },
      });

      await nextTick();

      expect(wrapper.find(".error-message").exists()).toBe(true);
    });
  });

  describe("when an accordion toggle button is clicked", () => {
    describe("and the item had not yet been opened", () => {
      it("adds the item to the 'opened' ref, does not toggle the collapse", async () => {
        const wrapper = createWrapper();

        await nextTick();
        wrapper.find(".accordion-button").trigger("click");

        expect(wrapper.vm.opened).toContain(
          "https://files.example.org/Advocacy/",
        );
        expect(toggleCollapse).not.toHaveBeenCalled();
      });
    });
    describe("and the item had already been opened", () => {
      it("toggles the collapse instance", async () => {
        const wrapper = createWrapper();

        await nextTick();
        wrapper.find(".accordion-button").trigger("click");
        expect(toggleCollapse).not.toHaveBeenCalled();

        // Subsequent click
        wrapper.find(".accordion-button").trigger("click");
        expect(toggleCollapse).toHaveBeenCalled();
      });
    });
  });

  describe("when a nested document browser's content has been fetched", () => {
    it("toggles the collapse instance", async () => {
      const wrapper = createWrapper();

      await nextTick();
      const collapseId = `${wrapper.find(".accordion").element.id}-collapse-0`;

      // First open the directory so nested DocumentBrowser renders
      wrapper.vm.opened.add(`${url}`);
      await nextTick();

      wrapper.vm.handleFetched(collapseId);
      await nextTick();

      expect(showCollapse).toHaveBeenCalled();
    });
  });

  describe("when content is fetched with success", () => {
    it("emits the fetched event", async () => {
      const wrapper = createWrapper();

      await nextTick();
      wrapper.vm.status = "success";
      await nextTick();

      expect(wrapper.emitted("fetched")).toBeTruthy();
    });
  });

  describe("when content is fetched with error", () => {
    it("emits the fetched event", async () => {
      const wrapper = createWrapper();

      await nextTick();
      wrapper.vm.status = "error";
      await nextTick();

      expect(wrapper.emitted("fetched")).toBeTruthy();
    });
  });

  describe("when content is fetched with another state", () => {
    it("does NOT emit the fetched event", async () => {
      // Use a fetch that never resolves so status stays at "pending"
      vi.stubGlobal("fetch", () => new Promise(() => {}));

      const wrapper = shallowMount(DocumentBrowser, {
        props: {
          url,
          bootstrapCollapse: Collapse,
          t: (key, slot) => `${key} ${slot?.date ?? ""}`,
          te: () => true,
          d: (date, format) => format,
          data: null,
        },
      });

      await nextTick();

      expect(wrapper.emitted("fetched")).toBeUndefined();
    });
  });
});

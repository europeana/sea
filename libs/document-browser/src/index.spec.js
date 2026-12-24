// @vitest-environment happy-dom

import { describe, it, expect } from "vitest";

import { DocumentBrowserComponent, DocumentBrowserWrapper } from "./index.js";

describe("@/index.js", () => {
  describe("DocumentBrowserComponent", () => {
    it("exports the DocumentBrowser component", () => {
      expect(DocumentBrowserComponent["__name"]).toBe("DocumentBrowser");
    });
  });

  describe("DocumentBrowserWrapper", () => {
    describe(".config", () => {
      it("is a config object with provided options", () => {
        const options = {
          url: "https://files.example.org/",
          select: true,
        };
        const wrapper = new DocumentBrowserWrapper(null, options);

        expect(wrapper.config.url).toBe(options.url);
        expect(wrapper.config.select).toBe(options.select);
      });
    });

    describe(".app", () => {
      it("is a Vue app instance mounting the DocumentBrowser component", () => {
        const browser = new DocumentBrowserWrapper(null, {});

        const app = browser.app;

        expect(app["_component"]["__name"]).toBe("DocumentBrowser");
      });
    });

    describe(".set()", () => {
      it("updates config if setting is known", () => {
        const browser = new DocumentBrowserWrapper(null, {});
        const url = "https://new.example.org/";

        browser.set("url", url);

        expect(browser.config.url).toBe(url);
      });

      it("does nothing to config if setting is not known", () => {
        const browser = new DocumentBrowserWrapper(null, {});

        browser.set("unknownProp", "value");

        expect(browser.config.unknownProp).toBeUndefined();
      });
    });
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { writeFileSync } from "node:fs";
import { LANGUAGE_CODES } from "../src/index.js";
import {
  fetchCountries,
  writeLangFiles,
  type CountryEntry,
} from "../src/sync.js";

vi.mock("node:fs", () => ({
  writeFileSync: vi.fn(),
}));

describe("sync", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("fetchCountries", () => {
    it("posts the SPARQL query and maps bindings into sorted CountryEntry items", async () => {
      const mockBindings = [
        {
          id: {
            type: "uri",
            value:
              "http://publications.europa.eu/resource/authority/country/FRA",
          },
          en: { type: "literal", value: "France" },
          fr: { type: "literal", value: "France" },
          de: { type: "literal", value: "Frankreich" },
        },
        {
          id: {
            type: "uri",
            value:
              "http://publications.europa.eu/resource/authority/country/BEL",
          },
          en: { type: "literal", value: "Belgium" },
          fr: { type: "literal", value: "Belgique" },
          nl: { type: "literal", value: "België" },
        },
      ];

      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          results: {
            bindings: mockBindings,
          },
        }),
      });

      vi.stubGlobal("fetch", fetchMock);

      const countries = await fetchCountries();

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(url).toBe("https://publications.europa.eu/webapi/rdf/sparql");
      expect(options.method).toBe("POST");
      expect(options.headers).toEqual({
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/sparql-results+json",
      });

      const bodyParams = options.body as URLSearchParams;
      expect(bodyParams.get("format")).toBe("application/sparql-results+json");
      expect(bodyParams.get("query")).toContain(
        "FROM <http://publications.europa.eu/resource/authority/country>",
      );

      // Sorted alphabetically by 3-letter country code (BEL before FRA)
      expect(countries).toHaveLength(2);
      expect(countries[0].code).toBe("BEL");
      expect(countries[0].id).toBe(
        "http://publications.europa.eu/resource/authority/country/BEL",
      );
      expect(countries[0].en).toBe("Belgium");
      expect(countries[0].fr).toBe("Belgique");
      expect(countries[0].nl).toBe("België");
      expect(countries[0].de).toBeNull();

      expect(countries[1].code).toBe("FRA");
      expect(countries[1].en).toBe("France");
      expect(countries[1].de).toBe("Frankreich");
      expect(countries[1].nl).toBeNull();

      // Ensures every language code is present as a key on each entry
      for (const entry of countries) {
        for (const lang of LANGUAGE_CODES) {
          expect(lang in entry).toBe(true);
        }
      }
    });

    it("throws a descriptive error when the SPARQL endpoint returns a non-OK status", async () => {
      const fetchMock = vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
        text: async () => "Service Unavailable",
      });

      vi.stubGlobal("fetch", fetchMock);

      await expect(fetchCountries()).rejects.toThrow(
        "SPARQL request failed (503): Service Unavailable",
      );
    });
  });

  describe("writeLangFiles", () => {
    it("writes formatted JSON dictionaries for all 25 language codes and omits null labels", async () => {
      const makeEmptyLabels = () =>
        Object.fromEntries(
          LANGUAGE_CODES.map((code) => [code, null]),
        ) as Record<(typeof LANGUAGE_CODES)[number], string | null>;

      const countries: CountryEntry[] = [
        {
          ...makeEmptyLabels(),
          id: "http://publications.europa.eu/resource/authority/country/BEL",
          code: "BEL",
          en: "Belgium",
          fr: "Belgique",
          nl: "België",
        },
        {
          ...makeEmptyLabels(),
          id: "http://publications.europa.eu/resource/authority/country/DEU",
          code: "DEU",
          en: "Germany",
          de: "Deutschland",
          fr: null,
        },
      ];

      await writeLangFiles(countries);

      const writeMock = vi.mocked(writeFileSync);
      expect(writeMock).toHaveBeenCalledTimes(LANGUAGE_CODES.length);

      // Verify English file contents
      const enCall = writeMock.mock.calls.find(([filePath]) =>
        String(filePath).endsWith("/lang/en.json"),
      );
      expect(enCall).toBeDefined();
      expect(JSON.parse(enCall![1] as string)).toEqual({
        BEL: "Belgium",
        DEU: "Germany",
      });

      // Verify French file omits DEU because fr is null
      const frCall = writeMock.mock.calls.find(([filePath]) =>
        String(filePath).endsWith("/lang/fr.json"),
      );
      expect(frCall).toBeDefined();
      expect(JSON.parse(frCall![1] as string)).toEqual({
        BEL: "Belgique",
      });

      // Verify a language with no labels writes an empty JSON object
      const bgCall = writeMock.mock.calls.find(([filePath]) =>
        String(filePath).endsWith("/lang/bg.json"),
      );
      expect(bgCall).toBeDefined();
      expect(bgCall![1]).toBe("{}");
    });
  });
});

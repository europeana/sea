import { describe, expect, it } from "vitest";
import { I18N_EUVOC_COUNTRY } from "../src/index.js";
import { LANGUAGE_CODES } from "../src/codes.js";

describe("@europeana/i18n-euvoc-country", () => {
  it("exports all 25 expected EU language codes", () => {
    expect(LANGUAGE_CODES).toHaveLength(25);
    expect(LANGUAGE_CODES).toContain("en");
    expect(LANGUAGE_CODES).toContain("fr");
    expect(LANGUAGE_CODES).toContain("de");
  });

  it("includes every language inside the I18N_EUVOC_COUNTRY map", () => {
    expect(Object.keys(I18N_EUVOC_COUNTRY)).toHaveLength(LANGUAGE_CODES.length);

    for (const code of LANGUAGE_CODES) {
      expect(I18N_EUVOC_COUNTRY[code]).toBeDefined();
    }
  });

  it("uses 3-letter uppercase country/territory codes across all dictionaries", () => {
    for (const code of LANGUAGE_CODES) {
      const dictionary = I18N_EUVOC_COUNTRY[code];
      const keys = Object.keys(dictionary);

      expect(keys.length).toBeGreaterThan(0);

      for (const countryCode of keys) {
        expect(countryCode, `${code} has invalid key "${countryCode}"`).toMatch(
          /^[A-Z]{3}$/,
        );
      }
    }
  });

  it("only contains valid country keys that exist in English", () => {
    const enKeys = new Set(Object.keys(I18N_EUVOC_COUNTRY.en));

    for (const code of LANGUAGE_CODES) {
      const langKeys = Object.keys(I18N_EUVOC_COUNTRY[code]);
      const unexpectedKeys = langKeys.filter((key) => !enKeys.has(key));

      expect(
        unexpectedKeys,
        `${code}.json has keys not present in en.json: ${unexpectedKeys.join(", ")}`,
      ).toEqual([]);
    }
  });

  it("includes core country and EU codes across all languages", () => {
    const coreCodes = [
      "BEL",
      "DEU",
      "ESP",
      "EUR",
      "FRA",
      "GBR",
      "ITA",
      "NLD",
      "POL",
    ];

    for (const code of LANGUAGE_CODES) {
      for (const countryCode of coreCodes) {
        expect(
          I18N_EUVOC_COUNTRY[code][
            countryCode as keyof typeof I18N_EUVOC_COUNTRY.en
          ],
          `${code}.json is missing ${countryCode}`,
        ).toBeDefined();
      }
    }
  });

  it("has non-empty string values for all country entries", () => {
    for (const code of LANGUAGE_CODES) {
      const dictionary = I18N_EUVOC_COUNTRY[code];

      for (const [countryCode, label] of Object.entries(dictionary)) {
        expect(typeof label, `${code}.${countryCode} should be a string`).toBe(
          "string",
        );
        expect(
          label.trim().length,
          `${code}.${countryCode} should not be empty`,
        ).toBeGreaterThan(0);
      }
    }
  });

  it("returns expected English and localized country labels", () => {
    expect(I18N_EUVOC_COUNTRY.en.BEL).toBe("Belgium");
    expect(I18N_EUVOC_COUNTRY.en.EUR).toBe("European Union");
    expect(I18N_EUVOC_COUNTRY.en.GBR).toBe("United Kingdom");
    expect(I18N_EUVOC_COUNTRY.en.NLD).toBe("Netherlands");

    expect(I18N_EUVOC_COUNTRY.fr.FRA).toBe("France");
    expect(I18N_EUVOC_COUNTRY.de.DEU).toBe("Deutschland");
    expect(I18N_EUVOC_COUNTRY.nl.NLD).toBe("Nederland");
  });
});

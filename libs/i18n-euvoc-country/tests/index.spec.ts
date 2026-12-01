import { describe, expect, expectTypeOf, it } from "vitest";
import {
  COUNTRY_CODES,
  I18N_EUVOC_COUNTRY,
  LANGUAGE_CODES,
  type CountryCode,
  type LanguageCode,
} from "../src/index.js";

describe("@europeana/i18n-euvoc-country", () => {
  it("exports all 25 expected EU language codes", () => {
    expect(LANGUAGE_CODES).toHaveLength(25);
    expect(LANGUAGE_CODES).toContain("en");
    expect(LANGUAGE_CODES).toContain("fr");
    expect(LANGUAGE_CODES).toContain("de");
    expectTypeOf<LanguageCode>().toEqualTypeOf<
      (typeof LANGUAGE_CODES)[number]
    >();
  });

  it("exports COUNTRY_CODES and CountryCode matching the English dictionary keys", () => {
    expect(COUNTRY_CODES).toEqual(Object.keys(I18N_EUVOC_COUNTRY.en));
    expect(COUNTRY_CODES.length).toBeGreaterThan(0);
    expect(new Set(COUNTRY_CODES).size).toBe(COUNTRY_CODES.length);
    expectTypeOf(COUNTRY_CODES).toEqualTypeOf<CountryCode[]>();

    for (const countryCode of COUNTRY_CODES) {
      expect(countryCode).toMatch(/^[A-Z]{3}$/);
    }

    const coreCodes: CountryCode[] = [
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
    expect(COUNTRY_CODES).toEqual(expect.arrayContaining(coreCodes));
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

  it("only contains valid country keys that exist in COUNTRY_CODES", () => {
    const validCodes = new Set<string>(COUNTRY_CODES);

    for (const code of LANGUAGE_CODES) {
      const langKeys = Object.keys(I18N_EUVOC_COUNTRY[code]);
      const unexpectedKeys = langKeys.filter((key) => !validCodes.has(key));

      expect(
        unexpectedKeys,
        `${code}.json has keys not present in COUNTRY_CODES: ${unexpectedKeys.join(", ")}`,
      ).toEqual([]);
    }
  });

  it("includes core country and EU codes across all languages", () => {
    const coreCodes: CountryCode[] = [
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
          I18N_EUVOC_COUNTRY[code][countryCode],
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

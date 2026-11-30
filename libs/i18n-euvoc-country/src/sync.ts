import { fileURLToPath, URL } from "node:url";
import { writeFileSync } from "node:fs";

import { LANGUAGE_CODES, type LanguageCode } from "./index.js";

const endpoint = "https://publications.europa.eu/webapi/rdf/sparql";

const selectVars = LANGUAGE_CODES.map((lang) => `?${lang}`).join(" ");
const optionalBlocks = LANGUAGE_CODES.map(
  (lang) =>
    `OPTIONAL { ?country_uri skos:prefLabel ?l_${lang} . FILTER(lang(?l_${lang}) = "${lang}") BIND(str(?l_${lang}) AS ?${lang}) }`,
).join("\n    ");

const sparqlQuery = `
PREFIX euvoc: <http://publications.europa.eu/ontology/euvoc#>
PREFIX skos: <http://www.w3.org/2004/02/skos/core#>

SELECT (?country_uri AS ?id) ${selectVars}
FROM <http://publications.europa.eu/resource/authority/country>
WHERE {
    ?country_uri a skos:Concept .

    # Keep only top-level entities (excludes dependent/overseas territories & marine/disputed zones)
    ?country_uri skos:topConceptOf <http://publications.europa.eu/resource/authority/country> .

    # Keep only standard 3-letter codes not starting with X (excludes XDST, XMAZ, XUCT, XKX, 1A0, OP_DATPRO)
    FILTER(REGEX(STR(?country_uri), "/country/[A-WY-Z][A-Z]{2}$"))

    # Exclude historical and deprecated entities
    FILTER NOT EXISTS { ?country_uri euvoc:endDate ?endDate }

    ${optionalBlocks}
}
ORDER BY ?en
`;

interface SparqlBindingValue {
  type: string;
  value: string;
}

type SparqlRow = {
  id: SparqlBindingValue;
} & Partial<Record<LanguageCode, SparqlBindingValue>>;

interface SparqlResponse {
  results: {
    bindings: SparqlRow[];
  };
}

export type CountryEntry = {
  id: string;
  code: string;
} & Record<LanguageCode, string | null>;

export async function fetchCountries(): Promise<CountryEntry[]> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/sparql-results+json",
    },
    body: new URLSearchParams({
      "default-graph-uri": "",
      format: "application/sparql-results+json",
      timeout: "0",
      debug: "on",
      query: sparqlQuery,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`SPARQL request failed (${response.status}): ${errorText}`);
  }

  const data = (await response.json()) as SparqlResponse;

  const countries = data.results.bindings
    .map((row) => {
      const id = row.id.value;
      const code = id.split("/").pop() ?? "";
      const labels = {} as Record<LanguageCode, string | null>;

      for (const lang of LANGUAGE_CODES) {
        labels[lang] = row[lang]?.value ?? null;
      }

      return {
        id,
        code,
        ...labels,
      };
    })
    .sort((a, b) => a.code.localeCompare(b.code));

  return countries;
}

export async function writeLangFiles(countries: CountryEntry[]): Promise<void> {
  const langData = LANGUAGE_CODES.reduce(
    (memo, lang) => {
      memo[lang] = {};

      for (const country of countries) {
        const label = country[lang];
        if (label) {
          memo[lang][country.code] = label;
        }
      }

      return memo;
    },
    {} as Record<LanguageCode, Record<string, string>>,
  );

  for (const lang of LANGUAGE_CODES) {
    const langFile = fileURLToPath(
      new URL(`../lang/${lang}.json`, import.meta.url),
    );

    writeFileSync(langFile, JSON.stringify(langData[lang], null, 2));
  }
}

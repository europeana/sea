import httpError from "http-errors";
import { stringify } from "qs";
import { print as printGraphql } from "graphql/language/printer.js";
import type { DocumentNode } from "graphql";

export interface ContentfulAccessToken {
  delivery?: string;
  preview?: string;
}

export interface ContentfulConfig {
  spaceId: string;
  accessToken: ContentfulAccessToken;
  environmentId?: string;
  graphqlUrl?: string;
  [key: string]: unknown;
}

export interface ContentfulQueryVariables {
  preview?: boolean;
  [key: string]: unknown;
}

// TODO: ensure presence of required config
export const query = async <T = unknown>(
  ast: DocumentNode,
  variables: ContentfulQueryVariables = {},
  config: Partial<ContentfulConfig> = {},
): Promise<T> => {
  const origin = config.graphqlUrl || "https://graphql.contentful.com";
  const path = `/content/v1/spaces/${config.spaceId}/environments/${config.environmentId || "master"}`;

  const accessToken = variables.preview
    ? config.accessToken?.preview
    : config.accessToken?.delivery;

  const url = new URL(`${origin}${path}`);

  // These params will go into the URL query which will not be used by the
  // GraphQL service itself as it's a POST request, but facilitate intermediary
  // caching based on the URL alone, as with the apicache module.
  const firstDef = ast?.definitions?.[0];
  const queryName =
    firstDef && "name" in firstDef ? firstDef.name?.value : undefined;

  url.search = stringify(
    {
      _query: queryName,
      ...variables,
    },
    { arrayFormat: "repeat" },
  );

  const printedQuery = printGraphql(ast);

  const body = JSON.stringify({
    query: printedQuery,
    variables,
  });

  const headers = {
    authorization: `Bearer ${accessToken}`,
    "content-type": "application/json",
  };

  const method = "post";
  const response = await fetch(url.toString(), {
    body,
    headers,
    method,
  });

  if (!response.ok) {
    throw httpError(response.status);
  }

  const json = (await response.json()) as T;

  return json;
};

import type { DocumentNode } from "graphql";
import {
  query,
  type ContentfulConfig,
  type ContentfulQueryVariables,
} from "./query.js";

export type { ContentfulConfig, ContentfulQueryVariables };

export interface ContentfulClient {
  query: <T = unknown>(
    ast: DocumentNode,
    variables?: ContentfulQueryVariables,
  ) => Promise<T>;
}

export interface VueAppLike {
  version: string;
  provide?: (key: string | symbol, value: unknown) => unknown;
  prototype?: Record<string, unknown>;
  [key: string]: unknown;
}

const VueContentfulGraphql = {
  install(app: VueAppLike, config: ContentfulConfig) {
    const $contentful: ContentfulClient = {
      query: <T = unknown>(
        ast: DocumentNode,
        variables?: ContentfulQueryVariables,
      ) => query<T>(ast, variables, config),
    };

    if (app.version > "3") {
      app.provide?.("$contentful", $contentful);
    } else if (app.prototype) {
      app.prototype.$contentful = $contentful;
    }
  },
};

export default VueContentfulGraphql;

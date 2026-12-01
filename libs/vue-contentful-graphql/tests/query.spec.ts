import { beforeEach, describe, expect, it, vi } from "vitest";
import gql from "graphql-tag";

import { query } from "../src/query.js";

const fetchMock = vi.fn().mockResolvedValue({
  ok: true,
  json: () => Promise.resolve({ data: {} }),
});

const config = {
  accessToken: {
    delivery: "access",
  },
  environmentId: "test",
  graphqlUrl: "https://graphql.example.org",
  spaceId: "space",
};

describe("query", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
  });

  const graphqlQuery = `
query Page($url: String!) {
  PageCollection(url: $url) {
    items {
      name
    }
  }
}
  `.trim();
  const ast = gql`
    ${graphqlQuery}
  `;

  it("queries the Contentful GraphQL endpoint with supplied query and variables", async () => {
    const variables = { url: "/" };

    await query(ast, variables, config);

    expect(fetchMock).toHaveBeenCalledWith(
      `${config.graphqlUrl}/content/v1/spaces/${config.spaceId}/environments/${config.environmentId}?_query=Page&url=%2F`,
      {
        body: JSON.stringify({
          query: graphqlQuery,
          variables,
        }),
        headers: {
          authorization: `Bearer ${config.accessToken.delivery}`,
          "content-type": "application/json",
        },
        method: "post",
      },
    );
  });

  describe("when there are more complex objects in the contentful query variables", () => {
    it("stringifies the nested object variables with repeating identifiers", async () => {
      const categoriesFilter = [
        { categories: { identifier: "3d" } },
        { categories: { identifier: "reuse" } },
        { categories: { identifier: "tourism" } },
      ];
      const variables = { url: "/", categoriesFilter };

      await query(ast, variables, config);

      expect(fetchMock).toHaveBeenCalledWith(
        `${config.graphqlUrl}/content/v1/spaces/${config.spaceId}/environments/${config.environmentId}?_query=Page&url=%2F&categoriesFilter%5Bcategories%5D%5Bidentifier%5D=3d&categoriesFilter%5Bcategories%5D%5Bidentifier%5D=reuse&categoriesFilter%5Bcategories%5D%5Bidentifier%5D=tourism`,
        {
          body: JSON.stringify({
            query: graphqlQuery,
            variables,
          }),
          headers: {
            authorization: `Bearer ${config.accessToken.delivery}`,
            "content-type": "application/json",
          },
          method: "post",
        },
      );
    });
  });
});

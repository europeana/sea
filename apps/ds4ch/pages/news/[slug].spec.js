import { describe, it, expect, vi, afterEach } from "vitest";
import { mockNuxtImport, mountSuspended } from "@nuxt/test-utils/runtime";
import NewsSlugPage from "./[slug].vue";

mockNuxtImport("useI18n", () => {
  return () => {
    return {
      locale: "en",
      localeProperties: { value: { language: "en-GB" } },
    };
  };
});

const { useRouteMock } = vi.hoisted(() => ({
  useRouteMock: vi.fn(() => {
    return {
      path: "/en/news/slug",
      fullPath: "/en/news/slug",
      params: { slug: "slug" },
      query: {},
    };
  }),
}));
mockNuxtImport("useRoute", () => useRouteMock);
mockNuxtImport("useAsyncPageData", () => async (cacheId, callback) => {
  const result = await callback();
  return { page: ref(result.page) };
});

const title = "DS4CH news post";
const contentfulResponse = {
  data: {
    blogPostingCollection: {
      items: [
        {
          associatedMediaCollection: {
            items: [
              {
                title: "Data Space Annual Report, 2025",
                url: "https://www.example.org/Data_Space_Annual_Report.2025.pdf",
              },
            ],
          },
          name: title,
          datePublished: "2025-01-01T00:00:00Z",
          dateModified: "2025-01-02T00:00:00Z",
          authorCollection: {
            items: [
              {
                name: "John Doe",
              },
            ],
          },
        },
      ],
    },
  },
};

const mockQuery = vi.fn(() => contentfulResponse);
const factory = async () =>
  await mountSuspended(NewsSlugPage, {
    global: {
      provide: {
        $contentful: {
          query: mockQuery,
        },
      },
    },
  });

// TODO: add more tests
describe("NewsSlugPage", () => {
  afterEach(() => {
    useRouteMock.mockReset();
    vi.clearAllMocks();
  });
  it("renders an h1 element with the page name from Contentful", async () => {
    const wrapper = await factory();

    const h1 = wrapper.find("h1");

    expect(h1.text()).toBe(title);
  });

  it("displays a published date", async () => {
    const wrapper = await factory();

    const publishedDate = wrapper.find('[data-qa="date published"]');

    expect(publishedDate.isVisible()).toBe(true);
  });

  it("displays a modified date", async () => {
    const wrapper = await factory();

    const modifiedDate = wrapper.find('[data-qa="date modified"]');

    expect(modifiedDate.isVisible()).toBe(true);
  });

  it("displays authors", async () => {
    const wrapper = await factory();

    const author = wrapper.find(".author");

    expect(author.text()).toBe("John Doe");
  });

  describe("associated media links", () => {
    it("truncates the title and appends the filename extension in parentheses", async () => {
      const wrapper = await factory();

      const associatedMediaLink = wrapper.find(
        '[data-qa="associated media"] a',
      );

      expect(associatedMediaLink.text()).toBe("Data Space Annual Re… (PDF)");
    });
  });
  describe("when NOT in preview mode", () => {
    it("requests from contentful with the preview arg set to false", async () => {
      useRouteMock.mockImplementation(() => ({
        path: "/en/news/slug",
        fullPath: "/en/news/slug",
        params: { slug: "slug" },
        query: {},
      }));
      await factory();

      expect(mockQuery).toHaveBeenCalledWith(
        expect.any(Object),
        expect.objectContaining({ preview: false }),
      );
    });
  });

  describe("when in preview mode", () => {
    it("requests from contentful with the preview arg set to true", async () => {
      useRouteMock.mockImplementation(() => ({
        path: "/en/news/slug",
        fullPath: "/en/news/slug?mode=preview",
        params: { slug: "slug" },
        query: {
          mode: "preview",
        },
      }));
      await factory();
      expect(mockQuery).toHaveBeenCalledWith(
        expect.any(Object),
        expect.objectContaining({ preview: true }),
      );
    });
  });
});

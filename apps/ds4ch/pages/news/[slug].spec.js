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
const createContentfulResponse = (itemOverrides = {}) => ({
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
          ...itemOverrides,
        },
      ],
    },
  },
});

const mockQuery = vi.fn(() => createContentfulResponse());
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

  describe("when a task force tag is present and a start or end date is present", () => {
    it("renders the task force in operation text", async () => {
      mockQuery.mockResolvedValueOnce(
        createContentfulResponse({
          categoriesCollection: { items: [{ identifier: "task-force" }] },
          startDate: "2025-01-01T00:00:00Z",
          endDate: "2025-12-31T00:00:00Z",
        }),
      );

      const wrapper = await factory();

      const taskForceText = wrapper.find(".task-force-date-range");

      expect(taskForceText.text()).toBe(
        "blogPost.taskForceInOperationJanuary 1, 2025 – December 31, 2025",
      );
    });

    describe("and end date is NOT present", () => {
      it("renders simply 'present' instead", async () => {
        mockQuery.mockResolvedValueOnce(
          createContentfulResponse({
            categoriesCollection: { items: [{ identifier: "task-force" }] },
            startDate: "2025-01-01T00:00:00Z",
          }),
        );

        const wrapper = await factory();

        const taskForceText = wrapper.find(".task-force-date-range");

        expect(taskForceText.text()).toBe(
          "blogPost.taskForceInOperationJanuary 1, 2025 – time.present",
        );
      });
    });
  });

  describe("when a published date is present", () => {
    it("displays a published date", async () => {
      mockQuery.mockResolvedValueOnce(
        createContentfulResponse({
          datePublished: "2025-01-01T00:00:00Z",
        }),
      );
      const wrapper = await factory();

      const publishedDate = wrapper.find('[data-qa="date published"]');

      expect(publishedDate.isVisible()).toBe(true);
    });
  });

  describe("when a modified date is present", () => {
    it("displays a modified date", async () => {
      mockQuery.mockResolvedValueOnce(
        createContentfulResponse({
          dateModified: "2025-01-01T00:00:00Z",
        }),
      );
      const wrapper = await factory();

      const modifiedDate = wrapper.find('[data-qa="date modified"]');

      expect(modifiedDate.isVisible()).toBe(true);
    });
  });

  describe("when authors are present", () => {
    it("displays authors", async () => {
      mockQuery.mockResolvedValueOnce(
        createContentfulResponse({
          authorCollection: {
            items: [
              {
                name: "John Doe",
              },
            ],
          },
        }),
      );
      const wrapper = await factory();

      const author = wrapper.find(".author");

      expect(author.text()).toBe("John Doe");
    });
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

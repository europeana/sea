import { describe, it, expect, vi, afterEach } from "vitest";
import { mockNuxtImport, mountSuspended } from "@nuxt/test-utils/runtime";
import PersonAutomatedSection from "./PersonAutomatedSection.vue";

const { useRouteMock } = vi.hoisted(() => ({
  useRouteMock: vi.fn(() => ({ query: {} })),
}));
mockNuxtImport("useRoute", () => useRouteMock);
mockNuxtImport("useI18n", () => {
  return () => {
    return {
      t: (key) => key,
      localeProperties: { value: { language: "en-GB" } },
    };
  };
});
mockNuxtImport("useAsyncData", () => async (cacheId, callback) => {
  const result = await callback();
  return { data: ref(result), error: ref(null) };
});

const contentfulResponse = {
  data: {
    zohoContactCollection: {
      items: [
        {
          name: "Jim Doe",
          roleMember: "group id",
        },
        {
          name: "Joan Doe",
        },
        {
          name: "John Doe",
          roleChair: "group id",
          roleMember: "group id",
        },
        {
          name: "Jan de Vries",
          roleViceChair: "group id",
        },
        {
          name: "Jane Doe",
          roleTreasurer: "group id",
        },
      ],
    },
  },
};

const mockQuery = vi.fn(() => contentfulResponse);

const testProps = {
  section: { headline: "This is a headline" },
};

const factory = async (props = testProps) =>
  await mountSuspended(PersonAutomatedSection, {
    props,
    global: {
      provide: {
        $contentful: {
          query: mockQuery,
        },
      },
    },
  });

describe("components/Person/PersonAutomatedSection", () => {
  afterEach(() => {
    // useRouteMock.mockReset();
    vi.clearAllMocks();
  });

  it("renders a person section", async () => {
    const wrapper = await factory();

    const personSection = wrapper.find(".person-section");

    expect(personSection.exists()).toBe(true);
  });

  it("fetches people by the group identifier", async () => {
    const identifier = "sectionID";
    await factory({ section: { identifier } });

    expect(mockQuery).toHaveBeenCalledWith(expect.any(Object), {
      groupIdentifier: identifier,
      locale: "en-GB",
      preview: false,
    });
  });

  it("sets one prioritised role and a label prop for each group member and sorts them by role", async () => {
    const identifier = "group id";
    const wrapper = await factory({ section: { identifier } });

    expect(wrapper.vm.people[0].role).toEqual("roleChair");
    expect(wrapper.vm.people[0].label).toEqual("person.roleChair");
    expect(wrapper.vm.people[1].role).toEqual("roleViceChair");
    expect(wrapper.vm.people[2].role).toEqual("roleTreasurer");
    expect(wrapper.vm.people[3].role).toEqual(undefined);
    expect(wrapper.vm.people[4].role).toEqual(undefined);
  });
});

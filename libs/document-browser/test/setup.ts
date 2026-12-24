import { vi } from "vitest";
import { fixtures } from "./fixtures.js";

vi.stubGlobal("fetch", async (url: string) => {
  if (
    typeof url === "string" &&
    url.startsWith("https://nonexistent.example.org/")
  ) {
    return {
      ok: false,
      status: 404,
      json: async () => [],
    };
  }
  return {
    ok: true,
    json: async () => fixtures.items,
  };
});

import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/search/route";

describe("search response privacy", () => {
  it("returns useful results without allowing shared or browser caching", async () => {
    const response = await GET(
      new Request("https://lunglearn.com/api/search?q=trachea"),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    const body = await response.json();
    expect(body.results).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ href: "/atlas/fma-7394" }),
      ]),
    );
  });
});

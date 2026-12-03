import { describe, expect, it } from "vitest";
import { safeNext, sameOrigin } from "@/lib/http";
import { readBody } from "@/server/request-body";
import { localHref, schemas } from "@/server/request-schemas";

const request = (
  body: string,
  headers: Record<string, string> = { "content-type": "application/json" },
) =>
  new Request("https://lunglearn.com/api/study", {
    method: "POST",
    headers,
    body,
  });

describe("request boundaries", () => {
  it.each([
    "//evil.test",
    "/\\evil.test",
    "https://evil.test",
    "/\n/evil.test",
  ])("rejects unsafe saved links: %s", (value) =>
    expect(localHref.safeParse(value).success).toBe(false),
  );
  it("accepts an internal resource with query parameters", () =>
    expect(localHref.parse("/academy?topic=airway")).toBe(
      "/academy?topic=airway",
    ));
  it("uses a default sign-in destination for repeated parameters or malformed paths", () => {
    expect(safeNext(["/account", "/academy"])).toBe("/learn");
    expect(safeNext("/academy\n")).toBe("/learn");
    expect(safeNext("/academy?topic=airway#courses")).toBe(
      "/academy?topic=airway#courses",
    );
  });
  it("rejects wrong primitive types instead of throwing in handlers", async () => {
    const result = await readBody(
      request(JSON.stringify({ action: "note", title: 123, body: "text" })),
      schemas.study,
    );
    expect(result.response?.status).toBe(400);
  });
  it("rejects invalid JSON and non-JSON media", async () => {
    expect((await readBody(request("{"), schemas.study)).response?.status).toBe(
      400,
    );
    expect(
      (
        await readBody(
          request("{}", { "content-type": "text/plain" }),
          schemas.study,
        )
      ).response?.status,
    ).toBe(415);
  });
  it("bounds streamed bodies without relying on content-length", async () => {
    expect(
      (
        await readBody(
          request(JSON.stringify({ body: "x".repeat(128001) })),
          schemas.study,
        )
      ).response?.status,
    ).toBe(413);
  });
  it("requires an actual boolean for consent and whole-number review grades", () => {
    expect(schemas.consent.safeParse({ consent: "false" }).success).toBe(false);
    expect(
      schemas.study.safeParse({ action: "review", cardId: "abc", grade: 2.5 })
        .success,
    ).toBe(false);
    expect(
      schemas.study.safeParse({
        action: "cards",
        cards: Array.from({ length: 41 }, () => ({ front: "A", back: "B" })),
      }).success,
    ).toBe(false);
  });
  it("rejects impossible and reversed enrollment dates", () => {
    for (const [start, end] of [
      ["2026-02-30", "2027-01-01"],
      ["2026-08-01", "2026-01-01"],
    ])
      expect(
        schemas.attestation.safeParse({
          institution: "School",
          email: "example@example.test",
          start,
          end,
        }).success,
      ).toBe(false);
  });
  it("compares full origins, not just host headers", () => {
    expect(
      sameOrigin(
        request("{}", {
          "content-type": "application/json",
          origin: "http://lunglearn.com",
        } as Record<string, string>),
      ),
    ).toBe(false);
    expect(
      sameOrigin(
        request("{}", {
          "content-type": "application/json",
          origin: "https://lunglearn.com",
        } as Record<string, string>),
      ),
    ).toBe(true);
  });
});

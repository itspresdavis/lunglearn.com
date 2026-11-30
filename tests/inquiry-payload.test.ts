import { describe, expect, it } from "vitest";
import { serializeInquiry } from "@/lib/inquiry-payload";
import { schemas } from "@/server/request-schemas";

describe("institutional inquiries", () => {
  function inquiry(seats: string) {
    const form = new FormData();
    form.set("organization", "Example College");
    form.set("email", "educator@example.edu");
    form.set("seats", seats);
    form.set("note", "Please contact us about group access.");
    return serializeInquiry(form);
  }

  it("converts form seat counts to an API-valid integer", () => {
    const body = inquiry("25");
    expect(body.seats).toBe(25);
    expect(schemas.educators.safeParse(body).success).toBe(true);
  });

  it("rejects fractional, missing, zero, and excessive seat counts", () => {
    for (const seats of ["2.5", "", "0", "5001"]) {
      expect(schemas.educators.safeParse(inquiry(seats)).success).toBe(false);
    }
  });

  it("does not accidentally convert an inquiry to a subscription", () => {
    expect(inquiry("10").action).toBe("inquiry");
  });
});

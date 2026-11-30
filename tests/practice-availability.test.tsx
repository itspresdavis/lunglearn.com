import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PracticeSaveFeedback } from "@/components/practice/exam-runner";

describe("practice save availability", () => {
  it("offers an explanation instead of a futile retry while accounts are unavailable", () => {
    const html = renderToStaticMarkup(
      <PracticeSaveFeedback
        accounts={false}
        save={{ state: "error", status: 503, message: "Unavailable" }}
        retry={() => {}}
      />,
    );
    expect(html).toContain('href="/resources#availability-title"');
    expect(html).toContain('role="status"');
    expect(html).not.toContain("<button");
    expect(html).not.toContain("Saving practice results");
  });
  it("preserves reauthentication and retry for a configured account service", () => {
    const html = renderToStaticMarkup(
      <PracticeSaveFeedback
        accounts
        save={{ state: "error", status: 401, message: "Sign in again" }}
        retry={() => {}}
      />,
    );
    expect(html).toContain('href="/sign-in"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain("Retry saving results");
  });
  it("keeps an acknowledged save truthful if availability later changes", () => {
    const html = renderToStaticMarkup(
      <PracticeSaveFeedback
        accounts={false}
        save={{ state: "saved" }}
        retry={() => {}}
      />,
    );
    expect(html).toContain("Practice results saved to your account");
    expect(html).not.toContain("saving is currently unavailable");
  });
  it("does not encourage resubmitting a conflicting attempt", () => {
    const html = renderToStaticMarkup(
      <PracticeSaveFeedback
        accounts
        save={{ state: "error", status: 409, message: "Conflict" }}
        retry={() => {}}
      />,
    );
    expect(html).not.toContain("<button");
    expect(html).toContain('role="alert"');
  });
});

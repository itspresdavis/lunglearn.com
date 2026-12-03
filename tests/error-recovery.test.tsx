import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import ErrorPage from "@/app/error";

describe("learner error recovery", () => {
  it("offers a library exit alongside retry without exposing error details", () => {
    const html = renderToStaticMarkup(
      <ErrorPage
        error={new Error("Internal failure details")}
        reset={vi.fn()}
      />,
    );

    expect(html).toContain("Try again");
    expect(html).toMatch(
      /<a[^>]*href="\/academy"[^>]*>Go to the course library/,
    );
    expect(html).not.toContain("Internal failure details");
  });
});

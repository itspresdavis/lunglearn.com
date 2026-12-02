import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Blocks } from "@/components/prose";
import nextConfig from "../next.config";

describe("video integration boundaries", () => {
  it("places a supplement after the selected lesson block without replacing the lesson", () => {
    const html = renderToStaticMarkup(
      <Blocks
        blocks={[
          { type: "p", text: "First original explanation." },
          { type: "p", text: "Second original explanation." },
        ]}
        afterBlock={(index) =>
          index === 0 ? <aside>Optional demonstration</aside> : null
        }
      />,
    );
    expect(html.indexOf("First original explanation.")).toBeLessThan(
      html.indexOf("Optional demonstration"),
    );
    expect(html.indexOf("Optional demonstration")).toBeLessThan(
      html.indexOf("Second original explanation."),
    );
  });

  it("permits only the privacy-enhanced YouTube domain as an outbound frame", async () => {
    const routes = await nextConfig.headers!();
    const csp = routes
      .flatMap((route) => route.headers)
      .find((header) => header.key === "Content-Security-Policy")?.value;
    expect(csp).toContain("frame-src https://www.youtube-nocookie.com;");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toContain("frame-src *");
  });
});

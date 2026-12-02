import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { AlveolarExchange } from "@/components/learning/alveolar-exchange";
import {
  alveolarExchange,
  exchangeChecks,
  exchangeSteps,
} from "@/content/alveolar-exchange";
import { lessonFeedback } from "@/lib/lesson-feedback";
import { isIndexable, publishBlockers } from "@/lib/editorial";
import type { EditorialRecord } from "@/lib/editorial";
import { publicationRecords } from "@/lib/publication-records";

describe("alveolar exchange study", () => {
  it("teaches the connected air, blood, exchange and return sequence", () => {
    expect(exchangeSteps.map((step) => step.id)).toEqual([
      "air",
      "blood",
      "exchange",
      "return",
    ]);
    expect(exchangeSteps[1].text).toContain("right ventricle");
    expect(exchangeSteps[2].text).toContain(
      "Oxygen moves from alveolar air into capillary blood",
    );
    expect(exchangeSteps[2].text).toContain(
      "carbon dioxide moves from blood into alveolar air",
    );
    expect(exchangeSteps[3].text).toContain(
      "pulmonary veins to the left atrium",
    );
  });

  it("provides specific feedback without revealing the answer before submission", () => {
    const check = exchangeChecks[0];
    expect(lessonFeedback(check, null)).toBeNull();
    expect(lessonFeedback(check, 0)?.correct).toBe(true);
    expect(lessonFeedback(check, 1)?.rationale).toContain("reverses");
    expect(lessonFeedback(check, 2)?.rationale).toContain(
      "trachea conducts air",
    );
  });

  it("keeps its content source-linked, inventoried and pending clinical review", () => {
    expect(alveolarExchange.editorial.reviewer).toBeNull();
    expect(isIndexable(alveolarExchange)).toBe(false);
    expect(publishBlockers(alveolarExchange).length).toBeGreaterThan(0);
    expect(
      alveolarExchange.references.map(
        (reference) => new URL(reference.url).hostname,
      ),
    ).toEqual(["www.nhlbi.nih.gov", "openstax.org"]);
    expect(publicationRecords()).toContainEqual({
      title: alveolarExchange.title,
      href: "/atlas#gas-exchange",
      item: alveolarExchange,
    });
  });

  it("renders an accessible text alternative and clearly labels the missing 3D anatomy", () => {
    const html = renderToStaticMarkup(<AlveolarExchange />);
    expect(html).toContain('id="gas-exchange"');
    expect(html).toContain('role="img"');
    expect(html).toContain("Oxygen moves from alveolar air into the blood");
    expect(html).toContain("not meshes in the current 3D model");
    expect(html).toContain("Clinical review pending");
    expect(html).toContain('href="#circulation"');
    expect(html).toContain("Check your understanding");
    expect(html).not.toContain(".glb");
  });

  it("does not render the activity after editorial withdrawal", () => {
    const editorial: EditorialRecord = alveolarExchange.editorial;
    const prior = editorial.status;
    try {
      editorial.status = "archived";
      expect(renderToStaticMarkup(<AlveolarExchange />)).toBe("");
    } finally {
      editorial.status = prior;
    }
  });
});

import type { PatientGuide } from "@/content/patient-guides";
import { patientGuideKeywords } from "@/lib/patient-guide-keywords";

export type GuideEntry = Pick<
  PatientGuide,
  "category" | "slug" | "title" | "summary"
> & { plainTopic?: string };

function words(value: string) {
  return (
    value
      .normalize("NFKC")
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu) ?? []
  );
}

export function searchPatientGuides(guides: GuideEntry[], query: string) {
  const terms = words(query);
  if (!terms.length) return { matching: guides, isSearching: false };

  const matching = guides.filter(({ slug, title, plainTopic, summary }) => {
    const index = words(
      `${title} ${plainTopic ?? ""} ${slug} ${summary} ${patientGuideKeywords[slug] ?? ""}`,
    );
    return terms.every((term) =>
      index.some((word) =>
        term.length < 3 ? word === term : word.startsWith(term),
      ),
    );
  });
  return { matching, isSearching: true };
}

import type { PatientGuide } from "@/content/patient-guides";

export type GuideEntry = Pick<
  PatientGuide,
  "category" | "slug" | "title" | "summary"
> & { plainTopic?: string };

const guideAliases: Partial<Record<string, string>> = {
  "breathing-tests": "pft pfts pulmonary function testing",
  "home-oxygen": "o2 tank cylinder",
  "pulmonary-embolism": "pe",
  "pulmonary-rehabilitation": "lung rehab",
  "sleep-apnea": "cpap",
};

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
      `${title} ${plainTopic ?? ""} ${slug} ${summary} ${guideAliases[slug] ?? ""}`,
    );
    return terms.every((term) =>
      index.some((word) =>
        term.length < 3 ? word === term : word.startsWith(term),
      ),
    );
  });
  return { matching, isSearching: true };
}

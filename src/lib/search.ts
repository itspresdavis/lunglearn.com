export type SearchDocument = {
  id: string;
  type: string;
  title: string;
  href: string;
  text: string;
  access: "free" | "premium";
};

export type SearchHit = SearchDocument & { score: number; excerpt: string };

function excerpt(text: string, terms: string[]): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const lower = clean.toLowerCase();
  let at = -1;
  for (const term of terms) {
    const found = lower.indexOf(term);
    if (found >= 0 && (at < 0 || found < at)) at = found;
  }
  if (at < 0) {
    if (clean.length <= 160) return clean;
    const boundary = clean.lastIndexOf(" ", 160);
    return `${clean.slice(0, boundary > 0 ? boundary : 160)}…`;
  }
  const start = Math.max(0, at - 70);
  const end = Math.min(clean.length, at + 110);
  const slice = clean.slice(start, end).trim();
  return `${start > 0 ? "…" : ""}${slice}${end < clean.length ? "…" : ""}`;
}

// Query aliases help learners use familiar names without broadening unrelated words.
const aliases: Record<string, readonly string[]> = {
  abg: ["arterial blood gas", "blood gas"],
  pft: ["pulmonary function", "spirometry"],
  co2: ["carbon dioxide"],
  o2: ["oxygen"],
  mainstem: ["main bronchus", "main bronchi"],
};

function normalize(text: string) {
  return text
    .toLowerCase()
    .replaceAll("₂", "2")
    .replace(/[^a-z0-9+]+/g, " ")
    .trim();
}

export function searchDocuments(
  documents: SearchDocument[],
  query: string,
  limit = 24,
): SearchHit[] {
  const normalized = normalize(query);
  const terms = [
    ...new Set(normalized.split(" ").filter((term) => term.length > 1)),
  ];
  if (terms.length === 0) return [];
  const groups = terms.map((term) => [term, ...(aliases[term] ?? [])]);
  const hits: SearchHit[] = [];
  for (const document of documents) {
    const title = normalize(document.title);
    const haystack = `${title} ${normalize(document.text)}`;
    let score = title === normalized ? 20 : title.includes(normalized) ? 10 : 0;
    let matched = 0;
    for (const alternatives of groups) {
      if (alternatives.some((term) => title.includes(term))) {
        score += 5;
        matched += 1;
      } else if (alternatives.some((term) => haystack.includes(term))) {
        score += 1;
        matched += 1;
      }
    }
    if (matched === groups.length)
      hits.push({
        ...document,
        score,
        excerpt: excerpt(document.text, groups.flat()),
      });
  }
  hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  return hits.slice(0, limit);
}

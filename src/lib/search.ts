import { parseInline } from "@/lib/rich-text";

export type SearchDocument = {
  id: string;
  type: string;
  title: string;
  href: string;
  text: string;
  access: "free" | "premium";
  keywords?: readonly string[];
};

export type SearchHit = SearchDocument & { score: number; excerpt: string };

function excerpt(text: string, terms: string[]): string {
  // Search excerpts are plain text. Use the same supported link syntax as the
  // lesson renderer, but keep only its visible label, never the destination.
  const clean = parseInline(text)
    .map((part) => part.text)
    .join("")
    .replace(/\s+/g, " ")
    .trim();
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
  const windowStart = Math.max(0, at - 70);
  const windowEnd = Math.min(clean.length, at + 110);
  const firstSpace = clean.indexOf(" ", windowStart);
  const lastSpace = clean.lastIndexOf(" ", windowEnd);
  const start =
    windowStart > 0 && firstSpace > 0 && firstSpace < at
      ? firstSpace + 1
      : windowStart;
  const end =
    windowEnd < clean.length && lastSpace > at ? lastSpace : windowEnd;
  const slice = clean.slice(start, end).trim();
  return `${start > 0 ? "…" : ""}${slice}${end < clean.length ? "…" : ""}`;
}

// Curated equivalent terms only. No inference about a visitor's health.
const aliases: Record<string, readonly string[]> = {
  abg: [
    "abgs",
    "arterial blood gases",
    "arterial blood gas",
    "blood gasses",
    "blood gases",
    "blood gas",
  ],
  pft: [
    "pfts",
    "pulmonary function tests",
    "pulmonary function test",
    "pulmonary function",
    "spirometry",
  ],
  co2: ["carbon dioxide"],
  o2: ["oxygen"],
  paco2: ["arterial carbon dioxide", "paco2"],
  hco3: ["bicarbonate"],
  copd: ["chronic obstructive pulmonary disease"],
  peep: ["positive end expiratory pressure"],
  ventilator: ["ventilators"],
  mainstem: ["mainstem bronchus", "main bronchus", "main bronchi"],
  modes: ["ventilator modes", "ventilation modes", "modes of ventilation"],
};

const aliasesByLength = Object.entries(aliases)
  .flatMap(([key, terms]) => terms.map((term) => ({ key, term })))
  .sort((a, b) => b.term.length - a.term.length);

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (digit) => String("₀₁₂₃₄₅₆₇₈₉".indexOf(digit)))
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
function contains(text: string, term: string) {
  return ` ${text} `.includes(` ${term} `);
}
function queryTerms(normalized: string) {
  let canonical = ` ${normalized} `;
  for (const { key, term } of aliasesByLength)
    canonical = canonical.replaceAll(` ${term} `, ` ${key} `);
  return [
    ...new Set(
      canonical
        .trim()
        .split(/\s+/)
        .filter((term) => term.length > 1),
    ),
  ];
}

export function searchDocuments(
  documents: SearchDocument[],
  query: string,
  limit = 24,
): SearchHit[] {
  const normalized = normalize(query).replace(
    /^(?:what (?:is|are) (?:a |an |the )?|define )/,
    "",
  );
  const terms = queryTerms(normalized);
  if (terms.length === 0) return [];
  const groups = terms.map((term) => [term, ...(aliases[term] ?? [])]);
  const hits: SearchHit[] = [];
  for (const document of documents) {
    const title = normalize(document.title);
    const body = normalize(document.text);
    const keywords = normalize((document.keywords ?? []).join(" "));
    let score =
      title === normalized
        ? 100
        : title.startsWith(`${normalized} `)
          ? 55
          : contains(title, normalized)
            ? 50
            : 0;
    let matched = 0;
    for (const alternatives of groups) {
      if (alternatives.some((term) => contains(title, term))) {
        score += 20;
        matched += 1;
      } else if (alternatives.some((term) => contains(keywords, term))) {
        score += 10;
        matched += 1;
      } else if (alternatives.some((term) => contains(body, term))) {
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

import type { Question } from "@/content/questions";

/** Structural checks help editors find incomplete items; they do not establish clinical accuracy. */
export function questionQualityIssues(items: readonly Question[]): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  const stems = new Set<string>();
  const normalize = (value: string) =>
    value.trim().replace(/\s+/g, " ").toLocaleLowerCase("en-US");

  for (const item of items) {
    const label = item.id || "(missing id)";
    if (!item.id.trim() || ids.has(item.id))
      issues.push(`${label}: missing or duplicate id`);
    ids.add(item.id);
    const stem = normalize(item.stem);
    if (!stem || stems.has(stem))
      issues.push(`${label}: missing or duplicate stem`);
    stems.add(stem);
    if (!item.topic.trim()) issues.push(`${label}: missing topic`);
    if (!Number.isInteger(item.editorial.version) || item.editorial.version < 1)
      issues.push(`${label}: invalid content version`);
    const choices = item.choices.map(normalize);
    if (
      choices.length < 2 ||
      choices.some((choice) => !choice) ||
      new Set(choices).size !== choices.length
    )
      issues.push(`${label}: choices must be distinct and nonempty`);
    if (
      !Number.isInteger(item.answer) ||
      item.answer < 0 ||
      item.answer >= choices.length
    )
      issues.push(`${label}: invalid answer index`);
    if (!item.explanation.trim())
      issues.push(`${label}: missing correct-answer explanation`);
    // Existing items omit the correct choice; full choice-aligned feedback is also supported.
    if (
      ![choices.length - 1, choices.length].includes(item.whyWrong.length) ||
      item.whyWrong.some((reason) => !reason.trim())
    )
      issues.push(`${label}: incomplete choice rationales`);
    if (
      !item.references.length ||
      item.references.some((reference) => {
        if (!reference.title.trim() || !reference.source.trim()) return true;
        try {
          return new URL(reference.url).protocol !== "https:";
        } catch {
          return true;
        }
      })
    )
      issues.push(`${label}: missing or invalid HTTPS reference`);
  }
  return issues;
}

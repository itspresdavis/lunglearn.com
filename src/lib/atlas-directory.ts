export type AtlasRecordSummary = {
  id: string;
  name: string;
  synonyms: string[];
  mesh: string | null;
  respiratory: boolean;
  cardiovascular?: boolean;
  description?: string | null;
};

export const atlasDirectoryGroups = [
  { value: "all", label: "All structures" },
  { value: "respiratory", label: "Respiratory anatomy" },
  { value: "cardiovascular", label: "Heart and vessels" },
  { value: "text", label: "Text & diagrams only" },
] as const;

type DirectoryGroup = (typeof atlasDirectoryGroups)[number]["value"];
type DirectorySelection = { query: string; group: DirectoryGroup };
export const directoryQueryLimit = 80;
const firstLook = ["fma-7394", "fma-68418", "fma-7396", "fma-13295"];

export function atlasDirectorySelection(
  search: Pick<URLSearchParams, "get">,
): DirectorySelection {
  const value = search.get("atlasGroup");
  const group = atlasDirectoryGroups.find(({ value: id }) => id === value);
  return {
    query: (search.get("atlasQuery") ?? "").slice(0, directoryQueryLimit),
    group: group?.value ?? "all",
  };
}

export function withAtlasDirectorySelection(
  search: string,
  { query, group }: DirectorySelection,
) {
  const params = new URLSearchParams(search);
  params.delete("atlasQuery");
  params.delete("atlasGroup");
  const text = query.trim().slice(0, directoryQueryLimit);
  if (text) params.set("atlasQuery", text);
  if (group !== "all") params.set("atlasGroup", group);
  return params;
}

function normalizeName(text: string) {
  return text
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function belongsToGroup(record: AtlasRecordSummary, group: DirectoryGroup) {
  switch (group) {
    case "respiratory":
      return record.respiratory;
    case "cardiovascular":
      return Boolean(record.cardiovascular);
    case "text":
      return record.mesh === null;
    default:
      return true;
  }
}

export function findAtlasRecords(
  records: AtlasRecordSummary[],
  selection: DirectorySelection,
) {
  const query = normalizeName(selection.query);
  const terms = query.split(" ");
  const matches = [];
  for (const record of records) {
    if (!belongsToGroup(record, selection.group)) continue;
    if (!query) {
      const index = firstLook.indexOf(record.id);
      const rank = index < 0 ? firstLook.length : index;
      matches.push({ record, rank, matchedName: undefined });
      continue;
    }
    const names = [
      record.name,
      ...record.synonyms,
      record.id,
      ...(record.mesh ? [record.mesh] : []),
    ].map((name, index) => {
      const label = normalizeName(name);
      const rank =
        label === query
          ? 0
          : label.startsWith(query)
            ? 2
            : terms.every((term) => label.includes(term))
              ? 4
              : Infinity;
      return { name, label, rank: rank + Number(index > 0) };
    });
    const best = names.reduce((first, next) =>
      next.rank < first.rank ? next : first,
    );
    if (Number.isFinite(best.rank)) {
      matches.push({
        record,
        rank: best.rank,
        matchedName: record.synonyms.includes(best.name)
          ? best.name
          : undefined,
      });
    } else {
      const allNames = names.map(({ label }) => label).join(" ");
      if (terms.every((term) => allNames.includes(term)))
        matches.push({ record, rank: 6, matchedName: undefined });
    }
  }
  return matches.sort((a, b) => a.rank - b.rank);
}

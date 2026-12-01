/** A URL-addressable slice of the deterministic search ranking. */
export function paginateSearch<T>(matches: T[], value: unknown) {
  const size = 24;
  const requested =
    typeof value === "string" && /^[1-9]\d{0,5}$/.test(value)
      ? Number(value)
      : 1;
  const pages = Math.max(1, Math.ceil(matches.length / size));
  const page = Math.min(requested, pages);
  const offset = (page - 1) * size;
  return {
    page,
    pages,
    start: matches.length ? offset + 1 : 0,
    end: Math.min(offset + size, matches.length),
    items: matches.slice(offset, offset + size),
  };
}

export function searchHref(query: string, type = "", page = 1) {
  return `/search?${new URLSearchParams({
    q: query,
    ...(type ? { type } : {}),
    ...(page > 1 ? { page: String(page) } : {}),
  })}`;
}

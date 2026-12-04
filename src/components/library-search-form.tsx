import { Icon } from "@/components/ui/icon";

export function LibrarySearchForm({ query = "" }: { query?: string }) {
  return (
    <form
      className="finder"
      action="/search"
      role="search"
      aria-label="Library search"
    >
      <label className="sr-only" htmlFor="library-query">
        Search topic
      </label>
      <input
        key={query}
        id="library-query"
        type="search"
        name="q"
        maxLength={160}
        defaultValue={query}
        placeholder="e.g. asthma or ABG"
      />
      <button className="btn" type="submit">
        <Icon name="search" size={17} /> Search
      </button>
    </form>
  );
}

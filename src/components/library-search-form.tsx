import { Icon } from "@/components/ui/icon";

export function LibrarySearchForm({
  query = "",
  id = "library-query",
  ariaLabel = "Search topic",
  placeholder = "e.g. asthma or ABG",
}: {
  query?: string;
  id?: string;
  ariaLabel?: string;
  placeholder?: string;
}) {
  return (
    <form
      className="finder"
      action="/search"
      role="search"
      aria-label="Library search"
    >
      <label className="sr-only" htmlFor={id}>
        {ariaLabel}
      </label>
      <input
        key={query}
        id={id}
        type="search"
        name="q"
        maxLength={160}
        defaultValue={query}
        placeholder={placeholder}
      />
      <button className="btn" type="submit">
        <Icon name="search" size={17} /> Search
      </button>
    </form>
  );
}

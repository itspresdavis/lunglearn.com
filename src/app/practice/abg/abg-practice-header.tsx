import Link from "next/link";
import styles from "./abg-practice.module.css";

const modes = [
  { id: "quick", href: "/practice/abg/quick", label: "Quick practice" },
  { id: "lab", href: "/practice/abg", label: "Reasoning lab" },
] as const;

export function AbgPracticeHeader({
  active,
}: {
  active: (typeof modes)[number]["id"];
}) {
  return (
    <header className={styles.header}>
      <h1>ABG practice</h1>
      <nav aria-label="ABG practice modes" className={styles.navigation}>
        {modes.map(({ id, href, label }) => (
          <Link
            key={id}
            href={href}
            aria-current={id === active ? "page" : undefined}
            prefetch={false}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

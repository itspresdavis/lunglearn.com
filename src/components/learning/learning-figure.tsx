import type { ReactNode } from "react";
import styles from "./learning-figure.module.css";

/** A labeled teaching surface with an adjacent explanation and source note. */
export function LearningFigure({
  id,
  title,
  objective,
  children,
  caption,
}: {
  id: string;
  title: string;
  objective: string;
  children: ReactNode;
  caption: ReactNode;
}) {
  return (
    <figure
      id={id}
      className={styles.figure}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-objective`}
    >
      <header className={styles.header}>
        <h2 id={`${id}-title`}>{title}</h2>
        <p id={`${id}-objective`}>{objective}</p>
      </header>
      {children}
      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalculatorForm } from "@/components/calculators/calculator-form";
import { EditorialNote, References } from "@/components/prose";
import { getLesson } from "@/content/curriculum";
import { calculators, getCalculator } from "@/content/tools";
import { calculatorLessons } from "@/lib/study-links";
import { isIndexable } from "@/lib/editorial";
import { calculate, formatCalculatorValue } from "@/lib/calculator-session";
import styles from "./calculator.module.css";

type Params = { slug: string };

export function generateStaticParams() {
  return calculators.map((calculator) => ({ slug: calculator.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const calculator = getCalculator(slug);
  if (!calculator) return {};
  return {
    title: calculator.title,
    description: calculator.whenToUse,
    robots: isIndexable(calculator)
      ? undefined
      : { index: false, follow: true },
  };
}

export default async function CalculatorPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const calculator = getCalculator(slug);
  if (!calculator) notFound();
  const lessonLink = calculatorLessons[calculator.slug];
  const lesson = lessonLink
    ? getLesson(lessonLink.course, lessonLink.slug)
    : undefined;
  const example = calculate(calculator, calculator.example.values);
  return (
    <article className={`section wrap-wide ${styles.page}`}>
      <header className={styles.heading}>
        <h1>{calculator.title}</h1>
        <p>{calculator.whenToUse}</p>
      </header>
      <div className={styles.workbench}>
        <CalculatorForm spec={calculator} />
        <section
          className={styles.example}
          aria-labelledby="calculator-example"
        >
          <h2 id="calculator-example">Worked example</h2>
          <p>{calculator.example.takeaway}</p>
          {example.ok && (
            <>
              <ol>
                {example.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              {slug !== "acid-base" && (
                <p className={styles.exampleValue}>
                  {formatCalculatorValue(example)}
                </p>
              )}
            </>
          )}
          <div className={styles.formula}>
            <h3>Formula</h3>
            <p>{calculator.formula}</p>
          </div>
        </section>
      </div>
      <div className={styles.reading}>
        <section aria-labelledby="calculator-limits">
          <h2 id="calculator-limits">What to check</h2>
          <ul>
            {calculator.limitations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <EditorialNote editorial={calculator.editorial} />
        <References references={calculator.references} />
        {(lesson || slug === "acid-base" || slug === "winters-formula") && (
          <nav className={styles.next} aria-label="Related learning">
            {lesson && (
              <Link href={`/academy/${lesson.course}/${lesson.slug}`}>
                Lesson on {lesson.title}
              </Link>
            )}
            {(slug === "acid-base" || slug === "winters-formula") && (
              <Link href="/practice/abg">
                Practice with fictional ABG samples
              </Link>
            )}
          </nav>
        )}
      </div>
    </article>
  );
}

export const revalidate = 3600;

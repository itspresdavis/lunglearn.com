import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalculatorForm } from "@/components/calculators/calculator-form";
import { EditorialNote, References } from "@/components/prose";
import { getLesson } from "@/content/curriculum";
import { calculators, getCalculator } from "@/content/tools";
import { abgLab } from "@/content/abg-lab";
import { bloodGasSimulation } from "@/content/simulator/blood-gas";
import { ventilatorWorkstation } from "@/content/simulator/workstation";
import { calculatorLessons } from "@/lib/study-links";
import { isIndexable, isPubliclyReadableItem } from "@/lib/editorial";

type Params = { slug: string };

export function generateStaticParams() {
  return calculators
    .filter(isPubliclyReadableItem)
    .map((calculator) => ({ slug: calculator.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const calculator = getCalculator(slug);
  if (!isPubliclyReadableItem(calculator)) return {};
  return {
    title: calculator.title,
    description: calculator.formula,
    alternates: { canonical: `/calculators/${calculator.slug}` },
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
  if (!isPubliclyReadableItem(calculator)) notFound();
  const lessonLink = calculatorLessons[calculator.slug];
  const lesson = lessonLink
    ? getLesson(lessonLink.course, lessonLink.slug)
    : undefined;
  return (
    <article className="section wrap reading">
      <p className="kicker">Educational calculator</p>
      <h1>{calculator.title}</h1>
      {isPubliclyReadableItem(lesson) ? (
        <p className="meta">
          <Link href={`/academy/${lesson.course}/${lesson.slug}`}>
            Taught in {lesson.title}
          </Link>
        </p>
      ) : null}
      <EditorialNote item={calculator} />
      <h2>Formula</h2>
      <p>{calculator.formula}</p>
      <p>Result unit: {calculator.unit}.</p>
      <h2>Worked example</h2>
      <p>{calculator.example}</p>
      <h2>Limitations</h2>
      <ul>
        {calculator.limitations.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <CalculatorForm key={calculator.slug} spec={calculator} />
      {(slug === "acid-base" || slug === "winters-formula") &&
      isPubliclyReadableItem(abgLab) ? (
        <p>
          <Link href="/practice/abg">
            Practice the reasoning with fictional ABG samples →
          </Link>
        </p>
      ) : null}
      {(slug === "acid-base" || slug === "winters-formula") &&
        isPubliclyReadableItem(bloodGasSimulation) && (
          <p>
            <Link href={bloodGasSimulation.href}>
              Compare fictional blood gases over simulated time
            </Link>
          </p>
        )}
      {[
        "static-compliance",
        "airway-resistance",
        "minute-ventilation",
      ].includes(slug) &&
        isPubliclyReadableItem(ventilatorWorkstation) && (
          <p>
            <Link href={ventilatorWorkstation.href}>
              Find the measurement in a simulated breath
            </Link>
          </p>
        )}
      <References references={calculator.references} />
    </article>
  );
}

export const revalidate = 3600;

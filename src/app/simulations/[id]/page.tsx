import { isIndexable, isPubliclyReadableItem } from "@/lib/editorial";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SimulationRunner } from "@/components/practice/simulation-runner";
import { EditorialNote, References } from "@/components/prose";
import { getSimulation, simulations } from "@/content/simulation-cases";

type Params = { id: string };

export function generateStaticParams() {
  return simulations
    .filter(isPubliclyReadableItem)
    .map((simulation) => ({ id: simulation.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id } = await params;
  const simulation = getSimulation(id);
  if (!isPubliclyReadableItem(simulation)) return {};
  return {
    title: simulation.title,
    alternates: { canonical: `/simulations/${simulation.id}` },
    robots: { index: isIndexable(simulation), follow: true },
  };
}

export default async function SimulationPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { id } = await params;
  const simulation = getSimulation(id);
  if (!isPubliclyReadableItem(simulation)) notFound();

  return (
    <article className="section wrap reading">
      <p className="kicker">Fictional case · {simulation.minutes} minutes</p>
      <h1>{simulation.title}</h1>
      <p className="lede">{simulation.description}</p>
      <EditorialNote item={simulation} />
      <h2>Case context</h2>
      <p>{simulation.setting}</p>
      <details className="simulation-history">
        <summary>Read the case assumptions and limitations</summary>
        <h2>Assumptions</h2>
        <ul>
          {simulation.assumptions.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <h2>Simplifications</h2>
        <ul>
          {simulation.simplifications.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </details>
      <SimulationRunner scenario={simulation} />
      <References references={simulation.references} />
    </article>
  );
}

// Re-evaluate review deadlines at most hourly when a published page is requested.
export const revalidate = 3600;

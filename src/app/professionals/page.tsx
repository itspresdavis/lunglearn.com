import type { Metadata } from "next";
import Link from "next/link";
import { referenceArticles, calculators } from "@/content/tools";
export const metadata: Metadata = {
  title: "Healthcare professionals",
  description:
    "Find free respiratory reference drafts, educational calculations, teaching sequences and official guideline sources.",
  alternates: { canonical: "/professionals" },
};
export default function ProfessionalsPage() {
  return (
    <section className="section wrap-wide editorial-page">
      <header className="editorial-heading">
        <h1>Respiratory care references and tools.</h1>
        <p>
          Find a concept, check a formula or prepare a teaching discussion. All
          references and learning tools are free.
        </p>
        <p>
          <Link href="/professionals/ce-finder">
            Find continuing education →
          </Link>
        </p>
      </header>
      <p className="path-review">
        Clinical review pending · Lung Learn’s drafts are educational overviews,
        not approved clinical protocols. Check original sources and local
        policy.
      </p>
      <form
        action="/search"
        className="home-search"
        role="search"
        aria-label="Find a clinical resource"
      >
        <label className="sr-only" htmlFor="professional-query">
          Find a concept, formula or medicine
        </label>
        <input
          id="professional-query"
          type="search"
          name="q"
          placeholder="Find a concept, formula or medicine"
          maxLength={160}
          required
        />
        <button className="btn" type="submit">
          Search
        </button>
      </form>
      <div className="reference-groups">
        <section>
          <h2>Concept references</h2>
          <p>Start with the subject you need.</p>
          <ul>
            {referenceArticles.map((item) => (
              <li key={item.slug}>
                <Link href={`/reference/${item.slug}`}>{item.title}</Link>
              </li>
            ))}
          </ul>
          <Link href="/pharmacology">Medication library →</Link>
        </section>
        <section>
          <h2>Work through a calculation</h2>
          <p>Formulas, units, example inputs and limitations.</p>
          <ul>
            {calculators
              .filter((item) =>
                [
                  "predicted-body-weight",
                  "minute-ventilation",
                  "oxygen-content",
                  "static-compliance",
                  "acid-base",
                ].includes(item.slug),
              )
              .map((item) => (
                <li key={item.slug}>
                  <Link href={`/calculators/${item.slug}`}>{item.title}</Link>
                </li>
              ))}
          </ul>
          <Link href="/calculators">All calculators →</Link>
        </section>
        <section>
          <h2>Resources for teaching</h2>
          <p>Use existing resources in a sequence, or open a tool directly.</p>
          <ul>
            <li>
              <Link href="/topics">Connected topic sequences</Link>
            </li>
            <li>
              <Link href="/simulations">Fictional case discussions</Link>
            </li>
            <li>
              <Link href="/atlas">Respiratory anatomy atlas</Link>
            </li>
            <li>
              <Link href="/patients">Patient education & printable guides</Link>
            </li>
            <li>
              <Link href="/educators">Classroom tools & availability</Link>
            </li>
          </ul>
        </section>
        <section>
          <h2>Go to the original source</h2>
          <p>
            External organizations publish their own resources. These links do
            not imply endorsement of Lung Learn.
          </p>
          <ul>
            <li>
              <a href="https://www.aarc.org/resource/clinical-practice-guidelines/">
                AARC clinical practice guidelines ↗
              </a>
            </li>
            <li>
              <a href="https://www.nhlbi.nih.gov/health/lungs">
                NHLBI: How the lungs work ↗
              </a>
            </li>
            <li>
              <a href="https://medlineplus.gov/lungdiseases.html">
                MedlinePlus: Lung diseases ↗
              </a>
            </li>
          </ul>
        </section>
      </div>
      <aside className="home-standards">
        <div>
          <h2>Continuing education</h2>
          <p>
            Lung Learn does not currently award accredited continuing education
            credit or certificates of professional competence.
          </p>
        </div>
        <div>
          <Link href="/professionals/ce-finder">
            Find continuing education courses
          </Link>
          <Link href="/editorial">Review & publication standards</Link>
          <Link href="/professionals/organizer">
            Continuing education organizer & availability
          </Link>
          <Link href="/resources">What is available</Link>
        </div>
      </aside>
    </section>
  );
}

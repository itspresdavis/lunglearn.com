import Link from "next/link";
import { audienceMetadata } from "@/lib/audience-metadata";
import { Icon } from "@/components/ui/icon";
import { referenceArticles, calculators } from "@/content/tools";
import { isPubliclyReadableItem } from "@/lib/editorial";
import "@/styles/professionals.css";

export const metadata = audienceMetadata(
  "/professionals",
  "Healthcare professionals",
  "Browse free respiratory care references and calculators, prepare teaching discussions and find continuing education providers.",
);

const calculatorSlugs = [
  "predicted-body-weight",
  "minute-ventilation",
  "oxygen-content",
  "static-compliance",
  "acid-base",
];

const teachingResources = [
  { href: "/simulator", title: "Respiratory simulator and waveform practice" },
  { href: "/topics", title: "Connected topic sequences" },
  { href: "/simulations", title: "Fictional case discussions" },
  { href: "/atlas", title: "Respiratory anatomy atlas" },
  { href: "/patients", title: "Patient education and printable guides" },
  { href: "/educators", title: "Classroom tools and availability" },
];

const originalSources = [
  {
    href: "https://www.aarc.org/resource/clinical-practice-guidelines/",
    title: "AARC clinical practice guidelines",
    description: "American Association for Respiratory Care",
  },
  {
    href: "https://www.nhlbi.nih.gov/health/lungs",
    title: "NHLBI: How the lungs work",
    description: "National Heart, Lung, and Blood Institute",
  },
  {
    href: "https://medlineplus.gov/lungdiseases.html",
    title: "MedlinePlus: Lung diseases",
    description: "National Library of Medicine",
  },
];

export default function ProfessionalsPage() {
  return (
    <div className="section wrap-wide audience-hub professional-hub">
      <header className="audience-hero">
        <div>
          <h1>Respiratory care references and tools.</h1>
          <p>
            Look up a concept, check a calculation, or prepare a teaching
            discussion. All Lung Learn references and learning tools are free.
          </p>
          <form
            action="/search"
            className="professional-search"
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
              placeholder="Concept, formula or medicine"
              maxLength={160}
              required
            />
            <button className="btn" type="submit">
              Search
            </button>
          </form>
        </div>
        <div className="audience-feature professional-feature">
          <h2>Find continuing education</h2>
          <p>
            Browse individual courses and provider catalogs for respiratory
            therapists without an account. The directory is free to use.
          </p>
          <Link className="btn" href="/professionals/ce-finder">
            Open CEU Finder <Icon name="arrow" size={17} />
          </Link>
        </div>
      </header>

      <nav className="audience-jump" aria-label="On this page">
        <a href="#references">References</a>
        <a href="#calculations">Calculators</a>
        <a href="#teaching">Teaching resources</a>
        <a href="#continuing-education">Continuing education</a>
      </nav>

      <aside
        className="professional-review"
        aria-label="Clinical review status"
      >
        <Icon name="info" size={17} />
        <p>
          <strong>Clinical review pending.</strong> These are educational
          drafts. Consult original sources and local clinical protocols for
          practice.
        </p>
      </aside>

      <div className="audience-grid professional-directory">
        <section
          id="references"
          className="audience-section"
          aria-labelledby="professional-references-title"
        >
          <h2 id="professional-references-title">Concept references</h2>
          <p>Short, source-linked overviews of respiratory care concepts.</p>
          <ul className="audience-list">
            {referenceArticles.filter(isPubliclyReadableItem).map((item) => (
              <li key={item.slug}>
                <Link href={`/reference/${item.slug}`}>
                  {item.title}
                  <Icon name="arrow" size={17} />
                </Link>
              </li>
            ))}
            <li>
              <Link href="/pharmacology">
                Medication library <Icon name="arrow" size={17} />
              </Link>
            </li>
          </ul>
        </section>

        <section
          id="calculations"
          className="audience-section"
          aria-labelledby="professional-calculations-title"
        >
          <h2 id="professional-calculations-title">
            Work through a calculation
          </h2>
          <p>See the formula, units, worked example and limitations.</p>
          <ul className="audience-list">
            {calculators
              .filter(isPubliclyReadableItem)
              .filter((item) => calculatorSlugs.includes(item.slug))
              .map((item) => (
                <li key={item.slug}>
                  <Link href={`/calculators/${item.slug}`}>
                    {item.title}
                    <Icon name="arrow" size={17} />
                  </Link>
                </li>
              ))}
            <li>
              <Link href="/calculators">
                All calculators <Icon name="arrow" size={17} />
              </Link>
            </li>
          </ul>
        </section>
      </div>

      <div className="audience-grid professional-directory professional-directory-tinted">
        <section
          id="teaching"
          className="audience-section"
          aria-labelledby="professional-teaching-title"
        >
          <h2 id="professional-teaching-title">Resources for teaching</h2>
          <p>
            Build a discussion around a topic, fictional case or printable
            guide.
          </p>
          <ul className="audience-list">
            {teachingResources.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>
                  {item.title}
                  <Icon name="arrow" size={17} />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section
          className="audience-section"
          aria-labelledby="professional-sources-title"
        >
          <h2 id="professional-sources-title">Go to the original source</h2>
          <p>External organizations publish these resources independently.</p>
          <ul className="audience-list professional-source-list">
            {originalSources.map((item) => (
              <li key={item.href}>
                <a href={item.href}>
                  <span>
                    <strong>{item.title}</strong>
                    <small>{item.description}</small>
                  </span>
                  <Icon
                    name="arrow"
                    size={17}
                    className="professional-external-icon"
                  />
                </a>
              </li>
            ))}
          </ul>
          <p className="professional-endorsement">
            These links do not imply endorsement of Lung Learn.
          </p>
        </section>
      </div>

      <section
        id="continuing-education"
        className="audience-section professional-continuing"
        aria-labelledby="professional-continuing-title"
      >
        <h2 id="professional-continuing-title">Continuing education</h2>
        <div className="audience-grid professional-ce-options">
          <div>
            <h3>Find a course or provider</h3>
            <p>
              Some listings have costs or eligibility conditions. Confirm
              approval, expiration and price with the provider, then check your
              license and credential requirements.
            </p>
            <Link href="/professionals/ce-finder">
              Browse the CEU Finder <Icon name="arrow" size={17} />
            </Link>
          </div>
          <div>
            <h3>Keep track of your credits</h3>
            <p>
              The organizer is for credits awarded by course providers. Account
              saving depends on availability.
            </p>
            <Link href="/professionals/organizer">
              CE record organizer and availability{" "}
              <Icon name="arrow" size={17} />
            </Link>
          </div>
        </div>
        <p className="professional-credit-note">
          Lung Learn does not award accredited continuing education credit or
          certificates of professional competence.
        </p>
      </section>

      <nav
        className="professional-standards"
        aria-label="Publication standards and availability"
      >
        <Link href="/editorial">Review and publication standards</Link>
        <Link href="/resources">What is available</Link>
      </nav>
    </div>
  );
}

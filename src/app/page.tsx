import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PathPreview } from "@/components/learning/path-preview";
import { topicPaths } from "@/content/topic-paths";
import { GuestLearningDesk } from "@/components/learning/guest-learning";
import { Icon, type IconName } from "@/components/ui/icon";
import { lessons } from "@/content/curriculum";
import { anatomyRecords } from "@/content/anatomy";
import { atlasHref } from "@/lib/atlas-location";

export const metadata: Metadata = {
  title: "Lung Learn | Free respiratory education",
  description:
    "Free respiratory education for students, professionals, patients, families and educators. Find lessons, lung health guides, anatomy, calculators and practice.",
  alternates: { canonical: "/" },
};

type HomeLink = {
  href: string;
  label: string;
  description: string;
  icon: IconName;
};

const audiences: HomeLink[] = [
  {
    href: "/students",
    label: "Students",
    description: "Build a foundation, follow a course, and practice for exams.",
    icon: "graduation",
  },
  {
    href: "/professionals",
    label: "Professionals",
    description:
      "Refresh a concept, work through a calculation, or find continuing education.",
    icon: "stethoscope",
  },
  {
    href: "/patients",
    label: "Patients & families",
    description:
      "Understand lung conditions, breathing tests, and equipment in plain language.",
    icon: "people",
  },
  {
    href: "/educators",
    label: "Educators",
    description:
      "Plan a lesson, lead a case discussion, or share practice with learners.",
    icon: "book",
  },
];

const tools: HomeLink[] = [
  {
    href: "/practice/abg",
    label: "Blood gas lab",
    description: "Interpret fictional arterial blood gas results.",
    icon: "flask",
  },
  {
    href: "/simulator",
    label: "Respiratory simulator",
    description:
      "Run a fictional ventilator and explore breathing and blood gases.",
    icon: "pulse",
  },
  {
    href: "/board-prep",
    label: "Practice questions",
    description: "Test your understanding by subject.",
    icon: "practice",
  },
  {
    href: "/calculators",
    label: "Calculators",
    description: "Work through respiratory care equations.",
    icon: "calculator",
  },
  {
    href: "/professionals/ce-finder",
    label: "CEU Finder",
    description: "Find continuing education from providers.",
    icon: "layers",
  },
];

function HomeLinkRail({ links }: { links: readonly HomeLink[] }) {
  return (
    <ul className="home-link-rail" role="list">
      {links.map(({ href, label, description, icon }) => (
        <li key={href}>
          <Link href={href}>
            <Icon className="home-rail-icon" name={icon} size={27} />
            <span className="home-rail-title">{label}</span>
            <span className="home-rail-description">{description}</span>
            <Icon className="home-rail-arrow" name="arrow" size={19} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function HomePage() {
  return (
    <div className="signature-home section wrap-wide">
      <section className="signature-hero" aria-labelledby="home-title">
        <div className="signature-copy">
          <h1 id="home-title">
            Understand <em>respiratory care.</em>
          </h1>
          <p className="signature-intro">
            Explore the lungs and respiratory care through lessons, practice,
            and plain-language guides.
          </p>
          <div className="signature-actions">
            <Link className="btn" href="#learning-paths">
              Choose a topic
              <Icon name="arrow" size={16} className="home-jump-icon" />
            </Link>
            <Link className="btn-quiet" href="/atlas">
              Open anatomy atlas <Icon name="arrow" size={16} />
            </Link>
          </div>
          <p className="signature-access">
            All learning resources are free. No account required.
          </p>
          <Link className="home-simulator-link" href="/simulator">
            <Icon name="pulse" size={19} /> Explore the respiratory simulator
          </Link>
        </div>
        <figure className="signature-plate">
          <div className="plate-anatomy">
            <Image
              src="/anatomy/thoracic-plate.webp"
              alt="Slightly angled front view of the rib cage and branching airways in the partial thoracic model."
              width={1000}
              height={750}
              priority
              sizes="(max-width: 600px) 100vw, (max-width: 760px) 550px, (max-width: 1280px) 46vw, 560px"
            />
          </div>
          <figcaption>
            <div className="plate-caption">
              <Link href="/atlas">
                Anatomy atlas <Icon name="arrow" size={16} />
              </Link>
              <span>Partial adult male model. Clinical review pending.</span>
            </div>
            <nav
              className="plate-structures"
              aria-label="Explore a structure in 3D"
            >
              <Link href={atlasHref({ structure: "fma-7394", view: "3d" })}>
                Trachea
              </Link>
              <Link href={atlasHref({ structure: "fma-68418", view: "3d" })}>
                Right main bronchus
              </Link>
              <Link href={atlasHref({ structure: "fma-13295", view: "3d" })}>
                Diaphragm
              </Link>
            </nav>
            <small>
              BodyParts3D © Database Center for Life Science ·{" "}
              <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html">
                CC BY 4.0
              </a>{" "}
              · Simplified subset
            </small>
          </figcaption>
        </figure>
      </section>
      <nav
        className="home-audiences home-slice"
        aria-labelledby="audiences-title"
      >
        <h2 id="audiences-title">Find your starting point</h2>
        <HomeLinkRail links={audiences} />
      </nav>
      <GuestLearningDesk
        compact
        lessons={lessons.map(({ course, slug, title }) => ({
          course,
          slug,
          title,
        }))}
        structures={anatomyRecords.map(({ id, name }) => ({ id, name }))}
      />
      <section
        className="signature-learning home-slice"
        id="learning-paths"
        tabIndex={-1}
        aria-labelledby="learning-title"
      >
        <header className="signature-section-heading">
          <h2 id="learning-title">Choose a subject to study</h2>
          <p>
            Follow a path in order or go straight to the lesson, tool, or
            practice you need.
          </p>
        </header>
        <PathPreview
          paths={topicPaths.map((path) => ({
            slug: path.slug,
            title: path.title,
            summary: path.summary,
            steps: path.steps.map((step) => ({
              title: step.title,
              stage: step.stage,
              purpose: step.purpose,
              href: step.href,
            })),
          }))}
        />
      </section>
      <nav className="home-tools home-slice" aria-labelledby="tools-title">
        <h2 id="tools-title">Labs and tools</h2>
        <HomeLinkRail links={tools} />
      </nav>
      <aside
        className="home-review home-slice"
        aria-labelledby="standards-title"
      >
        <div>
          <h2 id="standards-title">Sources and clinical review</h2>
          <p>
            Clinical resources include citations and show their review status.
            Drafts await qualified human review.
          </p>
        </div>
        <ul role="list">
          <li>
            <Link href="/editorial">
              Editorial standards <Icon name="arrow" size={16} />
            </Link>
          </li>
          <li>
            <Link href="/resources">
              Available features <Icon name="arrow" size={16} />
            </Link>
          </li>
          <li>
            <Link href="/pricing">
              Free access <Icon name="arrow" size={16} />
            </Link>
          </li>
        </ul>
      </aside>
    </div>
  );
}

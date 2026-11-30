import type { Metadata } from "next";
import Link from "next/link";
import { lessonsIn } from "@/content/curriculum";
import { Icon } from "@/components/ui/icon";
export const metadata: Metadata = {
  title: "Lung Learn — Free respiratory education",
  description:
    "Free respiratory education for patients, families, students and healthcare professionals. Find the resources that fit your needs.",
  alternates: { canonical: "/" },
};
const audiences = [
  {
    href: "/patients",
    number: "01",
    title: "Patients & families",
    description:
      "Understand lung conditions, medicines, breathing equipment, and the questions to bring to your care team.",
    label: "Explore patient education",
  },
  {
    href: "/students",
    number: "02",
    title: "Students",
    description:
      "Build your foundations with structured lessons, interactive anatomy, practice questions, and study tools.",
    label: "Start learning",
  },
  {
    href: "/professionals",
    number: "03",
    title: "Healthcare professionals",
    description:
      "Find clinical references, respiratory calculators, medication resources, and educational cases. Free access throughout.",
    label: "Open the professional library",
  },
];
export default function HomePage() {
  const firstLesson = lessonsIn("foundations")[0];
  return (
    <div className="section wrap-wide audience-home">
      <header className="audience-hero">
        <p className="kicker">Respiratory education, open to everyone</p>
        <h1>
          Understand the lungs.
          <br />
          Find your next step.
        </h1>
        <p className="lede">
          A shared learning library for the people living with lung conditions,
          learning respiratory care, and supporting others.
        </p>
        <p className="access-note">
          Essential education is free. No subscription needed.
        </p>
      </header>
      <div className="start-here-note">
        <div>
          <strong>Ready to learn?</strong>
          <p>Start a lesson now, or choose the path that fits you below.</p>
        </div>
        <div className="start-actions">
          <Link
            className="btn"
            href={`/academy/${firstLesson.course}/${firstLesson.slug}`}
          >
            Start lesson 1 →
          </Link>
          <Link href="/resources">Help me choose</Link>
        </div>
      </div>
      <nav className="audience-paths" aria-label="Choose your learning path">
        {audiences.map((item) => (
          <Link key={item.href} href={item.href}>
            <span className="path-number">{item.number}</span>
            <div>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
              <span className="path-action">
                {item.label} <Icon name="arrow" size={18} />
              </span>
            </div>
          </Link>
        ))}
      </nav>
      <section className="library-shelf" aria-labelledby="browse-title">
        <h2 id="browse-title">One library. Many ways to learn.</h2>
        <div>
          <Link href="/pharmacology">Medication library</Link>
          <Link href="/atlas">Interactive anatomy</Link>
          <Link href="/calculators">Respiratory calculators</Link>
          <Link href="/academy">Fundamental courses</Link>
          <Link href="/schools">Find a school</Link>
        </div>
      </section>
      <aside className="editorial-note">
        <Icon name="info" />
        <div>
          <strong>Know what you’re reading</strong>
          <p>
            Clinical drafts are labeled and await qualified human review.
            Sources and review status appear with each resource. Lung Learn is
            education, not personal medical advice.
          </p>
          <Link href="/editorial">Our editorial standards</Link>
        </div>
      </aside>
    </div>
  );
}

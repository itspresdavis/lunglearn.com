import Link from "next/link";
import { EducatorPanel } from "@/components/account/educator-panel";
import { InquiryForm } from "@/components/account/inquiry-form";
import { audienceMetadata } from "@/lib/audience-metadata";
import { currentSession } from "@/lib/session";
import { accountsAvailable } from "@/server/runtime-store";
import styles from "./educators.module.css";

export const dynamic = "force-dynamic";

const publicMetadata = audienceMetadata(
  "/educators",
  "Respiratory care teaching resources",
  "Plan a respiratory care class with free teaching outlines, fictional case discussions, and practice activities to share with learners.",
);

export async function generateMetadata() {
  if (accountsAvailable() && (await currentSession())) {
    return {
      ...publicMetadata,
      robots: { index: false, follow: false },
    };
  }
  return publicMetadata;
}

const teachingSteps = [
  {
    id: "plan-a-class",
    title: "Plan a class",
    description:
      "Choose learning objectives from an outline, or follow a topic sequence that connects a lesson with examples and practice.",
    links: [
      ["/educators/resources", "Printable teaching outlines"],
      ["/academy", "Courses and lessons"],
      ["/topics", "Topic sequences"],
    ],
  },
  {
    id: "lead-a-discussion",
    title: "Lead a discussion",
    description:
      "Start with a fictional case or work through a blood gas together. Ask learners which findings informed their reasoning and what they would need to know next.",
    links: [
      ["/simulations", "Fictional case discussions"],
      ["/practice/abg", "ABG laboratory"],
    ],
  },
  {
    id: "share-practice",
    title: "Share practice with learners",
    description:
      "Share the activity link with your class. Ask learners to bring one answer they changed and explain what changed their reasoning.",
    links: [
      ["/practice", "All practice activities"],
      ["/atlas?mode=practice", "Anatomy identification practice"],
      ["/practice/ventilation", "Ventilation laboratory"],
    ],
  },
] as const;

export default async function EducatorsPage() {
  const available = accountsAvailable();
  const session = available ? await currentSession() : null;

  return (
    <div className="section wrap-wide audience-hub">
      <header className="audience-hero">
        <div>
          <h1>Teach respiratory care.</h1>
          <p>
            Plan a lesson, discuss a fictional case, or share a practice
            activity with your class. No account or paid membership is needed to
            use these resources.
          </p>
        </div>
        <section className="audience-feature" aria-labelledby="outlines-title">
          <h2 id="outlines-title">Teaching outlines</h2>
          <p>
            Browse learning objectives by course and print them for class
            planning.
          </p>
          <Link className="btn" href="/educators/resources">
            Browse teaching outlines <span aria-hidden="true">→</span>
          </Link>
        </section>
      </header>
      <nav
        className="audience-jump"
        aria-label="Educator resources on this page"
      >
        {teachingSteps.map(({ id, title }) => (
          <a href={`#${id}`} key={id}>
            {title}
          </a>
        ))}
        <a href="#educator-account-title">Classroom tools</a>
      </nav>
      <div className="audience-grid">
        {teachingSteps.map(({ id, title, description, links }) => (
          <section className="audience-section" aria-labelledby={id} key={id}>
            <h2 className={styles.anchor} id={id} tabIndex={-1}>
              {title}
            </h2>
            <p>{description}</p>
            <ul className="audience-list" role="list">
              {links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href}>
                    {label} <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section
          className="audience-section"
          aria-labelledby="educator-account-title"
        >
          <h2
            className={styles.anchor}
            id="educator-account-title"
            tabIndex={-1}
          >
            Classrooms and program inquiries
          </h2>
          {!available ? (
            <p role="status">
              Classrooms and program inquiries are unavailable because the
              account service is not enabled here. You can share any of the
              public resources above.
            </p>
          ) : !session ? (
            <>
              <p>
                Sign in to manage private classrooms, assignments, or a program
                inquiry. No paid membership is required.
              </p>
              <Link className="btn-quiet" href="/sign-in?next=/educators">
                Sign in for classroom tools
              </Link>
            </>
          ) : (
            <p>
              <a href="#classroom-workspace">
                Go to classroom tools and program inquiries
              </a>
            </p>
          )}
        </section>
      </div>
      <aside
        className={styles.reviewNote}
        aria-label="Teaching scope and review"
      >
        <p>
          Clinical teaching material is awaiting qualified review. Use it as a
          supplement to your program’s curriculum and consult the original
          sources before teaching.
        </p>
        <Link href="/editorial">
          Editorial standards <span aria-hidden="true">→</span>
        </Link>
      </aside>
      {session && (
        <section
          className={styles.classroomWorkspace}
          id="classroom-workspace"
          aria-label="Private educator workspace"
        >
          <EducatorPanel />
          <InquiryForm />
        </section>
      )}
    </div>
  );
}

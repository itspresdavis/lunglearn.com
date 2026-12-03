import Link from "next/link";
import { courses, lessonsIn } from "@/content/curriculum";
import { TopicIndex } from "@/components/topic-index";
import { StudentCourseProgress } from "@/components/learning/student-course-progress";
import { Icon } from "@/components/ui/icon";
import { audienceMetadata } from "@/lib/audience-metadata";
import "@/styles/student-learning.css";

export const metadata = audienceMetadata(
  "/students",
  "Respiratory therapy students",
  "Free respiratory therapy lessons, anatomy and practice. Start with the foundations, study a topic or return to reading saved in this browser.",
);

const studyTools = [
  ["/atlas", "Anatomy atlas"],
  ["/practice", "Practice activities"],
  ["/simulator", "Respiratory simulator"],
  ["/practice/abg", "ABG interpretation lab"],
  ["/practice/ventilation", "Ventilation mechanics lab"],
  ["/calculators", "Respiratory calculators"],
] as const;

export default function StudentsPage() {
  const foundations = lessonsIn("foundations");
  const first = foundations[0];
  return (
    <div className="section wrap-wide audience-hub student-entry">
      <header className="audience-hero student-hero">
        <div>
          <h1>Study respiratory care</h1>
          <p>
            Build your understanding with free lessons, anatomy and practice.
            Start with the foundations or choose the subject you are studying.
          </p>
          <div className="actions">
            {first && (
              <Link
                className="btn"
                href={`/academy/${first.course}/${first.slug}`}
              >
                Start the first lesson <Icon name="arrow" size={18} />
              </Link>
            )}
            <Link className="btn-quiet" href="/academy">
              Browse courses and lessons
            </Link>
          </div>
        </div>
        <section
          className="audience-feature student-study-panel"
          aria-labelledby="student-study-title"
        >
          <h2 id="student-study-title">My learning</h2>
          <p>Return to the lessons and course progress saved on this device.</p>
          <StudentCourseProgress
            headingAs="h3"
            courses={courses.map((course) => ({
              slug: course.slug,
              title: course.title,
              lessons: lessonsIn(course.slug).map(({ slug, title }) => ({
                slug,
                title,
              })),
            }))}
          />
          <Link className="student-text-action" href="/learn">
            Open My learning <Icon name="arrow" size={17} />
          </Link>
        </section>
      </header>
      <nav className="audience-jump" aria-label="On this page">
        <a href="#starting-course">Starting course</a>
        <a href="#student-practice">Explore and practice</a>
        <a href="#student-topics">Study by subject</a>
      </nav>
      <div className="audience-grid student-start-grid">
        <section
          className="audience-section student-first-course"
          id="starting-course"
          aria-labelledby="student-first-course-title"
        >
          <h2 id="student-first-course-title">
            Foundations of respiratory care
          </h2>
          <p>Begin with these lessons in order or open the one you need.</p>
          <ol className="student-foundation-list" role="list">
            {foundations.map((lesson, index) => (
              <li key={lesson.slug}>
                <Link href={`/academy/${lesson.course}/${lesson.slug}`}>
                  <span className="student-lesson-order" aria-hidden="true">
                    {index + 1}
                  </span>
                  <strong>{lesson.title}</strong>
                  <Icon name="arrow" size={18} />
                </Link>
              </li>
            ))}
          </ol>
        </section>
        <section
          className="audience-section"
          id="student-practice"
          aria-labelledby="student-practice-title"
        >
          <h2 id="student-practice-title">Explore and practice</h2>
          <p>Review a structure, work through a case or try a calculation.</p>
          <ul className="audience-list">
            {studyTools.map(([href, label]) => (
              <li key={href}>
                <Link href={href}>
                  {label} <Icon name="arrow" size={18} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <section
        className="audience-section student-subjects"
        id="student-topics"
        aria-labelledby="student-topics-title"
      >
        <h2 id="student-topics-title">Study by subject</h2>
        <p>Find a lesson, related tools and practice in a suggested order.</p>
        <TopicIndex />
      </section>
      <aside className="student-reading-note">
        <p>
          <strong>Free access. Clinical review pending.</strong> No account is
          needed to read or practice. Clinical drafts show their sources and
          review status.
        </p>
        <nav aria-label="Learning availability and editorial information">
          <Link href="/editorial">Editorial standards</Link>
          <Link href="/resources#availability-title">
            About saved study work
          </Link>
        </nav>
      </aside>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { abgPracticeHref } from "@/lib/site-navigation";
import {
  questions,
  practiceForms,
  publicQuestions,
  publicPracticeForms,
} from "@/content/questions";
import { simulations } from "@/content/simulation-cases";

export const metadata: Metadata = {
  title: "Respiratory care practice",
  description:
    "Practice blood-gas interpretation, identify respiratory anatomy, answer original questions and work through fictional clinical cases. Free, with no account required.",
  alternates: { canonical: "/practice" },
  robots: { index: false, follow: true },
};

export default function PracticePage() {
  const availableQuestions = publicQuestions(questions);
  const availableForms = publicPracticeForms(questions, practiceForms);
  return (
    <section className="section wrap-wide practice-hub">
      <header className="practice-hub-header">
        <h1>Practice</h1>
        <p className="lede">
          Read an arterial blood gas, identify a structure, or work through a
          clinical case.
        </p>
        <p className="practice-hub-guest">
          No account is required. Anatomy practice can save progress in this
          browser when you enable it.
        </p>
      </header>

      <section aria-labelledby="practice-activities-heading">
        <h2 id="practice-activities-heading" className="sr-only">
          Choose an activity
        </h2>
        <div className="practice-hub-activities">
          <article className="practice-hub-activity practice-hub-feature">
            <Icon name="pulse" size={30} />
            <div>
              <h3>ABG practice</h3>
              <p>
                Identify the acid–base pattern in a quick drill. In the
                reasoning lab, trace each finding through to compensation.
              </p>
              <div className="practice-hub-actions">
                <Link className="btn" href={abgPracticeHref}>
                  Start quick practice <Icon name="arrow" size={17} />
                </Link>
                <Link className="practice-hub-action" href="/practice/abg">
                  Reasoning lab <Icon name="arrow" size={17} />
                </Link>
              </div>
            </div>
          </article>
          <article className="practice-hub-activity">
            <Icon name="layers" size={24} />
            <div>
              <h3>Pressure, flow and volume</h3>
              <p>
                Change resistance, compliance and timing in a passive teaching
                model. Compare the calculated waveforms and explain the
                differences.
              </p>
              <Link
                className="practice-hub-action"
                href="/practice/ventilation"
              >
                Open the ventilation lab <Icon name="arrow" size={17} />
              </Link>
            </div>
          </article>
          <article className="practice-hub-activity">
            <Icon name="lungs" size={24} />
            <div>
              <h3>Respiratory structures</h3>
              <p>
                Practice identifying structures and explaining their function.
                Use the available 3D model or the text-based activities.
              </p>
              <Link className="practice-hub-action" href="/atlas?mode=practice">
                Start anatomy practice <Icon name="arrow" size={17} />
              </Link>
            </div>
          </article>
          <article className="practice-hub-activity">
            <Icon name="practice" size={24} />
            <div>
              <h3>Respiratory concepts</h3>
              <p>
                {availableQuestions.length} original questions on mechanics,
                airways, oxygenation and related concepts. Review the answer
                key, distractor explanations and sources after submitting.
              </p>
              <ul className="practice-hub-sets">
                {availableForms.map((form) => (
                  <li key={form.id}>
                    <Link href={`/board-prep/forms/${form.id}`}>
                      {form.questionIds.length} questions
                    </Link>
                    <span className="muted">
                      {form.minutes}-minute timer available
                    </span>
                  </li>
                ))}
              </ul>
              <Link className="practice-hub-action" href="/board-prep">
                Browse individual questions <Icon name="arrow" size={17} />
              </Link>
            </div>
          </article>
          <article className="practice-hub-activity">
            <Icon name="briefcase" size={24} />
            <div>
              <h3>Clinical reasoning</h3>
              <p>
                {simulations.length} fictional cases with defined assumptions.
                Choose an action, read the reasoning, and reconsider a decision
                before continuing.
              </p>
              <Link className="practice-hub-action" href="/simulations">
                Choose a case <Icon name="arrow" size={17} />
              </Link>
            </div>
          </article>
        </div>
      </section>

      <aside
        className="practice-hub-review"
        aria-labelledby="practice-review-heading"
      >
        <h2 id="practice-review-heading">Review the concept first</h2>
        <ul>
          <li>
            <Link href="/topics/blood-gases">
              Blood gases and acid-base physiology
            </Link>
          </li>
          <li>
            <Link href="/topics/oxygenation">Oxygen content and delivery</Link>
          </li>
          <li>
            <Link href="/calculators">
              Respiratory equations and worked calculations
            </Link>
          </li>
          <li>
            <Link href="/atlas?mode=guided&tour=airway">
              Guided anatomy study
            </Link>
          </li>
        </ul>
      </aside>
      <p className="practice-hub-editorial">
        Clinical teaching material awaits qualified review. These activities
        support learning and do not assess clinical competence or predict an
        examination result. <Link href="/editorial">About content review</Link>
      </p>
    </section>
  );
}

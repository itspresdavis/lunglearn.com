import type { Metadata } from "next";
import Link from "next/link";
import { abgCases } from "@/content/abg-lab";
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
  const formOccurrences = new Map<string, number>();
  for (const form of availableForms) {
    for (const id of new Set(form.questionIds)) {
      formOccurrences.set(id, (formOccurrences.get(id) ?? 0) + 1);
    }
  }
  const sharedQuestions = [...formOccurrences.values()].filter(
    (count) => count > 1,
  ).length;
  return (
    <section className="section wrap-wide practice-hub">
      <header className="practice-hub-header">
        <h1>Practice</h1>
        <p className="lede">
          Choose a subject, work through a question or case, and review the
          reasoning behind your answer.
        </p>
        <p className="practice-hub-guest">
          No account is required. Anatomy practice offers optional saving in
          this browser. Other activities keep answers on the current page.
        </p>
      </header>

      <section aria-labelledby="practice-activities-heading">
        <h2 id="practice-activities-heading">Choose an activity</h2>
        <div className="practice-hub-activities">
          <article className="practice-hub-activity">
            <p className="practice-hub-format">Guided or independent</p>
            <div>
              <h3>Arterial blood gases (ABGs)</h3>
              <p>
                Work from pH to compensation using {abgCases.length} fictional
                samples. Compare your reasoning with an explanation for each
                choice.
              </p>
              <Link className="practice-hub-action" href="/practice/abg">
                Open the ABG laboratory <span aria-hidden="true">→</span>
              </Link>
            </div>
          </article>
          <article className="practice-hub-activity">
            <p className="practice-hub-format">Explore, compare and explain</p>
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
                Open the ventilation laboratory{" "}
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </article>
          <article className="practice-hub-activity">
            <p className="practice-hub-format">Anatomy</p>
            <div>
              <h3>Respiratory structures</h3>
              <p>
                Practice identifying structures and explaining their function.
                Use the available 3D model or the text-based activities.
              </p>
              <Link className="practice-hub-action" href="/atlas?mode=practice">
                Start anatomy practice <span aria-hidden="true">→</span>
              </Link>
            </div>
          </article>
          <article className="practice-hub-activity">
            <p className="practice-hub-format">
              Questions, with an optional timer
            </p>
            <div>
              <h3>Respiratory concepts</h3>
              <p>
                {availableQuestions.length} original questions on mechanics,
                airways, oxygenation and related concepts. After submitting,
                review the correct answer, explanations and sources.
              </p>
              <ul className="practice-hub-sets">
                {availableForms.map((form) => (
                  <li key={form.id}>
                    <Link href={`/board-prep/forms/${form.id}`}>
                      Start {form.questionIds.length}-question set
                    </Link>
                    <span className="muted">
                      {form.minutes}-minute timer available
                    </span>
                  </li>
                ))}
              </ul>
              {sharedQuestions > 0 && (
                <p className="practice-hub-overlap">
                  These sets share {sharedQuestions}{" "}
                  {sharedQuestions === 1 ? "question" : "questions"}; they are
                  not entirely separate exams.
                </p>
              )}
              <Link className="practice-hub-action" href="/board-prep">
                Browse individual questions <span aria-hidden="true">→</span>
              </Link>
            </div>
          </article>
          <article className="practice-hub-activity">
            <p className="practice-hub-format">Case decisions</p>
            <div>
              <h3>Clinical reasoning</h3>
              <p>
                {simulations.length} fictional cases with defined assumptions.
                Choose an action, read the reasoning, and reconsider a decision
                before continuing.
              </p>
              <Link className="practice-hub-action" href="/simulations">
                Choose a case <span aria-hidden="true">→</span>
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
            <Link href="/academy/cardiopulmonary/mechanics-of-breathing">
              Respiratory mechanics: pressure, compliance and resistance
            </Link>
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

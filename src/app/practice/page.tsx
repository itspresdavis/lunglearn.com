import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { hasDailyPractice } from "@/lib/daily-practice";
import { abgPracticeHref, dailyPracticeHref } from "@/lib/site-navigation";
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
          Pick a skill to practice. Each activity gives you a way to check your
          reasoning as you go.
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
                Warm up with pH, play a round of acid–base cases, or work
                through compensation step by step in the reasoning lab.
              </p>
              <div className="practice-hub-actions">
                <Link className="btn" href={abgPracticeHref}>
                  Play an ABG round <Icon name="arrow" size={17} />
                </Link>
                <Link className="practice-hub-action" href="/practice/abg">
                  Reasoning lab <Icon name="arrow" size={17} />
                </Link>
              </div>
            </div>
          </article>
          {hasDailyPractice(availableQuestions) && (
            <article className="practice-hub-activity">
              <Icon name="practice" size={24} />
              <div>
                <h3>Daily practice</h3>
                <p>Answer one question and read the reasoning.</p>
                <Link className="practice-hub-action" href={dailyPracticeHref}>
                  Try today’s question <Icon name="arrow" size={17} />
                </Link>
              </div>
            </article>
          )}
          <article className="practice-hub-activity">
            <Icon name="layers" size={24} />
            <div>
              <h3>Ventilator waveforms</h3>
              <p>
                Change resistance, compliance, or timing and see what happens to
                the pressure, flow, and volume curves.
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
              <h3>Anatomy practice</h3>
              <p>
                Name airway structures and recall what they do. Practice with
                the labeled atlas or switch to text.
              </p>
              <Link className="practice-hub-action" href="/atlas?mode=practice">
                Start anatomy practice <Icon name="arrow" size={17} />
              </Link>
            </div>
          </article>
          <article className="practice-hub-activity">
            <Icon name="practice" size={24} />
            <div>
              <h3>Board-style questions</h3>
              <p>
                {availableQuestions.length} questions covering oxygenation,
                airway care, ventilator mechanics, and more. See why each answer
                fits or falls short.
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
              <h3>Case simulations</h3>
              <p>
                Work through {simulations.length} fictional cases. Choose what
                to check next, then see what the new findings tell you.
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
              Respiratory calculators and examples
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
        Clinical review is pending for these activities. Scores show how you did
        on the questions in this round.{" "}
        <Link href="/editorial">About content review</Link>
      </p>
    </section>
  );
}

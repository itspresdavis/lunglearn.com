"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { QuickAbgCase } from "@/content/abg-quick";
import { quickAbgChoices, type QuickAbgChoice } from "@/lib/abg-quick";
import styles from "./home-abg-example.module.css";

const choices: readonly QuickAbgChoice[] = [
  "respiratory-acidosis",
  "metabolic-acidosis",
  "respiratory-alkalosis",
];

const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;
const practiceHref = "/practice/abg/quick";

function Reasoning({ example }: { example: QuickAbgCase }) {
  return (
    <>
      <p>{example.reasoning}</p>
      {example.response && <p>{example.response}</p>}
      <Link href="/practice/abg/quick#abg-quick-references">ABG sources</Link>
    </>
  );
}

export function HomeAbgExample({
  example,
  lessonHref,
  dailyPracticeHref,
  reviewPending,
}: {
  example: QuickAbgCase;
  lessonHref?: string;
  dailyPracticeHref?: string;
  reviewPending: boolean;
}) {
  const [answer, setAnswer] = useState<QuickAbgChoice | null>(null);
  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
  const choiceName = useId();
  const result = useRef<HTMLHeadingElement>(null);
  const firstChoice = useRef<HTMLInputElement>(null);
  const attempted = useRef(false);
  const { sample } = example;
  const matches = answer === example.answer;
  const revisitLesson = !matches && lessonHref;

  useEffect(() => {
    if (answer) result.current?.focus();
    else if (attempted.current) firstChoice.current?.focus();
  }, [answer]);

  return (
    <section
      className="home-demo"
      aria-label="Try an arterial blood gas sample"
      data-nosnippet=""
    >
      <dl className="home-demo-sample" aria-label="Fictional arterial sample">
        <div>
          <dt>pH</dt>
          <dd>{sample.pH.toFixed(2)}</dd>
        </div>
        <div>
          <dt>PaCO₂</dt>
          <dd>
            {sample.paCO2} <span>mm Hg</span>
          </dd>
        </div>
        <div>
          <dt>HCO₃⁻</dt>
          <dd>
            {sample.bicarbonate} <span>mEq/L</span>
          </dd>
        </div>
      </dl>
      <div className="home-demo-interaction">
        {answer ? (
          <div className="home-demo-reasoning">
            <h3
              ref={result}
              tabIndex={-1}
              className={styles.outcome}
              data-matched={matches}
            >
              {matches ? "Correct" : "Incorrect"}
            </h3>
            <dl className={styles.comparison}>
              <div>
                <dt>{matches ? "Your correct answer" : "Correct answer"}</dt>
                <dd>{example.interpretation}</dd>
              </div>
              {!matches && (
                <div>
                  <dt>Your answer</dt>
                  <dd>{quickAbgChoices[answer]}</dd>
                </div>
              )}
            </dl>
            <h4 className={styles.reasoning}>Why this answer fits</h4>
            <Reasoning example={example} />
            <div className={`home-demo-next ${styles.actions}`}>
              <Link
                className={`btn ${styles.primary}`}
                href={revisitLesson || practiceHref}
              >
                {revisitLesson
                  ? "Read the blood gas lesson"
                  : "Keep practicing ABGs"}
              </Link>
              {revisitLesson && (
                <Link href={practiceHref}>Keep practicing ABGs</Link>
              )}
              <button
                type="button"
                className="home-demo-reset"
                onClick={() => setAnswer(null)}
              >
                Try this question again
              </button>
            </div>
          </div>
        ) : (
          <form
            action={practiceHref}
            onSubmit={(event) => {
              event.preventDefault();
              const value = new FormData(event.currentTarget).get(choiceName);
              const choice = choices.find((option) => option === value);
              if (!choice) return;
              attempted.current = true;
              setAnswer(choice);
            }}
          >
            <fieldset disabled={!ready}>
              <legend>What is the primary disorder?</legend>
              {choices.map((key, index) => (
                <label key={key} className="home-demo-choice">
                  <input
                    ref={index === 0 ? firstChoice : undefined}
                    type="radio"
                    name={choiceName}
                    value={key}
                    required
                  />
                  {quickAbgChoices[key]}
                </label>
              ))}
            </fieldset>
            <button
              className="home-demo-submit"
              type="submit"
              disabled={!ready}
            >
              Check answer
            </button>
          </form>
        )}
      </div>
      <details className="home-demo-reasoning home-demo-fallback">
        <summary>Show the answer</summary>
        <p className="home-demo-result">{example.interpretation}</p>
        <Reasoning example={example} />
        <div className="home-demo-next">
          {lessonHref && (
            <Link href={lessonHref}>Read the blood gas lesson</Link>
          )}
          {dailyPracticeHref && (
            <Link href={dailyPracticeHref}>Try the daily question</Link>
          )}
        </div>
      </details>
      <p className="home-demo-note">
        Fictional adult arterial sample.
        {reviewPending && " Clinical review pending."}
      </p>
    </section>
  );
}

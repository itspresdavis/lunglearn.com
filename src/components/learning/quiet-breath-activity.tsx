import Link from "next/link";
import { quietBreathChecks, quietBreathVisual } from "@/content/lesson-visuals";
import { LessonChecks } from "@/components/lesson-check";
import { LearningFigure } from "@/components/learning/learning-figure";
import { QuietBreathCycle } from "@/components/learning/quiet-breath-cycle";
import styles from "./quiet-breath.module.css";

export function QuietBreathActivity() {
  const { id, title, objective, references, editorial } = quietBreathVisual;
  return (
    <section aria-labelledby={`${id}-title`}>
      <LearningFigure
        id={id}
        title={title}
        objective={objective}
        caption={
          <>
            Original Lung Learn schematic, version {editorial.version}. The
            model follows a healthy adult breathing quietly with an open airway.
            Shape and motion are illustrative. Playback holds each frame for
            comparison. The two no-flow frames show transition instants.{" "}
            <a href={references[0].url}>Read the physiology source</a>.{" "}
            <Link href="/atlas/fma-13295">
              Explore the diaphragm in the atlas
            </Link>
            .
          </>
        }
      >
        <QuietBreathCycle />
      </LearningFigure>
      <div className={styles.recall}>
        <h3>Recall the pressure change</h3>
        <LessonChecks checks={quietBreathChecks} />
      </div>
    </section>
  );
}

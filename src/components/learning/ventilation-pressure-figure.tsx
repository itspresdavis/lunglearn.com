import { LearningFigure } from "@/components/learning/learning-figure";
import { pressureLessonExamples } from "@/content/ventilation-pressure-lesson";
import styles from "./ventilation-pressure-figure.module.css";

const pressureScale = 30;

export function VentilationPressureFigure() {
  return (
    <LearningFigure
      id="pressure-comparison"
      title="The two 26s tell different stories"
      objective="Compare peak and plateau in three passive, constant-flow model breaths. All pressures share the same scale in cm H₂O."
      caption="These calculated examples use the same tidal volume, inspiratory flow and baseline pressure. Each breath starts at equilibrium and has an ideal zero-flow hold."
    >
      <div className={styles.plot}>
        <div className={styles.scale} aria-hidden="true">
          <span>0</span>
          <span>10</span>
          <span>20</span>
          <span>30</span>
        </div>
        {pressureLessonExamples.rows.map(({ label, peak, plateau }) => (
          <section className={styles.scenario} key={label}>
            <h3>{label}</h3>
            <div className={styles.reading}>
              <span>Peak {peak}</span>
              <span className={styles.track} aria-hidden="true">
                <span
                  className={styles.peak}
                  style={{ width: `${(peak / pressureScale) * 100}%` }}
                />
              </span>
            </div>
            <div className={styles.reading}>
              <span>Plateau {plateau}</span>
              <span className={styles.track} aria-hidden="true">
                <span
                  className={styles.plateau}
                  style={{ width: `${(plateau / pressureScale) * 100}%` }}
                />
              </span>
            </div>
          </section>
        ))}
      </div>
    </LearningFigure>
  );
}

import Image from "next/image";
import styles from "./anatomy-plate.module.css";

const illustratedRecords = new Set([
  "fma-7394",
  "fma-68418",
  "fma-7396",
  "fma-55130",
  "fma-9615",
]);

export function hasAnatomyPlate(id: string) {
  return illustratedRecords.has(id);
}

export function AnatomyPlate({
  id,
  name,
  compact = false,
  showOrientation = false,
}: {
  id: string;
  name: string;
  compact?: boolean;
  showOrientation?: boolean;
}) {
  if (!hasAnatomyPlate(id)) return null;
  return (
    <figure className={styles.plate} data-compact={compact}>
      <div className={styles.image}>
        <Image
          src={`/anatomy/plates/${id}.webp`}
          width={800}
          height={495}
          sizes={
            compact
              ? "(max-width: 620px) 92vw, 420px"
              : "(max-width: 760px) 92vw, 520px"
          }
          alt={`Front view of the partial airway model with ${name.toLowerCase()} highlighted in gold`}
        />
      </div>
      <figcaption>
        Front view. {showOrientation && "The model’s right is on your left. "}
        Gold highlights the structure.{" "}
        <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html">
          BodyParts3D
        </a>
      </figcaption>
    </figure>
  );
}

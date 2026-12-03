export function AlveolusSchematic() {
  return (
    <figure className="schema">
      <svg
        viewBox="0 0 320 180"
        role="img"
        aria-labelledby="alveolus-title alveolus-desc"
      >
        <title id="alveolus-title">Schematic alveoli</title>
        <desc id="alveolus-desc">
          Circles representing adjacent alveoli with a thin shared wall and a
          capillary band. Not a micrograph and not to scale.
        </desc>
        <rect width="320" height="180" fill="#f4f8f8" />
        <circle cx="110" cy="90" r="58" fill="#f7e7df" stroke="#8a5a4a" />
        <circle cx="200" cy="90" r="58" fill="#f7e7df" stroke="#8a5a4a" />
        <path d="M154 40 v100" stroke="#1d4e89" strokeWidth="6" />
        <text x="16" y="24" fill="#142226" fontSize="13">
          air space
        </text>
        <text x="214" y="24" fill="#142226" fontSize="13">
          shared wall
        </text>
      </svg>
      <figcaption>
        A schematic of two alveoli and a shared wall. It is not a micrograph,
        and it is not the scale of the thoracic model.
      </figcaption>
    </figure>
  );
}

export type BreathPhase = "inspiration" | "expiration";

export function BreathSchematic({ phase }: { phase: BreathPhase }) {
  const inhaling = phase === "inspiration";

  return (
    <figure className="schema">
      <svg
        viewBox="0 0 360 200"
        role="img"
        aria-labelledby="breath-title breath-desc"
      >
        <title id="breath-title">
          {`${inhaling ? "Inspiration" : "Expiration"} during quiet breathing`}
        </title>
        <desc id="breath-desc">
          {inhaling
            ? "The diaphragm is lower, the lung outline is larger and air is moving in."
            : "The diaphragm is higher, the lung outline is smaller and air is moving out."}
        </desc>
        <rect width="360" height="200" fill="#f4f8f8" />
        <path
          d="M180 30 C230 30 270 70 270 120 C270 160 230 170 180 170 C130 170 90 160 90 120 C90 70 130 30 180 30 Z"
          fill="#f3ddd4"
          stroke="#8a5a4a"
          transform={inhaling ? "translate(-11 -5) scale(1.06)" : undefined}
        />
        <path
          d={inhaling ? "M70 177 Q180 186 290 177" : "M70 177 Q180 151 290 177"}
          fill="none"
          stroke="#0e5c66"
          strokeWidth="4"
        />
        <text x="16" y="23" fill="#142226" fontSize="15">
          {inhaling ? "Air moves in" : "Air moves out"}
        </text>
      </svg>
      <figcaption>
        The lung outline shows relative expansion. The teal line represents the
        diaphragm. Shape and size are illustrative.
      </figcaption>
    </figure>
  );
}

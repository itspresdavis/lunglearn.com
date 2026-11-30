export function PatientAirwayFigure() {
  return (
    <figure className="reference-figure">
      <div className="reference-figure-heading">
        <span className="reference-eyebrow">Understanding the airways</span>
        <strong>Why breathing can feel harder</strong>
      </div>
      <svg
        viewBox="0 0 620 270"
        role="img"
        aria-labelledby="airway-figure-title airway-figure-description"
        xmlns="http://www.w3.org/2000/svg"
      >
        <title id="airway-figure-title">
          Simplified comparison of a more open airway and a narrowed airway
        </title>
        <desc id="airway-figure-description">
          Two cross sections show a wider central airway passage on the left and
          a smaller passage surrounded by thicker airway walls on the right.
          This is a teaching schematic, not an anatomical measurement.
        </desc>
        <g fill="none" strokeWidth="1">
          <line x1="310" y1="24" x2="310" y2="234" stroke="#b6c4ca" />
        </g>
        <circle cx="152" cy="122" r="74" fill="#d9e4e7" />
        <circle cx="152" cy="122" r="58" fill="#879eaa" />
        <circle cx="152" cy="122" r="46" fill="#f6fbfc" />
        <circle cx="465" cy="122" r="74" fill="#e9cac4" />
        <circle cx="465" cy="122" r="57" fill="#c47f73" />
        <circle cx="465" cy="122" r="27" fill="#f6fbfc" />
        <g
          fill="var(--ink)"
          fontFamily="Arial, sans-serif"
          fontSize="16"
          fontWeight="600"
          textAnchor="middle"
        >
          <text x="152" y="232">
            More open passage
          </text>
          <text x="465" y="232">
            Narrower passage
          </text>
        </g>
      </svg>
      <figcaption>
        A simplified cross-sectional illustration of airway narrowing. Asthma
        can involve inflammation and narrowing that vary over time. This diagram
        is not to scale or a diagnostic image. Clinical review is pending.
      </figcaption>
    </figure>
  );
}

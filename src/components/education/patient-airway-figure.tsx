export function PatientAirwayFigure() {
  return (
    <figure className="reference-figure patient-airway-figure">
      <div className="reference-figure-heading">
        <strong>Looking inside an airway</strong>
      </div>
      <svg
        viewBox="0 0 620 190"
        role="img"
        aria-labelledby="airway-figure-title airway-figure-description"
        xmlns="http://www.w3.org/2000/svg"
      >
        <title id="airway-figure-title">
          Simplified comparison of a more open airway and a narrowed airway
        </title>
        <desc id="airway-figure-description">
          Two cross sections show a wider central airway passage on the left and
          a smaller passage surrounded by thicker airway walls on the right. The
          darker walls and lighter opening show how less room remains for air.
        </desc>
        <line x1="310" y1="16" x2="310" y2="174" stroke="var(--line)" />
        <circle cx="155" cy="95" r="74" fill="#d9e4e7" stroke="#455d66" />
        <circle cx="155" cy="95" r="58" fill="#879eaa" />
        <circle cx="155" cy="95" r="46" fill="#f6fbfc" stroke="#455d66" />
        <circle cx="465" cy="95" r="74" fill="#e9cac4" stroke="#784034" />
        <circle cx="465" cy="95" r="57" fill="#c47f73" />
        <circle cx="465" cy="95" r="27" fill="#f6fbfc" stroke="#784034" />
      </svg>
      <div className="patient-airway-labels" aria-hidden="true">
        <strong>Wider opening</strong>
        <strong>Narrower opening</strong>
      </div>
      <figcaption>
        The light center is where air passes. When an airway narrows, the
        opening gets smaller and breathing can get harder. The diagram is not to
        scale. Clinical review is pending.
      </figcaption>
    </figure>
  );
}

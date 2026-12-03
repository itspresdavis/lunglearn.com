"use client";

import { useState } from "react";

export function CopyCorrectionDetails({
  path,
  title,
  version,
}: {
  path: string;
  title?: string;
  version?: number;
}) {
  const [status, setStatus] = useState("");
  const details =
    title && version != null
      ? `Lung Learn · ${title} · version ${version}\n${path}`
      : `Lung Learn\n${path}`;

  return (
    <>
      <button
        className="btn-quiet"
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(details);
            setStatus("Page details copied.");
          } catch {
            setStatus(
              "Your browser blocked copying. The page details are shown above.",
            );
          }
        }}
      >
        Copy page details
      </button>
      <span role="status">{status}</span>
    </>
  );
}

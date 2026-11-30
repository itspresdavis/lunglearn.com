"use client";

import Link from "next/link";
import { useState } from "react";

type PreviewPath = {
  slug: string;
  title: string;
  summary: string;
  steps: { title: string; stage: string; href: string; purpose: string }[];
};

/** Only small, server-resolved navigation data crosses the client boundary. */
export function PathPreview({ paths }: { paths: PreviewPath[] }) {
  const [selected, setSelected] = useState(paths[0]?.slug);
  const path = paths.find((item) => item.slug === selected) ?? paths[0];
  if (!path) return null;
  return (
    <div className="path-preview">
      <div
        className="path-choices"
        role="group"
        aria-label="Preview a learning path"
      >
        {paths.map((item) => (
          <button
            key={item.slug}
            type="button"
            aria-pressed={item.slug === path.slug}
            aria-controls="path-preview-content"
            onClick={() => setSelected(item.slug)}
          >
            {item.title}
            <span aria-hidden="true">↗</span>
          </button>
        ))}
      </div>
      <div
        id="path-preview-content"
        className="path-preview-content"
        aria-live="polite"
      >
        <p className="kicker">Inside the learning path</p>
        <h3>{path.title}</h3>
        <p>{path.summary}</p>
        <ol>
          {path.steps.map((step, index) => (
            <li key={step.href}>
              <span className="path-step-number" aria-hidden="true">
                0{index + 1}
              </span>
              <div>
                <span className="path-stage">{step.stage}</span>
                <Link href={step.href}>{step.title}</Link>
                <p>{step.purpose}</p>
              </div>
            </li>
          ))}
        </ol>
        <Link className="btn" href={`/topics/${path.slug}`}>
          Start this path →
        </Link>
        <p className="path-preview-note">
          Free to explore. Clinical drafts await qualified review. Progress is
          not saved without an available account.
        </p>
      </div>
    </div>
  );
}

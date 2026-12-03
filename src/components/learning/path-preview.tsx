"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/ui/icon";
import { topicStepHref } from "@/lib/topic-navigation";

type PreviewPath = {
  slug: string;
  title: string;
  summary: string;
  steps: { title: string; stage: string; href: string; purpose: string }[];
};

const topicIcons: Record<string, IconName> = {
  "airway-anatomy": "lungs",
  "blood-gases": "drop",
  oxygenation: "layers",
  "mechanical-ventilation": "pulse",
  "cardiopulmonary-circulation": "heart",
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
        aria-label="Choose a respiratory topic"
      >
        {paths.map((item) => (
          <button
            key={item.slug}
            type="button"
            aria-pressed={item.slug === path.slug}
            aria-controls="path-preview-content"
            onClick={() => setSelected(item.slug)}
          >
            <Icon name={topicIcons[item.slug] ?? "book"} size={21} />
            <span>{item.title}</span>
            <Icon name="arrow" size={17} />
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">
        {path.title} selected. {path.summary}
      </p>
      <div
        id="path-preview-content"
        className="path-preview-content"
        role="region"
        aria-labelledby="path-preview-title"
      >
        <h3 id="path-preview-title">{path.title}</h3>
        <p>{path.summary}</p>
        <div className="path-preview-actions">
          <Link
            className="btn"
            href={
              path.steps[0]
                ? topicStepHref(path.slug, path.steps[0].href)
                : `/topics/${path.slug}`
            }
          >
            Start learning <Icon name="arrow" size={17} />
          </Link>
          <Link href={`/topics/${path.slug}`}>View topic overview</Link>
        </div>
        <ol role="list">
          {path.steps.map((step, index) => (
            <li key={step.href}>
              <span className="path-step-number" aria-hidden="true">
                {index + 1}
              </span>
              <div>
                <span className="path-stage">{step.stage}</span>
                <Link href={topicStepHref(path.slug, step.href)}>
                  {step.title}
                </Link>
                <p>{step.purpose}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="path-preview-note">
          Clinical review is pending. Sources and review details are included
          with each resource.
        </p>
      </div>
    </div>
  );
}

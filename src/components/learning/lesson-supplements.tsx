"use client";

import dynamic from "next/dynamic";

// Keep the optional supplement code outside the common reader bundle.
export const LessonVideo = dynamic(
  () =>
    import("./educational-video").then(
      ({ EducationalVideo }) => EducationalVideo,
    ),
  { ssr: false },
);

export const LessonVisual = dynamic(() =>
  import("./quiet-breath-activity").then(
    ({ QuietBreathActivity }) => QuietBreathActivity,
  ),
);

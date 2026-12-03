"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useGuestLearning } from "@/components/learning/guest-learning";
import { Icon } from "@/components/ui/icon";
import { readGuestAnatomy } from "@/lib/guest-learning";

const practiceActions = {
  start: "Start anatomy practice",
  model: "Resume saved 3D anatomy practice",
  text: "Resume saved anatomy practice",
  review: "Review saved anatomy practice",
} as const;

type SavedAction = Exclude<keyof typeof practiceActions, "start">;

export function GuestPracticeContinuation() {
  const guest = useGuestLearning();
  const checkpoint = guest?.enabled ? guest.data?.anatomyCheckpoint : null;
  const [recognized, setRecognized] = useState<{
    checkpoint: string;
    action: SavedAction;
  } | null>(null);

  useEffect(() => {
    if (!checkpoint) return;
    let active = true;

    // The atlas catalog and its validation code are only needed for a saved
    // session. New visitors can use the ordinary practice link immediately.
    import("@/lib/anatomy-practice")
      .then(({ restoreAnatomyPracticeSession }) => {
        if (!active) return;
        const session = readGuestAnatomy(
          { anatomyCheckpoint: checkpoint },
          restoreAnatomyPracticeSession,
        );
        if (session)
          setRecognized({
            checkpoint,
            action: session.phase === "summary" ? "review" : session.method,
          });
      })
      .catch(() => {
        // A failed optional chunk still leaves the practice link available.
      });

    return () => {
      active = false;
    };
  }, [checkpoint]);

  const action =
    recognized && recognized.checkpoint === checkpoint
      ? recognized.action
      : "start";
  const view = action === "model" ? "3d" : "text";

  return (
    <Link
      className="student-text-action"
      href={`/atlas?mode=practice&view=${view}#atlas-model-workspace`}
    >
      {practiceActions[action]} <Icon name="arrow" size={18} />
    </Link>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QuietBreathActivity } from "@/components/learning/quiet-breath-activity";
import { EditorialNote } from "@/components/prose";
import { quietBreathVisual } from "@/content/lesson-visuals";
import { currentSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Lesson figure review",
  robots: { index: false, follow: false },
};

export default async function LessonVisualPreview({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [session, { id }] = await Promise.all([currentSession(), params]);
  if (
    !session ||
    !["admin", "editor", "reviewer"].includes(session.user.role) ||
    id !== quietBreathVisual.id
  ) {
    notFound();
  }

  return (
    <article className="reading">
      <h1>Quiet-breath teaching figure review</h1>
      <EditorialNote editorial={quietBreathVisual.editorial} />
      <p>
        Intended placement: immediately after “From muscle contraction to
        airflow.”
      </p>
      <p>
        <Link
          href={`/academy/${quietBreathVisual.lessonId}#${quietBreathVisual.afterBlockId}`}
        >
          Read the surrounding lesson
        </Link>
      </p>
      <QuietBreathActivity />
    </article>
  );
}

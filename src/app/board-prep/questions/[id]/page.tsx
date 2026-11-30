import { isIndexable } from "@/lib/editorial";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuestionPractice } from "@/components/practice/exam-runner";
import { EditorialNote, Locked, References } from "@/components/prose";
import { getQuestion, questions } from "@/content/questions";
import { canAccess } from "@/lib/entitlements";
import { currentSession } from "@/lib/session";

type Params = { id: string };

export function generateStaticParams() {
  return questions
    .filter((question) => question.access === "free")
    .map((question) => ({ id: question.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id } = await params;
  const question = getQuestion(id);
  if (!question) return {};
  return {
    title: question.topic,
    alternates: { canonical: `/board-prep/questions/${question.id}` },
    robots: { index: isIndexable(question), follow: true },
  };
}

export default async function QuestionPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { id } = await params;
  const question = getQuestion(id);
  if (!question) notFound();
  const session = question.access === "free" ? null : await currentSession();
  if (!canAccess(session?.entitlement ?? "free", question.access)) {
    return (
      <section className="section wrap">
        <Locked title="Practice item" />
      </section>
    );
  }
  return (
    <article className="section wrap reading">
      <p className="kicker">{question.topic}</p>
      <h1>Practice item</h1>
      <EditorialNote editorial={question.editorial} />
      <p className="muted">
        Choose an answer, then select <strong>Finish &amp; review</strong> to
        see the answer key and explanation. Selecting an option alone does not
        reveal whether it matches the key.
      </p>
      <QuestionPractice item={question} />
      <References references={question.references} />
    </article>
  );
}

// Re-evaluate review deadlines at most hourly when a published page is requested.
export const revalidate = 3600;

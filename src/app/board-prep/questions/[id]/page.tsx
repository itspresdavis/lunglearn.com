import { isIndexable } from "@/lib/editorial";
import { practiceFollowUp } from "@/lib/practice-follow-up";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuestionPractice } from "@/components/practice/exam-runner";
import { EditorialNote, References } from "@/components/prose";
import {
  getPublicQuestion,
  publicQuestions,
  questions,
} from "@/content/questions";
import styles from "../../board-prep.module.css";

type Params = { id: string };

export function generateStaticParams() {
  return publicQuestions(questions).map((question) => ({ id: question.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id } = await params;
  const question = getPublicQuestion(id, questions);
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
  const question = getPublicQuestion(id, questions);
  if (!question) notFound();

  return (
    <article className={`section wrap ${styles.questionPage}`}>
      <header className={styles.questionHeader}>
        <h1>One practice question</h1>
        <EditorialNote editorial={question.editorial} compact />
      </header>
      <QuestionPractice
        item={question}
        followUp={practiceFollowUp(question.id)}
      />
      <References references={question.references} />
    </article>
  );
}

// Re-evaluate review deadlines at most hourly when a published page is requested.
export const revalidate = 3600;

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExamRunner } from "@/components/practice/exam-runner";
import { getPracticeTopic, practiceTopics } from "@/lib/practice-topics";

type Params = { topic: string };

export function generateStaticParams() {
  return practiceTopics().map(({ slug }) => ({ topic: slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const topic = getPracticeTopic((await params).topic);
  if (!topic) return {};
  return {
    title: `${topic.title} practice`,
    description: `Practice the ${topic.questions.length} original ${topic.title.toLowerCase()} ${topic.questions.length === 1 ? "question" : "questions"} currently available on LungLearn. Clinical review pending.`,
    robots: { index: false, follow: true },
  };
}

export default async function TopicPracticePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const topic = getPracticeTopic((await params).topic);
  if (!topic) notFound();
  const count = topic.questions.length;
  return (
    <section className="section wrap">
      <nav aria-label="Breadcrumb">
        <Link href="/board-prep">Practice questions</Link> / {topic.title}
      </nav>
      <p className="kicker">Topic practice · Free</p>
      <h1>{topic.title} practice</h1>
      <p className="lede">
        Focus on {count === 1 ? "one question" : `these ${count} questions`},
        then review the answer explanations.
      </p>
      <aside className="editorial-note">
        These educational drafts await clinical review. This short exercise uses
        the questions currently available for this topic; it is not complete
        topic coverage or an NBRC examination. No account is required.
      </aside>
      <ExamRunner
        title={`${topic.title} practice`}
        minutes={topic.suggestedMinutes}
        items={topic.questions}
        note={`Untimed by default. You can choose an optional ${topic.suggestedMinutes}-minute timer for this exercise. Its length is a study aid, not an official examination time limit.`}
      />
      <p className="actions">
        <Link href="/board-prep">Choose another practice topic</Link>
        <Link href="/practice">Explore all practice activities</Link>
      </p>
    </section>
  );
}

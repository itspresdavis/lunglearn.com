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
      <h1>{topic.title} practice</h1>
      <p className="lede">
        {count === 1 ? "One question" : `${count} questions`} with explanations
        and sources.
      </p>
      <aside className="editorial-note">
        These questions await clinical review. No account is required.
      </aside>
      <ExamRunner
        title={`${topic.title} practice`}
        minutes={topic.suggestedMinutes}
        items={topic.questions}
        note={`Use the optional ${topic.suggestedMinutes}-minute timer or work at your own pace.`}
      />
      <p className="actions">
        <Link href="/board-prep">Choose another practice topic</Link>
        <Link href="/practice">Explore all practice activities</Link>
      </p>
    </section>
  );
}

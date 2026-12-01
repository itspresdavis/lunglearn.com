import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExamRunner } from "@/components/practice/exam-runner";
import { isIndexable } from "@/lib/editorial";
import {
  getPublicQuestion,
  practiceForms,
  publicPracticeForms,
  questions,
} from "@/content/questions";

type Params = { id: string };

export function generateStaticParams() {
  return publicPracticeForms(questions, practiceForms).map((form) => ({
    id: form.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id } = await params;
  const form = publicPracticeForms(questions, practiceForms).find(
    (item) => item.id === id,
  );
  if (!form) return {};
  return { title: form.title, robots: { index: false, follow: false } };
}

export default async function FormPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { id } = await params;
  const form = publicPracticeForms(questions, practiceForms).find(
    (item) => item.id === id,
  );
  if (!form) notFound();

  const items = form.questionIds
    .map((questionId) => getPublicQuestion(questionId, questions))
    .filter((item) => item !== undefined);
  return (
    <section className="section wrap">
      <h1>{form.title}</h1>
      {items.some((item) => !isIndexable(item)) ? (
        <p className="banner">
          Clinical review is still required, or other editorial checks remain
          outstanding, for some material. This form is for learning, not
          credentialing or patient care.
        </p>
      ) : null}
      <ExamRunner
        title={form.title}
        minutes={form.minutes}
        items={items}
        note={form.note}
      />
    </section>
  );
}

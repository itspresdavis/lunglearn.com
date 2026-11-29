import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExamRunner } from "@/components/practice/exam-runner";
import { Locked } from "@/components/prose";
import { getQuestion, practiceForms } from "@/content/questions";
import { canAccess } from "@/lib/entitlements";
import { currentSession } from "@/lib/session";

type Params = { id: string };

export function generateStaticParams() {
  return practiceForms
    .filter((form) => form.access === "free")
    .map((form) => ({ id: form.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id } = await params;
  const form = practiceForms.find((item) => item.id === id);
  if (!form) return {};
  return { title: form.title, robots: { index: false, follow: false } };
}

export default async function FormPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { id } = await params;
  const form = practiceForms.find((item) => item.id === id);
  if (!form) notFound();
  const session = form.access === "free" ? null : await currentSession();
  if (!canAccess(session?.entitlement ?? "free", form.access)) {
    return (
      <section className="section wrap">
        <Locked title={form.title} />
      </section>
    );
  }
  const items = form.questionIds
    .map((questionId) => getQuestion(questionId))
    .filter((item) => item !== undefined);
  return (
    <section className="section wrap">
      <h1>{form.title}</h1>
      {items.some(
        (item) => item.editorial.status === "clinical_review_required",
      ) ? (
        <p className="banner">
          Draft practice material. Clinical review is still required; this form
          is for learning, not credentialing or patient care.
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

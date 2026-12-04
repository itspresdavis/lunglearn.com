import { notFound, permanentRedirect } from "next/navigation";
import { getCourse } from "@/content/curriculum";

export default async function CoursePage({
  params,
}: {
  params: Promise<{ course: string }>;
}) {
  const { course } = await params;
  const record = getCourse(course);
  if (!record) notFound();
  permanentRedirect(`/academy#${record.slug}`);
}

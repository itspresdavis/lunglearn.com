import type { Metadata } from "next";
import Link from "next/link";
import { TopicIndex } from "@/components/topic-index";

export const metadata: Metadata = {
  title: "Study by topic",
  alternates: { canonical: "/topics" },
  description:
    "Follow a connected sequence through existing respiratory lessons, anatomy, calculations and practice.",
  robots: { index: false, follow: true },
};
export default function TopicsPage() {
  return (
    <section className="section wrap-wide editorial-page">
      <header className="editorial-heading">
        <h1>Study by topic.</h1>
        <p>A clear sequence through the resources you need.</p>
      </header>
      <p className="path-review">
        Educational drafts · Clinical review pending. These paths organize
        existing resources; they are not clinical protocols or comprehensive
        courses.
      </p>
      <TopicIndex />
      <p className="path-footnote">
        New to the profession?{" "}
        <Link className="underline" href="/academy#foundations">
          Start with the foundations course
        </Link>
        . Looking for patient information?{" "}
        <Link className="underline" href="/patients">
          Visit Patients & families
        </Link>
        .
      </p>
    </section>
  );
}

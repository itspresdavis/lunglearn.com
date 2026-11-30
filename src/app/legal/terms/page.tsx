import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <article className="section wrap prose">
      <h1>Terms</h1>
      <p>
        Lung Learn provides education. It does not provide medical care, a
        prescription, a job, a license, or an examination result. Calculators
        and simulations are labeled for education and use fictional numbers.
      </p>
      <p>
        Accounts are for the person who created them. Do not upload someone
        else’s identity document. Do not upload a document you are not willing
        for a designated reviewer to see.
      </p>
      <p>
        Essential patient, student, and professional education is free. The
        optional annual enhanced-learning plans are Student Plus at $45 and
        Professional Plus at $20. Neither plan is on sale; test-mode checkout
        cannot collect real money. Professional Plus does not confer accredited
        continuing-education credits. Annual renewal and cancellation terms must
        be disclosed before live checkout is enabled. Existing customer
        agreements and billing records are not automatically changed or
        repriced.
      </p>
      <p>
        Anatomical meshes from BodyParts3D remain under CC BY 4.0. Screenshot
        exports include the required credit.
      </p>
    </article>
  );
}

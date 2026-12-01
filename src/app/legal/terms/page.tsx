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
        Accounts are for the person who created them. Enrollment documents are
        not required or accepted for new verification requests. Previously
        submitted verification records remain subject to our privacy and
        retention policies.
      </p>
      <p>
        All learning resources and tools available on Lung Learn are free. No
        paid membership or subscription is required. Accounts are needed for
        features that save personal records, when those services are available.
        Lung Learn does not award accredited continuing-education credits.
        Existing customer agreements and billing records are not automatically
        canceled, changed or repriced.
      </p>
      <p>
        Anatomical meshes from BodyParts3D remain under CC BY 4.0. Screenshot
        exports include the required credit.
      </p>
    </article>
  );
}

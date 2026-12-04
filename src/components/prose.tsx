import { Icon } from "@/components/ui/icon";
import Link from "next/link";
import type { Block } from "@/content/career";
import type { EditorialRecord, Reference } from "@/lib/editorial";
import { parseInline } from "@/lib/rich-text";

export function Rich({ text }: { text: string }) {
  const parts = parseInline(text);
  return (
    <>
      {parts.map((part, index) =>
        part.type === "link" ? (
          part.href.startsWith("/") ? (
            <Link key={index} href={part.href}>
              {part.text}
            </Link>
          ) : (
            <a key={index} href={part.href}>
              {part.text}
            </a>
          )
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </>
  );
}

export function Blocks({
  blocks,
  anchors,
}: {
  blocks: Block[];
  anchors?: ReadonlyMap<number, string>;
}) {
  return (
    <div className="prose">
      {blocks.map((block, index) => {
        const anchor = anchors?.get(index);
        if (block.type === "h")
          return (
            <h2 key={index} id={anchor} tabIndex={anchor ? -1 : undefined}>
              {block.text}
            </h2>
          );
        if (block.type === "equation")
          return (
            <figure className="lesson-equation" key={index}>
              <strong>{block.title}</strong>
              <p>{block.text}</p>
              <figcaption>{block.caption}</figcaption>
            </figure>
          );
        if (block.type === "worked")
          return (
            <section className="lesson-worked" key={index}>
              <h3 id={anchor} tabIndex={anchor ? -1 : undefined}>
                {block.title}
              </h3>
              <ol>
                {block.steps.map((step) => (
                  <li key={step}>
                    <Rich text={step} />
                  </li>
                ))}
              </ol>
            </section>
          );
        if (block.type === "process")
          return (
            <section key={index}>
              <h3 id={anchor} tabIndex={anchor ? -1 : undefined}>
                {block.title}
              </h3>
              <ol className="lesson-process">
                {block.items.map((item) => (
                  <li key={item.title}>
                    <strong>{item.title}</strong>
                    <p>{item.text}</p>
                  </li>
                ))}
              </ol>
            </section>
          );

        if (block.type === "ul") {
          return (
            <ul key={index}>
              {block.items.map((item) => (
                <li key={item}>
                  <Rich text={item} />
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === "note") {
          return (
            <p key={index} className="banner">
              <Rich text={block.text} />
            </p>
          );
        }
        return (
          <p key={index}>
            <Rich text={block.text} />
          </p>
        );
      })}
    </div>
  );
}

const STATUS_LABEL: Record<EditorialRecord["status"], string> = {
  draft: "Draft",
  source_verification_required: "Source verification required",
  clinical_review_required: "Clinical review required",
  changes_requested: "Changes requested",
  approved: "Approved",
  published: "Published",
  review_overdue: "Review overdue",
  archived: "Archived",
};

export function EditorialNote({
  editorial,
  compact = false,
}: {
  editorial: EditorialRecord;
  compact?: boolean;
}) {
  if (editorial.status === "published") {
    return (
      <p className="meta">
        <span>Published {editorial.publishedOn}</span>
        <span>Version {editorial.version}</span>
        <span>{editorial.author}</span>
        {editorial.reviewer ? (
          <span>
            Reviewed by {editorial.reviewer.name},{" "}
            {editorial.reviewer.credentials}
            {editorial.reviewedOn ? ` on ${editorial.reviewedOn}` : ""}
          </span>
        ) : (
          <span>No named clinical reviewer on this item</span>
        )}
      </p>
    );
  }
  if (compact) {
    return (
      <details className="lesson-editorial">
        <summary>
          <Icon name="info" size={16} />
          {STATUS_LABEL[editorial.status]}
        </summary>
        <p>Educational draft for study and practice.</p>
        <p>
          {editorial.author} · Version {editorial.version}
        </p>
      </details>
    );
  }
  return (
    <aside className="editorial-note" aria-label="Editorial status">
      <Icon name="info" size={20} />
      <div>
        <strong>{STATUS_LABEL[editorial.status]}</strong>
        <p>
          Educational draft. Clinical review is pending; this is not a clinical
          protocol.
        </p>
        <details>
          <summary>About this draft</summary>Author: {editorial.author} ·
          Version {editorial.version}
        </details>
      </div>
    </aside>
  );
}

export function References({
  references,
  id = "references",
  headingAs: Heading = "h2",
}: {
  references: Reference[];
  id?: string;
  headingAs?: "h2" | "h3" | "h4";
}) {
  if (!references.length) return null;
  return (
    <section>
      <Heading id={id}>References</Heading>
      <ol>
        {references.map((reference) => (
          <li key={reference.url}>
            <a href={reference.url}>{reference.title}</a>
            <div className="muted">
              {reference.source}
              {reference.published ? ` · ${reference.published}` : ""}
              {reference.accessed ? ` · accessed ${reference.accessed}` : ""}
              {reference.note ? ` · ${reference.note}` : ""}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Locked({ title }: { title: string }) {
  return (
    <section className="card">
      <h1>{title}</h1>
      <p>
        This resource is currently unavailable. Lung Learn’s available learning
        resources are free; no paid membership is required.
      </p>
      <p>
        <Link className="btn" href="/resources">
          Find another resource
        </Link>
      </p>
    </section>
  );
}

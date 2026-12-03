import { Icon } from "@/components/ui/icon";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import type { Block } from "@/content/career";
import {
  displayedEditorialStatus,
  type EditorialStatus,
  type Publishable,
  type Reference,
} from "@/lib/editorial";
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

function BlockContent({ block }: { block: Block }) {
  const { id } = block;
  switch (block.type) {
    case "h":
      return <h2 id={id}>{block.text}</h2>;
    case "equation":
      return (
        <figure className="lesson-equation" id={id}>
          <strong>{block.title}</strong>
          <p>{block.text}</p>
          <figcaption>{block.caption}</figcaption>
        </figure>
      );
    case "worked":
      return (
        <section className="lesson-worked" id={id}>
          <h3>{block.title}</h3>
          <ol>
            {block.steps.map((step) => (
              <li key={step}>
                <Rich text={step} />
              </li>
            ))}
          </ol>
        </section>
      );
    case "process":
      return (
        <section id={id}>
          <h3>{block.title}</h3>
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
    case "ul":
      return (
        <ul id={id}>
          {block.items.map((item) => (
            <li key={item}>
              <Rich text={item} />
            </li>
          ))}
        </ul>
      );
    case "note":
      return (
        <p id={id} className="banner">
          <Rich text={block.text} />
        </p>
      );
    default:
      return (
        <p id={id}>
          <Rich text={block.text} />
        </p>
      );
  }
}

export function Blocks({
  blocks,
  afterBlock,
}: {
  blocks: Block[];
  afterBlock?: (id: string) => ReactNode;
}) {
  return (
    <div className="prose">
      {blocks.map((block, index) => (
        <Fragment key={block.id ?? index}>
          <BlockContent block={block} />
          {block.id ? afterBlock?.(block.id) : null}
        </Fragment>
      ))}
    </div>
  );
}

const UNPUBLISHED_STATUS: Record<
  Exclude<EditorialStatus, "approved" | "published">,
  { label: string; message: string }
> = {
  draft: {
    label: "Draft",
    message: "This resource is being prepared for review.",
  },
  source_verification_required: {
    label: "Source verification required",
    message: "The resource is awaiting source verification.",
  },
  clinical_review_required: {
    label: "Clinical review required",
    message:
      "Educational draft. Clinical review is pending. For care decisions, follow your care team’s guidance or applicable local protocols.",
  },
  changes_requested: {
    label: "Changes requested",
    message: "The resource is awaiting revision and further review.",
  },
  review_overdue: {
    label: "Review overdue",
    message:
      "A new clinical review is due. Use this resource as an educational draft.",
  },
  archived: { label: "Archived", message: "This resource has been withdrawn." },
};

export function EditorialNote({
  item,
  compact = false,
}: {
  item: Publishable;
  compact?: boolean;
}) {
  const { editorial } = item;
  const status = displayedEditorialStatus(item);
  if (status === "published" || status === "approved") {
    return (
      <p className="meta">
        <span>
          {status === "published"
            ? `Published ${editorial.publishedOn}`
            : "Approved for publication"}
        </span>
        <span>Version {editorial.version}</span>
        <span>{editorial.author}</span>
        {editorial.contentClass !== "career_fact" && editorial.reviewer && (
          <span>
            Reviewed by {editorial.reviewer.name},{" "}
            {editorial.reviewer.credentials} on {editorial.reviewedOn}
          </span>
        )}
      </p>
    );
  }
  const { label, message } = UNPUBLISHED_STATUS[status];
  return (
    <aside
      className={
        compact ? "editorial-note editorial-note-compact" : "editorial-note"
      }
      aria-label="Editorial status"
    >
      <Icon name="info" size={compact ? 16 : 20} />
      <div>
        {!compact && (
          <>
            <strong>{label}</strong>
            <p>{message}</p>
          </>
        )}
        <details>
          <summary>{compact ? label : "About this draft"}</summary>
          {compact && <p>{message}</p>}
          Author: {editorial.author} · Version {editorial.version}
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

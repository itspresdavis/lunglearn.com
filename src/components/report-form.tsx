"use client";

import { useRef, useState } from "react";
import { submitCorrection } from "@/lib/report-submission";
import {
  correctionCategories,
  correctionCategoryIds,
  CORRECTION_MESSAGE_LIMIT,
  type CorrectionCategory,
} from "@/lib/corrections";

export function ReportForm({ href }: { href: string }) {
  const [path, setPath] = useState(href);
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState<CorrectionCategory>("accuracy");
  const [receipt, setReceipt] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const submitting = useRef(false);
  const draftId = useRef<string | null>(null);
  if (receipt) {
    return (
      <div
        className="card"
        role="status"
        tabIndex={-1}
        ref={(element) => element?.focus()}
      >
        <h2>Report received</h2>
        <p>The report is in the correction queue.</p>
        <p style={{ overflowWrap: "anywhere" }}>
          Receipt <code>{receipt}</code>
        </p>
      </div>
    );
  }
  return (
    <form
      className="card"
      aria-busy={pending}
      onSubmit={async (event) => {
        event.preventDefault();
        if (submitting.current) return;
        submitting.current = true;
        setPending(true);
        setError("");
        try {
          const id = (draftId.current ??= crypto.randomUUID());
          const result = await submitCorrection({
            id,
            href: path.trim(),
            category,
            message: message.trim(),
          });
          if (!result.ok) setError(result.error);
          else setReceipt(result.receipt);
        } catch {
          setError(
            "The report could not be sent. Keep your description and try again.",
          );
        } finally {
          submitting.current = false;
          setPending(false);
        }
      }}
    >
      <label className="field">
        LungLearn page path
        <input
          value={path}
          onChange={(event) => {
            draftId.current = null;
            setPath(event.target.value);
          }}
          disabled={pending}
          required
          maxLength={300}
          autoComplete="off"
        />
      </label>
      <label className="field">
        Issue type
        <select
          value={category}
          disabled={pending}
          onChange={(event) => {
            draftId.current = null;
            setCategory(event.target.value as CorrectionCategory);
          }}
        >
          {correctionCategoryIds.map((id) => (
            <option key={id} value={id}>
              {correctionCategories[id]}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        What looks wrong?
        <textarea
          value={message}
          onChange={(event) => {
            draftId.current = null;
            setMessage(event.target.value);
          }}
          required
          minLength={12}
          maxLength={CORRECTION_MESSAGE_LIMIT}
          rows={5}
          aria-describedby="report-privacy"
          disabled={pending}
        />
      </label>
      <p id="report-privacy">
        Name the section or figure and what should be checked. Leave out names,
        contact information and patient details.
      </p>
      {error ? (
        <p className="banner" role="alert">
          {error}
        </p>
      ) : null}
      <button className="btn" disabled={pending}>
        {pending ? "Sending report…" : "Send report"}
      </button>
    </form>
  );
}

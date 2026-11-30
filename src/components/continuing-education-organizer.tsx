"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { postJson } from "@/lib/client-api";
import {
  ceActionSchema,
  ceSummary,
  type CeAction,
  type CeEntry,
  type CePlan,
} from "@/lib/continuing-education";

type Records = { entries: CeEntry[]; plan: CePlan | null };
export function ContinuingEducationOrganizer({
  initial,
  canEdit,
  today,
}: {
  initial: Records;
  canEdit: boolean;
  today: string;
}) {
  const [records, setRecords] = useState(initial);
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(20);
  const filtered = records.entries.filter((entry) =>
    `${entry.title} ${entry.provider} ${entry.category}`
      .toLocaleLowerCase()
      .includes(query.trim().toLocaleLowerCase()),
  );
  const [editing, setEditing] = useState<CeEntry | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const errorSummary = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (error) errorSummary.current?.focus();
  }, [error]);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [planDelete, setPlanDelete] = useState(false);
  const deleteConfirmation = useRef<HTMLButtonElement>(null);
  const targetConfirmation = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!deleteId) return;
    deleteConfirmation.current?.focus();
    return () => document.getElementById(`ce-delete-${deleteId}`)?.focus();
  }, [deleteId]);
  useEffect(() => {
    if (!planDelete) return;
    targetConfirmation.current?.focus();
    return () => document.getElementById("ce-remove-target")?.focus();
  }, [planDelete]);
  const entryForm = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const planCreateId = useRef<string | null>(null);
  const createId = useRef<string | null>(null);
  const summary = ceSummary(records.entries, records.plan, today);

  async function reload() {
    const response = await fetch("/api/professional/education", {
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.error || "Saved records could not be loaded.");
    setRecords(data as Records);
  }
  async function refreshRecords() {
    if (pending) return;
    setPending(true);
    setError("");
    setMessage("");
    try {
      await reload();
      setEditing(null);
      planCreateId.current = null;
      createId.current = null;
      entryForm.current?.reset();
      setMessage("Saved records reloaded.");
    } catch {
      setError(
        "Unable to reload. Your current records remain on screen. Try again when connected.",
      );
    } finally {
      setPending(false);
    }
  }
  async function save(action: CeAction, success: string) {
    if (pending) return false;
    const parsed = ceActionSchema.safeParse(action);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Check the form fields.");
      return false;
    }
    setPending(true);
    setError("");
    setMessage("");
    const result = await postJson("/api/professional/education", parsed.data);
    if (!result.ok) {
      setError(result.error || "Unable to save. Your form has been kept.");
      setPending(false);
      return false;
    }
    setMessage(success);
    try {
      await reload();
    } catch {
      setError(
        "Your change was saved, but the list could not refresh. Reload saved records before making another change.",
      );
    }
    setPending(false);
    return true;
  }
  async function submitEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const value = (name: string) => String(fields.get(name) || "");
    createId.current ??= crypto.randomUUID();
    if (
      await save(
        {
          action: "save",
          id: editing?.id ?? createId.current,
          expectedRevision: editing?.revision ?? 0,
          entry: {
            title: value("title"),
            provider: value("provider"),
            completedOn: value("completedOn"),
            credits: Number(value("credits")),
            category: value("category"),
            documentation: value("documentation"),
            expiresOn: value("expiresOn") || null,
            notes: value("notes"),
          },
        },
        editing ? "Course record updated." : "Course record saved.",
      )
    ) {
      setEditing(null);
      planCreateId.current = null;
      createId.current = null;
      form.reset();
      heading.current?.focus();
    }
  }
  async function submitPlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const value = (name: string) => String(fields.get(name) || "");
    planCreateId.current ??= crypto.randomUUID();
    await save(
      {
        action: "plan",
        id: records.plan?.id ?? planCreateId.current,
        expectedRevision: records.plan?.revision ?? 0,
        plan: {
          label: value("label"),
          startsOn: value("startsOn"),
          renewsOn: value("renewsOn"),
          requiredCredits: Number(value("requiredCredits")),
          source: value("source"),
        },
      },
      "Personal renewal target saved.",
    );
  }
  function edit(entry: CeEntry) {
    setEditing(entry);
    setError("");
    setMessage("");
    requestAnimationFrame(() =>
      entryForm.current?.querySelector<HTMLInputElement>("input")?.focus(),
    );
  }
  return (
    <div className="ce-organizer">
      <div className="ce-toolbar">
        <nav aria-label="Organizer sections">
          <a href="#ce-records">Course records</a>
          <a href="#ce-entry">Add a course</a>
          <a href="#ce-renewal">Renewal target</a>
        </nav>
        <button
          type="button"
          className="btn-quiet"
          disabled={pending}
          onClick={refreshRecords}
        >
          Reload saved records
        </button>
      </div>
      <p role="status" aria-live="polite">
        {pending ? "Saving or loading…" : message}
      </p>
      {error && (
        <p role="alert" className="banner" ref={errorSummary} tabIndex={-1}>
          {error}
        </p>
      )}
      {!canEdit && (
        <p className="banner">
          Adding and editing requires Student Plus or Professional Plus. Your
          existing records remain available to read, export and delete.
        </p>
      )}
      <section id="ce-records" aria-labelledby="ce-records-title">
        <div className="ce-section-heading">
          <div>
            <h2 id="ce-records-title" ref={heading} tabIndex={-1}>
              Your course records
            </h2>
            <p>
              {records.entries.length} of 500 records used. Credits are
              self-reported from your provider.
            </p>
          </div>
          <div className="ce-actions">
            <a
              href="/api/professional/education?format=csv"
              className="btn-quiet"
            >
              Export CSV
            </a>
            <a href="/api/professional/education?format=json">
              Export all data (JSON)
            </a>
          </div>
        </div>
        {records.entries.length > 0 && (
          <label className="ce-record-search" htmlFor="ce-filter">
            Find a saved course
            <input
              id="ce-filter"
              type="search"
              value={query}
              maxLength={180}
              placeholder="Course, provider or category"
              onChange={(event) => {
                setQuery(event.target.value);
                setVisibleCount(20);
              }}
            />
          </label>
        )}
        {records.entries.length > 0 && (
          <p role="status">
            Showing {Math.min(visibleCount, filtered.length)} of{" "}
            {filtered.length} matching records. Exports include all your
            records.
          </p>
        )}
        {!records.entries.length ? (
          <div className="ce-empty">
            <h3>A clear record of what you’ve learned.</h3>
            <p>
              Add a completed course and the credits awarded by its provider.
              Keep certificates in your own secure storage and record a
              reference here.
            </p>
          </div>
        ) : (
          <ol className="ce-records">
            {filtered.slice(0, visibleCount).map((entry) => (
              <li key={entry.id}>
                <div className="ce-record-heading">
                  <h3>{entry.title}</h3>
                  <strong>{entry.credits} credits</strong>
                </div>
                <p>
                  {entry.provider} · {entry.category}
                </p>
                <dl className="ce-facts">
                  <div>
                    <dt>Completed</dt>
                    <dd>
                      <time dateTime={entry.completedOn}>
                        {entry.completedOn}
                      </time>
                    </dd>
                  </div>
                  {entry.expiresOn && (
                    <div>
                      <dt>Expires</dt>
                      <dd>
                        <time dateTime={entry.expiresOn}>
                          {entry.expiresOn}
                        </time>
                      </dd>
                    </div>
                  )}
                  {entry.documentation && (
                    <div>
                      <dt>Documentation reference</dt>
                      <dd>{entry.documentation}</dd>
                    </div>
                  )}
                </dl>
                {entry.notes && <p className="ce-notes">{entry.notes}</p>}
                <div className="ce-actions">
                  {canEdit && (
                    <button
                      type="button"
                      className="btn-quiet"
                      disabled={pending}
                      onClick={() => edit(entry)}
                      aria-label={`Edit ${entry.title}`}
                    >
                      Edit
                    </button>
                  )}
                  {deleteId !== entry.id ? (
                    <button
                      type="button"
                      className="btn-quiet"
                      disabled={pending}
                      onClick={() => setDeleteId(entry.id)}
                      id={`ce-delete-${entry.id}`}
                      aria-label={`Delete ${entry.title}`}
                    >
                      Delete
                    </button>
                  ) : (
                    <>
                      <span>Delete this saved record?</span>
                      <button
                        ref={deleteConfirmation}
                        type="button"
                        className="btn-quiet"
                        disabled={pending}
                        onClick={async () => {
                          if (
                            await save(
                              {
                                action: "delete",
                                id: entry.id,
                                expectedRevision: entry.revision,
                              },
                              "Course record deleted.",
                            )
                          ) {
                            setDeleteId(null);
                            if (editing?.id === entry.id) setEditing(null);
                            heading.current?.focus();
                          }
                        }}
                      >
                        Confirm deletion
                      </button>
                      <button
                        type="button"
                        className="btn-quiet"
                        disabled={pending}
                        onClick={() => setDeleteId(null)}
                      >
                        Keep record
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
        {visibleCount < filtered.length && (
          <button
            type="button"
            className="btn-quiet"
            onClick={() => setVisibleCount((count) => count + 20)}
          >
            Show 20 more records
          </button>
        )}
      </section>
      <div className="ce-workspace">
        <section id="ce-entry" aria-labelledby="ce-entry-title">
          <h2 id="ce-entry-title">
            {editing ? "Edit course record" : "Add a completed course"}
          </h2>
          <p id="ce-privacy">
            Use the credit units shown by your provider. Do not include patient
            information, passwords or private certificate access links. All
            fields are required unless marked optional.
          </p>
          <form
            key={editing?.id ?? "new"}
            ref={entryForm}
            onSubmit={submitEntry}
            aria-describedby="ce-privacy"
          >
            <fieldset disabled={!canEdit || pending} className="ce-fields">
              <legend className="sr-only">Course details</legend>
              <label htmlFor="ce-title">
                Course title
                <input
                  id="ce-title"
                  name="title"
                  required
                  maxLength={180}
                  defaultValue={editing?.title}
                />
              </label>
              <label htmlFor="ce-provider">
                Provider
                <input
                  id="ce-provider"
                  name="provider"
                  required
                  maxLength={180}
                  defaultValue={editing?.provider}
                />
              </label>
              <div className="ce-pair">
                <label htmlFor="ce-completed">
                  Completion date
                  <input
                    id="ce-completed"
                    name="completedOn"
                    type="date"
                    max={today}
                    required
                    defaultValue={editing?.completedOn}
                  />
                </label>
                <label htmlFor="ce-credits">
                  Credits awarded
                  <input
                    id="ce-credits"
                    name="credits"
                    type="number"
                    min="0.01"
                    max="1000"
                    step="0.01"
                    required
                    defaultValue={editing?.credits}
                  />
                </label>
              </div>
              <label htmlFor="ce-category">
                Credit category or type
                <input
                  id="ce-category"
                  name="category"
                  required
                  maxLength={100}
                  defaultValue={editing?.category}
                  placeholder="As listed by your provider"
                />
              </label>
              <label htmlFor="ce-documentation">
                Documentation reference (optional)
                <input
                  id="ce-documentation"
                  name="documentation"
                  maxLength={500}
                  defaultValue={editing?.documentation}
                  placeholder="Certificate filename or your own filing reference"
                />
              </label>
              <label htmlFor="ce-expires">
                Credit expiration date (optional)
                <input
                  id="ce-expires"
                  name="expiresOn"
                  type="date"
                  defaultValue={editing?.expiresOn ?? ""}
                />
              </label>
              <label htmlFor="ce-notes">
                Notes (optional)
                <textarea
                  id="ce-notes"
                  name="notes"
                  rows={3}
                  maxLength={2000}
                  defaultValue={editing?.notes}
                />
              </label>
              <div className="ce-actions">
                <button className="btn" type="submit">
                  {editing ? "Save changes" : "Save course"}
                </button>
                {editing && (
                  <button
                    className="btn-quiet"
                    type="button"
                    onClick={() => {
                      setEditing(null);
                      createId.current = null;
                      heading.current?.focus();
                    }}
                  >
                    Cancel edit
                  </button>
                )}
              </div>
            </fieldset>
          </form>
        </section>
        <section id="ce-renewal" aria-labelledby="ce-renewal-title">
          <h2 id="ce-renewal-title">Your renewal target</h2>
          <p>
            Set one personal tracking cycle using requirements you have checked
            with your credentialing body or licensing board. LungLearn does not
            verify eligibility or category requirements.
          </p>
          {summary && records.plan && (
            <div className="ce-summary">
              <h3>{records.plan.label}</h3>
              <p>
                <strong>
                  {summary.completed} / {records.plan.requiredCredits}
                </strong>{" "}
                credits tallied · {summary.remaining} remaining to your target
              </p>
              <p>
                {summary.overdue ? "Renewal date has passed" : "Renewal date"}:{" "}
                {records.plan.renewsOn}
              </p>
              <p>
                Includes {summary.included} completed{" "}
                {summary.included === 1 ? "course" : "courses"} within your
                cycle whose credits do not expire before renewal. Categories,
                provider acceptance and carryover are not validated.
              </p>
              <p>Requirement reference: {records.plan.source}</p>
            </div>
          )}
          <form key={records.plan?.revision ?? 0} onSubmit={submitPlan}>
            <fieldset disabled={!canEdit || pending} className="ce-fields">
              <legend className="sr-only">Personal renewal target</legend>
              <label htmlFor="ce-label">
                Credential / jurisdiction label
                <input
                  id="ce-label"
                  name="label"
                  maxLength={180}
                  required
                  defaultValue={records.plan?.label}
                />
              </label>
              <div className="ce-pair">
                <label htmlFor="ce-start">
                  Cycle starts
                  <input
                    id="ce-start"
                    name="startsOn"
                    type="date"
                    required
                    defaultValue={records.plan?.startsOn}
                  />
                </label>
                <label htmlFor="ce-renews">
                  Renewal date
                  <input
                    id="ce-renews"
                    name="renewsOn"
                    type="date"
                    required
                    defaultValue={records.plan?.renewsOn}
                  />
                </label>
              </div>
              <label htmlFor="ce-required">
                Target credits
                <input
                  id="ce-required"
                  name="requiredCredits"
                  type="number"
                  min="0.01"
                  max="1000"
                  step="0.01"
                  required
                  defaultValue={records.plan?.requiredCredits}
                />
              </label>
              <label htmlFor="ce-source">
                Requirement source and date checked
                <textarea
                  id="ce-source"
                  name="source"
                  maxLength={500}
                  rows={3}
                  required
                  defaultValue={records.plan?.source}
                  placeholder="Official source or document and when you verified it"
                />
              </label>
              <button className="btn" type="submit">
                Save renewal target
              </button>
            </fieldset>
          </form>
          {records.plan && (
            <div className="ce-actions">
              {!planDelete ? (
                <button
                  className="btn-quiet"
                  type="button"
                  disabled={pending}
                  id="ce-remove-target"
                  onClick={() => setPlanDelete(true)}
                >
                  Remove target
                </button>
              ) : (
                <>
                  <button
                    ref={targetConfirmation}
                    className="btn-quiet"
                    type="button"
                    disabled={pending}
                    onClick={async () => {
                      if (
                        await save(
                          {
                            action: "deletePlan",
                            id: records.plan!.id,
                            expectedRevision: records.plan!.revision,
                          },
                          "Renewal target removed. Course records retained.",
                        )
                      ) {
                        setPlanDelete(false);
                        planCreateId.current = null;
                      }
                    }}
                  >
                    Confirm removal
                  </button>
                  <button
                    className="btn-quiet"
                    type="button"
                    disabled={pending}
                    onClick={() => setPlanDelete(false)}
                  >
                    Keep target
                  </button>
                </>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

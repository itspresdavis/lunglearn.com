"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import styles from "./patient-reading.module.css";

const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

export function CopyVisitQuestions({ text }: { text: string }) {
  const [result, setResult] = useState<"copied" | "fallback" | null>(null);
  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
  const field = useRef<HTMLTextAreaElement>(null);
  const selectFallback = useCallback((element: HTMLTextAreaElement | null) => {
    field.current = element;
    element?.focus();
    element?.select();
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult("copied");
    } catch {
      setResult("fallback");
      selectFallback(field.current);
    }
  }

  return (
    <div className={`${styles.copyVisit} no-print`}>
      <div className={styles.copyVisitControls}>
        <button
          className="btn-quiet"
          type="button"
          disabled={!ready}
          onClick={copy}
        >
          Copy visit questions
        </button>
        <span role="status">
          {result === "copied" && "Visit questions copied."}
          {result === "fallback" && "Select and copy the text below."}
        </span>
      </div>
      {result === "fallback" && (
        <label className={styles.copyVisitFallback}>
          Visit questions to copy
          <textarea ref={selectFallback} rows={6} readOnly value={text} />
        </label>
      )}
    </div>
  );
}

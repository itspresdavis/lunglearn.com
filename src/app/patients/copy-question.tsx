"use client";

import { useState } from "react";
import styles from "./patient-reading.module.css";

export function CopyQuestion({ question }: { question: string }) {
  const [message, setMessage] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(question);
      setMessage("Question copied.");
    } catch {
      setMessage("Select the question text to copy it.");
    }
  }

  return (
    <div className={`${styles.copyQuestion} no-print`}>
      <button className="btn-quiet" type="button" onClick={copy}>
        Copy this question
      </button>
      <span role="status">{message}</span>
    </div>
  );
}

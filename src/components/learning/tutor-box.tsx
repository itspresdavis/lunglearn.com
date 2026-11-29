"use client";

import { useState } from "react";

export function TutorBox() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [passages, setPassages] = useState<{ title: string; href: string }[]>(
    [],
  );
  return (
    <form
      className="card"
      onSubmit={async (event) => {
        event.preventDefault();
        const response = await fetch("/api/tutor", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ question }),
        });
        const data = (await response.json()) as {
          answer?: string;
          error?: string;
          passages?: { title: string; href: string }[];
        };
        setAnswer(data.answer || data.error || "No response.");
        setPassages(data.passages ?? []);
      }}
    >
      <label className="field">
        Question
        <textarea
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          required
          minLength={8}
        />
      </label>
      <button className="btn" type="submit">
        Ask
      </button>
      {answer ? <p>{answer}</p> : null}
      <ul>
        {passages.map((passage) => (
          <li key={passage.href}>
            <a href={passage.href}>{passage.title}</a>
          </li>
        ))}
      </ul>
    </form>
  );
}

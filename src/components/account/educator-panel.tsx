"use client";

import { useState } from "react";

export function EducatorPanel() {
  const [message, setMessage] = useState("");
  const [rooms, setRooms] = useState<
    {
      id: string;
      name: string;
      code?: string;
      enrollments: number;
      assignments: { title: string; href: string }[];
    }[]
  >([]);
  async function load() {
    const response = await fetch("/api/educators");
    if (!response.ok) {
      setMessage("Sign in to use classrooms.");
      return;
    }
    const data = (await response.json()) as { classrooms: typeof rooms };
    setRooms(data.classrooms);
  }
  return (
    <section className="card">
      <h2>Classrooms</h2>
      <button type="button" className="btn-quiet" onClick={() => void load()}>
        Refresh
      </button>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const response = await fetch("/api/educators", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ action: "create", name: form.get("name") }),
          });
          const data = (await response.json()) as {
            error?: string;
            room?: { code: string };
          };
          setMessage(
            data.room
              ? `Classroom code ${data.room.code}`
              : data.error || "The classroom was not created.",
          );
          await load();
        }}
      >
        <label className="field">
          New classroom
          <input name="name" required />
        </label>
        <button className="btn" type="submit">
          Create
        </button>
      </form>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const response = await fetch("/api/educators", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ action: "join", code: form.get("code") }),
          });
          const data = (await response.json()) as { error?: string };
          setMessage(
            response.ok ? "Joined." : data.error || "That code did not match.",
          );
          await load();
        }}
      >
        <label className="field">
          Join with a code
          <input name="code" required />
        </label>
        <button className="btn-quiet" type="submit">
          Join
        </button>
      </form>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const response = await fetch("/api/educators", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              action: "assign",
              classroomId: form.get("classroomId"),
              title: form.get("title"),
              href: form.get("href"),
              dueOn: form.get("dueOn"),
            }),
          });
          const data = (await response.json()) as { error?: string };
          setMessage(
            response.ok
              ? "Assignment saved."
              : data.error || "The assignment was not saved.",
          );
          await load();
        }}
      >
        <label className="field">
          Classroom id
          <input name="classroomId" required />
        </label>
        <label className="field">
          Assignment title
          <input name="title" required />
        </label>
        <label className="field">
          Lung Learn path
          <input
            name="href"
            placeholder="/academy/foundations/what-respiratory-therapy-studies"
            required
          />
        </label>
        <label className="field">
          Due date
          <input name="dueOn" type="date" />
        </label>
        <button className="btn" type="submit">
          Assign
        </button>
      </form>
      <ul>
        {rooms.map((room) => (
          <li key={room.id}>
            {room.name}
            {room.code ? ` · code ${room.code}` : ""} · {room.enrollments}{" "}
            people · id {room.id}
            <ul>
              {room.assignments.map((assignment) => (
                <li key={assignment.href}>
                  {assignment.title} ({assignment.href})
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      {message ? <p>{message}</p> : null}
    </section>
  );
}

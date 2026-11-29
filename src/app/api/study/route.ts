import { apiHandler } from "@/server/api-handler";
import { readBody } from "@/server/request-body";
import { schemas } from "@/server/request-schemas";
import { NextResponse } from "next/server";
import { lessonByKey } from "@/content/curriculum";
import { questions } from "@/content/questions";
import { sameOrigin } from "@/lib/http";
import { reviewCard, type ReviewGrade } from "@/lib/srs";
import { currentSession } from "@/lib/session";
import { getStore } from "@/server/runtime-store";

export const GET = apiHandler(async function GET() {
  const session = await currentSession();
  if (!session)
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const store = getStore();
  const [notes, bookmarks, cards, progress] = await Promise.all([
    store.notesFor(session.user.id),
    store.bookmarksFor(session.user.id),
    store.flashcardsFor(session.user.id),
    store.progressFor(session.user.id),
  ]);
  return NextResponse.json({ notes, bookmarks, cards, progress });
});

export const POST = apiHandler(async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json(
      { error: "Cross-site request rejected." },
      { status: 403 },
    );
  const session = await currentSession();
  if (!session)
    return NextResponse.json(
      { error: "Sign in to use the study desk." },
      { status: 401 },
    );
  const parsed = await readBody(request, schemas.study);
  if (parsed.response) return parsed.response;
  const body = parsed.data;
  const store = getStore();
  if (!(await store.consumeRate(`study:${session.user.id}`, 120, 60_000)))
    return NextResponse.json(
      { error: "Study save limit reached. Please wait a minute." },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  const today = new Date().toISOString().slice(0, 10);
  if (body?.action === "note" && body.title && body.body) {
    await store.addNote(
      session.user.id,
      body.title.slice(0, 160),
      body.body.slice(0, 8000),
    );
    return NextResponse.json({ ok: true });
  }
  if (body?.action === "bookmark" && body.href?.startsWith("/") && body.title) {
    await store.addBookmark(
      session.user.id,
      body.href.slice(0, 300),
      body.title.slice(0, 180),
    );
    return NextResponse.json({ ok: true });
  }
  if (body?.action === "card" && body.front && body.back) {
    const result = await store.addFlashcards(
      session.user.id,
      [
        {
          front: body.front,
          back: body.back,
          sourceHref: body.sourceHref ?? null,
        },
      ],
      today,
    );
    return NextResponse.json({ ok: true, ...result });
  }
  if (body?.action === "cards" && Array.isArray(body.cards)) {
    const cards = body.cards.flatMap((card) =>
      card && typeof card.front === "string" && typeof card.back === "string"
        ? [
            {
              front: card.front,
              back: card.back,
              sourceHref:
                typeof card.sourceHref === "string" ? card.sourceHref : null,
            },
          ]
        : [],
    );
    if (!cards.length)
      return NextResponse.json(
        { error: "Add at least one card." },
        { status: 400 },
      );
    const result = await store.addFlashcards(session.user.id, cards, today);
    return NextResponse.json({ ok: true, ...result });
  }
  if (
    body?.action === "review" &&
    body.cardId &&
    typeof body.grade === "number" &&
    body.grade >= 0 &&
    body.grade <= 5
  ) {
    const card = (await store.flashcardsFor(session.user.id)).find(
      (item) => item.id === body.cardId,
    );
    if (!card)
      return NextResponse.json({ error: "Card not found." }, { status: 404 });
    const next = reviewCard(card, body.grade as ReviewGrade, today);
    await store.updateFlashcard(session.user.id, card.id, next);
    return NextResponse.json({ ok: true, card: next });
  }
  if (body?.action === "practice" && Array.isArray(body.items)) {
    const items = body.items.flatMap((item) => {
      if (!item || typeof item.questionId !== "string") return [];
      const question = questions.find((entry) => entry.id === item.questionId);
      if (!question) return [];
      return [
        {
          questionId: question.id,
          topic: question.topic,
          missed: item.missed === true,
        },
      ];
    });
    if (!items.length)
      return NextResponse.json(
        { error: "No practice items matched the library." },
        { status: 400 },
      );
    await store.recordPractice(session.user.id, items);
    return NextResponse.json({ ok: true });
  }
  if (body?.action === "complete" && body.lessonSlug) {
    const lessonSlug = body.lessonSlug.slice(0, 120);
    if (!lessonByKey(lessonSlug))
      return NextResponse.json(
        { error: "That lesson is not in the academy." },
        { status: 400 },
      );
    await store.completeLesson(session.user.id, lessonSlug);
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Unknown study action." }, { status: 400 });
});

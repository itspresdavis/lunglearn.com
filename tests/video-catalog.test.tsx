import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { GET } from "@/app/api/lesson-video/route";
import { EducationalVideo } from "@/components/learning/educational-video";
import { educationalVideoCandidates } from "@/content/educational-video-candidates";
import { educationalVideos } from "@/content/educational-videos";
import type { EditorialRecord } from "@/lib/editorial";
import {
  VIDEO_LEASE_MS,
  type EducationalVideo as VideoRecord,
  isVideoPublic,
  publicVideosForLesson,
  videoLease,
  videoReviewSnapshot,
  youtubeEmbedUrl,
  youtubeWatchUrl,
} from "@/lib/video-catalog";
import nextConfig from "../next.config";

const now = new Date("2026-12-03T12:00:00Z");
const editorial: EditorialRecord = {
  status: "published",
  version: 1,
  contentClass: "clinical_education",
  author: "Test fixture",
  reviewer: {
    name: "Test-only reviewer",
    credentials: "Fixture credentials",
    verifiedOn: "2026-11-22",
  },
  reviewedOn: "2026-11-22",
  reviewedVersion: 1,
  reviewEvidenceUrl: "https://example.org/review",
  reviewDueOn: "2027-01-01",
  publishedOn: "2026-11-22",
  corrections: [],
};
const references = [
  {
    title: "Fixture",
    source: "Example Organization",
    url: "https://example.org/source",
  },
];
const lesson = {
  course: "example-course",
  slug: "example-lesson",
  blocks: [{ id: "durable-block" }],
  editorial,
  references,
};
const channelId = "UCaaaaaaaaaaaaaaaaaaaaaa";
const placement = {
  videoId: "test-video",
  lessonId: "example-course/example-lesson",
  blockId: "durable-block",
};

function approved(): VideoRecord {
  const record: VideoRecord = {
    id: placement.videoId,
    youtubeId: "TESTVIDEO01",
    title: "A test supplement",
    creatorName: "Test channel",
    channelId,
    channelUrl: `https://www.youtube.com/channel/${channelId}`,
    sourceOrganization: "Example Organization",
    sourceClassification: "academic",
    publishedOn: "2026-11-01",
    durationSeconds: 120,
    audiences: ["student"],
    subject: "Example",
    difficulty: "introductory",
    language: "en",
    captions: "verified",
    annotation: "This teaching note is only test data.",
    learningObjectives: ["Recognize a test fixture"],
    lessonPlacements: [
      {
        lessonId: placement.lessonId,
        afterBlockId: placement.blockId,
        lessonVersion: 1,
      },
    ],
    topicIds: [],
    relatedActivities: [],
    references,
    limitations: "Used only for tests.",
    commercialDisclosure: "Test fixture has no commercial sponsor.",
    recallQuestion: "What does this demonstrate?",
    recallAnswer: "A test fixture.",
    availability: "verified",
    sourceVerifiedOn: "2026-11-20",
    availabilityCheckedOn: "2026-11-22",
    availabilityExpiresOn: "2026-12-31",
    reviewedSnapshot: null,
    completeViewingConfirmed: true,
    editorial: { ...editorial },
  };
  return { ...record, reviewedSnapshot: videoReviewSnapshot(record) };
}

describe("video publication and expiry", () => {
  it("requires a published lesson and a stable placement in that lesson", () => {
    expect(publicVideosForLesson([approved()], lesson, now)).toHaveLength(1);
    expect(
      publicVideosForLesson(
        [approved()],
        { ...lesson, blocks: [{ id: "other" }] },
        now,
      ),
    ).toEqual([]);
    expect(
      publicVideosForLesson(
        [approved()],
        {
          ...lesson,
          editorial: { ...editorial, status: "clinical_review_required" },
        },
        now,
      ),
    ).toEqual([]);
    const revised = { ...editorial, version: 2, reviewedVersion: 2 };
    expect(
      publicVideosForLesson(
        [approved()],
        { ...lesson, editorial: revised },
        now,
      ),
    ).toEqual([]);
  });

  it.each([
    { completeViewingConfirmed: false },
    { availability: "withdrawn" },
    { annotation: "changed reviewed teaching" },
    { recallAnswer: "changed reviewed answer" },
    { editorial: { status: "archived" } },
    { editorial: { version: 2 } },
  ])(
    "fails closed after a withdrawal, changed review context, or incomplete record %#",
    (changes) => {
      const record = approved();
      const altered = {
        ...record,
        ...changes,
        editorial: {
          ...editorial,
          ...("editorial" in changes ? changes.editorial : {}),
        },
      } as VideoRecord;
      expect(isVideoPublic(altered, now)).toBe(false);
      expect(videoLease(altered, now)).toBeNull();
    },
  );

  it("leases only the public fields and never extends a UTC review deadline", () => {
    expect(videoLease(approved(), now)).toMatchObject({
      validForMs: VIDEO_LEASE_MS,
      video: { id: placement.videoId, captions: "verified" },
    });
    expect(videoLease(approved(), now)?.video).not.toHaveProperty("editorial");
    expect(videoLease(approved(), now)?.video).not.toHaveProperty(
      "reviewedSnapshot",
    );
    expect(
      videoLease(approved(), new Date("2026-12-31T23:59:59.500Z"))?.validForMs,
    ).toBe(500);
    expect(videoLease(approved(), new Date("2027-01-01T00:00:00Z"))).toBeNull();
    expect(
      videoLease(approved(), new Date("2026-12-03T23:59:59.750Z"), "2026-12-04")
        ?.validForMs,
    ).toBe(250);
    const expiresFirst = { ...approved(), availabilityExpiresOn: "2026-12-03" };
    expect(
      videoLease(expiresFirst, new Date("2026-12-03T23:59:59.900Z"))
        ?.validForMs,
    ).toBe(100);
    expect(
      videoLease(expiresFirst, new Date("2026-12-04T00:00:00Z")),
    ).toBeNull();
  });
});

describe("public boundary", () => {
  it("holds distinct discovered records outside the public catalog", () => {
    const ids = educationalVideoCandidates.map(({ youtubeId }) => youtubeId);
    expect(ids.length).toBeGreaterThanOrEqual(25);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => !!youtubeWatchUrl(id))).toBe(true);
    expect(
      educationalVideoCandidates.every(({ state }) => state === "discovered"),
    ).toBe(true);
    expect(educationalVideos).toEqual([]);
  });

  it("does not prerender the player, an annotation, or any third-party element", () => {
    expect(renderToStaticMarkup(<EducationalVideo {...placement} />)).toBe("");
  });

  it("omits an unapproved supplement from the route and opts out of response caching", async () => {
    const params = new URLSearchParams({
      videoId: "how-breathing-works",
      lessonId: "cardiopulmonary/mechanics-of-breathing",
      blockId: "quiet-breath-pressure-gradient",
    });
    const response = GET(
      new Request(`https://lunglearn.com/api/lesson-video?${params}`),
    );
    expect(response.status).toBe(404);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.text()).toBe("");
  });

  it("constructs only a valid privacy-enhanced, non-autoplay URL", async () => {
    expect(youtubeEmbedUrl("dXHkCDohf70")).toBe(
      "https://www.youtube-nocookie.com/embed/dXHkCDohf70?autoplay=0",
    );
    expect(youtubeEmbedUrl("../redirect")).toBeNull();
    const routes = await nextConfig.headers?.();
    expect(
      routes
        ?.flatMap(({ headers }) => headers)
        .find(({ key }) => key === "Content-Security-Policy")?.value,
    ).toContain("frame-src https://www.youtube-nocookie.com;");
  });
});

import { describe, expect, it } from "vitest";
import { educationalVideos } from "@/content/educational-videos";
import { getLesson } from "@/content/curriculum";
import { queryCatalog, videoSearchDocuments } from "@/lib/catalog";
import {
  isValidYouTubeId,
  isVideoPublic,
  publicVideosForLesson,
  videoReviewSnapshot,
  youtubeChannelUrl,
  youtubeEmbedUrl,
  youtubeWatchUrl,
  type EducationalVideo,
} from "@/lib/video-catalog";

// Synthetic test fixture only: no claim that this identifies a real video or reviewer.
function reviewedFixture(): EducationalVideo {
  const fixture: EducationalVideo = {
    id: "synthetic-video",
    youtubeId: "aBcDeFg_123",
    title: "A fictional educational video",
    creatorName: "Fictional creator",
    channelId: "UCabcdefghijklmnopqrstuv",
    channelUrl: "https://www.youtube.com/channel/UCabcdefghijklmnopqrstuv",
    sourceOrganization: "Fictional source",
    sourceClassification: "academic",
    publishedOn: "2024-01-01",
    durationSeconds: 120,
    audiences: ["student"],
    subject: "Respiratory mechanics",
    difficulty: "introductory",
    language: "en",
    captions: "verified",
    annotation: "Compare pressure and flow.",
    learningObjectives: ["Explain pressure and flow."],
    lessonPlacements: [
      {
        lessonId: "cardiopulmonary/mechanics-of-breathing",
        afterBlockIndex: 1,
      },
    ],
    topicIds: ["ventilation"],
    relatedActivities: [{ title: "Lab", href: "/practice/ventilation" }],
    references: [
      {
        title: "Fictional reference",
        source: "Example",
        url: "https://example.org/reference",
      },
    ],
    limitations: "An educational model.",
    commercialDisclosure: "No commercial relationship reported.",
    availability: "verified",
    sourceVerifiedOn: "2026-11-01",
    availabilityCheckedOn: "2026-12-01",
    availabilityExpiresOn: "2026-12-31",
    reviewedSnapshot: null,
    completeViewingConfirmed: true,
    editorial: {
      status: "published",
      version: 1,
      reviewedVersion: 1,
      contentClass: "clinical_education",
      author: "Fictional author",
      reviewer: {
        name: "Fictional reviewer",
        credentials: "RRT",
        verifiedOn: "2026-11-01",
      },
      reviewedOn: "2026-11-02",
      reviewDueOn: "2027-11-02",
      reviewEvidenceUrl: "https://example.org/review",
      publishedOn: "2026-11-03",
      corrections: [],
    },
  };
  return { ...fixture, reviewedSnapshot: videoReviewSnapshot(fixture) };
}

const now = new Date("2026-12-02T12:00:00Z");

describe("educational video identity", () => {
  it("constructs only official player, watch, and channel URLs from validated IDs", () => {
    expect(youtubeEmbedUrl("aBcDeFg_123")).toBe(
      "https://www.youtube-nocookie.com/embed/aBcDeFg_123?autoplay=0",
    );
    expect(youtubeWatchUrl("aBcDeFg_123")).toBe(
      "https://www.youtube.com/watch?v=aBcDeFg_123",
    );
    expect(youtubeChannelUrl("UCabcdefghijklmnopqrstuv")).toBe(
      "https://www.youtube.com/channel/UCabcdefghijklmnopqrstuv",
    );
    for (const invalid of [
      "",
      "abc",
      "aBcDeFg_123?autoplay=1",
      "<iframe />",
      "https://example.com/a",
      "aBcDeFg_123\n",
    ]) {
      expect(isValidYouTubeId(invalid)).toBe(false);
      expect(youtubeEmbedUrl(invalid)).toBeNull();
      expect(youtubeWatchUrl(invalid)).toBeNull();
    }
    expect(youtubeChannelUrl("https://attacker.invalid/")).toBeNull();
  });
});

describe("clinical publication guard", () => {
  it("requires a reviewed publication with current verified source and availability", () => {
    const video = reviewedFixture();
    expect(isVideoPublic(video, now)).toBe(true);
    for (const status of [
      "draft",
      "source_verification_required",
      "clinical_review_required",
      "changes_requested",
      "approved",
      "review_overdue",
      "archived",
    ] as const) {
      expect(
        isVideoPublic(
          { ...video, editorial: { ...video.editorial, status } },
          now,
        ),
      ).toBe(false);
    }
    for (const availability of [
      "unverified",
      "unavailable",
      "withdrawn",
    ] as const) {
      expect(isVideoPublic({ ...video, availability }, now)).toBe(false);
    }
    expect(
      isVideoPublic({ ...video, availabilityExpiresOn: "2026-12-01" }, now),
    ).toBe(false);
    expect(
      isVideoPublic({ ...video, availabilityCheckedOn: "2026-12-03" }, now),
    ).toBe(false);
    expect(isVideoPublic({ ...video, sourceVerifiedOn: null }, now)).toBe(
      false,
    );
    expect(
      isVideoPublic(
        { ...video, editorial: { ...video.editorial, reviewer: null } },
        now,
      ),
    ).toBe(false);
    expect(
      isVideoPublic(
        { ...video, editorial: { ...video.editorial, reviewedVersion: 0 } },
        now,
      ),
    ).toBe(false);
  });

  it("invalidates human approval when video identity, teaching context or placement changes", () => {
    const video = reviewedFixture();
    expect(isVideoPublic({ ...video, youtubeId: "zBcDeFg_123" }, now)).toBe(
      false,
    );
    expect(
      isVideoPublic(
        { ...video, annotation: "Different teaching context." },
        now,
      ),
    ).toBe(false);
    expect(
      isVideoPublic(
        {
          ...video,
          lessonPlacements: [
            {
              lessonId: "cardiopulmonary/mechanics-of-breathing",
              afterBlockIndex: 3,
            },
          ],
        },
        now,
      ),
    ).toBe(false);
    expect(
      isVideoPublic(
        {
          ...video,
          references: [
            { title: "Changed", source: "Example", url: "https://example.org" },
          ],
        },
        now,
      ),
    ).toBe(false);
  });

  it("rejects unsafe metadata even when a matching snapshot is supplied", () => {
    const video = reviewedFixture();
    for (const candidate of [
      { ...video, channelUrl: "https://attacker.invalid/channel" },
      {
        ...video,
        relatedActivities: [{ title: "External", href: "//attacker.invalid" }],
      },
      {
        ...video,
        lessonPlacements: [{ lessonId: "../../admin", afterBlockIndex: 0 }],
      },
      {
        ...video,
        lessonPlacements: [{ lessonId: "course/lesson", afterBlockIndex: -1 }],
      },
      { ...video, durationSeconds: NaN },
      { ...video, id: "bad/../id" },
    ]) {
      expect(
        isVideoPublic(
          { ...candidate, reviewedSnapshot: videoReviewSnapshot(candidate) },
          now,
        ),
      ).toBe(false);
    }
  });

  it("associates an approved supplement only with its specified lesson", () => {
    const video = reviewedFixture();
    expect(
      publicVideosForLesson(
        [video],
        "cardiopulmonary/mechanics-of-breathing",
        now,
      ),
    ).toEqual([video]);
    expect(publicVideosForLesson([video], "other/lesson", now)).toEqual([]);
    expect(
      publicVideosForLesson(
        [{ ...video, availability: "withdrawn" }],
        "cardiopulmonary/mechanics-of-breathing",
        now,
      ),
    ).toEqual([]);
  });

  it("keeps catalog identities unique and places each item within a real lesson", () => {
    const ids = educationalVideos.map((video) => video.id);
    const youtubeIds = educationalVideos.map((video) => video.youtubeId);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(youtubeIds).size).toBe(youtubeIds.length);
    for (const video of educationalVideos) {
      expect(isValidYouTubeId(video.youtubeId)).toBe(true);
      expect(video.lessonPlacements.length).toBeGreaterThan(0);
      for (const placement of video.lessonPlacements) {
        const parts = placement.lessonId.split("/");
        expect(parts).toHaveLength(2);
        const lesson = getLesson(parts[0], parts[1]);
        expect(lesson).toBeDefined();
        expect(placement.afterBlockIndex).toBeGreaterThanOrEqual(0);
        expect(placement.afterBlockIndex).toBeLessThan(
          lesson?.blocks.length ?? 0,
        );
      }
      if (video.editorial.status !== "published") {
        expect(isVideoPublic(video, now)).toBe(false);
      }
    }
  });
  it("discovers only eligible videos at query time and links to their lesson", () => {
    const video = reviewedFixture();
    const hits = queryCatalog(
      "fictional educational video",
      Infinity,
      [video],
      now,
    );
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({
      id: "video-synthetic-video",
      type: "Video supplement",
      href: "/academy/cardiopulmonary/mechanics-of-breathing#video-synthetic-video",
      access: "free",
    });
    expect(hits[0].excerpt).toContain("YouTube video by Fictional creator");
    expect(
      queryCatalog(
        "fictional educational video",
        Infinity,
        [video],
        new Date("2027-01-01T00:00:00Z"),
      ),
    ).toEqual([]);
    for (const availability of [
      "unverified",
      "unavailable",
      "withdrawn",
    ] as const) {
      expect(
        queryCatalog(
          "fictional educational video",
          Infinity,
          [{ ...video, availability }],
          now,
        ),
      ).toEqual([]);
    }
    expect(
      queryCatalog(
        "fictional educational video",
        Infinity,
        [
          {
            ...video,
            editorial: {
              ...video.editorial,
              status: "clinical_review_required",
            },
          },
        ],
        now,
      ),
    ).toEqual([]);
  });

  it("keeps original learning results ahead of video supplements", () => {
    const video = reviewedFixture();
    const hits = queryCatalog("pressure", Infinity, [video], now);
    const videoIndex = hits.findIndex(
      (hit) => hit.id === "video-synthetic-video",
    );
    const lessonIndex = hits.findIndex(
      (hit) => hit.id === "lesson-mechanics-of-breathing",
    );
    expect(videoIndex).toBeGreaterThan(0);
    expect(lessonIndex).toBeGreaterThanOrEqual(0);
    expect(lessonIndex).toBeLessThan(videoIndex);
  });

  it("does not surface links to nonexistent or invalid lesson placements", () => {
    const video = reviewedFixture();
    for (const placement of [
      { lessonId: "missing/lesson", afterBlockIndex: 0 },
      {
        lessonId: "cardiopulmonary/mechanics-of-breathing",
        afterBlockIndex: 99999,
      },
    ]) {
      const candidate = { ...video, lessonPlacements: [placement] };
      candidate.reviewedSnapshot = videoReviewSnapshot(candidate);
      expect(isVideoPublic(candidate, now)).toBe(true);
      expect(videoSearchDocuments([candidate], now)).toEqual([]);
    }
  });
});

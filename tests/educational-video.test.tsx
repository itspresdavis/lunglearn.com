import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { EducationalVideo } from "@/components/learning/educational-video";
import {
  isPlayerCurrent,
  YouTubePlayerView,
} from "@/components/learning/youtube-player";
import {
  videoReviewSnapshot,
  type EducationalVideo as Video,
} from "@/lib/video-catalog";

// Entirely fictional fixture: neither the channel nor the reviewer is asserted to exist.
function fixture(): Video {
  const item: Video = {
    id: "fictional",
    youtubeId: "aBcDeFg_123",
    title: "Fictional anatomy demonstration",
    creatorName: "Example educator",
    channelId: "UCabcdefghijklmnopqrstuv",
    channelUrl: "https://www.youtube.com/channel/UCabcdefghijklmnopqrstuv",
    sourceOrganization: "Example institution",
    sourceClassification: "academic",
    publishedOn: "2020-01-01",
    durationSeconds: 125,
    audiences: ["student"],
    subject: "Anatomy",
    difficulty: "introductory",
    language: "en",
    captions: "unverified",
    annotation: "Compare the structures with the illustration.",
    learningObjectives: ["Identify a structure."],
    lessonPlacements: [{ lessonId: "course/lesson", afterBlockIndex: 0 }],
    topicIds: [],
    relatedActivities: [{ title: "Open the atlas", href: "/atlas" }],
    references: [
      {
        title: "Example source",
        source: "Example",
        url: "https://example.org",
      },
    ],
    limitations: "This is a fictional teaching example.",
    commercialDisclosure: "Manufacturer demonstration; commercial source.",
    availability: "verified",
    sourceVerifiedOn: "2020-01-01",
    availabilityCheckedOn: "2020-01-01",
    availabilityExpiresOn: "2099-01-01",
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
        verifiedOn: "2020-01-01",
      },
      reviewedOn: "2020-01-01",
      reviewDueOn: "2099-01-01",
      reviewEvidenceUrl: "https://example.org/review",
      publishedOn: "2020-01-01",
      corrections: [],
    },
  };
  return { ...item, reviewedSnapshot: videoReviewSnapshot(item) };
}

const handlers = { onLoad: () => {}, onDisconnect: () => {} };

describe("educational video player", () => {
  it("starts with an explanatory button and no third-party iframe or image", () => {
    const html = renderToStaticMarkup(
      <YouTubePlayerView
        youtubeId="aBcDeFg_123"
        title="Example"
        loaded={false}
        {...handlers}
      />,
    );
    expect(html).toContain("Load YouTube player");
    expect(html).toContain("Playback starts only when you choose");
    expect(html).not.toContain("<iframe");
    expect(html).not.toContain("<img");
    expect(html).not.toContain("youtube.com/");
    expect(html).not.toContain("youtube-nocookie.com/");
  });

  it("loads only the official privacy-enhanced player with native controls and no autoplay", () => {
    const html = renderToStaticMarkup(
      <YouTubePlayerView
        youtubeId="aBcDeFg_123"
        title="Example"
        loaded
        {...handlers}
      />,
    );
    expect(html).toContain(
      'src="https://www.youtube-nocookie.com/embed/aBcDeFg_123?autoplay=0"',
    );
    expect(html).toContain('title="YouTube video: Example"');
    expect(html).toContain('referrerPolicy="strict-origin-when-cross-origin"');
    expect(html).toContain("allowFullScreen");
    expect(html).toContain("Disconnect YouTube player");
    expect(html).not.toContain("autoplay=1");
    expect(html).not.toContain("controls=0");
    expect(html).not.toContain("playVideo");
  });

  it("fails closed at the review deadline and after the last available day", () => {
    const date = (value: string) => new Date(value);
    expect(
      isPlayerCurrent("2026-12-03", "2026-12-02", date("2026-12-02T23:59:59Z")),
    ).toBe(true);
    expect(
      isPlayerCurrent("2026-12-03", "2026-12-31", date("2026-12-03T00:00:00Z")),
    ).toBe(false);
    expect(
      isPlayerCurrent("2026-12-31", "2026-12-02", date("2026-12-03T00:00:00Z")),
    ).toBe(false);
    expect(
      isPlayerCurrent("2026-02-30", "2026-12-31", date("2026-01-01T00:00:00Z")),
    ).toBe(false);
    expect(
      isPlayerCurrent("", "2026-12-31", date("2026-01-01T00:00:00Z")),
    ).toBe(false);
    const html = renderToStaticMarkup(
      <YouTubePlayerView
        youtubeId="aBcDeFg_123"
        title="Example"
        loaded={false}
        expired
        {...handlers}
      />,
    );
    expect(html).toContain("awaiting another review");
    expect(html).not.toContain("<iframe");
    expect(html).not.toContain("Load YouTube player");
  });

  it("refuses malformed IDs even in the loaded state", () => {
    for (const youtubeId of [
      "https://evil.example/",
      "aBcDeFg_123?autoplay=1",
      '<iframe src="//evil.example">',
    ]) {
      expect(
        renderToStaticMarkup(
          <YouTubePlayerView
            youtubeId={youtubeId}
            title="Example"
            loaded
            {...handlers}
          />,
        ),
      ).toBe("");
    }
  });

  it("renders attribution, context, commercial disclosure and the original links only for reviewed material", () => {
    const video = fixture();
    const html = renderToStaticMarkup(<EducationalVideo video={video} />);
    expect(html).toContain("Fictional anatomy demonstration");
    expect(html).toContain("Video by Example educator on YouTube");
    expect(html).toContain("2:05");
    expect(html).toContain("Manufacturer demonstration; commercial source.");
    expect(html).toContain(
      'href="https://www.youtube.com/watch?v=aBcDeFg_123"',
    );
    expect(html).toContain(
      'href="https://www.youtube.com/channel/UCabcdefghijklmnopqrstuv"',
    );
    expect(html).toContain('href="/atlas"');
    expect(html).not.toContain("<iframe");
    expect(
      renderToStaticMarkup(
        <EducationalVideo video={{ ...video, availability: "withdrawn" }} />,
      ),
    ).toBe("");
    expect(
      renderToStaticMarkup(
        <EducationalVideo
          video={{ ...video, annotation: "Edited after review" }}
        />,
      ),
    ).toBe("");
    expect(
      renderToStaticMarkup(
        <EducationalVideo
          video={{
            ...video,
            editorial: {
              ...video.editorial,
              status: "clinical_review_required",
            },
          }}
        />,
      ),
    ).toBe("");
  });
});

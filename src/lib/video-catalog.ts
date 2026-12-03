import { isIndexable } from "@/lib/editorial";
import type { EditorialRecord, Publishable, Reference } from "@/lib/editorial";

/** A third-party video is a supplement, not a replacement for original teaching. */
export type EducationalVideo = {
  id: string;
  youtubeId: string;
  title: string;
  creatorName: string;
  channelId: string;
  channelUrl: string;
  sourceOrganization: string;
  sourceClassification:
    "health-organization" | "academic" | "educator" | "manufacturer";
  publishedOn: string;
  durationSeconds: number | null;
  audiences: ("student" | "professional" | "patient" | "educator")[];
  subject: string;
  difficulty: "introductory" | "intermediate" | "advanced";
  language: string;
  captions: "verified" | "unverified" | "unavailable";
  annotation: string;
  learningObjectives: string[];
  lessonPlacements: {
    lessonId: string;
    afterBlockId: string;
    lessonVersion: number;
  }[];
  topicIds: string[];
  relatedActivities: { title: string; href: string }[];
  references: Reference[];
  limitations: string;
  commercialDisclosure: string;
  recallQuestion: string;
  recallAnswer: string;
  /** Verification is an editorial assertion, not proof of uninterrupted playback. */
  availability: "unverified" | "verified" | "unavailable" | "withdrawn";
  sourceVerifiedOn: string | null;
  availabilityCheckedOn: string | null;
  /** After this date the item must be checked again before it is displayed. */
  availabilityExpiresOn: string | null;
  /** Immutable snapshot of the actual video and teaching context a human reviewed. */
  reviewedSnapshot: string | null;
  /** A qualified human has watched the complete video as part of review. */
  completeViewingConfirmed: boolean;
  editorial: EditorialRecord;
};

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const CHANNEL_ID = /^UC[A-Za-z0-9_-]{22}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LESSON_ID = /^[a-z0-9-]+\/[a-z0-9-]+$/;

export const VIDEO_LEASE_MS = 60_000;

export type VideoPlacement = {
  videoId: string;
  lessonId: string;
  blockId: string;
};

type LessonWithBlocks = Publishable & {
  course: string;
  slug: string;
  blocks: readonly { id?: string }[];
};

export function isValidYouTubeId(id: string): boolean {
  return VIDEO_ID.test(id);
}

export function youtubeEmbedUrl(id: string): string | null {
  return isValidYouTubeId(id)
    ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=0`
    : null;
}

export function youtubeWatchUrl(id: string): string | null {
  return isValidYouTubeId(id) ? `https://www.youtube.com/watch?v=${id}` : null;
}

export function youtubeChannelUrl(id: string): string | null {
  return CHANNEL_ID.test(id) ? `https://www.youtube.com/channel/${id}` : null;
}

/** The stored snapshot must be captured at review, never computed as a live catalog value. */
export function videoReviewSnapshot(video: EducationalVideo): string {
  return JSON.stringify({
    id: video.id,
    youtubeId: video.youtubeId,
    title: video.title,
    creatorName: video.creatorName,
    channelId: video.channelId,
    sourceOrganization: video.sourceOrganization,
    sourceClassification: video.sourceClassification,
    publishedOn: video.publishedOn,
    durationSeconds: video.durationSeconds,
    audiences: video.audiences,
    subject: video.subject,
    difficulty: video.difficulty,
    language: video.language,
    captions: video.captions,
    annotation: video.annotation,
    learningObjectives: video.learningObjectives,
    lessonPlacements: video.lessonPlacements,
    topicIds: video.topicIds,
    relatedActivities: video.relatedActivities,
    references: video.references,
    limitations: video.limitations,
    commercialDisclosure: video.commercialDisclosure,
    recallQuestion: video.recallQuestion,
    recallAnswer: video.recallAnswer,
    completeViewingConfirmed: video.completeViewingConfirmed,
  });
}

function validDate(date: string | null | undefined): date is string {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00.000Z`);
  return (
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date
  );
}

function localPath(href: string): boolean {
  return /^\/(?!\/)[^\\\s]*$/.test(href);
}

/** Fails closed: candidate, withdrawn, stale or unreviewed videos never render. */
export function isVideoPublic(
  video: EducationalVideo,
  now = new Date(),
): boolean {
  if (!Number.isFinite(now.getTime())) return false;
  const day = now.toISOString().slice(0, 10);
  return (
    video.editorial.contentClass === "clinical_education" &&
    video.completeViewingConfirmed &&
    video.captions !== "unverified" &&
    isIndexable(video, now) &&
    isValidYouTubeId(video.youtubeId) &&
    youtubeChannelUrl(video.channelId) !== null &&
    video.channelUrl === youtubeChannelUrl(video.channelId) &&
    SLUG.test(video.id) &&
    Boolean(
      video.title.trim() &&
      video.creatorName.trim() &&
      video.sourceOrganization.trim(),
    ) &&
    Boolean(
      video.annotation.trim() &&
      video.limitations.trim() &&
      video.commercialDisclosure.trim() &&
      video.recallQuestion.trim() &&
      video.recallAnswer.trim(),
    ) &&
    video.learningObjectives.length > 0 &&
    video.learningObjectives.every((objective) => Boolean(objective.trim())) &&
    video.lessonPlacements.length > 0 &&
    new Set(video.lessonPlacements.map(({ lessonId }) => lessonId)).size ===
      video.lessonPlacements.length &&
    video.lessonPlacements.every(
      (placement) =>
        LESSON_ID.test(placement.lessonId) &&
        SLUG.test(placement.afterBlockId) &&
        Number.isSafeInteger(placement.lessonVersion) &&
        placement.lessonVersion >= 1,
    ) &&
    video.relatedActivities.every(
      (activity) => Boolean(activity.title.trim()) && localPath(activity.href),
    ) &&
    (video.durationSeconds === null ||
      (Number.isSafeInteger(video.durationSeconds) &&
        video.durationSeconds > 0)) &&
    validDate(video.publishedOn) &&
    video.publishedOn <= day &&
    video.availability === "verified" &&
    validDate(video.sourceVerifiedOn) &&
    video.sourceVerifiedOn >= video.publishedOn &&
    validDate(video.editorial.reviewedOn) &&
    video.sourceVerifiedOn <= video.editorial.reviewedOn &&
    video.sourceVerifiedOn <= day &&
    validDate(video.availabilityCheckedOn) &&
    video.availabilityCheckedOn >= video.sourceVerifiedOn &&
    video.availabilityCheckedOn <= day &&
    validDate(video.availabilityExpiresOn) &&
    video.availabilityExpiresOn >= day &&
    video.availabilityExpiresOn >= video.availabilityCheckedOn &&
    video.reviewedSnapshot !== null &&
    video.reviewedSnapshot === videoReviewSnapshot(video)
  );
}

export function publicVideosForLesson(
  videos: readonly EducationalVideo[],
  lesson: LessonWithBlocks,
  now = new Date(),
): EducationalVideo[] {
  if (!isIndexable(lesson, now)) return [];
  const lessonId = `${lesson.course}/${lesson.slug}`;
  const blockIds = new Set(lesson.blocks.map(({ id }) => id));
  return videos.filter(
    (video) =>
      isVideoPublic(video, now) &&
      video.lessonPlacements.some(
        (placement) =>
          placement.lessonId === lessonId &&
          placement.lessonVersion === lesson.editorial.version &&
          blockIds.has(placement.afterBlockId),
      ),
  );
}

export function validVideoPlacement(placement: VideoPlacement): boolean {
  return (
    SLUG.test(placement.videoId) &&
    LESSON_ID.test(placement.lessonId) &&
    SLUG.test(placement.blockId)
  );
}

export type PublicVideo = Pick<
  EducationalVideo,
  | "id"
  | "youtubeId"
  | "title"
  | "creatorName"
  | "channelUrl"
  | "durationSeconds"
  | "captions"
  | "annotation"
  | "learningObjectives"
  | "limitations"
  | "commercialDisclosure"
  | "recallQuestion"
  | "recallAnswer"
  | "relatedActivities"
>;

export type VideoLease = { video: PublicVideo; validForMs: number };

/** Use an elapsed-time lease so clients cannot extend a UTC review deadline. */
export function videoLease(
  video: EducationalVideo,
  now = new Date(),
  lessonReviewDueOn?: string,
): VideoLease | null {
  if (!isVideoPublic(video, now)) return null;
  const { reviewDueOn } = video.editorial;
  const { availabilityExpiresOn } = video;
  if (!reviewDueOn || !availabilityExpiresOn) return null;
  const reviewDeadline = Date.parse(reviewDueOn);
  const availabilityDeadline = Date.parse(availabilityExpiresOn) + 86_400_000;
  const lessonDeadline = lessonReviewDueOn
    ? Date.parse(lessonReviewDueOn)
    : Infinity;
  const validForMs = Math.min(
    VIDEO_LEASE_MS,
    reviewDeadline - now.getTime(),
    availabilityDeadline - now.getTime(),
    lessonDeadline - now.getTime(),
  );
  if (!(validForMs > 0)) return null;
  return {
    video: {
      id: video.id,
      youtubeId: video.youtubeId,
      title: video.title,
      creatorName: video.creatorName,
      channelUrl: video.channelUrl,
      durationSeconds: video.durationSeconds,
      captions: video.captions,
      annotation: video.annotation,
      learningObjectives: video.learningObjectives,
      limitations: video.limitations,
      commercialDisclosure: video.commercialDisclosure,
      recallQuestion: video.recallQuestion,
      recallAnswer: video.recallAnswer,
      relatedActivities: video.relatedActivities,
    },
    validForMs,
  };
}

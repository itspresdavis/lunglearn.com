import { publishBlockers } from "@/lib/editorial";
import type { EditorialRecord, Reference } from "@/lib/editorial";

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
  lessonPlacements: { lessonId: string; afterBlockIndex: number }[];
  topicIds: string[];
  relatedActivities: { title: string; href: string }[];
  references: Reference[];
  limitations: string;
  commercialDisclosure: string;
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
    video.editorial.status === "published" &&
    video.editorial.contentClass === "clinical_education" &&
    validDate(video.editorial.publishedOn) &&
    video.editorial.publishedOn <= day &&
    video.completeViewingConfirmed &&
    publishBlockers(video, now).length === 0 &&
    isValidYouTubeId(video.youtubeId) &&
    youtubeChannelUrl(video.channelId) !== null &&
    video.channelUrl === youtubeChannelUrl(video.channelId) &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(video.id) &&
    Boolean(
      video.title.trim() &&
      video.creatorName.trim() &&
      video.sourceOrganization.trim(),
    ) &&
    Boolean(
      video.annotation.trim() &&
      video.limitations.trim() &&
      video.commercialDisclosure.trim(),
    ) &&
    video.learningObjectives.length > 0 &&
    video.learningObjectives.every((objective) => Boolean(objective.trim())) &&
    video.lessonPlacements.length > 0 &&
    video.lessonPlacements.every(
      (placement) =>
        /^[a-z0-9-]+\/[a-z0-9-]+$/.test(placement.lessonId) &&
        Number.isSafeInteger(placement.afterBlockIndex) &&
        placement.afterBlockIndex >= 0,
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
    video.sourceVerifiedOn <= day &&
    validDate(video.availabilityCheckedOn) &&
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
  lessonId: string,
  now = new Date(),
): EducationalVideo[] {
  return videos.filter(
    (video) =>
      video.lessonPlacements.some(
        (placement) => placement.lessonId === lessonId,
      ) && isVideoPublic(video, now),
  );
}

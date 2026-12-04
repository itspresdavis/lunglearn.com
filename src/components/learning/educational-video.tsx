import {
  isVideoPublic,
  youtubeWatchUrl,
  type EducationalVideo as VideoRecord,
} from "@/lib/video-catalog";
import { YouTubePlayer } from "./youtube-player";
import styles from "./educational-video.module.css";

function formatDuration(seconds: number | null): string | null {
  if (seconds === null || !Number.isSafeInteger(seconds) || seconds <= 0)
    return null;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remaining = String(seconds % 60).padStart(2, "0");
  return hours
    ? `${hours}:${String(minutes).padStart(2, "0")}:${remaining}`
    : `${minutes}:${remaining}`;
}

/** Only reviewed, available, explicitly published videos reach the browser. */
export function EducationalVideo({ video }: { video: VideoRecord }) {
  const watchUrl = youtubeWatchUrl(video.youtubeId);
  if (!isVideoPublic(video) || !watchUrl) return null;
  const duration = formatDuration(video.durationSeconds);

  return (
    <section
      id={`video-${video.id}`}
      className={styles.video}
      aria-label="Supplementary video"
    >
      <p className={styles.label}>Watch a demonstration</p>
      <h2>{video.title}</h2>
      <p className={styles.byline}>
        Video by {video.creatorName} on YouTube
        {duration && <> · {duration}</>}
      </p>
      <p>{video.annotation}</p>
      <YouTubePlayer
        key={`${video.id}:${video.editorial.version}:${video.editorial.reviewDueOn}:${video.availabilityExpiresOn}`}
        youtubeId={video.youtubeId}
        title={video.title}
        reviewDueOn={video.editorial.reviewDueOn ?? ""}
        availabilityExpiresOn={video.availabilityExpiresOn ?? ""}
      />
      <p className={styles.limitations}>{video.limitations}</p>
      <p className={styles.limitations}>{video.commercialDisclosure}</p>
      <p className={styles.links}>
        <a href={watchUrl} target="_blank" rel="noopener noreferrer">
          Watch on YouTube
        </a>
        <a href={video.channelUrl} target="_blank" rel="noopener noreferrer">
          Visit creator
        </a>
      </p>
      {video.relatedActivities.length > 0 && (
        <p className={styles.links}>
          {video.relatedActivities.map((activity) => (
            <a key={activity.href} href={activity.href}>
              {activity.title}
            </a>
          ))}
        </p>
      )}
    </section>
  );
}

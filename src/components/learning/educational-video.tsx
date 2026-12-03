"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  VIDEO_LEASE_MS,
  type PublicVideo,
  type VideoLease,
  type VideoPlacement,
  youtubeWatchUrl,
} from "@/lib/video-catalog";
import { YouTubePlayer } from "./youtube-player";
import styles from "./educational-video.module.css";

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = String(seconds % 60).padStart(2, "0");
  return hours
    ? `${hours}:${String(minutes).padStart(2, "0")}:${remainder}`
    : `${minutes}:${remainder}`;
}

export function EducationalVideo(placement: VideoPlacement) {
  return (
    <LeasedVideo
      key={`${placement.lessonId}:${placement.blockId}:${placement.videoId}`}
      {...placement}
    />
  );
}

function LeasedVideo({ videoId, lessonId, blockId }: VideoPlacement) {
  const [video, setVideo] = useState<PublicVideo | null>(null);
  const [withdrawn, setWithdrawn] = useState(false);
  const [deadline, setDeadline] = useState(0);
  const view = useRef<HTMLElement>(null);
  const unavailable = useRef<HTMLParagraphElement>(null);
  const previouslyVisible = useRef(false);
  const active = useRef(false);
  const pending = useRef<{
    request: Promise<boolean>;
    controller: AbortController;
  } | null>(null);
  const source = `/api/lesson-video?${new URLSearchParams({ videoId, lessonId, blockId })}`;

  const clear = useCallback(() => {
    const moveFocus = view.current?.contains(document.activeElement);
    setVideo(null);
    if (previouslyVisible.current) {
      setWithdrawn(true);
      if (moveFocus) requestAnimationFrame(() => unavailable.current?.focus());
    }
  }, []);

  const refresh = useCallback(() => {
    if (!active.current) return Promise.resolve(false);
    if (pending.current) return pending.current.request;
    const controller = new AbortController();
    const start = performance.now();
    const timeout = window.setTimeout(() => controller.abort(), 5_000);
    const request = (async () => {
      try {
        const response = await fetch(source, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Missing video lease");
        const lease: VideoLease = await response.json();
        const nextDeadline = start + Math.min(VIDEO_LEASE_MS, lease.validForMs);
        if (lease.video.id !== videoId || !(nextDeadline > performance.now())) {
          throw new Error("Expired video lease");
        }
        if (!active.current || controller.signal.aborted) return false;
        previouslyVisible.current = true;
        setWithdrawn(false);
        setDeadline(nextDeadline);
        setVideo(lease.video);
        return true;
      } catch {
        if (active.current && pending.current?.controller === controller)
          clear();
        return false;
      } finally {
        window.clearTimeout(timeout);
        if (pending.current?.controller === controller) pending.current = null;
      }
    })();
    pending.current = { request, controller };
    return request;
  }, [source, videoId, clear]);

  useEffect(() => {
    active.current = true;
    void refresh();
    const foreground = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", foreground);
    window.addEventListener("focus", foreground);
    return () => {
      active.current = false;
      pending.current?.controller.abort();
      pending.current = null;
      document.removeEventListener("visibilitychange", foreground);
      window.removeEventListener("focus", foreground);
    };
  }, [refresh]);

  useEffect(() => {
    if (!deadline) return;
    const expiry = window.setTimeout(
      clear,
      Math.max(0, deadline - performance.now()),
    );
    const recheck = window.setTimeout(() => {
      if (document.visibilityState === "visible") void refresh();
    }, VIDEO_LEASE_MS / 2);
    return () => {
      window.clearTimeout(expiry);
      window.clearTimeout(recheck);
    };
  }, [deadline, clear, refresh]);

  if (!video) {
    return withdrawn ? (
      <p ref={unavailable} tabIndex={-1} role="status">
        The video supplement is unavailable. You can continue the lesson below.
      </p>
    ) : null;
  }

  const watchUrl = youtubeWatchUrl(video.youtubeId);
  if (!watchUrl) return null;
  return (
    <section
      ref={view}
      id={`video-${video.id}`}
      className={styles.video}
      aria-labelledby={`video-title-${video.id}`}
    >
      <h3 id={`video-title-${video.id}`}>{video.title}</h3>
      <p className={styles.byline}>
        Video by {video.creatorName} on YouTube
        {video.durationSeconds && (
          <> · {formatDuration(video.durationSeconds)}</>
        )}
        {video.captions === "verified" && <> · Captions verified</>}
        {video.captions === "unavailable" && <> · Captions unavailable</>}
      </p>
      <p>{video.annotation}</p>
      <ul>
        {video.learningObjectives.map((objective) => (
          <li key={objective}>{objective}</li>
        ))}
      </ul>
      <YouTubePlayer
        key={video.youtubeId}
        youtubeId={video.youtubeId}
        title={video.title}
        verify={refresh}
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
      <details>
        <summary>{video.recallQuestion}</summary>
        <p>{video.recallAnswer}</p>
      </details>
      {video.relatedActivities.length > 0 && (
        <p className={styles.links}>
          {video.relatedActivities.map(({ title, href }) => (
            <a href={href} key={href}>
              {title}
            </a>
          ))}
        </p>
      )}
    </section>
  );
}

"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import { youtubeEmbedUrl } from "@/lib/video-catalog";
import styles from "./educational-video.module.css";

type PlayerProps = { youtubeId: string; title: string };

/** Dates are UTC calendar days; review expires at its start, availability at its end. */
export function isPlayerCurrent(
  reviewDueOn: string,
  availabilityExpiresOn: string,
  now = new Date(),
): boolean {
  const valid = (value: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return (
      Number.isFinite(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    );
  };
  if (
    !Number.isFinite(now.getTime()) ||
    !valid(reviewDueOn) ||
    !valid(availabilityExpiresOn)
  )
    return false;
  const today = now.toISOString().slice(0, 10);
  return today < reviewDueOn && today <= availabilityExpiresOn;
}

/** Pure view makes the privacy boundary testable in both states. */
export function YouTubePlayerView({
  youtubeId,
  title,
  loaded,
  onLoad,
  onDisconnect,
  iframeRef,
  loadButtonRef,
  expiryRef,
  expired = false,
}: PlayerProps & {
  loaded: boolean;
  onLoad: () => void;
  onDisconnect: () => void;
  iframeRef?: Ref<HTMLIFrameElement>;
  loadButtonRef?: Ref<HTMLButtonElement>;
  expiryRef?: Ref<HTMLParagraphElement>;
  expired?: boolean;
}) {
  const embedUrl = youtubeEmbedUrl(youtubeId);
  if (!embedUrl) return null;

  return (
    <div className={styles.playerGroup}>
      <p className={styles.narrowFallback}>
        The player needs more space. Use the YouTube link below to watch.
      </p>
      <div className={styles.player}>
        {expired ? (
          <div className={styles.placeholder}>
            <p ref={expiryRef} role="status" tabIndex={-1}>
              This video is awaiting another review. Continue with the lesson
              while it is checked.
            </p>
          </div>
        ) : loaded ? (
          <iframe
            ref={iframeRef}
            title={`YouTube video: ${title}`}
            src={embedUrl}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="encrypted-media; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <div className={styles.placeholder}>
            <p>
              Loading this player connects to YouTube, which may process
              information about your visit. Playback starts only when you choose
              YouTube&apos;s play button.
            </p>
            <button ref={loadButtonRef} type="button" onClick={onLoad}>
              Load YouTube player
            </button>
          </div>
        )}
      </div>
      {loaded && !expired && (
        <button
          type="button"
          className={styles.disconnect}
          onClick={onDisconnect}
        >
          Disconnect YouTube player
        </button>
      )}
    </div>
  );
}

/** Loading the iframe and starting playback are separate, deliberate actions. */
export function YouTubePlayer({
  youtubeId,
  title,
  reviewDueOn,
  availabilityExpiresOn,
}: PlayerProps & {
  reviewDueOn: string;
  availabilityExpiresOn: string;
}) {
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  const interacted = useRef(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const loadButtonRef = useRef<HTMLButtonElement>(null);
  const expiryRef = useRef<HTMLParagraphElement>(null);
  const loaded = loadedId === youtubeId;

  useEffect(() => {
    if (!interacted.current) return;
    if (expired) expiryRef.current?.focus();
    else if (loaded) iframeRef.current?.focus();
    else loadButtonRef.current?.focus();
  }, [loaded, expired]);

  useEffect(() => {
    if (!loaded) return;
    let timer: ReturnType<typeof setTimeout>;
    const check = () => {
      clearTimeout(timer);
      const now = new Date();
      if (!isPlayerCurrent(reviewDueOn, availabilityExpiresOn, now)) {
        setExpired(true);
        setLoadedId(null);
        return;
      }
      const tomorrow = Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() + 1,
      );
      timer = setTimeout(check, tomorrow - now.getTime() + 10);
    };
    check();
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [loaded, reviewDueOn, availabilityExpiresOn]);

  return (
    <YouTubePlayerView
      youtubeId={youtubeId}
      title={title}
      loaded={loaded}
      iframeRef={iframeRef}
      loadButtonRef={loadButtonRef}
      expiryRef={expiryRef}
      expired={expired}
      onLoad={() => {
        interacted.current = true;
        if (!isPlayerCurrent(reviewDueOn, availabilityExpiresOn)) {
          setExpired(true);
          return;
        }
        setLoadedId(youtubeId);
      }}
      onDisconnect={() => setLoadedId(null)}
    />
  );
}

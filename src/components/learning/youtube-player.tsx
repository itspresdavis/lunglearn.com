"use client";

import { useEffect, useRef, useState } from "react";
import { youtubeEmbedUrl } from "@/lib/video-catalog";
import styles from "./educational-video.module.css";

export function YouTubePlayer({
  youtubeId,
  title,
  verify,
}: {
  youtubeId: string;
  title: string;
  verify: () => Promise<boolean>;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const iframe = useRef<HTMLIFrameElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [wideEnough, setWideEnough] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const focusPlayer = useRef(false);
  const url = youtubeEmbedUrl(youtubeId);

  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    const measure = () => {
      const fits = element.clientWidth >= 200;
      setWideEnough(fits);
      if (!fits) setLoaded(false);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (loaded && focusPlayer.current) {
      focusPlayer.current = false;
      iframe.current?.focus();
    }
  }, [loaded]);

  if (!url) return null;
  return (
    <div className={styles.playerGroup} ref={panel}>
      {!wideEnough ? (
        <p>The player needs more space. You can open the source link below.</p>
      ) : loaded ? (
        <>
          <div className={styles.player}>
            <iframe
              ref={iframe}
              title={title}
              src={url}
              referrerPolicy="strict-origin-when-cross-origin"
              allow="encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
          <button
            type="button"
            className={styles.disconnect}
            onClick={() => {
              setLoaded(false);
              requestAnimationFrame(() => button.current?.focus());
            }}
          >
            Disconnect YouTube player
          </button>
          <p className={styles.byline}>
            If the player fails to load, use the source link or continue the
            lesson.
          </p>
        </>
      ) : (
        <div className={styles.placeholder}>
          <p>
            Loading the player connects your browser to YouTube, which may
            process information about your visit. Press play to start playback.
          </p>
          <button
            ref={button}
            type="button"
            aria-disabled={loading}
            onClick={async () => {
              if (loading) return;
              setLoading(true);
              const available = await verify();
              setLoading(false);
              if (available && (panel.current?.clientWidth ?? 0) >= 200) {
                focusPlayer.current = true;
                setLoaded(true);
              }
            }}
          >
            {loading ? "Checking availability…" : "Load YouTube player"}
          </button>
        </div>
      )}
    </div>
  );
}

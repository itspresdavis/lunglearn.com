"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/ui/icon";

const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

export function StudyPathShare({ url }: { url: string }) {
  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
  const field = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Study link copied.");
    } catch {
      field.current?.focus();
      field.current?.select();
      setMessage("Copy the selected study link.");
    }
  }

  return (
    <details className="study-pathway-share">
      <summary>
        Share this study path <Icon name="chevron" size={16} />
      </summary>
      <label>
        Study link
        <input ref={field} type="url" readOnly value={url} />
      </label>
      <button
        className="btn-quiet"
        type="button"
        disabled={!ready}
        onClick={copyLink}
      >
        Copy link
      </button>
      <p role="status">{message}</p>
    </details>
  );
}

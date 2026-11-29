"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, useState, type ReactNode } from "react";
const Viewer = dynamic(
  () =>
    import("@/components/atlas-viewer").then((module) => module.AtlasViewer),
  {
    ssr: false,
    loading: () => <p role="status">Loading the interactive atlas…</p>,
  },
);
class AtlasBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <p role="alert">
        The interactive atlas could not load. Refresh to retry, or use the
        anatomy records below.
      </p>
    ) : (
      this.props.children
    );
  }
}
export function AtlasLoader(props: { highlight?: string; quiz?: boolean }) {
  const [loaded, setLoaded] = useState(false);
  return loaded ? (
    <AtlasBoundary>
      <Viewer {...props} />
    </AtlasBoundary>
  ) : (
    <section className="card">
      <h2>Interactive thoracic anatomy</h2>
      <p>
        Explore the licensed adult male model. Loading the 3D view downloads
        approximately 8 MB and requires WebGL. Text anatomy records remain
        available without it.
      </p>
      <button className="btn" type="button" onClick={() => setLoaded(true)}>
        Load 3D anatomy
      </button>{" "}
      <Link href="/atlas#records">Browse anatomy records</Link>
      <p className="muted">
        BodyParts3D attribution and licensing remain attached to the viewer and
        model.
      </p>
    </section>
  );
}

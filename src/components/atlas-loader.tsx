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
  { children: ReactNode; onRetry: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="banner" role="alert">
        <p>
          The interactive atlas could not load. The anatomy records remain
          available.
        </p>
        <button type="button" className="btn" onClick={this.props.onRetry}>
          Retry 3D
        </button>{" "}
        <Link href="/atlas#records">Read anatomy records</Link>
      </div>
    ) : (
      this.props.children
    );
  }
}
export function AtlasLoader(props: { highlight?: string; quiz?: boolean }) {
  const [loaded, setLoaded] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const retry = () => setAttempt((value) => value + 1);
  return loaded ? (
    <AtlasBoundary key={attempt} onRetry={retry}>
      <Viewer {...props} onRetry={retry} />
    </AtlasBoundary>
  ) : (
    <section className="atlas-launch">
      <p className="kicker">Explore in three dimensions</p>
      <h2>
        {props.highlight
          ? "Explore this structure in 3D"
          : "Start with the airway tree"}
      </h2>
      <p>
        Rotate, isolate and inspect named structures, with anatomy notes beside
        the model. Loading the 3D view downloads approximately 8 MB and requires
        WebGL. Text anatomy records remain available without it.
      </p>
      <button className="btn" type="button" onClick={() => setLoaded(true)}>
        Open interactive atlas
      </button>{" "}
      <Link href="/atlas#records">Read anatomy without 3D</Link>
      <p className="muted">
        BodyParts3D attribution and licensing remain attached to the viewer and
        model.
      </p>
    </section>
  );
}

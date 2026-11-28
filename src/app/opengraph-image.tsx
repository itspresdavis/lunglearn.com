import { ImageResponse } from "next/og";

export const alt = "Lung Learn — Respiratory care, understood.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: 80,
        background: "#112d40",
        color: "white",
      }}
    >
      <div style={{ fontSize: 32 }}>Lung Learn</div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          fontSize: 80,
          letterSpacing: -3,
          lineHeight: 1.1,
        }}
      >
        <span>Respiratory care,</span>
        <span>understood.</span>
      </div>
      <div style={{ fontSize: 24, color: "#b8dbdb" }}>
        Anatomy · Learning · Practice · Career
      </div>
    </div>,
    size,
  );
}

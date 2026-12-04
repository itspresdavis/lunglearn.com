import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const alt =
  "Lung Learn. Free respiratory therapy education. Thoracic rendering based on BodyParts3D by DBCLS, licensed CC BY 4.0.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const plate = await readFile(
    path.join(process.cwd(), "public/anatomy/thoracic-preview.png"),
  );
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "54px 56px 50px 68px",
        background: "#103334",
        color: "#ffffff",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          flexGrow: 1,
          gap: 32,
        }}
      >
        <div style={{ fontSize: 32, fontWeight: 700, color: "#b8dbdb" }}>
          Lung Learn
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 68,
            fontWeight: 700,
            letterSpacing: -2,
            lineHeight: 1.09,
          }}
        >
          <span>Free respiratory</span>
          <span>therapy education</span>
        </div>
        <div style={{ fontSize: 27, color: "#b8dbdb" }}>
          Lessons, anatomy, and blood gas practice
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width: 435,
        }}
      >
        <img
          src={`data:image/png;base64,${plate.toString("base64")}`}
          width={435}
          height={435}
          alt=""
        />
        <div style={{ fontSize: 16, color: "#b8dbdb" }}>
          BodyParts3D · DBCLS · CC BY 4.0
        </div>
      </div>
    </div>,
    size,
  );
}

import { ImageResponse } from "next/og";

export const alt = "DataDojo — practical data skills";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px",
          background: "linear-gradient(135deg, #0f172a 0%, #064e3b 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: "0.12em", color: "#6ee7b7" }}>
          DATADOJO
        </div>
        <div style={{ marginTop: 24, fontSize: 72, fontWeight: 800, lineHeight: 1.05 }}>
          Learn data skills by doing
        </div>
        <div style={{ marginTop: 28, fontSize: 30, color: "#cbd5e1" }}>
          Quizzes, challenges, datasets, and guided learning
        </div>
      </div>
    ),
    size,
  );
}

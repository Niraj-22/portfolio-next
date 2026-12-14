import { ImageResponse } from "next/og";

export const alt = "Niraj Chordia, Full Stack Engineer at Vsynergize AI in Pune";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Same monogram as the favicon.
const Mark = () => (
  <svg viewBox="0 0 32 32" width="64" height="64">
    <rect width="32" height="32" rx="7" fill="#1c1c21" />
    <path
      d="M6.75 21.5V10.5L12.75 21.5V10.5"
      fill="none"
      stroke="#ffffff"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M25.25 12.4A5.2 5.2 0 1 0 25.25 19.6" fill="none" stroke="#8ea2ff" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#0b0b0d",
          color: "#ededf0",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Mark />
          <div style={{ fontSize: 28, color: "#9b9ba5" }}>niraj-chordia.vercel.app</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 112, letterSpacing: -4, lineHeight: 1 }}>Niraj Chordia</div>
          <div style={{ marginTop: 28, fontSize: 40, color: "#c9c9d1" }}>
            Full Stack Engineer at Vsynergize AI, Pune
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: 14,
            paddingTop: 28,
            borderTop: "1px solid #232329",
            fontSize: 26,
            color: "#9b9ba5",
          }}
        >
          {["Voice AI agents", "AI platforms", "React", "Node.js", "Python", "AWS"].map((t) => (
            <div
              key={t}
              style={{ padding: "8px 18px", border: "1px solid #2e2e35", borderRadius: 10 }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}

import { ImageResponse } from "next/og";

export const alt = "Niraj Chordia, full stack engineer and team lead in Pune";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Bar heights for a short spectrum, echoing the hero strip.
const bars = [18, 34, 62, 88, 70, 44, 26, 40, 76, 100, 84, 52, 30, 22, 46, 72, 90, 64, 38, 20, 28, 56, 80, 60, 34, 16];
const ramp = (v: number) =>
  v > 85 ? "#F6CF48" : v > 65 ? "#EE6A3A" : v > 40 ? "#A8235F" : "#5B1F7A";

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
          background: "#1A1533",
          color: "#ECEAF4",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 124, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>
            Niraj Chordia
          </div>
          <div style={{ marginTop: 28, fontSize: 40, color: "#C9C5DA", lineHeight: 1.3 }}>
            Full stack engineer and team lead in Pune, building voice AI agents and AI platforms.
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 120 }}>
          {bars.map((v, i) => (
            <div
              key={i}
              style={{ width: 32, height: `${v}%`, background: ramp(v), borderRadius: 3 }}
            />
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}

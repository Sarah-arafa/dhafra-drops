import { ImageResponse } from "next/og";

export const alt = "Dhafra Drops";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Link preview for WhatsApp: indigo card, a drop, the four-word promise.
export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#1B2559", padding: 70, alignItems: "center", gap: 60 }}>
        <div style={{ width: 260, height: 260, borderRadius: 40, background: "#FFF4DC", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 130, height: 170, background: "#19B3B1", borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%" }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", color: "#FFF4DC" }}>
          <div style={{ fontSize: 92, fontWeight: 800 }}>Dhafra Drops</div>
          <div style={{ fontSize: 50, marginTop: 14, color: "#F2A900" }}>Less pumping. Fresher wells.</div>
          <div style={{ fontSize: 32, marginTop: 26, color: "#BDEDEC" }}>Free pilot for Al Dhafra date farms</div>
        </div>
      </div>
    ),
    size,
  );
}

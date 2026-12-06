import { ImageResponse } from "next/og";

/** Shared 1200x630 social card in the brand colours. */
export function ogImage(title: string, subtitle: string) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#05261F", color: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 34, fontWeight: 700 }}>
          <div style={{ display: "flex", width: 44, height: 44, borderRadius: 10, background: "#D4EC73", marginRight: 16 }} />Meridian Health
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 78, lineHeight: 1.05, fontWeight: 700 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 34, color: "#A9C7BC", marginTop: 24 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", height: 6, width: 200, background: "#D4EC73", borderRadius: 3 }} />
      </div>
    ),
    { width: 1200, height: 630 },
  );
}

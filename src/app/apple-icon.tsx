import { ImageResponse } from "next/og";

/** Home-screen icon for iOS/Safari, which don't use icon.svg. Same mark as icon.svg, full-bleed (iOS rounds it). */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", background: "#635fc7" }}>
        <svg width="108" height="108" viewBox="0 0 18 18">
          <rect width="4.5" height="18" rx="1.5" fill="#fff" />
          <rect x="6.75" width="4.5" height="18" rx="1.5" fill="#fff" opacity=".75" />
          <rect x="13.5" width="4.5" height="18" rx="1.5" fill="#fff" opacity=".5" />
        </svg>
      </div>
    ),
    size,
  );
}

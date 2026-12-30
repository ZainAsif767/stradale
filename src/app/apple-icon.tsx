import { ImageResponse } from "next/og"

export const size = { width: 180, height: 180 }
export const contentType = "image/png"

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0a0a0b" }}>
        <svg width="122" height="56" viewBox="0 0 35 16">
          <path d="M8 0h7L7 16H0zm10 0h7l-8 16h-7zm10 0h7l-8 16h-7z" fill="#e2231a" />
        </svg>
      </div>
    ),
    size
  )
}

import { ImageResponse } from "next/og";

import { getSettings } from "@/lib/api";
import { FALLBACK_NAME, SITE_URL } from "@/lib/site";

export const alt = "Naiyem, web developer portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const settings = await getSettings();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#f8f9fc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", width: 120, height: 12, borderRadius: 6, background: "#5b5bf0" }} />
        <div style={{ display: "flex", marginTop: 40, fontSize: 96, fontWeight: 800, color: "#0f1222" }}>
          {settings.name ?? FALLBACK_NAME}
        </div>
        {settings.title && (
          <div style={{ display: "flex", marginTop: 16, fontSize: 44, color: "#5b5bf0" }}>
            {settings.title}
          </div>
        )}
        <div style={{ display: "flex", marginTop: "auto", fontSize: 28, color: "#5a6072" }}>
          {new URL(SITE_URL).host}
        </div>
      </div>
    ),
    size,
  );
}

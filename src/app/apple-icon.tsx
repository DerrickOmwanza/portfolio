import { ImageResponse } from "next/og";
import { cacheLife } from "next/cache";
import { loadOgFonts } from "@/lib/og-fonts";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

async function renderAppleIcon(): Promise<ArrayBuffer> {
  "use cache";
  cacheLife("max");
  const fonts = await loadOgFonts();

  const image = new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: 180,
          height: 180,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          background: "#0b0b0c",
          color: "#fafafa",
          fontFamily: "Space Grotesk",
          fontWeight: 700,
          fontSize: 78,
          letterSpacing: -4,
          lineHeight: 1,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -70,
            right: -50,
            width: 220,
            height: 220,
            borderRadius: 9999,
            background:
              "radial-gradient(circle, rgba(232, 68, 46, 0.42) 0%, rgba(232, 68, 46, 0) 68%)",
          }}
        />
        <div style={{ display: "flex", position: "relative" }}>
          DO<span style={{ color: "#ff5a42" }}>.</span>
        </div>
      </div>
    ),
    { ...size, fonts },
  );

  return image.arrayBuffer();
}

export default async function AppleIcon() {
  return new Response(await renderAppleIcon(), {
    headers: { "Content-Type": contentType },
  });
}

import { ImageResponse } from "next/og";
import { cacheLife } from "next/cache";
import { loadOgFonts } from "@/lib/og-fonts";

export const size = {
  width: 96,
  height: 96,
};

export const contentType = "image/png";

async function renderIcon(): Promise<ArrayBuffer> {
  "use cache";
  cacheLife("max");
  const fonts = await loadOgFonts();

  const image = new ImageResponse(
    (
      <div
        style={{
          width: 96,
          height: 96,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0b0b0c",
          borderRadius: 24,
          border: "2px solid rgba(255, 255, 255, 0.16)",
          color: "#fafafa",
          fontFamily: "Space Grotesk",
          fontWeight: 700,
          fontSize: 48,
          letterSpacing: -2.5,
          lineHeight: 1,
        }}
      >
        DO<span style={{ color: "#ff5a42", marginLeft: 1 }}>.</span>
      </div>
    ),
    { ...size, fonts },
  );

  return image.arrayBuffer();
}

export default async function Icon() {
  return new Response(await renderIcon(), {
    headers: { "Content-Type": contentType },
  });
}

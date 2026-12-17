import { ImageResponse } from "next/og";
import { cacheLife } from "next/cache";
import { loadOgFonts } from "@/lib/og-fonts";

export const alt =
  "Derrick Omwanza — software developer in Kenya. I turn ideas into working software.";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

const GRID = "rgba(255, 255, 255, 0.045)";
const ACCENT = "#ff5a42";

async function renderOpengraphImage(): Promise<ArrayBuffer> {
  "use cache";
  cacheLife("max");
  const fonts = await loadOgFonts();

  const image = new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: 1200,
          height: 630,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          overflow: "hidden",
          background: "#0b0b0c",
          color: "#fafafa",
          padding: "60px 76px 52px",
          fontFamily: "Space Grotesk",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            display: "flex",
          }}
        >
          {Array.from({ length: 11 }).map((_, index) => (
            <div
              key={`v-${index}`}
              style={{
                position: "absolute",
                top: 0,
                left: index * 120,
                width: 1,
                height: 630,
                background: GRID,
              }}
            />
          ))}
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={`h-${index}`}
              style={{
                position: "absolute",
                top: index * 126,
                left: 0,
                width: 1200,
                height: 1,
                background: GRID,
              }}
            />
          ))}
          <div
            style={{
              position: "absolute",
              top: -230,
              left: 720,
              width: 720,
              height: 720,
              borderRadius: 9999,
              background:
                "radial-gradient(circle, rgba(232, 68, 46, 0.30) 0%, rgba(232, 68, 46, 0) 68%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 380,
              left: -220,
              width: 600,
              height: 600,
              borderRadius: 9999,
              background:
                "radial-gradient(circle, rgba(232, 68, 46, 0.12) 0%, rgba(232, 68, 46, 0) 68%)",
            }}
          />
        </div>

        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 34,
              fontWeight: 700,
              letterSpacing: -1.6,
              lineHeight: 1,
            }}
          >
            DO<span style={{ color: ACCENT }}>.</span>
          </div>
          <div
            style={{
              display: "flex",
              fontFamily: "JetBrains Mono",
              fontSize: 16,
              fontWeight: 500,
              letterSpacing: 3,
              color: "#a3a3a8",
            }}
          >
            SOFTWARE DEVELOPER · KENYA
          </div>
        </div>

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              fontFamily: "JetBrains Mono",
              fontSize: 15,
              fontWeight: 500,
              letterSpacing: 3.4,
              color: ACCENT,
            }}
          >
            <div
              style={{
                display: "flex",
                width: 44,
                height: 2,
                marginRight: 16,
                background: "#e8442e",
              }}
            />
            PORTFOLIO
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: 116,
              fontWeight: 700,
              letterSpacing: -6,
              lineHeight: 0.95,
            }}
          >
            Derrick Omwanza<span style={{ color: ACCENT }}>.</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginTop: 26,
              fontSize: 40,
              fontWeight: 500,
              letterSpacing: -1.2,
              lineHeight: 1.15,
              color: "#d4d4d8",
            }}
          >
            <span>I turn ideas into</span>
            <span
              style={{
                color: ACCENT,
                fontWeight: 700,
                marginLeft: 11,
                marginRight: 11,
              }}
            >
              working
            </span>
            <span>software.</span>
          </div>
        </div>

        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255, 255, 255, 0.14)",
            paddingTop: 22,
          }}
        >
          <div
            style={{
              display: "flex",
              fontFamily: "JetBrains Mono",
              fontSize: 15,
              fontWeight: 500,
              letterSpacing: 1.4,
              color: "#8a8a93",
            }}
          >
            {"// security-first · privacy-by-design"}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 22,
              fontWeight: 500,
              letterSpacing: -0.4,
              color: "#fafafa",
            }}
          >
            Built to hold up<span style={{ color: ACCENT }}>.</span>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );

  return image.arrayBuffer();
}

export default async function OpengraphImage() {
  return new Response(await renderOpengraphImage(), {
    headers: { "Content-Type": contentType },
  });
}

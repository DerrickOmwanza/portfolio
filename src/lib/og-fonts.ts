import { readFile } from "node:fs/promises";
import { join } from "node:path";

type OgFont = {
  name: string;
  data: ArrayBuffer;
  style: "normal";
  weight: 500 | 700;
};

let fontsPromise: Promise<OgFont[]> | null = null;

async function loadFont(file: string): Promise<ArrayBuffer> {
  const buffer = await readFile(
    join(process.cwd(), "src/assets/fonts", file),
  );
  return buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength,
  ) as ArrayBuffer;
}

export function loadOgFonts(): Promise<OgFont[]> {
  fontsPromise ??= Promise.all([
    loadFont("SpaceGrotesk-Medium.ttf"),
    loadFont("SpaceGrotesk-Bold.ttf"),
    loadFont("JetBrainsMono-Medium.ttf"),
  ]).then(
    ([medium, bold, mono]): OgFont[] => [
      { name: "Space Grotesk", data: medium, style: "normal", weight: 500 },
      { name: "Space Grotesk", data: bold, style: "normal", weight: 700 },
      { name: "JetBrains Mono", data: mono, style: "normal", weight: 500 },
    ],
  );

  return fontsPromise;
}

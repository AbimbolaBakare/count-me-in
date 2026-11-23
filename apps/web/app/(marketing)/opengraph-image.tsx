import { ImageResponse } from "next/og";
import { PALETTE } from "@/lib/theme";

export const alt = "Count Me In: plans that leave the group chat";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const HEADLINE = "Plans that actually leave the group chat.";

async function loadFont(): Promise<ArrayBuffer | null> {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@800&text=${encodeURIComponent(HEADLINE + "count me in")}`)
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const font = await loadFont();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: PALETTE.dark.bg, color: PALETTE.dark.text, padding: 72, fontFamily: "Bricolage" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 64, height: 64, borderRadius: 18, background: PALETTE.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="38" height="38" viewBox="0 0 24 24" fill="none">
              <path d="M5 12.5l4.5 4.5L19 7.5" stroke={PALETTE.onAccent} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span style={{ fontSize: 40, fontWeight: 800 }}>count me in</span>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", fontSize: 104, fontWeight: 800, lineHeight: 0.95, letterSpacing: -4 }}>
          <span>Plans that actually leave the&nbsp;</span>
          <span style={{ color: PALETTE.accent }}>group chat.</span>
        </div>
      </div>
    ),
    { ...size, fonts: font ? [{ name: "Bricolage", data: font, weight: 800, style: "normal" }] : undefined },
  );
}

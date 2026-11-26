import { ImageResponse } from "next/og";
import { PALETTE } from "@/lib/theme";

export const alt = "Count Me In: plans that leave the group chat";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const HEADLINE = "Plans that actually leave the group chat.";
const C = PALETTE.light;

async function loadFont(family: string, weight: number, text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}&text=${encodeURIComponent(text)}`)
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const [head, hand] = await Promise.all([
    loadFont("Schibsted Grotesk", 800, `${HEADLINE}count me inPLAN LOCKEDSUN 26`),
    loadFont("Kalam", 700, "7 in"),
  ]);
  const fonts = [
    ...(head ? [{ name: "Head", data: head, weight: 800 as const, style: "normal" as const }] : []),
    ...(hand ? [{ name: "Hand", data: hand, weight: 700 as const, style: "normal" as const }] : []),
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px 64px 150px",
          color: C.ink,
          fontFamily: "Head",
          backgroundColor: C.paper,
          backgroundImage: `linear-gradient(to right, transparent 95px, ${C.margin} 95px, ${C.margin} 98px, transparent 98px), repeating-linear-gradient(to bottom, transparent 0px, transparent 41px, ${C.rule} 41px, ${C.rule} 42px)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 52, height: 52, border: `4px solid ${C.pen}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="34" height="26" viewBox="0 0 38 26" fill="none">
              {[3, 10, 17, 24].map((x) => (
                <line key={x} x1={x} y1="3" x2={x} y2="23" stroke={C.pen} strokeWidth="3" strokeLinecap="round" />
              ))}
              <line x1="-1" y1="19" x2="28" y2="7" stroke={C.pen} strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>
          <span style={{ fontSize: 38, fontWeight: 800 }}>count me in</span>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 40 }}>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 800, lineHeight: 0.95, letterSpacing: -4, maxWidth: 760 }}>{HEADLINE}</div>
          <div
            style={{
              width: 210,
              height: 210,
              borderRadius: 999,
              border: `5px solid ${C.red}`,
              color: C.red,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              transform: "rotate(-8deg)",
              flexShrink: 0,
            }}
          >
            <span style={{ fontSize: 20, letterSpacing: 3 }}>PLAN LOCKED</span>
            <span style={{ fontSize: 48 }}>SUN 26</span>
            <span style={{ fontSize: 26, fontFamily: "Hand" }}>7 in</span>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined },
  );
}

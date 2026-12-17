import React from "react";
import { AbsoluteFill } from "remotion";
import { EpisodeData } from "./types";
import { theme } from "./theme";
import generated from "./generated/episode.json";

// Long-form YouTube thumbnail: 1280x720 (16:9). Text is read at phone size, so nothing under 44 px.
const episode = generated as unknown as EpisodeData;

export const Thumbnail: React.FC = () => {
  const t = episode.thumbnail;
  if (!t) return null;
  return (
    <AbsoluteFill style={{ background: theme.bg, fontFamily: theme.sans, color: theme.text }}>
      <div style={{ position: "absolute", left: 70, top: 70, padding: "12px 26px", borderRadius: 999, background: theme.accentSoft, border: `3px solid ${theme.accent}`, fontSize: 40, fontWeight: 700 }}>
        {t.chip}
      </div>

      <div style={{ position: "absolute", left: 70, top: 200, width: 640 }}>
        {t.big.map((word, i) => (
          <div key={i} style={{ fontSize: 150, fontWeight: 900, lineHeight: 0.95 }}>
            {word}
          </div>
        ))}
        <div style={{ fontSize: 52, color: theme.grey, marginTop: 36, lineHeight: 1.2 }}>{t.sub}</div>
      </div>

      <div style={{ position: "absolute", left: 760, top: 250, width: 440, padding: "40px 36px", borderRadius: 24, background: theme.panel, border: `3px solid ${theme.panelEdge}` }}>
        {t.code.map((line, i) => (
          <div
            key={i}
            style={{
              fontFamily: theme.mono,
              fontSize: 50,
              fontWeight: 700,
              padding: "8px 14px",
              marginBottom: 18,
              borderRadius: 12,
              color: i === 0 ? theme.text : "#d8d8e4",
              background: i === 0 ? theme.accentSoft : "transparent",
              border: i === 0 ? `3px solid ${theme.accent}` : "3px solid transparent",
              whiteSpace: "pre",
            }}
          >
            {line}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

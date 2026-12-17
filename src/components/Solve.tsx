import React from "react";
import { useCurrentFrame } from "remotion";
import { Segment } from "../types";
import { enter, theme } from "../theme";
import { VisualView } from "./Visuals";

// Monospace advance width at 26 px (JetBrains Mono is 0.6 em per character).
const CHAR_W = 26 * 0.6;
const GUTTER = 70;

// Solve section: an editor-style code panel on the left, a visual or the current line on the right.
// Lines written so far stay visible. The line this segment explains is highlighted; the newest line fades in.
// Indent guides are drawn per 4 spaces, like an editor, so nesting is visible at a glance.
export const SolveBody: React.FC<{ lines: string[]; seg: Segment; file: string }> = ({ lines, seg, file }) => {
  const f = useCurrentFrame();
  const current = seg.codeLine ?? 0;
  const visibleTo = seg.showUpTo ?? current;
  const lineH = 44; // 14 lines must end above the caption box (top 870 px)
  const rightVisual = seg.visual && seg.visual.type !== "title" && seg.visual.type !== "takeaway" ? seg.visual : null;

  return (
    <>
      {/* Editor tab: the file name, with the accent underline */}
      <div style={{ position: "absolute", top: 112, left: 60, width: 1000, height: 38, display: "flex", alignItems: "flex-end" }}>
        <div style={{ fontFamily: theme.mono, fontSize: 24, color: theme.text, padding: "0 18px 6px", borderBottom: `3px solid ${theme.accent}` }}>{file}</div>
      </div>

      <div style={{ position: "absolute", top: 150, left: 60, width: 1000, padding: "28px 0", background: theme.panel, borderRadius: 18, border: `2px solid ${theme.panelEdge}` }}>
        {lines.map((line, i) => {
          const n = i + 1;
          if (n > visibleTo) return null;
          const isNew = n >= current;
          const isHot = n === current;
          const indent = line.length - line.trimStart().length;
          const guides = Math.floor(indent / 4);
          return (
            <div key={n} style={{ position: "relative", display: "flex", alignItems: "center", height: lineH, background: isHot ? theme.accentSoft : "transparent", opacity: isNew ? enter(f, 0, 14) : 1 }}>
              {Array.from({ length: guides }, (_, g) => (
                <div
                  key={g}
                  style={{ position: "absolute", top: 0, bottom: 0, left: GUTTER + g * 4 * CHAR_W + 2 * CHAR_W, width: 1, background: "rgba(154,154,171,0.22)" }}
                />
              ))}
              <div style={{ width: GUTTER, textAlign: "right", paddingRight: 22, color: theme.grey, fontFamily: theme.mono, fontSize: 26 }}>{n}</div>
              <div style={{ fontFamily: theme.mono, fontSize: 26, whiteSpace: "pre", color: isHot ? theme.text : "#d8d8e4" }}>{line}</div>
            </div>
          );
        })}
      </div>

      <div style={{ position: "absolute", top: 150, left: 1100, width: 760, height: 640, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {rightVisual ? (
          <VisualView visual={rightVisual} />
        ) : (
          <div style={{ opacity: enter(f, 0) }}>
            <div style={{ fontSize: 40, color: theme.grey, fontWeight: 700, marginBottom: 24 }}>Line {current} of {lines.length}</div>
            <div style={{ fontFamily: theme.mono, fontSize: 40, fontWeight: 700, whiteSpace: "pre-wrap", color: theme.accent }}>
              {(lines[current - 1] ?? "").trim()}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

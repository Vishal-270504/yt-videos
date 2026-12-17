import React from "react";
import { useCurrentFrame } from "remotion";
import { Segment } from "../types";
import { enter, theme } from "../theme";
import { VisualView } from "./Visuals";

// Solve section: the code panel on the left shows every line written so far.
// The line this segment explains is highlighted; the newest line fades in.
// The right side shows the segment's visual, or the current line in large type.
export const SolveBody: React.FC<{ lines: string[]; seg: Segment }> = ({ lines, seg }) => {
  const f = useCurrentFrame();
  const current = seg.codeLine ?? 0;
  const visibleTo = seg.showUpTo ?? current;
  const lineH = 44; // 14 lines must end above the caption box (top 870 px)
  const rightVisual = seg.visual && seg.visual.type !== "title" && seg.visual.type !== "takeaway" ? seg.visual : null;

  return (
    <>
      <div style={{ position: "absolute", top: 150, left: 60, width: 1000, padding: "28px 0", background: theme.panel, borderRadius: 18, border: `2px solid ${theme.panelEdge}` }}>
        {lines.map((line, i) => {
          const n = i + 1;
          if (n > visibleTo) return null;
          const isNew = n >= current;
          const isHot = n === current;
          return (
            <div key={n} style={{ display: "flex", alignItems: "center", height: lineH, background: isHot ? theme.accentSoft : "transparent", opacity: isNew ? enter(f, 0, 14) : 1 }}>
              <div style={{ width: 70, textAlign: "right", paddingRight: 22, color: theme.grey, fontFamily: theme.mono, fontSize: 26 }}>{n}</div>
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
              {lines[current - 1] ?? ""}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

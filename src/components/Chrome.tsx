import React from "react";
import { enter, theme, WIDTH } from "../theme";
import { useCurrentFrame } from "remotion";

// Subtitle card at the bottom of every segment. The whole narration is shown so the video works muted.
export const Caption: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 40, minHeight: 170, padding: "26px 34px", background: "rgba(19,19,29,0.94)", borderRadius: 18, border: `2px solid ${theme.panelEdge}`, fontSize: 32, lineHeight: 1.4, opacity: enter(f, 0, 10) }}>
      {text}
    </div>
  );
};

// Top-left label: section name and, in the solve section, the step.
export const Header: React.FC<{ label: string }> = ({ label }) => (
  <div style={{ position: "absolute", top: 40, left: 60, padding: "10px 22px", borderRadius: 999, background: theme.accentSoft, border: `2px solid ${theme.accent}`, color: theme.text, fontSize: 28, fontWeight: 700, letterSpacing: 1 }}>
    {label}
  </div>
);

// Thin progress bar across the top, driven by the global frame.
export const Progress: React.FC<{ fraction: number }> = ({ fraction }) => (
  <div style={{ position: "absolute", top: 0, left: 0, width: WIDTH, height: 8, background: theme.panelEdge }}>
    <div style={{ width: `${Math.min(100, fraction * 100)}%`, height: "100%", background: theme.accent }} />
  </div>
);

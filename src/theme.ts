// One look for every video. Change here, not per scene.
export const theme = {
  bg: "#0b0b12",
  panel: "#13131d",
  panelEdge: "#22222f",
  text: "#f5f5f7",
  grey: "#9a9aab",
  accent: "#3b82f6", // blue: the key idea
  accentSoft: "rgba(59,130,246,0.16)",
  bad: "#e8704a", // coral: the one moment that matters most per video
  sans: "Inter, Arial, sans-serif",
  mono: "'JetBrains Mono', Consolas, monospace",
};

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const GAP_SEC = 0.35; // must match scripts/voice.py

// Fade/slide in over `dur` frames starting at local frame `start`.
export const enter = (frame: number, start: number, dur = 12): number => {
  const t = Math.min(1, Math.max(0, (frame - start) / dur));
  return 1 - Math.pow(1 - t, 3); // ease-out cubic
};

import React from "react";
import { useCurrentFrame } from "remotion";
import { Visual } from "../types";
import { enter, theme } from "../theme";

// Visual area for concept and recap segments. Local frame 0 = segment start.
export const VisualView: React.FC<{ visual: Visual }> = ({ visual }) => {
  const f = useCurrentFrame();
  switch (visual.type) {
    case "title":
      return (
        <Center>
          <div style={{ fontSize: 96, fontWeight: 900, opacity: enter(f, 0), transform: `translateY(${(1 - enter(f, 0)) * 30}px)` }}>
            {visual.title}
          </div>
          <div style={{ fontSize: 40, color: theme.grey, marginTop: 24, opacity: enter(f, 14) }}>{visual.sub}</div>
        </Center>
      );

    case "digits": {
      const names = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands"];
      const L = visual.number.length;
      return (
        <Center>
          <div style={{ display: "flex", gap: 22 }}>
            {visual.number.split("").map((d, i) => {
              const s = enter(f, i * 6, 14);
              return (
                <div key={i} style={{ textAlign: "center", opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
                  <div style={{ width: 150, height: 170, borderRadius: 20, border: `3px solid ${theme.accent}`, background: theme.accentSoft, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 120, fontWeight: 900, fontFamily: theme.mono }}>
                    {d}
                  </div>
                  <div style={{ marginTop: 18, fontSize: 30, color: theme.grey }}>{names[L - 1 - i]}</div>
                </div>
              );
            })}
          </div>
        </Center>
      );
    }

    case "divide":
      return (
        <Center>
          <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap", justifyContent: "center" }}>
            {visual.steps.map((v, i) => {
              const start = i * 40;
              const s = enter(f, start, 16);
              const removed = i > 0 ? visual.steps[i - 1].slice(-1) : null;
              return (
                <React.Fragment key={i}>
                  {i > 0 && (
                    <div style={{ opacity: s, textAlign: "center", width: 150 }}>
                      <div style={{ fontSize: 40, color: theme.grey }}>÷ 10</div>
                      <div style={{ fontSize: 30, color: theme.bad, fontWeight: 700 }}>removed {removed}</div>
                    </div>
                  )}
                  <div style={{ opacity: s, transform: `scale(${0.9 + 0.1 * s})`, padding: "26px 34px", borderRadius: 18, border: `3px solid ${i === visual.steps.length - 1 ? theme.accent : theme.panelEdge}`, background: theme.panel, fontFamily: theme.mono, fontSize: 84, fontWeight: 700 }}>
                    {v}
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </Center>
      );

    case "counter": {
      const rowLen = 38;
      return (
        <Center>
          <div style={{ width: 900, fontFamily: theme.mono, fontSize: 52 }}>
            <div style={{ display: "flex", color: theme.grey, fontSize: 36, paddingBottom: 14, borderBottom: `2px solid ${theme.panelEdge}` }}>
              <div style={{ flex: 1 }}>n</div>
              <div style={{ width: 260 }}>count</div>
            </div>
            {visual.steps.map((r, i) => {
              const s = enter(f, i * rowLen, 12);
              const active = f >= i * rowLen && f < (i + 1) * rowLen;
              return (
                <div key={i} style={{ display: "flex", padding: "14px 18px", opacity: s, background: active ? theme.accentSoft : "transparent", borderRadius: 12, marginTop: 6 }}>
                  <div style={{ flex: 1 }}>{r.n}</div>
                  <div style={{ width: 260, color: active ? theme.accent : theme.text, fontWeight: 700 }}>{r.count}</div>
                </div>
              );
            })}
          </div>
        </Center>
      );
    }

    case "bullets":
      return (
        <Center>
          <div style={{ width: "min(1100px, 100%)" }}>
            <div style={{ fontSize: 68, fontWeight: 900, marginBottom: 40, opacity: enter(f, 0) }}>{visual.heading}</div>
            {visual.items.map((item, i) => {
              const s = enter(f, 10 + i * 24, 14);
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 28, marginTop: 26, opacity: s, transform: `translateX(${(1 - s) * -40}px)` }}>
                  <div style={{ width: 8, height: 60, background: theme.accent, borderRadius: 4 }} />
                  <div style={{ fontSize: 50, fontFamily: /\d|\(|\[/.test(item) ? theme.mono : theme.sans, fontWeight: 400 }}>{item}</div>
                </div>
              );
            })}
          </div>
        </Center>
      );

    case "takeaway": {
      const s = enter(f, 0, 18);
      return (
        <Center>
          <div style={{ transform: `scale(${0.92 + 0.08 * s})`, opacity: s, textAlign: "center" }}>
            <span style={{ fontSize: 110, fontWeight: 900, padding: "10px 30px", background: theme.accent, borderRadius: 14 }}>{visual.big}</span>
            <div style={{ fontSize: 44, color: theme.grey, marginTop: 40 }}>{visual.sub}</div>
          </div>
        </Center>
      );
    }

    case "trace":
      return (
        <div style={{ width: "100%", fontFamily: theme.mono, fontSize: 48 }}>
          <div style={{ display: "flex", color: theme.grey, fontSize: 34, paddingBottom: 12, borderBottom: `2px solid ${theme.panelEdge}` }}>
            <div style={{ flex: 1 }}>n</div>
            <div style={{ width: 200 }}>count</div>
          </div>
          {visual.rows.map((r, i) => {
            const last = i === visual.rows.length - 1;
            return (
              <div key={i} style={{ display: "flex", padding: "12px 16px", marginTop: 8, borderRadius: 12, background: last ? theme.accentSoft : "transparent", border: last ? `2px solid ${theme.accent}` : "2px solid transparent", opacity: enter(f, i * 6, 10) }}>
                <div style={{ flex: 1 }}>{r.n}</div>
                <div style={{ width: 200, fontWeight: 700, color: last ? theme.accent : theme.text }}>{r.count}</div>
              </div>
            );
          })}
        </div>
      );

    case "array":
      return (
        <Center>
          <div style={{ display: "flex", gap: 24 }}>
            {visual.values.map((v, i) => {
              const s = enter(f, i * 8, 12);
              const on = (visual.picked ?? []).includes(i);
              return (
                <div key={i} style={{ textAlign: "center", opacity: s, transform: `translateY(${(1 - s) * 30}px)` }}>
                  <div style={{ width: 150, height: 150, borderRadius: 18, border: `3px solid ${on ? theme.bad : theme.accent}`, background: on ? "rgba(232,112,74,0.15)" : theme.accentSoft, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.mono, fontSize: 72, fontWeight: 700 }}>
                    {v}
                  </div>
                  <div style={{ marginTop: 14, fontSize: 30, color: theme.grey, fontFamily: theme.mono }}>{i}</div>
                </div>
              );
            })}
          </div>
        </Center>
      );

    case "list":
      // A linked list: each node is a box, and the arrow between boxes points the way the pointers point.
      return (
        <Center>
          <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
            {visual.values.map((v, i) => {
              const s = enter(f, i * 10, 12);
              const isLast = i === visual.values.length - 1;
              return (
                <React.Fragment key={i}>
                  {i === 0 && visual.reversed && <div style={{ fontFamily: theme.mono, fontSize: 36, color: theme.grey, marginRight: 14, opacity: s }}>null</div>}
                  <div style={{ width: 130, height: 130, borderRadius: 18, border: `3px solid ${theme.accent}`, background: theme.accentSoft, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.mono, fontSize: 64, fontWeight: 700, opacity: s }}>
                    {v}
                  </div>
                  {!isLast && (
                    <div style={{ width: 80, textAlign: "center", fontSize: 56, color: theme.grey, opacity: enter(f, i * 10 + 6, 10) }}>
                      {visual.reversed ? "←" : "→"}
                    </div>
                  )}
                  {isLast && !visual.reversed && <div style={{ fontFamily: theme.mono, fontSize: 36, color: theme.grey, marginLeft: 14, opacity: s }}>null</div>}
                </React.Fragment>
              );
            })}
          </div>
        </Center>
      );

    case "table":
      return (
        <div style={{ width: "100%", fontFamily: theme.mono, fontSize: 40 }}>
          <div style={{ display: "flex", color: theme.grey, fontSize: 30, paddingBottom: 12, borderBottom: `2px solid ${theme.panelEdge}` }}>
            {visual.headers.map((h, i) => (
              <div key={i} style={{ flex: 1 }}>{h}</div>
            ))}
          </div>
          {visual.rows.map((r, i) => {
            const last = i === visual.rows.length - 1;
            return (
              <div key={i} style={{ display: "flex", padding: "12px 12px", marginTop: 8, borderRadius: 12, background: last ? theme.accentSoft : "transparent", border: last ? `2px solid ${theme.accent}` : "2px solid transparent", opacity: enter(f, i * 6, 10) }}>
                {r.map((cell, j) => (
                  <div key={j} style={{ flex: 1, fontWeight: last ? 700 : 400, color: last ? theme.accent : theme.text }}>{cell}</div>
                ))}
              </div>
            );
          })}
        </div>
      );

    case "asserts":
      return (
        <div style={{ width: "100%" }}>
          <div style={{ fontSize: 50, fontWeight: 900, marginBottom: 30, opacity: enter(f, 0) }}>Tests</div>
          {visual.checks.map((c, i) => {
            const start = 14 + i * 40;
            const pass = f >= start + 24;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, padding: "18px 22px", marginTop: 16, borderRadius: 14, background: theme.panel, border: `2px solid ${theme.panelEdge}`, opacity: enter(f, start, 12), fontFamily: theme.mono, fontSize: 42 }}>
                <div style={{ flex: 1 }}>{c.expr} == {c.want}</div>
                <div style={{ width: 22, height: 40, borderRight: `6px solid ${pass ? theme.accent : "transparent"}`, borderBottom: `6px solid ${pass ? theme.accent : "transparent"}`, transform: "rotate(45deg) translate(-4px,-6px)" }} />
                <div style={{ color: pass ? theme.accent : theme.grey, fontWeight: 700, width: 140 }}>{pass ? "PASS" : "..."}</div>
              </div>
            );
          })}
        </div>
      );
  }
};

const Center: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", top: 150, left: 0, right: 0, height: 640, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
    {children}
  </div>
);

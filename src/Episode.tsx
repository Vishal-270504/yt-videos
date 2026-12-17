import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { EpisodeData, Section, Segment } from "./types";
import { FPS, GAP_SEC, HEIGHT, WIDTH, theme } from "./theme";
import { Caption, Header, Progress } from "./components/Chrome";
import { VisualView } from "./components/Visuals";
import { SolveBody } from "./components/Solve";
import generated from "./generated/episode.json";

const episode = generated as unknown as EpisodeData;

const label = (section: Section, seg: Segment): string => {
  if (seg.visual?.type === "trace") return "DRY RUN";
  if (seg.visual?.type === "asserts") return "TESTS";
  if (section.kind === "solve") {
    return `SOLVE  ·  line ${seg.codeLine} of ${episode.code.lines.length}`;
  }
  return section.kind === "concept" ? "CONCEPT" : "RECAP";
};

const SegmentScene: React.FC<{ section: Section; seg: Segment }> = ({ section, seg }) => (
  <AbsoluteFill>
    <Header label={label(section, seg)} />
    {section.kind === "solve" ? (
      <SolveBody lines={episode.code.lines} seg={seg} file={episode.code.file ?? "Solution.java"} />
    ) : (
      seg.visual && (
        <div style={{ position: "absolute", top: 150, left: 0, right: 0, height: 640 }}>
          <VisualView visual={seg.visual} />
        </div>
      )
    )}
    <Caption text={seg.text} />
  </AbsoluteFill>
);

// Every segment is its own Sequence with its own audio, placed at the exact start frame from voice.py.
export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const totalFrames = episode.totalSec * FPS;

  return (
    <AbsoluteFill style={{ background: theme.bg, fontFamily: theme.sans, color: theme.text, width: WIDTH, height: HEIGHT }}>
      <Progress fraction={frame / totalFrames} />
      {episode.sections.flatMap((section) =>
        section.segments.map((seg) => (
          <Sequence
            key={seg.id}
            from={Math.round(seg.startSec * FPS)}
            durationInFrames={Math.round((seg.durSec + GAP_SEC) * FPS)}
          >
            <SegmentScene section={section} seg={seg} />
            <Audio src={staticFile(seg.audio)} />
          </Sequence>
        ))
      )}
    </AbsoluteFill>
  );
};

import { Composition } from "remotion";
import { Episode } from "./Episode";
import { Thumbnail } from "./Thumbnail";
import { EpisodeData } from "./types";
import { FPS, HEIGHT, WIDTH } from "./theme";
import generated from "./generated/episode.json";

// scripts/voice.py writes src/generated/episode.json. Its length sets the video length.
const episode = generated as unknown as EpisodeData;
const durationInFrames = Math.ceil(episode.totalSec * FPS) + FPS; // 1 s of tail

export const Root: React.FC = () => (
  <>
    <Composition
      id="Episode"
      component={Episode}
      durationInFrames={durationInFrames}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition id="Thumbnail" component={Thumbnail} durationInFrames={1} fps={FPS} width={1280} height={720} />
  </>
);

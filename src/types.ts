// Shape of episodes/<id>/episode.json after scripts/voice.py has added the timings.

export type Visual =
  | { type: "title"; title: string; sub: string }
  | { type: "digits"; number: string }
  | { type: "divide"; steps: string[] }
  | { type: "counter"; steps: { n: string; count: number }[] }
  | { type: "bullets"; heading: string; items: string[] }
  | { type: "takeaway"; big: string; sub: string }
  | { type: "trace"; rows: { n: string; count: string }[] }
  | { type: "asserts"; checks: { expr: string; want: string }[] }
  | { type: "array"; values: number[]; picked?: number[] }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "list"; values: number[]; reversed?: boolean };

export type Segment = {
  id: string;
  text: string;
  visual?: Visual;
  codeLine?: number; // 1-based line of the code this segment explains (solve section only)
  showUpTo?: number; // lines visible up to this line (defaults to codeLine); lets closing braces appear with their block
  startSec: number;
  durSec: number;
  audio: string; // path under public/
};

export type Section = {
  kind: "concept" | "solve" | "recap";
  title: string;
  segments: Segment[];
};

export type EpisodeData = {
  id: string;
  title: string;
  problem: { name: string; sheet: string; step: string; statement: string };
  voice: { name: string; speed: number; resolved?: string };
  code: { language: string; lines: string[]; file?: string };
  sections: Section[];
  totalSec: number;
  metadata?: { title: string; description: string; tags: string[] };
  thumbnail?: { chip: string; big: string[]; sub: string; code: string[] };
};

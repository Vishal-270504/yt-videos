// Checks an episode before any render. Usage: node scripts/check.mjs <episode-id>
// Reads episodes/<id>/episode.json (the script) and src/generated/episode.json (timings from voice.py).
// Exits 1 on any failure, with one line per problem.
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const GAP = 0.35; // must match scripts/voice.py and src/theme.ts

// Section bands in seconds: concept 2:00, solve 3:00, recap 0:30 (5:30 in total).
const BANDS = {
  concept: [115, 125],
  solve: [175, 185],
  recap: [27, 33],
  total: [320, 340],
};
const MAX_LINES = 14;
const MAX_LINE_CHARS = 64;
const MAX_CAPTION_CHARS = 420; // fits four caption lines at 32 px

export function checkEpisode(id) {
  const problems = [];
  const script = JSON.parse(readFileSync(join(root, "episodes", id, "episode.json"), "utf8"));
  const gen = join(root, "src", "generated", "episode.json");
  if (!existsSync(gen)) return [`no timings: ${gen} missing, run voice.py first`];
  const timed = JSON.parse(readFileSync(gen, "utf8"));
  if (timed.id !== id) problems.push(`generated timings are for ${timed.id}, not ${id}; rerun voice.py`);

  const lines = script.code.lines;
  if (lines.length > MAX_LINES) problems.push(`code has ${lines.length} lines, max ${MAX_LINES}`);
  lines.forEach((l, i) => {
    if (l.length > MAX_LINE_CHARS) problems.push(`code line ${i + 1} is ${l.length} chars, max ${MAX_LINE_CHARS}`);
  });

  // Section lengths (segment audio plus the gap after each segment).
  let total = 0;
  for (const sec of timed.sections) {
    const len = sec.segments.reduce((s, seg) => s + seg.durSec + GAP, 0);
    total += len;
    const band = BANDS[sec.kind];
    if (band && (len < band[0] || len > band[1])) {
      problems.push(`${sec.kind} section is ${len.toFixed(1)}s, must be ${band[0]}-${band[1]}s. Shorten or lengthen its narration`);
    }
  }
  if (total < BANDS.total[0] || total > BANDS.total[1]) {
    problems.push(`total is ${total.toFixed(1)}s, must be ${BANDS.total[0]}-${BANDS.total[1]}s`);
  }

  // Solve section: every code line is revealed in order, and the last segment shows the whole code.
  const solve = timed.sections.find((s) => s.kind === "solve");
  if (!solve) problems.push("no solve section");
  else {
    const covered = new Set();
    let prev = 0;
    for (const seg of solve.segments) {
      if (!seg.codeLine || seg.codeLine < 1 || seg.codeLine > lines.length) {
        problems.push(`segment ${seg.id} has codeLine ${seg.codeLine}, must be 1-${lines.length}`);
        continue;
      }
      if (seg.codeLine < prev) problems.push(`segment ${seg.id} explains line ${seg.codeLine} after line ${prev}: code must go in order`);
      prev = seg.codeLine;
      const to = seg.showUpTo ?? seg.codeLine;
      for (let n = seg.codeLine; n <= to; n++) covered.add(n);
    }
    for (let n = 1; n <= lines.length; n++) {
      if (!covered.has(n)) problems.push(`code line ${n} is never shown or explained`);
    }
  }

  // Narration and captions.
  for (const sec of timed.sections) {
    for (const seg of sec.segments) {
      if (!existsSync(join(root, "public", seg.audio))) problems.push(`missing audio ${seg.audio}`);
      if (seg.text.length > MAX_CAPTION_CHARS) problems.push(`${seg.id} caption is ${seg.text.length} chars, max ${MAX_CAPTION_CHARS}`);
      if (/\/\/|[\[\]{}]/.test(seg.text)) problems.push(`${seg.id} narration has code symbols; say them in words`);
    }
  }
  return problems;
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, "/")}` || process.argv[1].endsWith("check.mjs")) {
  const id = process.argv[2];
  if (!id) {
    console.error("usage: node scripts/check.mjs <episode-id>");
    process.exit(2);
  }
  const problems = checkEpisode(id);
  if (problems.length) {
    for (const p of problems) console.log(`FAIL ${p}`);
    process.exit(1);
  }
  console.log(`OK check ${id}`);
}

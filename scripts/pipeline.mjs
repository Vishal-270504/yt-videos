// One command per video: node scripts/pipeline.mjs <episode-id> [--assets-only]
// Full run: voice -> check -> typecheck -> render -> QA -> frames -> thumbnail -> metadata.
// --assets-only: check -> thumbnail -> metadata (no voice, no render). Use it when only text or the thumbnail changed.
// Stops at the first failing step and says which one.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { checkEpisode } from "./check.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith("--"));
const assetsOnly = args.includes("--assets-only");
if (!id) {
  console.error("usage: node scripts/pipeline.mjs <episode-id> [--assets-only]");
  process.exit(2);
}

// Python: DSA_PYTHON if set, else the sibling faceless-shorts venv (it already has Kokoro installed).
const python = process.env.DSA_PYTHON || join(root, "..", "faceless-shorts", ".venv", "Scripts", "python.exe");
const ffmpeg = "ffmpeg";
const ffprobe = "ffprobe";

function run(label, cmd, args, opts = {}) {
  console.log(`\n== ${label}`);
  const r = spawnSync(cmd, args, { cwd: root, stdio: "inherit", shell: process.platform === "win32", ...opts });
  if (r.status !== 0) {
    console.error(`\nSTOP: ${label} failed (exit ${r.status}). Fix it and rerun the pipeline.`);
    process.exit(1);
  }
}

function capture(cmd, args) {
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8", shell: process.platform === "win32" });
  return r.stdout ?? "";
}

function fmt(sec) {
  return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
}

// 0. Preconditions
if (!existsSync(join(root, "episodes", id, "episode.json"))) {
  console.error(`STOP: episodes/${id}/episode.json not found`);
  process.exit(1);
}
if (!assetsOnly && !existsSync(python)) {
  console.error(`STOP: Python not found at ${python}. Set DSA_PYTHON to a Python with kokoro, soundfile and numpy.`);
  process.exit(1);
}

// 1. Voice (full run only)
if (!assetsOnly) run("voice", python, ["scripts/voice.py", id]);

// 2. Check
console.log("\n== check");
const problems = checkEpisode(id);
if (problems.length) {
  for (const p of problems) console.log(`FAIL ${p}`);
  console.error("\nSTOP: check failed. Edit the episode file and rerun.");
  process.exit(1);
}
console.log("OK");

const timed = JSON.parse(readFileSync(join(root, "src", "generated", "episode.json"), "utf8"));

if (!assetsOnly) {
  // 3. Typecheck
  run("typecheck", "npx", ["tsc", "--noEmit"]);

  // 4. Render
  mkdirSync(join(root, "out"), { recursive: true });
  const out = join(root, "out", `${id}.mp4`);
  run("render", "npx", ["remotion", "render", "src/index.ts", "Episode", out]);

  // 5. QA: duration, streams, size
  console.log("\n== QA");
  const probe = JSON.parse(
    capture(ffprobe, ["-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height", "-of", "json", out]) || "{}"
  );
  const duration = parseFloat(probe.format?.duration ?? "0");
  const video = probe.streams?.find((s) => s.codec_type === "video");
  const audio = probe.streams?.find((s) => s.codec_type === "audio");
  const qaProblems = [];
  if (duration < 320 || duration > 340) qaProblems.push(`duration ${duration.toFixed(1)}s, must be 320-340s`);
  if (!audio) qaProblems.push("no audio stream");
  if (!video || video.width !== 1920 || video.height !== 1080) qaProblems.push(`video size ${video?.width}x${video?.height}, must be 1920x1080`);
  console.log(`duration ${duration.toFixed(1)}s | video ${video?.width}x${video?.height} | audio ${audio ? "yes" : "NO"}`);
  if (qaProblems.length) {
    for (const p of qaProblems) console.log(`FAIL ${p}`);
    console.error("\nSTOP: QA failed.");
    process.exit(1);
  }

  // 6. Frame sheet for a human check: one frame at the middle of every segment.
  const qaDir = join(root, "notes", "qa", id);
  mkdirSync(qaDir, { recursive: true });
  for (const sec of timed.sections) {
    for (const seg of sec.segments) {
      const t = seg.startSec + seg.durSec / 2;
      run(`frame ${seg.id}`, ffmpeg, ["-y", "-v", "error", "-ss", t.toFixed(2), "-i", out, "-frames:v", "1", "-vf", "scale=640:-1", join(qaDir, `${seg.id}.png`)]);
    }
  }
  // Contact sheet via a concat list. Glob input is not available in every ffmpeg build (Windows builds lack it).
  const frames = readdirSync(qaDir).filter((f) => /^s\d+\.png$/.test(f)).sort();
  if (frames.length) {
    const list = frames.map((f) => `file '${f}'\nduration 1`).join("\n") + `\nfile '${frames[frames.length - 1]}'\n`;
    writeFileSync(join(qaDir, "list.txt"), list, "utf8");
    run("contact sheet", ffmpeg, ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", "list.txt", "-vf", "tile=5x3", "-frames:v", "1", "contact-solve.png"], { cwd: qaDir });
  }
}

// 7. Thumbnail: 1280x720 PNG (YouTube long-form size), under 2 MB.
mkdirSync(join(root, "thumbnails"), { recursive: true });
run("thumbnail", "npx", ["remotion", "still", "src/index.ts", "Thumbnail", join("thumbnails", `${id}.png`)]);
const thumbPath = join(root, "thumbnails", `${id}.png`);
const thumbSize = statSync(thumbPath).size;
const thumbProbe = JSON.parse(capture(ffprobe, ["-v", "error", "-show_entries", "stream=width,height", "-of", "json", thumbPath]) || "{}");
const tw = thumbProbe.streams?.[0]?.width;
const th = thumbProbe.streams?.[0]?.height;
if (tw !== 1280 || th !== 720 || thumbSize >= 2 * 1024 * 1024) {
  console.error(`\nSTOP: thumbnail is ${tw}x${th}, ${(thumbSize / 1024).toFixed(0)} KB. Must be 1280x720 and under 2 MB.`);
  process.exit(1);
}
console.log(`thumbnail ${tw}x${th}, ${(thumbSize / 1024).toFixed(0)} KB`);

// 8. Metadata: title, description, tags, chapters, thumbnail spec.
const m = timed.metadata ?? { title: timed.title, description: timed.problem.statement, tags: [] };
const chapters = [];
let t = 0;
for (const sec of timed.sections) {
  chapters.push(`${fmt(t)} ${sec.title}`);
  t += sec.segments.reduce((s, seg) => s + seg.durSec + 0.35, 0);
}
const titleLen = m.title.length;
const lines = [
  `# ${m.title}`,
  "",
  `**Title (${titleLen} characters, limit 100):** ${m.title}`,
  "",
  "**Description:**",
  m.description,
  "",
  "**Chapters:**",
  ...chapters.map((c) => `- ${c}`),
  "",
  `**Tags:** ${m.tags.join(", ")}`,
  "",
  `**Thumbnail:** thumbnails/${id}.png (1280x720, PNG, under 2 MB)`,
  `**Thumbnail text:** ${timed.thumbnail?.big.join(" ") ?? ""} | ${timed.thumbnail?.sub ?? ""}`,
  "",
];
writeFileSync(join(root, "metadata", `${id}.md`), lines.join("\n"), "utf8");
console.log(`\nDONE ${id}: metadata/${id}.md, thumbnails/${id}.png${assetsOnly ? " (assets only)" : `, out/${id}.mp4`}`);

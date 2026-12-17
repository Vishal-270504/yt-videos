# DSA React Videos: plan

## Goal
One command turns a structured episode file into a finished landscape YouTube video of about 5:30 (320-340 s: the 2:00, 3:00 and 0:30 parts you asked for add up to 5:30, not 5:00) about one problem from the Strivers A2Z DSA sheet, with a male narrator, built with React (Remotion). Every later video is the same job with a new episode file.

## Fixed format per video
| Section | Length | What happens |
|---|---|---|
| Concept | 120 s (115-125) | Explain the idea the problem tests, with visuals. No code yet. |
| Solve | 180 s (175-185) | Write the solution line by line. Each code line appears only while its narration plays, and the narration says what the line does and why. Then a dry run and complexity. |
| Recap | 30 s (27-33) | Brief summary of the concept, the solution and the takeaway. |

Output: `out/<id>.mp4`, 1920x1080, 30 fps, H.264 + AAC audio.

## Stages (all run by `node scripts/pipeline.mjs <id>`)
1. **Problem pick**: the sheet order file `sheet/a2z.json` names the next problem. Status is set there.
2. **Script**: `episodes/<id>/episode.json`. Sections, narration segments, code lines. Written by hand (or by the script-writer agent) from the checklist in CLAUDE.md.
3. **Voice**: `scripts/voice.py` makes one WAV per narration segment with Kokoro (male voice `am_michael`), writes `public/audio/<id>/manifest.json` with each segment's exact length. Segments are cached by hash of (text, voice, speed), so unchanged segments are not regenerated.
4. **Check**: `scripts/check.mjs` enforces the section lengths, the code line rules and the on-screen text rules. It fails fast, before any render.
5. **Typecheck**: `tsc --noEmit`.
6. **Render**: Remotion renders `out/<id>.mp4`. The timeline comes from the manifest (`calculateMetadata`), so the video is always the same length as its audio.
7. **QA**: `ffprobe` checks duration (290-310 s), audio stream, resolution. `ffmpeg` pulls one frame per section and per code line into `notes/qa/<id>/`, so a human or the agent can read them.
8. **Metadata**: `metadata/<id>.md` (title, description, tags, chapter list) from the episode file.
9. **Log**: `notes/improvements.md` gets 2-3 concrete items per video, and the next video must apply the open ones.

## Loop review: gaps found and how they are filled
A first pass found these problems. Each one has a fix in the design above or in the list below.

1. **Narration and visuals drift apart.** Whisper alignment is fragile. Fix: generate each segment as its own audio file, so its start time is known exactly. No Whisper step.
2. **Sections can run long or short.** Fix: the check stage enforces the per-section bands before rendering. If a band fails, shorten that section's text and rerun. Speed is not changed to force a fit, because a voice that is too fast or slow sounds bad.
3. **A code line can appear before it is explained, or never be explained.** Fix: the check requires exactly one code segment per code line, in order.
4. **Code lines too long for the screen.** Fix: check fails if a line is over 64 characters, or the file has more than 14 lines (font size and layout fit that).
5. **Re-running wastes time.** Fix: voice cache by content hash; render writes to `out/`; pipeline skips steps whose inputs did not change (manifest hash stored).
6. **Remotion needs Chrome headless on first render.** Fix: `npx remotion browser ensure` is part of setup, and the pipeline calls it when missing.
7. **Fonts differ between machines.** Fix: Inter and JetBrains Mono are bundled with `@fontsource` packages, not read from the system.
8. **Kokoro is slow to load and needs a model download.** Fix: the voice step reuses the existing Kokoro install in `../.venv` (the faceless-shorts venv already has it). If the venv is missing, setup says how to create one. Voice model loads once per run, not once per segment.
9. **Python and Node both needed.** Fix: pipeline checks both at start and prints one clear error naming what is missing.
10. **Long-form needs more than one visual per beat.** Concept visuals switch every 15-25 s, so the picture changes within a segment too. Visual components take the segment's time window as props.
11. **Problem name and sheet version uncertain.** Search found "Count Digits" as the first problem of A2Z Step 1.4 (Know Basic Maths). Another copy of the sheet lists different problems. Fix: the sheet order file stores the source URL. The user checks the first entry against takeuforward.org before the video is published. The video never claims a count of problems in the sheet.
12. **Copying the source material.** Fix: scripts, code and visuals are original. The description credits the sheet and links to it. Nothing is taken from Striver's videos or slides.
13. **Remotion license.** Remotion is free for individuals and small teams, with a company license needed above that. Fix: note in CLAUDE.md, check before any monetised use.
14. **Thumbnail missing.** Out of scope for the first version. Metadata includes a thumbnail text line for later.
15. **Language.** Python is the code track for version 1. A Java track is a later episode option (`code.language` in the episode file), not part of this build.
16. **No tests unless asked.** The check stage and the QA stage are the self-checks. Unit tests are not written unless the user asks.
17. **Git.** Repo is local only. No push without the user's OK. `out/` and `public/audio/` are not committed (they are generated).

## Out of scope for this build
- Upload to YouTube.
- Java track.
- Thumbnail images.
- Background music.

## Done means
- `node scripts/pipeline.mjs dsa-01-count-digits` runs from a clean state and produces `out/dsa-01-count-digits.mp4`.
- The check passes, typecheck passes, QA passes (duration 320-340 s, audio present, 1920x1080).
- Frames from QA were read and each section matches its narration.
- CLAUDE.md and AGENTS.md let a new session produce the next video with no extra questions.

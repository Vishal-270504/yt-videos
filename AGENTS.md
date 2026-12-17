# Agents for this repo

This repo makes one 5-minute DSA video per problem. Each role below does one step. The main session runs them in order and checks the result. Rules that apply to every role are in `CLAUDE.md`.

## Pipeline contract (the handoff between roles)
| Step | Input | Output | Done when |
|---|---|---|---|
| 1. Pick | `sheet/a2z.json` | one problem, status `doing` | it is the first `todo` |
| 2. Script | the problem statement, the solution | `episodes/<id>/episode.json` | every rule in CLAUDE.md "Episode file rules" holds |
| 3. Voice | episode file | `public/audio/<id>/*.wav`, `src/generated/episode.json` | voice prints OK |
| 4. Check | both files | exit 0 | section lengths, code rules and coverage pass |
| 5. Render | timed episode | `out/<id>.mp4` | Remotion finishes |
| 6. QA | MP4 and frames | `notes/qa/<id>/` | duration 320-340 s, audio present, 1920x1080, frames match narration |
| 7. Thumbnail | episode `thumbnail` block | `thumbnails/<id>.png` | 1280x720 PNG, under 2 MB, text readable at small size |
| 8. Metadata | episode `metadata` block, chapters | `metadata/<id>.md` | title 60 characters or fewer, description and chapters read correctly |
| 9. Log | the QA result | `notes/improvements.md` | 2-3 new items, old items marked done or still open |

The pipeline runs steps 3-7 together: `node scripts/pipeline.mjs <id>`. When only text or the thumbnail changes, run it with `--assets-only` to skip voice and render.

## Roles

### script-writer
- Reads: `CLAUDE.md`, `notes/improvements.md` (open items), the problem statement.
- Writes: `episodes/<id>/episode.json`.
- Must: one concept idea per segment; every code line explained with what and why; dry run on a real example; edge cases named; narration in plain English; section word counts about 3 words per second (concept about 330 words, solve about 520, recap about 80).
- Must not: put code symbols in `text`; write code lines longer than 64 characters; add timings.

### voice-producer
- Runs: `python scripts/voice.py <id>`, then `node scripts/check.mjs <id>`.
- If the section check fails: say which section and by how many seconds. Shorten or lengthen that section's narration. Do not change speed to fit.
- Does not edit the code or the visuals.

### scene-builder
- Owns: `src/components/*` and `src/Episode.tsx`.
- Adds a visual type only when a segment needs one that does not exist. Adds it to `src/types.ts` and `src/components/Visuals.tsx`, then typechecks.
- Keeps one look: the colours and fonts in `src/theme.ts`.

### renderer
- Runs: `node scripts/pipeline.mjs <id>` (or the steps by hand if a step needs a fix).
- Reports the QA numbers: duration, size, audio yes or no.
- If Chrome is missing: `npx remotion browser ensure`, then rerun.

### qa-reviewer
- Reads the frames in `notes/qa/<id>/` (a contact sheet plus one frame per segment).
- Checks: each visual matches its narration; the code panel shows the line being explained; no text cut off; captions readable.
- Reports problems as the segment id and what is wrong. Fixes go back to the script-writer or scene-builder.

## Main session checklist (before saying a video is done)
- [ ] `node scripts/check.mjs <id>` prints OK.
- [ ] `npx tsc --noEmit` passes.
- [ ] Render finished; duration 320-340 s; audio stream present.
- [ ] Frames checked; every code line appeared with its explanation.
- [ ] `metadata/<id>.md` reviewed.
- [ ] `notes/improvements.md` updated.
- [ ] `sheet/a2z.json` status set to `done`.
- [ ] Told the user: the sheet step to verify, the Java integer edge case if it applies, and that nothing was committed or pushed.

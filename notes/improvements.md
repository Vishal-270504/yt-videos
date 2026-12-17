# Improvement log

Read the open items before every new episode. Add 2-3 concrete items after every video.

## Open
- dsa-01: verify the sheet step and first problem on takeuforward.org before publishing (search results disagreed on the exact sheet). Status in sheet/a2z.json stays `verified: false` until then.
- dsa-01: Java `Math.abs(Integer.MIN_VALUE)` stays negative, so the code returns 0 for the smallest int. Decide: add a note in the description, or handle it in the code.
- dsa-01: the video is 5:32 (331.9 s). The user's three parts add to 5:30, so the title "5 min" is loose. Confirm the length target with the user before the next episode.
- Next episode: the narration must fit the bands on the first try. Budget per segment at speed 1.1 is about 2.9 words per second, so plan about 330 words for concept, 500 for solve, 80 for recap.

## Done
- dsa-01 (Dec 17): speaking rate measured at 2.6 words per second at speed 1.0 for am_michael. At 1.1 the rate is about 2.9.
- dsa-01: the code panel overflowed the captions with 14 lines at 60 px per line. Fixed to 44 px per line; the panel now ends above the caption box.
- dsa-01: dry-run and test segments showed "SOLVE · line 12 of 14". They now show "DRY RUN" and "TESTS".
- Windows ffmpeg builds do not support glob input (`-pattern_type glob`). The contact sheet now uses a concat list written inside the QA folder.
- The pipeline stops at a failing voice step with a clear error. Stopping a voice process by hand reports as a failed voice step, so rerun the step rather than the whole pipeline.

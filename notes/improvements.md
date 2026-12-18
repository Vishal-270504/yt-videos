# Improvement log

Read the open items before every new episode. Add 2-3 concrete items after every video.

## Open
- dsa-01: verify the sheet step and first problem on takeuforward.org before publishing (search results disagreed on the exact sheet). Status in sheet/a2z.json stays `verified: false` until then.
- dsa-01: Java `Math.abs(Integer.MIN_VALUE)` stays negative, so the code returns 0 for the smallest int. Decide: add a note in the description, or handle it in the code.
- dsa-01: the video is 5:32 (331.9 s). The user's three parts add to 5:30, so the title "5 min" is loose. Confirm the length target with the user before the next episode.
- Next episode: the narration must fit the bands on the first try. Budget per segment at speed 1.1 is about 2.9 words per second, so plan about 330 words for concept, 500 for solve, 80 for recap.

## Open (after dsa-03 and dsa-04)
- dsa-01 and dsa-02 are rendered with the old look (no file tab, no indent guides). Re-render both if the series should match. Their thumbnails were regenerated without the eyebrow chip.
- The Solve layout now has a file tab and indent guides. Check on the first real viewing that the tab does not crowd the code panel.
- Background: the craft floor allows textures only from the subject's world, so there is no decorative grid. If a stronger background is wanted, it has to come from the subject (for example, a faint line-number gutter), not from a generic pattern.

## Done (Dec 18, batch 4)
- dsa-05 Binary Search (LeetCode 704) and dsa-06 Maximum Subarray (LeetCode 53) added. Both pass the check and QA frames.
- Fixed: bullets visual had a fixed 1100 px width, so in the solve panel the Complexity block overflowed over the code. Now capped at the panel width. dsa-03 to dsa-06 re-rendered.
- Lesson: keep solve-panel bullet items short (under about 20 characters) so they fit the 760 px panel.
- Open: dsa-01 and dsa-02 do not have this fix or the file tab in their videos. Not re-rendered, as asked.

## Done (Dec 17, batch 3)
- dsa-03 Valid Parentheses (LeetCode 20): teaching order now starts with a failing approach (counting), then the fix (a stack). Dry run traces a crossed input that counting misses.
- dsa-04 Reverse Linked List (LeetCode 206): concept uses a linked list visual, and a three-pointer table for the first pass. Dry run shows each pass as a row.
- Solve panel: file tab (Solution.java) and indent guides per 4 spaces, like an editor.
- Thumbnails: removed the eyebrow chip above the title (craft floor rule). Code card widened for the longer lines.

## Done
- dsa-01 (Dec 17): speaking rate measured at 2.6 words per second at speed 1.0 for am_michael. At 1.1 the rate is about 2.9.
- dsa-01: the code panel overflowed the captions with 14 lines at 60 px per line. Fixed to 44 px per line; the panel now ends above the caption box.
- dsa-01: dry-run and test segments showed "SOLVE · line 12 of 14". They now show "DRY RUN" and "TESTS".
- Windows ffmpeg builds do not support glob input (`-pattern_type glob`). The contact sheet now uses a concat list written inside the QA folder.
- The pipeline stops at a failing voice step with a clear error. Stopping a voice process by hand reports as a failed voice step, so rerun the step rather than the whole pipeline.

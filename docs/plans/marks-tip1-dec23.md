# Marks, tips 1 and 2: how they are built (INK, Dec 23, 2026). Notes for whoever continues (me, after a summary).

Brief: `F:\wrizo-work\fable-orders\marks-build-brief-dec23.md` (third version; "Comment", not "Remark"). Pictures: `F:\wrizors-dec22-menus\set2\` 01-09 (menus-2-index.md). Engine: `store/marks.ts` (pure). Tip 0 is built and pushed (`ink/dec23-marks-tip0` @ `f0e7abefe`): `store/markActs.ts` + `textUndo.ts` (`recordMark(act)`; `undo()`/`redo()` hand back `{ text, caret, mark?: MarkStep }`), `store/carryMarks.ts` (in `carryPageSettings`), `store/partMarks.ts` (+ `reorg/parts.ts`). Tip 1 and 2 branch from it.

## The seams found in the code (read, not guessed)
- **The Draft/Revise page is a ROW model** (`store/lineRows.ts`): one `wz-row` per logical line, `rowHtml(line, local) = decorateLineForCard(line, local)`; a key rewrites ONE row; `written` WeakMap compares what was last written. `refreshLens` (Outline numbers) is the precedent for a per-row overlay drawn off the key. `ForwardOnlyEditor.tsx` is the editor (`freeEdit = mode === 'drafting' || 'revise'`); Free Write is its `journal` branch: NO marks there.
- **Drawing = inject spans into a row's html**, never `::highlight`. A mark's absolute place [s,e) is cut per line with `R.starts`; per line, walk the decorated html (tags vs text, entities counted as one char), closing/reopening `<span class="wz-mk wz-mk-N">` at every tag boundary so nesting stays valid. Rows with no marks are untouched; marks in a row are part of its `written` string, so an unchanged row is never rewritten.
- **In a key only sums run**: `afterEdit` (engine) shifts up to 200 places by the edit; only the edited row is rewritten (its marks pieces recomputed). Reading words, the numbers and the list wait for the pause (`locate`, list state).
- **Feedback tab = `components/Tutor.tsx`** (the Back menu's Feedback). `analyzeCard`, `FeedbackLenses` render at ~1090. The Tutor holds NO editor reference (A13, `tu1.mjs` walks every control: no insert/apply/copy keyword, no control changes the page text). So `MarksList` takes its data from a module store (`store/markState.ts`: per-entry `{ list, placed }`, subscribe) and acts through window events the editor listens for (like `WIRE_FORMAT_EVENT`).
- **A small bar over a selection** exists only in Wire In (`flux3/FluxSelectionBar.tsx`, portal + `selectionchange`): the template for the marks bar.
- **Undo**: Draft's Ctrl Z is `textUndo.ts` (ForwardOnlyEditor ~461 `onUndoRedoKeyDraft`): when `snap.mark` is set, apply it with `applyMarkStep(list, snap.mark, nowIso)` and save; the text is the same.
- **Saves**: `saveJournalEntry({ ...entry, pageSettings: { ...ps, marks } })` (the carry guard keeps other devices' marks). Cap 200 (`atMarkCap`).
- **Per-Page keys census**: `marks-tip0-dec23.mjs` C1 lists every writer of `pageSettings`; the egress census (`egress-census-dec22.mjs` E5) forbids the NAME `marks` in any sink/road file (use `store/carryMarks.ts` helpers there).

## Slices (each its own tip commit; red-first checks; both legs)
1. `store/markState.ts` (+ pure ops in `store/markOps.ts`): make/recolour/bin/toggle on a selection, each returns `{ list, act }`; the state per entry; save; undo hookup. Unit check.
2. Drawing: `store/markDraw.ts` (pure: pieces per line, html injection) + `lineRows.ts` hook + CSS (`.wz-mk-1..3`, Blue thicker and lower than her underline; four themes) + the eye.
3. The list (`MarksList`) in the Feedback tab: head `MARKS n`, eye, three colour buttons + comment, rows (swatch, words), jump (press a row), bin, "In Other Sections N".
4. The small bar over a selection (portal): B I U (existing format events) | Blue Rose Stone | Comment (tip 2).
5. Live checks (typing 200 marks on 50,000 words vs none; page stands still; Undo order; two devices; no leaks) + frames (Machina night/day 2560, night 1366, Arbor day 2560, Flux, Nomad).
6. Tip 2: Comments (the box, the number in the margin, "Its words are gone.").

## Words (lexicon, declare in `docs/cleanup/c13-10c-new.txt`): Marks, Blue, Rose, Stone, Comment, "No marks yet. Select some words and press a colour, or press a colour and drag." (tip 3 half: until tip 3 only "Select some words and press a colour."), In Other Sections, Yours, From Readers (later).

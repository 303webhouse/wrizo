# Marks and Figures: how they are kept (INK, Dec 22, 2026). A plan for Fable. No code.

Asked in Fable's 12:15 pm (Nick's M5 and M6, both yes). Read at `4d781f584`. **Ruled at 12:45 pm:** marks beside the words, figures in the words, with seven changes (folded in below, marked *12:45*). M-0 is built (`store/forEgress.ts`, `egress-census-dec22.mjs`); nothing else is.

## What the app does today that decides it
- A Page's words are one string. Two devices that both changed it are put back together by a **whole-line three-way merge** (`textMerge.ts`, `syncApply.ts` #79); a field beside the words is carried only when the words are equal (`carryPageSettings`).
- Split, join, move and undo of the words are line-and-offset work. Footnotes ride them because they are **in the words** (`footnotes.ts`: `splitWithNotes`).
- An older tab that meets a field it does not know **keeps it** (spread copies; `unknown-field-unit`). It does not keep what it cannot read in the words from showing: it shows it, counts it and exports it.
- The server deletes any file no row of hers names as `file:<id>` after 7 days (`sweepUnnamedFiles` reads every row as text).

## 1. Marks (a highlight, and her words on it)
**Choice: beside the words, in `pageSettings.marks`** (an open jsonb that already syncs; no server code, no migration). A script's mark is on the line's element instead (`ScriptEl.mark`, so `mergeScriptLines` carries it with the line, and its id).
- A mark: `{ id, q, pre, post, c, note?, at }`. `q` is the marked words; `pre` and `post` are up to 24 characters either side; `c` is one of three colours; `at` stamps the last change. Cap: 200 a Page, a note 500 characters.
- **Where it sits:** *12:45* **an edit inside a mark keeps the mark.** While the Page is open, each mark's place is carried through the edit itself (the change's start, end and length move every mark after it, and a change inside one stretches or trims it), and its words `q` are refreshed after. The search by `q` between `pre` and `post` is for changes this tab did not see (a pull, a load, an undo past a restart). A mark neither can find stays in the list as "its words changed": never dropped, never guessed; she can re-attach or delete it.
- *12:45* **Nothing of it runs in a key.** The place is worked out off the key, for the changed line only. A check measures typing on the 50,000-word Page with 200 marks, against the same Page with none.
- *12:45* **A bare highlight goes when she deletes its words, and Undo brings back both. A remark (a mark with words on it) never goes by itself:** it stays in the list as "its words changed". At the cap (200 a Page) it says so, and makes none more.
- **Why not in the words:** Rule A. A note inside the words (a `==...==` run, a note line beside the footnotes) would be shown, counted, sent to the Tutor and exported by **every tab that does not know it yet**, and the app has eight readers of the notes block today. Beside the words, an older tab cannot leak what it never reads.
- **What breaks beside the words:** (a) the words change under a mark: re-anchoring covers typing, undo, split, join; it fails only when she rewrites the marked words themselves, and then says so. (b) A split or join of a Part must carry the marks whose words moved (the `splitWithNotes` job, once). (c) Two devices: marks are unioned by `id`, the newer `at` wins, a delete is a tombstone (the swatch rule, `mergeSwatches`); the words merge first, then every mark is re-anchored in the result. *12:45* **(b) and (c) are in M-1**, not later: without them two devices, or one split, would lose her remarks in silence.
- **What breaks in the words:** an older tab leaks her notes (Rule A fails there until it updates); the line merge can keep both versions of a line and so two copies of a mark; every reader of the notes block would have to tell a mark's note from a footnote.
- **Rule A as a check, not a comment** (*12:45*, **built as M-0**): `forEgress(text)` is the one door out of the Page's words (today the identity; the Tutor's delta and selection go through it). `egress-census-dec22` has two halves: **every road that sends or writes out a Page's words** (the sink files, each listed and classed; the twelve words' roads, each with what it strips today) and **every road that carries `pageSettings` out** (`reorg/publishing.ts`, `store/pageExport.ts`, `store/scriptExport.ts`, `store/scriptPdf.ts`, each with the keys it reads, never the whole object). The remarks are on neither: no road names `marks`, and a new sink, or a road that starts to read the settings, fails until it is listed.
- **Moves with the words, by act:** typing (re-anchor on change), undo (the words come back, the mark is found again), split and join (above), another device (above). Making, recolouring, noting and deleting a mark are her acts, each with its own Undo line in the list, as a swatch has.

## 2. Figures (a picture, a table, a chart)
**Choice: in the words, as one block line each**, because a figure sits at a place in the flow and must go through split, join, move, undo and the line merge as a paragraph does, for free.
- Picture: a line `![caption](file:<id>){w=1200 h=800}`. **Rule B holds by construction:** the name is `file:<id>`, the one form the sweep reads, and it is in the Page's own row. The size is in the line so the page can lay the row out before the picture loads.
- Table: a run of pipe-table lines (`| a | b |`, a header rule), a caption line. Chart: a fenced block, kind on its first line (bars, line, pie, dots) and her numbers as rows; the drawing is worked out each time, never saved.
- Number and caption follow the Doc's style guide; the numbers are worked out at draw time (a move renumbers). A list of figures is read from the Page, not kept.
- **Pictures:** the Photo Card's own path and limits (2 MB, 2560 px, 500 MB an account, `filesCore.ts`); nothing new on the server. A picture removed from the Page is named by no row and is swept after 7 days, as a Card's is.
- **Out of the count and the Tutor:** a figure's caption, cells and numbers are left out of the word count (the client's `wordCount.ts` and the server's twin, which learns the figure lines: *12:45* yes), as footnotes are. *12:45* **The AI is sent "[Table 1]" and nothing inside it,** for now (`forEgress` does it in F-1). **Find and Replace see captions and cells, never the `file:` name.**
- *12:45* **Nothing she types or pastes turns into a figure by itself:** a figure is made only by its own press. **A Page's name, a mirrored Card, Recent and search never show a figure's raw line** (each reads the words through the one door). **Free Write and the phone show a figure as one closed block.**
- **Word and PDF carry all three:** `proseDocx.ts` and `publishingHtml.ts` each learn three block kinds; a chart is drawn to an image for Word. This is where the size is.
- **An older tab** shows a figure as its plain text and keeps it intact (line-based; nothing it can drop); it counts those words until it updates. The only cost is a wrong count on a tab that is out of date.

## 3. The slices
| Slice | What | Size | Saved data it adds |
|---|---|---|---|
| M-0 | `forEgress` and its census, nothing visible (**built**) | Small | None |
| M-1 | Marks on a Page: make, colour, note, list, jump, carry-through-the-edit, re-anchor, the join by `id` across devices, split and join, cap, eye | Medium to large | `pageSettings.marks` |
| M-2 | Marks on a script: Revise on scripts and `ScriptEl.mark` | Medium | `ScriptEl.mark` |
| F-1 | Picture: insert, caption, number, layout row, Word and PDF | Large | `file:<id>` lines in the words |
| F-2 | Table | Medium | Table lines in the words |
| F-3 | Chart | Medium | A chart block in the words |
| F-4 | The list of figures, and the Doc's style-guide numbering | Small | None |
*12:45* Order: **M-0, M-1, M-2, then F-1 to F-4**: scripts before figures, because that is where Nick started. Each slice has a red check first, and Word and PDF are in the slice that adds the block.

## 4. What I need from POLISH's page rule
A row that **carries its own height** (a picture's `h` is in the line), a row that **never splits** across two pages (a figure moves whole to the next page with its caption), and a page number that does not move after the picture loads. Nothing else.

## 5. New saved facts, and what I did not check
`pageSettings.marks` (M-1), `ScriptEl.mark` (M-2), figure lines in the words (F-1 to F-3). No change to what a writer working alone reaches on a server. **Not checked:** how `pageSettings` is read by the server's whitelist (read as open from `sync.ts`, not tested); whether a Flux or Nomad Page paginates a tall row; the phone.

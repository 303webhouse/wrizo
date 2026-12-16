# Nomad glyphs (final)

**Approved December 16, 2026.** This is the v4 set exactly as you approved it, with nothing redrawn. It replaces every earlier version.

40 glyphs for the Nomad theme, plus 4 optional ones (Notes, Tags, Search, Export). All of them are drawn to read at 20px in one colour.

**What's in this folder**

| File | What it is |
|---|---|
| `Nomad glyphs - set.png` | Every glyph, grouped like your list, shown big and at actual size (20px) on light and dark. |
| `Nomad glyphs - how to read.png` | The key: building blocks, rules, and the five puzzles. |
| `svg/` | One clean SVG per glyph, numbered to match your list (`01-ideas.svg` … `40-templates.svg`, then `optional-*.svg`). |
| `nomad-glyphs-sprite.svg` | All 44 in one file as reusable symbols (`nomad-ideas`, `nomad-text`, …). |
| `README.md` | This file. |

---

## 1. Settled decisions

- **Teepees:** every "change" glyph uses the open teepee: Revise, Workshop, Publish, Page Kind, Tutor and Export.
- **Crossed poles:** kept. They make it a teepee instead of the common "^" web icon.
- **Publish:** kept as drawn. The teepee turns to point right, and the small cross at its tip sets it apart from a plain ">".
- **Word meanings:** the meanings I guessed (section 6) are approved as drawn.

## 2. Handing it to the build

- **One glyph per slot.** The table in section 5 lists each word, where it's used and which file draws it. The word shown on hover is the glyph's name in that table.
- **Colour comes from the theme.** Every glyph draws in the colour of the text around it (`currentColor`), and the files contain no colours of their own.
- **Size.** Drawn on a 24-unit grid and meant to show at 20px. They were checked at 20px on ordinary and retina screens, on light and dark backgrounds.
- **Single files or the sprite.** Use the files in `svg/`, or the sprite, where each glyph is a symbol named `nomad-` plus its word in lowercase with dashes (for example `nomad-free-write`, `nomad-final-draft`, `nomad-export`).
- **The splash.** Left to right: Ideas → Text → Feedback → Page → Final Draft. The two doors are Start Writing and Resume Writing. The tagline is four glyphs, one per word: for · humans · who · write.

**How it got here, in short.**
- v1: the first full set.
- v2 swapped the splash mapping (Final Draft became the closed box, Page the two-line glyph, Text the squiggle). It also redrew several glyphs and replaced every glyph that looked like a common web icon.
- v3 made Free Write a plain spiral, built Publish from Revise's triangle turned right, and fixed Boards, Shelf, Page Kind and Export.
- v4 (this set) turned every triangle into a teepee.

---

## 3. Building blocks (what each shape means)

| Shape | Means |
|---|---|
| ● dot | an idea |
| ── line | words. An idea that moves leaves a line behind it. |
| ∿ squiggle | rough words, not straightened yet |
| □ square | a page: open (two lines) while you work on it, closed when it's finished |
| cube | a project: a page with depth. Dot, line, square, cube: each step adds a dimension. |
| ○ circle | a person, seen from outside |
| ⊙ circle with a dot | you, the one person you can see inside |
| Λ teepee | a change (the maths sign Δ, open at the bottom, with its poles crossed at the top). The way it points is where the change goes. |
| ◆ diamond | a mark of ink |
| › chevron / ↦ arrow | toward |
| plus made of dots | new |
| ╱ slash | removed |
| top bar / bottom bar | kept. Hanging from the top bar means kept up top (Pins); resting on the bottom bar means put away (Shelf, Export). |

## 4. Rules (what changes a shape)

| Rule | Example |
|---|---|
| **Closed = finished.** | Page (open) → Final Draft (closed) |
| **Dashed = not yet** (unwritten, still to come). | Draft, Start Writing, Progress, The Plan |
| **Three = many.** | Page → Pages. Person → humans. |
| **Overlap = shared.** The filled part is what both have. | who, Grafts |
| **Squiggle = rough, straight = ruled.** | Text → Page |
| **Turned = sent.** A teepee points where the change goes. | Revise (up) → Publish (turned right, out to readers) |

---

## 5. The five puzzles

1. **Build a page (the splash, left to right).** Ideas (four loose dots) → Text (two dots joined by a squiggle) → Feedback (a straight line comes back under it) → Page (both lines straight) → Final Draft (the sides close). Each step changes exactly one thing.
2. **How far along?** Solid is done and dashed is not yet, for a page and for a line. Draft (all dashed) → Progress (half drawn) → Final Draft (all solid). Start Writing → Resume Writing → write.
3. **The teepee.** Everything that changes your work is a teepee; where it points, and who stands around it, says what kind of change.
   - Revise is a change on its own.
   - Publish is the change turned right, toward readers.
   - Export is the change set down on the bottom bar: put away into a file.
   - Page Kind is a change inside a page: changing its kind.
   - The Plan is the same shape in dashes: a change that's planned but not made yet.
   - Tutor adds one person at the teepee's foot.
   - Workshop puts the three people from "humans" around one teepee, like a camp.
4. **Mirrors and motion.**
   - Pins hangs still from the top bar (kept up top).
   - Shelf rests above the bottom bar (put away).
   - Timer is the Pins dot set swinging: a dot hanging still is pinned; a dot that swings keeps time.
   - Ink is a fully inked diamond; Themes is the same diamond half inked (light and dark).
5. **Lines.** Same parts, different behaviour:
   - write is a ruled line.
   - Free Write is a line that circles freely.
   - Typewriter keeps the dot held in the middle.
   - Typeface is the Text squiggle written thick and thin, the way a broad pen draws letters.

---

## 6. Every glyph, and why it looks the way it does

| # | Word | Where | File | Why it looks like this |
|---|---|---|---|---|
| 01 | Ideas | Splash | `svg/01-ideas.svg` | Four loose dots: ideas, nothing joined yet. They are the four corners of a page that doesn't exist yet. |
| 02 | Text | Splash (+ Text tab) | `svg/02-text.svg` | Two of the dots joined by a squiggle: rough words between two ideas. |
| 03 | Feedback | Splash (+ Feedback tab) | `svg/03-feedback.svg` | A straight line comes back under the squiggle: the rough words get an answer. |
| 04 | Page | Splash | `svg/04-page.svg` | Both lines are straight now: the words have become a page. |
| 05 | Final Draft | Splash | `svg/05-final-draft.svg` | The sides close: a finished page. |
| 06 | Start Writing | Splash doors | `svg/06-start-writing.svg` | A pen-dot with the whole line still dashed ahead of it: nothing written yet. |
| 07 | Resume Writing | Splash doors | `svg/07-resume-writing.svg` | Part of the line is solid, the rest still dashed: pick up where the line stopped. |
| 08 | for | Tagline | `svg/08-for.svg` | The "maps to" arrow from maths (↦): from here, to someone. |
| 09 | humans | Tagline | `svg/09-humans.svg` | Three circles: people. Other people are drawn as plain circles; you only see them from outside. |
| 10 | who | Tagline | `svg/10-who.svg` | Two people overlapping, the shared part filled: "the ones who are in both" (humans who also write). |
| 11 | write | Tagline | `svg/11-write.svg` | A dot that has left a line behind it: writing. |
| 12 | Free Write | Writing modes | `svg/12-free-write.svg` | A spiral: words circling freely, with no straight line to follow. |
| 13 | Draft | Writing modes | `svg/13-draft.svg` | The page sketched in dashes: not committed yet. |
| 14 | Revise | Writing modes | `svg/14-revise.svg` | A teepee: the maths sign for change (Δ), open at the bottom with its poles crossed at the top. |
| 15 | Workshop | Writing modes | `svg/15-workshop.svg` | The three people from "humans" gathered around one teepee: a group sharing one change, like a camp. |
| 16 | Publish | Writing modes | `svg/16-publish.svg` | Revise's teepee, turned to point right: the change, sent out to readers. |
| 17 | Boards | Writing modes (+ rail) | `svg/17-boards.svg` | Ideas placed on a grid, like stones on a game board. |
| 18 | Where you are | Left rail | `svg/18-where-you-are.svg` | A circle you can see inside: you. |
| 19 | Projects | Left rail | `svg/19-projects.svg` | A cube drawn as a wireframe: a page given depth. Dot, line, square, cube: each step adds a dimension. |
| 20 | Pages | Left rail | `svg/20-pages.svg` | Three pages: many pages. |
| 21 | Journal | Left rail | `svg/21-journal.svg` | Tally marks: one mark for every day. |
| 22 | Shelf | Left rail | `svg/22-shelf.svg` | A closed page set down above the bottom bar: finished work, put away. (The mirror of Pins, which hangs from the top bar.) |
| 23 | Trash | Left rail | `svg/23-trash.svg` | A page struck through: removed. |
| 24 | Themes | Left rail | `svg/24-themes.svg` | A diamond, half inked: light and dark, how things look. (Ink is the same diamond, fully inked.) |
| 25 | Settings | Left rail | `svg/25-settings.svg` | The switch from circuit diagrams: a choice you can flip. |
| 26 | Pins | Left rail | `svg/26-pins.svg` | A dot hanging still from the top bar: kept up top. (Shelf is the mirror; Timer is the same dot, swinging.) |
| 27 | Ink | Front menu tabs | `svg/27-ink.svg` | A solid diamond: a mark of ink. (Half inked, the same diamond is Themes.) |
| 28 | Sections | Front menu tabs | `svg/28-sections.svg` | The page broken at two points on its sides: one page, in parts. |
| 29 | The Plan | Back menu tabs | `svg/29-the-plan.svg` | Start, peak and end of a story, joined in dashes: the shape of the work, planned but not yet written. (It's also the teepee drawn in dashes: a change that hasn't happened yet.) |
| 30 | Sources | Back menu tabs | `svg/30-sources.svg` | A person's line ending in an idea: someone else's writing that you draw from. |
| 31 | Typeface | Front menu rows | `svg/31-typeface.svg` | The Text squiggle written with a broad pen, thick and thin: the style of the letters. |
| 32 | Format | Front menu rows | `svg/32-format.svg` | Lines of words held in brackets: words given a form. |
| 33 | Page Kind | Front menu rows | `svg/33-page-kind.svg` | A teepee (a change) inside a page: changing what kind of page it is. |
| 34 | Typewriter | Front menu rows | `svg/34-typewriter.svg` | The writing dot held in the middle between two fixed edges: your line stays centred. |
| 35 | Progress | Front menu rows | `svg/35-progress.svg` | The page, half drawn: solid sides are done, dashed sides aren't, and the big dot is where you are. (Draft → Progress → Final Draft.) |
| 36 | Timer | Front menu rows | `svg/36-timer.svg` | The Pins dot, set swinging: a dot hanging still is pinned; a dot that swings keeps time. |
| 37 | New Page | Inside Pages and Projects | `svg/37-new-page.svg` | A plus made of idea-dots: add a new one. |
| 38 | Tutor | Used inside other menus | `svg/38-tutor.svg` | A teepee with one person at its foot: someone guiding your change. (Workshop is three people around one.) |
| 39 | Grafts | Used inside other menus | `svg/39-grafts.svg` | Two pages overlapping, the shared piece filled: a piece joined from one page into another. |
| 40 | Templates | Used inside other menus | `svg/40-templates.svg` | A solid frame with dashed lines inside: the shape is set, the words aren't yet. |
| opt | Notes | Optional | `svg/optional-notes.svg` | An open page holding a single idea: a note. |
| opt | Tags | Optional | `svg/optional-tags.svg` | An idea inside a diamond mark: a marked thing. |
| opt | Search | Optional | `svg/optional-search.svg` | A dashed "Where you are": a place you're still looking for. |
| opt | Export | Optional | `svg/optional-export.svg` | Revise's teepee set down just above the bottom bar: the change, put away into a file. (Shelf rests on the same bar; turned right instead, the teepee is Publish: out to readers.) |

---

## 7. Word meanings (approved as drawn)

These are the plain meanings of the words in a writing app, which the glyphs are drawn to:

- **Grafts**: taking a passage from one page and joining it into another.
- **Shelf**: finished or archived work, put away.
- **Pins**: items pinned so they stay at the top.
- **Page Kind**: choosing what type of page this is.
- **Ink**: the tab for how the writing looks.
- **Sections**: the parts or outline of the current document.
- **Tutor**: a writing guide or coach.
- **Boards**: a planning board where ideas are laid out.
- **Typewriter**: typewriter scrolling, where the line you're typing stays in the middle of the screen.
- **Journal**: daily entries.
- **The Plan**: the outline or shape of the work before it's written.
- **Sources**: references and other people's writing you draw on.

---

## 8. How they're drawn (for the clean-up)

- 24 × 24 grid, mostly inside 2–22, scaled evenly when shown at 20px.
- Lines are 2 units thick with flat ends and sharp corners.
- Every part uses `currentColor`. Lines are strokes; solid parts are filled shapes with no stroke.
- There are no transforms, masks or effects, and coordinates are rounded to 2 decimals. Dashes are drawn as separate short pieces (not a dash setting), so they survive converting lines to outlines.
- The teepee is one fixed shape used in all six change glyphs. Its two straight poles meet at a point of about 53° and cross a short way past it. Only its size, position and turn change from glyph to glyph.
- Tutor's left pole stops at the person's circle, so the line and the circle don't overlap.
- Free Write's spiral is built from four half-circles, each a little wider than the last (the classic compass-drawn spiral), so it's exact arcs rather than a traced curve.
- Typeface is the one glyph that's a single filled shape: the squiggle traced by a pen nib held at a fixed angle, which is where the thick and thin come from.
- Checked at true 20px (1×) and on retina (2×), on light and dark backgrounds, and in Chrome.

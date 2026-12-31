// TYPING-LATENCY - WHO READS THE EDITOR'S TEXT FROM THE DOM (Fable, Oct 16: "prove, by a source sweep plus a check, that NO save, sync,
// count, copy, export or Tutor path reads the editor's text via innerText/textContent of rendered rows - only from the model").
// Every `.innerText` / `.textContent` READ in apps/desktop/src is found (comments and assignments excluded) and must be one of the
// classified reads below, each with the surface it serves and why it is not a save/sync/count/copy/export/Tutor read. A read that is
// NOT classified fails the guard (a new path reading the page's DOM text cannot slip in unseen), and so does a classified read that is no
// longer there (the list cannot rot). The members are PRINTED, with their count, every run - a guard that reads zero files must say so.
// It also proves it can go red: a planted read in a copy of a save-path file must fail it (a liveness self-check).
// Browserless: node apps/desktop/scripts/typing-latency-readers-guard.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const SRC = join(here, '..', 'src');

// [file, a substring of the reading line, the surface, why it is not a save/sync/count/copy/export/Tutor read]
const CLASSIFIED = [
  // READ ALOUD (TRUST; Fable, Dec 24): loaded at her press alone; what shows is read to her by a voice on her own computer. Never a save, a sync, a count, a copy, an export or a Tutor read
  ['reorg/find/FindOrDo.tsx', '?.textContent?.trim() === t(x.word)', 'a view\'s button in the top row, its word (no rows of her Page)', 'stands: a Board\'s view is offered by its name only where the button says that name (its canvas is Cards, and Map where it holds a land); read while the box is open, never as she types on a Page'],
  ['reorg/panels/TitleWords.tsx', 'r.el.textContent !== r.text', 'a row of the list, its title (no rows of her Page)', 'writeTitles: a title is written only where what stands differs; the element is a list row\'s own, never her Page\'s editor'],
  ['reorg/readAloud/ReadRow.tsx', 'textContent?.length', 'the light on the sentence being read', 'pointIn: the lengths of text nodes, to put the reading light on her sentence; no words are kept'],
  ['reorg/readAloud/ReadRow.tsx', "+ (p.el.textContent ?? '')", 'a screenplay read aloud', 'scriptElements: its lines as they stand on the sheets, to be spoken; they stay in the row and are never saved'],
  ['reorg/readAloud/ReadRow.tsx', "proseSentences(row.textContent ?? ''", 'a built Section read aloud', 'a Section that builds itself has no words stored: what stands on it is what is read'],
  ['reorg/search/searchLight.ts', 'hers.textContent !== text', 'a style element of its own',
    'writeHers: the text of the <style> it wrote for her own glow, compared so it is not written twice; never her words (Fable, Dec 24)'],
  ['reorg/publishPages.ts', "td.setAttribute('data-a', th.textContent ?? '')", 'the published sheet (drawn)',
    "a long table's column names said again at the head of its next page: read from the sheet already drawn, and drawn there once more; never a save, a count, a copy or an export (Fable, Dec 24)"],
  ['components/NameOffer.tsx', "const head = (node.textContent ?? '').slice(", 'the word before her caret',
    'onInput: at most 80 characters before the caret in the one text node she typed in, to see whether a name may be offered; never her Page, a save, a count or a copy (TRUST; Fable, Dec 24)'],
  ['store/citeMarks.ts', "words += n.textContent ?? ''", 'two cite marks on one row',
    'between: the few characters between two marks that stand side by side, read to see that they are only spaces; never her Page, a save, a count or a copy (TRUST; Fable, Dec 24, the L113 join)'],
  // the Guide's walk (PRESETS-B, Nov 26): its note field is a small plain-text editor of its own, over the page, with no rows and no hidden markers (the board card's case)
  ['reorg/walk/GuideWalk.tsx', "out += n.textContent ?? '';", 'the walk note (no rows)',
    'fieldText: the walk field\'s own text, the ONE read of it; it IS what is saved into the Plan card (that field is its own model); never the page, a row, or hidden marks'],
  ['reorg/walk/GuideWalk.tsx', 'const len = n.textContent?.length ?? 0;', 'the walk note (no rows)',
    'selectIn: a caret offset inside the same field; a length, never a saved text'],
  ['store/lineRows.ts', "readEditorPlainText(el.innerText, null).plain;", 'page rows (editing)',
    'editorPlainText FALLBACK: runs only while the rows map is stale (an IME composition, between a native edit and its re-render); feeds the 211 controller and the strip\'s lit buttons, never a save'],
  ['store/lineRows.ts', 'row.textContent === mid[0]', 'page rows (editing)',
    'readNativeEdit: is the ONE row a typed letter landed in still the same row? (a structure test, not a text source)'],
  ['store/lineRows.ts', "plain = readEditorPlainText(el.textContent ?? '', null).plain;", 'page rows (editing: DOM -> model)',
    'readNativeEdit FALLBACK: the browser edited the DOM, and this is where the MODEL learns what it now says (textContent - independent of what is rendered); every save/count/copy/export/Tutor path then reads the model'],
  ['store/lineRows.ts', "const dom = readEditorPlainText(R.el.textContent ?? '', null).plain;", 'harness only',
    'verifyRows: the shadow-vs-DOM check, armed only by window.__wzVerifyRows (runtime-verify.mjs)'],
  ['store/lineRows.ts', "(row.textContent ?? '').split(EOF_GUARD).join('') !== R.lines[i]", 'harness only', 'verifyRows, row by row (the row now holds the end-of-file guard, so it is stripped before the compare)'],
  ['reorg/TopRail.tsx', 'const reads = [nav.textContent,', 'the top bar, its own crumbs', 'whether the crumbs, the window or the look changed since they were last fitted (Fable, Dec 26: they were measured again after every draw)'],
  ['store/hiddenMarksDom.ts', 'const raw = el.innerText;', 'page rows (editing) + the board card',
    'selectionEnds FALLBACK: caret offsets for the 211 rules while the rows map is stale, and on the card (no rows); an offset, not a saved text'],
  ['store/draftDecoration.ts', 'readEditorPlainText(el.innerText, getCaret(el));', 'the board card',
    'revealAtCaret: the card pop-up only - the page calls revealRowsAtCaret whenever rows are attached (ForwardOnlyEditor)'],
  ['components/ForwardOnlyEditor.tsx', 'readEditorPlainText(el.innerText, getPlainOffset(el));', 'a free-edit surface WITHOUT rows',
    'readNative FALLBACK: readNativeEdit returns null only when no rows are attached; the page always has rows'],
  // #72 SUPERSEDED (the card's three reads of el.innerText now go through ONE function, rawText(), so the card has one read, below); the originals, verbatim:
  // ['components/board/BoardCardPopup.tsx', 'const plainNow = () => readEditorPlainText(el.innerText, null).plain;', 'the board card', 'the card pop-up\'s own editor (small; no rows)'],
  // ['components/board/BoardCardPopup.tsx', 'let { plain, caret } = readEditorPlainText(el.innerText, getCaretOffset(el));', 'the board card',
  // 'the card pop-up\'s input, and (typed-literal) its composition end - the same read, now `let` so the commit can be escaped'],
  // ['components/board/BoardCardPopup.tsx', 'const after = readEditorPlainText(el.innerText, getCaretOffset(el));', 'the board card', 'the card pop-up\'s em dash'],
  ['components/board/BoardCardPopup.tsx', "const rawText = () => { const t = el.innerText; return t === '\\n' && el.textContent === '' ? '' : t; };", 'the board card',
    "the card pop-up's own editor (small; no rows): the ONE read of its text (its input, its composition end, its em dash and the hidden-mark controller's plainNow all call it); the textContent is looked at only when innerText is a lone newline, to tell the browser's empty line (#72) from a typed one"],
  // connector-b (shipped @ 15dbd991) added this read and the guard was never told - red on main (found Oct 19, Fable Oct 21: fix on its own branch)
  // ---- SUPERSEDED by polish #10 item 4 (916c976f): the drag ghost's label is read from a CLONE of the tile with its hidden marks dropped (`words`), so the read below matches nothing now.
  // Kept verbatim; its successor is the next entry.
  // ['components/board/useRailLinkDrag.ts', "entryId: eid, label: (el.textContent ?? '').trim()", 'the rail',
  //   'connector-b\'s thumbnail drag: a RAIL TILE\'s own text, read once at the press to label the drag ghost (the tile names a page or a board - not the editor, not a row); never saved, counted, copied, exported or sent'],
  // T1 (TRUST, Dec 9): a tag on a Card's face
  ['components/board/tagChips.ts', 'if (holder.content.textContent !== words) return html;', 'a card face',
    "chipHtml: a detached template holding the face's own HTML; its text is only compared with her words, so chips are drawn only when no character would change; never saved, counted, copied, exported or sent"],
  // T6 (TRUST, Dec 9): tick lines on a Card's face
  ['components/board/tickMarks.ts', 'if (holder.content.textContent !== words) return html;', 'a card face',
    "tickHtml: a detached template holding the face's own HTML; its text is only compared with her words, so boxes are drawn only when no character would change; never saved, counted, copied, exported or sent"],
  // MAPS (Dec 30, Fable): the new map's Save as Picture letters each name from the map's own drawing
  ['studio/atlas/picture.ts', "const says = text.textContent ?? '', halo", "a name in the map's own SVG (no rows of her Page)",
    'atlasPicture: the letters of one SVG <text> the map drew, painted onto the picture she asked for; never her Page, a save, a count or the AI'],
  // NOMAD tab names (Dec 4): a glyph tab's name pop-up reads the button's own label
  ['fugue/Menus.tsx', "document.querySelector(r.mark.replace('*', i.id))?.textContent?.trim()", 'a menu tab, its own word (no rows of her Page)', 'the name of a ring over an open menu: read when the rings are drawn, as a menu opens or turns, never on a letter of hers'],
  ['nomad/OneSign.tsx', "document.querySelector(r.mark.replace('*', i.id))?.textContent?.trim()", 'a menu tab, its own word (no rows of her Page)', 'the name beside a sign round the floating one: read when the signs are drawn, never on a letter; it is shown there and goes nowhere'],
  ['nomad/markWords.ts', ".map((n) => n.textContent ?? '').join('').trim() || el.getAttribute('aria-label')", 'a mark of the rail, the top row or the sign, its own word (no rows of her Page)', 'the word that comes out beside a mark after two seconds: read when the pointer or the keys rest on that mark, never on a letter'],
  ['nomad/markWords.ts', "!el.getAttribute('aria-label') && !el.textContent?.trim()", 'the same mark, whether it says its name at all', 'a mark named by its title alone keeps its name for a screen reader while the title is put away: read as the pointer comes on it, never on a letter'],
  ['nomad/tabTip.ts', "n.textContent ?? ''", 'a tab button',
    "wordOf: a mode, Boards or menu tab's own label (a button's words, without its aria-hidden arrow), read on hover or keyboard focus to draw its name pop-up; never the page or a row, never saved, counted, copied, exported or sent"],
  // INK, Dec 18 (New Section, 617ca413f): the new Section's name takes the cursor back from the page's late focus only while the page is still blank
  ['reorg/PartsList.tsx', "?.innerText.trim() === ''", 'New Section (the Section name, four timers)',
    "blank test: after New Section opens a page, the name takes the cursor back at 100, 250, 500 and 900 ms, and only while the page's editor shows nothing typed; a yes/no at four fixed moments, never on a keystroke, a save, a count, a copy, an export or a send"],
  ['components/board/useRailLinkDrag.ts', "label: (words.textContent ?? '').trim()", 'the rail',
    'connector-b\'s thumbnail drag, as polish #10 item 4 reads it: a RAIL TILE\'s words (a clone of the tile with its hidden marks removed), read once at the press to label the drag ghost (the tile names a page or a board - not the editor, not a row); never saved, counted, copied, exported or sent'],
  // ---- SUPERSEDED by typed-literal (Oct 16): the composition end's read became `let { plain, caret } = ...` (its committed text is escaped),
  // so it is the entry above; this one, kept verbatim, would now match nothing and fail the rot check.
  // ['components/BoardEditor.tsx', 'const { plain, caret } = readEditorPlainText(el.innerText, getCaretOffset(el));', 'the board card', 'the card pop-up\'s composition end'],
  // ---- SUPERSEDED by polish #10j (the ScriptEditor split, merged @ 54371360): these two reads MOVED, unchanged, out of components/ScriptEditor.tsx into components/script/ (caret.ts, elements.tsx),
  // so the two entries below match nothing there now. Kept verbatim; the successors follow them, same reads, same classification.
  // ['components/ScriptEditor.tsx', 'textNode.textContent?.length', 'the screenplay', 'a script element\'s caret clamp (no rows)'],
  // ['components/ScriptEditor.tsx', "onInput={() => onInput(nodeRef.current?.textContent ?? '')}", 'the screenplay', 'a script element\'s own input (no rows)'],
  ['components/script/caret.ts', 'textNode.textContent?.length', 'the screenplay', 'a script element\'s caret clamp (no rows) - the same read as before the #10j split, now in script/caret.ts'],
  // ---- SUPERSEDED by item 17a (Free Write on a screenplay, Dec 2): the open line's three readers took the node's whole textContent, which on a line with struck letters would count them.
  // They read the line through openLineText (script/elements.tsx) now - the words outside a struck run - so the three lines below match nothing and are kept verbatim; the one read that remains, inside openLineText, follows them.
  // ['components/script/elements.tsx', "onInput={() => onInput(nodeRef.current?.textContent ?? '')}", 'the screenplay', 'a script element\'s own input (no rows) - the same read as before the #10j split, now in script/elements.tsx'],
  // ['components/ScriptEditor.tsx', 'const text = node?.textContent ?? activeEl?.text', 'the screenplay', 'a script element (no rows)'],
  // ['components/ScriptEditor.tsx', 'const domText = activeElRef.current?.textContent;', 'the screenplay', 'a script element (no rows)'],
  ['components/script/elements.tsx', "node.childNodes.forEach((c) => { if (!isStruck(c)) out += c.textContent ?? ''; });", 'the screenplay', 'the open line\'s words outside a struck run (no rows): every reader of the line - the input, Enter, Tab, a click away - takes this and never the whole node, so struck letters are never saved, counted or copied'],
  // Fable, Dec 26: a letter in the Export window's font list goes to the next name that begins with it
  ['reorg/ExportFormat.tsx', "(r.textContent ?? '').toLowerCase().startsWith(e.key.toLowerCase())", 'a row of the font list (no rows of her Page)',
    'the names on the list\'s own buttons, read on a key press to move the keyboard among them; never her words, never saved, counted, copied or sent'],
  // EXPORT, the screenplay's Export window (Dec 23): the .fdx preview reads the writer's own XML
  // MOVED (EXPORT, Dec 25): FdxSheet stands in the two windows' shared shell now, for This Project's .fdx preview too. As it stood:
  //> ['reorg/ExportScript.tsx', "p.querySelector('Text')?.textContent ?? ''", 'the .fdx preview (parsed XML)',
  //>   "FdxSheet: a paragraph's words in the .fdx STRING scriptFile made, parsed by DOMParser to set the preview; never the page, a row or the editor, never saved, counted, copied or sent"],
  ['reorg/exportShell.tsx', "p.querySelector('Text')?.textContent ?? ''", 'the .fdx preview (parsed XML)',
    "FdxSheet: a paragraph's words in the .fdx STRING scriptFile made, parsed by DOMParser to set the preview; never the page, a row or the editor, never saved, counted, copied or sent"],
  // EXPORT, Import a Draft opens a file (Dec 24): the Word reader walks the XML of the file she opened, parsed by DOMParser
  ['store/importFile/docx.ts', "f.instr += c.textContent ?? ''", 'the imported file (parsed XML)', "a field's code in her Word file, to tell a link or a page number from her words; the XML of the file, never the page, a row or the editor"],
  ['store/importFile/docx.ts', "const t = c.textContent ?? ''", 'the imported file (parsed XML)', "a run's words in her Word file, to make them her Page's words once, when she presses; never the page, a row or the editor"],
  ['store/importFile/docx.ts', "findAll(c, 't').map((x) => x.textContent ?? '').join('')", 'the imported file (parsed XML)', "an equation's letters in her Word file, taken in as words and counted under What Stays Behind"],
  ['store/importFile/odt.ts', "let t = (node.textContent ?? '')", 'the imported file (parsed XML)', "a paragraph's words in her OpenDocument file, to make them her Page's words once, when she presses; never the page, a row or the editor"],
  ['store/importFile/odt.ts', "if (inner.hide) { if ((c.textContent", 'the imported file (parsed XML)', "whether hidden words stand in a span of her file, so What Stays Behind names them"],
  ['store/importFile/script/fdx.ts', "named(p, 'Text').map((t) => t.textContent", 'the imported file (parsed XML)', "a paragraph's words in her Final Draft file, to make them her script's lines once, when she presses; never the page, a row or the editor"],
  ['store/importFile/script/fdx.ts', "behind.emphasis += 1", 'the imported file (parsed XML)', "whether a bold or italic run of her file holds words, so What Stays Behind counts it"],
  ['store/importFile/script/fadein.ts', "named(para, 'text').map((t) => t.textContent", 'the imported file (parsed XML)', "a paragraph's words in her Fade In file, to make them her script's lines once, when she presses; never the page, a row or the editor"],
  ['store/importFile/script/fadein.ts', "behind.emphasis += 1", 'the imported file (parsed XML)', "whether a bold or italic run of her file holds words, so What Stays Behind counts it"],
  ['store/importFile/odt.ts', "if (!is(el, 'draw', 'frame'))", 'the imported file (parsed XML)', "whether a drawn shape of her file holds words, to count it as a box of words or a drawing"],
  ['store/importFile/odt.ts', "if (inline64) data = bytesFrom(", 'the imported file (parsed XML)', "a picture's bytes written inside her file"],
  ['store/importFile/odt.ts', "const alt = (kid(el, 'svg', 'desc')", 'the imported file (parsed XML)', "a picture's own description in her file, kept as its alt words"],
  ['store/importFile/odt.ts', "if (style.look.hide) {", 'the imported file (parsed XML)', "whether a hidden paragraph of her file has words, so What Stays Behind names it"],
  ['store/importFile/odt.ts', "is(c, 'text', 'section') && at(c, 'text', 'display')", 'the imported file (parsed XML)', "whether a hidden section of her file has words, so What Stays Behind names it"],
  ['store/importFile/odt.ts', "const words = (part.textContent ?? '')", 'the imported file (parsed XML)', "whether a header or footer of her file has anything in it, so What Stays Behind names it"],
  ['store/inkFollow.ts', 'if (!rows[i]!.textContent?.trim()) continue;', 'which line a mark of her pen stands on', 'an empty line is passed over when a stroke is laid to its line (INK, Dec 26): at the lift of the pen and once at her pause, never in a key'],
  ['store/importFile/docx.ts', 'const visible = (el: Element): boolean =>', 'the imported file (parsed XML)', "whether a header or footer of her file has anything in it, so What Stays Behind names it"],
  ['store/importFile/epub.ts', 'const said = (el: Element | undefined): string =>', 'the imported file (parsed XML)', "her e-book's title and the names in its contents, from the XML of the file she opened, read once; never the page, a row or the editor"],
  ['store/importFile/scrivx.ts', 'const said = (el: Element | undefined): string =>', 'the imported file (parsed XML)', "a title, a label or a setting in her Scrivener project's list of documents, read once when she opens it; never the page, a row or the editor"],
];

const files = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(ts|tsx)$/.test(f)) files.push(p); } };
walk(SRC);

// a READ: `.innerText` / `.textContent` not followed by an assignment, on a line that is not a comment
const READ = /\.(innerText|textContent)\b(?!\s*=[^=])/;
const isComment = (line) => /^\s*(\/\/|\*|\/\*)/.test(line);
function readsIn(text) {
  const out = [];
  text.replace(/\r\n/g, '\n').split('\n').forEach((line, i) => { if (!isComment(line) && READ.test(line)) out.push({ line: i + 1, text: line.trim() }); });
  return out;
}

const found = [];
for (const f of files) for (const r of readsIn(readFileSync(f, 'utf8'))) found.push({ file: relative(SRC, f).replace(/\\/g, '/'), ...r });
const classify = (r) => CLASSIFIED.find(([file, sub]) => file === r.file && r.text.includes(sub));
const unclassified = found.filter((r) => !classify(r));
const stale = CLASSIFIED.filter(([file, sub]) => !found.some((r) => r.file === file && r.text.includes(sub)));

console.log(`files scanned: ${files.length}; reads found: ${found.length}; classified entries: ${CLASSIFIED.length}`);
for (const r of found) { const c = classify(r); console.log(`  ${c ? 'OK ' : '!! '} ${r.file}:${r.line}  [${c ? c[2] : 'UNCLASSIFIED'}]  ${r.text.slice(0, 110)}`); }

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass, detail });
ok('COVERAGE: the sweep read the source (a guard that read nothing would pass blind)', files.length > 50 && found.length > 0, `files ${files.length}, reads ${found.length}`);
ok('EVERY read of innerText/textContent in apps/desktop/src is classified - none is a save, sync, count, copy, export or Tutor path', unclassified.length === 0, JSON.stringify(unclassified));
ok('EVERY classified read still exists (the list cannot rot into a blanket pass)', stale.length === 0, JSON.stringify(stale.map(([f, s]) => `${f}: ${s}`)));
// the paths themselves: the save, copy, count, export, sync and Tutor modules read NO DOM text at all
const PATHS = ['pages/PageEditor.tsx', 'store/clipboard.ts', 'store/pageExport.ts', 'store/persistence.ts', 'store/api.ts', 'components/Tutor.tsx', 'store/tutorConsistency.ts', 'store/writingGoal.ts'];
// #13 step 10h: persistence.ts is a barrel; its parts under store/persistence/ are the sync path it was
const pathReads = found.filter((r) => PATHS.includes(r.file) || r.file.startsWith('store/persistence/'));
ok('THE PATHS: the page\'s save and counts (PageEditor), copy (clipboard), export (pageExport), sync (persistence, api) and the Tutor (Tutor, tutorConsistency) read no innerText/textContent at all - only the model', pathReads.length === 0, JSON.stringify(pathReads));
// liveness: a read planted in a copy of a save-path file must be caught
const planted = readsIn("const words = editorEl.innerText.split(' ');\n").map((r) => ({ file: 'pages/PageEditor.tsx', ...r }));
ok('LIVENESS: a planted innerText read in the save path is caught as unclassified (the guard can go red)', planted.length === 1 && !classify(planted[0]), JSON.stringify(planted));
// #13 step 10i: the page's save (usePageAutosave) and its gate's count (useFirstRunGate) were lifted out of PageEditorView into
// pages/pageEditor/. THE PATHS names PageEditor.tsx, so the lifted hooks are held to the same rule here, and the folder must have been read.
const pageEditorHooks = files.map((f) => relative(SRC, f).replace(/\\/g, '/')).filter((f) => f.startsWith('pages/pageEditor/'));
const pageEditorHookReads = found.filter((r) => r.file.startsWith('pages/pageEditor/'));
ok('THE PATHS (10i): the hooks lifted out of PageEditorView (pages/pageEditor/: the save, the gate\'s count, the typewriter) read no innerText/textContent at all - and the sweep read them',
  pageEditorHooks.includes('pages/pageEditor/usePageAutosave.ts') && pageEditorHookReads.length === 0, JSON.stringify({ read: pageEditorHooks, reads: pageEditorHookReads }));

// FREE WRITE'S HOST, READ BY ITS CHILDREN (MOBILE-B; Fable, Dec 24, 8:58 am). A long Page holds her finished lines in chunks (components/freeWriteChunks.ts), so "the editor's own child" is not always her run: every
// place that takes the editor's children, in a file that touches Free Write's host, is named here with how it meets a chunk. A new one fails until it is.
const HOST_READ = /\.(children|childNodes|lastElementChild|firstElementChild|previousElementSibling|nextElementSibling)\b/;
const HOSTS = /forward-only-editor|fo-run|fo-word|freeWrite/;
const HOST_CLASSIFIED = [
  ['components/ForwardOnlyEditor.tsx', "const word = el.lastElementChild && el.lastElementChild.classList.contains('fo-word')", 'the caret anchor: the word is the host\'s own last child, after any chunk'],
  ['components/ForwardOnlyEditor.tsx', 'sel.anchorOffset === tip.childNodes.length', 'the caret anchor: inside the word span'],
  ['components/ForwardOnlyEditor.tsx', 'const wordEl = host.lastElementChild && host.lastElementChild.classList.contains', 'the append writer: the word after the last run'],
  ['components/ForwardOnlyEditor.tsx', 'const lastRunEl = wordEl && wordEl.previousElementSibling', 'the append writer: the last run stands after the last chunk (what follows it is at least a chunk)'],
  ['components/ForwardOnlyEditor.tsx', 'wordWritten.current = { el: host.lastElementChild', 'the gate\'s full write: the word'],
  ['components/ForwardOnlyEditor.tsx', 'const el = host && host.lastElementChild && host.lastElementChild.classList.contains', 'the word writer'],
  ['components/ForwardOnlyEditor.tsx', 'const host = hostRef.current, last = host?.lastElementChild;', 'the sealing at her pause: the word'],
  ['components/freeWriteChunks.ts', 'export const hostRuns = ', 'opens a chunk out into its runs'],
  ['components/freeWriteHost.ts', 'const only = el.childNodes.length === 1', 'the word span\'s own text node'],
  ['components/useTypewriterFade.ts', "if (ae.matches?.('.fo-chunk')) return", 'caretRow: a caret on a chunk\'s edge takes the run inside it'],
  ['components/useTypewriterFade.ts', 'const chunkAt = ae.childNodes[sel.anchorOffset]', 'caretRow: Draft\'s chunks (wz-chunk)'],
  ['components/useTypewriterFade.ts', 'const last = ed.lastElementChild as HTMLElement | null;', 'the coarse fallback: the word'],
  ['components/FluxBlockCaret.tsx', 'a.childNodes[sel.anchorOffset - 1]', 'the text before the caret: a walk that goes into a chunk like any element'],
  ['flux3/FluxJackedIn.tsx', 'c.childNodes[at.startOffset - 1]', 'caretBox: what stands before an edge; the walk steps into a chunk'],
  ['components/script/elements.tsx', 'node.childNodes.forEach', 'a screenplay line, not Free Write'],
  ['components/script/elements.tsx', "const body = tail && tail.nodeType === 1 && tail.classList.contains('fo-run')", 'a screenplay line, not Free Write'],
  ['store/draftDecoration.ts', 'const guardText = el.lastElementChild?.firstChild', 'Draft\'s end guard, not Free Write'],
  ['components/MarksBar.tsx', 'const nextRow = (r: Element)', 'the bar over a selection, in Draft: the next row, over a chunk\'s edge too; Free Write has no such bar'],
  ['reorg/character/CharacterScreen.tsx', 'family.children', 'a person\'s children, a list of Cards: not the page at all'],
  ['store/inkPlace.ts', 'Array.from(host.children)', 'an off-screen copy of her Page, written from her stored words row by row (rowMarkupFor), not her editor: no chunk is in it (INK; Fable, Dec 25)'],
  ['reorg/TrackSigns.tsx', 'layer.current?.children', 'Track Changes\' own layer of signs, over the page and never in it; not in Free Write'],
  ['reorg/readAloud/ReadRow.tsx', "[...built.children] as HTMLElement[]", 'Read Aloud on a Section that builds itself ([data-built-list]): its rows, never the editor; not offered in Free Write'],
  // the page count's own measuring copy (EXPORT, Dec 27: STAND names the boxes it is built in where no writing surface is up, so the file is read here; Fable, 5:50)
  ['store/pageMeasure.ts', "this.rows = Array.from(this.host.children)", 'its own measuring copy (LetterPage), never her editor'],
  ['store/pageMeasure.ts', 'else R.setEnd(this.host, this.host.childNodes.length);', 'its own measuring copy, never her editor'],
  ['store/pageMeasure.ts', "const fresh = Array.from(frag.children)", 'its own measuring copy, never her editor'],
  ['store/pageMeasure.ts', 'const fresh = tmp.firstElementChild as HTMLElement;', 'its own measuring copy, never her editor'],
];
const hostReads = [];
for (const f of files) {
  const text = readFileSync(f, 'utf8');
  if (!HOSTS.test(text)) continue;
  text.replace(/\r\n/g, '\n').split('\n').forEach((line, i) => { if (!isComment(line) && HOST_READ.test(line)) hostReads.push({ file: relative(SRC, f).replace(/\\/g, '/'), line: i + 1, text: line.trim() }); });
}
const hostClass = (r) => HOST_CLASSIFIED.find(([file, sub]) => file === r.file && r.text.includes(sub));
ok('FREE WRITE: every read of the host by its children is named, with how it meets a chunk', hostReads.length > 0 && hostReads.every(hostClass), JSON.stringify(hostReads.filter((r) => !hostClass(r))));
ok('FREE WRITE: every name in that list still exists', HOST_CLASSIFIED.every(([file, sub]) => hostReads.some((r) => r.file === file && r.text.includes(sub))), JSON.stringify(HOST_CLASSIFIED.filter(([file, sub]) => !hostReads.some((r) => r.file === file && r.text.includes(sub))).map(([f, x]) => `${f}: ${x}`)));
ok('FREE WRITE LIVENESS: a new child read is caught', !hostClass({ file: 'components/Tutor.tsx', text: 'const rows = editor.children;' }) && HOST_READ.test('const rows = editor.children;'), '');

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail && !c.pass ? `  [${c.detail}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nTYPING-LATENCY READERS VERIFY: PASS (${checks.length} checks, ${found.length} reads classified)` : `\nTYPING-LATENCY READERS VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);

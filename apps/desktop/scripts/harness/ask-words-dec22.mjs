// "A PRESS THAT SENDS TO THE TRASH SAYS 'TRASH'" (Fable, Dec 22, 10:45 am). The shared ask (DeleteDialog.tsx, opened through store/deleteGate.ts) had one button word, "Delete", for Pages, Sections, Unfiled, Recent, cards and
// Boards, and nothing is deleted there: it is sent to the Trash and can be put back. "Delete" stays for what is gone for good: emptying the Trash and one thing deleted out of the Trash. The three asks that say "Remove ...?" (a link, a graft, a doc asset) say "Remove" (Fable, Dec 22, 12:05 pm: the question's own verb). Words only. BROWSERLESS.
//   A1  the gate's rule: an ask that is not `always` (the held kind) names its press "trash"; one that is `always` (a permanent act) names it "delete"; an `always` one with no tick (`noDontAsk`, the removal of a link) names it "remove"
//   A2  the dialog says it: its button reads the lexicon's Trash word for a trash ask and the Delete word for a permanent one and the Remove word for a removal
//   A3  THE CENSUS: every `requestDelete(` in src is listed here with the word it gets, by file in source order; a new ask, or a changed one, fails until it is listed (so no ask can be forgotten)
//   A4  the words: "Trash" is a word of the lexicon (canonical, declared in c13-10c-new.txt), "Delete" stays as it was
//   MUT a mutant of each law (an always-ask called trash; the dialog always saying Delete; an ask added to the census scan's blind spot) must turn its own check red
// Run: node scripts/harness/ask-words-dec22.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const esbuild = createRequire(createRequire(path.join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const read = (...p) => { try { return lf(fs.readFileSync(path.join(SRC, ...p), 'utf8')); } catch { return null; } };
const J = JSON.stringify;
let n = 0;

/** The gate, bundled as it stands (or with one file's text rewritten). A missing export is not a crash: the check reads red. */
async function loadGate(mutate) {
  try {
    const res = await esbuild.build({
      stdin: { contents: "export * from './store/deleteGate';", resolveDir: SRC, loader: 'ts' },
      bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
      plugins: [{ name: 'mutate', setup(b) { b.onLoad({ filter: /deleteGate\.ts$/ }, (a) => { const t = lf(fs.readFileSync(a.path, 'utf8')); return { contents: mutate ? mutate(t) : t, loader: 'ts' }; }); } }],
    });
    return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
  } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 120) }; }
}

// every ask, as the source holds it: the file, and for each `requestDelete(` in order whether its options carry `always: true` (a permanent act)
function asks(files) {
  const out = {};
  for (const [file, text] of files) {
    const found = [];
    let i = 0;
    while ((i = text.indexOf('requestDelete(', i)) >= 0) {
      const lineStart = text.lastIndexOf('\n', i) + 1, linePre = text.slice(lineStart, i);
      const isImport = /^\s*import\b/.test(linePre) || /\bfunction\s+$/.test(text.slice(Math.max(0, i - 12), i)) || /^\s*\/\//.test(linePre) || /^\s*\*/.test(linePre) || /\/\/[^\n]*$/.test(linePre);
      let depth = 0, j = i + 'requestDelete'.length, q = null;
      for (; j < text.length; j += 1) {
        const c = text[j];
        if (q) { if (c === '\\') j += 1; else if (c === q) q = null; continue; }
        if (c === '\'' || c === '"' || c === '`') { q = c; continue; }
        if (c === '(') depth += 1;
        if (c === ')') { depth -= 1; if (depth === 0) break; }
      }
      const call = text.slice(i, j + 1);
      // SUPERSEDED (TRUST, Dec 23; Fable, 7:41 pm: "Replace"): a call that names its word is listed by it. The original, verbatim:
      //>      if (!isImport) found.push(/always:\s*true/.test(call) ? (/noDontAsk:\s*true/.test(call) ? 'remove' : 'delete') : 'trash');
      if (!isImport) found.push(/\bword:\s*'(\w+)'/.exec(call)?.[1] ?? (/always:\s*true/.test(call) ? (/noDontAsk:\s*true/.test(call) ? 'remove' : 'delete') : 'trash'));
      i = j + 1;
    }
    if (found.length) out[file] = found;
  }
  return out;
}
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : /\.(ts|tsx)$/.test(e.name) ? [path.join(dir, e.name)] : []));
const srcFiles = () => walk(SRC).filter((f) => !/deleteGate\.ts$/.test(f)).map((f) => [path.relative(SRC, f).split(path.sep).join('/'), lf(fs.readFileSync(f, 'utf8'))]);

// THE CENSUS (Dec 22, 10:45 am): every ask and its word. Trash = it sends to the Trash and can be put back; Delete = gone for good; Remove = a link, graft or doc asset taken off (12:05 pm).
const CENSUS = {
  // SUCCESSOR (Fable, Dec 24): a Section from her World asks the same question before it builds itself again. The old line, verbatim:
  // 'pages/PageEditor.tsx': ['replace' /* her words in a References Section, replaced by the list that builds itself (Dec 23) */],
  'pages/PageEditor.tsx': ['replace' /* her words in a Characters or Timeline Section, replaced by the one that builds itself (TRUST, Dec 24) */, 'replace' /* her words in a References Section, likewise (Dec 23) */],
  // PARKED (TRUST, Dec 25; Delete Board left the right-click, Fable 2:51 am, and its dead code went with it), the old line verbatim:
  //>'components/BoardEditor.tsx': ['trash' /* a card (menu Delete, Delete key) */, 'delete' /* one card out of the Trash */, 'delete' /* one Page out of the Trash */, 'delete' /* Empty Trash */, 'trash' /* Delete Board */],
  // PARKED (VISUAL-B, Dec 26; several Cards: one ask more on a Board, and Fable's patch 2 gives the Trash Board one for several). As it stood:
  //>'components/BoardEditor.tsx': ['trash' /* a card (menu Delete, Delete key) */, 'delete' /* one card out of the Trash */, 'delete' /* one Page out of the Trash */, 'delete' /* Empty Trash */],
  'components/BoardEditor.tsx': ['trash' /* a card (menu Delete, Delete key) */, 'trash' /* several Cards in her hand, where one holds words */, 'delete' /* one card out of the Trash */, 'delete' /* one Page out of the Trash */, 'delete' /* several out of the Trash */, 'delete' /* Empty Trash */],
  'components/cascade/PlanPanel.tsx': ['trash' /* a Board row */],
  'components/ConnectionsDrawerPanel.tsx': ['remove' /* remove a link or graft */, 'remove' /* remove a doc asset */],
  'components/DrawerActions.tsx': ['trash' /* a Page, from the Actions row and the Text tab */],
  'components/notes/NotesHome.tsx': ['trash' /* note Cards */],
  'flux3/FluxDoc.tsx': ['remove' /* remove a page link */],
  'reorg/panels/DocsPanel.tsx': ['trash' /* a Page, Pages and Recent */],
  // SUCCESSOR (Dec 26, L127: a Project's own list has its Trash, TUTOR-B): one ask added to the census; the lines around it are as they were.
  'reorg/panels/OneList.tsx': ['trash' /* a Project's own list */],
  'reorg/panels/RowMenu.tsx': ['trash' /* a Page or Board row's menu */],
  'reorg/panels/shelfCard.ts': ['trash' /* a Card on the Shelf, one or several (Fable's patch 1) */],
  'reorg/panels/UnfiledPanel.tsx': ['trash' /* Unfiled */],
  'reorg/PartsList.tsx': ['trash' /* a Section */],
  'reorg/split/SplitBoard.tsx': ['trash' /* a card on the split Board */],
};

const checks = (gate, dialogSrc, lexicon, newWords, files) => {
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  const w = gate.confirmWordOf;
  ok('A1: the gate names an ask\'s press: a plain ask (and one with only its own title) "trash"; one that is `always` (a permanent act) "delete"', typeof w === 'function' && w() === 'trash' && w({ title: 'Send Echo to the Trash?' }) === 'trash' && w({ always: true }) === 'delete' && w({ always: true }) === 'delete' && w({ title: 'Delete for good?', always: true }) === 'delete' && w({ always: true, noDontAsk: true }) === 'remove' && w({ title: 'Remove graft?', always: true, noDontAsk: true }) === 'remove', gate.error ?? (typeof w));
  const dlg = dialogSrc ?? '';
  ok('A2: the dialog\'s press reads the Trash word for a trash ask and the Delete word for a permanent one', /pending\.word === 'delete' \? t\('deleteDialogConfirm'\) : pending\.word === 'remove' \? t\('deleteDialogConfirmRemove'\) : t\('deleteDialogConfirmTrash'\)/.test(dlg) && /word: confirmWordOf\(opts\)/.test(read('store', 'deleteGate.ts') ?? ''));
  const got = asks(files);
  const want = CENSUS;
  const diff = [...new Set([...Object.keys(got), ...Object.keys(want)])].filter((f) => J(got[f] ?? null) !== J(want[f] ?? null)).map((f) => ({ file: f, got: got[f] ?? null, want: want[f] ?? null }));
  ok('A3: the census: every `requestDelete(` in src is listed with its word, by file in source order (the Trash asks say Trash; emptying the Trash and one thing out of it say Delete; removing a link, graft or doc asset says Remove)', diff.length === 0, diff);
  ok('A4: "Trash" is a word of the lexicon (declared in c13-10c-new.txt) and "Delete" is as it was', /deleteDialogConfirmTrash: 'Trash'/.test(lexicon ?? '') && /deleteDialogConfirm: 'Delete'/.test(lexicon ?? '') && /deleteDialogConfirmRemove: 'Remove'/.test(lexicon ?? '') && /^deleteDialogConfirmTrash=Trash$/m.test(newWords ?? '') && /^deleteDialogConfirmRemove=Remove$/m.test(newWords ?? ''));
  return out;
};

const gate0 = await loadGate(null);
const dialog0 = read('components', 'DeleteDialog.tsx'), lex = read('store', 'lexicon', 'canonical', 'chrome.ts');
const newWords = (() => { try { return lf(fs.readFileSync(path.join(DESKTOP, '..', '..', 'docs', 'cleanup', 'c13-10c-new.txt'), 'utf8')); } catch { return null; } })();
const files0 = srcFiles();
const real = checks(gate0, dialog0, lex, newWords, files0);

const MUTANTS = [
  ['a permanent ask is called a trash one', async () => checks(await loadGate((t) => t.replace("opts?.always ? (opts.noDontAsk ? 'remove' : 'delete') : 'trash'", "'trash'")), dialog0, lex, newWords, files0), /^A1/],
  // SUPERSEDED (TRUST, Dec 23: the button reads Replace first; the mutant still takes the whole choice away). The original, verbatim:
  //>['the dialog always says Delete', async () => checks(gate0, (dialog0 ?? '').replace(/\{pending\.word === 'delete' \? t\('deleteDialogConfirm'\)[^}]*\}/, "{t('deleteDialogConfirm')}"), lex, newWords, files0), /^A2/],
  ['the dialog always says Delete', async () => checks(gate0, (dialog0 ?? '').replace(/\{pending\.word === 'replace'[^}]*\}/, "{t('deleteDialogConfirm')}"), lex, newWords, files0), /^A2/],
  ['a removal is called a permanent delete', async () => checks(await loadGate((t) => t.replace("opts.noDontAsk ? 'remove' : 'delete'", "'delete'")), dialog0, lex, newWords, files0), /^A1/],
  ['the dialog never says Remove', async () => checks(gate0, (dialog0 ?? '').replace("pending.word === 'remove' ? t('deleteDialogConfirmRemove') : ", ''), lex, newWords, files0), /^A2/],
  ['an ask is added that the census does not list', async () => checks(gate0, dialog0, lex, newWords, files0.map(([f, t]) => (f === 'reorg/panels/UnfiledPanel.tsx' ? [f, t + "\nrequestDelete(() => {});\n"] : [f, t]))), /^A3/],
  ['a Trash ask is given the permanent flag', async () => checks(gate0, dialog0, lex, newWords, files0.map(([f, t]) => (f === 'reorg/panels/RowMenu.tsx' ? [f, t.replace('softDeleteEntry(entry.id); }', 'softDeleteEntry(entry.id); }, { always: true }')] : [f, t]))), /^A3/],
];

let failed = 0, total = 0;
for (const [name, pass, detail] of real) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail).slice(0, 700)}]`}`); }
for (const [what, run, expect] of MUTANTS) {
  total += 1;
  let red = false;
  try { red = (await run()).some(([name, pass]) => !pass && expect.test(name)); } catch { red = true; }
  if (!red) failed += 1;
  console.log(`${red ? 'PASS' : 'FAIL'}  mutant turns its check red: ${what}`);
}
console.log(`\nASK-WORDS-DEC22 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);

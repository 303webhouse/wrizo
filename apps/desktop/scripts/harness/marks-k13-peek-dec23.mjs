// K13, THE SEVEN READERS, BROWSERLESS (INK, Dec 23; Fable 5:44 pm: "whoever only looks, peeks; whoever changes or keeps, copies").
// Each reader that runs when the Back menu draws (on every key while her marks move) takes a look at the stored row and never a copy of the Page, of the notebook or of the Doc:
//   docSettingsOf, styleGuideOf, menuTypeOf (reorg/docSettings.ts) · typeOfPage and useStyleHold's snapshot (reorg/styleHold.ts) · sectionIdsOf, pageSettingsOf, sectionSettingsOf (reorg/pageSetupScope.ts) · partIdsOfDoc (reorg/parts.ts)
// The copying calls (getJournalEntry, getJournalEntries, getProject, partsOfDoc) are named in none of their bodies; each body names a peek. A writer (setDocSetting, writePage...) still copies, and is not read here.
// Run: node scripts/harness/marks-k13-peek-dec23.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(path.resolve(here, '..', '..'), 'src');
const rd = (rel) => fs.readFileSync(path.join(SRC, rel), 'utf8').split('\r\n').join('\n');
let total = 0, failed = 0;
const ok = (name, pass, extra) => { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : '  ' + JSON.stringify(extra ?? {})}`); };

const READERS = [
  ['K13a docSettingsOf', 'reorg/docSettings.ts', 'export function docSettingsOf('],
  ['K13b styleGuideOf', 'reorg/docSettings.ts', 'export function styleGuideOf('],
  ['K13c menuTypeOf', 'reorg/docSettings.ts', 'export function menuTypeOf('],
  ['K13d typeOfPage', 'reorg/styleHold.ts', 'export function typeOfPage('],
  ['K13e useStyleHold snapshot', 'reorg/styleHold.ts', 'function styleSnapshotOf('],
  ['K13f sectionIdsOf', 'reorg/pageSetupScope.ts', 'export function sectionIdsOf('],
  ['K13g pageSettingsOf', 'reorg/pageSetupScope.ts', 'export function pageSettingsOf('],
  ['K13h sectionSettingsOf', 'reorg/pageSetupScope.ts', 'export const sectionSettingsOf ='],
  ['K13i partIdsOfDoc', 'reorg/parts.ts', 'export function partIdsOfDoc('],
];
const COPIES = /\b(getJournalEntry|getJournalEntries|getProject|partsOfDoc|toJsonValue)\(/;
const body = (src, head) => { const i = src.indexOf(head); if (i < 0) return null; const j = src.indexOf('\n}', i); const k = src.indexOf('\n', i); return src.slice(i, head.includes('=') && !src.slice(i, k).endsWith('{') ? k : j + 2); };

function run(over = {}) {
  const out = [];
  for (const [name, file, head] of READERS) {
    const src = over[file] ?? rd(file), b = body(src, head);
    out.push([name, !!b && !COPIES.test(b) && /\bpeek[A-Za-z]*\(|partIdsOfDoc\(|lookSettings\(|styleSnapshotOf\(/.test(b), { has: !!b, copies: b ? (b.match(COPIES) ?? [])[0] : null }]);
  }
  const styleHold = (over['reorg/styleHold.ts'] ?? rd('reorg/styleHold.ts'));
  out.push(['K13j the held rows\' snapshot leaves her marks out (they move on a key; no held row reads them)', /const \{ marks: _marks, \.\.\.rest \} = ps;/.test(styleHold), {}]);
  const ent = rd('store/persistence/entries.ts');
  out.push(['K13k the looks copy nothing: peekJournalEntry and peekJournalEntries return the stored rows, and no clone is in them', /export function peekJournalEntries\(\)[^{]*\{\n  return cache\.journalEntries\.filter\(e => !e\.deletedAt\);\n\}/.test(ent) && /export function peekJournalEntry\(id: string\)[^{]*\{\n  const entry = cache\.journalEntries\.find\(e => e\.id === id\);\n  if \(entry\) return !entry\.deletedAt \? entry : null;/.test(ent), {}]);
  return out;
}

for (const [name, pass, extra] of run()) ok(name + ' takes a look, not a copy', pass, extra);

// mutants: put one copy back in one reader; its check goes red
const mut = (file, from, to) => { const s = rd(file); if (!s.includes(from)) throw new Error('mutant anchor missing: ' + from.slice(0, 60)); return s.replace(from, to); };
const MUTANTS = [
  ['docSettingsOf copies the Page again', { 'reorg/docSettings.ts': mut('reorg/docSettings.ts', 'export function docSettingsOf(entryId: string): DocSettings {\n  const e = peekJournalEntry(entryId);', 'export function docSettingsOf(entryId: string): DocSettings {\n  const e = getJournalEntry(entryId);') }, /^K13a\b/],
  ['sectionIdsOf copies every Part of the notebook again', { 'reorg/pageSetupScope.ts': mut('reorg/pageSetupScope.ts', 'const ids = partIdsOfDoc(set.id);', 'const ids = partsOfDoc(set.id).map((p) => p.id);') }, /^K13f\b/],
  ['pageSettingsOf copies each Section again', { 'reorg/pageSetupScope.ts': mut('reorg/pageSetupScope.ts', '.map((id) => peekJournalEntry(id)).filter', '.map((id) => getJournalEntry(id)).filter') }, /^K13g\b/],
  ['the held rows\' snapshot carries her marks again', { 'reorg/styleHold.ts': mut('reorg/styleHold.ts', 'const { marks: _marks, ...rest } = ps;', 'const rest = ps;') }, /^K13j\b/],
  ['typeOfPage copies the Page again', { 'reorg/styleHold.ts': mut('reorg/styleHold.ts', 'export function typeOfPage(entryId: string): PageType | null {\n  const e = peekJournalEntry(entryId);', 'export function typeOfPage(entryId: string): PageType | null {\n  const e = getJournalEntry(entryId);') }, /^K13d\b/],
];
for (const [what, over, re] of MUTANTS) {
  let res; try { res = run(over); } catch (e) { ok('mutant lands: ' + what, false, String(e.message)); continue; }
  ok('mutant lands and turns its check red: ' + what, res.some(([name, pass]) => re.test(name) && !pass));
}
console.log(`\nMARKS-K13-PEEK-DEC23 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);

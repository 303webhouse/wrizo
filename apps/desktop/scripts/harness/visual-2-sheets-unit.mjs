// THE INK STUDIO 2.1, SHEETS, the parts with no browser (data B1, Nick, Nov 23: "an ink box with a fixed shape (page, frame, spread) ... one optional field for the shape. Her typed notes ... ride as a second
// box locked to the sheet with the existing group link. No new field."). The real store/inkSheet.ts.
//   U1  only an ink card with a shape this build knows is a sheet
//   U2  the three shapes: a page 2 by 3, a frame 16 by 9, a spread of two pages; a new sheet is an empty ink card of that shape
//   U3  her first words make the notes card under the sheet, linked by the group; more words change that card; blank words make nothing
//   U4  a notes card made this time and left blank goes, and the link with it; a card with words stays
//   U5  a deleted notes card, or one she ungrouped, is not the sheet's notes
//   U6  nothing here listens for a key, saves or sends
// Run: node scripts/harness/visual-2-sheets-unit.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const read = (p) => { try { return fs.readFileSync(new URL(p, import.meta.url), 'utf8'); } catch { return ''; } };
function load(src, stubs = {}) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (stubs[p]) return stubs[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, fn) => {
  let pass = false, detail = '';
  try { const got = fn(); pass = !!got.pass; detail = JSON.stringify(got.detail ?? ''); } catch (e) { detail = String(e.message || e).slice(0, 120); }
  checks.push({ name, pass });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail && detail !== '""' ? `  [${detail}]` : ''}`);
};

const Tomb = load(read('../../src/store/boxTombstones.ts'), new Proxy({}, { get: () => ({}) }));
// N3 (NOMAD, Dec 22): the foot of a turned Card is store/cardShape.ts's to say; loaded for real, in a theme that is not Nomad (nothing is turned here)
const Turned = load(read('../../src/store/cardShape.ts') || 'export {};', { '../nomad/flag': { isNomad: () => false } });
const S = load(read('../../src/store/inkSheet.ts') || 'export {};', { './boxTombstones': Tomb, './cardShape': Turned });
const near = (a, b) => Math.abs(a - b) < 1e-6;

ok('U1 only an ink card with a known shape is a sheet', () => {
  const yes = S.sheetOf({ kind: 'ink', sheet: 'page' });
  const no = [{ kind: 'ink' }, { kind: 'text', sheet: 'page' }, { kind: 'ink', sheet: 'poster' }, { kind: 'ink', sheet: 7 }].map((b) => S.sheetOf(b));
  return { pass: yes === 'page' && no.every((x) => x === null), detail: { yes, no } };
});
ok('U2 a page, a frame, a spread; a new one is an empty ink card of that shape', () => {
  const r = Object.fromEntries(['page', 'frame', 'spread'].map((k) => [k, S.SHEET_PX[k].h / S.SHEET_PX[k].w]));
  const made = ['page', 'frame', 'spread'].map((k) => S.newSheet(k, 'id-' + k, 0.5, 3));
  const good = made.every((b) => b.kind === 'ink' && b.sheet === b.id.slice(3) && near(b.h, b.w * r[b.sheet]) && Array.isArray(b.strokes) && b.strokes.length === 0 && b.y === 0.5 && b.z === 3 && b.w > 0.15 && b.w <= 0.5 && b.groupId === undefined);
  return { pass: near(r.page, 1.5) && near(r.frame, 9 / 16) && near(r.spread, 0.75) && S.SHEET_PX.spread.w === 2 * S.SHEET_PX.page.w && good, detail: { r, w: made.map((b) => b.w) } };
});
const sheet = () => ({ ...S.newSheet('frame', 's1', 0.2, 1), x: 0.1 });
ok('U3 first words make the linked notes card under the sheet; more words change it; blank makes nothing', () => {
  const base = [sheet()];
  const blank = S.withNotes(base, 's1', '   ', 'n1', 'g1');
  const one = S.withNotes(base, 's1', 'Wide shot', 'n1', 'g1');
  const two = S.withNotes(one, 's1', 'Wide shot, dusk', 'n9', 'g9');
  const s = two.find((b) => b.id === 's1'), n = two.find((b) => b.kind === 'text');
  return { pass: blank === base && one.length === 2 && two.length === 2 && n.id === 'n1' && n.text === 'Wide shot, dusk' && s.groupId === 'g1' && n.groupId === 'g1' && near(n.x, s.x) && n.y >= s.y + s.h && near(n.w, s.w) && n.z > s.z - 1 && S.notesOf(two, 's1')?.id === 'n1', detail: { n: n && { y: n.y, w: n.w }, groups: [s.groupId, n.groupId] } };
});
ok('U4 a blank notes card made this time goes with its link; one with words stays', () => {
  const written = S.withNotes([sheet()], 's1', 'x', 'n1', 'g1');
  const emptied = S.withNotes(written, 's1', '', 'n1', 'g1');
  const gone = S.dropBlankNotes(emptied, 's1', 'n1'), kept = S.dropBlankNotes(written, 's1', 'n1'), older = S.dropBlankNotes(emptied, 's1', null);
  return { pass: gone.length === 1 && gone[0].groupId === undefined && !('groupId' in gone[0]) && kept.length === 2 && older.length === 2, detail: { gone: gone.length, kept: kept.length, older: older.length } };
});
ok('U5 a deleted or ungrouped card is not the notes', () => {
  const two = S.withNotes([sheet()], 's1', 'x', 'n1', 'g1');
  const deleted = two.map((b) => (b.id === 'n1' ? { ...b, deletedAt: '2026-12-03T00:00:00Z' } : b));
  const free = two.map((b) => { const c = { ...b }; delete c.groupId; return c; });
  return { pass: !S.notesOf(deleted, 's1') && !S.notesOf(free, 's1'), detail: { deleted: !!S.notesOf(deleted, 's1'), free: !!S.notesOf(free, 's1') } };
});
ok('U6 no key, no save, nothing sent', () => {
  const src = read('../../src/store/inkSheet.ts');
  const code = src.replace(/\/\/.*$/gm, '');
  return { pass: src.length > 0 && !/key(down|up|press)|localStorage|sessionStorage|indexedDB|fetch\(|saveJournalEntry|saveBoardBoxes|setPref/.test(code), detail: src.length };
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-2-SHEETS-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);

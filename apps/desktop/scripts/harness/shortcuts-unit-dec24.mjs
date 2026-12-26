// SHORTCUTS-UNIT-DEC24 - BROWSERLESS. The one table of keys (wave four, section 7; Fable, Dec 24, 4:14 pm), held against the code's own lists where there are any.
//   T1  every row: its own id, one of the four groups, at least one way, and a name and a place the lexicon has words for; each group has rows
//   T2  held against the code: the format keys, a walk's note marks, a screenplay's eight kinds, the leave key, the export key and Nomad's two are the ones the app answers
//   T3  a Mac reads its own keys (the Command, Option and Shift signs; never "Ctrl"), every other machine reads Ctrl
//   T4  no way is misspelt: each key in it is a sign the page knows how to draw
//   T5  the check goes red when the table and the code part ways (the mutants)
// Run: node scripts/harness/shortcuts-unit-dec24.mjs   (from apps/desktop; needs no box turn)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const DESKTOP = join(here, '..', '..');
const SRC = join(DESKTOP, 'src');
const { build } = createRequire(createRequire(join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
// the app's workers and asset imports are Vite's to make; none of them is a key, so each is nothing here
const stubs = { name: 'vite-queries', setup(b) { b.onResolve({ filter: /\?/ }, (x) => ({ path: x.path, namespace: 'q' })); b.onLoad({ filter: /.*/, namespace: 'q' }, () => ({ contents: 'export default null;', loader: 'js' })); } };
const load = async (entry, mutate) => {
  const mutant = mutate ? [{ name: 'mutant', setup(b) { b.onLoad({ filter: mutate.file }, (a) => { const t = readFileSync(a.path, 'utf8'); if (!t.includes(mutate.find)) throw new Error('mutant text not found: ' + mutate.find); return { contents: t.replace(mutate.find, mutate.put), loader: 'ts' }; }); } }] : [];
  const r = await build({ plugins: [stubs, ...mutant], stdin: { contents: entry, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty', '.woff': 'empty', '.woff2': 'empty' } });
  return import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
};
let failed = 0, total = 0;
const ok = (name, pass, detail) => { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail === undefined || pass ? '' : '  ' + detail}`); };

try {
  const K = await load("export * from './store/shortcuts'; export { CANONICAL_SETTINGS } from './store/lexicon/canonical/settings'; export { CANONICAL_CHROME } from './store/lexicon/canonical/chrome'; export { formatShortcutAction } from './store/draftFormat'; export { MARK_KEYS } from './store/textMarks'; export { TYPE_CYCLE } from './store/scriptKeys'; export { LEAVE_KEY_BACKUP, keyLabel, LEAVE_KEY } from './flux3/jackIn'; export { isExportChord } from './reorg/exportDoor'; export { menuForKey } from './nomad/keys';");
  // PARKED, NOT DELETED (Fable, Dec 25: Find in This Page and Find and Replace go by the tool's own word, which lives with the menus' words):
  //> const rows = K.SHORTCUTS, words = K.CANONICAL_SETTINGS;
  const rows = K.SHORTCUTS, words = { ...K.CANONICAL_CHROME, ...K.CANONICAL_SETTINGS };
  const ids = rows.map((r) => r.id);
  const bad = rows.filter((r) => !K.SHORTCUT_GROUPS.includes(r.group) || !r.keys.length || !words[r.name] || !words[r.where] || !words.keysTitle);
  ok('T1 every row has its own id, a group, a way, and words for its name and its place', new Set(ids).size === ids.length && bad.length === 0, JSON.stringify(bad.map((r) => r.id)));
  ok('T1b each of the four groups has rows', K.SHORTCUT_GROUPS.join() === 'writing,moving,boards,windows' && K.SHORTCUT_GROUPS.every((g) => rows.some((r) => r.group === g)));

  const row = (id) => rows.find((r) => r.id === id);
  const ev = (way) => { const parts = way.split('+'); const key = parts[parts.length - 1]; return { key: key.length === 1 ? key.toLowerCase() : key, code: key.length === 1 ? `Key${key}` : key, ctrlKey: parts.includes('Mod'), metaKey: false, shiftKey: parts.includes('Shift'), altKey: parts.includes('Alt'), repeat: false, isComposing: false }; };
  const fmt = ['bold', 'italic', 'underline'].map((id) => [id, K.formatShortcutAction(ev(row(id).keys[0]))]);
  ok('T2 bold, italic and underline are the keys the page answers', fmt.every(([id, got]) => id === got), JSON.stringify(fmt));
  const marks = ['bold', 'italic', 'underline', 'strike'].map((id) => row(id).keys[0].split('+')[1].toLowerCase());
  ok("T2b a walk's note has those four marks and no other", JSON.stringify(marks) === JSON.stringify([...K.MARK_KEYS]), JSON.stringify([marks, K.MARK_KEYS]));
  ok("T2c a screenplay's kinds are as many as the numbers named", row('script-kind').keys[0] === `Mod+1…${K.TYPE_CYCLE.length}`, `${row('script-kind').keys[0]} / ${K.TYPE_CYCLE.length}`);
  ok('T2d the leave keys are the two the writing surfaces answer', row('leave').keys.includes(K.LEAVE_KEY_BACKUP) && row('leave').keys.includes(K.keyLabel(K.LEAVE_KEY)), JSON.stringify(row('leave').keys));
  ok('T2e the export key opens the export window', K.isExportChord(ev(row('export').keys[0])), row('export').keys[0]);
  ok("T2f Nomad's two keys ask for their two menus", K.menuForKey(ev(row('nomad-front').keys[0])) === 'left' && K.menuForKey(ev(row('nomad-back').keys[0])) === 'right');

  const all = (mac) => rows.flatMap((r) => K.waysOf(r, mac).flatMap((w) => K.keyCaps(w, mac)));
  const mac = all(true), pc = all(false);
  ok('T3 a Mac reads its own keys and never "Ctrl" or "Mod"', !mac.includes('Ctrl') && !mac.includes('Mod') && !mac.includes('Alt') && !mac.includes('Shift') && mac.includes('⌘') && mac.includes('⌥') && mac.includes('⇧'), JSON.stringify([...new Set(mac)]));
  ok('T3b every other machine reads Ctrl, Alt and Shift and no Mac sign', pc.includes('Ctrl') && pc.includes('Alt') && pc.includes('Shift') && !pc.some((c) => /[⌘⌥⌃⇧⌫↩]/.test(c)) && !pc.includes('Mod'), JSON.stringify([...new Set(pc)]));
  ok('T3c three keys held are three caps, and the plus key is a key', K.keyCaps('Mod+Shift+Z', false).join() === 'Ctrl,Shift,Z' && K.keyCaps('+', false).join() === '+' && K.keyCaps('Alt+Up', true).join() === '⌥,↑');

  const KNOWN = /^(Mod|Ctrl|Alt|Shift|Up|Down|Left|Right|PageUp|PageDown|Enter|Esc|Tab|Delete|Backspace|Click|F\d{1,2}|[A-Z0-9]|[=\-/\[\]+]|1…\d)$/;
  const odd = rows.flatMap((r) => [...r.keys, ...(r.mac ?? [])].flatMap((w) => (w === '+' ? ['+'] : w.split('+')).filter((k) => !KNOWN.test(k)).map((k) => `${r.id}:${k}`)));
  ok('T4 every key named is one the page knows how to draw', odd.length === 0, JSON.stringify(odd));

  const table = { file: /store[\\/]shortcuts\.ts$/ };
  const moved = await load("export * from './store/shortcuts'; export { formatShortcutAction } from './store/draftFormat';", { ...table, find: "['Mod+B']", put: "['Mod+K']" });
  ok('T5 a table that names another key for bold is caught', moved.formatShortcutAction(ev(moved.SHORTCUTS.find((r) => r.id === 'bold').keys[0])) !== 'bold');
  const unnamed = await load("export * from './store/shortcuts';", { ...table, find: "'keysPrint'", put: "'keysPrnit'" });
  ok('T5b a row whose words are missing is caught', unnamed.SHORTCUTS.some((r) => !words[r.name]));
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); failed += 1; }
console.log(failed === 0 ? `\nSHORTCUTS-UNIT-DEC24 VERIFY: PASS (${total} checks)` : `\nSHORTCUTS-UNIT-DEC24 VERIFY: FAIL - ${failed}/${total} failed`);
process.exitCode = failed === 0 ? 0 : 1;

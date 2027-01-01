// A COPY OF A NOTE IS A NOTE OF ITS OWN (FIX, Jan 1, 2:22 pm: "L138 LOSES NOTES: Duplicate on several, then Undo, deletes the originals". The place of a copy was handed over as the whole Note, and its id came with it over the new one). No browser.
//   N1  a copy has the id it was given and stands where it was told, whatever else came in with the place: the whole Note, a locked one, one of a group
//   N2  it is not locked, not the one that stands on other Boards too, not listed in Notes, in no group; its words, kind, color and size are the same
//   N3  the same for a blank note with the same settings, and it has no words
//   N4  three notes copied with themselves for a place, then the copies taken away again: the three are there
// RED on l138-2: N1, N3, N4. Run: node apps/desktop/scripts/harness/note-copy-unit-jan1.mjs
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json')), { build } = createRequire(require.resolve('vite'))('esbuild');
const made = await build({ entryPoints: [path.join(DESKTOP, 'src/store/noteCopy.ts')], bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const { copyOf, blankLike } = await import(`data:text/javascript;base64,${Buffer.from(made.outputFiles[0].text).toString('base64')}`);
let n = 0, bad = 0; const ok = (what, pass, got) => { n += 1; if (!pass) bad += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${what}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 600)}`}`); };
const AT = '2027-01-01T00:00:00.000Z', NOW = '2027-01-01T20:00:00.000Z', note = (id, more = {}) => ({ id, kind: 'text', x: 0.1, y: 0.2, w: 0.2, h: 0.12, z: 3, text: `Note ${id}`, color: 'c', cardKind: 'person', updatedAt: AT, ...more });
const src = note('a', { locked: true, groupId: 'g1', same: 's1', inNotes: true }), one = copyOf(src, 'new-1', src, 9, NOW), two = copyOf(src, 'new-2', { x: 0.5, y: 0.6 }, 10, NOW);
ok('N1 a copy has its own id and its own place, whatever came with the place', one.id === 'new-1' && one.x === 0.1 && one.y === 0.2 && one.z === 9 && one.updatedAt === NOW && two.id === 'new-2' && two.x === 0.5 && two.y === 0.6 && two.z === 10, { one, two });
ok('N2 it is a note of its own: not locked, in no group, on no other Board, not in Notes; its words, kind, color and size are the same', [one, two].every((c) => !c.locked && !c.groupId && !c.same && !c.inNotes && c.text === 'Note a' && c.cardKind === 'person' && c.color === 'c' && c.w === 0.2 && c.h === 0.12), { one, two });
const blank = blankLike(src, 'new-3', src, 11, undefined, NOW); ok('N3 a blank one with the same settings too, and it has no words', blank.id === 'new-3' && blank.x === 0.1 && blank.z === 11 && blank.text === '' && !blank.locked && blank.cardKind === 'person' && blank.color === 'c', blank);
const board = [note('a'), note('b'), note('c')], copies = board.map((b, i) => copyOf(b, `k${i}`, b, 10 + i, NOW)), gone = new Set(copies.map((b) => b.id)), undone = [...board, ...copies].filter((b) => !gone.has(b.id));
ok('N4 three copied, then the copies taken away: the three are there', gone.size === 3 && undone.map((b) => b.id).join('') === 'abc', { copies: [...gone], undone: undone.map((b) => b.id) });
console.log(`NOTE-COPY-UNIT VERIFY: ${bad || n !== 4 ? 'FAIL' : 'PASS'} - ${n - bad} of ${n}, 4 expected`); process.exit(bad || n !== 4 ? 1 : 0);

// THE WALK WITH NO MOUSE, THE SMALL MENDS OF THIS WEEK'S WORK (TRUST; Fable, Dec 24: next-wave-4, "the walk with no mouse, of all that shipped since Monday"). Five places where only a pointer could act, each
// mended where it stands. This reads the source (no browser): it holds that the way in by keys is still there. The rest of the walk is in reports/TRUST-no-mouse-walk-dec24.md.
// Run (from apps/desktop): node scripts/harness/no-mouse-dec24-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const rd = (f) => fs.readFileSync(path.join(SRC, f), 'utf8').split('\r\n').join('\n');
const EXPECTED = 5;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + JSON.stringify(detail).slice(0, 300))); };

const cite = rd('reorg/backMenu/CiteSources.tsx'), citeCss = rd('styles/29-plan-sources.css');
ok('K1 a source\'s row can take the focus, so its two buttons (Cite, Open) can be reached by keys, and it shows that it has it', /<li key=\{row\.id\} className="wz-cite-row" data-source-card=\{row\.id\} tabIndex=\{0\}>/.test(cite) && /\.wz-cite-row:focus-visible\{[^}]*outline:/.test(citeCss));
ok('K2 the table\'s arrow, pressed by a key, opens its cell for typing (a pointer press is as it was)', /setCell\(\{ nth, r: -1, c: 0, editing: e\.detail === 0 \}\)/.test(rd('reorg/FiguresTab.tsx')));
ok('K3 while the "Connected" line stands, Ctrl+Z takes the connection back, as its Undo does', /was\.kind === 'done' && \(e\.ctrlKey \|\| e\.metaKey\)[^\n]*e\.key\.toLowerCase\(\) === 'z'[^\n]*acts\.current\.undo\(\)/.test(rd('components/NameOffer.tsx')));
ok('K4 a place kind that is not the chosen one keeps the focus ring', !/outline: kind === k \? '2px solid var\(--brass\)' : 'none'/.test(rd('studio/map/DrawTray.tsx')) && /outline: kind === k \? '2px solid var\(--brass\)' : undefined/.test(rd('studio/map/DrawTray.tsx')));
// PARKED (INK, Dec 25: People in 3D left the app; Nick, Dec 24, 11:36 pm). The line as it stood, verbatim:
//> ok('K5 Delete on a slider of a person in 3D puts it back, as a double click does', /data-p3-slider=\{term\}[\s\S]{0,400}onKeyDown=\{\(e\) => \{ if \(e\.key === 'Delete' \|\| e\.key === 'Backspace'\) \{ e\.preventDefault\(\); back\(\); \} \}\}/.test(rd('studio/person3d/PersonWindow.tsx')));
ok('K5 nothing of a person in 3D is in the app, so there is no slider of hers to reach by keys', !fs.existsSync(path.join(SRC, 'studio/person3d')));

const n = checks.filter(Boolean).length;
console.log(n === checks.length && checks.length === EXPECTED ? `NO-MOUSE-UNIT VERIFY: PASS - ${n}/${EXPECTED}` : `NO-MOUSE-UNIT VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`);
process.exit(n === checks.length && checks.length === EXPECTED ? 0 : 1);
